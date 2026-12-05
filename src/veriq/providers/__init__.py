"""
Provider factory for Veriq.
Resolves and instantiates the configured LLM backend.
"""
import os
from typing import Optional
from veriq.providers.base import ModelProvider
from veriq.providers.gemini import GeminiProvider
from veriq.providers.claude import ClaudeProvider
from veriq.providers.local import LocalGemmaProvider
from veriq.providers.mock import MockProvider


def get_provider(
    name: Optional[str] = None,
    api_key: Optional[str] = None,
    model_name: Optional[str] = None,
) -> ModelProvider:
    """
    Factory function resolving provider preference:
    1. CLI argument (--provider)
    2. Environment variable (VERIQ_DEFAULT_PROVIDER)
    3. Auto-detection (if GEMINI_API_KEY is present -> gemini, else mock fallback)
    """
    provider_name = (
        name
        or os.getenv("VERIQ_DEFAULT_PROVIDER")
        or ("gemini" if os.getenv("GEMINI_API_KEY") else "mock")
    ).lower()

    if provider_name in ("gemini", "google"):
        return GeminiProvider(api_key=api_key, model_name=model_name)
    elif provider_name in ("claude", "anthropic"):
        return ClaudeProvider(api_key=api_key, model_name=model_name)
    elif provider_name in ("local", "gemma", "ollama"):
        return LocalGemmaProvider(model_name=model_name)
    elif provider_name in ("mock", "test"):
        return MockProvider()
    else:
        raise ValueError(
            f"Unknown provider: '{provider_name}'. Supported: gemini, claude, local, mock"
        )
