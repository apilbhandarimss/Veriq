# Veriq (Beta)

> **Tired of VS Code telemetry. Tired of slop code. Tired of paying code review tool money.**  
> The best code reviewer is the compiler, basic rules, and documentation — and AI itself. The AI you already buy separately.

**Veriq** is a lightweight, zero-telemetry code editor and review workbench with both **local and API AI support**, deterministic **$0-token local evaluators**, direct-on-disk editing, and **Open VSX extensions** — with no subscription markup or marketplace lock-in.

> **Beta Notice:** Veriq is currently in **Beta**. Core editing, direct-on-disk workspace browsing, local static evaluators, Open VSX extensions, and multi-provider AI reviews work end-to-end, while edge-case language heuristics and toolchain ergonomics are actively evolving. Commit or back up your repository before applying bulk AI fixes.

> **Token Usage Warning (Large Codebases):** Running a whole-repository AI review sends chunked source context across quality, memory-leak, security, and triage passes. **A large codespace can consume a large amount of tokens** on paid API plans. Start with the **Offline Rule Evaluator** ($0 tokens), scope reviews with **Current File** / **Live Review**, keep `.gitignore` clean, and use SHA-256 caching or a local **Ollama** model for large directories.

![Veriq Workbench reviewing theseusship-(ship-0.1)](public/assets/aistudio/image_7e52706d.png)

---

## Why Veriq

1. **Compiler + Deterministic Rules First ($0 Tokens)**
   - **Secret Shield**: Flags hardcoded AWS, GitHub, Gemini, Slack tokens, private keys, and password literals.
   - **C/C++ Memory & Safety**: Flags `malloc`/`free` asymmetry, unsafe C string functions, and missing RAII patterns.
   - **Python Essentials & JS/TS Strict Guard**: Catches SQLi f-strings, bare `except`, mutable defaults, `var`, loose equality, and unsafe DOM writes.
   - **Compiler & Build Runner**: Run CMake, `g++`, `python3`, and `node` targets directly inside the built-in workspace terminal.

2. **Local AI & BYO-Key API Support**
   - **Local & Air-Gapped**: Connect **Ollama** (`OLLAMA_HOST=http://localhost:11434`) or any OpenAI-compatible local server (`OPENAI_BASE_URL` / `LOCAL_MODEL`), or run purely with the **Offline Rule Evaluator**.
   - **Bring Your Own API Key**: Plug in your own `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` — stored locally on your machine, never proxied through a Veriq subscription.

3. **Open VSX Extensions & Project Documentation (`instructions.md`)**
   - Search and install themes, grammars, and extensions directly from the **Open VSX Registry**.
   - Define repository-specific review standards in `instructions.md` and generate architecture overviews via **Make a Description**.

![Veriq Settings and Extensions](public/assets/aistudio/image_1f3febeb.png)

---

## Running Veriq Locally

### Prerequisites
- **Node.js 20+** (Node.js 22 recommended) and **npm**
- Optional: `g++` / `cmake` / `python3` for native build & run targets
- Optional: **Ollama** (local models) or a **Gemini** / **Anthropic** API key

### 1. Clone & Install
```bash
git clone https://github.com/apilbhandarimss/Veriq.git
cd Veriq
npm install
```

### 2. Configure Environment (Optional for Offline Mode)
```bash
cp .env.example .env
```
Edit `.env` with only the providers you want to use (leave blank to use the **Offline Rule Evaluator** at $0 token cost):
```dotenv
# Google Gemini (optional)
GEMINI_API_KEY=
GEMINI_MODEL=

# Anthropic Claude (optional)
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=

# Local Ollama / OpenAI-compatible (optional)
OLLAMA_HOST=http://localhost:11434
LOCAL_MODEL=
OPENAI_BASE_URL=
OPENAI_API_KEY=
VERIQ_DEFAULT_PROVIDER=
```

### 3. Start the Editor
```bash
# Development mode (hot TypeScript server on port 3000)
npm run dev
```
Or build and run in production mode:
```bash
npm run build
npm start
```
Then open **[http://localhost:3000](http://localhost:3000)** in your browser:
1. Click **Project** to browse and open a local folder or file directly on disk (no browser upload needed).
2. Choose an evaluator or model in the top bar (pick **Offline Rule Evaluator** for $0 token usage).
3. Click **Review** (or press `Ctrl+S` / `Cmd+S` to save directly to disk and re-evaluate).

---

## Real Output Example: `theseusship-(ship-0.1)`

Veriq includes real output from reviewing a hybrid **C++20 + Lua + React** codebase (`22 files`, `~10,162 tokens`, `11.63s`, **Overall Risk: HIGH**):

- **Full Markdown Report**: [`public/assets/aistudio/veriq-report_4__b702b1a9.md`](public/assets/aistudio/veriq-report_4__b702b1a9.md)
  - Flagged `3 CRITICAL`, `2 HIGH`, and `3 MEDIUM` issues including uninitialized `raw_data[0]` access & incomplete function body in `TheseusShip/src/packages/ui/ui_manager.cpp:12-16`, `CWE-476` NULL pointer dereference, Lua stack calculation risk in `lua_runtime.cpp:91`, `CWE-22` path traversal in `ship.cpp:53-54`, and `CWE-20` missing string length validation in `lua_bindings.cpp:182-190`.
- **Architecture & Inventory (`PROJECT_DESCRIPTION.md`)**:
  - Automatically mapped 4 logical subsystems (**UI System**, **Lua Runtime**, **Core Engine**, **Graphics Backend**), inventoried all 22 files (`hpp (10)`, `cpp (9)`, `tsx (2)`, `ts (1)`) with line counts and key symbols, and surfaced 7 architectural flaws & security risks.

---

## GitHub Pages Site (`/docs`)

The scroll-based project showcase lives in [`docs/index.html`](docs/index.html) with interactive examples and screenshots in `docs/assets/`.

To publish it with GitHub Pages:
1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose your default branch (`main`), set the folder to **`/docs`**, and click **Save**.
