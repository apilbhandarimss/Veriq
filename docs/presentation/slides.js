export const PROBLEM_ITEMS = [
  {
    id: "telemetry",
    struck: "Tracks what you do",
    sub: "Other editors send usage telemetry home",
    conventional: "Background tracking & locked extension stores",
    veriq: "Zero tracking built in + open extension store",
  },
  {
    id: "tokens",
    struck: "Wastes AI credits",
    sub: "Pays AI just to find obvious typos",
    conventional: "Sends entire files to paid AI for simple mistakes",
    veriq: "Catches obvious bugs & leaked keys offline for $0",
  },
  {
    id: "fragmented",
    struck: "Too many open tabs",
    sub: "Editor, terminal, checker, AI chat",
    conventional: "Copy-pasting errors between four different apps",
    veriq: "Code, run, Git, and bug fixes all in one place",
  },
  {
    id: "rewrites",
    struck: "Breaks working code",
    sub: "Other AI tools rewrite the whole file blindly",
    conventional: "Asking for a 2-line fix accidentally changes other code",
    veriq: "Only edits ±25 lines right next to the bug",
  },
];

export const SOLUTION_STATS = [
  { num: "$0", label: "Cost for offline bug & compiler checks" },
  { num: "4 Passes", label: "Quality, Memory, Security & Triage" },
  { num: "5 Engines", label: "Gemini, Claude, NIM, Ollama, Offline" },
  { num: "±25 Lines", label: "Max context sent to AI for fixes" },
];

export const SOLUTION_STEPS = [
  {
    id: "compiler",
    num: "01",
    title: "Run & Build",
    sub: "Test Python, C++, or Node inside the editor",
    cost: "$0 Free",
    trace: "Step 1: Runs your compiler and jumps straight to any error line ($0).",
  },
  {
    id: "static",
    num: "02",
    title: "Quick Offline Rules",
    sub: "Spot leaked keys, memory bugs & skips unchanged files",
    cost: "$0 Free",
    trace: "Step 2: Offline rules caught leaked keys & memory bugs via SHA-256 cache ($0).",
  },
  {
    id: "ai",
    num: "03",
    title: "Smart AI Help",
    sub: "Use Gemini, Claude, NIM, or local Ollama for hard bugs",
    cost: "Your choice",
    trace: "Step 3: Gemini thought through the memory leak and patched only 2 lines.",
  },
];

export const ARCH_NODES = {
  ui: {
    id: "ui",
    title: "1. The Editor",
    where: "Browser or Desktop App",
    role: "Where you write code, click bugs, run projects, and preview fixes.",
    example: "Uses the same core editor engine as VS Code, loaded locally with zero tracking.",
  },
  server: {
    id: "server",
    title: "2. Local Server",
    where: "Runs quietly on your laptop",
    role: "Connects the editor to your files and blocks access to private secret files.",
    example: "Stays on localhost — nothing goes to the internet unless you ask.",
  },
  fsbuild: {
    id: "fsbuild",
    title: "3. Files & Code Runner",
    where: "Your project folder",
    role: "Opens files straight on disk, skips node_modules, runs builds & Git.",
    example: "Supports C++, CMake, Python, and Node projects automatically.",
  },
  engine: {
    id: "engine",
    title: "4. Fast Bug Checker",
    where: "Offline rules + SHA-256 cache",
    role: "Runs free offline checks first and skips files that haven't changed.",
    example: "Remembers previous scan results so you never pay twice for unchanged code.",
  },
  providers: {
    id: "providers",
    title: "5. AI Switcher",
    where: "Settings & model picker",
    role: "Lets you switch between 5 AI backends with one click.",
    example: "Keeps your API keys hidden safely on the server, never in the browser.",
  },
  runtimes: {
    id: "runtimes",
    title: "6. AI Brain",
    where: "Cloud or Local",
    role: "Google Gemini, Claude, NVIDIA NIM, local Ollama, or 100% Offline mode.",
    example: "Returns clean bug cards and small, ready-to-apply code fixes.",
  },
};

