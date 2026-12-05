# Veriq

> **The Trust Layer for AI-Assisted Software Development**  
> Veriq reads code like a principal software engineer: reviewing whole codebases, catching critical memory and resource leaks, flagging security vulnerabilities, ranking review queues, and explaining architectural cohorts before code ships.

---

## 🚀 Key Highlights & Pillars

1. **Veriq Review (Core Engine)**
   - Whole-codebase awareness with smart token-bounded chunking and directory-aware grouping.
   - Deep memory and resource leak detection (C/C++ heap allocations, unclosed DB/socket streams, uncleaned JS/TS event listeners).
   - Code quality, maintainability anti-patterns, and swallowed error diagnostics.
   - Every finding provides: line ranges, category, severity, confidence rating, and drop-in code fix snippets.

2. **Veriq Triage & Explain**
   - Automatically computes overall PR/repository risk (`LOW`, `MEDIUM`, `HIGH`) with plain-English rationales.
   - Clusters files into architectural cohorts (e.g., *Backend Services*, *API Auth*).

3. **Veriq Secure**
   - Instant zero-cost static scanning for hardcoded secrets, private keys, API tokens.
   - AI vulnerability analysis for injection flaws, unsafe deserialization, and dangerous execution paths.

4. **Pluggable Multi-Model Architecture**
   - **Gemini API (Default):** Uses Gemini 2.5/1.5 Flash or Pro via direct standard library HTTP endpoints.
   - **Claude API:** Deep reasoning fallback for high-risk findings.
   - **Local Gemma (Ollama):** Offline, air-gapped review capability using local Gemma models.
   - **Mock Provider:** Fast offline benchmark and testing backend.

5. **Cost & Credit Controls**
   - Runs deterministic static regex scanners first ($0 token cost).
   - SHA-256 hash-based file caching avoids re-evaluating unchanged files.
   - Respects `.gitignore`, ignores vendor/node_modules/binaries, and outputs estimated token metrics before execution.

---

## 📦 Quickstart

### 1. Installation
```bash
# Clone the repository
git clone https://github.com/your-org/veriq.git
cd veriq

# Optional: set up your virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install editable package
pip install -e .
```

### 2. Configure Environment
```bash
cp .env.example .env
# Add your GEMINI_API_KEY to .env or export it in your shell:
export GEMINI_API_KEY="your-gemini-key"
```

### 3. Review Code
```bash
# Review a local repository or directory
veriq review ./path/to/code

# Run on the included demo suite using the fast mock backend:
veriq review ./demo_repo --provider mock

# Review using live Gemini API:
veriq review ./demo_repo --provider gemini

# Export a clean Markdown review report:
veriq review ./demo_repo --out report.md

# Launch the live interactive Web Dashboard:
veriq review ./demo_repo --web --port 8080
```

---

## 👥 Hackathon Team Workstream Split (3 People)

| Teammate | Focus Area | Ownership Directory |
| :--- | :--- | :--- |
| **Member 1 (Lead / Core)** | Review Engine, Pipeline, Schemas & Gemini Provider | `src/veriq/core/`, `src/veriq/providers/` |
| **Member 2 (Security / Static)** | Static Regex Scanners, AST parsers, C++ Leak Heuristics | `src/veriq/scanners/` |
| **Member 3 (Product / UX)** | CLI Reporter, Web Dashboard & GitHub Action Integration | `src/veriq/reporters/`, `src/veriq/web/` |
