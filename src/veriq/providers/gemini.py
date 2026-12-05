"""
Gemini Provider implementation using standard library HTTP requests (urllib).
Eliminates third-party dependency breakages, supports official Google AI Studio
Gemini 2.5 / 1.5 endpoints with structured JSON schemas and exponential backoff.
"""
import os
import json
import time
import urllib.request
import urllib.error
from typing import Dict, Any, Optional

from veriq.providers.base import ModelProvider


class GeminiProvider(ModelProvider):
    def __init__(self, api_key: Optional[str] = None, model_name: Optional[str] = None):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")
        self.model_name = model_name or os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        if not self.api_key:
            # We don't raise immediately on init to allow instantiation in environments
            # where API key is passed dynamically or mocked in tests.
            pass

    def analyze(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
    ) -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError(
                "GEMINI_API_KEY environment variable is not set. Please set it or pass --api-key."
            )

        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent"
            f"?key={self.api_key}"
        )

        payload: Dict[str, Any] = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": user_prompt}],
                }
            ],
            "systemInstruction": {
                "parts": [{"text": system_prompt}]
            },
            "generationConfig": {
                "temperature": temperature,
                "responseMimeType": "application/json",
            },
        }

        if response_schema:
            payload["generationConfig"]["responseSchema"] = response_schema

        req_data = json.dumps(payload).encode("utf-8")
        headers = {"Content-Type": "application/json"}

        # Resilient retry loop with exponential backoff for rate limits (429) & 5xx
        max_retries = 3
        backoff = 2.0

        for attempt in range(max_retries):
            try:
                req = urllib.request.Request(endpoint, data=req_data, headers=headers, method="POST")
                with urllib.request.urlopen(req, timeout=60) as resp:
                    resp_body = resp.read().decode("utf-8")
                    result_json = json.loads(resp_body)

                # Parse Gemini response structure
                candidates = result_json.get("candidates", [])
                if not candidates:
                    raise ValueError(f"Gemini returned no candidates: {result_json}")

                first_candidate = candidates[0]
                content = first_candidate.get("content", {})
                parts = content.get("parts", [])
                if not parts:
                    raise ValueError("Gemini returned empty candidate parts.")

                raw_text = parts[0].get("text", "")
                return self.extract_json_from_text(raw_text)

            except urllib.error.HTTPError as http_err:
                status = http_err.code
                error_body = http_err.read().decode("utf-8", errors="replace")
                # 429 Too Many Requests or 503 Service Unavailable -> retry
                if status in (429, 500, 503, 504) and attempt < max_retries - 1:
                    time.sleep(backoff)
                    backoff *= 2
                    continue
                raise RuntimeError(
                    f"Gemini API error (HTTP {status}): {error_body}"
                ) from http_err
            except urllib.error.URLError as url_err:
                if attempt < max_retries - 1:
                    time.sleep(backoff)
                    backoff *= 2
                    continue
                raise RuntimeError(f"Network error calling Gemini: {url_err}") from url_err
            except Exception as e:
                raise RuntimeError(f"Unexpected error in GeminiProvider: {e}") from e

        raise RuntimeError("Failed to complete Gemini API call after maximum retries.")
