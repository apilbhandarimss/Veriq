"""
Orchestrates the entire Veriq review lifecycle:
1. Indexing & Token Estimation
2. Cache checks & Diff extraction
3. Fast static analysis ($0 cost)
4. AI whole-codebase / chunked LLM deep review
5. Result aggregation, deduplication & severity ranking
6. Triage & PR Explain summary generation
"""
import time
import uuid
from typing import List, Dict, Optional, Tuple

from veriq.core.schemas import (
    Finding,
    ReviewReport,
    TriageSummary,
    Severity,
)
from veriq.core.indexer import CodebaseIndexer
from veriq.core.cache import CacheManager
from veriq.scanners.static_scanner import StaticScanner
from veriq.providers.base import ModelProvider
from veriq.prompts.templates import (
    QUALITY_SYSTEM_PROMPT,
    MEMORY_LEAK_SYSTEM_PROMPT,
    SECURITY_SYSTEM_PROMPT,
    TRIAGE_SYSTEM_PROMPT,
    FINDINGS_JSON_SCHEMA,
    TRIAGE_JSON_SCHEMA,
)

SEVERITY_ORDER = {
    Severity.CRITICAL.value: 0,
    Severity.HIGH.value: 1,
    Severity.MEDIUM.value: 2,
    Severity.LOW.value: 3,
    Severity.INFO.value: 4,
}


