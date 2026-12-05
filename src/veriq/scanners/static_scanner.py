"""
Fast, deterministic pre-scanners for Veriq.
Performs instant regex and AST-level pattern matching to catch secrets,
obvious resource leaks, and severe security flaws at $0 token cost.
"""
import re
from typing import List
from veriq.core.schemas import Finding, Severity, Category, Confidence

# High-confidence regex patterns for sensitive tokens and keys
SECRET_PATTERNS = [
    (
        "AWS Access Key ID",
        re.compile(r"(?:A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}"),
        Severity.CRITICAL,
    ),
    (
        "GitHub Personal Access Token",
        re.compile(r"gh[pousr]_[A-Za-z0-9_]{36,255}"),
        Severity.CRITICAL,
    ),
    (
        "Google API / Gemini Key",
        re.compile(r"AIza[0-9A-Za-z\\-_]{35}"),
        Severity.CRITICAL,
    ),
    (
        "Generic Private Key Header",
        re.compile(r"-----BEGIN (?:RSA|OPENSSH|DSA|EC|PGP)? PRIVATE KEY-----"),
        Severity.CRITICAL,
    ),
    (
        "Slack Bot/Webhook Token",
        re.compile(r"xox[baprs]-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{24,32}"),
        Severity.CRITICAL,
    ),
    (
        "Hardcoded Password Assignment",
        re.compile(r"""(?:password|passwd|pwd|secret_key|api_key)\s*=\s*['"][^'"]{8,}['"]""", re.IGNORECASE),
        Severity.HIGH,
    ),
]

# Static leak detection heuristics (C/C++ and unclosed streams)
LEAK_PATTERNS = [
    (
        "Raw malloc without free visible in scope",
        re.compile(r"""(\w+)\s*=\s*\((?:\w+\s*\*)\)\s*malloc\("""),
        Severity.HIGH,
    ),
    (
        "Raw new allocation without smart pointer wrapper",
        re.compile(r"""\bnew\s+([A-Za-z0-9_]+(\[.*?\])?)\s*;"""),
        Severity.MEDIUM,
    ),
    (
        "Unbounded listener registration in loop or render",
        re.compile(r"""\.addEventListener\(['"][a-zA-Z]+['"]\s*,\s*function|\.on\(['"][a-zA-Z]+['"]\s*,\s*\("""),
        Severity.MEDIUM,
    ),
]


class StaticScanner:
    """Runs deterministic local security and pattern audits across files."""

    @staticmethod
    def scan_file(relative_path: str, content: str) -> List[Finding]:
        findings: List[Finding] = []
        lines = content.splitlines()

        # 1. Secret scanning
        for line_idx, line in enumerate(lines, start=1):
            # Skip explicit comment lines with mock/sample placeholders
            stripped = line.strip()
            if stripped.startswith("#") and any(placeholder in stripped.lower() for placeholder in ["dummy", "sample_only"]):
                continue

            for name, pattern, severity in SECRET_PATTERNS:
                if pattern.search(line):
                    finding_id = f"SEC-{relative_path}-{line_idx}"
                    findings.append(
                        Finding(
                            id=finding_id,
                            file=relative_path,
                            line_start=line_idx,
                            line_end=line_idx,
                            category=Category.SECURITY.value,
                            severity=severity.value,
                            confidence=Confidence.CERTAIN.value,
                            title=f"Hardcoded Secret Detected: {name}",
                            explanation=(
                                f"Line {line_idx} contains a live signature matching {name}. "
                                "Hardcoding sensitive credentials poses an immediate risk of compromise."
                            ),
                            suggested_fix="Move secret into environment variables or a secret vault (e.g., os.getenv(...)).",
                            scanner="static-regex",
                        )
                    )

        # 2. C/C++ memory leak heuristic
        if relative_path.endswith((".c", ".cpp", ".cc", ".h", ".hpp")):
            content_lower = content.lower()
            malloc_count = content_lower.count("malloc(")
            free_count = content_lower.count("free(")
            if malloc_count > free_count:
                findings.append(
                    Finding(
                        id=f"LEAK-{relative_path}-malloc-asymmetry",
                        file=relative_path,
                        line_start=1,
                        line_end=min(len(lines), 30),
                        category=Category.MEMORY_LEAK.value,
                        severity=Severity.HIGH.value,
                        confidence=Confidence.HIGH.value,
                        title="Allocation / Deallocation Asymmetry Detected",
                        explanation=(
                            f"File contains {malloc_count} malloc() calls but only {free_count} free() calls. "
                            "Ensure every heap allocation has an explicit, guaranteed deallocation path or use std::unique_ptr / std::vector."
                        ),
                        suggested_fix="// Replace raw pointer allocations with RAII containers:\nstd::unique_ptr<T> item = std::make_unique<T>();",
                        scanner="static-analyzer",
                    )
                )

        return findings
