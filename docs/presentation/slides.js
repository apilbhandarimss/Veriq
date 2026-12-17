export const PROBLEM_ITEMS = [
  {
    id: "telemetry",
    struck: "Tracks what you do",
    sub: "Most editors send usage data home",
    conventional: "Background tracking & locked extension stores",
    veriq: "Zero tracking built in + open extension store",
  },
  {
    id: "tokens",
    struck: "Wastes AI credits",
    sub: "Pays AI just to find obvious typos",
    conventional: "Sends entire files to paid AI for simple mistakes",
    veriq: "Catches obvious bugs & leaked keys offline for free",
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
    sub: "AI rewrites the whole file blindly",
    conventional: "Asking for a 2-line fix accidentally changes other code",
    veriq: "Only edits the broken lines right next to the bug",
  },
];

export const SOLUTION_STEPS = [
  {
    id: "compiler",
    num: "01",
    title: "Run & Build",
    sub: "Test Python, C++, or Node inside the editor",
    cost: "Free ($0)",
    trace: "Step 1: Runs your code and jumps straight to any error line (free).",
  },
  {
    id: "static",
    num: "02",
    title: "Quick Offline Rules",
    sub: "Spot leaked passwords, memory bugs & common errors",
    cost: "Free ($0)",
    trace: "Step 2: Offline rules caught a leaked password & memory bug without AI (free).",
  },
  {
    id: "ai",
    num: "03",
    title: "Smart AI Help",
    sub: "Use Gemini, Claude, or local AI for harder bugs",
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
    example: "Uses the same core editor engine as VS Code, loaded offline from your machine.",
  },
  server: {
    id: "server",
    title: "2. Local Server",
    where: "Runs quietly on your laptop",
    role: "Connects the editor to your files and blocks access to private secret files.",
    example: "Stays on your computer — nothing goes to the internet unless you ask.",
  },
  fsbuild: {
    id: "fsbuild",
    title: "3. Files & Code Runner",
    where: "Your project folder",
    role: "Opens and saves files straight on disk, runs builds, and tracks Git changes.",
    example: "Supports C++, Python, and Node projects automatically.",
  },
  engine: {
    id: "engine",
    title: "4. Fast Bug Checker",
    where: "Offline rules + memory",
    role: "Runs free offline checks first and skips files that haven't changed.",
    example: "Remembers previous scan results so you never pay twice for unchanged code.",
  },
  providers: {
    id: "providers",
    title: "5. AI Switcher",
    where: "Settings & model picker",
    role: "Lets you switch between cloud AI and offline AI with one click.",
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
    tag: "Default Cloud AI",
    role: "Finds deeper logic & memory bugs, explains project risks, and writes small fixes.",
    bullets: [
      ["Deep Code Review", "Checks quality, security, and memory bugs in parallel"],
      ["Plain-English Summary", "Explains overall project risk in simple terms"],
      ["Fast or Smart Models", "Pick Gemini Flash for speed or deeper models for logic"],
    ],
    previewTitle: "What Gemini sends back",
    previewLines: [
      ["File", "server.cpp (lines 12–16)"],
      ["Issue", "Memory leak on early return"],
      ["Severity", "Critical · Fixed in 2 lines"],
      ["Summary", "\"Freed buffer safely before returning.\""],
    ],
  },
  claude: {
    label: "Claude",
    tag: "Cloud Alternative",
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
    tag: "Flexible API",
    role: "Works with OpenAI, NVIDIA NIM, LM Studio, or any compatible endpoint.",
    bullets: [
      ["NVIDIA NIM Ready", "Includes built-in Nemotron model profile"],
      ["Custom Endpoints", "Point to your own company or local server URL"],
      ["Auto-Discovery", "Finds models running in LM Studio or vLLM"],
    ],
    previewTitle: "What OpenAI / NIM sends back",
    previewLines: [
      ["Provider", "NVIDIA NIM / Custom URL"],
      ["Target", "Lines 12–16 only"],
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
    tag: "Free ($0) · Default Boot",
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
      ["Free Bug Scanner", "Finds leaked keys & common bugs offline"],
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
      ["Secret Files Blocked", ".env, passwords, and SSH keys are blocked"],
      ["Unchanged Files Skipped", "Already-checked files aren’t sent again"],
    ],
    egressTitle: "Sent Only When You Click",
    egressItems: [
      ["Full Review", "Sends active source files (ignores node_modules & .git)"],
      ["Single-File Review", "Sends only the one file you’re looking at"],
      ["Fix This Bug", "Sends only ~50 lines around the bug, not the whole file"],
    ],
  },
};

export const PRIVACY_PROBES = [
  { id: "disk", label: "Open project file", verdict: "ALLOWED · Normal code file", tone: "ok" },
  { id: "env", label: "Try opening .env", verdict: "BLOCKED · Secret file protected", tone: "crit" },
  { id: "key", label: "Check API key in browser", verdict: "HIDDEN · Stays on server only", tone: "ok" },
  { id: "fix", label: "Click 'Fix with AI'", verdict: "SAFE SCOPE · Only nearby lines sent", tone: "acc" },
];

