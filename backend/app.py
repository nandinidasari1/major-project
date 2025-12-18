import json
from flask_cors import CORS
from dotenv import load_dotenv

# venv\Scripts\activate
# Cheating Case From My Colleague And Fraud Happened To Me Trust Issue.
# We are using the newer 'google-genai' SDK for structured output (types.Schema).
# The correct way to import the client for the new SDK is:
from google.genai import Client, types

import os
import traceback
from flask import Flask, request, jsonify


load_dotenv()
import os
# Temporarily print the key to see what the script is using
print(f"DEBUG: Using API Key: {os.getenv('GEN_AI_API_KEY')}")

# ... your existing code where `client` is created

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Configuration and Initialization
api_key = os.getenv("GEN_AI_API_KEY")

# FIX: Client initialization is kept clean as the previous attempt to use request_options failed.
client = Client() if api_key else None
MODEL_NAME = "gemini-2.5-flash"

# JSON Schema for the structured legal advice response
LEGAL_ASSISTANT_SCHEMA = types.Schema(
    type=types.Type.OBJECT,
    properties={
        "main_classification": types.Schema(type=types.Type.STRING, description="The broad legal area, e.g., 'Civil Law', 'Criminal Law'."),
        "sub_classification": types.Schema(type=types.Type.STRING, description="The specific issue, e.g., 'Tenant Dispute', 'Breach of Contract'."),
        "action_steps": types.Schema(
            type=types.Type.ARRAY, 
            items=types.Schema(type=types.Type.STRING),
            description="A list of 3-5 immediate steps the user should take."
        ),
        "lawyer_connect_info": types.Schema(type=types.Type.STRING, description="Advice on finding or contacting a relevant legal professional."),
        "estimated_time_period": types.Schema(type=types.Type.STRING, description="An estimate of how long the initial resolution process might take."),
        "estimated_cost_details": types.Schema(type=types.Type.STRING, description="Information on potential costs (e.g., initial consultation fee, court costs)."),
    },
    required=["main_classification", "sub_classification", "action_steps", "lawyer_connect_info", "estimated_time_period", "estimated_cost_details"]
)

# Generation config to enforce JSON structured output
GENERATION_CONFIG = types.GenerateContentConfig(
    response_mime_type="application/json",
    response_schema=LEGAL_ASSISTANT_SCHEMA,
)

# System Prompt to define the AI's persona and rules
SYSTEM_PROMPT = (
    "You are NyaySaathi, a multilingual legal assistant. Analyze the user's query, "
    "identify the legal issue, and provide structured advice in JSON matching the schema. "
    "Translate all fields into the target language provided by the user. "
    "Do NOT include any English text or explanation outside the JSON."
)

@app.route("/api/v1/classify", methods=["POST"])
def classify():
    """
    Receives a user query and target language, and returns a structured legal analysis
    translated into the target language using the Gemini API's JSON mode.
    """
    if client is None:
        return jsonify({"error": "AI Client not initialized. Please check GEN_AI_API_KEY."}), 503
    
    try:
        # Use silent=True and check for data explicitly for robustness
        data = request.get_json(silent=True)
        if not data:
            return jsonify({"error": "Invalid JSON payload received"}), 400

        query_text = data.get("query", "").strip()
        # target_lang is used to guide the model's translation
        target_lang = data.get("target_lang", "en") 

        if not query_text:
            return jsonify({"error": "Query cannot be empty."}), 400

        # Construct the full prompt content
        full_content = [
            SYSTEM_PROMPT,
            f"User query in language '{target_lang}': {query_text}"
        ]

        print(f"Processing query: '{query_text}' in language '{target_lang}'")

        # Call the Gemini API
        # FIX: Removed 'request_options={"timeout": 120}' as it causes a TypeError 
        # in the installed SDK version. We rely on the default timeout now.
        resp = client.models.generate_content(
            model=MODEL_NAME,
            contents=full_content,
            config=GENERATION_CONFIG,
        )

        # Parse the JSON response text
        try:
            # The model is instructed to only output JSON, so we strip and load it.
            output_json = json.loads(resp.text.strip()) 
            return jsonify(output_json)
        except json.JSONDecodeError:
            # Log the problematic response text for debugging
            print(f"AI JSON Decode Error. Raw response text: {resp.text}")
            return jsonify({"error": "Malformed AI JSON response. Please try again."}), 500

    except Exception as e:
        # Handle the exception, which might still be a timeout, and return a 500 error.
        traceback.print_exc()
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)