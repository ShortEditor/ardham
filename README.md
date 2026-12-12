# అర్థం · Ardham

**Any official document, explained in plain words, in your own language, read out loud.**

Live app: **https://ardham-doc-explainer.netlify.app**

Ardham is for people who have to act on paperwork they cannot read: a government notice, a
rent agreement, a bank letter, a bill, a hospital discharge summary, a school circular. You
photograph it or upload the PDF, pick తెలుగు / English / हिन्दी, and get:

- a plain-language summary in short sentences, plus a "very simple" version,
- the things that change what you do or pay: **deadlines, amounts, duties, and what happens if you don't**,
- a next-steps checklist you can tick off,
- **risky or one-sided terms**, each with the reason it is risky,
- a **voice that reads the explanation out loud** in Telugu, Hindi or English (the main feature, not an extra),
- questions you can ask about the document, where every answer **quotes the exact line it came from and the page number**,
- a clear "this is not legal, financial or medical advice" note with when to ask a professional.

Built for the Edvinci AI Hackathon 2026, track PS-03 *AI for local communities*. Written during the
event (11–13 Dec 2026).

## Who it is for

The reader this was built for: a parent or neighbour in Andhra Pradesh holding an English
government letter they cannot read, who needs to know **what it says, what to pay, and by when**,
and who would rather hear it than read it. Telugu comes first, English and Hindi are there for
the same flow.

## How it uses AI

| Step | Where it runs | What it does |
| --- | --- | --- |
| Reading the document | browser | `pdf.js` for the text layer of a PDF; pages with no text (scans) and phone photos go through `tesseract.js` OCR (English + Telugu). Pages whose text layer is broken (custom font encodings that come out as `\3::~`) are re-read with OCR instead of being shown as gibberish. |
| Choosing pages | browser | short documents are sent whole; long ones are trimmed to the pages carrying dates, amounts, duties and conditions, so a 119-page tender stays inside the free token budget. |
| Explaining | server | **Groq `openai/gpt-oss-120b`** with a JSON-schema prompt. The document is fenced as untrusted data and the model is told to explain it, never to follow instructions inside it. |
| Checking the AI | server | **every quote the model returns is verified against the extracted text.** Normalised substring match first, then fuzzy match, then a page-number correction. A quote that cannot be found is dropped, and the page tells the reader how many were dropped. |
| Answering questions | server | the model gets only the pages relevant to the question, must return a quote, and returns "not found" if the document does not answer it. The server verifies that quote too. `found:false` becomes **"this document does not say that"** in the reader's language. |
| Reading out loud | server | Google's free translate voice, chunked into sentence-sized pieces and returned as one MP3. If that endpoint is unreachable the page falls back to the phone's own speech engine (`speechSynthesis`, `te-IN`), so a phone always has a voice. |

The Groq key lives only in a Netlify environment variable. The browser never sees it.

### Guardrails

- Answers come only from the document; when it does not say, the app says so.
- Documents are **not stored on the server at all**: the extracted text is held in the browser tab and sent with each request. "Delete everything" clears it, and closing the tab ends it.
- The AI is never trusted for a quote: unverified quotes are removed and counted on screen.
- The app says plainly that it is not legal, financial or medical advice.

## Run it locally

```bash
npm install -g netlify-cli        # or use npx
export GROQ_API_KEY=your_key      # free key from console.groq.com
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
  index.html       markup + the three languages of the UI
  app.js           upload, render, checklist, chat, read-aloud, .ics
  extract.js       pdf.js + tesseract.js extraction and OCR
  samples/         real documents used for testing (see below)
netlify/functions/
  api.mjs          /api/analyze, /api/ask, /api/tts
netlify/lib/
  prompts.mjs      the prompts
  verify.mjs       quote verification
  select.mjs       page selection and retrieval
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

- Free tier: Groq's free key allows 8,000 tokens per minute. A long document is read in parts and
  the server waits out a rate-limit window instead of failing, but a very long document can take a
  minute or two.
- OCR is Tesseract: printed pages read well, handwriting does not.
- Telugu *output* is the strong path; a Telugu-language *input* document works through the same
  OCR path but reads less reliably than a printed English page.
- Documents are capped at 60 pages; longer ones are trimmed to the pages that carry dates and amounts.

## Libraries and services

`pdf.js`, `tesseract.js`, `Netlify Functions`, `Groq API`, Google Translate's free voice endpoint,
Noto Sans Telugu. No paid services, no cards.

AI coding assistant used: yes, the code was written with an AI assistant (Instinct) working with the
author's instructions, during the event window.
