import { extractFile } from "./extract.js?v=4";
import { analyzeDocument, askDocument, hasKey } from "./ai.js?v=4";

const UI = {
  te: {
    brand: "అర్థం", tagline: "అధికారిక పత్రాన్ని సులభంగా అర్థం చేసుకోండి",
    uploadTitle: "పత్రాన్ని చూపండి",
    uploadLede: "ఏదైనా అధికారిక పత్రం — ప్రభుత్వ ఉత్తర్వు, బిల్లు, అద్దె ఒప్పందం, బ్యాంకు లేఖ, ఆసుపత్రి పేపర్లు. ఫోటో తీయండి లేదా PDF పంపండి. మేము సులభమైన భాషలో వివరిస్తాము, చదివి వినిపిస్తాము.",
    pick: "ఫోటో లేదా PDF ఎంచుకోండి", pickHint: "PDF, JPG లేదా PNG · 2 పేజీలు లేదా ఎక్కువ · 25MB వరకు",
    explainIn: "ఏ భాషలో వివరించాలి?", orSample: "లేదా ఒక నమూనా పత్రంతో ప్రయత్నించండి:",
    sampleLabels: { "samples/dlsa-recruitment-notice.pdf": "ప్రభుత్వ నియామక నోటీసు", "samples/ap-govt-tender-notice.pdf": "టెండర్ నోటీసు (6 పేజీలు)", "samples/photo-of-printed-page.jpg": "పేజీ ఫోటో" },
    privacy: "మీరు అనుమతించకపోతే మేము పత్రాన్ని ఉంచుకోము. ఏ సమయంలోనైనా “అంతా తొలగించు” నొక్కవచ్చు.",
    working: "పత్రాన్ని చదువుతున్నాము…", step1: "పేజీలను చదవడం", step2: "తేదీలు, మొత్తాలు, షరతులు వెతకడం", step3: "సులభమైన భాషలో రాయడం",
    listenTitle: "వినండి", listenSub: "సులభమైన భాషలో చదివి వినిపిస్తాము", stop: "ఆపు",
    summaryTitle: "సులభమైన వివరణ", simpleMode: "చాలా సులభం",
    simpleTitle: "చాలా సులభమైన మాటల్లో", transcriptTitle: "పత్రం పూర్తి పాఠ్యం", showText: "చూపించు", hideText: "దాచు",
    transcriptMeta: (n, chars) => `${n} పేజీలు · ${chars} అక్షరాలు`,
    factsTitle: "ముఖ్యమైన విషయాలు", checklistTitle: "మీరు చేయవలసిన పనులు",
    addCalendar: "గడువును క్యాలెండర్‌లో పెట్టండి", risksTitle: "జాగ్రత్త పదాలు",
    noRisks: "చదివిన పేజీల్లో అసాధారణమైన లేదా ప్రమాదకరమైన షరతులు కనబడలేదు.",
    askTitle: "పత్రం గురించి అడగండి", askPlaceholder: "ఉదా: నేను ఎంత కట్టాలి?", askSend: "అడగండి",
    adviceTitle: "ఇది సలహా కాదు", newDoc: "కొత్త పత్రం", deleteAll: "అంతా తొలగించు",
    fineprint: "అర్థం అనువాదం మరియు సారాంశం మాత్రమే ఇస్తుంది. న్యాయవాది, బ్యాంకు అధికారి లేదా వైద్యుడిని సంప్రదించాల్సిన సందర్భాల్లో దానిని స్పష్టంగా చెబుతుంది.",
    kind: { deadline: "గడువు", amount: "మొత్తం", obligation: "బాధ్యత", consequence: "జరిమానా / పరిణామం", contact: "సంప్రదింపు" },
    pagesRead: (read, total) => `${total} పేజీల్లో ${read} పేజీలు చదివాము`,
    ocrNote: "ఫోటో నుంచి OCR ద్వారా చదివాము", notFoundNote: (n) => `${n} అంశాలు పత్రంలో నిర్ధారించలేక తీసేశాము.`,
    quoteFrom: (p) => `పత్రం నుంచి · పేజీ ${p}`, you: "మీరు",
    suggestions: ["నేను ఎంత కట్టాలి?", "చివరి తేదీ ఏమిటి?", "నేను ఏమి చేయాలి?"],
    errors: { generic: "ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.", busy: "AI కొంచెం బిజీగా ఉంది, వేచి ఉండండి", big: "ఫైల్ చాలా పెద్దది.", dayCap: (n) => `ఈ రోజు AI పరిమితి దాదాపు అయిపోయింది. ఇప్పుడు దాదాపు ${n} పేజీల పత్రం వరకు చదవగలము.`, noKey: "AI కీ సెట్ చేయలేదు. నిర్వాహకుడిని సంప్రదించండి.", dayLimit: (m) => `ఈ రోజు AI వాడకం పరిమితి అయిపోయింది. ${m} నిమిషాల తర్వాత మళ్లీ ప్రయత్నించండి, లేదా చిన్న పత్రం పంపండి.` },
    listening: "చదువుతోంది…", listenFallback: "ఫోన్ వాయిస్‌తో చదువుతోంది…", noAudio: "వాయిస్ అందుబాటులో లేదు.",
    deleted: "అంతా తొలగించాము.", noDeadline: "క్యాలెండర్‌కు పెట్టడానికి తేదీ కనబడలేదు."
  },
  en: {
    brand: "Ardham", tagline: "Any official document, in plain words",
    uploadTitle: "Show the document",
    uploadLede: "Any official paper: a government order, bill, rent agreement, bank letter, hospital discharge summary. Take a photo or send a PDF. We explain it in simple words and read it out loud.",
    pick: "Choose a photo or PDF", pickHint: "PDF, JPG or PNG · 2 pages or more · up to 25MB",
    explainIn: "Explain it in", orSample: "Or try a sample document:",
    sampleLabels: { "samples/dlsa-recruitment-notice.pdf": "Government recruitment notice", "samples/ap-govt-tender-notice.pdf": "AP government tender (6 pages)", "samples/photo-of-printed-page.jpg": "Photo of a printed page" },
    privacy: "We do not keep your document unless you allow it. Tap “Delete everything” at any time.",
    working: "Reading the document…", step1: "Reading the pages", step2: "Finding dates, amounts and conditions", step3: "Writing it in simple words",
    listenTitle: "Listen", listenSub: "Read out loud in simple language", stop: "Stop",
    summaryTitle: "What it says", simpleMode: "Very simple",
    simpleTitle: "In the simplest words", transcriptTitle: "The full text of the document", showText: "Show", hideText: "Hide",
    transcriptMeta: (n, chars) => `${n} pages · ${chars} characters`,
    factsTitle: "What matters", checklistTitle: "What you need to do",
    addCalendar: "Add the deadline to my calendar", risksTitle: "Watch out for",
    noRisks: "No unusual or one-sided terms were found in the pages read.",
    askTitle: "Ask about the document", askPlaceholder: "e.g. How much do I have to pay?", askSend: "Ask",
    adviceTitle: "This is not advice", newDoc: "New document", deleteAll: "Delete everything",
    fineprint: "Ardham explains and translates only. It tells you clearly when to ask a lawyer, bank officer or doctor.",
    kind: { deadline: "Deadline", amount: "Amount", obligation: "Your duty", consequence: "If you don't", contact: "Contact" },
    pagesRead: (read, total) => `Read ${read} of ${total} pages`,
    ocrNote: "Read from a photo with OCR", notFoundNote: (n) => `${n} items could not be confirmed in the document and were removed.`,
    quoteFrom: (p) => `From the document · page ${p}`, you: "You",
    suggestions: ["How much do I have to pay?", "What is the last date?", "What do I need to do?"],
    errors: { generic: "Something went wrong. Please try again.", busy: "The AI is busy, waiting", big: "That file is too big.", dayCap: (n) => `Today's AI limit is nearly used up. Right now we can read a document of about ${n} pages.`, noKey: "The AI key is not set on this deployment.", dayLimit: (m) => `Today's AI budget is used up. Try again in ${m} minutes, or upload a shorter document.` },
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
    simpleTitle: "सबसे आसान शब्दों में", transcriptTitle: "कागज़ का पूरा पाठ", showText: "दिखाइए", hideText: "छिपाइए",
    transcriptMeta: (n, chars) => `${n} पेज · ${chars} अक्षर`,
    factsTitle: "ज़रूरी बातें", checklistTitle: "आपको क्या करना है",
    addCalendar: "तारीख कैलेंडर में डालें", risksTitle: "ध्यान रखें",
    noRisks: "पढ़े गए पेजों में कोई असामान्य या एकतरफा शर्त नहीं मिली।",
    askTitle: "कागज़ के बारे में पूछिए", askPlaceholder: "जैसे: मुझे कितना देना है?", askSend: "पूछिए",
    adviceTitle: "यह सलाह नहीं है", newDoc: "नया कागज़", deleteAll: "सब मिटाएँ",
    fineprint: "अर्थम सिर्फ़ समझाता और अनुवाद करता है। जब वकील, बैंक अधिकारी या डॉक्टर से पूछना चाहिए, वह साफ़ बताता है।",
    kind: { deadline: "आखिरी तारीख", amount: "रकम", obligation: "आपकी ज़िम्मेदारी", consequence: "न करने पर", contact: "संपर्क" },
    pagesRead: (read, total) => `${total} में से ${read} पेज पढ़े`,
    ocrNote: "फोटो से OCR द्वारा पढ़ा", notFoundNote: (n) => `${n} बातें कागज़ में नहीं मिलीं, हटा दी गईं।`,
    quoteFrom: (p) => `कागज़ से · पेज ${p}`, you: "आप",
    suggestions: ["मुझे कितना देना है?", "आखिरी तारीख क्या है?", "मुझे क्या करना है?"],
    errors: { generic: "कुछ गड़बड़ हुई। फिर कोशिश करें।", busy: "AI थोड़ा व्यस्त है, रुकिए", big: "फ़ाइल बहुत बड़ी है।", dayCap: (n) => `आज की AI सीमा लगभग खत्म है। अभी हम लगभग ${n} पेज का कागज़ पढ़ सकते हैं।`, noKey: "इस साइट पर AI कुंजी सेट नहीं है।", dayLimit: (m) => `आज की AI सीमा खत्म हो गई है। ${m} मिनट बाद कोशिश करें, या छोटा कागज़ भेजें।` },
    listening: "पढ़ रहे हैं…", listenFallback: "फोन की आवाज़ से पढ़ रहे हैं…", noAudio: "आवाज़ उपलब्ध नहीं।",
    deleted: "सब मिटा दिया।", noDeadline: "कैलेंडर में डालने की तारीख नहीं मिली।"
  }
};


