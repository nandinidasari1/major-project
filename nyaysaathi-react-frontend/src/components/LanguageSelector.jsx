// frontend/src/components/LanguageSelector.jsx
import React from "react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "kn", label: "Kannada" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
  { code: "bn", label: "Bengali" },
  { code: "or", label: "Odia" },
  { code: "pa", label: "Punjabi" },
];

export default function LanguageSelector({ lang, setLang }) {
  return (
    <div className="mb-4">
      <label className="text-lg font-medium text-indigo-800 mr-2">
        Select Language:
      </label>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        className="p-2 border border-indigo-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
