/** Choose which pages go to the model, and which pages a question needs. */
const DATE = /\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b|\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}\b|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b/gi;
const MONEY = /(?:₹|Rs\.?|INR|rupees)\s?[\d,]+(?:\.\d+)?/gi;
const STRONG = [
  "deadline", "due date", "last date", "closing date", "within", "before", "penalt",
  "fine", "interest", "forfeit", "terminate", "termination", "notice period", "shall",
  "must", "security deposit", "refund", "amount", "fee", "payment", "signature",
  "గడువు", "తేదీ", "రుసుము", "మొత్తం", "చెల్లించ", "జరిమానా",
];

export function pageScore(text) {
  if (!text) return 0;
  const lower = text.toLowerCase();
  let value = 3 * (text.match(DATE) || []).length + 3 * (text.match(MONEY) || []).length;
  for (const word of STRONG) if (lower.includes(word)) value += 1;
  return value;
}

export function documentText(pages) {
  return pages.map((page) => `[Page ${page.number}]\n${page.text}`).join("\n\n");
}

export function pickPages(pages, budget = 11000) {
  const filled = pages.filter((page) => String(page.text || "").trim());
  if (!filled.length) return [];
  const total = filled.reduce((sum, page) => sum + page.text.length, 0);
  if (total <= budget) return filled;

  const ranked = [...filled].sort((a, b) => {
    const sa = pageScore(a.text) + (a.number <= 2 ? 5 : 0);
    const sb = pageScore(b.text) + (b.number <= 2 ? 5 : 0);
    return sb - sa;
  });
  const chosen = [];
  let used = 0;
  for (const page of ranked) {
    if (used + page.text.length > budget && chosen.length) continue;
    chosen.push(page);
    used += page.text.length;
    if (used >= budget * 0.95) break;
  }
  return chosen.sort((a, b) => a.number - b.number);
}

export function relevantPages(question, pages, limit = 3, budget = 7000, facts = []) {
  // A short document is cheap to send whole, and whole beats guessing which
  // page a question needs (a Telugu question rarely shares words with an
  // English document).
  const totalChars = pages.reduce((sum, page) => sum + String(page.text || "").length, 0);
  if (totalChars <= 9000) return pages.filter((page) => String(page.text || "").trim());
  const words = new Set(
    (String(question).toLowerCase().match(/[\w\u0900-\u097F\u0C00-\u0C7F]+/g) || []).filter((word) => word.length > 2)
  );
  const scored = pages
    .filter((page) => String(page.text || "").trim())
    .map((page) => {
      const lower = page.text.toLowerCase();
      let hits = 0;
      for (const word of words) if (lower.includes(word)) hits += 1;
      return { hits, score: pageScore(page.text), page };
    })
    .sort((a, b) => b.hits - a.hits || b.score - a.score);

  const wantedPages = new Set();
  for (const fact of facts || []) {
    const label = String(fact.label || "").toLowerCase();
    if (!label) continue;
    for (const word of words) {
      if (label.includes(word) && fact.page) wantedPages.add(Number(fact.page));
    }
  }
  const chosen = [];
  let used = 0;
  for (const page of pages) {
    if (wantedPages.has(page.number) && String(page.text || "").trim()) {
      chosen.push(page);
      used += page.text.length;
    }
  }
  for (const item of scored) {
    if (chosen.some((page) => page.number === item.page.number)) continue;
    if (used + item.page.text.length > budget && chosen.length) continue;
    chosen.push(item.page);
    used += item.page.text.length;
    if (chosen.length >= limit || used >= budget * 0.95) break;
  }
  return chosen.sort((a, b) => a.number - b.number);
}
