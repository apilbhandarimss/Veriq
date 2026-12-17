export const ARCH_NODES = {
  ui: {
    id: "ui",
    title: "1. Workbench UI",
    sub: "Monaco Editor + Electron / Browser",
    files: "src/web/dashboard.ts · electron/main.cjs",
    summary:
      "Server-rendered workspace workbench loading Monaco Editor locally from /monaco/vs (zero external CDN). Packaged as a standalone Linux/Windows desktop app via Electron or accessed directly at localhost:3000.",
    flows: "Dispatches file edits, build commands, and review triggers over local HTTP to Express; renders Problems diagnostics and inline patches.",
    snippet: `// electron/main.cjs
const freePort = await allocateFreePort(); // 127.0.0.1
// Spawns embedded Express server & loads local workbench`,
  },
  server: {
    id: "server",
    title: "2. Express API Server",
    sub: "Local HTTP Router & Security Guards",
    files: "src/server.ts · src/core/session.ts",
    summary:
      "Central local coordinator binding to port 3000 (or dynamic port in Electron). Enforces path traversal checks, protects .env and .git roots, and exposes /api/fs/*, /api/build/*, /api/git/*, /api/extensions/*, and /api/review*.",
    flows: "Receives UI actions -> validates workspace paths -> orchestrates ReviewEngine, BuildEngine, and GitEngine.",
    snippet: `// src/server.ts
POST /api/review       // Full repo or scoped file review
POST /api/review/file  // Active file live evaluation
POST /api/review/fix   // Bounded ±25-line patcher`,
  },
  fsbuild: {
    id: "fsbuild",
    title: "3. Filesystem & Build Engine",
    sub: "Direct-on-Disk + CMake / g++ / Python / Node",
    files: "src/core/indexer.ts · src/core/buildEngine.ts · src/core/gitEngine.ts",
    summary:
      "Reads and writes workspace files directly on disk. Auto-discovers CMakeLists.txt and veriq.targets.json build targets, parses file:line:column compiler diagnostics, and executes Git staging/diffing.",
    flows: "CodebaseIndexer ignores node_modules/.git/binaries (>500KB) and splits sources into ~12,000-token chunks.",
    snippet: `// src/core/indexer.ts
CodebaseIndexer.computeFileHash(content) // SHA-256
CodebaseIndexer.createChunks(files, 12000)`,
  },
  engine: {
    id: "engine",
    title: "4. ReviewEngine & StaticScanner",
    sub: "0-Token Rules + SHA-256 Findings Cache",
    files: "src/core/engine.ts · src/scanners/staticScanner.ts · src/core/cache.ts",
    summary:
      "Executes deterministic static evaluators first (Secret Shield, C/C++ Memory & Safety, Python Essentials, JS/TS Strict Guard, TODO Tracker, plus custom regex & instructions.md directives) before any LLM call.",
    flows: "Checks .veriq_cache/findings_cache.json by SHA-256 hash; runs parallel quality, memory_leak, security, and triage passes.",
    snippet: `// src/core/engine.ts
const staticHits = StaticScanner.scanFile(relPath, content, instructions);
await Promise.all([qualityPass, memoryLeakPass, securityPass]);`,
  },
  providers: {
    id: "providers",
    title: "5. ModelRegistry & Provider Abstraction",
    sub: "Unified ModelProvider Interface",
    files: "src/core/modelRegistry.ts · src/providers/base.ts · src/providers/index.ts",
    summary:
      "Decouples analysis logic from inference backends. Stores model profiles in .veriq_cache/models.json, injects server-side env keys, and routes requests through getProviderFromProfile().",
    flows: "Translates ReviewEngine JSON schemas into provider-specific requests and extracts normalized JSON responses.",
    snippet: `// src/providers/index.ts
switch (profile.providerType) {
  case "gemini": return new GeminiProvider(envKey, profile.modelId);
  case "claude": return new ClaudeProvider(envKey, profile.modelId);
  case "ollama": return new LocalGemmaProvider(profile.baseUrl, ...);
}`,
  },
  runtimes: {
    id: "runtimes",
    title: "6. Cloud APIs & Local Runtimes",
    sub: "Gemini · Claude · NVIDIA NIM · Ollama · Mock",
    files: "src/providers/gemini.ts · claude.ts · local.ts · openaiCompatible.ts",
    summary:
      "Supports Google Gemini (@google/genai), Anthropic Claude, OpenAI-compatible endpoints (OpenAI, NVIDIA NIM, LM Studio, vLLM), local Ollama instances, and the zero-network MockProvider.",
    flows: "Returns structured findings or ±25-line replacement patches back through ReviewEngine to the UI.",
    snippet: `// src/providers/gemini.ts
await ai.models.generateContent({
  model: this.resolvedModel,
  config: { responseMimeType: "application/json", responseSchema }
});`,
  },
};

