/**
 * Reading the document happens in the browser.
 *
 * PDFs give their text directly through pdf.js. Pages with no text layer
 * (scans) and phone photos go through Tesseract OCR with Telugu, Hindi and
 * English. Only the text that comes out is sent to the server.
 */
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs";
const PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs";
const TESSERACT = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

let pdfjsPromise = null;
let tesseractPromise = null;
let ocrLanguages = "eng+tel";

async function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(PDFJS).then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return lib;
    });
  }
  return pdfjsPromise;
}

async function loadTesseract() {
  if (tesseractPromise) return tesseractPromise;
  tesseractPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TESSERACT;
    script.onload = () => resolve(window.Tesseract);
    script.onerror = () => reject(new Error("Could not load the OCR reader. Check the connection and try again."));
    document.head.appendChild(script);
  });
  return tesseractPromise;
}

/**
 * Some PDFs draw digits and punctuation with a custom font encoding, so the
 * text layer comes out as escapes like "\3::~". A page like that is re-read
 * with OCR instead of being shown to the reader as gibberish.
 */
function looksBroken(text) {
  if (!text) return true;
  const artifacts = (text.match(/\\[0-9~:!?.,;<>]/g) || []).length;
  const replacement = (text.match(/[\ufffd]/g) || []).length;
  return artifacts > 2 || replacement > 2;
}

function clean(text) {
  return String(text || "")
    .replace(/[\ufffd\u0000-\u0008\u000e-\u001f]/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

async function ocrCanvas(canvas, onProgress) {
  const tesseract = await loadTesseract();
  const run = async (langs) =>
    tesseract.recognize(canvas, langs, {
      logger: (message) => {
        if (message.status === "recognizing text" && onProgress) onProgress(message.progress);
      },
    });
  try {
    const { data } = await run(ocrLanguages);
    return clean(data.text);
  } catch (error) {
    ocrLanguages = "eng";
    const { data } = await run("eng");
    return clean(data.text);
  }
}

async function pageCanvas(page, scale = 2.2) {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  return canvas;
}

export async function extractPdf(file, onProgress) {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let index = 1; index <= pdf.numPages; index += 1) {
    onProgress(`పేజీ ${index} / ${pdf.numPages}`);
    const page = await pdf.getPage(index);
    const content = await page.getTextContent();
    // Rebuild lines from the text items: a jump in the vertical position is a
    // new line, everything else is a space on the same line.
    let text = "";
    let lastY = null;
    for (const item of content.items) {
      const y = Array.isArray(item.transform) ? item.transform[5] : null;
      const newLine = item.hasEOL || (lastY !== null && y !== null && Math.abs(y - lastY) > 2);
      text += (text && newLine ? "\n" : text ? " " : "") + (item.str || "");
      if (y !== null) lastY = y;
    }
    text = clean(text);
    let source = "text";
    if (text.replace(/\s/g, "").length < 40 || looksBroken(text)) {
      onProgress(`పేజీ ${index} / ${pdf.numPages} — OCR`);
      const canvas = await pageCanvas(page);
      const ocr = await ocrCanvas(canvas, (progress) => {
        onProgress(`పేజీ ${index} / ${pdf.numPages} — OCR ${Math.round(progress * 100)}%`);
      });
      if (ocr.length > text.length) {
        text = ocr;
        source = "ocr";
      }
    }
    pages.push({ number: index, text, source });
  }
  return pages;
}

export async function extractImage(file, onProgress) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(3, Math.max(1, 1600 / Math.min(bitmap.width, bitmap.height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  onProgress("ఫోటో చదువుతున్నాము — OCR");
  const text = await ocrCanvas(canvas, (progress) => onProgress(`ఫోటో చదువుతున్నాము — OCR ${Math.round(progress * 100)}%`));
  return [{ number: 1, text, source: "ocr" }];
}

export async function extractFile(file, onProgress) {
  const name = (file.name || "").toLowerCase();
  const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
  const pages = isPdf ? await extractPdf(file, onProgress) : await extractImage(file, onProgress);
  const readable = pages.filter((page) => page.text.replace(/\s/g, "").length > 0);
  if (!readable.length) throw new Error("Could not read any text. Try a sharper photo, or upload the PDF.");
  return pages;
}
