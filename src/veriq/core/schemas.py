"""
Pydantic/Dataclass-compatible data schemas for Veriq.
Validated on ingestion, analysis, and rendering.
"""
from __future__ import annotations
import json
from dataclasses import dataclass, field, asdict
from enum import Enum
from typing import List, Optional, Dict, Any


class Severity(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    INFO = "info"


class Category(str, Enum):
    QUALITY = "quality"
    MEMORY_LEAK = "memory_leak"
    SECURITY = "security"
    PERFORMANCE = "performance"
    STYLE = "style"


class Confidence(str, Enum):
    CERTAIN = "certain"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


@dataclass
class Finding:
    id: str
    file: str
    line_start: int
    line_end: int
    category: str  # quality, memory_leak, security, performance
    severity: str  # critical, high, medium, low, info
    confidence: str  # certain, high, medium, low
    title: str
    explanation: str
    suggested_fix: str
    scanner: str = "llm"  # static, regex, or llm provider name

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Finding":
        return cls(
            id=str(data.get("id", "")),
            file=str(data.get("file", "")),
            line_start=int(data.get("line_start", 1)),
            line_end=int(data.get("line_end", data.get("line_start", 1))),
            category=str(data.get("category", "quality")).lower(),
            severity=str(data.get("severity", "medium")).lower(),
            confidence=str(data.get("confidence", "high")).lower(),
            title=str(data.get("title", "")),
            explanation=str(data.get("explanation", "")),
            suggested_fix=str(data.get("suggested_fix", "")),
            scanner=str(data.get("scanner", "llm")),
        )


@dataclass
class ChangeCohort:
    name: str
    description: str
    files: List[str] = field(default_factory=list)


@dataclass
class TriageSummary:
    risk_level: str  # low, medium, high
    reason: str
    cohorts: List[ChangeCohort] = field(default_factory=list)
    plain_english_summary: str = ""

    def to_dict(self) -> Dict[str, Any]:
        return {
            "risk_level": self.risk_level,
            "reason": self.reason,
            "cohorts": [asdict(c) for c in self.cohorts],
            "plain_english_summary": self.plain_english_summary,
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "TriageSummary":
        cohorts = [
            ChangeCohort(
                name=c.get("name", "General"),
                description=c.get("description", ""),
                files=c.get("files", []),
            )
            for c in data.get("cohorts", [])
        ]
        return cls(
            risk_level=data.get("risk_level", "low"),
            reason=data.get("reason", "Standard automated review"),
            cohorts=cohorts,
            plain_english_summary=data.get("plain_english_summary", ""),
        )


@dataclass
class ReviewReport:
    repo_path: str
    scanned_files_count: int
    skipped_files_count: int
    total_estimated_tokens: int
    triage: TriageSummary
    findings: List[Finding] = field(default_factory=list)
    duration_seconds: float = 0.0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "repo_path": self.repo_path,
            "scanned_files_count": self.scanned_files_count,
            "skipped_files_count": self.skipped_files_count,
            "total_estimated_tokens": self.total_estimated_tokens,
            "triage": self.triage.to_dict(),
            "findings": [f.to_dict() for f in self.findings],
            "duration_seconds": self.duration_seconds,
        }

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), indent=indent)
