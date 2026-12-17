export const PROBLEM_ITEMS = [
  {
    id: "telemetry",
    struck: "Default telemetry",
    sub: "Usage & crash beacons on by default",
    conventional: "Background beacons & closed extension walls",
    veriq: "enableTelemetry: false + Open VSX",
  },
  {
    id: "tokens",
    struck: "Token burn",
    sub: "Cloud LLMs run on obvious lints",
    conventional: "Whole files billed for leaked keys or bare excepts",
    veriq: "StaticScanner & compiler run for $0 tokens",
  },
  {
    id: "fragmented",
    struck: "4-window switching",
    sub: "Editor, terminal, linter, chat tab",
    conventional: "Copy-pasting errors back and forth across tools",
    veriq: "Monaco, build runner, Git & review in one panel",
  },
  {
    id: "rewrites",
    struck: "Blind file rewrites",
    sub: "Chatbots regenerate whole modules",
    conventional: "Unrequested edits drop edge cases silently",
    veriq: "Ask AI to Fix locks patches to ±25 lines",
  },
];

export const SOLUTION_STEPS = [
  {
    id: "compiler",
    num: "01",
    title: "Real Compilers",
    sub: "CMake · g++ · Python · Node",
    cost: "$0 tokens",
    trace: "[01] g++ / Python build finished -> file:line diagnostics mapped to Monaco (0 tokens).",
  },
  {
    id: "static",
    num: "02",
    title: "StaticScanner",
    sub: "Secrets · Memory · SQLi · SHA-256 Cache",
    cost: "$0 tokens",
    trace: "[02] StaticScanner caught SQLi f-string & malloc() leak from cache (0 tokens).",
  },
  {
    id: "ai",
    num: "03",
    title: "BYO AI",
    sub: "Gemini · Claude · NIM · Ollama",
    cost: "Your model",
    trace: "[03] Gemini triaged cohorts & returned a ±25-line patch ready for disk.",
  },
];

export const ARCH_NODES = {
  ui: {
    id: "ui",
    title: "1. Workbench UI",
    files: "src/web/dashboard.ts · electron/main.cjs",
    role: "Local Monaco IDE (/monaco/vs) running in Browser or Electron.",
    code: `// electron/main.cjs
const freePort = await allocateFreePort(); // 127.0.0.1
// Boots embedded Express server -> loads local Monaco UI`,
  },
  server: {
    id: "server",
    title: "2. Express Server",
    files: "src/server.ts · src/core/session.ts",
    role: "Port 3000 coordinator enforcing path traversal and .env guards.",
    code: `// src/server.ts
POST /api/review       // Full repo or folder
POST /api/review/file  // Active file evaluation
POST /api/review/fix   // ±25-line surgical patch`,
  },
  fsbuild: {
    id: "fsbuild",
    title: "3. FS & Build Engine",
    files: "indexer.ts · buildEngine.ts · gitEngine.ts",
    role: "Direct-on-disk edits, 12k-token chunking, CMake/g++/Python runner & Git.",
    code: `// src/core/indexer.ts
CodebaseIndexer.computeFileHash(content); // SHA-256
CodebaseIndexer.createChunks(files, 12000);`,
  },
  engine: {
    id: "engine",
    title: "4. ReviewEngine",
    files: "engine.ts · staticScanner.ts · cache.ts",
    role: "Runs 0-token rules first, checks SHA-256 cache, then runs 4 parallel passes.",
    code: `// src/core/engine.ts
const staticHits = StaticScanner.scanFile(relPath, content);
await Promise.all([qualityPass, memoryLeakPass, securityPass]);`,
  },
  providers: {
    id: "providers",
    title: "5. ModelRegistry",
    files: "modelRegistry.ts · providers/index.ts",
    role: "Swaps cloud APIs and local runtimes cleanly behind ModelProvider.",
    code: `// src/providers/index.ts
if (type === "gemini") return new GeminiProvider(key, modelId);
if (type === "ollama") return new LocalGemmaProvider(baseUrl);`,
  },
  runtimes: {
    id: "runtimes",
    title: "6. AI Runtimes",
    files: "gemini.ts · claude.ts · local.ts · mock.ts",
    role: "Gemini (@google/genai), Claude, NIM/OpenAI, Ollama, or Offline Mock.",
    code: `// src/providers/gemini.ts
await ai.models.generateContent({
  model, config: { responseMimeType: "application/json", responseSchema }
});`,
  },
};