export const AI_PROVIDERS = {
  gemini: {
    label: "Google Gemini",
    tag: "Default AI · 2 Profiles",
    role: "Finds deeper logic & memory bugs, explains project risks, and writes small fixes.",
    bullets: [
      ["Deep Code Review", "Checks quality, security, and memory bugs in parallel"],
      ["Plain-English Summary", "Explains overall project risk in simple terms"],
      ["Fast or Smart Models", "Switch between Gemini Flash and deep reasoning models"],
    ],
    previewTitle: "What Gemini sends back",
    previewLines: [
      ["File", "server.cpp (lines 11–15)"],
      ["Issue", "Memory leak on early return"],
      ["Severity", "Critical · Fixed in 2 lines"],
      ["Summary", "\"Freed buffer safely before returning.\""],
    ],
  },
  claude: {
    label: "Claude",
    tag: "Alternative AI",
    role: "Swap in Anthropic Claude anytime if you prefer its reasoning style.",
    bullets: [
      ["One-Click Swap", "Select Claude from the header dropdown"],
      ["Same Bug Cards", "Shows findings in the exact same Problems panel"],
      ["Safe Retries", "Handles busy API limits automatically"],
    ],
    previewTitle: "What Claude sends back",
    previewLines: [
      ["File", "database.py (line 14)"],
      ["Issue", "Unsafe SQL text formatting"],
      ["Risk Level", "High · Security"],
      ["Fix", "Converted to safe parameterized query"],
    ],
  },
  openai: {
    label: "NIM / OpenAI",
    tag: "Flexible Endpoint",
    role: "Works with OpenAI, NVIDIA NIM, LM Studio, or any compatible endpoint.",
    bullets: [
      ["NVIDIA NIM Ready", "Includes built-in Nemotron model profile"],
      ["Custom Endpoints", "Point to your own company or local server URL"],
      ["Auto-Discovery", "Finds models running in LM Studio or vLLM"],
    ],
    previewTitle: "What OpenAI / NIM sends back",
    previewLines: [
      ["Provider", "NVIDIA NIM / Custom URL"],
      ["Target", "Lines 11–15 only"],
      ["Action", "Small surgical replacement"],
      ["Result", "Applied directly on disk"],
    ],
  },
  ollama: {
    label: "Local Ollama",
    tag: "100% On Your Laptop",
    role: "Run open AI models on your own computer with zero internet needed.",
    bullets: [
      ["Completely Private", "Not a single line of code leaves your device"],
      ["Zero API Cost", "Runs on your own CPU or GPU using Ollama"],
      ["Auto-Detects Models", "Finds models you already downloaded (like Gemma)"],
    ],
    previewTitle: "What Local Ollama does",
    previewLines: [
      ["Network", "localhost only (0 external calls)"],
      ["Model", "Gemma / your pulled Ollama models"],
      ["Privacy", "100% offline"],
      ["Output", "Same interactive fix cards"],
    ],
  },
  mock: {
    label: "Offline Mode",
    tag: "$0 Free · Default Boot",
    role: "Works right out of the box with zero API keys or internet connection.",
    bullets: [
      ["Instant Start", "Scans projects the moment you open them"],
      ["Catches Common Bugs", "Leaked keys, SQL injection, memory leaks & bad loops"],
      ["1-Click Free Fixes", "Fixes common patterns automatically with no AI"],
    ],
    previewTitle: "What Offline Mode does",
    previewLines: [
      ["API Key Needed", "None"],
      ["Token Cost", "$0"],
      ["Speed", "Instant (runs locally)"],
      ["Fixes", "Automatic safe patterns built in"],
    ],
  },
};

