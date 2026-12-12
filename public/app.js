import { extractFile } from "./extract.js";

const UI = {
  te: {
    brand: "అర్థం", tagline: "అధికారిక పత్రాన్ని సులభంగా అర్థం చేసుకోండి",
    uploadTitle: "పత్రాన్ని చూపండి",
    uploadLede: "ఏదైనా అధికారిక పత్రం — ప్రభుత్వ ఉత్తర్వు, బిల్లు, అద్దె ఒప్పందం, బ్యాంకు లేఖ, ఆసుపత్రి పేపర్లు. ఫోటో తీయండి లేదా PDF పంపండి. మేము సులభమైన భాషలో వివరిస్తాము, చదివి వినిపిస్తాము.",
    pick: "ఫోటో లేదా PDF ఎంచుకోండి", pickHint: "PDF, JPG లేదా PNG · 2 పేజీలు లేదా ఎక్కువ · 25MB వరకు",
    explainIn: "ఏ భాషలో వివరించాలి?", orSample: "లేదా ఒక నమూనా పత్రంతో ప్రయత్నించండి:",
    privacy: "మీరు అనుమతించకపోతే మేము పత్రాన్ని ఉంచుకోము. ఏ సమయంలోనైనా “అంతా తొలగించు” నొక్కవచ్చు.",
    working: "పత్రాన్ని చదువుతున్నాము…", step1: "పేజీలను చదవడం", step2: "తేదీలు, మొత్తాలు, షరతులు వెతకడం", step3: "సులభమైన భాషలో రాయడం",
    listenTitle: "వినండి", listenSub: "సులభమైన భాషలో చదివి వినిపిస్తాము", stop: "ఆపు",
    summaryTitle: "సులభమైన వివరణ", simpleMode: "చాలా సులభం",
    factsTitle: "ముఖ్యమైన విషయాలు", checklistTitle: "మీరు చేయవలసిన పనులు",
    addCalendar: "గడువును క్యాలెండర్‌లో పెట్టండి", risksTitle: "జాగ్రత్త పదాలు",
    askTitle: "పత్రం గురించి అడగండి", askPlaceholder: "ఉదా: నేను ఎంత కట్టాలి?", askSend: "అడగండి",
    adviceTitle: "ఇది సలహా కాదు", newDoc: "కొత్త పత్రం", deleteAll: "అంతా తొలగించు",
    fineprint: "అర్థం అనువాదం మరియు సారాంశం మాత్రమే ఇస్తుంది. న్యాయవాది, బ్యాంకు అధికారి లేదా వైద్యుడిని సంప్రదించాల్సిన సందర్భాల్లో దానిని స్పష్టంగా చెబుతుంది.",
    kind: { deadline: "గడువు", amount: "మొత్తం", obligation: "బాధ్యత", consequence: "జరిమానా / పరిణామం", contact: "సంప్రదింపు" },
    pagesRead: (read, total) => `${total} పేజీల్లో ${read} పేజీలు చదివాము`,
    ocrNote: "ఫోటో నుంచి OCR ద్వారా చదివాము", notFoundNote: (n) => `${n} అంశాలు పత్రంలో నిర్ధారించలేక తీసేశాము.`,
    quoteFrom: (p) => `పత్రం నుంచి · పేజీ ${p}`, you: "మీరు",
    suggestions: ["నేను ఎంత కట్టాలి?", "చివరి తేదీ ఏమిటి?", "నేను ఏమి చేయాలి?"],
    errors: { generic: "ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.", busy: "సర్వర్ బిజీగా ఉంది. కొన్ని సెకన్ల తర్వాత మళ్లీ ప్రయత్నించండి.", big: "ఫైల్ చాలా పెద్దది." },
    listening: "చదువుతోంది…", listenFallback: "ఫోన్ వాయిస్‌తో చదువుతోంది…", noAudio: "వాయిస్ అందుబాటులో లేదు.",
    deleted: "అంతా తొలగించాము.", noDeadline: "క్యాలెండర్‌కు పెట్టడానికి తేదీ కనబడలేదు."
  },
  en: {
    brand: "Ardham", tagline: "Any official document, in plain words",
    uploadTitle: "Show the document",
    uploadLede: "Any official paper: a government order, bill, rent agreement, bank letter, hospital discharge summary. Take a photo or send a PDF. We explain it in simple words and read it out loud.",
    pick: "Choose a photo or PDF", pickHint: "PDF, JPG or PNG · 2 pages or more · up to 25MB",
    explainIn: "Explain it in", orSample: "Or try a sample document:",
    privacy: "We do not keep your document unless you allow it. Tap “Delete everything” at any time.",
    working: "Reading the document…", step1: "Reading the pages", step2: "Finding dates, amounts and conditions", step3: "Writing it in simple words",
    listenTitle: "Listen", listenSub: "Read out loud in simple language", stop: "Stop",
    summaryTitle: "What it says", simpleMode: "Very simple",
    factsTitle: "What matters", checklistTitle: "What you need to do",
    addCalendar: "Add the deadline to my calendar", risksTitle: "Watch out for",
    askTitle: "Ask about the document", askPlaceholder: "e.g. How much do I have to pay?", askSend: "Ask",
    adviceTitle: "This is not advice", newDoc: "New document", deleteAll: "Delete everything",
    fineprint: "Ardham explains and translates only. It tells you clearly when to ask a lawyer, bank officer or doctor.",
    kind: { deadline: "Deadline", amount: "Amount", obligation: "Your duty", consequence: "If you don't", contact: "Contact" },
    pagesRead: (read, total) => `Read ${read} of ${total} pages`,
    ocrNote: "Read from a photo with OCR", notFoundNote: (n) => `${n} items could not be confirmed in the document and were removed.`,
    quoteFrom: (p) => `From the document · page ${p}`, you: "You",
    suggestions: ["How much do I have to pay?", "What is the last date?", "What do I need to do?"],
    errors: { generic: "Something went wrong. Please try again.", busy: "The server is busy. Try again in a few seconds.", big: "That file is too big." },
    listening: "Reading out loud…", listenFallback: "Reading with the phone voice…", noAudio: "No voice available.",
    deleted: "Everything deleted.", noDeadline: "No date found to add."
  },
  hi: {
    brand: "अर्थम", tagline: "कोई भी सरकारी कागज़, आसान भाषा में",
    uploadTitle: "कागज़ दिखाइए",
    uploadLede: "कोई भी सरकारी कागज़ — सरकारी आदेश, बिल, किरायानामा, बैंक की चिट्ठी, अस्पताल के कागज़। फोटो लीजिए या PDF भेजिए। हम आसान भाषा में समझाएँगे और पढ़कर सुनाएँगे।",
    pick: "फोटो या PDF चुनिए", pickHint: "PDF, JPG या PNG · 2 पेज या ज़्यादा · 25MB तक",
    explainIn: "किस भाषा में समझाएँ?", orSample: "या नमूना कागज़ से देखिए:",
    privacy: "आपकी अनुमति के बिना हम कागज़ नहीं रखते। कभी भी “सब मिटाएँ” दबा सकते हैं।",
    working: "कागज़ पढ़ रहे हैं…", step1: "पेज पढ़ना", step2: "तारीखें, रकम और शर्तें ढूँढना", step3: "आसान भाषा में लिखना",
    listenTitle: "सुनिए", listenSub: "आसान भाषा में पढ़कर सुनाएँगे", stop: "रोकें",
    summaryTitle: "आसान भाषा में", simpleMode: "बहुत आसान",
    factsTitle: "ज़रूरी बातें", checklistTitle: "आपको क्या करना है",
    addCalendar: "तारीख कैलेंडर में डालें", risksTitle: "ध्यान रखें",
    askTitle: "कागज़ के बारे में पूछिए", askPlaceholder: "जैसे: मुझे कितना देना है?", askSend: "पूछिए",
    adviceTitle: "यह सलाह नहीं है", newDoc: "नया कागज़", deleteAll: "सब मिटाएँ",
    fineprint: "अर्थम सिर्फ़ समझाता और अनुवाद करता है। जब वकील, बैंक अधिकारी या डॉक्टर से पूछना चाहिए, वह साफ़ बताता है।",
    kind: { deadline: "आखिरी तारीख", amount: "रकम", obligation: "आपकी ज़िम्मेदारी", consequence: "न करने पर", contact: "संपर्क" },
    pagesRead: (read, total) => `${total} में से ${read} पेज पढ़े`,
    ocrNote: "फोटो से OCR द्वारा पढ़ा", notFoundNote: (n) => `${n} बातें कागज़ में नहीं मिलीं, हटा दी गईं।`,
    quoteFrom: (p) => `कागज़ से · पेज ${p}`, you: "आप",
    suggestions: ["मुझे कितना देना है?", "आखिरी तारीख क्या है?", "मुझे क्या करना है?"],
    errors: { generic: "कुछ गड़बड़ हुई। फिर कोशिश करें।", busy: "सर्वर व्यस्त है। कुछ सेकंड बाद कोशिश करें।", big: "फ़ाइल बहुत बड़ी है।" },
    listening: "पढ़ रहे हैं…", listenFallback: "फोन की आवाज़ से पढ़ रहे हैं…", noAudio: "आवाज़ उपलब्ध नहीं।",
    deleted: "सब मिटा दिया।", noDeadline: "कैलेंडर में डालने की तारीख नहीं मिली।"
  }
};

