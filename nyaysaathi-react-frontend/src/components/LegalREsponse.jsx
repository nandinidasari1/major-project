// frontend/src/components/LegalResponse.jsx
import React, { useEffect, useState } from "react";

const labelTranslations = {
  en: {
    main_classification: "Category",
    sub_classification: "Sub-Category",
    action_steps: "Action Steps",
    lawyer_type: "Lawyer Type",
    estimated_time_period: "Estimated Time",
    estimated_cost_details: "Estimated Cost",
    lawyer_connect_info: "Nearby Lawyers",
  },
  hi: {
    main_classification: "मुख्य श्रेणी",
    sub_classification: "उप-श्रेणी",
    action_steps: "कार्यवाही के कदम",
    lawyer_type: "वकील प्रकार",
    estimated_time_period: "अनुमानित समय",
    estimated_cost_details: "अनुमानित लागत",
    lawyer_connect_info: "पास के वकील",
  },
  // Add other languages: kn, te, ta, ml, bn, or, pa
};

export default function LegalResponse({ response, lawyers, lang }) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const labels = labelTranslations[lang] || labelTranslations["en"];

  const speakResponse = () => {
    if (speechSynthesis.speaking) {
      speechSynthesis.resume();
      setPaused(false);
      return;
    }

    const text = [
      `${labels.main_classification}: ${response.main_classification}`,
      `${labels.sub_classification}: ${response.sub_classification}`,
      `${labels.action_steps}: ${Array.isArray(response.action_steps) ? response.action_steps.join(". ") : response.action_steps}`,
      `${labels.lawyer_type}: ${response.lawyer_type}`,
      `${labels.estimated_time_period}: ${response.estimated_time_period}`,
      `${labels.estimated_cost_details}: ${response.estimated_cost_details}`,
      `${labels.lawyer_connect_info}: ${lawyers.map(l => l.name + " - " + l.type).join(", ")}`
    ].join(". ");

    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = lang !== "en" ? lang + "-IN" : "en-US";

    msg.onstart = () => setSpeaking(true);
    msg.onend = () => setSpeaking(false);

    speechSynthesis.speak(msg);
  };

  const pauseSpeech = () => {
    if (speechSynthesis.speaking) {
      speechSynthesis.pause();
      setPaused(true);
    }
  };

  const stopSpeech = () => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      setPaused(false);
    }
  };

  return (
    <div className="mt-6 bg-gray-50 p-6 rounded-lg border border-gray-200 shadow-inner">
      <div className="space-y-3">
        <p><strong>{labels.main_classification}:</strong> {response.main_classification}</p>
        <p><strong>{labels.sub_classification}:</strong> {response.sub_classification}</p>
        <div>
          <strong>{labels.action_steps}:</strong>
          <ol className="list-decimal list-inside ml-4">
            {Array.isArray(response.action_steps) ? response.action_steps.map((step, i) => <li key={i}>{step}</li>) : <li>{response.action_steps}</li>}
          </ol>
        </div>
        <p><strong>{labels.lawyer_type}:</strong> {response.lawyer_type}</p>
        <p><strong>{labels.estimated_time_period}:</strong> {response.estimated_time_period}</p>
        <p><strong>{labels.estimated_cost_details}:</strong> {response.estimated_cost_details}</p>

        {lawyers.length > 0 && (
          <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-300">
            <strong>{labels.lawyer_connect_info}:</strong>
            <ul className="list-disc list-inside">
              {lawyers.map((l, idx) => (
                <li key={idx}>{l.name} - {l.type} - {l.contact}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-4 flex space-x-2">
        <button onClick={speakResponse} disabled={speaking} className="flex-1 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600">
          {speaking ? "Speaking..." : "🔊 Listen"}
        </button>
        <button onClick={pauseSpeech} disabled={!speaking || paused} className="flex-1 py-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600">
          ⏸ Pause
        </button>
        <button onClick={stopSpeech} disabled={!speaking} className="flex-1 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600">
          ⏹ Stop
        </button>
      </div>
    </div>
  );
}
