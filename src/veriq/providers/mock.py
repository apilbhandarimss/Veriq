"""
Mock Provider for local testing, offline demo execution, and CI benchmarks.
Synthesizes realistic code review findings without spending tokens.
"""
from typing import Dict, Any, Optional
from veriq.providers.base import ModelProvider


class MockProvider(ModelProvider):
    def __init__(self, model_name: str = "mock-evaluator"):
        super().__init__(model_name=model_name)

    def analyze(
        self,
        system_prompt: str,
        user_prompt: str,
        response_schema: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
    ) -> Dict[str, Any]:
        # Detect if this is a Triage/Summary request or Findings request
        if "risk_level" in system_prompt or "Triage" in system_prompt:
            return {
                "risk_level": "high",
                "reason": "Critical resource leaks and credential exposures detected in backend components.",
                "cohorts": [
                    {
                        "name": "Backend Services & Storage",
                        "description": "C++ memory management, socket connections, and database queries",
                        "files": ["server.cpp", "database.py"]
                    },
                    {
                        "name": "API & Client Auth",
                        "description": "Authentication endpoints, API secret handling, and JWT validation",
                        "files": ["auth.ts", "config.py"]
                    }
                ],
                "plain_english_summary": (
                    "The codebase handles core authentication and client networking. "
                    "However, unchecked buffer allocations and unclosed socket streams introduce severe denial-of-service "
                    "and memory leak risks. Immediate remediation is required before staging."
                )
            }

        findings = []

        # Simulate finding issues if keywords exist in user_prompt
        if "malloc" in user_prompt or "new " in user_prompt or "leak" in user_prompt.lower():
            findings.append({
                "file": "server.cpp",
                "line_start": 42,
                "line_end": 48,
                "category": "memory_leak",
                "severity": "critical",
                "confidence": "certain",
                "title": "Unfreed dynamic memory in error branch (heap leak)",
                "explanation": "Buffer allocated with malloc() is never freed when read_header() returns an error code, leading to unbounded process heap growth.",
                "suggested_fix": "// Replace raw allocation with std::vector or unique_ptr:\nstd::vector<char> buffer(buffer_size);\n// Memory automatically released on scope exit."
            })

        if "password" in user_prompt.lower() or "secret" in user_prompt.lower() or "token" in user_prompt.lower():
            findings.append({
                "file": "config.py",
                "line_start": 12,
                "line_end": 14,
                "category": "security",
                "severity": "critical",
                "confidence": "certain",
                "title": "Hardcoded Production Secret Key",
                "explanation": "High-entropy API token hardcoded in source control. Leaked credentials compromise cloud infrastructure.",
                "suggested_fix": "import os\nAPI_SECRET_KEY = os.environ.get('API_SECRET_KEY')\nif not API_SECRET_KEY:\n    raise RuntimeError('Missing API_SECRET_KEY environment variable')"
            })

        if "except:" in user_prompt or "catch (...)" in user_prompt:
            findings.append({
                "file": "database.py",
                "line_start": 78,
                "line_end": 82,
                "category": "quality",
                "severity": "high",
                "confidence": "high",
                "title": "Bare exception clause masks fatal connection faults",
                "explanation": "Catching bare exceptions swallows KeyboardInterrupt, SystemExit, and corrupts transaction state rollback.",
                "suggested_fix": "except DatabaseConnectionError as err:\n    logger.error('Database query failed: %s', err)\n    session.rollback()\n    raise"
            })

        return {"findings": findings}