const EXTRA_UI = {
  ta: { uploadTitle: "ஆவணத்தைக் காட்டுங்கள்", pick: "புகைப்படம் அல்லது PDF தேர்ந்தெடுக்கவும்", pickHint: "PDF, JPG அல்லது PNG · 2 பக்கங்கள் அல்லது அதற்கு மேல் · 25MB வரை", explainIn: "எந்த மொழியில் விளக்க வேண்டும்?", orSample: "அல்லது ஒரு மாதிரி ஆவணத்துடன் முயற்சிக்கவும்:", listenTitle: "கேளுங்கள்", listenSub: "எளிய மொழியில் படித்துக் காட்டுகிறோம்", summaryTitle: "எளிய விளக்கம்", factsTitle: "முக்கிய விஷயங்கள்", checklistTitle: "நீங்கள் செய்ய வேண்டியவை", risksTitle: "கவனிக்க வேண்டியவை", askTitle: "ஆவணத்தைப் பற்றிக் கேளுங்கள்", askSend: "கேள்", adviceTitle: "இது ஆலோசனை அல்ல", newDoc: "புதிய ஆவணம்", deleteAll: "அனைத்தையும் நீக்கு", stop: "நிறுத்து", privacy: "நீங்கள் அனுமதிக்காவிட்டால் ஆவணத்தை நாங்கள் சேமிக்க மாட்டோம்." },
  kn: { uploadTitle: "ದಾಖಲೆಯನ್ನು ತೋರಿಸಿ", pick: "ಫೋಟೋ ಅಥವಾ PDF ಆಯ್ಕೆಮಾಡಿ", pickHint: "PDF, JPG ಅಥವಾ PNG · 2 ಪುಟಗಳು ಅಥವಾ ಹೆಚ್ಚು · 25MB ವರೆಗೆ", explainIn: "ಯಾವ ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಬೇಕು?", orSample: "ಅಥವಾ ಮಾದರಿ ದಾಖಲೆಯೊಂದಿಗೆ ಪ್ರಯತ್ನಿಸಿ:", listenTitle: "ಕೇಳಿ", listenSub: "ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಓದಿ ಹೇಳುತ್ತೇವೆ", summaryTitle: "ಸರಳ ವಿವರಣೆ", factsTitle: "ಮುಖ್ಯ ವಿಷಯಗಳು", checklistTitle: "ನೀವು ಮಾಡಬೇಕಾದದ್ದು", risksTitle: "ಗಮನಿಸಿ", askTitle: "ದಾಖಲೆಯ ಬಗ್ಗೆ ಕೇಳಿ", askSend: "ಕೇಳಿ", adviceTitle: "ಇದು ಸಲಹೆ ಅಲ್ಲ", newDoc: "ಹೊಸ ದಾಖಲೆ", deleteAll: "ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ", stop: "ನಿಲ್ಲಿಸಿ", privacy: "ನೀವು ಅನುಮತಿಸದಿದ್ದರೆ ನಾವು ದಾಖಲೆಯನ್ನು ಇಟ್ಟುಕೊಳ್ಳುವುದಿಲ್ಲ." },
  ml: { uploadTitle: "രേഖ കാണിക്കുക", pick: "ഫോട്ടോ അല്ലെങ്കിൽ PDF തിരഞ്ഞെടുക്കുക", pickHint: "PDF, JPG അല്ലെങ്കിൽ PNG · 2 പേജോ അതിൽ കൂടുതലോ · 25MB വരെ", explainIn: "ഏത് ഭാഷയിൽ വിശദീകരിക്കണം?", orSample: "അല്ലെങ്കിൽ ഒരു മാതൃകാ രേഖ ഉപയോഗിച്ച് നോക്കുക:", listenTitle: "കേൾക്കുക", listenSub: "ലളിതമായ ഭാഷയിൽ വായിച്ചു കേൾപ്പിക്കാം", summaryTitle: "ലളിതമായ വിശദീകരണം", factsTitle: "പ്രധാന കാര്യങ്ങൾ", checklistTitle: "നിങ്ങൾ ചെയ്യേണ്ടത്", risksTitle: "ശ്രദ്ധിക്കുക", askTitle: "രേഖയെക്കുറിച്ച് ചോദിക്കുക", askSend: "ചോദിക്കുക", adviceTitle: "ഇത് ഉപദേശമല്ല", newDoc: "പുതിയ രേഖ", deleteAll: "എല്ലാം മായ്ക്കുക", stop: "നിർത്തുക", privacy: "നിങ്ങൾ അനുവദിക്കാതെ ഞങ്ങൾ രേഖ സൂക്ഷിക്കുന്നില്ല." },
  mr: { uploadTitle: "कागदपत्र दाखवा", pick: "फोटो किंवा PDF निवडा", pickHint: "PDF, JPG किंवा PNG · 2 पाने किंवा जास्त · 25MB पर्यंत", explainIn: "कोणत्या भाषेत समजावून सांगायचे?", orSample: "किंवा नमुना कागदपत्रासह प्रयत्न करा:", listenTitle: "ऐका", listenSub: "सोप्या भाषेत वाचून दाखवतो", summaryTitle: "सोपी माहिती", factsTitle: "महत्त्वाच्या गोष्टी", checklistTitle: "तुम्हाला काय करायचे आहे", risksTitle: "लक्ष द्या", askTitle: "कागदपत्राबद्दल विचारा", askSend: "विचारा", adviceTitle: "हे सल्ला नाही", newDoc: "नवीन कागदपत्र", deleteAll: "सर्व हटवा", stop: "थांबा", privacy: "तुमची परवानगी नसेल तर आम्ही कागदपत्र ठेवत नाही." },
  bn: { uploadTitle: "নথিটি দেখান", pick: "ছবি বা PDF বেছে নিন", pickHint: "PDF, JPG বা PNG · ২ পাতা বা বেশি · 25MB পর্যন্ত", explainIn: "কোন ভাষায় বোঝাব?", orSample: "অথবা একটি নমুনা নথি দিয়ে চেষ্টা করুন:", listenTitle: "শুনুন", listenSub: "সহজ ভাষায় পড়ে শোনাব", summaryTitle: "সহজ ব্যাখ্যা", factsTitle: "গুরুত্বপূর্ণ বিষয়", checklistTitle: "আপনাকে যা করতে হবে", risksTitle: "সাবধান", askTitle: "নথি সম্পর্কে জিজ্ঞাসা করুন", askSend: "জিজ্ঞাসা", adviceTitle: "এটি পরামর্শ নয়", newDoc: "নতুন নথি", deleteAll: "সব মুছুন", stop: "থামুন", privacy: "আপনি অনুমতি না দিলে আমরা নথি রাখি না।" },
  gu: { uploadTitle: "દસ્તાવેજ બતાવો", pick: "ફોટો અથવા PDF પસંદ કરો", pickHint: "PDF, JPG અથવા PNG · 2 પાના કે વધુ · 25MB સુધી", explainIn: "કઈ ભાષામાં સમજાવવું?", orSample: "અથવા નમૂના દસ્તાવેજ સાથે પ્રયત્ન કરો:", listenTitle: "સાંભળો", listenSub: "સરળ ભાષામાં વાંચીને સંભળાવીશું", summaryTitle: "સરળ સમજૂતી", factsTitle: "મહત્વની બાબતો", checklistTitle: "તમારે શું કરવાનું છે", risksTitle: "ધ્યાન રાખો", askTitle: "દસ્તાવેજ વિશે પૂછો", askSend: "પૂછો", adviceTitle: "આ સલાહ નથી", newDoc: "નવો દસ્તાવેજ", deleteAll: "બધું ડિલીટ કરો", stop: "બંધ કરો", privacy: "તમે પરવાનગી ન આપો તો અમે દસ્તાવેજ રાખતા નથી." },
  pa: { uploadTitle: "ਦਸਤਾਵੇਜ਼ ਦਿਖਾਓ", pick: "ਫੋਟੋ ਜਾਂ PDF ਚੁਣੋ", pickHint: "PDF, JPG ਜਾਂ PNG · 2 ਸਫ਼ੇ ਜਾਂ ਵੱਧ · 25MB ਤੱਕ", explainIn: "ਕਿਸ ਭਾਸ਼ਾ ਵਿੱਚ ਸਮਝਾਉਣਾ ਹੈ?", orSample: "ਜਾਂ ਨਮੂਨਾ ਦਸਤਾਵੇਜ਼ ਨਾਲ ਕੋਸ਼ਿਸ਼ ਕਰੋ:", listenTitle: "ਸੁਣੋ", listenSub: "ਸੌਖੀ ਭਾਸ਼ਾ ਵਿੱਚ ਪੜ੍ਹ ਕੇ ਸੁਣਾਵਾਂਗੇ", summaryTitle: "ਸੌਖੀ ਸਮਝ", factsTitle: "ਜ਼ਰੂਰੀ ਗੱਲਾਂ", checklistTitle: "ਤੁਹਾਨੂੰ ਕੀ ਕਰਨਾ ਹੈ", risksTitle: "ਧਿਆਨ ਰੱਖੋ", askTitle: "ਦਸਤਾਵੇਜ਼ ਬਾਰੇ ਪੁੱਛੋ", askSend: "ਪੁੱਛੋ", adviceTitle: "ਇਹ ਸਲਾਹ ਨਹੀਂ ਹੈ", newDoc: "ਨਵਾਂ ਦਸਤਾਵੇਜ਼", deleteAll: "ਸਭ ਮਿਟਾਓ", stop: "ਰੋਕੋ", privacy: "ਜੇ ਤੁਸੀਂ ਇਜਾਜ਼ਤ ਨਾ ਦਿਓ ਤਾਂ ਅਸੀਂ ਦਸਤਾਵੇਜ਼ ਨਹੀਂ ਰੱਖਦੇ।" },
  or: { uploadTitle: "ଦଲିଲ ଦେଖାନ୍ତୁ", pick: "ଫଟୋ କିମ୍ବା PDF ବାଛନ୍ତୁ", pickHint: "PDF, JPG କିମ୍ବା PNG · ୨ ପୃଷ୍ଠା କିମ୍ବା ଅଧିକ · 25MB ପର୍ଯ୍ୟନ୍ତ", explainIn: "କେଉଁ ଭାଷାରେ ବୁଝାଇବେ?", orSample: "କିମ୍ବା ଏକ ନମୁନା ଦଲିଲ ସହିତ ଚେଷ୍ଟା କରନ୍ତୁ:", listenTitle: "ଶୁଣନ୍ତୁ", listenSub: "ସରଳ ଭାଷାରେ ପଢ଼ି ଶୁଣାଇବୁ", summaryTitle: "ସରଳ ବ୍ୟାଖ୍ୟା", factsTitle: "ମୁଖ୍ୟ କଥା", checklistTitle: "ଆପଣ କଣ କରିବେ", risksTitle: "ଧ୍ୟାନ ଦିଅନ୍ତୁ", askTitle: "ଦଲିଲ ବିଷୟରେ ପଚାରନ୍ତୁ", askSend: "ପଚାରନ୍ତୁ", adviceTitle: "ଏହା ପରାମର୍ଶ ନୁହେଁ", newDoc: "ନୂଆ ଦଲିଲ", deleteAll: "ସବୁ ଡିଲିଟ କରନ୍ତୁ", stop: "ବନ୍ଦ କରନ୍ତୁ", privacy: "ଆପଣ ଅନୁମତି ନଦେଲେ ଆମେ ଦଲିଲ ରଖୁନାହୁଁ।" },
  ur: { uploadTitle: "دستاویز دکھائیں", pick: "تصویر یا PDF منتخب کریں", pickHint: "PDF, JPG یا PNG · 2 صفحات یا زیادہ · 25MB تک", explainIn: "کس زبان میں سمجھائیں؟", orSample: "یا نمونہ دستاویز کے ساتھ کوشش کریں:", listenTitle: "سنیں", listenSub: "آسان زبان میں پڑھ کر سنائیں گے", summaryTitle: "آسان وضاحت", factsTitle: "اہم باتیں", checklistTitle: "آپ کو کیا کرنا ہے", risksTitle: "دھیان دیں", askTitle: "دستاویز کے بارے میں پوچھیں", askSend: "پوچھیں", adviceTitle: "یہ مشورہ نہیں ہے", newDoc: "نئی دستاویز", deleteAll: "سب مٹا دیں", stop: "رکیں", privacy: "آپ کی اجازت کے بغیر ہم دستاویز نہیں رکھتے۔" },
  as: { uploadTitle: "নথিখন দেখুৱাওক", pick: "ফটো বা PDF বাছনি কৰক", pickHint: "PDF, JPG বা PNG · ২ পৃষ্ঠা বা অধিক · 25MB পৰ্যন্ত", explainIn: "কোন ভাষাত বুজাব?", orSample: "বা এটা নমুনা নথিৰ সৈতে চেষ্টা কৰক:", listenTitle: "শুনক", listenSub: "সৰল ভাষাত পঢ়ি শুনাম", summaryTitle: "সৰল ব্যাখ্যা", factsTitle: "গুৰুত্বপূৰ্ণ কথা", checklistTitle: "আপুনি কি কৰিব", risksTitle: "সাৱধান", askTitle: "নথিৰ বিষয়ে সোধক", askSend: "সোধক", adviceTitle: "এইটো পৰামৰ্শ নহয়", newDoc: "নতুন নথি", deleteAll: "সকলো মচক", stop: "বন্ধ কৰক", privacy: "আপুনি অনুমতি নিদিলে আমি নথি ৰখা নাই।" }
};
for (const [code, strings] of Object.entries(EXTRA_UI)) {
  UI[code] = { ...UI.en, ...strings, kind: UI.en.kind, errors: UI.en.errors, suggestions: UI.en.suggestions };
}