export const PRIVACY_MODES = {
  offline: {
    localTitle: "Stays on Your Laptop",
    localItems: [
      ["Your Code Files", "Edited straight on your hard drive, never uploaded"],
      ["Free Bug Scanner", "Finds leaked keys & common bugs offline ($0)"],
      ["Local AI (Optional)", "Ollama runs completely inside your own computer"],
    ],
    egressTitle: "Leaves Your Laptop",
    egressItems: [
      ["Zero Code Sent", "No AI servers are contacted"],
      ["Zero Tracking", "No analytics or telemetry beacons"],
      ["Optional Themes", "Only downloads a theme if you search Open VSX"],
    ],
  },
  cloud: {
    localTitle: "Always Protected",
    localItems: [
      ["API Keys Hidden", "Keys stay on your local server, never in browser"],
      ["Secret Files Blocked", ".env, .pem, and SSH keys are blocked automatically"],
      ["Unchanged Files Skipped", "SHA-256 cache stops re-sending unchanged files"],
    ],
    egressTitle: "Sent Only When You Click",
    egressItems: [
      ["Full Review", "Sends active source files (ignores node_modules & .git)"],
      ["Single-File Review", "Sends only the one file you’re looking at"],
      ["Fix This Bug", "Sends only ±25 lines around the bug, not the whole file"],
    ],
  },
};

export const PRIVACY_PROBES = [
  { id: "disk", label: "Open project file", verdict: "ALLOWED · Normal code file", tone: "ok" },
  { id: "env", label: "Try opening .env", verdict: "BLOCKED · Secret file protected", tone: "crit" },
  { id: "key", label: "Check API key in browser", verdict: "HIDDEN · Stays on server only", tone: "ok" },
  { id: "fix", label: "Click 'Fix with AI'", verdict: "SAFE SCOPE · Max ±25 lines sent", tone: "acc" },
];

export const CODEBASE_FILES = [
  {
    id: "server",
    name: "server.cpp",
    issue: "Memory leak on early return",
    bugCode: `char* buf = (char*)malloc(256);\nif (!ready) {\n  return -1; // Bug: forgot free(buf)!\n}\nfree(buf);`,
    fixedCode: `char* buf = (char*)malloc(256);\nif (!ready) {\n  free(buf); // Fixed! Memory freed safely\n  return -1;\n}\nfree(buf);`,
    typedFixLine: `  free(buf); // Fixed! Memory freed safely`,
  },
  {
    id: "database",
    name: "database.py",
    issue: "SQL injection risk",
    bugCode: `def find_user(username):\n  query = f"SELECT * FROM users WHERE name='{username}'"\n  return cursor.execute(query).fetchone()`,
    fixedCode: `def find_user(username):\n  # Fixed! Safe parameterized query\n  return cursor.execute("SELECT * FROM users WHERE name=?", (username,)).fetchone()`,
    typedFixLine: `  return cursor.execute("SELECT * FROM users WHERE name=?", (username,)).fetchone()`,
  },
  {
    id: "config",
    name: "config.py",
    issue: "Hardcoded API secret",
    bugCode: `APP_ENV = "production"\nAWS_KEY = "AKIAIOSFODNN7EXAMPLE" # Exposed key!\nDEBUG = False`,
    fixedCode: `import os\nAPP_ENV = "production"\nAWS_KEY = os.getenv("AWS_KEY") # Fixed! Moved to env\nDEBUG = False`,
    typedFixLine: `AWS_KEY = os.getenv("AWS_KEY") # Fixed! Moved to env`,
  },
  {
    id: "auth",
    name: "auth.ts",
    issue: "Unsafe bare catch",
    bugCode: `try {\n  verifySession(token);\n} catch (e) {\n  // Silently ignored!\n}`,
    fixedCode: `try {\n  verifySession(token);\n} catch (err) {\n  logSecurityError(err); // Fixed! Handled safely\n}`,
    typedFixLine: `  logSecurityError(err); // Fixed! Handled safely`,
  },
];

export const DEMO_SHOTS = [
  { id: "py", label: "Python", src: "../assets/image_134424ce.png", cap: "Reviewing Python code with instant bug highlights" },
  { id: "cpp", label: "C++", src: "../assets/image_7e52706d.png", cap: "Reviewing a C++ game project right in the editor" },
  { id: "cfg", label: "Settings", src: "../assets/image_1f3febeb.png", cap: "Manage AI keys, tools, and themes in one screen" },
];

