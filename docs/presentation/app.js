import {
  PROBLEM_ITEMS,
  SOLUTION_LAYERS,
  ARCH_NODES,
  AI_PROVIDERS,
  PRIVACY_MODES,
  PRIVACY_PROBES,
  DEMO_STEPS,
  ENGINEERING_DECISIONS,
  ROADMAP_ITEMS,
  CREDITS,
  SLIDES_META,
  SPEAKER_NOTES,
} from "./slides.js";

const TOTAL_SLIDES = 10;

const state = {
  index: 0,
  prevIndex: 0,
  problemId: "tokens",
  solutionLayer: "compiler",
  simulatingPipeline: false,
  archNode: "engine",
  tracedArchNode: null,
  provider: "gemini",
  providerView: "config",
  privacyMode: "offline",
  privacyProbe: "disk",
  demoTab: "preview",
  demoFixState: "bug",
  checkedSteps: new Set(),
  decisionId: "multipass",
  roadmapFilter: "all",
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
    // Slide 1: Title (NO builder names here — credits at the end)
    `
    <section class="slide" data-slide="0" aria-label="Slide 1: Title">
      <canvas class="hero-canvas" id="hero-canvas" aria-hidden="true"></canvas>
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">Agents of Change: Buildathon</span>
          <span aria-hidden="true">·</span>
          <span>DevFest Nepal 2026</span>
          <span aria-hidden="true">·</span>
          <span>Top 5 Finalist</span>
        </div>

        <div class="hero-grid">
          <div>
            <h1 class="hero-wordmark anim-stagger" style="--stagger:1">VERIQ<span>.</span></h1>
            <p class="hero-tagline anim-stagger" style="--stagger:2">
              <strong>Compiler-first code editor and AI review workbench</strong> built to keep source, tools, and token budgets under developer control.
            </p>
            <div class="meta-line anim-stagger" style="--stagger:3">
              <span>Zero-telemetry local IDE</span>
              <span aria-hidden="true">·</span>
              <span>$0 static evaluators</span>
              <span aria-hidden="true">·</span>
              <span>Open Source (Beta)</span>
            </div>
            <div class="hero-actions anim-stagger" style="--stagger:4">
              <button type="button" class="cta-primary" data-action="start-deck">
                <span>Start Presentation</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
              <button type="button" class="cta-secondary" data-action="jump-arch">Explore Architecture</button>
              <a href="../" class="cta-secondary">Project Showcase</a>
            </div>
          </div>

          <div class="hero-visual anim-stagger" style="--stagger:3">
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

    // Slide 2: The Problem (Interactive Comparison)
    `
    <section class="slide" data-slide="1" aria-label="Slide 2: The Problem">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">02</span>
          <span aria-hidden="true">·</span>
          <span>The Problem</span>
          <span aria-hidden="true">·</span>
          <span>Select a friction point to compare</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Modern coding workflows trade away developer control.</h2>

        <div class="problem-interactive anim-stagger" style="--stagger:2">
          <div class="problem-list" id="problem-list"></div>
          <aside class="surface-card" id="problem-inspector" aria-live="polite" style="justify-content: space-between;"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 3: The Solution (Interactive 3-Layer Pipeline Simulator)
    `
    <section class="slide" data-slide="2" aria-label="Slide 3: The Solution">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">03</span>
          <span aria-hidden="true">·</span>
          <span>The Solution</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Compiler first. Deterministic rules second. AI where reasoning matters.</h2>
        <p class="slide-lead anim-stagger" style="--stagger:2">
          <strong>Veriq</strong> combines real local toolchains, $0 static evaluators, and multi-provider AI inside a direct-on-disk Monaco workbench.
        </p>

        <div class="tier-stack anim-stagger" style="--stagger:3" id="tier-stack"></div>

        <div class="pipeline-console anim-stagger" style="--stagger:4">
          <div style="min-width: 0;">
            <div class="card-kicker accent" id="pipeline-title"></div>
            <div style="font-size: 0.86rem; color: var(--text-secondary); margin-top: 0.2rem;" id="pipeline-output"></div>
          </div>
          <button type="button" class="hud-btn accent" id="btn-sim-pipeline">Simulate 3-Layer Pass</button>
        </div>
      </div>
    </section>
    `,

    // Slide 4: Architecture (Interactive + Animated Request Trace)
    `
    <section class="slide" data-slide="3" aria-label="Slide 4: Architecture">
      <div class="slide-inner">
        <div class="controls-row anim-stagger" style="--stagger:0">
          <div class="kicker-row">
            <span class="kicker-accent">04</span>
            <span aria-hidden="true">·</span>
            <span>Architecture</span>
            <span aria-hidden="true">·</span>
            <span>Click any module or trace a live request</span>
          </div>
          <button type="button" class="hud-btn accent" id="btn-trace-arch">Animate Request Trace</button>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Modular local server powering Web, Electron, and multi-provider AI.</h2>

        <div class="arch-layout anim-stagger" style="--stagger:2">
          <div class="arch-canvas" role="group" aria-label="Interactive Veriq architecture diagram">
            <div class="arch-row single">
              <button type="button" class="arch-node" data-arch="ui">
                <span class="arch-node-title">1. Workbench UI (Monaco Editor + Tailwind)</span>
                <span class="arch-node-sub">Browser SPA (src/web/dashboard.ts) · Electron Desktop (electron/main.cjs) · Code-OSS Extension</span>
              </button>
            </div>

            <div class="arch-connector" id="conn-1" aria-hidden="true">
              <span>&darr; Local HTTP JSON (/api/*) &amp; /monaco/vs static assets</span>
            </div>

            <div class="arch-row single">
              <button type="button" class="arch-node" data-arch="server">
                <span class="arch-node-title">2. Express API Server (src/server.ts)</span>
                <span class="arch-node-sub">Port 3000 (or dynamic localhost port in Electron) · Path guards · Env &amp; Session coordinator</span>
              </button>
            </div>

            <div class="arch-connector" id="conn-2" aria-hidden="true">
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

            <div class="arch-connector" id="conn-3" aria-hidden="true">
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

    // Slide 5: AI Integration (Interactive Provider + Schema Toggle)
    `
    <section class="slide" data-slide="4" aria-label="Slide 5: AI Integration">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">05</span>
          <span aria-hidden="true">·</span>
          <span>AI Integration</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Gemini at the core, abstracted cleanly across cloud and local models.</h2>

        <div class="controls-row anim-stagger" style="--stagger:2">
          <div class="segmented" role="tablist" aria-label="Select AI provider integration">
            <button type="button" class="seg-btn" data-provider="gemini" role="tab">Google Gemini</button>
            <button type="button" class="seg-btn" data-provider="claude" role="tab">Anthropic Claude</button>
            <button type="button" class="seg-btn" data-provider="openai" role="tab">OpenAI-Compat / NIM</button>
            <button type="button" class="seg-btn" data-provider="ollama" role="tab">Local Ollama</button>
            <button type="button" class="seg-btn" data-provider="mock" role="tab">Offline Evaluator</button>
          </div>
          <div class="segmented" role="tablist" aria-label="Toggle code view">
            <button type="button" class="seg-btn" data-prov-view="config" role="tab">Provider Call</button>
            <button type="button" class="seg-btn" data-prov-view="schema" role="tab">JSON Output</button>
          </div>
        </div>

        <div class="split-panel anim-stagger" style="--stagger:3" id="provider-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 6: Developer Control & Privacy (Interactive Mode + Guard Probe)
    `
    <section class="slide" data-slide="5" aria-label="Slide 6: Developer Control and Privacy">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">06</span>
          <span aria-hidden="true">·</span>
          <span>Developer Control &amp; Privacy</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Explicit data boundaries—nothing leaves disk until you ask for it.</h2>

        <div class="controls-row anim-stagger" style="--stagger:2">
          <div class="segmented" role="tablist" aria-label="Inspect data boundary mode">
            <button type="button" class="seg-btn" data-privacy="offline" role="tab">Offline / Local Mode ($0)</button>
            <button type="button" class="seg-btn" data-privacy="cloud" role="tab">Scoped Cloud Mode (Gemini / API)</button>
          </div>
          <div class="segmented" role="tablist" aria-label="Test server security guards">
            <button type="button" class="seg-btn" data-probe="disk">Test: Read File</button>
            <button type="button" class="seg-btn" data-probe="env">Test: Read .env</button>
            <button type="button" class="seg-btn" data-probe="key">Test: API Key Scope</button>
            <button type="button" class="seg-btn" data-probe="fix">Test: AI Fix Context</button>
          </div>
        </div>

        <div class="guard-strip anim-stagger" style="--stagger:3" id="guard-strip" aria-live="polite"></div>
        <div class="anim-stagger" style="--stagger:4" id="privacy-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 7: Live Demonstration (Checklist + Preview + Live Fix Sandbox)
    `
    <section class="slide" data-slide="6" aria-label="Slide 7: Live Demonstration">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">07</span>
          <span aria-hidden="true">·</span>
          <span>Live Demonstration</span>
          <span aria-hidden="true">·</span>
          <span>Interactive walkthrough &amp; patch sandbox</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Live Workbench Demo: Inspect, Fix, Build, Switch.</h2>

        <div class="demo-layout anim-stagger" style="--stagger:2">
          <div class="checklist" id="demo-checklist"></div>

          <div class="demo-frame">
            <div class="demo-frame-bar">
              <div style="display:flex;gap:0.35rem;">
                <button type="button" class="hud-link" data-demo-tab="preview">Screenshots</button>
                <button type="button" class="hud-link" data-demo-tab="sandbox">Interactive Fix Sandbox</button>
              </div>
              <div id="demo-shot-controls" style="display:flex;gap:0.35rem;">
                <button type="button" class="hud-link" data-demo-img="../assets/image_134424ce.png" data-demo-cap="demo_repo/database.py · Secret Shield + multi-provider review">Python</button>
                <button type="button" class="hud-link" data-demo-img="../assets/image_7e52706d.png" data-demo-cap="theseusship-(ship-0.1) · C++20 + Lua review in Monaco">C++20</button>
                <button type="button" class="hud-link" data-demo-img="../assets/image_1f3febeb.png" data-demo-cap="Settings · Toolchain, Server-Side Secrets &amp; Open VSX">Settings</button>
              </div>
            </div>
            <div id="demo-stage-body" style="flex:1;display:flex;flex-direction:column;"></div>
          </div>
        </div>
      </div>
    </section>
    `,

    // Slide 8: Engineering Decisions (Interactive Trade-off Explorer)
    `
    <section class="slide" data-slide="7" aria-label="Slide 8: Engineering Decisions">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">08</span>
          <span aria-hidden="true">·</span>
          <span>Engineering Decisions</span>
          <span aria-hidden="true">·</span>
          <span>Click any decision to inspect trade-offs</span>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">Built for determinism, small patches, and zero runtime bloat.</h2>

        <div class="problem-interactive anim-stagger" style="--stagger:2">
          <div class="grid-2" id="decisions-grid"></div>
          <aside class="surface-card" id="decision-inspector" aria-live="polite" style="justify-content: space-between;"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 9: Future Possibilities (Interactive Filter)
    `
    <section class="slide" data-slide="8" aria-label="Slide 9: Future Possibilities">
      <div class="slide-inner">
        <div class="controls-row anim-stagger" style="--stagger:0">
          <div class="kicker-row">
            <span class="kicker-accent">09</span>
            <span aria-hidden="true">·</span>
            <span>Scope &amp; Roadmap</span>
          </div>
          <div class="segmented" role="tablist" aria-label="Filter roadmap items">
            <button type="button" class="seg-btn" data-roadmap-filter="all" role="tab">All (12)</button>
            <button type="button" class="seg-btn" data-roadmap-filter="implemented" role="tab">Implemented Today (6)</button>
            <button type="button" class="seg-btn" data-roadmap-filter="planned" role="tab">Planned Roadmap (6)</button>
          </div>
        </div>
        <h2 class="slide-title anim-stagger" style="--stagger:1">What runs today versus where Veriq goes next.</h2>

        <div class="grid-2 anim-stagger" style="--stagger:2" id="roadmap-grid"></div>
      </div>
    </section>
    `,

    // Slide 10: Closing & Credits
    `
    <section class="slide" data-slide="9" aria-label="Slide 10: Closing and Credits">
      <div class="slide-inner">
        <div class="kicker-row anim-stagger" style="--stagger:0">
          <span class="kicker-accent">10</span>
          <span aria-hidden="true">·</span>
          <span>Closing &amp; Credits</span>
        </div>

        <div class="closing-grid">
          <div>
            <h2 class="hero-wordmark anim-stagger" style="--stagger:1">VERIQ<span>.</span></h2>
            <p class="hero-tagline anim-stagger" style="--stagger:2">
              <strong>Review intelligently. Spend tokens deliberately. Keep control of your code.</strong>
            </p>
            <div class="meta-line anim-stagger" style="--stagger:2">
              <span>Agents of Change: Buildathon — DevFest Nepal 2026</span>
            </div>

            <div class="credits-block anim-stagger" style="--stagger:3">
              <div class="card-kicker accent">Credits · Team Veriq</div>
              <div class="credits-grid">
                ${CREDITS.map((name) => `<div class="credit-name">${name}</div>`).join("")}
              </div>
            </div>

            <div class="hero-actions anim-stagger" style="--stagger:4">
              <a href="https://github.com/apilbhandarimss/Veriq" target="_blank" rel="noopener noreferrer" class="cta-primary">
                <span>View GitHub Repository</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
              <button type="button" class="cta-secondary" data-action="restart-deck">Restart Deck (Home)</button>
              <a href="../" class="cta-secondary">Project Website</a>
            </div>
          </div>

          <aside class="qr-card anim-stagger" style="--stagger:3" aria-label="GitHub repository QR placeholder">
            <div class="qr-placeholder">
              <svg width="84" height="84" viewBox="0 0 88 88" fill="none" aria-hidden="true">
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
            <div style="font-size: 0.8rem; color: var(--text-muted);">Questions &amp; Discussion welcome</div>
          </aside>
        </div>
      </div>
    </section>
    `,
  ];
}

