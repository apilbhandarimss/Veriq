import {
  ARCH_NODES,
  AI_PROVIDERS,
  PRIVACY_MODES,
  DEMO_STEPS,
  SLIDES_META,
  SPEAKER_NOTES,
} from "./slides.js";

const TOTAL_SLIDES = 10;

const state = {
  index: 0,
  archNode: "engine",
  provider: "gemini",
  privacyMode: "offline",
  demoImage: "../assets/image_134424ce.png",
  demoCaption: "demo_repo/database.py · Secret Shield + multi-provider review",
  checkedSteps: new Set(),
  notesOpen: false,
  overviewOpen: false,
  shortcutsOpen: false,
};

const els = {
  viewport: document.getElementById("slides-viewport"),
  progressFill: document.getElementById("progress-fill"),
  slideCounter: document.getElementById("slide-counter"),
  slideKicker: document.getElementById("slide-kicker"),
  scrubber: document.getElementById("scrubber"),
  btnPrev: document.getElementById("btn-prev"),
  btnNext: document.getElementById("btn-next"),
  btnOverview: document.getElementById("btn-overview"),
  btnCloseOverview: document.getElementById("btn-close-overview"),
  overviewModal: document.getElementById("overview-modal"),
  overviewGrid: document.getElementById("overview-grid"),
  btnFullscreen: document.getElementById("btn-fullscreen"),
  fullscreenLabel: document.getElementById("fullscreen-label"),
  btnNotes: document.getElementById("btn-notes"),
  btnCloseNotes: document.getElementById("btn-close-notes"),
  notesDrawer: document.getElementById("notes-drawer"),
  notesSlideNum: document.getElementById("notes-slide-num"),
  notesBody: document.getElementById("notes-body"),
  btnShortcuts: document.getElementById("btn-shortcuts"),
  btnCloseShortcuts: document.getElementById("btn-close-shortcuts"),
  shortcutsModal: document.getElementById("shortcuts-modal"),
};

function pad2(n) {
  return String(n).padStart(2, "0");
}