const state = { lang: localStorage.getItem("ardham.lang") || "te", doc: null, pages: null, audio: null, speaking: false };

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const t = (key) => (UI[state.lang] || UI.te)[key];

function show(screen) {
  $$(".screen").forEach((el) => el.classList.remove("active"));
  $("#screen-" + screen).classList.add("active");
  window.scrollTo(0, 0);
}

function toast(message, ms = 3200) {
  const el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.hidden = true; }, ms);
}

function applyLanguage() {
  document.body.dataset.lang = state.lang;
  document.documentElement.lang = state.lang;
  $("#langBtn").textContent = state.lang === "te" ? "తెలుగు" : state.lang === "hi" ? "हिन्दी" : "English";
  $$("[data-i18n]").forEach((el) => {
    const value = t(el.dataset.i18n);
    if (typeof value === "string") el.textContent = value;
  });
  $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$("#langChips .chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.lang === state.lang));
  if (state.doc) renderDoc(state.doc);
}

function setBusy(isBusy, hint) {
  show(isBusy ? "loading" : "result");
  if (!isBusy) return;
  const steps = $$("#loadSteps li");
  steps.forEach((s, i) => { s.className = i === 0 ? "now" : ""; });
  $("#loadHint").textContent = hint || "";
  clearInterval(setBusy._timer);
  let index = 0;
  setBusy._timer = setInterval(() => {
    if (index < steps.length - 1) {
      steps[index].className = "done";
      index += 1;
      steps[index].className = "now";
    }
  }, 4200);
}

async function upload(files) {
  if (!files || !files.length) return;
  setBusy(true);
  $("#loadHint").textContent = "";
  try {
    const pages = [];
    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) throw new Error(t("errors").big);
      const extracted = await extractFile(file, (hint) => { $("#loadHint").textContent = hint; });
      const offset = pages.length;
      for (const page of extracted) pages.push({ number: page.number + offset, text: page.text, source: page.source });
    }
    const readable = pages.filter((page) => page.text.trim().length);
    if (!readable.length) throw new Error(t("errors").generic);
    state.pages = pages;
    $("#loadHint").textContent = t("step3");
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pages, lang: state.lang })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || data.detail || t("errors").generic);
    clearInterval(setBusy._timer);
    data.doc_id = Date.now().toString(36);
    data.filename = files.map((file) => file.name).join(", ");
    state.doc = data;
    renderDoc(data);
    show("result");
  } catch (error) {
    clearInterval(setBusy._timer);
    show("upload");
    const message = String(error.message || "");
    const busy = /busy|429|rate/i.test(message);
    toast(busy ? t("errors").busy : (message || t("errors").generic), 5200);
  }
}