export const EXTENSIONS_SLIDE_DATA = {
  tabs: [
    { id: "extensions", label: "Custom Extensions" },
    { id: "instructions", label: "instructions.md" },
    { id: "features", label: "All Features (8)" },
  ],
  extensions: {
    title: "Built-in shields + your own extensions",
    sub: "7 built-in extensions, custom regex rules, and Open VSX themes with zero lock-in.",
    bullets: [
      ["7 Built-In Extensions ($0)", "Multi-Language IntelliSense, Secret Shield, Python Essentials, JS/TS Guard, C/C++ Memory, TODO Tracker & Clean Format"],
      ["Custom Rule Extensions", "Add your own regex pattern, severity, explanation, and 1-click fix right in Settings"],
      ["Open VSX Store (VSIX)", "Search & install open-source themes, grammars, and tools natively—zero bloat"],
    ],
    themes: [
      { id: "obsidian", label: "Veriq Obsidian", accent: "#a48fff", bg: "#0d0d14", sample: "default dark workbench" },
      { id: "tokyo", label: "Tokyo Night (Open VSX)", accent: "#7aa2f7", bg: "#1a1b26", sample: "loaded via zero-dep VSIX" },
      { id: "emerald", label: "Forest Mint (Open VSX)", accent: "#34d399", bg: "#0b1412", sample: "custom team theme" },
    ],
    sampleRule: {
      name: "Custom Rule: No Debug Console Logs",
      pattern: "console\\.log\\(",
      severity: "LOW · quality",
      fix: "Replace with structured logger.info(...) for $0",
    },
  },
  instructions: {
    title: "Team rules in one simple instructions.md file",
    sub: "Drop instructions.md in your repo root—both $0 offline rules and AI read it before reviewing.",
    bullets: [
      ["Plain-English Guidelines", "Write architectural notes (e.g., RAII in C++, context managers in Python)"],
      ["Executable Rule Lines", "Lines like forbid: or avoid: turn into instant $0 automatic checks"],
      ["Shared Across Team & AI", "Works in Offline Mode, Gemini, Claude, and Ollama alike"],
    ],
    rules: [
      {
        id: "malloc",
        level: "avoid",
        bad: "malloc(",
        good: "std::vector<char> buffer",
        note: "Avoid raw malloc() in C++ code; use RAII containers instead",
        caught: "char* buf = (char*)malloc(256);",
      },
      {
        id: "select",
        level: "forbid",
        bad: "SELECT * FROM",
        good: "SELECT id, username FROM",
        note: "Avoid wildcard SELECT * queries; list explicit columns",
        caught: "SELECT * FROM users WHERE name = ?",
      },
      {
        id: "except",
        level: "warn",
        bad: "except:",
        good: "except sqlite3.Error as err:",
        note: "Never use bare except clauses in Python",
        caught: "except:\n  pass",
      },
      {
        id: "print",
        level: "warn",
        bad: "print(",
        good: "logger.info(",
        note: "Prefer structured logging over print() calls",
        caught: 'print("connected user:", user_id)',
      },
    ],
  },
  features: {
    title: "Every Veriq capability in one workbench",
    sub: "Click any feature to see how it works without leaving the editor.",
    cards: [
      {
        id: "runner",
        name: "Build & Scaffold",
        tag: "CMake · C++ · Py · React",
        summary: "Auto-discovers CMakeLists.txt, *.cpp, main.py, app.py, or custom veriq.targets.json—plus project scaffolding and file:line:col error jumps.",
        example: "Scaffold C++/Python/React project -> Run -> click compiler error -> jumps to line",
      },
      {
        id: "git",
        name: "Built-In Git",
        tag: "Diff · Commit · Push",
        summary: "Inspect status and inline diffs, stage or unstage files, discard changes, commit, pull, and push straight from the sidebar.",
        example: "Check diff -> stage clean files -> commit & push without opening another terminal",
      },
      {
        id: "terminal",
        name: "Terminal & Preview",
        tag: "Sandbox · Web Preview",
        summary: "Run workspace terminal commands with Settings env vars & custom g++/cmake/python paths injected, plus Live Preview for web apps.",
        example: "Edit frontend or API -> see changes live in the built-in preview pane",
      },
      {
        id: "livereview",
        name: "Live Review + Cache",
        tag: "On Save · SHA-256",
        summary: "Auto-reviews your active file as you edit or save (Ctrl/Cmd+S), while SHA-256 caching skips unchanged files so you never pay twice.",
        example: "22-file codebase re-check: unchanged files skipped at $0",
      },
      {
        id: "docs",
        name: "Auto Docs & Export",
        tag: "PROJECT_DESCRIPTION.md",
        summary: "Click 'Make a Description' to auto-map subsystems & symbols, or 'Export MD' for a clean severity-sorted audit report.",
        example: "Generates full Markdown report + architecture breakdown in one click",
      },
      {
        id: "secrets",
        name: "Keys & Prompts",
        tag: "Server .env · Test Btn",
        summary: "Paste .env blocks or keys in Settings, customize AI system prompts per agent, and verify connectivity with the 1-click Test button.",
        example: "API keys stay server-side on localhost—never exposed in browser JS",
      },
      {
        id: "intellisense",
        name: "IntelliSense & Format",
        tag: "Py · C++ · TS · Go · Rust",
        summary: "Built-in Monaco editor with workspace symbol indexing, hover docs, signature hints, Clean Format, and direct-on-disk editing.",
        example: "Zero cloud upload: edits happen straight on your local folder",
      },
      {
        id: "desktop",
        name: "Desktop, PWA & OSS",
        tag: "AppImage · .exe · Code-OSS",
        summary: "Runs as a standalone Electron app (Linux AppImage, Windows .exe, macOS), installable PWA, or built-in Code-OSS extension.",
        example: "Includes veriq-reviewer Code-OSS extension + native C++ core experiments",
      },
    ],
  },
};

