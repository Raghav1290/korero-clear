"""
Tests for POST /translate and GET /health.
All Gemini API calls are mocked — no network required.
"""

from io import BytesIO

MOCK_RESULT = {
    "plain_english_summary": "You have been diagnosed with high blood pressure (hypertension).",
    "glossary": [
        {
            "term": "hypertension",
            "english_explanation": (
                "High blood pressure — when your heart works harder to pump blood."
            ),
            "te_reo_explanation": (
                "Pēhanga toto tiketike — ka mahi kaha ake te ngākau ki te kukū toto."
            ),
        }
    ],
    "flagged_high_stakes_items": [],
    "disclaimer_text": (
        "⚠️ AI-generated health literacy aid — not a certified medical translation or clinical "
        "advice. For official appointments, consent forms, or anything legally binding, contact "
        "Whakarongorau Aotearoa / Language Line: 0800 331 551."
    ),
}

MOCK_TARGET = "app.blueprints.translate.translate_document"


class TestHealth:
    def test_health_returns_ok(self, client):
        r = client.get("/health")
        assert r.status_code == 200
        assert r.get_json()["status"] == "ok"


class TestTranslateText:
    def test_text_input_success(self, client, mocker):
        mocker.patch(MOCK_TARGET, return_value=MOCK_RESULT)
        r = client.post("/translate", json={"text": "Patient has hypertension."})
        assert r.status_code == 200
        data = r.get_json()
        assert "plain_english_summary" in data
        assert "glossary" in data
        assert "flagged_high_stakes_items" in data
        assert "disclaimer_text" in data

    def test_text_response_structure(self, client, mocker):
        mocker.patch(MOCK_TARGET, return_value=MOCK_RESULT)
        r = client.post("/translate", json={"text": "Diagnosis: T2DM."})
        data = r.get_json()
        assert isinstance(data["glossary"], list)
        assert isinstance(data["flagged_high_stakes_items"], list)
        assert "Language Line" in data["disclaimer_text"]

    def test_empty_text_returns_400(self, client):
        r = client.post("/translate", json={"text": "   "})
        assert r.status_code == 400
        assert "error" in r.get_json()

    def test_missing_text_field_returns_400(self, client):
        r = client.post("/translate", json={})
        assert r.status_code == 400

    def test_empty_json_body_returns_400(self, client):
        r = client.post("/translate", data=b"", content_type="application/json")
        assert r.status_code == 400

    def test_oversized_text_returns_413(self, client):
        huge = "x" * 50_001
        r = client.post("/translate", json={"text": huge})
        assert r.status_code == 413
        assert "too long" in r.get_json()["error"].lower()


class TestTranslateFile:
    def test_image_upload_success(self, client, mocker):
        mocker.patch(MOCK_TARGET, return_value=MOCK_RESULT)
        data = {"file": (BytesIO(b"fake-image-bytes"), "letter.jpg", "image/jpeg")}
        r = client.post("/translate", data=data, content_type="multipart/form-data")
        assert r.status_code == 200
        assert "plain_english_summary" in r.get_json()

    def test_pdf_upload_success(self, client, mocker):
        mocker.patch(MOCK_TARGET, return_value=MOCK_RESULT)
        data = {"file": (BytesIO(b"%PDF-1.4 fake"), "discharge.pdf", "application/pdf")}
        r = client.post("/translate", data=data, content_type="multipart/form-data")
        assert r.status_code == 200

    def test_invalid_file_type_returns_400(self, client):
        data = {"file": (BytesIO(b"not a doc"), "notes.txt", "text/plain")}
        r = client.post("/translate", data=data, content_type="multipart/form-data")
        assert r.status_code == 400
        assert "Unsupported file type" in r.get_json()["error"]

    def test_oversized_file_returns_413(self, client):
        big = b"0" * (11 * 1024 * 1024)  # 11 MB > 10 MB limit
        data = {"file": (BytesIO(big), "huge.jpg", "image/jpeg")}
        r = client.post("/translate", data=data, content_type="multipart/form-data")
        assert r.status_code == 413
        assert "too large" in r.get_json()["error"].lower()

    def test_missing_file_field_returns_400(self, client):
        r = client.post("/translate", data={}, content_type="multipart/form-data")
        assert r.status_code == 400


class TestGeminiErrors:
    def test_rate_limit_returns_429(self, client, mocker):
        from app.gemini_client import RateLimitError

        mocker.patch(MOCK_TARGET, side_effect=RateLimitError("Rate limit reached."))
        r = client.post("/translate", json={"text": "any text"})
        assert r.status_code == 429
        assert "error" in r.get_json()

    def test_gemini_api_error_returns_503(self, client, mocker):
        from app.gemini_client import GeminiError

        mocker.patch(MOCK_TARGET, side_effect=GeminiError("Gemini API error: 500"))
        r = client.post("/translate", json={"text": "any text"})
        assert r.status_code == 503
        assert "error" in r.get_json()
