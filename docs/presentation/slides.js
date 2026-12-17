export const PROBLEM_ITEMS = {
  telemetry: {
    id: "telemetry",
    title: "Default Telemetry & Marketplace Walls",
    tag: "Privacy loss",
    conventional: "Proprietary editors transmit usage/crash telemetry by default and gate extensions behind closed marketplaces.",
    veriqFix: "Zero telemetry endpoints in Veriq, enableTelemetry: false in Code-OSS overrides, and Open VSX support built in.",
    snippet: `// code-oss-fork/product.override.json
"enableTelemetry": false,
"extensionsGallery": {
  "serviceUrl": "https://open-vsx.org/vscode/gallery"
}`,
  },
  tokens: {
    id: "tokens",
    title: "Token Burn on Deterministic Defects",
    tag: "Wasted spend",
    conventional: "Sending entire files to paid cloud LLMs just to catch bare excepts, leaked API keys, or unfreed malloc() calls.",
    veriqFix: "StaticScanner + compiler diagnostics catch deterministic bugs locally in milliseconds for $0 tokens.",
    snippet: `// src/scanners/staticScanner.ts ($0 tokens)
Secret Shield      -> AWS / GitHub / Gemini / PEM keys
C/C++ Memory       -> malloc/free asymmetry & strcpy
Python Essentials  -> SQLi f-strings & bare except:`,
  },
  fragmented: {
    id: "fragmented",
    title: "Fragmented Tooling Loop",
    tag: "Context switch",
    conventional: "Developers jump between an editor, separate terminal, manual linter, and browser chat windows to copy-paste snippets.",
    veriqFix: "Monaco Editor, CMake/g++/Python runner, Git status/diff, and multi-provider review share one Problems panel.",
    snippet: `// Unified localhost workbench (src/server.ts)
/api/fs/*       -> direct-on-disk editing
/api/build/*    -> CMake / g++ / Python / Node runner
/api/review*    -> static + AI findings in Monaco`,
  },
  rewrites: {
    id: "rewrites",
    title: "Unscoped Black-Box Rewrites",
    tag: "Low trust",
    conventional: "Generic chat assistants regenerate entire source files, silently dropping edge cases or altering unrelated functions.",
    veriqFix: "Ask AI to Fix bounds context to ±25 lines around the diagnostic and replaces only startLine..endLine.",
    snippet: `// POST /api/review/fix (src/server.ts)
const ctxFrom = Math.max(1, reqStart - 25);
const ctxTo   = Math.min(totalLines, reqEnd + 25);
// Patches only lines [startLine..endLine] on disk`,
  },
};

export const SOLUTION_LAYERS = {
  compiler: {
    id: "compiler",
    title: "Layer 1 · Compilers & Build Targets",
    cost: "$0 tokens",
    detail: "Auto-discovers CMakeLists.txt, *.cpp, main.py, app.py or veriq.targets.json. Executes real builds and maps file:line:column compiler diagnostics directly into Monaco.",
    sampleOut: "[Layer 1 · g++ -std=c++20] server.cpp:14:9: warning: unused variable / build status mapped to Problems panel (0 tokens).",
  },
  static: {
    id: "static",
    title: "Layer 2 · Deterministic Evaluators & Cache",
    cost: "$0 tokens",
    detail: "Secret Shield, C/C++ Memory & Safety, Python Essentials, JS/TS Strict Guard, custom regex, and instructions.md run locally with SHA-256 hash caching.",
    sampleOut: "[Layer 2 · StaticScanner] Flagged SQLi f-string in database.py:18 + malloc() leak on early return in server.cpp:22 (0 tokens).",
  },
  ai: {
    id: "ai",
    title: "Layer 3 · Contextual AI & ±25-Line Fixer",
    cost: "BYO model",
    detail: "Only when deeper reasoning is requested: Gemini, Claude, NVIDIA NIM, or local Ollama runs chunked multi-pass reviews, triage, and surgical line-bounded fixes.",
    sampleOut: "[Layer 3 · Gemini / Ollama] Grouped repo into architectural cohorts, surfaced cross-path logic flaws, patched lines 12–16.",
  },
};

