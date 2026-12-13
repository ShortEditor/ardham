# What was tested, and what happened

Every run below was on the live deployment (https://ardham-doc-explainer.netlify.app), with real public
documents, driven through the page the way a person would use it.

## 1. The run that matters: a real 6-page government PDF, end to end

Andhra Pradesh State Civil Supplies Corporation RFP for UHF RFID tags, dated 11.10.2026, first 6 pages,
uploaded through the file input, English chosen on the upload screen, then the speaker pressed.

- Reached the result screen. Header: "RFP (Request for Proposal)", issuer, date, "6 పేజీల్లో 5 పేజీలు చదివాము".
- Telugu summary named the real terms: 5-year RFID tag supply, submission by 02.11.2026 11:00, ₹5 lakh EMD, 10% performance security.
- 10 key facts, 3 warnings, 0 quotes dropped, every fact carrying its line and page.
- Full transcription present: "6 పేజీలు · 9909 అక్షరాలు", all 6 pages, page by page.
- Speaker: button turned into a stop button, label changed to "చదువుతోంది…", the "ఆపు" control appeared and the progress bar advanced. Telugu audio played.

### The bug this found

The first attempts failed after the analysis had already succeeded: the page jumped back to the upload
screen with nothing on it. The cause was one line — a file input hands over a `FileList`, not an array,
and `files.map(...)` threw. The sample buttons passed an array, so every test I had run before passed
while a real upload never could. Fixed with `Array.from(files)`.

### The rate-limit problem this found

Groq's free plan gives 8,000 tokens a minute for the whole organisation. A multi-chunk pipeline needed
more than a minute's budget for a 6-page document and could never finish, and waiting inside a Netlify
function made the host cut the request off. The fix: one request per document over the pages that carry
the dates and amounts, made from the browser, paced against the `x-ratelimit-remaining-tokens` and
`x-ratelimit-reset-tokens` headers, with a visible countdown when it has to wait.

## 2. A real Telangana recruitment notice, 3 pages

District Legal Services Authority, Kamareddy, notification dated 05-10-2026 (the first sample document).

- Correctly read the pay (₹14,000/month), the last date and time, and the age limit (44 years).
- One run exposed a second real problem: this PDF draws some digits with a custom font, so the text
  layer contained escapes like `\3::~`. Pages like that are now detected and re-read with OCR.

## 3. Photo of a printed page

`samples/photo-of-printed-page.jpg`, a phone-style photograph of page 1 of the recruitment notice
(perspective, uneven light, JPEG compression).

- The app read it with OCR, said on screen that it read a photo, and produced a Telugu summary with the
  last date, the pay and the age limit.
- The OCR misread a few characters ("2026" once became "EO"), so a number should always be checked
  against the quote shown under it. That is why every fact carries its source line.

## 4. Thirteen languages

Each language was run against the same real document on the live app and checked for a usable summary in
its own script, not just a wired-up option:

| Language | Summary | In its own script |
| --- | --- | --- |
| Telugu | yes | 95% |
| Hindi | yes | 99% |
| English | yes | 100% |
| Tamil | yes | 99% |
| Kannada | yes | 100% |
| Malayalam | yes | 92% |
| Marathi | yes | 98% |
| Bengali | yes | 100% |
| Gujarati | yes | 100% |
| Punjabi | yes | 57% (Gurmukhi; the English postal address and fee wording are copied from the document) |
| Odia | yes | 99% |
| Urdu | yes | 100% |
| Assamese | yes | 70% (mixed with English words the document itself uses) |

Read-aloud: the voice endpoint returns audio for 11 of the 13. Odia and Assamese have no Google voice,
so those two use the phone's own speech engine.

## 5. Questions, including one the document does not answer

- "బిడ్ సమర్పించడానికి చివరి తేదీ ఏమిటి?" → answered with the date and the exact line, page 3.
- "ఇంటి అద్దె ఎంత?" (what is the house rent?) → "this document does not say that", no invented answer.

## 6. Unit tests

```
node --test tests/*.test.mjs      # 10 tests, all passing
```

- quote verification: exact match, line-break stitched match, ellipsis-split match, wrong page corrected,
  invented quote rejected.
- page selection: short document sent whole, long document keeps the page with the deadline and stays
  inside budget, scoring prefers dates and amounts.

## What is still weak

- OCR on a photo is good enough to act on with the quote shown beside it, not good enough to trust a
  number without checking the quoted line.
- A Telugu-language input document is read through OCR and is less reliable than a printed English page.
- The explanation for a very long document is built from its fact-dense pages; the screen names the pages
  read, and the transcription still shows every page.
- The API key is in the deployed bundle (see the README): fine for a demo, rotate it afterwards.
