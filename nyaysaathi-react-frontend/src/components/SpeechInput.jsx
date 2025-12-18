// frontend/src/components/SpeechInput.jsx
import React, { useState, useEffect } from "react";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function SpeechInput({ lang, querySegments, setQuerySegments }) {
  const [recognition, setRecognition] = useState(null);
  const [listening, setListening] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (Recognition) {
      const rec = new Recognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setQuerySegments([...querySegments, text]);
      };

      rec.onend = () => {
        setListening(false);
        setPaused(false);
      };

      rec.onerror = (e) => {
        console.error("Speech recognition error:", e.error);
        setListening(false);
        setPaused(false);
        alert("Speech recognition failed. Check permissions or browser support.");
      };

      setRecognition(rec);
    }
  }, [querySegments, setQuerySegments]);

  const startListening = () => {
    if (!recognition) return;
    recognition.lang = lang + (lang !== "en" ? "-IN" : "-US");
    recognition.start();
    setListening(true);
    setPaused(false);
  };

  const pauseListening = () => {
    if (recognition && listening) {
      recognition.stop();
      setPaused(true);
      setListening(false);
    }
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
      setListening(false);
      setPaused(false);
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Your Legal Query
      </label>
      <textarea
        rows="4"
        value={querySegments.join(" ")}
        placeholder="Type or speak your legal query..."
        onChange={(e) => setQuerySegments([e.target.value])}
        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 mb-2"
      />

      <div className="flex space-x-2">
        <button
          onClick={startListening}
          className={`flex-1 py-2 rounded-lg text-white ${
            listening ? "bg-gray-500" : "bg-indigo-600 hover:bg-indigo-700"
          }`}
          disabled={listening}
        >
          {listening ? "Listening..." : "🎤 Speak"}
        </button>

        <button
          onClick={pauseListening}
          className="flex-1 py-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600"
          disabled={!listening}
        >
          ⏸ Pause
        </button>

        <button
          onClick={stopListening}
          className="flex-1 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
        >
          ⏹ Stop
        </button>
      </div>
    </div>
  );
}