function renderProblemSection() {
  const listEl = document.getElementById("problem-list");
  const inspEl = document.getElementById("problem-inspector");
  if (!listEl || !inspEl) return;

  listEl.innerHTML = Object.values(PROBLEM_ITEMS)
    .map(
      (item) => `
      <button type="button" class="problem-btn ${state.problemId === item.id ? "is-selected" : ""}" data-problem="${item.id}">
        <span>
          <strong>${item.title}</strong>
          <span>${item.conventional}</span>
        </span>
        <span class="state-tag crit">${item.tag}</span>
      </button>
    `
    )
    .join("");

  const active = PROBLEM_ITEMS[state.problemId] || PROBLEM_ITEMS.tokens;
  inspEl.innerHTML = `
    <div class="panel-animate">
      <div class="card-kicker ok">How Veriq Resolves It</div>
      <h3 style="margin: 0.35rem 0 0.5rem;">${active.title}</h3>
      <p style="margin-bottom: 0.75rem;">${active.veriqFix}</p>
    </div>
    <pre class="code-block panel-animate">${active.snippet}</pre>
  `;
}

function renderSolutionLayers() {
  const stackEl = document.getElementById("tier-stack");
  const titleEl = document.getElementById("pipeline-title");
  const outEl = document.getElementById("pipeline-output");
  if (!stackEl || !titleEl || !outEl) return;

  stackEl.innerHTML = Object.values(SOLUTION_LAYERS)
    .map(
      (layer) => `
      <button type="button" class="tier-card ${state.solutionLayer === layer.id ? "is-selected" : ""}" data-layer="${layer.id}">
        <div>
          <div class="card-kicker ${layer.id === "ai" ? "accent" : "ok"}">${layer.cost}</div>
          <h3>${layer.title}</h3>
          <p>${layer.detail}</p>
        </div>
        <div class="tier-cost">
          <span>Click to inspect trace</span>
          <strong>${layer.cost}</strong>
        </div>
      </button>
    `
    )
    .join("");

  const active = SOLUTION_LAYERS[state.solutionLayer] || SOLUTION_LAYERS.compiler;
  titleEl.textContent = `${active.title} · ${active.cost}`;
  outEl.textContent = active.sampleOut;
}