function escapeHtml(text) {
  return String(text == null ? "" : text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function quoteBlock(item) {
  if (!item.quote) return "";
  return `<div class="quote">“${escapeHtml(item.quote)}” <span class="pg">— ${escapeHtml(t("quoteFrom")(item.page))}</span></div>`;
}

function renderDoc(doc) {
  $("#docType").textContent = doc.doc_type || (state.lang === "te" ? "పత్రం" : "Document");
  $("#docTitle").textContent = [doc.issuer, doc.doc_date].filter(Boolean).join(" · ") || doc.filename;
  const bits = [t("pagesRead")(doc.pages_read.length, doc.total_pages)];
  if (doc.ocr_pages && doc.ocr_pages.length) bits.push(t("ocrNote"));
  if (doc.dropped_quotes) bits.push(t("notFoundNote")(doc.dropped_quotes));
  $("#docMeta").textContent = bits.join(" · ");

  $("#summaryText").textContent = doc.summary || "";

  $("#factsList").innerHTML = (doc.key_facts || []).map((fact) => `
    <li>
      <div class="kind">${escapeHtml(t("kind")[fact.kind] || fact.kind || "")}</div>
      <div class="label">${escapeHtml(fact.label || "")}</div>
      <div class="value">${escapeHtml(fact.value || "")}</div>
      ${quoteBlock(fact)}
    </li>`).join("") || "<li><div class=\"label\">—</div></li>";

  const done = JSON.parse(localStorage.getItem("ardham.done." + (doc.doc_id || "x")) || "[]");
  $("#checklist").innerHTML = (doc.checklist || []).map((step, index) => `
    <li class="${done.includes(index) ? "done" : ""}">
      <input type="checkbox" id="step${index}" ${done.includes(index) ? "checked" : ""} data-index="${index}">
      <label for="step${index}">${escapeHtml(step.step)}${step.deadline ? `<span class="dl">${escapeHtml(step.deadline)}</span>` : ""}</label>
    </li>`).join("");
  $$("#checklist input").forEach((box) => box.addEventListener("change", () => {
    const list = JSON.parse(localStorage.getItem("ardham.done." + doc.doc_id) || "[]");
    const index = Number(box.dataset.index);
    const next = box.checked ? [...new Set([...list, index])] : list.filter((i) => i !== index);
    localStorage.setItem("ardham.done." + doc.doc_id, JSON.stringify(next));
    box.closest("li").classList.toggle("done", box.checked);
  }));

  $("#risksList").innerHTML = (doc.risks || []).map((risk) => `
    <li>
      <div class="term">${escapeHtml(risk.term || "")}<span class="sev ${escapeHtml(risk.severity || "")}">${escapeHtml(risk.severity || "")}</span></div>
      <div>${escapeHtml(risk.why || "")}</div>
      ${quoteBlock(risk)}
    </li>`).join("");
  $("#risksCard").hidden = !(doc.risks || []).length;

  $("#adviceText").textContent = doc.when_to_ask_professional || "";
  $("#chatLog").innerHTML = "";
  $("#suggest").innerHTML = (t("suggestions") || []).map((q) => `<button type="button" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("");
  $$("#suggest button").forEach((button) => button.addEventListener("click", () => ask(button.dataset.q)));
  $("#simpleToggle").checked = false;
  $("#simpleToggle").onchange = (event) => {
    $("#summaryText").textContent = event.target.checked ? (doc.summary_simple || doc.summary) : doc.summary;
  };
}

function speakScript(doc) {
  const facts = (doc.key_facts || []).slice(0, 6).map((fact) => `${fact.label}: ${fact.value}.`).join(" ");
  const intro = state.lang === "te" ? "ఈ పత్రం చెప్పేది." : state.lang === "hi" ? "यह कागज़ क्या कहता है।" : "This is what the document says.";
  const factsIntro = state.lang === "te" ? "ముఖ్యమైన విషయాలు." : state.lang === "hi" ? "ज़रूरी बातें।" : "What matters.";
  return `${intro} ${doc.summary || ""} ${factsIntro} ${facts}`.trim();
}

function stopAudio() {
  if (state.audio) { state.audio.pause(); state.audio = null; }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  state.speaking = false;
  $("#playBtn").classList.remove("playing");
  $("#stopBtn").hidden = true;
  $("#audioFill").style.width = "0%";
}

async function play() {
  if (state.speaking) { stopAudio(); $("#listenSub").textContent = t("listenSub"); return; }
  if (!state.doc) return;
  const text = speakScript(state.doc);
  state.speaking = true;
  $("#playBtn").classList.add("playing");
  $("#stopBtn").hidden = false;
  $("#listenSub").textContent = t("listening");
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, lang: state.lang })
    });
    if (!response.ok) throw new Error("no server voice");
    const blob = await response.blob();
    const audio = new Audio(URL.createObjectURL(blob));
    state.audio = audio;
    audio.addEventListener("timeupdate", () => {
      if (audio.duration) $("#audioFill").style.width = `${(audio.currentTime / audio.duration) * 100}%`;
    });
    audio.addEventListener("ended", () => { stopAudio(); $("#listenSub").textContent = t("listenSub"); });
    await audio.play();
  } catch (error) {
    speakWithPhone(text);
  }
}

function speakWithPhone(text) {
  if (!window.speechSynthesis) { stopAudio(); toast(t("noAudio")); return; }
  const utterance = new SpeechSynthesisUtterance(text);
  const want = state.lang === "te" ? "te-IN" : state.lang === "hi" ? "hi-IN" : "en-IN";
  utterance.lang = want;
  const voice = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith(want.slice(0, 2)));
  if (voice) utterance.voice = voice;
  utterance.rate = 0.95;
  utterance.onend = () => { stopAudio(); $("#listenSub").textContent = t("listenSub"); };
  $("#listenSub").textContent = t("listenFallback");
  speechSynthesis.speak(utterance);
}

async function ask(question) {
  if (!state.doc || !question) return;
  const log = $("#chatLog");
  const block = document.createElement("div");
  block.className = "qa";
  block.innerHTML = `<div class="q">${escapeHtml(question)}</div><div class="a">…</div>`;
  log.appendChild(block);
  block.scrollIntoView({ behavior: "smooth", block: "nearest" });
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pages: state.pages, question, lang: state.lang, facts: (state.doc.key_facts || []).map((f) => ({ label: f.label, value: f.value, page: f.page })) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || data.detail || t("errors").generic);
    block.classList.toggle("notfound", !data.found);
    block.innerHTML = `<div class="q">${escapeHtml(question)}</div><div class="a">${escapeHtml(data.answer)}</div>${data.found ? quoteBlock(data) : ""}`;
  } catch (error) {
    block.querySelector(".a").textContent = error.message || t("errors").generic;
  }
}

function parseDate(value) {
  const months = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  const text = String(value || "");
  let match = text.match(/(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})/);
  if (match) return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  match = text.match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = text.match(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s+(\d{4})/i);
  if (match) return new Date(Number(match[3]), months.indexOf(match[2].slice(0, 3).toLowerCase()), Number(match[1]));
  match = text.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i);
  if (match) return new Date(Number(match[3]), months.indexOf(match[1].slice(0, 3).toLowerCase()), Number(match[2]));
  return null;
}

function addToCalendar() {
  const facts = (state.doc && state.doc.key_facts) || [];
  const fact = facts.find((f) => f.kind === "deadline" && /\d/.test(f.value || ""));
  const date = fact ? parseDate(fact.value) : null;
  if (!fact || !date) { toast(t("noDeadline")); return; }
  const stamp = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
  const end = new Date(date.getTime() + 86400000);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ardham//EN", "BEGIN:VEVENT",
    "UID:" + Date.now() + "@ardham", "DTSTAMP:" + stamp(new Date()) + "T000000Z",
    "DTSTART;VALUE=DATE:" + stamp(date), "DTEND;VALUE=DATE:" + stamp(end),
    "SUMMARY:" + ((state.doc.doc_type || "Deadline") + " - " + fact.label).replace(/[,;]/g, " "),
    "DESCRIPTION:" + String(fact.quote || "").replace(/[,;]/g, " ").slice(0, 300),
    "END:VEVENT", "END:VCALENDAR"];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ardham-deadline.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function deleteEverything() {
  const docId = state.doc && state.doc.doc_id;
  stopAudio();
  if (docId) localStorage.removeItem("ardham.done." + docId);
  state.doc = null;
  state.pages = null;
  $("#fileInput").value = "";
  toast(t("deleted"));
  show("upload");
}

function bind() {
  $("#pickBtn").addEventListener("click", () => $("#fileInput").click());
  $("#fileInput").addEventListener("change", (event) => upload(event.target.files));
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((name) => drop.addEventListener(name, (event) => {
    event.preventDefault();
    drop.classList.add("over");
  }));
  ["dragleave", "drop"].forEach((name) => drop.addEventListener(name, (event) => {
    event.preventDefault();
    drop.classList.remove("over");
  }));
  drop.addEventListener("drop", (event) => upload(event.dataTransfer.files));
  $$("#langChips .chip").forEach((chip) => chip.addEventListener("click", () => {
    state.lang = chip.dataset.lang;
    localStorage.setItem("ardham.lang", state.lang);
    applyLanguage();
  }));
  $("#langBtn").addEventListener("click", () => {
    const order = ["te", "en", "hi"];
    state.lang = order[(order.indexOf(state.lang) + 1) % order.length];
    localStorage.setItem("ardham.lang", state.lang);
    applyLanguage();
  });
  $$("[data-sample]").forEach((button) => button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const response = await fetch(button.dataset.sample);
      const blob = await response.blob();
      const name = button.dataset.sample.split("/").pop();
      upload([new File([blob], name, { type: blob.type || "application/pdf" })]);
    } catch (error) {
      toast(t("errors").generic);
    } finally {
      button.disabled = false;
    }
  }));
  $("#playBtn").addEventListener("click", play);
  $("#stopBtn").addEventListener("click", () => { stopAudio(); $("#listenSub").textContent = t("listenSub"); });
  $("#askForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const value = $("#askInput").value.trim();
    $("#askInput").value = "";
    ask(value);
  });
  $("#icsBtn").addEventListener("click", addToCalendar);
  $("#newDocBtn").addEventListener("click", () => { stopAudio(); $("#fileInput").value = ""; show("upload"); });
  $("#deleteBtn").addEventListener("click", deleteEverything);
}

bind();
applyLanguage();