export const ARCH_NODES = {
  ui: {
    id: "ui",
    title: "1. Workbench UI",
    sub: "Monaco Editor + Electron / Browser",
    files: "src/web/dashboard.ts · electron/main.cjs",
    summary:
      "Server-rendered workspace workbench loading Monaco Editor locally from /monaco/vs (zero external CDN). Packaged as a standalone Linux/Windows desktop app via Electron or accessed at localhost:3000.",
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
    schemaOutput: `{
  <span class="tok-key">"findings"</span>: [{
    <span class="tok-key">"file"</span>: <span class="tok-str">"src/packages/ui/ui_manager.cpp"</span>,
    <span class="tok-key">"line_start"</span>: 12, <span class="tok-key">"line_end"</span>: 16,
    <span class="tok-key">"category"</span>: <span class="tok-str">"memory_leak"</span>,
    <span class="tok-key">"severity"</span>: <span class="tok-str">"critical"</span>,
    <span class="tok-key">"title"</span>: <span class="tok-str">"Uninitialized access and missing insert"</span>
  }]
}`,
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
    schemaOutput: `{
  <span class="tok-key">"risk_level"</span>: <span class="tok-str">"high"</span>,
  <span class="tok-key">"cohorts"</span>: [{
    <span class="tok-key">"name"</span>: <span class="tok-str">"UI System"</span>,
    <span class="tok-key">"files"</span>: [<span class="tok-str">"src/packages/ui/ui_manager.cpp"</span>]
  }],
  <span class="tok-key">"plain_english_summary"</span>: <span class="tok-str">"..."</span>
}`,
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
    schemaOutput: `{
  <span class="tok-key">"startLine"</span>: 12,
  <span class="tok-key">"endLine"</span>: 16,
  <span class="tok-key">"replacementCode"</span>: <span class="tok-str">"const uint32_t id = next_id_++;\\ntexts_.emplace_back(...);"</span>,
  <span class="tok-key">"explanation"</span>: <span class="tok-str">"Inserted text entry and closed function."</span>
}`,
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
    schemaOutput: `<span class="tok-com">// Executed entirely on http://localhost:11434</span>
{
  <span class="tok-key">"findings"</span>: [{
    <span class="tok-key">"file"</span>: <span class="tok-str">"database.py"</span>,
    <span class="tok-key">"line_start"</span>: 14,
    <span class="tok-key">"category"</span>: <span class="tok-str">"security"</span>,
    <span class="tok-key">"title"</span>: <span class="tok-str">"SQL injection via formatted query"</span>
  }]
}`,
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
    schemaOutput: `<span class="tok-com">// Zero network calls · Deterministic output</span>
{
  <span class="tok-key">"startLine"</span>: 14, <span class="tok-key">"endLine"</span>: 15,
  <span class="tok-key">"replacementCode"</span>: <span class="tok-str">"cursor.execute(\\"SELECT * FROM users WHERE username = ?\\", (user,))"</span>,
  <span class="tok-key">"explanation"</span>: <span class="tok-str">"Parameterized SQL query (0 tokens)."</span>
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

export const PRIVACY_PROBES = {
  disk: {
    label: "Open demo_repo/database.py",
    verdict: "ALLOWED · Direct Disk Read",
    tone: "ok",
    detail: "resolveWorkspaceFolder() & resolveSafeChildPath() permit non-protected project files inside active root.",
  },
  env: {
    label: "Read ../.env or id_rsa",
    verdict: "BLOCKED · Protected Path",
    tone: "crit",
    detail: "Rejected in src/server.ts: '..' traversal, .env*, .pem, id_rsa, .git, and node_modules are explicitly denied.",
  },
  key: {
    label: "Inspect API Key in Browser",
    verdict: "SERVER-SIDE ONLY · Boolean Flag",
    tone: "ok",
    detail: "ModelRegistry.getEnvStatus() returns { name, configured: boolean } — raw API keys never leave Node.",
  },
  fix: {
    label: "Ask AI to Fix (lines 12–16)",
    verdict: "SCOPED · ±25 Lines Only",
    tone: "accent",
    detail: "Only lines [max(1, start-25) .. min(total, end+25)] are sent to the selected provider instead of the whole repo.",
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

export const ENGINEERING_DECISIONS = [
  {
    id: "multipass",
    kicker: "01 · Review Pipeline",
    title: "Parallel Multi-Pass Analysis + Deduplication",
    summary:
      "ReviewEngine runs separate Quality, Memory Leak, and Security passes in parallel (Promise.all) per 12k-token chunk, then deduplicates by file::line::category::title.",
    tradeoff:
      "Multi-pass scanning consumes more tokens on full-repo cloud runs—explicitly mitigated via SHA-256 hash caching, Current File scope, and Offline Mode.",
    code: `// src/core/engine.ts
const results = await Promise.all([
  runAnalysisPass(QUALITY_SYSTEM_PROMPT, chunk),
  runAnalysisPass(MEMORY_LEAK_SYSTEM_PROMPT, chunk),
  runAnalysisPass(SECURITY_SYSTEM_PROMPT, chunk),
]);`,
  },
  {
    id: "bounded",
    kicker: "02 · Code Remediation",
    title: "Bounded ±25-Line Fix Context",
    summary:
      "POST /api/review/fix extracts only [lineStart - 25, lineEnd + 25] and requires structured JSON { startLine, endLine, replacementCode }.",
    tradeoff:
      "Prevents full-file LLM rewrites and keeps patches auditable, while scoping fixes to localized defects rather than cross-file refactors.",
    code: `// src/server.ts — POST /api/review/fix
const ctxFrom = Math.max(1, reqStart - 25);
const ctxTo   = Math.min(totalLines, reqEnd + 25);
updatedLines.splice(startLine - 1, endLine - startLine + 1, ...replacementCode.split(/\\r?\\n/));`,
  },
  {
    id: "vsix",
    kicker: "03 · Extensions",
    title: "Zero-Dependency VSIX Theme Extractor",
    summary:
      "extractVsixEntryText() in src/server.ts locates the ZIP End-of-Central-Directory record, inflates theme JSON with zlib.inflateRawSync, and strips JSONC comments.",
    tradeoff:
      "Loads real Open VSX themes into Monaco with zero external archive dependencies, focusing on themes, grammars, and rule packs.",
    code: `// src/server.ts — lightweight ZIP EOCD scan
if (zipBuffer.readUInt32LE(i) === 0x06054b50) { eocdOffset = i; break; }
if (method === 8) return zlib.inflateRawSync(compressed).toString("utf-8");`,
  },
  {
    id: "runtime",
    kicker: "04 · Multi-Target Runtime",
    title: "One Core Across Web, Electron & Native C++",
    summary:
      "A single TypeScript server powers the Browser SPA, Electron desktop (dynamic 127.0.0.1 port in electron/main.cjs), and code-oss-extension, alongside native/veriq_native.cpp.",
    tradeoff:
      "Enables rapid web and desktop iteration today while preserving a clean path toward native C++ execution.",
    code: `// electron/main.cjs
const freePort = Number(process.env.VERIQ_DESKTOP_PORT || "0") || (await allocateFreePort());
// Serves full Monaco IDE locally with zero proxy/telemetry overhead`,
  },
];

