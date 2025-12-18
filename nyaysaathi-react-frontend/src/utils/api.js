// frontend/src/utils/api.js
const BACKEND_URL = "http://127.0.0.1:5000/api/v1";

export async function classifyQuery(query, lang) {
  try {
    const res = await fetch(`${BACKEND_URL}/classify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, lang })
    });
    if (!res.ok) throw new Error("Failed to classify query");
    return await res.json();
  } catch (err) {
    console.error(err);
    alert("Backend error: Unable to process query.");
    return {};
  }
}

export async function fetchLawyers(lat, lon) {
  try {
    const res = await fetch(`${BACKEND_URL}/lawyers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: lat, longitude: lon })
    });
    if (!res.ok) throw new Error("Failed to fetch lawyers");
    return await res.json();
  } catch (err) {
    console.error(err);
    alert("Backend error: Unable to fetch nearby lawyers.");
    return { lawyers: [] };
  }
}