export const AI_PROVIDERS = {
  gemini: {
    label: "Gemini",
    tag: "@google/genai · Server-Side",
    role: "Primary contextual review, triage synthesis & ±25-line fixes.",
    bullets: [
      ["Official SDK", "src/providers/gemini.ts via GEMINI_API_KEY"],
      ["Strict JSON", "toGenAiSchema() + responseMimeType: application/json"],
      ["Profiles", "gemini-4-hydrogen · gemini-3.1-flash-lite"],
    ],
    code: `<span class="tok-kw">const</span> res = <span class="tok-kw">await</span> ai.models.generateContent({
  model: <span class="tok-str">"gemini-4-hydrogen"</span>,
  contents: userPrompt,
  config: {
    responseMimeType: <span class="tok-str">"application/json"</span>,
    responseSchema: toGenAiSchema(FINDINGS_SCHEMA),
  },
});`,
    schema: `{
  <span class="tok-key">"findings"</span>: [{
    <span class="tok-key">"file"</span>: <span class="tok-str">"ui_manager.cpp"</span>,
    <span class="tok-key">"line_start"</span>: 12, <span class="tok-key">"line_end"</span>: 16,
    <span class="tok-key">"category"</span>: <span class="tok-str">"memory_leak"</span>,
    <span class="tok-key">"severity"</span>: <span class="tok-str">"critical"</span>
  }]
}`,
  },
  claude: {
    label: "Claude",
    tag: "Messages API · Server-Side",
    role: "Alternative frontier reasoning agent via Anthropic /v1/messages.",
    bullets: [
      ["Messages API", "Native fetch in src/providers/claude.ts"],
      ["Configured Key", "ANTHROPIC_API_KEY · claude-3-5-sonnet"],
      ["Resilient", "60s timeout + HTTP 429 / 529 retry backoff"],
    ],
    code: `<span class="tok-kw">const</span> resp = <span class="tok-kw">await</span> fetch(<span class="tok-str">"https://api.anthropic.com/v1/messages"</span>, {
  method: <span class="tok-str">"POST"</span>,
  headers: { <span class="tok-str">"x-api-key"</span>: <span class="tok-kw">this</span>.apiKey },
  body: JSON.stringify({ model, system, messages }),
});`,
    schema: `{
  <span class="tok-key">"risk_level"</span>: <span class="tok-str">"high"</span>,
  <span class="tok-key">"cohorts"</span>: [{
    <span class="tok-key">"name"</span>: <span class="tok-str">"UI System"</span>,
    <span class="tok-key">"files"</span>: [<span class="tok-str">"ui_manager.cpp"</span>]
  }]
}`,
  },
  openai: {
    label: "NIM / OpenAI",
    tag: "/v1/chat/completions",
    role: "One adapter for OpenAI, NVIDIA NIM, LM Studio & vLLM.",
    bullets: [
      ["Shared Adapter", "src/providers/openaiCompatible.ts"],
      ["NVIDIA NIM", "nvidia/nemotron-3.5-super-vl-120b-a12b"],
      ["Local Discovery", "Scans LM Studio / vLLM models automatically"],
    ],
    code: `<span class="tok-kw">const</span> resp = <span class="tok-kw">await</span> fetch(<span class="tok-str">\`\${baseUrl}/chat/completions\`</span>, {
  method: <span class="tok-str">"POST"</span>,
  headers: { Authorization: <span class="tok-str">\`Bearer \${apiKey}\`</span> },
  body: JSON.stringify({ model, temperature, messages }),
});`,
    schema: `{
  <span class="tok-key">"startLine"</span>: 12,
  <span class="tok-key">"endLine"</span>: 16,
  <span class="tok-key">"replacementCode"</span>: <span class="tok-str">"texts_.emplace_back(...);"</span>,
  <span class="tok-key">"explanation"</span>: <span class="tok-str">"Inserted entry &amp; returned handle."</span>
}`,
  },
  ollama: {
    label: "Ollama",
    tag: "100% Local Inference",
    role: "Private code review & fixes on local hardware using open models.",
    bullets: [
      ["Local Endpoint", "POST /api/generate on OLLAMA_HOST (11434)"],
      ["Zero Egress", "Source code never leaves localhost"],
      ["Auto-Detect", "Lists pulled tags via GET /api/tags"],
    ],
    code: `<span class="tok-kw">await</span> fetch(<span class="tok-str">\`\${host}/api/generate\`</span>, {
  method: <span class="tok-str">"POST"</span>,
  body: JSON.stringify({
    model: <span class="tok-str">"gemma2:9b"</span>, format: <span class="tok-str">"json"</span>, stream: <span class="tok-kw">false</span>
  }),
});`,
    schema: `<span class="tok-com">// Executed entirely on http://localhost:11434</span>
{
  <span class="tok-key">"findings"</span>: [{
    <span class="tok-key">"file"</span>: <span class="tok-str">"database.py"</span>, <span class="tok-key">"line_start"</span>: 14,
    <span class="tok-key">"category"</span>: <span class="tok-str">"security"</span>
  }]
}`,
  },
  mock: {
    label: "Offline ($0)",
    tag: "Zero-Network Evaluator",
    role: "Default boot engine combining StaticScanner with deterministic fixes.",
    bullets: [
      ["Instant Boot", "Default mock-default profile costs $0 tokens"],
      ["Deterministic Fix", "buildOfflineFix() patches common patterns"],
      ["Air-Gapped", "Full Problems panel & triage without API keys"],
    ],
    code: `<span class="tok-com">// src/providers/mock.ts — $0 offline patch</span>
<span class="tok-kw">if</span> (ext === <span class="tok-str">"py"</span> &amp;&amp; /f["']SELECT/.test(line)) {
  <span class="tok-kw">return</span> { startLine, endLine, replacementCode };
}`,
    schema: `{
  <span class="tok-key">"startLine"</span>: 14, <span class="tok-key">"endLine"</span>: 15,
  <span class="tok-key">"replacementCode"</span>: <span class="tok-str">"cursor.execute(\"SELECT ...\", (user,))"</span>,
  <span class="tok-key">"explanation"</span>: <span class="tok-str">"Parameterized SQL query (0 tokens)."</span>
}`,
  },
};

