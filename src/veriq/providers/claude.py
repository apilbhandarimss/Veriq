"""
Claude (Anthropic) Provider implementation.
Useful for deep reasoning passes or high-risk finding confirmation.
"""
import os
import json
import time
import urllib.request
import urllib.error
from typing import Dict, Any, Optional

from veriq.providers.base import ModelProvider


class ClaudeProvider(ModelProvider):
    def __init__(self, api_key: Optional[str] = None, model_name: Optional[str] = None):
        self.api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        self.model_name = model_name or os.getenv("ANTHROPIC_MODEL", "claude-3-5-sonnet-20241022")

    def analyze(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
    ) -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError(
                "ANTHROPIC_API_KEY environment variable is not set. Please set it or pass --api-key."
            )

        endpoint = "https://api.anthropic.com/v1/messages"

        # Explicitly instruct JSON if schema provided
        augmented_prompt = user_prompt
        if response_schema:
            augmented_prompt += (
                f"\n\nCRITICAL: Respond ONLY with a valid JSON object matching this schema:\n"
                f"{json.dumps(response_schema, indent=2)}\nDo not include any explanation outside the JSON."
            )

        payload = {
            "model": self.model_name,
            "max_tokens": 4096,
            "temperature": temperature,
            "system": system_prompt,
            "messages": [
                {"role": "user", "content": augmented_prompt}
            ]
        }

        req_data = json.dumps(payload).encode("utf-8")
        headers = {
            "Content-Type": "application/json",
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
        }

        max_retries = 3
        backoff = 2.0

        for attempt in range(max_retries):
            try:
                req = urllib.request.Request(endpoint, data=req_data, headers=headers, method="POST")
                with urllib.request.urlopen(req, timeout=60) as resp:
                    resp_body = resp.read().decode("utf-8")
                    result_json = json.loads(resp_body)

                content_blocks = result_json.get("content", [])
                text_parts = [b.get("text", "") for b in content_blocks if b.get("type") == "text"]
                raw_text = "".join(text_parts)
                return self.extract_json_from_text(raw_text)

            except urllib.error.HTTPError as http_err:
                status = http_err.code
                error_body = http_err.read().decode("utf-8", errors="replace")
                if status in (429, 500, 529) and attempt < max_retries - 1:
                    time.sleep(backoff)
                    backoff *= 2
                    continue
                raise RuntimeError(f"Claude API error (HTTP {status}): {error_body}") from http_err
            except Exception as e:
                if attempt < max_retries - 1:
                    time.sleep(backoff)
                    backoff *= 2
                    continue
                raise RuntimeError(f"Error calling Claude provider: {e}") from e

        raise RuntimeError("Failed to complete Claude API call after retries.")
