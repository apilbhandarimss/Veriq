"""
CLI and Terminal Reporters for Veriq findings.
Outputs clean colored terminal summaries, JSON outputs, and Markdown PR reports.
"""
import sys
from typing import TextIO
from veriq.core.schemas import ReviewReport, Finding

# ANSI Terminal Colors
BOLD = "\033[1m"
RESET = "\033[0m"
RED = "\033[31m"
GREEN = "\033[32m"
YELLOW = "\033[33m"
BLUE = "\033[34m"
MAGENTA = "\033[35m"
CYAN = "\033[36m"
GRAY = "\033[90m"

SEV_COLORS = {
    "critical": RED + BOLD,
    "high": RED,
    "medium": YELLOW,
    "low": BLUE,
    "info": GRAY,
}


class ConsoleReporter:
    @staticmethod
    def render(report: ReviewReport, stream: TextIO = sys.stdout):
        # Header banner
        stream.write(f"\n{BOLD}{CYAN}======================================================{RESET}\n")
        stream.write(f"{BOLD}{CYAN}  VERIQ — AI Code Review, Memory & Security Scanner   {RESET}\n")
        stream.write(f"{BOLD}{CYAN}======================================================{RESET}\n\n")

        # Triage Summary Box
        risk_color = (
            RED if report.triage.risk_level == "high"
            else YELLOW if report.triage.risk_level == "medium"
            else GREEN
        )
        stream.write(f"{BOLD}Target:{RESET} {report.repo_path}\n")
        stream.write(f"{BOLD}Files Scanned:{RESET} {report.scanned_files_count} | {BOLD}Est Tokens:{RESET} ~{report.total_estimated_tokens} | {BOLD}Scan Time:{RESET} {report.duration_seconds}s\n")
        stream.write(f"{BOLD}Overall Risk:{RESET} {risk_color}{report.triage.risk_level.upper()}{RESET} — {report.triage.reason}\n")

        if report.triage.plain_english_summary:
            stream.write(f"\n{BOLD}Cohort Summary:{RESET}\n{report.triage.plain_english_summary}\n")

        if report.triage.cohorts:
            stream.write(f"\n{BOLD}Architectural Cohorts:{RESET}\n")
            for c in report.triage.cohorts:
                stream.write(f"  • {BOLD}{c.name}{RESET}: {c.description} ({len(c.files)} files)\n")

        stream.write(f"\n{BOLD}{CYAN}------------------------------------------------------{RESET}\n")
        stream.write(f"{BOLD}FINDINGS ({len(report.findings)} total):{RESET}\n")
        stream.write(f"{BOLD}{CYAN}------------------------------------------------------{RESET}\n\n")

        if not report.findings:
            stream.write(f"{GREEN}✓ No issues found! Clean bill of health.{RESET}\n\n")
            return

        for i, f in enumerate(report.findings, start=1):
            color = SEV_COLORS.get(f.severity.lower(), RESET)
            stream.write(f"{BOLD}#{i} [{color}{f.severity.upper()}{RESET}{BOLD}] [{f.category.upper()}] {f.title}{RESET}\n")
            stream.write(f"   {GRAY}Location:{RESET}   {f.file}:{f.line_start}-{f.line_end}  (Confidence: {f.confidence})\n")
            stream.write(f"   {GRAY}Problem:{RESET}    {f.explanation}\n")
            if f.suggested_fix:
                stream.write(f"   {BOLD}{GREEN}Suggested Fix:{RESET}\n")
                for line in f.suggested_fix.strip().splitlines():
                    stream.write(f"     {GRAY}|{RESET} {line}\n")
            stream.write("\n")

        # Summary footer
        crit = sum(1 for f in report.findings if f.severity == "critical")
        high = sum(1 for f in report.findings if f.severity == "high")
        med = sum(1 for f in report.findings if f.severity == "medium")
        low = sum(1 for f in report.findings if f.severity in ("low", "info"))

        stream.write(f"{BOLD}Summary:{RESET} {RED}{crit} Critical{RESET}, {RED}{high} High{RESET}, {YELLOW}{med} Medium{RESET}, {BLUE}{low} Low/Info{RESET}\n\n")


class MarkdownReporter:
    @staticmethod
    def render(report: ReviewReport) -> str:
        lines = [
            f"# Veriq Code Review Report",
            "",
            f"**Target:** `{report.repo_path}`  ",
            f"**Overall Risk:** **{report.triage.risk_level.upper()}** — {report.triage.reason}  ",
            f"**Scanned Files:** {report.scanned_files_count} | **Tokens:** ~{report.total_estimated_tokens} | **Duration:** {report.duration_seconds}s",
            "",
            "## Architectural Triage & Explain",
            report.triage.plain_english_summary or "No summary provided.",
            "",
        ]

        if report.triage.cohorts:
            lines.append("### Cohort Breakdown")
            for c in report.triage.cohorts:
                lines.append(f"- **{c.name}**: {c.description}")
            lines.append("")

        lines.extend([
            "## Findings",
            "",
        ])

        if not report.findings:
            lines.append("✓ No issues detected.")
            return "\n".join(lines)

        for i, f in enumerate(report.findings, start=1):
            lines.append(f"### {i}. [{f.severity.upper()}] {f.title}")
            lines.append(f"- **File:** `{f.file}:{f.line_start}-{f.line_end}`")
            lines.append(f"- **Category:** `{f.category}` | **Confidence:** `{f.confidence}`")
            lines.append(f"- **Analysis:** {f.explanation}")
            if f.suggested_fix:
                lines.append("```")
                lines.append(f.suggested_fix.strip())
                lines.append("```")
            lines.append("")

        return "\n".join(lines)
