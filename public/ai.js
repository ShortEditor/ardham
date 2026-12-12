/**
 * The model calls, made from the browser.
 *
 * There is no serverless function in this path on purpose: a Netlify function
 * is cut off after about ten seconds, and a long document needs several model
 * calls. Here the page can pace itself against the real rate-limit headers
 * that Groq returns with every answer.
 *
 * The key is injected at deploy time (see scripts/build-config.mjs) and lives
 * only in the deployed bundle, never in the repository.
 */
import { buildAnalyze, buildMerge, buildAsk, NOT_FOUND } from "./prompts.js?v=4";
import { QuoteVerifier } from "./verify.js?v=4";
import { pickPages, relevantPages, documentText } from "./select.js?v=4";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "openai/gpt-oss-120b";
const TOKENS_PER_MINUTE = 8000;
const TOKENS_PER_DAY = 200000;
const TOKENS_PER_CHAR = 0.32;
const PROMPT_TOKENS = 900;
const ANSWER_TOKENS = 1200;

const budget = { remaining: null, reset: null };

export function hasKey() {
  return Boolean(window.ARDHAM_GROQ_KEY);
}

function resetSeconds(response) {
  for (const header of ["x-ratelimit-reset-tokens", "retry-after", "x-ratelimit-reset-requests"]) {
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

function readBudget(response) {
  const remaining = response.headers.get("x-ratelimit-remaining-tokens");
  if (remaining !== null) budget.remaining = Number(remaining);
  const reset = response.headers.get("x-ratelimit-reset-tokens");
  if (reset !== null) budget.reset = Math.ceil(resetSeconds(response));
}

async function chat(messages, maxTokens, onWait) {
  const key = window.ARDHAM_GROQ_KEY;
  if (!key) throw new Error("NO_KEY");
  let last = "";
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.2,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
        reasoning_effort: "low",
      }),
    });
    readBudget(response);
    if (response.status === 429) {
      const body = await response.clone().text().catch(() => "");
      // The daily cap is not a pause: retrying for hours will not help, so say
      // so plainly instead of spinning.
      if (/tokens per day|TPD/i.test(body)) {
        const minutes = Number((body.match(/try again in (\d+)m/) || [])[1] || 0);
        throw new Error(`DAY_LIMIT:${minutes}`);
      }
      // A minute window: never retry sooner than 20 seconds, even if the
      // headers are missing or report a fraction of a second.
      const wait = Math.max(20, Math.min(65, resetSeconds(response) || 0));
      last = `busy (reset ${Math.round(resetSeconds(response) || 0)}s)`;
      if (onWait) await onWait(wait);
      continue;
    }
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      last = `HTTP ${response.status}: ${detail.slice(0, 220)}`;
      if (response.status >= 500) {
        if (onWait) await onWait(4);
        continue;
      }
      throw new Error(`AI error (${last})`);
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (content) return content;
    last = "empty answer";
  }
  window.__ardhamLastError = last;
  throw new Error(`BUSY:${last}`);
}

function parseJson(text) {
  let clean = String(text || "").trim();
  if (clean.startsWith("```")) clean = clean.replace(/^```[a-zA-Z]*\s*/, "").replace(/\s*```$/, "");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("BAD_JSON");
  const blob = clean.slice(start, end + 1);
  try {
    return JSON.parse(blob);
  } catch {
    return JSON.parse(blob.replace(/,\s*([}\]])/g, "$1"));
  }
}

function estimateChunkTokens(text) {
  return Math.ceil(text.length * TOKENS_PER_CHAR) + PROMPT_TOKENS + ANSWER_TOKENS;
}

async function waitForBudget(need, onWait) {
  if (budget.remaining === null || budget.remaining >= need) return;
  const wait = Math.max(5, Math.min(65, (budget.reset || 30) + 2));
  if (onWait) await onWait(wait);
}

function chunkChars() {
  // Small enough that one part always fits inside a minute's budget, and
  // smaller still when the bucket is nearly empty.
  const room = budget.remaining === null ? TOKENS_PER_MINUTE : budget.remaining;
  if (room < 3200) return 1200;
  return 2500;
}

export function spentToday(extra) {
  const day = new Date().toISOString().slice(0, 10);
  const saved = JSON.parse(localStorage.getItem("ardham.tokens") || "{}");
  const used = saved.day === day ? saved.tokens : 0;
  localStorage.setItem("ardham.tokens", JSON.stringify({ day, tokens: used + (extra || 0) }));
  return used + (extra || 0);
}

function finish(pages, readPages, result, lang, parts) {
  // Quotes are checked against every page that was read, not only the pages
  // sent to the model, so a fact from part 3 is not thrown away.
  const verifier = new QuoteVerifier(pages.map((page) => [page.number, page.text]));
  const keep = (items, limit) => {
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
      if (kept.length >= limit) break;
    }
    return { kept, dropped };
  };
  const facts = keep(result.key_facts, 10);
  const risks = keep(result.risks, 6);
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
    pages_read: readPages.map((page) => page.number),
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

export async function analyzeDocument(pages, lang, { onProgress, onWait } = {}) {
  const total = pages.reduce((sum, page) => sum + page.text.length, 0);
  const estimate = Math.ceil(total * TOKENS_PER_CHAR) + 2500;
  const used = spentToday(0);
  if (used + estimate > TOKENS_PER_DAY) {
    const room = Math.max(0, TOKENS_PER_DAY - used);
    throw new Error(`DAY_CAP:${Math.floor(room / (TOKENS_PER_CHAR * 1.6) / 900)}`);
  }
  spentToday(estimate);

  // One request per document, over the pages that carry the dates, amounts and
  // conditions. That is the shape that reliably fits inside the free tier's
  // 8,000 tokens a minute, and it stays honest: the screen says which pages
  // were read, and the full transcription of every page is always there.
  const chosen = pickPages(pages, 7000);
  if (onProgress) onProgress(0, 1);
  const text = documentText(chosen);
  await waitForBudget(estimateChunkTokens(text), onWait);
  // Enough room for summary, facts, checklist and warnings; a tighter cap
  // truncates the JSON before the warnings and they silently disappear.
  const result = parseJson(await chat(buildAnalyze(text, lang), 2000, onWait));
  // Warnings are a must-have, and the model sometimes returns none for a
  // document that clearly has them. Ask again, narrowly, before giving up.
  if (!(result.risks || []).length) {
    try {
      const second = parseJson(await chat(buildRisks(text, lang), 700, onWait));
      if (second && Array.isArray(second.risks)) result.risks = second.risks;
    } catch (error) {
      // a missing second pass must not break the whole explanation
    }
  }
  return finish(pages, chosen, result, lang, 1);
}

export async function askDocument(pages, question, lang, { onWait, facts } = {}) {
  const chosen = relevantPages(question, pages, 3, 7000, facts || []);
  const text = documentText(chosen);
  await waitForBudget(estimateChunkTokens(text), onWait);
  const result = parseJson(await chat(buildAsk(question, text, lang), 700, onWait));
  const verifier = new QuoteVerifier(pages.map((page) => [page.number, page.text]));
  const quote = String(result.quote || "").trim();
  const hit = quote ? verifier.locate(quote) : null;
  if (!result.found || !hit || !String(result.answer || "").trim()) {
    return { found: false, answer: NOT_FOUND[lang] || NOT_FOUND.en, quote: "", page: 0 };
  }
  return { found: true, answer: String(result.answer).trim(), quote, page: hit.page, quote_confidence: hit.score };
}
