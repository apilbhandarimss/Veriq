#!/usr/bin/env python3
"""
Veriq CLI entrypoint.
Usage:
  veriq review ./path/to/repo [--provider gemini|claude|local|mock] [--web] [--json] [--out report.md]
"""
import os
import sys
import argparse
from typing import List

from veriq.core.engine import ReviewEngine
from veriq.core.cache import CacheManager
from veriq.providers import get_provider
from veriq.reporters.console import ConsoleReporter, MarkdownReporter
from veriq.web.server import serve_dashboard


def load_env_file():
    """Simple .env loader avoiding external dotenv dependency."""
    env_path = os.path.join(os.getcwd(), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    k = k.strip()
                    v = v.strip().strip("'\"")
                    if k not in os.environ:
                        os.environ[k] = v


def main(argv: List[str] = None):
    load_env_file()

    parser = argparse.ArgumentParser(
        prog="veriq",
        description="Veriq: The Trust Layer for AI Code. Whole-codebase review, memory leaks & security audit.",
    )
    subparsers = parser.add_subparsers(dest="command", help="Commands")

    # Command: review
    review_cmd = subparsers.add_parser("review", help="Review a local directory or repository")
    review_cmd.add_argument("path", nargs="?", default=".", help="Path to code repository or directory")
    review_cmd.add_argument(
        "--provider",
        choices=["gemini", "claude", "local", "mock"],
        default=None,
        help="LLM provider backend (default: gemini if GEMINI_API_KEY set, else mock)",
    )
    review_cmd.add_argument("--model", help="Override provider model name")
    review_cmd.add_argument("--api-key", help="Model provider API key")
    review_cmd.add_argument("--no-cache", action="store_true", help="Disable file hash cache")
    review_cmd.add_argument("--web", action="store_true", help="Launch interactive browser dashboard")
    review_cmd.add_argument("--port", type=int, default=8080, help="Web dashboard port")
    review_cmd.add_argument("--json", action="store_true", help="Output machine-readable JSON")
    review_cmd.add_argument("--out", help="Write Markdown report to file")
    review_cmd.add_argument(
        "--types",
        nargs="+",
        choices=["quality", "memory_leak", "security"],
        default=["quality", "memory_leak", "security"],
        help="Categories to review",
    )

    args = parser.parse_args(argv)

    if not args.command:
        parser.print_help()
        sys.exit(0)

    if args.command == "review":
        target_path = os.path.abspath(args.path)
        if not os.path.exists(target_path):
            print(f"Error: Target path does not exist: {target_path}", file=sys.stderr)
            sys.exit(1)

        # Initialize provider
        provider = get_provider(
            name=args.provider,
            api_key=args.api_key,
            model_name=args.model,
        )

        engine = ReviewEngine(
            provider=provider,
            cache_manager=CacheManager(),
            enable_cache=not args.no_cache,
        )

        report = engine.run_review(
            repo_path=target_path,
            scan_types=args.types,
        )

        if args.json:
            print(report.to_json())
        else:
            ConsoleReporter.render(report)

        if args.out:
            md_content = MarkdownReporter.render(report)
            with open(args.out, "w", encoding="utf-8") as f:
                f.write(md_content)
            print(f"Report written to {args.out}")

        if args.web:
            serve_dashboard(report.to_dict(), port=args.port)


if __name__ == "__main__":
    main()