function runPipelineSimulation() {
  if (state.simulatingPipeline) return;
  state.simulatingPipeline = true;
  const btn = document.getElementById("btn-sim-pipeline");
  if (btn) btn.textContent = "Running Pass...";
  const order = ["compiler", "static", "ai"];
  order.forEach((id, idx) => {
    setTimeout(() => {
      state.solutionLayer = id;
      renderSolutionLayers();
      if (idx === order.length - 1) {
        state.simulatingPipeline = false;
        if (btn) btn.textContent = "Simulate 3-Layer Pass";
      }
    }, idx * 750);
  });
}

function renderArchInspector() {
  const el = document.getElementById("arch-inspector");
  if (!el) return;
  const node = ARCH_NODES[state.archNode] || ARCH_NODES.engine;
  el.innerHTML = `
    <div class="panel-animate">
      <div class="card-kicker accent">${node.files}</div>
      <h3 style="font-family: var(--font-display); font-size: 1.2rem; margin: 0.3rem 0 0.45rem;">${node.title}</h3>
      <p style="font-size: 0.86rem; color: var(--text-secondary); margin-bottom: 0.55rem;">${node.summary}</p>
      <p style="font-size: 0.82rem; color: var(--text-primary);"><strong>Data flow:</strong> ${node.flows}</p>
    </div>
    <pre class="code-block panel-animate">${node.snippet}</pre>
  `;

  document.querySelectorAll("[data-arch]").forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.arch === state.archNode);
    btn.classList.toggle("is-traced", btn.dataset.arch === state.tracedArchNode);
  });
}

