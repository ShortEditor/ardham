import test from "node:test";
import assert from "node:assert/strict";
import { pickPages, relevantPages, pageScore } from "../netlify/lib/select.mjs";

const page = (number, text) => ({ number, text, source: "text" });

test("a short document is sent whole", () => {
  const pages = [page(1, "short"), page(2, "also short")];
  assert.equal(pickPages(pages).length, 2);
});

test("a long document keeps the pages with dates and money", () => {
  const filler = "lorem ipsum dolor sit amet ".repeat(400);
  const pages = [
    page(1, filler),
    page(2, filler),
    page(3, "Last date for submission: 02.11.2026 @11.00AM. Bid Security (EMD): INR 05 Lakhs."),
    page(4, filler),
  ];
  const chosen = pickPages(pages, 3000);
  assert.ok(chosen.some((item) => item.number === 3), "page with the deadline is kept");
  assert.ok(chosen.reduce((sum, item) => sum + item.text.length, 0) <= 3000);
});

test("page scoring rewards dates and amounts", () => {
  assert.ok(pageScore("Payment of Rs.1,200 due on 31.12.2026") > pageScore("general terms and conditions apply"));
});

test("a short document is sent whole for questions too", () => {
  const pages = [page(1, "EMD of INR 05 Lakhs"), page(2, "deadline 02.11.2026")];
  assert.equal(relevantPages("how much do I pay?", pages).length, 2);
});