function buildSlideTemplates() {
  return [
    // Slide 1: Title
    `
    <section class="slide" data-slide="0" aria-label="Slide 1: Title">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">Agents of Change: Buildathon</span>
          <span aria-hidden="true">·</span>
          <span>DevFest Nepal 2026</span>
          <span aria-hidden="true">·</span>
          <span>Top 5 Finalist</span>
        </div>

        <div class="hero-grid">
          <div>
            <h1 class="hero-wordmark">VERIQ<span>.</span></h1>
            <p class="hero-tagline">
              <strong>Compiler-first code editor and AI review workbench</strong> built to keep source, tools, and token budgets under developer control.
            </p>
            <div class="meta-line">
              <span>Built by <strong>Apil Bhandari</strong> &amp; <strong>Bipan Shrestha</strong></span>
              <span aria-hidden="true">·</span>
              <span>Beta · Open Source</span>
            </div>
            <div class="hero-actions">
              <button type="button" class="cta-primary" data-action="start-deck">
                <span>Start Presentation</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
              <a href="../" class="cta-secondary">Project Showcase</a>
            </div>
          </div>

          <div class="hero-visual">
            <div class="hero-visual-bar">
              <span>Veriq Workbench · Monaco + Local Server</span>
              <span>127.0.0.1:3000</span>
            </div>
            <img
              src="../assets/image_134424ce.png"
              alt="Veriq IDE reviewing demo_repo/database.py with inline diagnostics"
              referrerpolicy="no-referrer"
              onerror="this.style.display='none';this.nextElementSibling.style.display='block'"
            />
            <div class="hero-visual-fallback">Workbench screenshot · ../assets/image_134424ce.png</div>
          </div>
        </div>
      </div>
    </section>
    `,

    // Slide 2: The Problem
    `
    <section class="slide" data-slide="1" aria-label="Slide 2: The Problem">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">02</span>
          <span aria-hidden="true">·</span>
          <span>The Problem</span>
        </div>
        <h2 class="slide-title">Modern coding workflows trade away developer control.</h2>
        <p class="slide-lead">
          Teams pay recurring subscriptions to send code into opaque cloud tools—often for defects a compiler or local scanner catches in milliseconds.
        </p>

        <div class="problem-flow">
          <div class="broken-node">
            <div class="card-kicker crit">Current Developer Pain</div>
            <div class="broken-row">
              <div>
                <strong>Default Telemetry &amp; Marketplace Walls</strong>
                <span>Editors phone home by default and lock extensions behind proprietary ecosystems.</span>
              </div>
              <span class="state-tag crit">Loss of privacy</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Token Burn on Deterministic Defects</strong>
                <span>Cloud LLMs billed to spot bare excepts, leaked keys, or missing free() calls.</span>
              </div>
              <span class="state-tag crit">Wasted spend</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Fragmented Tooling Loop</strong>
                <span>Constant context-switching across editor, terminal, static linter, and browser chat.</span>
              </div>
              <span class="state-tag crit">Broken flow</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Unscoped File Rewrites</strong>
                <span>Chatbots regenerate entire files, risking silent regressions and lost context.</span>
              </div>
              <span class="state-tag crit">Low trust</span>
            </div>
          </div>

          <div class="flow-arrow-col" aria-hidden="true">&rarr;</div>

          <div class="broken-node">
            <div class="card-kicker ok">What Engineering Teams Actually Need</div>
            <div class="broken-row">
              <div>
                <strong>Zero-Telemetry Local Workbench</strong>
                <span>Direct-on-disk editing with Open VSX extensions and local settings.</span>
              </div>
              <span class="state-tag ok">Local-first</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Deterministic Checks at $0 Tokens</strong>
                <span>Run compilers, Secret Shield, and language rules before invoking any API.</span>
              </div>
              <span class="state-tag ok">$0 baseline</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Unified Build + Review + Fix</strong>
                <span>Compiler diagnostics, static findings, and AI review inside one Problems panel.</span>
              </div>
              <span class="state-tag ok">Single loop</span>
            </div>
            <div class="broken-row">
              <div>
                <strong>Surgical Line-Bounded Patches</strong>
                <span>Constrained line-range replacements reviewed directly inside Monaco Editor.</span>
              </div>
              <span class="state-tag ok">Controllable</span>
            </div>
          </div>
        </div>
      </div>
    </section>
    `,

    // Slide 3: The Solution
    `
    <section class="slide" data-slide="2" aria-label="Slide 3: The Solution">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">03</span>
          <span aria-hidden="true">·</span>
          <span>The Solution</span>
        </div>
        <h2 class="slide-title">Compiler first. Deterministic rules second. AI where reasoning matters.</h2>
        <p class="slide-lead">
          <strong>Veriq</strong> is an open-source desktop &amp; browser code editor and review workbench for developers writing C/C++, Python, and JS/TS who want structured AI reviews without giving up disk ownership or model choice.
        </p>

        <div class="tier-stack">
          <article class="tier-card">
            <div>
              <div class="card-kicker ok">Layer 1 · Toolchain Execution</div>
              <h3>Compilers &amp; Build Targets</h3>
              <p>Auto-discovers <code>CMakeLists.txt</code>, C/C++, Python, and Node targets or reads <code>veriq.targets.json</code>. Parses <code>file:line:col</code> errors straight into Monaco.</p>
            </div>
            <div class="tier-cost">
              <span>g++ · cmake · python3 · node</span>
              <strong>$0 tokens</strong>
            </div>
          </article>

          <article class="tier-card">
            <div>
              <div class="card-kicker ok">Layer 2 · Static &amp; Cached Rules</div>
              <h3>Deterministic Evaluators</h3>
              <p>Secret Shield, C/C++ Memory &amp; Safety, Python Essentials, JS/TS Strict Guard, custom regex rules, and <code>instructions.md</code> directives run locally with SHA-256 caching.</p>
            </div>
            <div class="tier-cost">
              <span>Offline Rule Evaluator</span>
              <strong>$0 tokens</strong>
            </div>
          </article>

          <article class="tier-card highlight">
            <div>
              <div class="card-kicker accent">Layer 3 · Contextual Reasoning</div>
              <h3>BYO AI Review &amp; ±25-Line Fix</h3>
              <p>Invoke <strong>Google Gemini</strong>, Claude, NVIDIA NIM, or local Ollama for multi-pass analysis, architectural triage, and line-bounded patches saved directly to disk.</p>
            </div>
            <div class="tier-cost">
              <span>Gemini · Claude · Ollama</span>
              <strong>BYO model</strong>
            </div>
          </article>
        </div>
      </div>
    </section>
    `,

    // Slide 4: Architecture (Interactive)
    `
    <section class="slide" data-slide="3" aria-label="Slide 4: Architecture">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">04</span>
          <span aria-hidden="true">·</span>
          <span>Architecture</span>
          <span aria-hidden="true">·</span>
          <span>Click any module to inspect data flow</span>
        </div>
        <h2 class="slide-title">Modular local server powering Web, Electron, and multi-provider AI.</h2>

        <div class="arch-layout">
          <div class="arch-canvas" role="group" aria-label="Interactive Veriq architecture diagram">
            <div class="arch-row single">
              <button type="button" class="arch-node" data-arch="ui">
                <span class="arch-node-title">1. Workbench UI (Monaco Editor + Tailwind)</span>
                <span class="arch-node-sub">Browser SPA (src/web/dashboard.ts) · Electron Desktop (electron/main.cjs) · Code-OSS Extension</span>
              </button>
            </div>

            <div class="arch-connector" aria-hidden="true">
              <span>&darr; Local HTTP JSON (/api/*) &amp; /monaco/vs static assets</span>
            </div>

            <div class="arch-row single">
              <button type="button" class="arch-node" data-arch="server">
                <span class="arch-node-title">2. Express API Server (src/server.ts)</span>
                <span class="arch-node-sub">Port 3000 (or dynamic localhost port in Electron) · Path guards · Env &amp; Session coordinator</span>
              </button>
            </div>

            <div class="arch-connector" aria-hidden="true">
              <span>&swarr; Disk &amp; Toolchain</span>
              <span>&searr; Review Pipeline</span>
            </div>

            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="fsbuild">
                <span class="arch-node-title">3. Local FS &amp; Build Engine</span>
                <span class="arch-node-sub">CodebaseIndexer · buildEngine.ts · gitEngine.ts</span>
              </button>
              <button type="button" class="arch-node" data-arch="engine">
                <span class="arch-node-title">4. ReviewEngine &amp; StaticScanner</span>
                <span class="arch-node-sub">Static rules · SHA-256 Cache · 4-pass pipeline</span>
              </button>
            </div>

            <div class="arch-connector" aria-hidden="true">
              <span>&darr; Structured JSON Schemas (FINDINGS · TRIAGE · FIX)</span>
            </div>

            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="providers">
                <span class="arch-node-title">5. ModelRegistry &amp; Providers</span>
                <span class="arch-node-sub">ModelProvider base · getProviderFromProfile()</span>
              </button>
              <button type="button" class="arch-node" data-arch="runtimes">
                <span class="arch-node-title">6. Cloud APIs &amp; Local Runtimes</span>
                <span class="arch-node-sub">Gemini · Claude · NIM/OpenAI · Ollama · Mock</span>
              </button>
            </div>
          </div>

          <aside class="arch-inspector" id="arch-inspector" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 5: AI Integration (Interactive Provider Switcher)
    `
    <section class="slide" data-slide="4" aria-label="Slide 5: AI Integration">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">05</span>
          <span aria-hidden="true">·</span>
          <span>AI Integration</span>
        </div>
        <h2 class="slide-title">Gemini at the core, abstracted cleanly across cloud and local models.</h2>

        <div class="segmented" role="tablist" aria-label="Select AI provider integration">
          <button type="button" class="seg-btn" data-provider="gemini" role="tab">Google Gemini</button>
          <button type="button" class="seg-btn" data-provider="claude" role="tab">Anthropic Claude</button>
          <button type="button" class="seg-btn" data-provider="openai" role="tab">OpenAI-Compat / NIM</button>
          <button type="button" class="seg-btn" data-provider="ollama" role="tab">Local Ollama</button>
          <button type="button" class="seg-btn" data-provider="mock" role="tab">Offline Evaluator</button>
        </div>

        <div class="split-panel" id="provider-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 6: Developer Control & Privacy
    `
    <section class="slide" data-slide="5" aria-label="Slide 6: Developer Control and Privacy">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">06</span>
          <span aria-hidden="true">·</span>
          <span>Developer Control &amp; Privacy</span>
        </div>
        <h2 class="slide-title">Explicit data boundaries—nothing leaves disk until you ask for it.</h2>

        <div class="segmented" role="tablist" aria-label="Inspect data boundary mode">
          <button type="button" class="seg-btn" data-privacy="offline" role="tab">Offline / Local Mode ($0)</button>
          <button type="button" class="seg-btn" data-privacy="cloud" role="tab">Scoped Cloud Mode (Gemini / API)</button>
        </div>

        <div id="privacy-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 7: Live Demonstration
    `
    <section class="slide" data-slide="6" aria-label="Slide 7: Live Demonstration">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">07</span>
          <span aria-hidden="true">·</span>
          <span>Live Demonstration</span>
          <span aria-hidden="true">·</span>
          <span>Interactive walkthrough checklist</span>
        </div>
        <h2 class="slide-title">Live Workbench Demo: Inspect, Fix, Build, Switch.</h2>

        <div class="demo-layout">
          <div class="checklist" id="demo-checklist"></div>

          <div class="demo-frame">
            <div class="demo-frame-bar">
              <span id="demo-cap">demo_repo/database.py · Secret Shield + multi-provider review</span>
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="hud-link" data-demo-img="../assets/image_134424ce.png" data-demo-cap="demo_repo/database.py · Secret Shield + multi-provider review">Python</button>
                <button type="button" class="hud-link" data-demo-img="../assets/image_7e52706d.png" data-demo-cap="theseusship-(ship-0.1) · C++20 + Lua review in Monaco">C++20</button>
                <button type="button" class="hud-link" data-demo-img="../assets/image_1f3febeb.png" data-demo-cap="Settings · Toolchain, Server-Side Secrets &amp; Open VSX">Settings</button>
              </div>
            </div>
            <img
              id="demo-img"
              src="../assets/image_134424ce.png"
              alt="Veriq live workbench preview"
              referrerpolicy="no-referrer"
              onerror="this.style.display='none';this.nextElementSibling.style.display='block'"
            />
            <div class="hero-visual-fallback">Preview asset · ../assets/image_134424ce.png</div>
          </div>
        </div>
      </div>
    </section>
    `,

    // Slide 8: Engineering Decisions
    `
    <section class="slide" data-slide="7" aria-label="Slide 8: Engineering Decisions">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">08</span>
          <span aria-hidden="true">·</span>
          <span>Engineering Decisions</span>
        </div>
        <h2 class="slide-title">Built for determinism, small patches, and zero runtime bloat.</h2>

        <div class="grid-2">
          <article class="surface-card">
            <span class="card-kicker accent">01 · Review Pipeline</span>
            <h3>Parallel Multi-Pass Analysis + Deduplication</h3>
            <p>
              <code>ReviewEngine</code> runs separate Quality, Memory Leak, and Security passes in parallel (<code>Promise.all</code>) per 12k-token chunk, then deduplicates by <code>file::line::category::title</code>.
            </p>
            <p>
              <strong>Trade-off:</strong> Multi-pass scanning uses more tokens on full-repo cloud runs—mitigated via SHA-256 hash caching, Current File scope, and Offline Mode.
            </p>
          </article>

          <article class="surface-card">
            <span class="card-kicker accent">02 · Code Remediation</span>
            <h3>Bounded ±25-Line Fix Context</h3>
            <p>
              <code>POST /api/review/fix</code> extracts only <code>[lineStart - 25, lineEnd + 25]</code> and requires structured JSON <code>{ startLine, endLine, replacementCode }</code>.
            </p>
            <p>
              <strong>Trade-off:</strong> Prevents full-file LLM rewrites and keeps patches verifiable, while scoping fixes to localized defects rather than cross-file refactors.
            </p>
          </article>

          <article class="surface-card">
            <span class="card-kicker accent">03 · Extensions</span>
            <h3>Zero-Dependency VSIX Theme Extractor</h3>
            <p>
              <code>extractVsixEntryText()</code> in <code>src/server.ts</code> locates the ZIP End-of-Central-Directory record, inflates theme JSON with Node's <code>zlib.inflateRawSync</code>, and strips JSONC comments.
            </p>
            <p>
              <strong>Trade-off:</strong> Loads real Open VSX themes into Monaco with zero external archive dependencies, focusing on themes, grammars, and rule packs.
            </p>
          </article>

          <article class="surface-card">
            <span class="card-kicker accent">04 · Multi-Target Runtime</span>
            <h3>One Core Across Web, Electron &amp; Native C++</h3>
            <p>
              A single TypeScript server powers the Browser SPA, Electron desktop (dynamic <code>127.0.0.1</code> port in <code>electron/main.cjs</code>), and <code>code-oss-extension</code>, paired with an experimental C++17 scanner in <code>native/veriq_native.cpp</code>.
            </p>
            <p>
              <strong>Trade-off:</strong> Rapid web/desktop iteration today, with a clean path toward native C++ performance.
            </p>
          </article>
        </div>
      </div>
    </section>
    `,

    // Slide 9: Future Possibilities
    `
    <section class="slide" data-slide="8" aria-label="Slide 9: Future Possibilities">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">09</span>
          <span aria-hidden="true">·</span>
          <span>Scope &amp; Roadmap</span>
        </div>
        <h2 class="slide-title">What runs today versus where Veriq goes next.</h2>

        <div class="grid-2">
          <article class="surface-card">
            <span class="card-kicker ok">Implemented Today (Beta)</span>
            <h3>Shipping End-to-End</h3>
            <div class="status-row">
              <strong>Monaco Direct-on-Disk IDE</strong>
              <span>Working</span>
            </div>
            <div class="status-row">
              <strong>StaticScanner + Offline Evaluator ($0)</strong>
              <span>Working</span>
            </div>
            <div class="status-row">
              <strong>Gemini, Claude, NIM &amp; Ollama Providers</strong>
              <span>Working</span>
            </div>
            <div class="status-row">
              <strong>±25-Line AI Fix &amp; Deterministic Apply</strong>
              <span>Working</span>
            </div>
            <div class="status-row">
              <strong>CMake / g++ / Python / Node Runner &amp; Git</strong>
              <span>Working</span>
            </div>
            <div class="status-row">
              <strong>Open VSX Themes &amp; instructions.md Rules</strong>
              <span>Working</span>
            </div>
          </article>

          <article class="surface-card">
            <span class="card-kicker warn">Planned &amp; Future Directions</span>
            <h3>Engineering Roadmap</h3>
            <div class="status-row">
              <strong>Tree-sitter / AST Dataflow Analysis</strong>
              <span>Planned</span>
            </div>
            <div class="status-row">
              <strong>Full C++ Native Engine Parity (veriq_native.cpp)</strong>
              <span>In exploration</span>
            </div>
            <div class="status-row">
              <strong>Code-OSS Fork Packaging &amp; Full LSP Host</strong>
              <span>In progress</span>
            </div>
            <div class="status-row">
              <strong>Cross-File Multi-Hunk Refactoring</strong>
              <span>Planned</span>
            </div>
            <div class="status-row">
              <strong>Windows Terminal Edge-Case Fixes</strong>
              <span>Active Beta fix</span>
            </div>
            <div class="status-row">
              <strong>Headless CI / GitHub Action PR Reviewer</strong>
              <span>Planned</span>
            </div>
          </article>
        </div>
      </div>
    </section>
    `,

    // Slide 10: Closing
    `
    <section class="slide" data-slide="9" aria-label="Slide 10: Closing">
      <div class="slide-inner">
        <div class="kicker-row">
          <span class="kicker-accent">10</span>
          <span aria-hidden="true">·</span>
          <span>Closing &amp; Discussion</span>
        </div>

        <div class="closing-grid">
          <div>
            <h2 class="hero-wordmark">VERIQ<span>.</span></h2>
            <p class="hero-tagline">
              <strong>Review intelligently. Spend tokens deliberately. Keep control of your code.</strong>
            </p>
            <div class="meta-line">
              <span><strong>Apil Bhandari</strong> &amp; <strong>Bipan Shrestha</strong></span>
              <span aria-hidden="true">·</span>
              <span>Agents of Change: Buildathon — DevFest Nepal 2026</span>
            </div>
            <p class="slide-lead" style="margin-top: 1.25rem;">
              Thank you for listening. We welcome questions on our architecture, Gemini workflow, and local-first design.
            </p>
            <div class="hero-actions">
              <a href="https://github.com/apilbhandarimss/Veriq" target="_blank" rel="noopener noreferrer" class="cta-primary">
                <span>View GitHub Repository</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
              <button type="button" class="cta-secondary" data-action="restart-deck">Restart Deck (Home)</button>
              <a href="../" class="cta-secondary">Project Website</a>
            </div>
          </div>

          <aside class="qr-card" aria-label="GitHub repository QR placeholder">
            <div class="qr-placeholder">
              <svg width="88" height="88" viewBox="0 0 88 88" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="26" height="26" rx="3" stroke="#f2efe9" stroke-width="3" />
                <rect x="11" y="11" width="12" height="12" fill="#a48fff" />
                <rect x="58" y="4" width="26" height="26" rx="3" stroke="#f2efe9" stroke-width="3" />
                <rect x="65" y="11" width="12" height="12" fill="#a48fff" />
                <rect x="4" y="58" width="26" height="26" rx="3" stroke="#f2efe9" stroke-width="3" />
                <rect x="11" y="65" width="12" height="12" fill="#a48fff" />
                <rect x="38" y="10" width="6" height="6" fill="#7b7872" />
                <rect x="48" y="20" width="6" height="6" fill="#7b7872" />
                <rect x="38" y="38" width="12" height="12" rx="2" fill="#f2efe9" />
                <rect x="58" y="42" width="8" height="8" fill="#7b7872" />
                <rect x="74" y="58" width="8" height="8" fill="#a48fff" />
                <rect x="42" y="66" width="10" height="10" fill="#7b7872" />
                <rect x="60" y="72" width="12" height="10" fill="#f2efe9" />
              </svg>
              <span>QR Code Placeholder</span>
            </div>
            <div class="repo-url">github.com/apilbhandarimss/Veriq</div>
            <button type="button" class="hud-btn" id="btn-copy-repo">Copy Repository URL</button>
          </aside>
        </div>
      </div>
    </section>
    `,
  ];
}

function renderArchInspector() {
  const el = document.getElementById("arch-inspector");
  if (!el) return;
  const node = ARCH_NODES[state.archNode] || ARCH_NODES.engine;
  el.innerHTML = `
    <div>
      <div class="card-kicker accent">${node.files}</div>
      <h3 style="font-family: var(--font-display); font-size: 1.25rem; margin: 0.35rem 0 0.5rem;">${node.title}</h3>
      <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 0.65rem;">${node.summary}</p>
      <p style="font-size: 0.84rem; color: var(--text-primary);"><strong>Data flow:</strong> ${node.flows}</p>
    </div>
    <pre class="code-block">${node.snippet}</pre>
  `;

  document.querySelectorAll("[data-arch]").forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.arch === state.archNode);
  });
}

function renderProviderPanel() {
  const el = document.getElementById("provider-panel");
  if (!el) return;
  const p = AI_PROVIDERS[state.provider] || AI_PROVIDERS.gemini;
  el.innerHTML = `
    <article class="surface-card">
      <div class="card-kicker accent">${p.badge} · ${p.env}</div>
      <h3>${p.label}</h3>
      <p>${p.role}</p>
      <ul class="clean-list">
        ${p.details.map((d) => `<li><span>${d}</span></li>`).join("")}
      </ul>
    </article>
    <article class="surface-card" style="justify-content: space-between;">
      <div>
        <div class="card-kicker">Provider Contract (src/providers/)</div>
        <h3>Structured JSON Integration</h3>
      </div>
      <pre class="code-block">${p.code}</pre>
    </article>
  `;

  document.querySelectorAll("[data-provider]").forEach((btn) => {
    const active = btn.dataset.provider === state.provider;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function renderPrivacyPanel() {
  const el = document.getElementById("privacy-panel");
  if (!el) return;
  const m = PRIVACY_MODES[state.privacyMode] || PRIVACY_MODES.offline;
  el.innerHTML = `
    <div class="grid-2">
      <article class="surface-card">
        <div class="card-kicker ok">Stays Local on Your Machine</div>
        <h3>${m.title}</h3>
        <p>${m.summary}</p>
        <ul class="clean-list">
          ${m.staysLocal.map((item) => `<li><span>${item}</span></li>`).join("")}
        </ul>
      </article>
      <article class="surface-card" style="justify-content: space-between;">
        <div>
          <div class="card-kicker warn">External Network Boundary</div>
          <h3>What Leaves Localhost</h3>
          <ul class="clean-list">
            ${m.leavesMachine.map((item) => `<li><span>${item}</span></li>`).join("")}
          </ul>
        </div>
        <pre class="code-block">${m.guardCode}</pre>
      </article>
    </div>
  `;

  document.querySelectorAll("[data-privacy]").forEach((btn) => {
    const active = btn.dataset.privacy === state.privacyMode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function renderDemoChecklist() {
  const list = document.getElementById("demo-checklist");
  if (!list) return;
  list.innerHTML = DEMO_STEPS.map((step) => {
    const done = state.checkedSteps.has(step.id);
    return `
      <button type="button" class="check-item ${done ? "is-done" : ""}" data-demo-step="${step.id}">
        <span class="check-box" aria-hidden="true">${done ? "✓" : ""}</span>
        <span>
          <strong style="display:block;font-size:0.93rem;color:var(--text-primary);margin-bottom:0.15rem;">${step.title}</strong>
          <span style="display:block;font-size:0.83rem;color:var(--text-secondary);">${step.detail}</span>
        </span>
      </button>
    `;
  }).join("");
}

function renderScrubber() {
  els.scrubber.innerHTML = SLIDES_META.map(
    (s, idx) =>
      `<button type="button" class="scrub-step ${idx === state.index ? "is-active" : ""}" role="tab" aria-selected="${idx === state.index}" aria-label="Go to slide ${idx + 1}: ${s.kicker}" data-goto="${idx}"></button>`
  ).join("");
}

function renderOverview() {
  els.overviewGrid.innerHTML = SLIDES_META.map(
    (s, idx) => `
    <button type="button" class="overview-card ${idx === state.index ? "is-current" : ""}" data-overview-goto="${idx}">
      <span class="overview-num">${pad2(idx + 1)} · ${s.kicker}</span>
      <span class="overview-title">${s.title}</span>
      <span class="overview-sub">${s.sub}</span>
    </button>
  `
  ).join("");
}

function syncDeckUi() {
  const slides = els.viewport.querySelectorAll(".slide");
  slides.forEach((slide, idx) => {
    const active = idx === state.index;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });

  const meta = SLIDES_META[state.index];
  els.slideCounter.textContent = `${pad2(state.index + 1)} / ${pad2(TOTAL_SLIDES)}`;
  els.slideKicker.textContent = `${meta.kicker} · ${meta.sub}`;
  els.progressFill.style.transform = `scaleX(${(state.index + 1) / TOTAL_SLIDES})`;

  els.btnPrev.disabled = state.index === 0;
  els.btnNext.disabled = state.index === TOTAL_SLIDES - 1;

  els.notesSlideNum.textContent = `${pad2(state.index + 1)} / ${pad2(TOTAL_SLIDES)}`;
  els.notesBody.textContent = SPEAKER_NOTES[state.index] || "";

  document.querySelectorAll(".scrub-step").forEach((btn, idx) => {
    const active = idx === state.index;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  const targetHash = `#slide-${state.index + 1}`;
  if (window.location.hash !== targetHash) {
    history.replaceState(null, "", targetHash);
  }
}

function goToSlide(nextIndex) {
  const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex));
  if (clamped === state.index) return;
  state.index = clamped;
  syncDeckUi();
}

