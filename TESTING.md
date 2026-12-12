# What was tested, and what happened

Every run below was against the live deployment (https://ardham-doc-explainer.netlify.app), on real
public documents, not made-up samples.

## 1. Real government tender, English PDF → Telugu

Andhra Pradesh State Civil Supplies Corporation RFP for UHF RFID tags (119 pages, dated 11.10.2026).
Pages 2–4 sent.

- Summary in Telugu, plain sentences: 5-year RFID tag supply contract, bid valid 90 days, EMD ₹5 lakh, 10% performance security, submission before 02.11.2026 11:00.
- Key facts pulled out with exact quotes and pages:
  - deadline 02.11.2026 @11.00AM (page 3) — *"Proposal submission closing Date & time : 02.11.2026 @11.00AM"*
  - amount INR 05 Lakhs (page 2) — *"Bid Security (EMD) : INR 05 Lakhs"*
  - amount INR 25,000 (page 2) — *"BID processing fee (Non- refundable) : INR 25,000"*
  - obligation 10% of contract value (page 2)
- Risky terms found: 10% performance bank guarantee also on the winning bidder; joint ventures and
  consortia not allowed.
- 10 key facts, 6 checklist steps, 0 quotes dropped by the verifier.

## 2. Real government recruitment notice → Telugu (sample document in the repo)

District Legal Services Authority, Kamareddy (Telangana), notification dated 05-10-2026, 3 pages.
Read in a real browser on the deployed site.

- Correctly read the pay (₹14,000/month), the last date and time, and the age limit (44 years).
- Every fact shown with its line and page.
- One item was dropped because its quote could not be confirmed against the page text, and the page
  said so ("1 అంశాలు పత్రంలో నిర్ధారించలేక తీసేశాము").

First run of this document exposed a real problem: the PDF draws some digits with a custom font, so
the text layer contained escapes like `\3::~`. The fix was to detect that and re-read the page with
OCR, which is now what happens on such pages.

## 3. Photo of a printed page → Telugu

`samples/photo-of-printed-page.jpg`, a phone-style photograph of page 1 of the recruitment notice
(perspective, uneven light, JPEG compression).

- The app read it with OCR, said on screen that it read a photo, and produced a Telugu summary with
  the last date, the pay and the age limit.
- The OCR misread a few characters ("2026" once became "EO"), so a number should always be checked
  against the quote shown under it. That is why every fact carries its source line.

## 4. Questions, including one the document does not answer

- "బిడ్ సమర్పించడానికి చివరి తేదీ ఏమిటి?" → answered with the date and the exact line, page 3.
- "ఇంటి అద్దె ఎంత?" (what is the house rent?) → "this document does not say that", no invented answer.
- "నేను ఎంత డబ్బు కట్టాలి?" → refused on the 3-page slice used in that run even though the EMD is on
  page 2; fixed by sending short documents whole for questions, then re-tested on the deployed app.

## 5. Read-aloud

`/api/tts` with a Telugu paragraph returned a 72 KB MP3 that plays in the browser. If that endpoint is
unreachable the page falls back to the phone's own speech engine.

## 6. Unit tests

```
node --test tests/*.test.mjs      # 10 tests, all passing
```

- quote verification: exact match, line-break stitched match, ellipsis-split match, wrong page
  corrected, invented quote rejected.
- page selection: short document sent whole, long document keeps the page with the deadline and stays
  inside budget, scoring prefers dates and amounts.

## What is still weak

- OCR on a photo is good enough to act on with the quote shown beside it, not good enough to trust a
  number without checking the quoted line.
- A Telugu-language input document is read through OCR and is less reliable than a printed English page.
- A very long document (100+ pages) is trimmed to the pages that carry dates and amounts, and the
  screen shows which pages were read.
