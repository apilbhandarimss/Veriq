"""
File hash cache manager for Veriq.
Avoids sending unchanged files to LLMs, saving token credits and cutting run latency.
"""
import os
import json
from typing import Dict, Any, Optional, List
from veriq.core.schemas import Finding


class CacheManager:
    def __init__(self, cache_dir: str = ".veriq_cache"):
        self.cache_dir = os.path.abspath(cache_dir)
        self.cache_file = os.path.join(self.cache_dir, "findings_cache.json")
        self._cache: Dict[str, Any] = {}
        self._load()

    def _load(self):
        if os.path.exists(self.cache_file):
            try:
                with open(self.cache_file, "r", encoding="utf-8") as f:
                    self._cache = json.load(f)
            except Exception:
                self._cache = {}
        else:
            self._cache = {}

    def save(self):
        os.makedirs(self.cache_dir, exist_ok=True)
        try:
            with open(self.cache_file, "w", encoding="utf-8") as f:
                json.dump(self._cache, f, indent=2)
        except Exception:
            pass

    def get_cached_findings(self, rel_path: str, file_hash: str) -> Optional[List[Finding]]:
        entry = self._cache.get(rel_path)
        if entry and entry.get("hash") == file_hash:
            raw_findings = entry.get("findings", [])
            return [Finding.from_dict(item) for item in raw_findings]
        return None

    def store_findings(self, rel_path: str, file_hash: str, findings: List[Finding]):
        self._cache[rel_path] = {
            "hash": file_hash,
            "findings": [f.to_dict() for f in findings],
        }
