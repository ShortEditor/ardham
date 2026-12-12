import test from "node:test";
import assert from "node:assert/strict";
import { QuoteVerifier, normalize } from "../netlify/lib/verify.mjs";

const pages = [
  [1, "Applications are invited from eligible candidates of Kamareddy District up to 05:00 P.M. on 11-16-2026.\nThe pay is Rs.14,000/- per month."],
  [2, "Bid Security (EMD) : INR 05 Lakhs\nBid processing fee (Non- refundable) : INR 25,000"],
];

test("normalising a quote ignores line breaks and case", () => {
  assert.equal(normalize("Bid  Security (EMD)\n: INR 05 Lakhs"), "bid security (emd): inr 05 lakhs");
});

test("an exact quote is found on its page", () => {
  const verifier = new QuoteVerifier(pages);
  assert.deepEqual(verifier.locate("Bid Security (EMD) : INR 05 Lakhs"), { page: 2, score: 1 });
});

test("a quote stitched across a line break is still found", () => {
  const verifier = new QuoteVerifier(pages);
  const hit = verifier.locate("Bid processing fee (Non- refundable) : INR 25,000");
  assert.equal(hit.page, 2);
});

test("a quote the document does not contain is rejected", () => {
  const verifier = new QuoteVerifier(pages);
  assert.equal(verifier.locate("The landlord may enter without notice at any time"), null);
});

test("a quote split by an ellipsis is checked part by part", () => {
  const verifier = new QuoteVerifier(pages);
  const hit = verifier.locate("Applications are invited from eligible candidates ... up to 05:00 P.M. on 11-16-2026");
  assert.equal(hit.page, 1);
});

test("a wrong page number is corrected", () => {
  const verifier = new QuoteVerifier(pages);
  const hit = verifier.locate("The pay is Rs.14,000/- per month");
  assert.equal(hit.page, 1);
});
