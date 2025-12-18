import React, { useEffect, useRef, useState } from "react";
// html2pdf.js is assumed to be loaded globally via a script tag.

const BACKEND_BASE = "http://127.0.0.1:5000";

const LANG_OPTIONS = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi (हिंदी)" },
  { code: "kn", label: "Kannada (ಕನ್ನಡ)" },
  { code: "te", label: "Telugu (తెలుగు)" },
  { code: "ta", label: "Tamil (தமிழ்)" },
  { code: "ml", label: "Malayalam (മലയാളം)" },
  { code: "bn", label: "Bengali (বাংলা)" },
  { code: "or", label: "Odia (ଓଡ଼ିଆ)" },
  { code: "pa", label: "Punjabi (ਪੰਜਾਬੀ)" },
];

// EN labels as fallback
const EN_LABELS = {
  speak: "Start Speak",
  pause: "Pause",
  resume: "Resume",
  stop: "Stop",
  submit: "Submit",
  listen: "Listen to Response",
  downloadPdf: "Download PDF Report",
  lawyerConnect: "Connect to Nearest Lawyer",
  connectPrompt: "Would you like to connect with a verified legal expert based on your case category?",
  languageLabel: "Language:",
  placeholder: "Type or speak your legal query in the selected language...",
  responseTitle: "Legal Response",
  query: "Query:",
  category: "Category:",
  subcategory: "Subcategory:",
  actionSteps: "Action Steps:",
  lawyerType: "Lawyer Type:",
  estimatedTime: "Estimated Time:",
  estimatedCost: "Estimated Cost:",
};

// Add proper labels for all 9 languages here (abbreviated for brevity)
const LABELS = {
  en: EN_LABELS,
  hi: {
    speak: "बोलना शुरू करें",
    pause: "रोकें",
    resume: "जारी रखें",
    stop: "बंद",
    submit: "सबमिट करें",
    listen: "उत्तर सुनें",
    downloadPdf: "पीडीएफ रिपोर्ट डाउनलोड करें",
    lawyerConnect: "निकटतम वकील से संपर्क करें",
    connectPrompt: "क्या आप अपने केस श्रेणी के अनुसार प्रमाणित वकील से संपर्क करना चाहते हैं?",
    languageLabel: "भाषा:",
    placeholder: "चयनित भाषा में अपनी कानूनी प्रश्न टाइप करें या बोलें...",
    responseTitle: "कानूनी प्रतिक्रिया",
    query: "प्रश्न:",
    category: "श्रेणी:",
    subcategory: "उपश्रेणी:",
    actionSteps: "कार्यवाही के कदम:",
    lawyerType: "वकील का प्रकार:",
    estimatedTime: "अनुमानित समय:",
    estimatedCost: "अनुमानित लागत:",
  },
  bn: {
    speak: "কথা বলা শুরু করুন",
    pause: "থামান",
    resume: "আবার শুরু করুন",
    stop: "বন্ধ করুন",
    submit: "জমা দিন",
    listen: "উত্তর শুনুন",
    downloadPdf: "পিডিএফ রিপোর্ট ডাউনলোড করুন",
    lawyerConnect: "নিকটতম আইনজীবীর সাথে সংযোগ করুন",
    connectPrompt: "আপনি কি আপনার মামলার বিভাগ অনুযায়ী একজন যাচাইকৃত আইনজীবীর সাথে সংযোগ করতে চান?",
    languageLabel: "ভাষা:",
    placeholder: "নির্বাচিত ভাষায় আপনার আইনি প্রশ্ন টাইপ করুন বা বলুন...",
    responseTitle: "আইনি প্রতিক্রিয়া",
    query: "প্রশ্ন:",
    category: "বিভাগ:",
    subcategory: "উপবিভাগ:",
    actionSteps: "প্রয়োজনীয় পদক্ষেপ:",
    lawyerType: "আইনজীবীর ধরন:",
    estimatedTime: "আনুমানিক সময়:",
    estimatedCost: "আনুমানিক খরচ:",
  },
  // For other languages, repeat similarly...
  kn: { ...EN_LABELS, placeholder: "ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ನಿಮ್ಮ ಕಾನೂನು ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ..." },
  te: { ...EN_LABELS, placeholder: "ఎంచుకున్న భాషలో మీ చట్టపరమైన ప్రశ్నను టైప్ చేయండి లేదా మాట్లాడు..." },
  ta: { ...EN_LABELS, placeholder: "தேர்ந்தெடுக்கப்பட்ட மொழியில் உங்கள் சட்டப்பூர்வ வினவலை தட்டச்சு செய்யவும் அல்லது பேசவும்..." },
  ml: { ...EN_LABELS, placeholder: "തിരഞ്ഞെടുത്ത ഭാഷയിൽ നിങ്ങളുടെ നിയമപരമായ ചോദ്യം ടൈപ്പ് ചെയ്യുക അല്ലെങ്കിൽ സംസാരിക്കുക..." },
  pa: { ...EN_LABELS, placeholder: "ਚੁਣੀ ਹੋਈ ਭਾਸ਼ਾ ਵਿੱਚ ਆਪਣਾ ਕਾਨੂੰਨੀ ਸਵਾਲ ਟਾਈਪ ਕਰੋ ਜਾਂ ਬੋਲੋ..." },
  or: { ...EN_LABELS, placeholder: "ମନୋନୀତ ଭାଷାରେ ଆପଣଙ୍କ ଆଇନଗତ ପ୍ରଶ୍ନ ଟାଇପ୍ କରନ୍ତୁ କିମ୍ବା କୁହନ୍ତୁ..." },
};

