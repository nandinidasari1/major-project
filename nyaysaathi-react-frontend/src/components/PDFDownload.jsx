// frontend/src/components/PDFDownload.jsx
import React from "react";
import { jsPDF } from "jspdf";

const labelTranslations = {
  en: {
    main_classification: "Category",
    sub_classification: "Sub-Category",
    action_steps: "Action Steps",
    lawyer_type: "Lawyer Type",
    estimated_time_period: "Estimated Time",
    estimated_cost_details: "Estimated Cost",
  },
  hi: {
    main_classification: "मुख्य श्रेणी",
    sub_classification: "उप-श्रेणी",
    action_steps: "कार्यवाही के कदम",
    lawyer_type: "वकील प्रकार",
    estimated_time_period: "अनुमानित समय",
    estimated_cost_details: "अनुमानित लागत",
  },
  // Add other languages here
};

export default function PDFDownload({ query, response, lang, resetQuery }) {
  const labels = labelTranslations[lang] || labelTranslations["en"];

  const downloadPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    const margin = 15;

    doc.setFontSize(16);
    doc.text("NyaySaathi Legal Response Summary", margin, y);
    y += 10;

    doc.setFontSize(12);
    doc.text("Input Query:", margin, y);
    y += 6;
    const inputLines = doc.splitTextToSize(query, 180);
    doc.text(inputLines, margin, y);
    y += inputLines.length * 6 + 4;

    doc.text("Classified Output:", margin, y);
    y += 6;

    const outputText = [
      `${labels.main_classification}: ${response.main_classification}`,
      `${labels.sub_classification}: ${response.sub_classification}`,
      `${labels.action_steps}: ${Array.isArray(response.action_steps) ? response.action_steps.join(". ") : response.action_steps}`,
      `${labels.lawyer_type}: ${response.lawyer_type}`,
      `${labels.estimated_time_period}: ${response.estimated_time_period}`,
      `${labels.estimated_cost_details}: ${response.estimated_cost_details}`,
    ];

    const outputLines = doc.splitTextToSize(outputText.join("\n\n"), 180);
    doc.text(outputLines, margin, y);

    doc.save("NyaySaathi_Report.pdf");
    resetQuery(); // clear input after download
  };

  return (
    <div className="mt-4">
      <button
        onClick={downloadPDF}
        className="w-full py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
      >
        📄 Download PDF
      </button>
    </div>
  );
}
