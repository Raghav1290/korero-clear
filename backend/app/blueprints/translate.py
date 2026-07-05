from flask import Blueprint, current_app, jsonify, request

from app.gemini_client import GeminiError, RateLimitError, translate_document

translate_bp = Blueprint("translate", __name__)

MAX_TEXT_CHARS = 50_000


@translate_bp.post("/translate")
def translate():
    """
    POST /translate

    Accepts either:
      - JSON body:          { "text": "..." }
      - Multipart form:     file field named "file" (image/PDF)

    Returns:
      { plain_english_summary, glossary, flagged_high_stakes_items, disclaimer_text }
    """
    if request.files:
        return _handle_file_upload()
    return _handle_text_input()


def _handle_file_upload():
    file = request.files.get("file")
    if not file or not file.filename:
        return (
            jsonify({"error": "No file provided. Include a file in the 'file' field."}),
            400,
        )

    mime = file.mimetype or file.content_type or ""
    allowed = current_app.config["ALLOWED_MIME_TYPES"]
    if mime not in allowed:
        return (
            jsonify(
                {
                    "error": (
                        f"Unsupported file type: {mime!r}. "
                        "Supported formats: JPEG, PNG, WebP, GIF, PDF."
                    )
                }
            ),
            400,
        )

    file_bytes = file.read()
    max_bytes = current_app.config["MAX_FILE_SIZE_MB"] * 1024 * 1024
    if len(file_bytes) > max_bytes:
        return (
            jsonify(
                {
                    "error": (
                        f"File too large. Maximum size is "
                        f"{current_app.config['MAX_FILE_SIZE_MB']} MB."
                    )
                }
            ),
            413,
        )

    return _call_gemini(file_bytes=file_bytes, mime_type=mime)


def _handle_text_input():
    body = request.get_json(force=True, silent=True) or {}
    text = (body.get("text") or "").strip()

    if not text:
        return (
            jsonify(
                {
                    "error": (
                        "Request must include either a 'text' field in the JSON body "
                        "or a file upload in the 'file' field."
                    )
                }
            ),
            400,
        )

    if len(text) > MAX_TEXT_CHARS:
        return (
            jsonify(
                {"error": f"Text too long. Maximum {MAX_TEXT_CHARS:,} characters."}
            ),
            413,
        )

    return _call_gemini(text=text)


def _call_gemini(**kwargs):
    try:
        result = translate_document(**kwargs)
        return jsonify(result)
    except RateLimitError as exc:
        return jsonify({"error": str(exc)}), 429
    except GeminiError as exc:
        current_app.logger.error("Gemini error: %s", exc)
        return jsonify({"error": str(exc)}), 503