let traceTimer = null;
function animateArchTrace() {
  if (traceTimer) return;
  const path = ["ui", "server", "fsbuild", "engine", "providers", "runtimes"];
  const connectors = ["conn-1", "conn-2", "conn-3"];
  let step = 0;

  const btn = document.getElementById("btn-trace-arch");
  if (btn) btn.textContent = "Tracing...";

  const tick = () => {
    if (step >= path.length) {
      state.tracedArchNode = null;
      connectors.forEach((c) => document.getElementById(c)?.classList.remove("is-flowing"));
      renderArchInspector();
      if (btn) btn.textContent = "Animate Request Trace";
      traceTimer = null;
      return;
    }
    state.archNode = path[step];
    state.tracedArchNode = path[step];
    connectors.forEach((c, idx) => {
      document.getElementById(c)?.classList.toggle("is-flowing", idx === Math.floor(step / 2));
    });
    renderArchInspector();
    step++;
    traceTimer = setTimeout(tick, 650);
  };
  tick();
}

function renderProviderPanel() {
  const el = document.getElementById("provider-panel");
  if (!el) return;
  const p = AI_PROVIDERS[state.provider] || AI_PROVIDERS.gemini;
  const codeHtml = state.providerView === "schema" ? p.schemaOutput : p.code;
  const codeTitle = state.providerView === "schema" ? "Structured JSON Response" : "Provider Contract (src/providers/)";

  el.innerHTML = `
    <article class="surface-card panel-animate">
      <div class="card-kicker accent">${p.badge} · ${p.env}</div>
      <h3>${p.label}</h3>
      <p>${p.role}</p>
      <ul class="clean-list">
        ${p.details.map((d) => `<li><span>${d}</span></li>`).join("")}
      </ul>
    </article>
    <article class="surface-card panel-animate" style="justify-content: space-between;">
      <div>
        <div class="card-kicker">${codeTitle}</div>
        <h3>${state.providerView === "schema" ? "Normalized Schema Output" : "Adapter Implementation"}</h3>
      </div>
      <pre class="code-block">${codeHtml}</pre>
    </article>
  `;

  document.querySelectorAll("[data-provider]").forEach((btn) => {
    const active = btn.dataset.provider === state.provider;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll("[data-prov-view]").forEach((btn) => {
    const active = btn.dataset.provView === state.providerView;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function renderPrivacyPanel() {
  const el = document.getElementById("privacy-panel");
  const strip = document.getElementById("guard-strip");
  if (!el || !strip) return;

  const probe = PRIVACY_PROBES[state.privacyProbe] || PRIVACY_PROBES.disk;
  strip.innerHTML = `
    <div style="font-size: 0.85rem;">
      <strong style="color: var(--text-primary);">${probe.label}:</strong>
      <span style="color: var(--text-secondary);"> ${probe.detail}</span>
    </div>
    <span class="state-tag ${probe.tone}">${probe.verdict}</span>
  `;

  const m = PRIVACY_MODES[state.privacyMode] || PRIVACY_MODES.offline;
  el.innerHTML = `
    <div class="grid-2 panel-animate">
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
  document.querySelectorAll("[data-probe]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.probe === state.privacyProbe);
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
          <strong style="display:block;font-size:0.9rem;color:var(--text-primary);margin-bottom:0.12rem;">${step.title}</strong>
          <span style="display:block;font-size:0.8rem;color:var(--text-secondary);">${step.detail}</span>
        </span>
      </button>
    `;
  }).join("");
}

function renderDemoStage() {
  const body = document.getElementById("demo-stage-body");
  const shotControls = document.getElementById("demo-shot-controls");
  if (!body) return;

  document.querySelectorAll("[data-demo-tab]").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.demoTab === state.demoTab);
  });

  if (shotControls) {
    shotControls.style.display = state.demoTab === "preview" ? "flex" : "none";
  }

  if (state.demoTab === "preview") {
    body.innerHTML = `
      <img
        id="demo-img"
        src="${state.demoImg || "../assets/image_134424ce.png"}"
        alt="Veriq live workbench preview"
        referrerpolicy="no-referrer"
        onerror="this.style.display='none';this.nextElementSibling.style.display='block'"
      />
      <div class="hero-visual-fallback">Preview asset · ../assets/image_134424ce.png</div>
    `;
    return;
  }

  const isFixed = state.demoFixState !== "bug";
  const lines = isFixed
    ? [
        [10, "ComponentHandle UIManager::create_text(TextDesc desc) {", ""],
        [11, "  if (desc.content.empty()) return ComponentHandle{0};", ""],
        [12, "  const uint32_t id = next_id_++;", "ok"],
        [13, "  texts_.emplace_back(id, std::move(desc));", "ok"],
        [14, "  return ComponentHandle{id};", "ok"],
        [15, "}", "ok"],
      ]
    : [
        [10, "ComponentHandle UIManager::create_text(TextDesc desc) {", ""],
        [11, "  if (desc.content.empty()) return ComponentHandle{0};", ""],
        [12, "  if (raw_data[0] == 0) { // undefined symbol", "bug"],
        [13, "    return ComponentHandle{0};", "bug"],
        [14, "  }", "bug"],
        [15, "  return ComponentHandle{next_id_}; // never inserted", "bug"],
      ];

  const statusNote =
    state.demoFixState === "offline"
      ? "PATCHED · Deterministic Apply Suggestion (0 tokens)"
      : state.demoFixState === "ai"
      ? "PATCHED · Gemini ±25-line slice replaced lines 12–15"
      : "CRITICAL · Uninitialized raw_data[0] + missing insert";

  body.innerHTML = `
    <div class="diff-sandbox panel-animate">
      <div>
        <div class="card-kicker ${isFixed ? "ok" : "crit"}" style="margin-bottom: 0.45rem;">${statusNote}</div>
        <div style="background: var(--bg-code); border: 1px solid var(--border-hairline); border-radius: 8px; padding: 0.55rem 0.4rem;">
          ${lines.map(([num, txt, cls]) => `<div class="diff-line ${cls}"><span>${num}</span><span>${txt}</span></div>`).join("")}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        <button type="button" class="hud-btn" data-sandbox-fix="offline">Apply Suggestion ($0)</button>
        <button type="button" class="hud-btn accent" data-sandbox-fix="ai">Ask Gemini to Fix (±25 lines)</button>
        <button type="button" class="hud-btn" data-sandbox-fix="bug">Reset</button>
      </div>
    </div>
  `;
}

