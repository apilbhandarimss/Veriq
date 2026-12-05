"""
Local Model Provider (Ollama / llama.cpp / Gemma).
Designed for offline or air-gapped development, self-hosted Gemma 2/7B/9B/27B.
Accommodates smaller context limits and performs defensive JSON extraction & repair.
"""
import os
import json
import time
import urllib.request
import urllib.error
from typing import Dict, Any, Optional

from veriq.providers.base import ModelProvider


class LocalGemmaProvider(ModelProvider):
    def __init__(self, host: Optional[str] = None, model_name: Optional[str] = None):
        self.host = host or os.getenv("OLLAMA_HOST", "http://localhost:11434")
        self.model_name = model_name or os.getenv("LOCAL_MODEL", "gemma2:9b")

    def analyze(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
    ) -> Dict[str, Any]:
        endpoint = f"{self.host.rstrip('/')}/api/generate"

        schema_instruction = ""
        if response_schema:
            schema_instruction = (
                f"\nCRITICAL: Respond ONLY with valid JSON matching:\n"
                f"{json.dumps(response_schema)}\nNo markdown commentary."
            )

        prompt_combined = (
            f"<start_of_turn>user\n{system_prompt}\n\n{user_prompt}{schema_instruction}<end_of_turn>\n"
            f"<start_of_turn>model\n"
        )

        payload = {
            "model": self.model_name,
            "prompt": prompt_combined,
            "stream": False,
            "format": "json",  # Ollama supports format="json" for structured grammar output
            "options": {
                "temperature": temperature,
                "num_ctx": 8192,
            },
        }

        req_data = json.dumps(payload).encode("utf-8")
        headers = {"Content-Type": "application/json"}

        try:
            req = urllib.request.Request(endpoint, data=req_data, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=120) as resp:
                resp_body = resp.read().decode("utf-8")
                result_json = json.loads(resp_body)

            raw_response = result_json.get("response", "")
            return self.extract_json_from_text(raw_response)

        except urllib.error.URLError as e:
            raise RuntimeError(
                f"Could not connect to Local Ollama instance at {self.host}. "
                f"Ensure Ollama is running (`ollama serve`) and model '{self.model_name}' is pulled (`ollama pull {self.model_name}`). "
                f"Details: {e}"
            ) from e
        except Exception as e:
            raise RuntimeError(f"Local Gemma provider error: {e}") from e