export const AI_PROVIDERS = {
  gemini: {
    label: "Google Gemini",
    badge: "@google/genai · Server-Side",
    env: "GEMINI_API_KEY",
    role: "Primary contextual code review, multi-pass triage, architecture synthesis (PROJECT_DESCRIPTION.md), and ±25-line surgical fixes.",
    details: [
      "Uses official @google/genai TypeScript SDK in src/providers/gemini.ts",
      "Converts JSON schemas via toGenAiSchema() with responseMimeType: 'application/json'",
      "Profiles: gemini-4-hydrogen (general), gemini-3.1-flash-lite (fast lightweight)",
      "Exponential backoff retries on transient 429/5xx responses; normalized error hints",
    ],
    code: `<span class="tok-kw">const</span> response = <span class="tok-kw">await</span> ai.models.generateContent({
  model: <span class="tok-str">"gemini-4-hydrogen"</span>,
  contents: userPrompt,
  config: {
    systemInstruction: systemPrompt,
    responseMimeType: <span class="tok-str">"application/json"</span>,
    responseSchema: toGenAiSchema(FINDINGS_JSON_SCHEMA),
  },
});`,
  },
  claude: {
    label: "Anthropic Claude",
    badge: "Messages API · Server-Side",
    env: "ANTHROPIC_API_KEY",
    role: "Alternative frontier reasoning agent for precision refactoring and security auditing via Anthropic Messages API.",
    details: [
      "Implemented in src/providers/claude.ts using native fetch to /v1/messages",
      "Default profile: claude-3-5-sonnet-20241022 (configurable via ANTHROPIC_MODEL)",
      "Appends strict JSON schema constraints to user prompts and parses JSON output",
      "60s request timeout with retry handling on HTTP 429 / 500 / 529",
    ],
    code: `<span class="tok-kw">const</span> resp = <span class="tok-kw">await</span> fetch(<span class="tok-str">"https://api.anthropic.com/v1/messages"</span>, {
  method: <span class="tok-str">"POST"</span>,
  headers: { <span class="tok-str">"x-api-key"</span>: <span class="tok-kw">this</span>.apiKey, <span class="tok-str">"anthropic-version"</span>: <span class="tok-str">"2023-06-01"</span> },
  body: JSON.stringify({ model, max_tokens: 4096, system, messages }),
});`,
  },
  openai: {
    label: "OpenAI-Compat & NIM",
    badge: "/v1/chat/completions",
    env: "OPENAI_API_KEY · NVIDIA_API_KEY",
    role: "Connects to OpenAI, NVIDIA NIM (integrate.api.nvidia.com/v1), LM Studio, or vLLM using a single standard adapter.",
    details: [
      "Implemented in src/providers/openaiCompatible.ts",
      "Supports custom baseUrl and per-profile envKeyVar in ModelRegistry",
      "Built-in NVIDIA NIM profile (nvidia/nemotron-3.5-super-vl-120b-a12b)",
      "Auto-discovers local LM Studio / vLLM models via /api/models/local-discover",
    ],
    code: `<span class="tok-kw">const</span> endpoint = <span class="tok-str">\`\${baseUrl}/chat/completions\`</span>;
<span class="tok-com">// Works with OpenAI, NVIDIA NIM, LM Studio, and vLLM</span>
<span class="tok-kw">const</span> resp = <span class="tok-kw">await</span> fetch(endpoint, {
  method: <span class="tok-str">"POST"</span>,
  headers: { Authorization: <span class="tok-str">\`Bearer \${apiKey}\`</span> },
  body: JSON.stringify({ model, temperature, messages }),
});`,
  },
  ollama: {
    label: "Local Ollama",
    badge: "100% Local Inference",
    env: "OLLAMA_HOST (default localhost:11434)",
    role: "Runs private code review and fixes on your own GPU/CPU using open-weight models such as Gemma 2.",
    details: [
      "Implemented in src/providers/local.ts (LocalGemmaProvider)",
      "Calls local /api/generate with format: 'json' and 8192 context window",
      "Zero external network traffic — code never leaves localhost",
      "Auto-detects pulled local models via GET /api/tags",
    ],
    code: `<span class="tok-kw">const</span> resp = <span class="tok-kw">await</span> fetch(<span class="tok-str">\`\${host}/api/generate\`</span>, {
  method: <span class="tok-str">"POST"</span>,
  body: JSON.stringify({
    model: <span class="tok-str">"gemma2:9b"</span>,
    format: <span class="tok-str">"json"</span>,
    stream: <span class="tok-kw">false</span>,
    options: { temperature: 0.1, num_ctx: 8192 },
  }),
});`,
  },
  mock: {
    label: "Offline Rule Evaluator",
    badge: "$0 Tokens · Air-Gapped",
    env: "No API key required",
    role: "Default boot evaluator combining StaticScanner with deterministic regex/AST-like remediation rules in MockProvider.",
    details: [
      "Runs automatically on startup so opening a repo costs $0 tokens",
      "Detects hardcoded secrets, malloc/free leaks, Python SQLi f-strings, bare except",
      "Generates deterministic one-click patches for common patterns in buildOfflineFix()",
      "Produces automated risk triage and file cohort grouping completely offline",
    ],
    code: `<span class="tok-com">// src/providers/mock.ts — deterministic offline remediation</span>
<span class="tok-kw">if</span> (ext === <span class="tok-str">"py"</span> && /f["']SELECT.*\\{/.test(firstLine)) {
  <span class="tok-kw">return</span> {
    startLine, endLine,
    replacementCode: <span class="tok-str">'cursor.execute("SELECT ...", (param,))'</span>,
    explanation: <span class="tok-str">"Converted formatted SQL into parameterized query."</span>
  };
}`,
  },
};

