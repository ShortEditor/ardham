/**
 * Ardham API.
 *
 * Stateless on purpose: the page text arrives with each request and nothing is
 * stored. The Groq key lives only here, in a Netlify environment variable, so
 * it never reaches the browser.
 */
import { buildAnalyze, buildMerge, buildAsk, LANGUAGES, NOT_FOUND } from "../lib/prompts.mjs";
import { QuoteVerifier } from "../lib/verify.mjs";
import { pickPages, relevantPages, documentText } from "../lib/select.mjs";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.ARDHAM_MODEL || "openai/gpt-oss-120b";
const PART_CHARS = 11000;
const MAX_PARTS = 5;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function resetSeconds(response) {
  for (const header of ["x-ratelimit-reset-tokens", "x-ratelimit-reset-requests", "retry-after"]) {
    const raw = response.headers.get(header);
    if (!raw) continue;
    if (/^[\d.]+$/.test(raw.trim())) return Number(raw);
    let total = 0;
    for (const [, amount, unit] of raw.matchAll(/([\d.]+)(ms|s|m|h)/g)) {
      total += Number(amount) * { ms: 0.001, s: 1, m: 60, h: 3600 }[unit];
    }
    if (total) return total;
  }
  return 0;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function chat(messages, maxTokens = 2200) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new HttpError(500, "The AI key is not configured on this server.");
  const payload = {
    model: MODEL,
    messages,
    temperature: 0.2,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
  };
  if (MODEL.startsWith("openai/gpt-oss")) payload.reasoning_effort = "low";

  let last = "unknown error";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    let response;
    try {
      response = await fetch(GROQ_URL, {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      last = String(error);
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (response.status === 429) {
      const wait = resetSeconds(response) || 8;
      // Netlify cuts a synchronous function off after a few seconds, so the
      // wait happens in the browser: answer at once with how long to wait.
      throw new BusyError(Math.ceil(Math.min(30, Math.max(2, wait))));
    }
    if (response.status >= 500) {
      last = `server ${response.status}`;
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!response.ok) {
      const body = await response.text();
      throw new HttpError(response.status === 401 ? 500 : 502, `AI error: ${body.slice(0, 200)}`);
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      last = "empty answer";
      continue;
    }
    return content;
  }
  throw new HttpError(503, `The AI service did not answer (${last}). Please try again in a moment.`);
}

function parseJson(text) {
  let clean = String(text || "").trim();
  if (clean.startsWith("```")) {
    clean = clean.replace(/^```[a-zA-Z]*\s*/, "").replace(/\s*```$/, "");
  }
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end <= start) throw new HttpError(502, "The AI answer was not valid JSON.");
  const blob = clean.slice(start, end + 1);
  try {
    return JSON.parse(blob);
  } catch {
    try {
      return JSON.parse(blob.replace(/,\s*([}\]])/g, "$1"));
    } catch {
      throw new HttpError(502, "The AI answer was not valid JSON.");
    }
  }
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

class BusyError extends Error {
  constructor(retryAfter) {
    super("The AI service is busy right now. Try again in a few seconds.");
    this.status = 503;
    this.retryAfter = retryAfter;
  }
}

function verified(items, verifier, keep) {
  const kept = [];
  let dropped = 0;
  for (const item of items || []) {
    if (!item || typeof item !== "object") continue;
    const quote = String(item.quote || "").trim();
    const hit = quote ? verifier.locate(quote) : null;
    if (!hit) {
      dropped += 1;
      continue;
    }
    kept.push({ ...item, quote, page: hit.page, quote_confidence: hit.score });
    if (kept.length >= keep) break;
  }
  return { kept, dropped };
}