const state = { lang: localStorage.getItem("ardham.lang") || "en", doc: null, pages: null, audio: null, speaking: false };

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
  const native = { te: "తెలుగు", hi: "हिन्दी", en: "English", ta: "தமிழ்", kn: "ಕನ್ನಡ", ml: "മലയാളം", mr: "मराठी", bn: "বাংলা", gu: "ગુજરાતી", pa: "ਪੰਜਾਬੀ", or: "ଓଡ଼ିଆ", ur: "اردو", as: "অসমীয়া" };
  $("#langBtn").textContent = native[state.lang] || "English";
  const resultBtn = $("#resultLangBtn");
  if (resultBtn) resultBtn.textContent = (native[state.lang] || "English") + " ▾";
  $$("[data-i18n]").forEach((el) => {
    const value = t(el.dataset.i18n);
    if (typeof value === "string") el.textContent = value;
  });
  $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$("#langChips .chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.lang === state.lang));
  const sampleLabels = t("sampleLabels") || {};
  $$("[data-sample]").forEach((btn) => {
    btn.textContent = sampleLabels[btn.dataset.sample] || btn.dataset.name || btn.textContent;
  });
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
    const data = await runAnalysis(pages);
    clearInterval(setBusy._timer);
    data.doc_id = Date.now().toString(36);
    data.filename = Array.from(files).map((file) => file.name).join(", ");
    state.doc = data;
    renderDoc(data);
    show("result");
  } catch (error) {
    clearInterval(setBusy._timer);
    show("upload");
    window.__ardhamLastError = String((error && error.message) || error);
    toast(friendlyError(error), 6000);
  }
}

