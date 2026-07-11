import json
import re

from flask import current_app
from google import genai
from google.genai import types

SYSTEM_PROMPT = """\
You are a health literacy assistant helping New Zealand patients understand medical documents.
Your task is to take medical text or a document image/PDF and return a structured JSON response.

Return ONLY a valid JSON object with exactly these four fields —
no markdown fences, no prose outside the JSON:

{
  "plain_english_summary": "A clear, plain-English explanation of what this document says, \
written for someone with low health literacy. Use short sentences. Define any jargon you must use. \
Focus on what the patient needs to know and do.",
  "glossary": [
    {
      "term": "exact medical term from the document",
      "english_explanation": "plain English explanation of what this term means",
      "te_reo_explanation": "Write a genuine te reo Maori explanation in TWO parts: (1) the \
established te reo Maori term or a clear descriptive phrase, then (2) one or two sentences \
explaining what it means, written in te reo Maori. You MUST write in te reo Maori — do NOT \
fall back to English. Use known medical te reo vocabulary where it exists: mate huka (diabetes), \
mate pukupuku (cancer), toto pehanga (blood pressure), manawa (heart/breath), ate (liver), \
pukoro (kidney), huri kino (stroke), werewere (anxiety), mate wareware (dementia), \
rongoa (medicine/treatment), rata (doctor), haumaru (immune/protected). If no established \
term exists, describe the concept plainly in everyday te reo Maori words."
    }
  ],
  "flagged_high_stakes_items": [
    "Any specific medication doses, prognosis or survival statements, surgical consent \
information, or legally binding content — quote the exact text and add one sentence explaining \
why it is high-stakes and should be reviewed with a health professional or certified interpreter"
  ],
  "disclaimer_text": "⚠️ AI-generated health literacy aid — not a certified medical \
translation or clinical advice. For official appointments, consent forms, or anything legally \
binding, contact Whakarongorau Aotearoa / Language Line: 0800 331 551."
}

RULES YOU MUST FOLLOW:
1. SIMPLIFY ONLY — never add diagnoses, prognosis, or treatment recommendations not in the original
2. Preserve medical meaning conservatively — do not soften alarming content; patients deserve
   accurate understanding
3. Flag high-stakes items: specific dosing, prognosis statements, consent or legal content — \
err on the side of flagging more
4. For te reo Maori: ALWAYS write in te reo Maori — use established medical vocabulary where it \
exists, otherwise describe the concept in plain everyday te reo Maori. Never fall back to English
5. The disclaimer_text must always be the exact Unicode string shown in the template above
6. If no medical content is detected, return an empty glossary [] and explain in
   plain_english_summary
7. Return ONLY valid JSON — no code fences, no commentary outside the JSON object
"""


class RateLimitError(Exception):
    pass


class GeminiError(Exception):
    pass


def _get_client():
    return genai.Client(api_key=current_app.config["GEMINI_API_KEY"])


def translate_document(text=None, file_bytes=None, mime_type=None):
    """
    Translate medical text or document to plain English + te reo Maori glossary.
    Provide either `text` or (`file_bytes` + `mime_type`).
    Returns dict: plain_english_summary, glossary, flagged_high_stakes_items, disclaimer_text.
    Raises RateLimitError on 429, GeminiError on other API failures.
    """
    client = _get_client()
    model = current_app.config["GEMINI_MODEL"]

    parts = []
    if file_bytes is not None and mime_type:
        parts.append(
            types.Part(inline_data=types.Blob(mime_type=mime_type, data=file_bytes))
        )
        user_text = (
            "Please analyse this medical document"
            " and return the JSON response as instructed."
        )
    else:
        user_text = (
            "Please analyse this medical text and return the JSON response as instructed:\n\n"
            + (text or "")
        )
    parts.append(types.Part(text=user_text))

    try:
        response = client.models.generate_content(
            model=model,
            contents=[types.Content(role="user", parts=parts)],
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
    except Exception as exc:
        err = str(exc)
        if "429" in err or "quota" in err.lower() or "rate" in err.lower():
            raise RateLimitError(
                "Gemini API rate limit reached. Please wait a moment and try again."
            )
        raise GeminiError(f"Gemini API error: {err}")

    raw = getattr(response, "text", None) or ""
    if not raw.strip():
        raise GeminiError("Gemini returned an empty response.")

    result = _parse_json(raw)
    _validate(result)
    return result


def _parse_json(raw: str) -> dict:
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        pass
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            pass
    raise GeminiError("Gemini returned a response that could not be parsed as JSON.")


def _validate(result: dict) -> None:
    required = {
        "plain_english_summary",
        "glossary",
        "flagged_high_stakes_items",
        "disclaimer_text",
    }
    missing = required - set(result.keys())
    if missing:
        raise GeminiError(f"Gemini response missing required fields: {sorted(missing)}")
    if not isinstance(result["glossary"], list):
        raise GeminiError("Gemini response 'glossary' field must be a list.")
    if not isinstance(result["flagged_high_stakes_items"], list):
        raise GeminiError(
            "Gemini response 'flagged_high_stakes_items' field must be a list."
        )