export const DEMO_STEPS = [
  { id: "s1", title: "1. Open & scan for free", sub: "Finds leaked keys & bugs immediately" },
  { id: "s2", title: "2. Watch Gemini fix a memory bug", sub: "Thinks -> types the exact 2-line fix" },
  { id: "s3", title: "3. Run & jump to errors", sub: "Build code and open the exact bug line" },
  { id: "s4", title: "4. Switch AI anytime", sub: "Swap Gemini, Ollama, or themes live" },
];

export const DEMO_SHOTS = [
  { id: "py", label: "Python", src: "../assets/image_134424ce.png", cap: "Reviewing Python code with instant bug highlights" },
  { id: "cpp", label: "C++", src: "../assets/image_7e52706d.png", cap: "Reviewing a C++ game project right in the editor" },
  { id: "cfg", label: "Settings", src: "../assets/image_1f3febeb.png", cap: "Manage AI keys, tools, and themes in one screen" },
];

export const ENGINEERING_DECISIONS = [
  {
    id: "multipass",
    title: "Three Focused Checks",
    summary: "Checks quality, memory & security separately",
    tag: "Better accuracy",
    why: "Asking one AI prompt to find everything misses subtle bugs. Running three focused checks catches more—and our cache skips files you didn’t change.",
    example: "Pass 1: Code Quality  |  Pass 2: Memory Leaks  |  Pass 3: Security  ->  Combined clean list",
  },
  {
    id: "bounded",
    title: "Small, Safe Fixes",
    summary: "AI can only touch lines right around the bug",
    tag: "No surprises",
    why: "Instead of letting AI rewrite your whole file from scratch, Veriq only sends and replaces the exact broken lines.",
    example: "File has 400 lines  ->  AI only sees ~50 lines around line 14  ->  Replaces lines 12–15 cleanly",
  },
  {
    id: "vsix",
    title: "Themes Without Bloat",
    summary: "Loads VS Code themes directly",
    tag: "Lightweight",
    why: "Reads open-source theme packages natively using built-in tools—so you get real dark/light themes with zero heavy dependencies.",
    example: "Search Open VSX  ->  Pick a theme  ->  Editor restyles immediately",
  },
  {
    id: "shared",
    title: "One App, Everywhere",
    summary: "Same brain for Browser and Desktop",
    tag: "Easy to ship",
    why: "One clean codebase runs both the browser version and the standalone desktop app, keeping updates fast and reliable.",
    example: "npm run dev (Browser)   ===   Electron App (Windows & Linux)",
  },
];

export const ROADMAP_NOW = [
  { name: "Full Code Editor + Git Built In", tag: "Ready" },
  { name: "Free Offline Bug & Secret Scanner", tag: "Ready" },
  { name: "Switch Between Gemini, Claude & Ollama", tag: "Ready" },
  { name: "1-Click Safe Fixes (Small Patches)", tag: "Ready" },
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
  { id: 2, kicker: "The Problem", sub: "Why current AI tools frustrate devs" },
  { id: 3, kicker: "The Solution", sub: "Run first · Check offline · AI last" },
  { id: 4, kicker: "How It Works", sub: "Simple view of the pieces" },
  { id: 5, kicker: "AI Choice", sub: "Gemini & switchable models" },
  { id: 6, kicker: "Privacy", sub: "Your code stays on your laptop" },
  { id: 7, kicker: "Live Demo", sub: "Watch Gemini fix a memory bug" },
  { id: 8, kicker: "Why Built This Way", sub: "Smart design choices" },
  { id: 9, kicker: "Today & Next", sub: "What works now vs. future" },
  { id: 10, kicker: "Closing & Credits", sub: "DevFest Nepal 2026" },
];

export const SPEAKER_NOTES = [
  "Slide 1: Welcome everyone! Notice the little crab agents patrolling the bottom — click anywhere on the screen to drop a bug and watch them hunt it down and fix it. Veriq is a private code editor that checks your code locally before AI does.",
  "Slide 2: Toggle between 'Typical AI Editor' and 'With Veriq'. Point out four everyday annoyances: background tracking, paying AI for simple mistakes, switching between 4 apps, and AI rewriting whole files.",
  "Slide 3: Click 'Simulate Pass'. Explain the 3 simple steps: 1) Run your compiler for free, 2) Catch secrets & common bugs offline for free, 3) Bring in AI only for the hard logic.",
  "Slide 4: Click 'Trace Flow'. Walk through how a click in the editor goes through the local server, checks files offline, and only reaches AI when you ask.",
  "Slide 5: Click through Gemini, Claude, NIM, Ollama, and Offline Mode. Emphasize: Google Gemini powers deep review and summaries, or you can run completely offline with Ollama or Offline Mode.",
  "Slide 6: Test the 4 buttons at the bottom live—show that normal files open, .env secret files are blocked, API keys stay hidden, and AI fixes only send nearby lines.",
  "Slide 7: Click 'Fix Memory Bug with Gemini' to show Gemini thinking and typing the fix line-by-line right in the editor, and hit 'Release the crabs' to drop a swarm of bugs for the crabs to squash!",
  "Slide 8: Click any of the 4 rows to highlight our practical choices—3 focused checks, small safe edits, zero-bloat themes, and one shared app for web & desktop.",
  "Slide 9: Be honest and clear: left side is working right now in Beta, right side is what we're building next.",
  "Slide 10: Thank the judges, credit the team (Apil Bhandari, Bipan Shrestha, Biraj Bhusal, Baivav Dhital), point to the GitHub QR placeholder, and invite questions.",
];