export const PRIVACY_MODES = {
  offline: {
    localTitle: "Stays Local",
    localItems: [
      ["Direct Disk I/O", "Files stay in your workspace folder"],
      ["StaticScanner + Compiler", "Runs in-process for $0 tokens"],
      ["Local Ollama / Cache", ".veriq_cache SHA-256 cache & localhost LLM"],
    ],
    egressTitle: "Leaves Machine",
    egressItems: [
      ["0 External LLM Calls", "Default boot sends zero source code"],
      ["No IDE Telemetry", "enableTelemetry: false in overrides"],
      ["Open VSX (Optional)", "Fetched only if you browse themes"],
    ],
  },
  cloud: {
    localTitle: "Stays Protected",
    localItems: [
      ["Server-Side Keys", ".env keys never reach browser JS"],
      ["SHA-256 Skip", "Unchanged files aren’t re-sent to LLMs"],
      ["Ignored Roots", "node_modules, .git, .env, >500KB excluded"],
    ],
    egressTitle: "Sent Only When Triggered",
    egressItems: [
      ["Repo / File Review", "12k-token chunks or active file only"],
      ["Ask AI to Fix", "Strictly ±25 lines around the finding"],
      ["Your Selected Model", "Gemini, Claude, or NIM endpoint only"],
    ],
  },
};