export default function App() {
  const [language, setLanguage] = useState("en");
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Recording
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // TTS
  const ttsAudioRef = useRef(null);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);

  useEffect(() => {
    fetch(`${BACKEND_BASE}/api/v1/health`).then(r => r.json()).then(console.log).catch(console.warn);
    // preload voices for TTS
    window.speechSynthesis.getVoices();
  }, []);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mr = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current = mr;
      mr.ondataavailable = e => e.data.size > 0 && audioChunksRef.current.push(e.data);
      mr.onstop = onRecordingStop;
      mr.start();
      setIsRecording(true);
      setIsPaused(false);
    } catch {
      alert("Microphone permission required!");
    }
  }

  function togglePauseResumeRecording() {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    if (mr.state === "recording") { mr.pause(); setIsPaused(true); }
    else if (mr.state === "paused") { mr.resume(); setIsPaused(false); }
  }

  function stopRecording() {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    mr.stop();
    if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(t => t.stop());
    setIsRecording(false);
    setIsPaused(false);
  }

  async function onRecordingStop() {
    const chunks = audioChunksRef.current;
    if (!chunks.length) return;
    const blob = new Blob(chunks, { type: chunks[0].type });
    const form = new FormData();
    form.append("audio", blob, "speech.webm");
    form.append("language", language);
    try {
      const res = await fetch(`${BACKEND_BASE}/api/v1/speech-to-text`, { method: "POST", body: form });
      const data = await res.json();
      if (data.transcript) setQuery(prev => prev ? prev + " " + data.transcript : data.transcript);
    } catch { alert("STT failed."); }
    audioChunksRef.current = [];
  }

  async function handleSubmit() {
    if (!query.trim()) return alert("Please enter query!");
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch(`${BACKEND_BASE}/api/v1/classify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim(), target_lang: language }),
      });
      const data = await res.json();
      setResponse(data);
    } catch { alert("Classification failed."); }
    finally { setLoading(false); }
  }

  // Multilingual TTS
  async function handleTtsPlay() {
    if (!response) return;
    // build text
    const L = LABELS[language] || LABELS.en;
    const text = [
      `${L.query} ${query}`,
      `${L.category} ${response.main_classification}`,
      `${L.subcategory} ${response.sub_classification}`,
      `${L.actionSteps} ${Array.isArray(response.action_steps) ? response.action_steps.join(". ") : response.action_steps}`,
      `${L.lawyerType} ${response.lawyer_connect_info}`,
      `${L.estimatedTime} ${response.estimated_time_period}`,
      `${L.estimatedCost} ${response.estimated_cost_details}`,
    ].join(". ");

    // Use browser TTS with language-specific voice
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    utter.voice = voices.find(v => v.lang.startsWith(language)) || voices[0];
    utter.lang = language;
    utter.onend = () => setIsTtsPlaying(false);
    window.speechSynthesis.speak(utter);
    ttsAudioRef.current = utter;
    setIsTtsPlaying(true);
  }

  function handleTtsPause() { if (isTtsPlaying) window.speechSynthesis.pause(); setIsTtsPlaying(false); }
  function handleTtsResume() { if (!isTtsPlaying) window.speechSynthesis.resume(); setIsTtsPlaying(true); }
  function handleTtsStop() { window.speechSynthesis.cancel(); setIsTtsPlaying(false); }

  function handleDownloadPdf() {
  if (typeof html2pdf === 'undefined') {
    alert("PDF generation library not loaded.");
    return;
  }
  if (!response) return alert("No response to generate PDF");

  const el = document.getElementById("pdfContent");

  // Ensure user-selected language font is applied
  const style = document.createElement('style');
  style.innerHTML = `
    * {
      font-family: 'Noto Sans', 'Noto Sans Bengali', 'Noto Sans Kannada', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Malayalam', 'Noto Sans Oriya', 'Noto Sans Gurmukhi', sans-serif !important;
    }
  `;
  document.head.appendChild(style);

  const opt = {
    margin: 0.5,
    filename: "NyaySaathi_Report.pdf",
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, letterRendering: true, useCORS: true },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['css', 'legacy'] }
  };

  html2pdf().set(opt).from(el).save().finally(() => {
    document.head.removeChild(style);
    setQuery("");
    setResponse(null);
  });
}

  const L = LABELS[language] || LABELS.en;

  return (
    <div className="min-h-screen p-6 bg-gray-100 flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6" style={{ fontFamily: `'Noto Sans', sans-serif` }}>
        <h1 className="text-4xl font-extrabold text-indigo-700 text-center mb-4">NyaySaathi</h1>
        <p className="text-center text-gray-500 mb-6">ML-Based Multilingual Legal Assistance System</p>

        <div className="flex items-center gap-4 mb-4">
          <label className="font-medium">{L.languageLabel}</label>
          <select value={language} onChange={e => setLanguage(e.target.value)} className="p-2 border rounded">
            {LANG_OPTIONS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>

        <textarea
          value={query}
          onChange={e => setQuery(e.target.value)}
          rows={4}
          placeholder={L.placeholder}
          className="w-full p-3 border rounded mb-4 focus:outline-none focus:ring focus:border-indigo-500"
        />

        <div className="flex gap-2 mb-4">
          <button onClick={startRecording} disabled={isRecording} className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-indigo-400">
            {isRecording ? (isPaused ? "Recording (paused)" : "Recording...") : L.speak}
          </button>
          <button onClick={togglePauseResumeRecording} disabled={!isRecording} className="flex-1 bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600 disabled:bg-yellow-300">
            {isPaused ? L.resume : L.pause}
          </button>
          <button onClick={stopRecording} disabled={!isRecording} className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600 disabled:bg-red-300">{L.stop}</button>
        </div>

        <button onClick={handleSubmit} className="w-full bg-green-600 text-white py-3 rounded mb-4 disabled:bg-green-300" disabled={loading}>{loading ? "Processing..." : L.submit}</button>

        {response && (
          <div id="pdfContent" className="bg-gray-50 p-4 rounded mb-4 shadow-inner">
            <h2 className="text-2xl font-bold mb-2 text-indigo-800">{L.responseTitle}</h2>
            <p className="mb-2"><strong>{L.query}</strong> {query}</p>
            <p className="mb-2"><strong>{L.category}</strong> {response.main_classification}</p>
            <p className="mb-2"><strong>{L.subcategory}</strong> {response.sub_classification}</p>
            <div>
              <strong className="block mb-1">{L.actionSteps}</strong>
              <ol className="list-decimal list-inside ml-4 mt-1 mb-2">
                {Array.isArray(response.action_steps) ? response.action_steps.map((s,i) => <li key={i}>{s}</li>) : <li>{response.action_steps}</li>}
              </ol>
            </div>
            <p className="mb-2"><strong>{L.lawyerType}</strong> {response.lawyer_connect_info}</p>
            <p className="mb-2"><strong>{L.estimatedTime}</strong> {response.estimated_time_period}</p>
            <p className="mb-2"><strong>{L.estimatedCost}</strong> {response.estimated_cost_details}</p>

            <div className="flex gap-2 mt-4 flex-wrap">
              <button onClick={handleTtsPlay} className={`flex-1 min-w-[100px] py-2 rounded text-white ${isTtsPlaying ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`} disabled={isTtsPlaying}>{L.listen}</button>
              <button onClick={handleTtsPause} className="min-w-[70px] bg-yellow-500 text-white py-2 rounded px-4 hover:bg-yellow-600">Pause</button>
              <button onClick={handleTtsResume} className="min-w-[70px] bg-green-500 text-white py-2 rounded px-4 hover:bg-green-600">Resume</button>
              <button onClick={handleTtsStop} className="min-w-[70px] bg-red-500 text-white py-2 rounded px-4 hover:bg-red-600">Stop</button>
              <button onClick={handleDownloadPdf} className="flex-1 min-w-[100px] bg-purple-600 text-white py-2 rounded hover:bg-purple-700">{L.downloadPdf}</button>
              <button onClick={handleLawyerConnect} className="flex-1 min-w-[100px] bg-red-600 text-white py-2 rounded hover:bg-red-700">{L.lawyerConnect}</button>
            </div>
          </div>
        )}

        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans&family=Noto+Sans+Bengali&family=Noto+Sans+Tamil&family=Noto+Sans+Gujarati&family=Noto+Sans+Kannada&family=Noto+Sans+Malayalam&family=Noto+Sans+Oriya&family=Noto+Sans+Telugu&family=Noto+Sans+Gurmukhi&display=swap" rel="stylesheet" />
      </div>
    </div>
  );
}