function toggleOverview(force) {
  const next = typeof force === "boolean" ? force : !state.overviewOpen;
  state.overviewOpen = next;
  if (next) {
    state.shortcutsOpen = false;
    els.shortcutsModal.hidden = true;
    renderOverview();
  }
  els.overviewModal.hidden = !next;
}

function toggleShortcuts(force) {
  const next = typeof force === "boolean" ? force : !state.shortcutsOpen;
  state.shortcutsOpen = next;
  if (next) {
    state.overviewOpen = false;
    els.overviewModal.hidden = true;
  }
  els.shortcutsModal.hidden = !next;
}

function toggleNotes(force) {
  const next = typeof force === "boolean" ? force : !state.notesOpen;
  state.notesOpen = next;
  els.notesDrawer.classList.toggle("is-open", next);
  els.notesDrawer.setAttribute("aria-hidden", String(!next));
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    // Fullscreen may be restricted inside embedded iframes
  }
}

function syncFullscreenLabel() {
  els.fullscreenLabel.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
}

function parseInitialHash() {
  const match = window.location.hash.match(/^#slide-(\d+)$/);
  if (match) {
    const n = Number(match[1]) - 1;
    if (n >= 0 && n < TOTAL_SLIDES) {
      state.index = n;
    }
  }
}

function init() {
  parseInitialHash();
  els.viewport.innerHTML = buildSlideTemplates().join("");
  renderScrubber();
  renderArchInspector();
  renderProviderPanel();
  renderPrivacyPanel();
  renderDemoChecklist();
  syncDeckUi();

  // Delegated click handlers inside slides
  els.viewport.addEventListener("click", async (e) => {
    const archBtn = e.target.closest("[data-arch]");
    if (archBtn) {
      state.archNode = archBtn.dataset.arch;
      renderArchInspector();
      return;
    }

    const provBtn = e.target.closest("[data-provider]");
    if (provBtn) {
      state.provider = provBtn.dataset.provider;
      renderProviderPanel();
      return;
    }

    const privBtn = e.target.closest("[data-privacy]");
    if (privBtn) {
      state.privacyMode = privBtn.dataset.privacy;
      renderPrivacyPanel();
      return;
    }

    const stepBtn = e.target.closest("[data-demo-step]");
    if (stepBtn) {
      const id = stepBtn.dataset.demoStep;
      if (state.checkedSteps.has(id)) state.checkedSteps.delete(id);
      else state.checkedSteps.add(id);
      renderDemoChecklist();
      return;
    }

    const imgBtn = e.target.closest("[data-demo-img]");
    if (imgBtn) {
      const img = document.getElementById("demo-img");
      const cap = document.getElementById("demo-cap");
      if (img && cap) {
        img.style.display = "";
        img.nextElementSibling.style.display = "none";
        img.src = imgBtn.dataset.demoImg;
        cap.textContent = imgBtn.dataset.demoCap;
      }
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      const act = actionBtn.dataset.action;
      if (act === "start-deck") goToSlide(1);
      if (act === "restart-deck") goToSlide(0);
      return;
    }

    if (e.target.closest("#btn-copy-repo")) {
      const btn = document.getElementById("btn-copy-repo");
      try {
        await navigator.clipboard.writeText("https://github.com/apilbhandarimss/Veriq");
        if (btn) {
          btn.textContent = "Copied URL";
          setTimeout(() => {
            btn.textContent = "Copy Repository URL";
          }, 1600);
        }
      } catch {
        if (btn) btn.textContent = "github.com/apilbhandarimss/Veriq";
      }
    }
  });

  // Scrubber & HUD
  els.scrubber.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-goto]");
    if (btn) goToSlide(Number(btn.dataset.goto));
  });

  els.btnPrev.addEventListener("click", () => goToSlide(state.index - 1));
  els.btnNext.addEventListener("click", () => goToSlide(state.index + 1));
  els.btnOverview.addEventListener("click", () => toggleOverview());
  els.btnCloseOverview.addEventListener("click", () => toggleOverview(false));
  els.btnFullscreen.addEventListener("click", () => toggleFullscreen());
  els.btnNotes.addEventListener("click", () => toggleNotes());
  els.btnCloseNotes.addEventListener("click", () => toggleNotes(false));
  els.btnShortcuts.addEventListener("click", () => toggleShortcuts());
  els.btnCloseShortcuts.addEventListener("click", () => toggleShortcuts(false));

  els.overviewGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-overview-goto]");
    if (card) {
      goToSlide(Number(card.dataset.overviewGoto));
      toggleOverview(false);
    }
  });

  els.overviewModal.addEventListener("click", (e) => {
    if (e.target === els.overviewModal) toggleOverview(false);
  });
  els.shortcutsModal.addEventListener("click", (e) => {
    if (e.target === els.shortcutsModal) toggleShortcuts(false);
  });

  document.addEventListener("fullscreenchange", syncFullscreenLabel);

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "Escape") {
      if (state.overviewOpen) {
        toggleOverview(false);
        return;
      }
      if (state.shortcutsOpen) {
        toggleShortcuts(false);
        return;
      }
      if (state.notesOpen) {
        toggleNotes(false);
        return;
      }
    }

    if (e.key === "g" || e.key === "G" || e.key === "o" || e.key === "O") {
      e.preventDefault();
      toggleOverview();
      return;
    }

    if (e.key === "?") {
      e.preventDefault();
      toggleShortcuts();
      return;
    }

    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    if (e.key === "n" || e.key === "N") {
      e.preventDefault();
      toggleNotes();
      return;
    }

    if (state.overviewOpen || state.shortcutsOpen) return;

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      goToSlide(state.index + 1);
      return;
    }

    if (e.key === " ") {
      const tag = document.activeElement?.tagName;
      if (tag === "BUTTON" || tag === "A") return;
      e.preventDefault();
      goToSlide(state.index + 1);
      return;
    }

    if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goToSlide(state.index - 1);
      return;
    }

    if (e.key === "Home") {
      e.preventDefault();
      goToSlide(0);
      return;
    }

    if (e.key === "End") {
      e.preventDefault();
      goToSlide(TOTAL_SLIDES - 1);
      return;
    }

    if (/^[0-9]$/.test(e.key)) {
      const target = e.key === "0" ? 9 : Number(e.key) - 1;
      e.preventDefault();
      goToSlide(target);
    }
  });

  // Touch / Swipe Navigation
  let touchStartX = 0;
  let touchStartY = 0;
  els.viewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.changedTouches.length > 0) {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }
    },
    { passive: true }
  );

  els.viewport.addEventListener(
    "touchend",
    (e) => {
      if (state.overviewOpen || state.shortcutsOpen || e.changedTouches.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToSlide(state.index + 1);
        else goToSlide(state.index - 1);
      }
    },
    { passive: true }
  );

  window.addEventListener("hashchange", () => {
    parseInitialHash();
    syncDeckUi();
  });
}

init();