export const PRIVACY_MODES = {
  offline: {
    title: "Offline / Local Mode ($0 Tokens, Zero External Calls)",
    summary:
      "Default behavior on launch. All editing, static evaluation, compiler runs, and local Ollama inference stay on your machine.",
    staysLocal: [
      "Workspace files read/written directly on disk via Express (no cloud upload)",
      "StaticScanner (Secret Shield, C/C++ Memory, Python, JS/TS) runs in-process",
      "Findings cache stored locally in .veriq_cache/findings_cache.json (SHA-256 keyed)",
      "Optional Ollama / LM Studio inference communicates only with localhost",
    ],
    leavesMachine: [
      "None for code analysis or editing (0 external LLM requests)",
      "Optional user-triggered Open VSX search/install fetches extension metadata from open-vsx.org",
    ],
    guardCode: `// code-oss-fork/product.override.json & src/server.ts
"enableTelemetry": false
// Initial boot review uses modelId: "mock-default" (Offline Evaluator)
// Protected files (.env, .pem, id_rsa, .git) blocked by resolveSafeChildPath()`,
  },
  cloud: {
    title: "Scoped Cloud Mode (User-Triggered Gemini / Claude / NIM)",
    summary:
      "External API calls only happen when you explicitly choose a cloud profile and click Review, Live Review, or Ask AI to Fix.",
    staysLocal: [
      "API keys stay server-side in .env or .veriq_cache/settings.json — never sent to browser JS",
      "Unchanged files matching SHA-256 hash in .veriq_cache skip re-sending to LLM",
      "Secret Shield flags hardcoded keys locally before or alongside review passes",
      "Ignored directories (node_modules, .git, dist, >500KB files) excluded by CodebaseIndexer",
    ],
    leavesMachine: [
      "Full/Folder Review: repository outline + 12k-token chunks of active source files",
      "Single File Review: active file content + optional instructions.md",
      "Ask AI to Fix: only a bounded ±25-line context slice around the selected finding",
    ],
    guardCode: `// src/core/modelRegistry.ts — secrets never leave the Node server
getEnvStatus() {
  return knownVars.map(name => ({ name, configured: Boolean(process.env[name]) }));
}
// Ask AI to Fix bounds context: ctxFrom = lineStart - 25, ctxTo = lineEnd + 25`,
  },
};

export const DEMO_STEPS = [
  {
    id: "step-1",
    title: "01. Open workspace & run $0 Offline Rule Evaluator",
    detail: "Inspect demo_repo (database.py, config.py, server.cpp) — Secret Shield & C++ leak checks fire immediately at 0 tokens.",
  },
  {
    id: "step-2",
    title: "02. Apply deterministic fix vs. Ask AI to Fix (±25 lines)",
    detail: "Patch a finding offline with Apply Suggestion, then trigger Gemini on a logic/memory issue and save directly to disk.",
  },
  {
    id: "step-3",
    title: "03. Compile target & map diagnostics to Monaco",
    detail: "Run CMake / g++ / Python target from veriq.targets.json and jump straight to compiler error lines.",
  },
  {
    id: "step-4",
    title: "04. Switch providers, Open VSX & instructions.md",
    detail: "Switch between Gemini, NVIDIA NIM, or Ollama in the header; enforce team directives via instructions.md.",
  },
];

