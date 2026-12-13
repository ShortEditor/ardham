# అర్థం · Ardham

**Any official document, explained in plain words, in your own language, read out loud.**

Live app: **https://ardham-doc-explainer.netlify.app**

Ardham is for people who have to act on paperwork they cannot read: a government notice, a
rent agreement, a bank letter, a bill, a hospital discharge summary, a school circular. You
photograph it or upload the PDF, pick తెలుగు / English / हिन्दी, and get:

- a plain-language summary in short sentences, plus a shorter, simpler version in its own card,
- the things that change what you do or pay: **deadlines, amounts, duties, and what happens if you don't**,
- a next-steps checklist you can tick off,
- **risky or one-sided terms**, each with the reason it is risky,
- the **full text of the document**, every page, behind a "Show" button,
- a **speaker on the result** that reads the simple explanation and the key facts out loud (the main feature, not an extra),
- questions you can ask about the document, where every answer **quotes the exact line it came from and the page number**,
- a clear "this is not legal, financial or medical advice" note with when to ask a professional.

Built for the Edvinci AI Hackathon 2026, track PS-03 *AI for local communities*. Written during the
event (11–13 Dec 2026).

## Who it is for

The reader this was built for: a parent or neighbour in Andhra Pradesh holding an English
government letter they cannot read, who needs to know **what it says, what to pay, and by when**,
and who would rather hear it than read it. Telugu comes first, English and Hindi are there for
the same flow.

## Languages

Thirteen: English (default), తెలుగు, हिन्दी, தமிழ், ಕನ್ನಡ, മലയാളം, मराठी, বাংলা, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, اردو, অসমীয়া.
The page opens in English so anyone can start; the language strip on the upload screen and the
picker on the result switch the whole explanation to any of the other twelve.
The explanation, the simple version, the key facts and the warnings are all written in the chosen language;
quotes stay in the document's own language, as they must. The interface follows the chosen language, with
English for any string a language does not translate yet.

## How it uses AI

| Step | Where it runs | What it does |
| --- | --- | --- |
| Reading the document | browser | `pdf.js` for the text layer of a PDF; pages with no text (scans) and phone photos go through `tesseract.js` OCR (English + Telugu). Pages whose text layer is broken (custom font encodings that come out as `\3::~`) are re-read with OCR instead of being shown as gibberish. |
| Choosing pages | browser | short documents are sent whole; long ones are trimmed to the pages carrying dates, amounts, duties and conditions, so a 119-page tender still fits the free token budget. The screen says which pages were read, and the full transcription is always complete. |
| Explaining | browser → Groq | **Groq `openai/gpt-oss-120b`**, called straight from the page with a JSON-schema prompt. One request per document. The document is fenced as untrusted data and the model is told to explain it, never to follow instructions inside it. |
| Pacing | browser | Groq's free plan allows 8,000 tokens a minute and 200,000 a day for the organisation. The page reads `x-ratelimit-remaining-tokens` and `x-ratelimit-reset-tokens` from every answer, waits when the next request will not fit, honours `retry-after` on a 429, and shows the reader a countdown instead of an error. Before starting it checks the day's budget and says plainly how long a document it can still read. |
| Checking the AI | browser | **every quote the model returns is verified against the extracted text.** Normalised substring match first, then fuzzy match, then a page-number correction, against every page that was read. A quote that cannot be found is dropped, and the page tells the reader how many were dropped. |
| Answering questions | browser → Groq | the model gets only the pages relevant to the question, must return a quote, and returns "not found" if the document does not answer it. The quote is verified the same way. `found:false` becomes **"this document does not say that"** in the reader's language. |
| Reading out loud | server (one small function) | Google's free translate voice, chunked into sentence-sized pieces and returned as one MP3. The function exists only because that endpoint has no CORS headers. If it fails, the page falls back to the phone's own speech engine (`speechSynthesis`, `te-IN`), so a phone always has a voice. Odia and Assamese have no Google voice; they use the phone's engine. |

Why the model is called from the browser and not from the function: a Netlify synchronous function is cut
off after about ten seconds, and pacing across several calls has to live somewhere that is not cut off.
The trade-off is that the key is in the deployed bundle (anyone can read it in devtools). It is injected at
deploy time from an environment variable, so it is **not** in this repository, and it should be rotated
after the hackathon.

### Guardrails

- Answers come only from the document; when it does not say, the app says so.
- Documents are **not stored anywhere**: the text lives in the browser tab, is sent to the model, and is gone when the tab closes. "Delete everything" clears it.
- The AI is never trusted for a quote: unverified quotes are removed and counted on screen.
- The app says plainly that it is not legal, financial or medical advice.

## Run it locally

```bash
npm install -g netlify-cli        # or use npx
export GROQ_API_KEY=your_key      # free key from console.groq.com
node scripts/build-config.mjs     # writes public/config.js from the key
netlify dev                       # serves public/ and the function on http://localhost:8888
```

Or deploy your own copy:

```bash
netlify deploy --prod --dir=public --functions=netlify/functions
netlify env:import .env           # GROQ_API_KEY=...
```

Layout:

```
public/            the app (no framework, one page, mobile first)
  index.html       markup, and the language chips
  app.js           upload, render, checklist, chat, read-aloud, .ics, transcript
  extract.js       pdf.js + tesseract.js extraction and OCR
  ai.js            the model calls, rate-limit pacing and quote checking
  prompts.js       the prompts (shared with the function)
  verify.js        quote verification
  select.js        page selection and retrieval
  samples/         real documents used for testing (see below)
netlify/functions/
  api.mjs          the read-aloud proxy, and nothing else
scripts/
  build-config.mjs writes public/config.js with the key at deploy time
tests/             node:test unit tests for verification and selection
```

## Sample documents

All three are real public documents, not invented ones:

1. `samples/dlsa-recruitment-notice.pdf` — District Legal Services Authority, Kamareddy
   (Telangana), recruitment notification dated 05-10-2026. 3 pages, English, with a last date,
   a fee and age limits. Source: Telangana government district site.
2. `samples/ap-govt-tender-notice.pdf` — Andhra Pradesh State Civil Supplies Corporation
   Limited, RFP for UHF RFID tags, dated 11.10.2026, first 6 pages of a 119-page document.
   Source: apscscl.in tenders.
3. `samples/photo-of-printed-page.jpg` — a phone-style photograph of page 1 of the first
   document, used to test the OCR path.

## Testing

See `TESTING.md` for the runs, the questions asked, and what the app got right and wrong.

## Limits worth knowing

- Free tier: Groq's free plan allows 8,000 tokens a minute and 200,000 a day for the whole
  organisation. One document costs about 3,000-5,000 tokens. If several people use the app at once,
  the page waits its turn and shows a countdown; when the day's budget is close, it says how long a
  document it can still read instead of failing at the end.
- OCR is Tesseract: printed pages read well, handwriting does not.
- Telugu *output* is the strong path; a Telugu-language *input* document works through the same
  OCR path but reads less reliably than a printed English page.
- Documents are capped at 60 pages. For a long document the explanation is built from the pages that
  carry dates, amounts and conditions (the screen names the pages read); the transcription still shows
  every page.

## Libraries and services

`pdf.js`, `tesseract.js`, `Netlify Functions`, `Groq API`, Google Translate's free voice endpoint,
Noto Sans Telugu. No paid services, no cards.

AI coding assistant used: yes, the code was written with an AI assistant (Instinct) working with the
author's instructions, during the event window.