function renderEngineeringDecisions() {
  const grid = document.getElementById("decisions-grid");
  const insp = document.getElementById("decision-inspector");
  if (!grid || !insp) return;

  grid.innerHTML = ENGINEERING_DECISIONS.map(
    (d) => `
    <button type="button" class="surface-card is-interactive ${state.decisionId === d.id ? "is-selected" : ""}" data-decision="${d.id}">
      <span class="card-kicker accent">${d.kicker}</span>
      <h3>${d.title}</h3>
      <p>${d.summary}</p>
    </button>
  `
  ).join("");

  const active = ENGINEERING_DECISIONS.find((d) => d.id === state.decisionId) || ENGINEERING_DECISIONS[0];
  insp.innerHTML = `
    <div class="panel-animate">
      <div class="card-kicker accent">${active.kicker} · Trade-Off Analysis</div>
      <h3 style="margin: 0.35rem 0 0.5rem;">${active.title}</h3>
      <p style="margin-bottom: 0.65rem;"><strong>Design choice:</strong> ${active.summary}</p>
      <p><strong>Trade-off:</strong> ${active.tradeoff}</p>
    </div>
    <pre class="code-block panel-animate">${active.code}</pre>
  `;
}

function renderRoadmap() {
  const grid = document.getElementById("roadmap-grid");
  if (!grid) return;

  const showImpl = state.roadmapFilter === "all" || state.roadmapFilter === "implemented";
  const showPlan = state.roadmapFilter === "all" || state.roadmapFilter === "planned";

  const implItems = ROADMAP_ITEMS.filter((i) => i.group === "implemented");
  const planItems = ROADMAP_ITEMS.filter((i) => i.group === "planned");

  const blocks = [];
  if (showImpl) {
    blocks.push(`
      <article class="surface-card panel-animate">
        <span class="card-kicker ok">Implemented Today (Beta)</span>
        <h3>Shipping End-to-End</h3>
        ${implItems
          .map(
            (i) => `
          <div class="status-row">
            <div><strong>${i.name}</strong><div style="font-size:0.75rem;color:var(--text-muted);font-family:var(--font-mono);">${i.note}</div></div>
            <span class="state-tag ok">${i.status}</span>
          </div>`
          )
          .join("")}
      </article>
    `);
  }
  if (showPlan) {
    blocks.push(`
      <article class="surface-card panel-animate">
        <span class="card-kicker warn">Planned &amp; Future Directions</span>
        <h3>Engineering Roadmap</h3>
        ${planItems
          .map(
            (i) => `
          <div class="status-row">
            <div><strong>${i.name}</strong><div style="font-size:0.75rem;color:var(--text-muted);font-family:var(--font-mono);">${i.note}</div></div>
            <span class="state-tag" style="color:var(--sev-warn);">${i.status}</span>
          </div>`
          )
          .join("")}
      </article>
    `);
  }

  grid.style.gridTemplateColumns = blocks.length === 1 ? "1fr" : "";
  grid.innerHTML = blocks.join("");

  document.querySelectorAll("[data-roadmap-filter]").forEach((btn) => {
    const active = btn.dataset.roadmapFilter === state.roadmapFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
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

/* Ambient Hero Canvas Animation (only active on Slide 1) */
let heroAnimId = null;
function setupHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let mouseX = -999;
  let mouseY = -999;
  const dots = [];
  const DOT_COUNT = 42;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dots.length === 0 && width > 0) {
      for (let i = 0; i < DOT_COUNT; i++) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: 1.2 + Math.random() * 1.4,
        });
      }
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function draw() {
    if (state.index !== 0) {
      heroAnimId = null;
      return;
    }
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      const dxm = a.x - mouseX;
      const dym = a.y - mouseY;
      const dm = Math.hypot(dxm, dym);
      if (dm < 140 && dm > 1) {
        a.x += (dxm / dm) * 0.6;
        a.y += (dym / dm) * 0.6;
      }

      ctx.fillStyle = "rgba(164, 143, 255, 0.36)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130) {
          ctx.strokeStyle = `rgba(164, 143, 255, ${(1 - dist / 130) * 0.14})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    heroAnimId = requestAnimationFrame(draw);
  }

  resize();
  if (!heroAnimId && state.index === 0) {
    heroAnimId = requestAnimationFrame(draw);
  }

  return () => {
    if (!heroAnimId && state.index === 0) {
      resize();
      heroAnimId = requestAnimationFrame(draw);
    }
  };
}

let resumeHeroCanvas = null;

function syncDeckUi() {
  const slides = els.viewport.querySelectorAll(".slide");
  slides.forEach((slide, idx) => {
    const active = idx === state.index;
    slide.classList.toggle("is-active", active);
    slide.classList.toggle("is-prev", idx < state.index);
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

  if (state.index === 0 && resumeHeroCanvas) {
    resumeHeroCanvas();
  }

  const targetHash = `#slide-${state.index + 1}`;
  if (window.location.hash !== targetHash) {
    history.replaceState(null, "", targetHash);
  }
}