function countdown(text) {
  let left = Math.max(1, Math.ceil(text));
  return new Promise((resolve) => {
    const tick = () => {
      $("#loadHint").textContent = `${t("errors").busy} (${left}s)`;
      left -= 1;
      if (left < 0) resolve();
      else setTimeout(tick, 1000);
    };
    tick();
  });
}

async function runAnalysis(pages) {
  return analyzeDocument(pages, state.lang, {
    onProgress: (index, count) => { $("#loadHint").textContent = `${t("step2")} (${index + 1}/${count})`; },
    onWait: (seconds) => countdown(seconds)
  });
}

async function postWithRetry(url, payload, tries = 6) {
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) return data;
    const wait = Number(data.retry_after || 0);
    if ((response.status === 503 || response.status === 502 || response.status === 504) && attempt < tries) {
      await countdown(wait || 6);
      continue;
    }
    throw new Error(data.error || data.detail || t("errors").generic);
  }
  throw new Error(t("errors").busy);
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
  $("#simpleText").textContent = doc.summary_simple || doc.summary || "";
  renderTranscript();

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
  $("#risksCard").hidden = false;
  if (!(doc.risks || []).length) {
    $("#risksList").innerHTML = `<li class="none">${escapeHtml(t("noRisks"))}</li>`;
  }

  $("#adviceText").textContent = doc.when_to_ask_professional || "";
  $("#chatLog").innerHTML = "";
  $("#suggest").innerHTML = (t("suggestions") || []).map((q) => `<button type="button" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("");
  $$("#suggest button").forEach((button) => button.addEventListener("click", () => ask(button.dataset.q)));
}

function renderTranscript() {
  const pages = state.pages || [];
  const body = $("#transcriptBody");
  const chars = pages.reduce((sum, page) => sum + page.text.length, 0);
  $("#transcriptMeta").textContent = t("transcriptMeta")(pages.length, chars);
  body.innerHTML = pages.map((page) => {
    const label = `${page.number}${page.source === "ocr" ? " · OCR" : ""}`;
    return `<section class="transcript-page"><h4>${escapeHtml(label)}</h4><pre>${escapeHtml(page.text)}</pre></section>`;
  }).join("");
}

function speakScript(doc) {
  const facts = (doc.key_facts || []).slice(0, 6).map((fact) => `${fact.label}: ${fact.value}.`).join(" ");
  const spoken = doc.summary_simple || doc.summary || "";
  const factsIntro = state.lang === "te" ? "ముఖ్యమైన విషయాలు." : state.lang === "hi" ? "ज़रूरी बातें।" : "What matters.";
  return `${spoken} ${factsIntro} ${facts}`.trim();
}

function stopAudio() {
  if (state.audio) { state.audio.pause(); state.audio = null; }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  state.speaking = false;
  $("#playBtn").classList.remove("playing");
  $("#playBtn").setAttribute("aria-pressed", "false");
  $("#stopBtn").hidden = true;
  $("#audioFill").style.width = "0%";
}

async function play() {
  if (state.speaking) { stopAudio(); $("#listenSub").textContent = t("listenSub"); return; }
  if (!state.doc) return;
  const text = speakScript(state.doc);
  state.speaking = true;
  $("#playBtn").classList.add("playing");
  $("#playBtn").setAttribute("aria-pressed", "true");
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
    const data = await askDocument(state.pages, question, state.lang, {
      onWait: (seconds) => { block.querySelector(".a").textContent = `${t("errors").busy} (${Math.ceil(seconds)}s)`; },
      facts: (state.doc.key_facts || []).map((f) => ({ label: f.label, value: f.value, page: f.page }))
    });
    block.classList.toggle("notfound", !data.found);
    block.innerHTML = `<div class="q">${escapeHtml(question)}</div><div class="a">${escapeHtml(data.answer)}</div>${data.found ? quoteBlock(data) : ""}`;
  } catch (error) {
    block.querySelector(".a").textContent = friendlyError(error);
  }
}

function friendlyError(error) {
  const message = String((error && error.message) || "");
  if (message === "NO_KEY") return t("errors").noKey;
  if (message.startsWith("BUSY")) return t("errors").busy;
  if (message.startsWith("DAY_CAP:")) return t("errors").dayCap(Number(message.split(":")[1]) || 0);
  if (message.startsWith("DAY_LIMIT:")) return t("errors").dayLimit(Number(message.split(":")[1]) || 0);
  if (message === "BAD_JSON") return t("errors").generic;
  return message || t("errors").generic;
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

async function reanalyze() {
  if (!state.pages) return;
  stopAudio();
  setBusy(true);
  $("#loadHint").textContent = t("step3");
  try {
    const data = await runAnalysis(state.pages);
    clearInterval(setBusy._timer);
    data.doc_id = state.doc ? state.doc.doc_id : Date.now().toString(36);
    data.filename = state.doc ? state.doc.filename : "";
    state.doc = data;
    renderDoc(data);
    show("result");
  } catch (error) {
    clearInterval(setBusy._timer);
    show("result");
    window.__ardhamLastError = String((error && error.message) || error);
    toast(friendlyError(error), 6000);
  }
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
  $("#resultLangBtn").addEventListener("click", () => {
    const picker = $("#resultLangPicker");
    if (!picker.hidden) { picker.hidden = true; return; }
    const native = { te: "తెలుగు", hi: "हिन्दी", en: "English", ta: "தமிழ்", kn: "ಕನ್ನಡ", ml: "മലയാളം", mr: "मराठी", bn: "বাংলা", gu: "ગુજરાતી", pa: "ਪੰਜਾਬੀ", or: "ଓଡ଼ିଆ", ur: "اردو", as: "অসমীয়া" };
    picker.innerHTML = Object.keys(native).map((code) =>
      `<button type="button" class="chip ${code === state.lang ? "active" : ""}" data-lang="${code}">${native[code]}</button>`).join("");
    picker.hidden = false;
    picker.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", async () => {
      picker.hidden = true;
      if (chip.dataset.lang === state.lang) return;
      state.lang = chip.dataset.lang;
      localStorage.setItem("ardham.lang", state.lang);
      applyLanguage();
      await reanalyze();
    }));
  });
  $("#transcriptBtn").addEventListener("click", () => {
    const body = $("#transcriptBody");
    body.hidden = !body.hidden;
    $("#transcriptBtn").textContent = body.hidden ? t("showText") : t("hideText");
    $("#transcriptBtn").setAttribute("aria-expanded", String(!body.hidden));
  });
  $("#icsBtn").addEventListener("click", addToCalendar);
  $("#newDocBtn").addEventListener("click", () => { stopAudio(); $("#fileInput").value = ""; show("upload"); });
  $("#deleteBtn").addEventListener("click", deleteEverything);
}

bind();
applyLanguage();
