"""
Repository indexer, file tree builder, token estimator, and smart chunker for Veriq.
Preserves whole-codebase context (symbol index, file hierarchy) across chunk boundaries.
"""
import os
import hashlib
from typing import List, Dict, Tuple, Set

# File extensions Veriq targets in priority order
TARGET_EXTENSIONS = {
    ".c", ".cpp", ".cc", ".cxx", ".h", ".hpp",
    ".py",
    ".js", ".jsx", ".ts", ".tsx",
    ".go", ".rs", ".java",
}

# Directories and patterns to strictly ignore for cost control and noise reduction
DEFAULT_IGNORES = {
    ".git", ".svn", ".hg",
    "node_modules", "vendor", "venv", ".venv", "env",
    "dist", "build", "target", "out", "bin", "obj",
    "__pycache__", ".pytest_cache", ".veriq_cache",
    ".idea", ".vscode",
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
}


class CodebaseIndexer:
    """Discovers, filters, hashes, and chunks repository source code."""

    def __init__(self, root_dir: str):
        self.root_dir = os.path.abspath(root_dir)

    def scan_repository(self) -> Tuple[Dict[str, str], List[str]]:
        """
        Recursively scans directory respecting ignore patterns and supported extensions.
        Returns:
            active_files: dict mapping relative_path -> file_content
            skipped_files: list of relative paths that were ignored
        """
        active_files: Dict[str, str] = {}
        skipped_files: List[str] = []

        for root, dirs, files in os.walk(self.root_dir):
            # In-place modify dirs to avoid traversing ignored trees
            dirs[:] = [d for d in dirs if d not in DEFAULT_IGNORES and not d.startswith(".")]

            for file_name in files:
                rel_path = os.path.relpath(os.path.join(root, file_name), self.root_dir)

                # Skip binaries, lockfiles, ignored paths
                ext = os.path.splitext(file_name)[1].lower()
                if ext not in TARGET_EXTENSIONS or any(part in DEFAULT_IGNORES for part in rel_path.split(os.sep)):
                    skipped_files.append(rel_path)
                    continue

                full_path = os.path.join(root, file_name)
                # Check file size (skip files > 500KB to prevent blowing context limits)
                try:
                    if os.path.getsize(full_path) > 500 * 1024:
                        skipped_files.append(rel_path)
                        continue

                    with open(full_path, "r", encoding="utf-8", errors="replace") as f:
                        content = f.read()
                        active_files[rel_path] = content
                except Exception:
                    skipped_files.append(rel_path)

        return active_files, skipped_files

    @staticmethod
    def compute_file_hash(content: str) -> str:
        """Returns sha256 hash of file content for cache invalidation."""
        return hashlib.sha256(content.encode("utf-8")).hexdigest()

    @staticmethod
    def estimate_tokens(text: str) -> int:
        """Heuristic estimation: ~4 chars per token for typical source code."""
        return max(1, len(text) // 4)

    @staticmethod
    def generate_project_outline(files: Dict[str, str]) -> str:
        """
        Creates a lightweight architectural outline: file list and top-level definitions
        so every chunk maintains cross-file awareness.
        """
        lines = ["# Repository Architecture Outline:"]
        for path in sorted(files.keys()):
            lines.append(f"- {path} ({len(files[path].splitlines())} lines)")
        return "\n".join(lines)

    def create_chunks(
        self, files: Dict[str, str], max_chunk_tokens: int = 14000
    ) -> List[Dict[str, str]]:
        """
        Smart grouping: packs related files into cohesive token-bounded chunks.
        Keeps directory co-located files together.
        """
        chunks: List[Dict[str, str]] = []
        current_chunk: Dict[str, str] = {}
        current_tokens = 0

        # Sort by directory structure
        sorted_paths = sorted(files.keys())

        for path in sorted_paths:
            content = files[path]
            file_tokens = self.estimate_tokens(content)

            # If single file is larger than max_chunk_tokens, put it in its own chunk
            if file_tokens > max_chunk_tokens:
                if current_chunk:
                    chunks.append(current_chunk)
                    current_chunk = {}
                    current_tokens = 0
                chunks.append({path: content})
                continue

            if current_tokens + file_tokens > max_chunk_tokens and current_chunk:
                chunks.append(current_chunk)
                current_chunk = {path: content}
                current_tokens = file_tokens
            else:
                current_chunk[path] = content
                current_tokens += file_tokens

        if current_chunk:
            chunks.append(current_chunk)

        return chunks