export const ENGINEERING_DECISIONS = [
  {
    id: "multipass",
    title: "Three Focused Checks",
    summary: "Checks quality, memory & security separately",
    tag: "4-pass pipeline",
    why: "Asking one AI prompt to find everything misses subtle bugs. Running three focused checks catches more—and our SHA-256 cache skips files you didn’t change.",
    example: "Pass 1: Quality  |  Pass 2: Memory Leaks  |  Pass 3: Security  ->  Pass 4: Summary",
  },
  {
    id: "bounded",
    title: "Small, Safe Fixes",
    summary: "AI can only touch ±25 lines around the bug",
    tag: "No full rewrites",
    why: "Instead of letting AI rewrite your whole file from scratch, Veriq sends and replaces only the exact broken lines.",
    example: "400-line file  ->  AI only sees ±25 lines around bug  ->  Clean surgical edit",
  },
  {
    id: "vsix",
    title: "Themes Without Bloat",
    summary: "Loads VS Code themes directly",
    tag: "Zero-dep VSIX",
    why: "Reads open-source Open VSX theme packages natively with Node’s built-in zip inflater—zero heavy dependencies.",
    example: "Search Open VSX  ->  Pick a theme  ->  Editor restyles immediately",
  },
  {
    id: "shared",
    title: "One App, Everywhere",
    summary: "Same brain for Browser and Desktop",
    tag: "Web + Electron",
    why: "One clean TypeScript codebase runs both the browser version and the standalone Electron desktop app.",
    example: "localhost:3000 (Browser)   ===   Electron Desktop App (Windows & Linux)",
  },
];