async function analyze(pages, lang) {
  const chosen = pickPages(pages);
  const text = documentText(chosen);
  let result;
  let parts = 1;
  if (text.length <= PART_CHARS) {
    result = parseJson(await chat(buildAnalyze(text, lang), 2000));
  } else {
    const chunks = [];
    let current = "";
    for (const page of chosen) {
      const block = `[Page ${page.number}]\n${page.text}`;
      if (current && current.length + block.length > PART_CHARS) {
        chunks.push(current);
        current = block;
      } else {
        current = current ? `${current}\n\n${block}` : block;
      }
    }
    if (current) chunks.push(current);
    const used = chunks.slice(0, MAX_PARTS);
    const partials = [];
    for (let index = 0; index < used.length; index += 1) {
      partials.push(parseJson(await chat(buildAnalyze(used[index], lang, index, used.length), 1600)));
    }
    result = parseJson(await chat(buildMerge(partials, text.slice(0, 4000), lang), 1800));
    parts = used.length;
  }

  const verifier = new QuoteVerifier(chosen.map((page) => [page.number, page.text]));
  const facts = verified(result.key_facts, verifier, 10);
  const risks = verified(result.risks, verifier, 6);
  const checklist = (result.checklist || [])
    .slice(0, 6)
    .filter((step) => step && String(step.step || "").trim())
    .map((step) => ({
      step: String(step.step).trim(),
      deadline: String(step.deadline || "").trim(),
      page: Number(step.page) || 0,
    }));

  return {
    language: lang,
    total_pages: pages.length,
    pages_read: chosen.map((page) => page.number),
    ocr_pages: pages.filter((page) => page.source === "ocr").map((page) => page.number),
    doc_type: result.doc_type || "",
    issuer: result.issuer || "",
    doc_date: result.doc_date || "",
    summary: result.summary || "",
    summary_simple: result.summary_simple || "",
    key_facts: facts.kept,
    checklist,
    risks: risks.kept,
    when_to_ask_professional: result.when_to_ask_professional || "",
    dropped_quotes: facts.dropped + risks.dropped,
    parts,
  };
}

async function ask(pages, question, lang, facts) {
  const chosen = relevantPages(question, pages, 3, 7000, facts);
  const result = parseJson(await chat(buildAsk(question, documentText(chosen), lang), 700));
  const verifier = new QuoteVerifier(pages.map((page) => [page.number, page.text]));
  const quote = String(result.quote || "").trim();
  const hit = quote ? verifier.locate(quote) : null;
  if (!result.found || !hit || !String(result.answer || "").trim()) {
    return { found: false, answer: NOT_FOUND[lang] || NOT_FOUND.en, quote: "", page: 0 };
  }
  return { found: true, answer: String(result.answer).trim(), quote, page: hit.page, quote_confidence: hit.score };
}

async function speak(text, lang) {
  const meta = LANGUAGES[lang] || LANGUAGES.en;
  const pieces = [];
  let current = "";
  for (const sentence of String(text || "").split(/(?<=[.!?।])\s+|\n+/)) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (current && (current + " " + trimmed).length <= 175) current = `${current} ${trimmed}`;
    else {
      if (current) pieces.push(current);
      current = trimmed.slice(0, 175);
    }
  }
  if (current) pieces.push(current);
  if (!pieces.length) throw new HttpError(400, "Nothing to read out.");

  const buffers = [];
  for (const piece of pieces.slice(0, 40)) {
    const url = new URL("https://translate.google.com/translate_tts");
    url.searchParams.set("ie", "UTF-8");
    url.searchParams.set("q", piece);
    url.searchParams.set("tl", meta.tts);
    url.searchParams.set("client", "tw-ob");
    url.searchParams.set("ttsspeed", "0.92");
    const response = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36",
        referer: "https://translate.google.com/",
      },
    });
    if (!response.ok) throw new HttpError(503, "No server voice right now. Use the phone's own voice.");
    buffers.push(new Uint8Array(await response.arrayBuffer()));
  }
  const total = buffers.reduce((sum, buffer) => sum + buffer.length, 0);
  const audio = new Uint8Array(total);
  let offset = 0;
  for (const buffer of buffers) {
    audio.set(buffer, offset);
    offset += buffer.length;
  }
  return new Response(audio, {
    headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400" },
  });
}

export default async (request) => {
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const action = segments[segments.length - 1];
  try {
    if (request.method === "GET" && (action === "health" || action === "api")) {
      return json({ ok: true, model: MODEL, key: Boolean(process.env.GROQ_API_KEY) });
    }
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    const body = await request.json().catch(() => ({}));
    const lang = LANGUAGES[body.lang] ? body.lang : "te";
    const pages = Array.isArray(body.pages) ? body.pages.filter((page) => page && page.text) : [];

    if (action === "analyze") {
      if (!pages.length) return json({ error: "No readable text was found in the document." }, 400);
      return json(await analyze(pages, lang));
    }
    if (action === "ask") {
      if (!pages.length) return json({ error: "The document is no longer open. Upload it again." }, 400);
      const question = String(body.question || "").trim();
      if (!question) return json({ error: "Ask a question first." }, 400);
      return json(await ask(pages, question, lang, body.facts));
    }
    if (action === "tts") {
      return await speak(body.text, lang);
    }
    return json({ error: "Unknown endpoint." }, 404);
  } catch (error) {
    const status = error instanceof HttpError || error instanceof BusyError ? error.status : 500;
    const body = { error: error.message || "Something went wrong." };
    if (error instanceof BusyError) body.retry_after = error.retryAfter;
    return json(body, status);
  }
};
