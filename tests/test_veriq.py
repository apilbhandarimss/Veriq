"""
Automated unit tests for Veriq core pipeline, static scanners, and cache.
"""
import unittest
from veriq.scanners.static_scanner import StaticScanner
from veriq.core.schemas import Category, Severity
from veriq.core.indexer import CodebaseIndexer
from veriq.core.engine import ReviewEngine
from veriq.providers.mock import MockProvider


class TestVeriqCore(unittest.TestCase):
    def test_static_secret_scanner(self):
        code = 'AWS_KEY = "AKIAIOSFODNN7EXAMPLE"'
        findings = StaticScanner.scan_file("credentials.py", code)
        self.assertTrue(any("AWS Access Key" in f.title for f in findings))
        self.assertEqual(findings[0].category, Category.SECURITY.value)
        self.assertEqual(findings[0].severity, Severity.CRITICAL.value)

    def test_static_memory_leak_detector(self):
        cpp_code = """
        void leak() {
            char* buf = (char*)malloc(100);
            char* buf2 = (char*)malloc(200);
            free(buf);
        }
        """
        findings = StaticScanner.scan_file("test.cpp", cpp_code)
        self.assertTrue(any(f.category == Category.MEMORY_LEAK.value for f in findings))

    def test_review_engine_with_mock_provider(self):
        engine = ReviewEngine(provider=MockProvider(), enable_cache=False)
        report = engine.run_review("demo_repo")
        self.assertGreater(report.scanned_files_count, 0)
        self.assertGreater(len(report.findings), 0)
        self.assertIn(report.triage.risk_level, ["low", "medium", "high"])


if __name__ == "__main__":
    unittest.main()