class ReviewEngine:
    def __init__(
        self,
        provider: ModelProvider,
        cache_manager: Optional[CacheManager] = None,
        enable_cache: bool = True,
    ):
        self.provider = provider
        self.cache = cache_manager or CacheManager()
        self.enable_cache = enable_cache

    def run_review(
        self,
        repo_path: str,
        scan_types: Optional[List[str]] = None,
        max_chunk_tokens: int = 12000,
    ) -> ReviewReport:
        """
        Executes complete multi-pillar review over repository or directory.
        """
        start_time = time.time()
        types = scan_types or ["quality", "memory_leak", "security"]

        indexer = CodebaseIndexer(repo_path)
        active_files, skipped_files = indexer.scan_repository()

        total_tokens = sum(indexer.estimate_tokens(c) for c in active_files.values())
        outline = indexer.generate_project_outline(active_files)

        all_findings: List[Finding] = []
        files_to_llm: Dict[str, str] = {}

        # 1. Run zero-cost static checks & check hash cache
        for rel_path, content in active_files.items():
            file_hash = indexer.compute_file_hash(content)

            # Check cache
            if self.enable_cache:
                cached = self.cache.get_cached_findings(rel_path, file_hash)
                if cached is not None:
                    all_findings.extend(cached)
                    continue

            # Run deterministic static checks
            static_hits = StaticScanner.scan_file(rel_path, content)
            all_findings.extend(static_hits)

            # Queue for AI review
            files_to_llm[rel_path] = content

        # 2. Chunk files for LLM analysis
        if files_to_llm:
            chunks = indexer.create_chunks(files_to_llm, max_chunk_tokens=max_chunk_tokens)

            for chunk_idx, chunk in enumerate(chunks, start=1):
                chunk_user_prompt = self._build_chunk_prompt(outline, chunk)

                # Quality Pass
                if "quality" in types:
                    llm_findings = self._run_analysis_pass(
                        QUALITY_SYSTEM_PROMPT, chunk_user_prompt, "quality"
                    )
                    all_findings.extend(llm_findings)

                # Memory Leak Pass
                if "memory_leak" in types:
                    leak_findings = self._run_analysis_pass(
                        MEMORY_LEAK_SYSTEM_PROMPT, chunk_user_prompt, "memory_leak"
                    )
                    all_findings.extend(leak_findings)

                # Security Pass
                if "security" in types:
                    sec_findings = self._run_analysis_pass(
                        SECURITY_SYSTEM_PROMPT, chunk_user_prompt, "security"
                    )
                    all_findings.extend(sec_findings)

        # 3. Deduplicate findings (same file + line range + category)
        deduped_findings = self._deduplicate_findings(all_findings)

        # Sort findings by severity (Critical -> High -> Medium -> Low)
        deduped_findings.sort(
            key=lambda f: (SEVERITY_ORDER.get(f.severity.lower(), 99), f.file, f.line_start)
        )

        # Update cache for fresh files
        if self.enable_cache:
            for rel_path, content in files_to_llm.items():
                file_hash = indexer.compute_file_hash(content)
                file_findings = [f for f in deduped_findings if f.file == rel_path]
                self.cache.store_findings(rel_path, file_hash, file_findings)
            self.cache.save()

        # 4. Veriq Triage & Explain Pass
        triage_summary = self._run_triage_pass(outline, deduped_findings)

        duration = time.time() - start_time
        return ReviewReport(
            repo_path=repo_path,
            scanned_files_count=len(active_files),
            skipped_files_count=len(skipped_files),
            total_estimated_tokens=total_tokens,
            triage=triage_summary,
            findings=deduped_findings,
            duration_seconds=round(duration, 2),
        )

    def _build_chunk_prompt(self, outline: str, chunk: Dict[str, str]) -> str:
        prompt_parts = [
            "You are reviewing the following code snippet files in the context of the repository.",
            "",
            outline,
            "",
            "## Source Files In This Chunk:",
        ]
        for path, code in chunk.items():
            prompt_parts.append(f"\n--- FILE: {path} ---")
            lines = code.splitlines()
            numbered = [f"{i+1:4d} | {line}" for i, line in enumerate(lines)]
            prompt_parts.append("\n".join(numbered))
            prompt_parts.append(f"--- END FILE: {path} ---\n")

        prompt_parts.append(
            "\nAnalyze all files thoroughly according to your system instructions. "
            "Output your findings matching the required JSON format."
        )
        return "\n".join(prompt_parts)

    def _run_analysis_pass(
        self, system_prompt: str, user_prompt: str, category_name: str
    ) -> List[Finding]:
        try:
            response = self.provider.analyze(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                response_schema=FINDINGS_JSON_SCHEMA,
            )
            raw_findings = response.get("findings", [])
            findings: List[Finding] = []
            for item in raw_findings:
                if not item.get("id"):
                    item["id"] = f"VRQ-{uuid.uuid4().hex[:8]}"
                findings.append(Finding.from_dict(item))
            return findings
        except Exception as e:
            # Resilient fallback: log warning and continue so partial failures don't crash full review
            print(f"[Warning] Failed {category_name} pass: {e}")
            return []

    def _run_triage_pass(self, outline: str, findings: List[Finding]) -> TriageSummary:
        crit_count = sum(1 for f in findings if f.severity == "critical")
        high_count = sum(1 for f in findings if f.severity == "high")

        findings_summary_lines = [
            f"- [{f.severity.upper()}] {f.file}:{f.line_start} - {f.title}"
            for f in findings[:25]
        ]
        user_prompt = (
            f"Repository Architecture Context:\n{outline}\n\n"
            f"Findings Count: Critical: {crit_count}, High: {high_count}, Total: {len(findings)}\n"
            f"Sample Key Findings:\n" + "\n".join(findings_summary_lines)
        )

        try:
            resp = self.provider.analyze(
                system_prompt=TRIAGE_SYSTEM_PROMPT,
                user_prompt=user_prompt,
                response_schema=TRIAGE_JSON_SCHEMA,
            )
            return TriageSummary.from_dict(resp)
        except Exception:
            # Deterministic fallback triage
            risk = "high" if crit_count > 0 or high_count > 1 else ("medium" if len(findings) > 0 else "low")
            reason = f"Automated risk calculation based on {len(findings)} findings ({crit_count} critical, {high_count} high)."
            return TriageSummary(
                risk_level=risk,
                reason=reason,
                cohorts=[],
                plain_english_summary="Review completed. See individual findings for details.",
            )

    @staticmethod
    def _deduplicate_findings(findings: List[Finding]) -> List[Finding]:
        seen = set()
        unique = []
        for f in findings:
            key = (f.file, f.line_start, f.category, f.title.lower())
            if key not in seen:
                seen.add(key)
                unique.append(f)
        return unique
