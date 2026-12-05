"""
Abstract Base Provider interface for Veriq.
Decouples LLM execution from specific vendor APIs (Gemini, Claude, Local Gemma).
"""
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import json
import re


class ModelProvider(ABC):
    """
    Pluggable LLM interface supporting structured JSON completions,
    resilience/retries, and token accounting.
    """

    def __init__(self, model_name: Optional[str] = None):
        self.model_name = model_name

    @abstractmethod
    def analyze(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
    ) -> Dict[str, Any]:
        """
        Executes an LLM inference pass and guarantees returning a valid parsed JSON dict.
        Must handle retries, error catching, and JSON cleanup.
        """
        pass

    @staticmethod
    def extract_json_from_text(text: str) -> Dict[str, Any]:
        """
        Robustly extracts JSON from raw model text responses (handles markdown fences,
        trailing commas, or leading commentary).
        """
        text = text.strip()
        # 1. Direct parse attempt
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass

        # 2. Extract from markdown code fences ```json ... ``` or ``` ... ```
        match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
        if match:
            candidate = match.group(1).strip()
            try:
                return json.loads(candidate)
            except json.JSONDecodeError:
                text = candidate

        # 3. Find outermost curly braces or brackets
        brace_start = text.find("{")
        bracket_start = text.find("[")

        if brace_start != -1 and (bracket_start == -1 or brace_start < bracket_start):
            brace_end = text.rfind("}")
            if brace_end != -1:
                candidate = text[brace_start : brace_end + 1]
                try:
                    return json.loads(candidate)
                except json.JSONDecodeError:
                    pass
        elif bracket_start != -1:
            bracket_end = text.rfind("]")
            if bracket_end != -1:
                candidate = text[bracket_start : bracket_end + 1]
                try:
                    return json.loads(candidate)
                except json.JSONDecodeError:
                    pass

        # 4. Fallback: try removing trailing commas before braces
        cleaned = re.sub(r",\s*([\]}])", r"\1", text)
        try:
            return json.loads(cleaned)
        except Exception as err:
            raise ValueError(f"Failed to parse model output into JSON: {err}\nRaw output:\n{text[:500]}")