export const ROADMAP_ITEMS = [
  { group: "implemented", name: "Monaco Direct-on-Disk IDE & Git Integration", status: "Working", note: "src/server.ts · src/core/gitEngine.ts" },
  { group: "implemented", name: "StaticScanner + Offline Rule Evaluator ($0)", status: "Working", note: "src/scanners/staticScanner.ts · mock.ts" },
  { group: "implemented", name: "Gemini, Claude, NIM & Ollama Multi-Provider", status: "Working", note: "src/providers/* · modelRegistry.ts" },
  { group: "implemented", name: "±25-Line AI Fix & Deterministic Apply", status: "Working", note: "POST /api/review/fix" },
  { group: "implemented", name: "CMake / g++ / Python / Node Runner", status: "Working", note: "src/core/buildEngine.ts" },
  { group: "implemented", name: "Open VSX Themes & instructions.md Rules", status: "Working", note: "src/core/extensions.ts" },
  { group: "planned", name: "Tree-sitter / AST Dataflow Analysis", status: "Planned", note: "Beyond regex line heuristics in StaticScanner" },
  { group: "planned", name: "Full C++ Native Engine Parity", status: "In exploration", note: "Expanding native/veriq_native.cpp" },
  { group: "planned", name: "Code-OSS Fork Packaging & Full LSP Host", status: "In progress", note: "code-oss-fork/ & code-oss-extension/" },
  { group: "planned", name: "Cross-File Multi-Hunk Refactoring", status: "Planned", note: "Multi-file coordinated patch previews" },
  { group: "planned", name: "Windows Terminal Edge-Case Fixes", status: "Active Beta fix", note: "Shell parity noted in README.md" },
  { group: "planned", name: "Headless CI / GitHub Action PR Reviewer", status: "Planned", note: "Automated PR markdown & JSON reports" },
];

