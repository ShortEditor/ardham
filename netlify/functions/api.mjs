/**
 * Read-aloud proxy.
 *
 * Everything else in Ardham runs in the browser. This function exists for one
 * job: the free voice endpoint has no CORS headers, so the MP3 has to come
 * back through the same origin. It is fast, has no key and needs no pacing.
 */
const VOICE_URL = "https://translate.google.com/translate_tts";
const LANG_CODES = {
  te: "te", hi: "hi", en: "en", ta: "ta", kn: "kn", ml: "ml", mr: "mr",
  bn: "bn", gu: "gu", pa: "pa", or: "or", ur: "ur", as: "as",
};
const MAX_CHARS = 175;
const MAX_CHUNKS = 40;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function pieces(text) {
  const out = [];
  let current = "";
  for (const sentence of String(text || "").split(/(?<=[.!?।])\s+|\n+/)) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (current && (current + " " + trimmed).length <= MAX_CHARS) current = `${current} ${trimmed}`;
    else {
      if (current) out.push(current);
      current = trimmed.slice(0, MAX_CHARS);
    }
  }
  if (current) out.push(current);
  return out.slice(0, MAX_CHUNKS);
}

export default async (request) => {
  const url = new URL(request.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const action = segments[segments.length - 1];

  if (request.method === "GET") return json({ ok: true, action });

  const body = await request.json().catch(() => ({}));
  const code = LANG_CODES[body.lang] ? body.lang : "te";
  const chunks = pieces(body.text);
  if (!chunks.length) return json({ error: "Nothing to read out." }, 400);

  const buffers = [];
  try {
    for (const piece of chunks) {
      const voice = new URL(VOICE_URL);
      voice.searchParams.set("ie", "UTF-8");
      voice.searchParams.set("q", piece);
      voice.searchParams.set("tl", LANG_CODES[code]);
      voice.searchParams.set("client", "tw-ob");
      voice.searchParams.set("ttsspeed", "0.92");
      const response = await fetch(voice, {
        headers: {
          "user-agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36",
          referer: "https://translate.google.com/",
        },
      });
      if (!response.ok) throw new Error(`voice ${response.status}`);
      buffers.push(new Uint8Array(await response.arrayBuffer()));
    }
  } catch (error) {
    return json({ error: "No server voice right now. Use the phone's own voice." }, 503);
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
};