export const PRIVACY_PROBES = [
  { id: "disk", label: "Read file", verdict: "ALLOWED · Workspace disk", tone: "ok" },
  { id: "env", label: "Read ../.env", verdict: "BLOCKED · Protected root", tone: "crit" },
  { id: "key", label: "Browser API key", verdict: "SERVER-ONLY · Boolean status", tone: "ok" },
  { id: "fix", label: "AI Fix request", verdict: "SCOPED · ±25 lines only", tone: "acc" },
];

export const DEMO_STEPS = [
  { id: "s1", title: "01. $0 Offline Scan", sub: "Catch SQLi, secrets & C++ leaks instantly" },
  { id: "s2", title: "02. Surgical Fix", sub: "Offline Apply vs. Gemini ±25-line patch" },
  { id: "s3", title: "03. Live Compile", sub: "Run g++ / Python -> jump to error line" },
  { id: "s4", title: "04. Switch & Style", sub: "Swap providers + Open VSX + instructions.md" },
];

export const DEMO_SHOTS = [
  { id: "py", label: "Python", src: "../assets/image_134424ce.png", cap: "demo_repo/database.py · Monaco + Problems" },
  { id: "cpp", label: "C++20", src: "../assets/image_7e52706d.png", cap: "theseusship · C++20 & Lua review" },
  { id: "cfg", label: "Settings", src: "../assets/image_1f3febeb.png", cap: "Toolchain, Secrets & Open VSX" },
];

export const ENGINEERING_DECISIONS = [
  {
    id: "multipass",
    title: "Parallel 4-Pass Review",
    summary: "Quality, memory leak, security, then triage",
    tag: "engine.ts",
    tradeoff: "Higher recall via specialized passes; SHA-256 cache prevents duplicate token spend.",
    code: `await Promise.all([
  runAnalysisPass(QUALITY_PROMPT, chunk),
  runAnalysisPass(MEMORY_LEAK_PROMPT, chunk),
  runAnalysisPass(SECURITY_PROMPT, chunk),
]);`,
  },
  {
    id: "bounded",
    title: "±25-Line Fix Context",
    summary: "Windowed prompt & line-range splice",
    tag: "server.ts",
    tradeoff: "Prevents silent whole-file rewrites; trades multi-file refactors for auditable patches.",
    code: `const ctxFrom = Math.max(1, reqStart - 25);
const ctxTo   = Math.min(totalLines, reqEnd + 25);
lines.splice(startLine - 1, endLine - startLine + 1, ...patch);`,
  },
  {
    id: "vsix",
    title: "Zero-Dep VSIX Parser",
    summary: "Raw ZIP EOCD + zlib theme extraction",
    tag: "server.ts",
    tradeoff: "Zero external archive deps for Open VSX themes; scoped to themes, grammars & rules.",
    code: `if (zipBuffer.readUInt32LE(i) === 0x06054b50) eocd = i;
return zlib.inflateRawSync(compressed).toString("utf-8");`,
  },
  {
    id: "shared",
    title: "Shared TypeScript Core",
    summary: "One server powers Web, Electron & Code-OSS",
    tag: "main.cjs",
    tradeoff: "Fast cross-platform iteration today alongside an experimental native C++ path.",
    code: `const freePort = await allocateFreePort(); // 127.0.0.1
// Boots local Express workbench inside Electron`,
  },
];

