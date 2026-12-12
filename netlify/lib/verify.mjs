/**
 * Quote verification.
 *
 * Every quote the model returns is checked against the text we actually
 * extracted. A quote that cannot be found is never shown as if the document
 * said it; the caller drops it and reports how many were dropped.
 */
const QUOTE_MAP = {
  "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"',
  "\u2013": "-", "\u2014": "-", "\u2212": "-", "\u00ad": "",
  "\u00a0": " ", "\u200b": "",
};

export function normalize(text) {
  if (!text) return "";
  let value = String(text).normalize("NFKC");
  for (const [bad, good] of Object.entries(QUOTE_MAP)) value = value.split(bad).join(good);
  value = value.replace(/\s+/g, " ");
  value = value.replace(/\s+([:,;.!?%)\]}])/g, "$1");
  value = value.replace(/([(\[{])\s+/g, "$1");
  return value.trim().toLowerCase();
}

function longestCommonRun(a, b) {
  // Length and position of the longest shared run, cheap enough for page sizes.
  const n = a.length;
  const m = b.length;
  let best = { size: 0, aStart: 0, bStart: 0 };
  let previous = new Uint32Array(m + 1);
  let current = new Uint32Array(m + 1);
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      if (a[i - 1] === b[j - 1]) {
        current[j] = previous[j - 1] + 1;
        if (current[j] > best.size) best = { size: current[j], aStart: i - current[j], bStart: j - current[j] };
      } else {
        current[j] = 0;
      }
    }
    const swap = previous;
    previous = current;
    current = swap;
    current.fill(0);
  }
  return best;
}

function similarity(a, b) {
  if (!a.length || !b.length) return 0;
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) || 0) + 1);
  let shared = 0;
  for (const ch of b) {
    const left = counts.get(ch) || 0;
    if (left > 0) {
      shared += 1;
      counts.set(ch, left - 1);
    }
  }
  return (2 * shared) / (a.length + b.length);
}

export class QuoteVerifier {
  constructor(pages) {
    this.pages = pages.map(([number, text]) => [Number(number), normalize(text)]);
    this.allText = this.pages.map(([, text]) => text).join(" ");
  }

  find(quote) {
    const q = normalize(quote).replace(/^[\s.,;:'"()]+|[\s.,;:'"()]+$/g, "");
    if (q.length < 6) return null;
    for (const [number, text] of this.pages) {
      if (text.includes(q)) return { page: number, score: 1 };
    }
    const parts = q.split(/\.\.\.|\u2026/).map((part) => part.trim()).filter((part) => part.length >= 12);
    if (parts.length > 1) {
      const hits = parts.map((part) => this.find(part));
      if (hits.every(Boolean)) {
        return { page: hits[0].page, score: Math.min(...hits.map((hit) => hit.score)) };
      }
    }
    let best = null;
    for (const [number, text] of this.pages) {
      if (!text) continue;
      const run = longestCommonRun(q, text);
      if (run.size < Math.max(18, Math.floor(q.length * 0.45))) continue;
      const start = Math.max(0, run.bStart - run.aStart);
      const window = text.slice(start, start + q.length);
      const score = similarity(q, window);
      if (score >= 0.86 && (!best || score > best.score)) best = { page: number, score: Math.round(score * 1000) / 1000 };
    }
    return best;
  }

  locate(quote) {
    const hit = this.find(quote);
    if (hit) return hit;
    const q = normalize(quote);
    if (q.length < 12) return null;
    if (!this.allText.includes(q)) return null;
    for (const [number, text] of this.pages) {
      if (text.includes(q.slice(0, 60))) return { page: number, score: 0.9 };
    }
    return null;
  }
}