export const SLIDES_META = [
  { id: 1, kicker: "Title", title: "VERIQ — Introduction", sub: "Agents of Change: Buildathon · DevFest Nepal 2026" },
  { id: 2, kicker: "The Problem", title: "Why Developers Are Losing Control", sub: "Telemetry, token waste, fragmented tools, and black-box rewrites" },
  { id: 3, kicker: "The Solution", title: "Compiler First. Deterministic Second. AI Last.", sub: "A local-first editor & review workbench built for precision" },
  { id: 4, kicker: "Architecture", title: "System Architecture & Data Flow", sub: "Interactive map of Veriq's actual runtime modules" },
  { id: 5, kicker: "AI Integration", title: "Gemini Core & Multi-Provider Abstraction", sub: "Structured schemas, chunked multi-pass reviews, and local models" },
  { id: 6, kicker: "Control & Privacy", title: "Local-First Workflows & Data Boundaries", sub: "What stays on disk vs. what leaves when you invoke an API" },
  { id: 7, kicker: "Live Demo", title: "Live Workbench Walkthrough", sub: "End-to-end review, fix, build, and provider switching" },
  { id: 8, kicker: "Engineering", title: "Key Technical Decisions & Trade-Offs", sub: "Bounded patches, zero-dep VSIX parsing, and shared runtime" },
  { id: 9, kicker: "Roadmap", title: "Implemented Today vs. Future Possibilities", sub: "Honest engineering scope and next milestones" },
  { id: 10, kicker: "Closing", title: "Veriq — Questions & Repository", sub: "Apil Bhandari & Bipan Shrestha · DevFest Nepal 2026" },
];

export const SPEAKER_NOTES = [
  "Slide 1: Introduce Veriq — selected Top 5 finalist in Agents of Change: Buildathon at DevFest Nepal 2026. Emphasize who we are (Apil Bhandari and Bipan Shrestha) and our core thesis: developers deserve an editor and code reviewer that respects disk ownership, privacy, and token budgets.",
  "Slide 2: Frame the four concrete pains developers hit daily: default IDE telemetry, burning paid LLM tokens on bugs a compiler or regex rule catches instantly, hopping between 4 separate tools (editor, terminal, linter, chat), and chatbots rewriting entire files unpredictably.",
  "Slide 3: Present Veriq's answer: a layered workbench built for systems, backend, and full-stack developers. Layer 1 runs real compilers and targets ($0). Layer 2 runs deterministic evaluators and SHA-256 caching ($0). Layer 3 invokes Gemini, Claude, NVIDIA NIM, or local Ollama only where contextual reasoning is needed.",
  "Slide 4: Walk judges through the real architecture from left/top to bottom: Monaco UI (Web or Electron) talks over localhost HTTP to our Express server (src/server.ts), which coordinates direct-on-disk FS/Build engines, StaticScanner + CacheManager, and the ModelProvider abstraction feeding Gemini or local Ollama.",
  "Slide 5: Highlight Google Gemini's specific role via @google/genai: structured JSON schema outputs (FINDINGS, TRIAGE, FIX), 4 specialized passes (quality, memory_leak, security, triage) on 12k-token chunks, plus ±25-line surgical fixes—all swappable with Claude, OpenAI-compatible/NIM, Ollama, or Offline Mock.",
  "Slide 6: Be precise about privacy: no accounts, no Veriq telemetry, secrets stay server-side in .env or settings.json (browser only sees boolean configured status), path traversal and .env reads are blocked, and source leaves localhost only when a user explicitly triggers a cloud model.",
  "Slide 7: Transition smoothly to the live demonstration. Use the interactive checklist as you demo demo_repo (database.py & server.cpp), apply an offline suggestion, run a ±25-line AI fix, compile, and switch models.",
  "Slide 8: Show engineering depth: why we chose 3 parallel passes + deduplication over 1 giant prompt, why Ask AI to Fix constrains context to ±25 lines, our zero-dependency ZIP EOCD VSIX theme parser in Node, and sharing one TypeScript core across Web, Electron, Code-OSS extension, plus exploring C++17 in native/veriq_native.cpp.",
  "Slide 9: Maintain strict honesty: summarize what works end-to-end in Beta today versus realistic next engineering steps—native C++ AST/LSP parity, Tree-sitter dataflow beyond regex, Code-OSS fork packaging, and Windows terminal/CI headless support.",
  "Slide 10: Close with our guiding principle—review intelligently, spend tokens deliberately, keep control of your code—point judges to the GitHub repository placeholder and open the floor for questions.",
];