export const ROADMAP_NOW = [
  { name: "Monaco Direct-on-Disk IDE + Git", tag: "Working" },
  { name: "StaticScanner + Offline Evaluator ($0)", tag: "Working" },
  { name: "Gemini, Claude, NIM & Ollama Switching", tag: "Working" },
  { name: "±25-Line AI Fix & Offline Apply", tag: "Working" },
  { name: "CMake / g++ / Python / Node Runner", tag: "Working" },
  { name: "Open VSX Themes & instructions.md", tag: "Working" },
];

export const ROADMAP_NEXT = [
  { name: "Tree-sitter / AST Dataflow Rules", tag: "Planned" },
  { name: "Native C++ Engine Parity", tag: "Exploring" },
  { name: "Code-OSS Packaging & LSP Host", tag: "In progress" },
  { name: "Multi-File Patch Previews", tag: "Planned" },
  { name: "Windows Terminal Shell Parity", tag: "Active Beta" },
  { name: "Headless CI / PR Reviewer", tag: "Planned" },
];

export const CREDITS = [
  "Apil Bhandari",
  "Bipan Shrestha",
  "Biraj Bhusal",
  "Baivav Dhital",
];

export const SLIDES_META = [
  { id: 1, kicker: "Veriq", sub: "Agents of Change: Buildathon" },
  { id: 2, kicker: "The Problem", sub: "Telemetry, token burn & blind rewrites" },
  { id: 3, kicker: "The Solution", sub: "Compiler first · Rules second · AI last" },
  { id: 4, kicker: "Architecture", sub: "Local server, scanner & providers" },
  { id: 5, kicker: "AI Integration", sub: "Gemini core & multi-provider swap" },
  { id: 6, kicker: "Control & Privacy", sub: "Disk ownership & ±25-line scope" },
  { id: 7, kicker: "Live Demo", sub: "Inspect, fix, build & switch" },
  { id: 8, kicker: "Engineering", sub: "Key decisions & trade-offs" },
  { id: 9, kicker: "Future", sub: "Working today vs. what’s next" },
  { id: 10, kicker: "Closing & Credits", sub: "DevFest Nepal 2026" },
];

export const SPEAKER_NOTES = [
  "Slide 1: Introduce Veriq — Top 5 finalist in Agents of Change: Buildathon at DevFest Nepal 2026. Keep the canvas live behind the title and explain our thesis: developers deserve control over source code, tools, and token budgets.",
  "Slide 2: Toggle between 'Typical AI IDE' and 'With Veriq' to visualize outbound beacons and wasted token burn versus zero telemetry and $0 local scanning. Click any pain point to contrast.",
  "Slide 3: Walk through the 3-layer workflow and click 'Simulate Pass' so judges watch Compiler ($0) -> StaticScanner ($0) -> BYO AI execute in order.",
  "Slide 4: Click 'Trace Flow' to animate a request traveling from Monaco UI through Express, Filesystem/StaticScanner, ModelRegistry, and Gemini/Ollama.",
  "Slide 5: Explain Google Gemini's role via @google/genai structured JSON schemas (toGenAiSchema) and flip between Provider Call and JSON Schema across Claude, NIM, Ollama, and Offline Mock.",
  "Slide 6: Toggle Offline vs Scoped Cloud, then click the 4 live guard probes to demonstrate .env blocking, server-side key isolation, and ±25-line bounded context.",
  "Slide 7: Check off the 4 live demo steps while switching to the running Veriq workbench, or demo the interactive Fix Sandbox directly on the slide.",
  "Slide 8: Click through our 4 core engineering trade-offs — parallel 4-pass analysis + SHA-256 cache, ±25-line patch window, zero-dep VSIX zip parsing, and one shared TypeScript core.",
  "Slide 9: Clearly separate what ships today in Beta from what is planned next — no inflated claims.",
  "Slide 10: Thank the judges, present full credits (Apil Bhandari, Bipan Shrestha, Biraj Bhusal, Baivav Dhital), share the GitHub repo QR placeholder, and open for Q&A.",
];