function goToSlide(nextIndex) {
  const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex));
  if (clamped === state.index) return;
  state.prevIndex = state.index;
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
  renderProblemSection();
  renderSolutionLayers();
  renderArchInspector();
  renderProviderPanel();
  renderPrivacyPanel();
  renderDemoChecklist();
  renderDemoStage();
  renderEngineeringDecisions();
  renderRoadmap();
  resumeHeroCanvas = setupHeroCanvas();
  syncDeckUi();

  els.viewport.addEventListener("click", async (e) => {
    const probBtn = e.target.closest("[data-problem]");
    if (probBtn) {
      state.problemId = probBtn.dataset.problem;
      renderProblemSection();
      return;
    }

    const layerBtn = e.target.closest("[data-layer]");
    if (layerBtn) {
      state.solutionLayer = layerBtn.dataset.layer;
      renderSolutionLayers();
      return;
    }

    if (e.target.closest("#btn-sim-pipeline")) {
      runPipelineSimulation();
      return;
    }

    const archBtn = e.target.closest("[data-arch]");
    if (archBtn) {
      state.archNode = archBtn.dataset.arch;
      renderArchInspector();
      return;
    }

    if (e.target.closest("#btn-trace-arch")) {
      animateArchTrace();
      return;
    }

    const provBtn = e.target.closest("[data-provider]");
    if (provBtn) {
      state.provider = provBtn.dataset.provider;
      renderProviderPanel();
      return;
    }

    const provViewBtn = e.target.closest("[data-prov-view]");
    if (provViewBtn) {
      state.providerView = provViewBtn.dataset.provView;
      renderProviderPanel();
      return;
    }

    const privBtn = e.target.closest("[data-privacy]");
    if (privBtn) {
      state.privacyMode = privBtn.dataset.privacy;
      renderPrivacyPanel();
      return;
    }

    const probeBtn = e.target.closest("[data-probe]");
    if (probeBtn) {
      state.privacyProbe = probeBtn.dataset.probe;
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

    const tabBtn = e.target.closest("[data-demo-tab]");
    if (tabBtn) {
      state.demoTab = tabBtn.dataset.demoTab;
      renderDemoStage();
      return;
    }

    const imgBtn = e.target.closest("[data-demo-img]");
    if (imgBtn) {
      state.demoImg = imgBtn.dataset.demoImg;
      state.demoTab = "preview";
      renderDemoStage();
      return;
    }

    const fixBtn = e.target.closest("[data-sandbox-fix]");
    if (fixBtn) {
      state.demoFixState = fixBtn.dataset.sandboxFix;
      renderDemoStage();
      return;
    }

    const decBtn = e.target.closest("[data-decision]");
    if (decBtn) {
      state.decisionId = decBtn.dataset.decision;
      renderEngineeringDecisions();
      return;
    }

    const roadBtn = e.target.closest("[data-roadmap-filter]");
    if (roadBtn) {
      state.roadmapFilter = roadBtn.dataset.roadmapFilter;
      renderRoadmap();
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      const act = actionBtn.dataset.action;
      if (act === "start-deck") goToSlide(1);
      if (act === "jump-arch") goToSlide(3);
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