export const CREDITS = [
  "Apil Bhandari",
  "Bipan Shrestha",
  "Biraj Bhusal",
  "Baivav Dhital",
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
  { id: 10, kicker: "Closing & Credits", title: "Veriq — Credits & Discussion", sub: "Agents of Change: Buildathon · DevFest Nepal 2026" },
];

export const SPEAKER_NOTES = [
  "Slide 1: Introduce Veriq — selected Top 5 finalist in Agents of Change: Buildathon at DevFest Nepal 2026. Present the core thesis: developers deserve an editor and code reviewer that respects disk ownership, privacy, and token budgets.",
  "Slide 2: Click through the four concrete pains developers hit daily: default IDE telemetry, burning paid LLM tokens on bugs a compiler or regex rule catches instantly, hopping between 4 separate tools, and chatbots rewriting entire files unpredictably.",
  "Slide 3: Present Veriq's 3-layer answer and trigger 'Simulate 3-Layer Pass' live so judges watch Layer 1 ($0 Compiler) -> Layer 2 ($0 StaticScanner) -> Layer 3 (BYO AI) step through sequentially.",
  "Slide 4: Walk judges through the real architecture and click 'Animate Request Trace' to illuminate the live request path from Monaco UI -> Express -> Filesystem/StaticScanner -> ModelRegistry -> Gemini/Ollama.",
  "Slide 5: Highlight Google Gemini's specific role via @google/genai and toggle 'JSON Schema Output' to show FINDINGS_JSON_SCHEMA, TRIAGE_JSON_SCHEMA, and FIX_JSON_SCHEMA alongside Claude, NIM, Ollama, and Offline Mock.",
  "Slide 6: Test the interactive Security & Privacy Probe buttons live to show path traversal blocking, server-side secret isolation, and ±25-line bounded fix context.",
  "Slide 7: Transition to the live demonstration. Check off the 4 workflow steps or run the embedded Interactive Fix Sandbox right on the slide.",
  "Slide 8: Click each Engineering Decision card (01–04) to examine the exact trade-off and source implementation in ReviewEngine, POST /api/review/fix, VSIX extraction, and Electron.",
  "Slide 9: Filter between Implemented Today and Planned Roadmap to clearly distinguish shipped Beta capabilities from upcoming engineering milestones.",
  "Slide 10: Close with Veriq's principle, credit the full team (Apil Bhandari, Bipan Shrestha, Biraj Bhusal, and Baivav Dhital), share the GitHub repo QR placeholder, and invite questions.",
];