export const ROADMAP_NOW = [
  { name: "Full Code Editor + Git Built In", tag: "Ready" },
  { name: "$0 Offline Bug & Secret Scanner", tag: "Ready" },
  { name: "Switch Between 5 AI Engines", tag: "Ready" },
  { name: "1-Click Safe Fixes (±25 lines)", tag: "Ready" },
  { name: "Run Python, C++, and Node Projects", tag: "Ready" },
  { name: "Open VSX Themes & Custom Rules", tag: "Ready" },
];

export const ROADMAP_NEXT = [
  { name: "Deeper Code Understanding (AST)", tag: "Next" },
  { name: "Faster Native C++ Core", tag: "Exploring" },
  { name: "Full VS Code Fork Desktop Build", tag: "In progress" },
  { name: "Multi-File Coordinated Fixes", tag: "Planned" },
  { name: "Smoother Windows Terminal", tag: "Fixing now" },
  { name: "Automatic GitHub PR Reviews", tag: "Planned" },
];

export const CREDITS = [
  "Apil Bhandari",
  "Bipan Shrestha",
  "Biraj Bhusal",
  "Baivav Dhital",
];

export const SLIDES_META = [
  { id: 1, kicker: "Veriq", sub: "Agents of Change: Buildathon" },
  { id: 2, kicker: "The Problem", sub: "Why other editors frustrate devs" },
  { id: 3, kicker: "The Solution", sub: "$0 checks first · AI only when needed" },
  { id: 4, kicker: "How It Works", sub: "Simple view of the pieces" },
  { id: 5, kicker: "AI Choice", sub: "Gemini & switchable models" },
  { id: 6, kicker: "Privacy", sub: "Your code stays on your laptop" },
  { id: 7, kicker: "See It Work", sub: "Whole-codebase scan & live code fix" },
  { id: 8, kicker: "Extensions & More", sub: "Custom extensions, instructions.md & tools" },
  { id: 9, kicker: "Why Built This Way", sub: "Smart design choices" },
  { id: 10, kicker: "Today & Next", sub: "What works now vs. future" },
  { id: 11, kicker: "Closing & Credits", sub: "DevFest Nepal 2026" },
];

export const SPEAKER_NOTES = [
  "Slide 1: Welcome! The three crabs patrol the corners quietly. Veriq is a private code editor that checks your code locally before AI does.",
  "Slide 2: Toggle between 'Other Editors' and 'With Veriq'. Point out the four big pains: other editors tracking usage, wasting AI credits on typos, forcing 4 windows open, and rewriting entire files.",
  "Slide 3: Highlight the real numbers right at the top: $0 for offline/compiler checks, 4 review passes, 5 AI engines, and ±25 lines max context sent for fixes. Click 'Simulate Pass'.",
  "Slide 4: Click 'Trace Flow'. Explain how every click goes from your editor through the local server, checks files on disk first, and only talks to AI when you choose.",
  "Slide 5: Click through Gemini, Claude, NIM, Ollama, and Offline Mode. Google Gemini is the primary engine for deep reviews and plain-English triage, or you can run 100% locally with Ollama.",
  "Slide 6: Test the 4 privacy checks live at the bottom—normal files open, .env secret files are blocked, API keys stay hidden, and AI fixes only send ±25 lines.",
  "Slide 7 ('See It Work'): Click 'Scan & Fix Whole Codebase' so judges watch the AI sweep all 4 files, think with Gemini, and send all 3 crabs to the middle editor to squash the bugs!",
  "Slide 8 ('Extensions & More'): Walk through Custom Extensions (Open VSX themes + your own regex rules), instructions.md (click any rule to show instant $0 flagging), and built-in Git, Build Runner, Terminal & Markdown reports.",
  "Slide 9: Click any of the 4 rows to highlight practical trade-offs: 4 focused passes + cache, ±25-line patch safety, zero-bloat VSIX themes, and one codebase for browser & Electron.",
  "Slide 10: Separate shipped Beta features from planned engineering next steps clearly.",
  "Slide 11: Thank the judges, credit Apil Bhandari, Bipan Shrestha, Biraj Bhusal, and Baivav Dhital, point to the GitHub QR code (click it to enlarge for the back row), and open for questions.",
];
