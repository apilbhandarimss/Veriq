import {
  PROBLEM_ITEMS,
  SOLUTION_STEPS,
  ARCH_NODES,
  AI_PROVIDERS,
  PRIVACY_MODES,
  PRIVACY_PROBES,
  DEMO_STEPS,
  DEMO_SHOTS,
  ENGINEERING_DECISIONS,
  ROADMAP_NOW,
  ROADMAP_NEXT,
  CREDITS,
  SLIDES_META,
  SPEAKER_NOTES,
} from "./slides.js";

const TOTAL_SLIDES = 10;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  index: 0,
  problemId: "telemetry",
  problemMode: "typical", // "typical" | "veriq"
  packetCount: 142,
  solutionLayer: "compiler",
  simulatingPipeline: false,
  archNode: "engine",
  tracedArchNode: null,
  provider: "gemini",
  providerView: "config",
  privacyMode: "offline",
  privacyProbe: "disk",
  demoTab: "preview",
  demoShotId: "py",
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
    // Slide 1: Title (NO author names — credits at the end)
    `
    <section class="slide" data-slide="0" aria-label="Slide 1: Title">
      <canvas class="bg-canvas" id="hero-canvas" aria-hidden="true"></canvas>
      <div class="slide-inner hero-center">
        <div class="kicker anim" style="--d:0">
          <span class="acc">Agents of Change: Buildathon</span>
          <span aria-hidden="true">·</span>
          <span>DevFest Nepal 2026</span>
          <span aria-hidden="true">·</span>
          <span>Top 5 Finalist</span>
        </div>

        <h1 class="hero-brand anim" style="--d:1">VERIQ<span>.</span></h1>

        <p class="subhead anim" style="--d:2">
          The local code editor and reviewer that doesn’t phone home.
        </p>

        <div class="cta-row anim" style="--d:3">
          <button type="button" class="cta-primary" data-action="start-deck">
            <span>Start Keynote</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
          <button type="button" class="cta-ghost" data-action="jump-arch">Architecture</button>
          <a href="../" class="cta-ghost">Project Site</a>
        </div>
      </div>
    </section>
    `,

    // Slide 2: The Problem (Kinetic Packet Monitor + Strikelist)
    `
    <section class="slide" data-slide="1" aria-label="Slide 2: The Problem">
      <canvas class="bg-canvas" id="problem-canvas" aria-hidden="true"></canvas>
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">02</span>
          <span aria-hidden="true">·</span>
          <span>The Problem</span>
        </div>
        <h2 class="headline anim" style="--d:1">Cloud editors take the wheel.</h2>

        <div class="problem-stage anim" style="--d:2">
          <div class="strikelist" id="problem-list"></div>
          <aside class="packet-monitor" id="problem-monitor" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 3: The Solution (Animated 3-Step Pipeline)
    `
    <section class="slide" data-slide="2" aria-label="Slide 3: The Solution">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">03</span>
          <span aria-hidden="true">·</span>
          <span>The Solution</span>
        </div>
        <h2 class="headline anim" style="--d:1">Compiler first. Rules second. AI last.</h2>

        <div class="pipeline-rail anim" style="--d:2" id="pipeline-rail"></div>

        <div class="pipe-live-bar anim" style="--d:3">
          <span id="pipeline-trace" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <button type="button" class="hud-btn accent" id="btn-sim-pipeline">Simulate Pass</button>
        </div>
      </div>
    </section>
    `,

    // Slide 4: Architecture (Interactive + Animated Flow Pulses)
    `
    <section class="slide" data-slide="3" aria-label="Slide 4: Architecture">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">04</span>
            <span aria-hidden="true">·</span>
            <span>Architecture</span>
          </div>
          <button type="button" class="hud-btn accent" id="btn-trace-arch">Trace Flow</button>
        </div>

        <h2 class="headline anim" style="--d:1">One core. Local disk.</h2>

        <div class="arch-stage anim" style="--d:2">
          <div class="arch-diagram" role="group" aria-label="Interactive Veriq architecture diagram">
            <div class="arch-row one">
              <button type="button" class="arch-node" data-arch="ui">
                <strong>1. Workbench UI</strong>
                <span>Monaco /monaco/vs · Browser · Electron</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-1"></div></div>
            <div class="arch-row one">
              <button type="button" class="arch-node" data-arch="server">
                <strong>2. Express Server</strong>
                <span>src/server.ts · Port 3000 · Path &amp; Secret Guards</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-2"></div></div>
            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="fsbuild">
                <strong>3. FS &amp; Build Engine</strong>
                <span>Indexer · CMake · g++ · Git</span>
              </button>
              <button type="button" class="arch-node" data-arch="engine">
                <strong>4. ReviewEngine</strong>
                <span>StaticScanner · SHA-256 · 4-Pass</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-3"></div></div>
            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="providers">
                <strong>5. ModelRegistry</strong>
                <span>ModelProvider · profiles</span>
              </button>
              <button type="button" class="arch-node" data-arch="runtimes">
                <strong>6. AI Runtimes</strong>
                <span>Gemini · Claude · NIM · Ollama · Mock</span>
              </button>
            </div>
          </div>

          <aside class="arch-detail" id="arch-detail" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 5: AI Integration (Provider + Schema Switcher)
    `
    <section class="slide" data-slide="4" aria-label="Slide 5: AI Integration">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">05</span>
          <span aria-hidden="true">·</span>
          <span>AI Integration</span>
        </div>
        <h2 class="headline anim" style="--d:1">Gemini core. Any model.</h2>

        <div class="controls-bar anim" style="--d:2">
          <div class="seg-group" role="tablist" aria-label="Select AI provider">
            ${Object.entries(AI_PROVIDERS)
              .map(([id, p]) => `<button type="button" class="seg-btn" data-provider="${id}" role="tab">${p.label}</button>`)
              .join("")}
          </div>
          <div class="seg-group" role="tablist" aria-label="Toggle code or JSON schema">
            <button type="button" class="seg-btn" data-prov-view="config" role="tab">Provider Call</button>
            <button type="button" class="seg-btn" data-prov-view="schema" role="tab">JSON Schema</button>
          </div>
        </div>

        <div class="ai-split anim" style="--d:3" id="provider-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 6: Developer Control & Privacy (Data Boundary + Live Probes)
    `
    <section class="slide" data-slide="5" aria-label="Slide 6: Developer Control and Privacy">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">06</span>
            <span aria-hidden="true">·</span>
            <span>Control &amp; Privacy</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Data boundary mode">
            <button type="button" class="seg-btn" data-privacy="offline" role="tab">Offline ($0)</button>
            <button type="button" class="seg-btn" data-privacy="cloud" role="tab">Scoped Cloud</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Nothing leaves until you ask.</h2>

        <div class="shield-grid anim" style="--d:2" id="shield-grid" aria-live="polite"></div>

        <div class="controls-bar anim" style="--d:3" id="probe-bar" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 7: Live Demonstration (4 Checks + Visual / Diff Sandbox)
    `
    <section class="slide" data-slide="6" aria-label="Slide 7: Live Demonstration">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">07</span>
            <span aria-hidden="true">·</span>
            <span>Live Demo</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Demo viewer mode">
            <button type="button" class="seg-btn" data-demo-tab="preview" role="tab">Screenshots</button>
            <button type="button" class="seg-btn" data-demo-tab="sandbox" role="tab">Fix Sandbox</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Inspect. Fix. Build. Switch.</h2>

        <div class="demo-stage anim" style="--d:2">
          <div class="demo-checks" id="demo-checklist"></div>
          <div class="demo-viewer" id="demo-viewer"></div>
        </div>
      </div>
    </section>
    `,

    // Slide 8: Engineering Decisions (Sleek Clickable Rows)
    `
    <section class="slide" data-slide="7" aria-label="Slide 8: Engineering Decisions">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">08</span>
          <span aria-hidden="true">·</span>
          <span>Engineering</span>
        </div>
        <h2 class="headline anim" style="--d:1">Built for small patches.</h2>

        <div class="eng-rows anim" style="--d:2" id="eng-rows"></div>

        <div class="ai-split anim" style="--d:3" id="eng-inspector" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 9: Future Possibilities (Now vs Next)
    `
    <section class="slide" data-slide="8" aria-label="Slide 9: Future Possibilities">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">09</span>
            <span aria-hidden="true">·</span>
            <span>Future Possibilities</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Filter roadmap">
            <button type="button" class="seg-btn" data-roadmap-filter="all" role="tab">All</button>
            <button type="button" class="seg-btn" data-roadmap-filter="now" role="tab">Working Today</button>
            <button type="button" class="seg-btn" data-roadmap-filter="next" role="tab">What’s Next</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Working today vs. what’s next.</h2>

        <div class="road-cols anim" style="--d:2" id="roadmap-cols"></div>
      </div>
    </section>
    `,

    // Slide 10: Closing & Credits ONLY HERE
    `
    <section class="slide" data-slide="9" aria-label="Slide 10: Closing and Credits">
      <div class="slide-inner closing-grid">
        <div>
          <div class="kicker anim" style="--d:0">
            <span class="acc">10</span>
            <span aria-hidden="true">·</span>
            <span>Agents of Change: Buildathon · DevFest Nepal 2026</span>
          </div>
          <h2 class="hero-brand anim" style="--d:1; margin-top: 0.4rem;">VERIQ<span>.</span></h2>
          <p class="subhead anim" style="--d:2; margin-top: 0.6rem;">
            Own your code. Spend tokens deliberately.
          </p>

          <div class="anim" style="--d:3; margin-top: 1.4rem;">
            <div class="kicker"><span class="acc">Credits</span></div>
            <div class="credits-grid">
              ${CREDITS.map((name) => `<div class="credit-name">${name}</div>`).join("")}
            </div>
          </div>

          <div class="cta-row anim" style="--d:4; margin-top: 1.5rem;">
            <a href="https://github.com/apilbhandarimss/Veriq" target="_blank" rel="noopener noreferrer" class="cta-primary">
              <span>GitHub</span>
              <span aria-hidden="true">&nearr;</span>
            </a>
            <button type="button" class="cta-ghost" data-action="restart-deck">Restart</button>
            <a href="../" class="cta-ghost">Project Site</a>
          </div>
        </div>

        <aside class="qr-card anim" style="--d:3" aria-label="GitHub repository QR placeholder">
          <div class="qr-placeholder">
            <svg width="86" height="86" viewBox="0 0 88 88" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="26" height="26" rx="3" stroke="#f4f1ea" stroke-width="3" />
              <rect x="11" y="11" width="12" height="12" fill="#a48fff" />
              <rect x="58" y="4" width="26" height="26" rx="3" stroke="#f4f1ea" stroke-width="3" />
              <rect x="65" y="11" width="12" height="12" fill="#a48fff" />
              <rect x="4" y="58" width="26" height="26" rx="3" stroke="#f4f1ea" stroke-width="3" />
              <rect x="11" y="65" width="12" height="12" fill="#a48fff" />
              <rect x="38" y="10" width="6" height="6" fill="#716f6a" />
              <rect x="48" y="20" width="6" height="6" fill="#716f6a" />
              <rect x="38" y="38" width="12" height="12" rx="2" fill="#f4f1ea" />
              <rect x="58" y="42" width="8" height="8" fill="#716f6a" />
              <rect x="74" y="58" width="8" height="8" fill="#a48fff" />
              <rect x="42" y="66" width="10" height="10" fill="#716f6a" />
              <rect x="60" y="72" width="12" height="10" fill="#f4f1ea" />
            </svg>
            <span>QR Placeholder</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.78rem;">github.com/apilbhandarimss/Veriq</div>
          <button type="button" class="hud-btn" id="btn-copy-repo">Copy Repo URL</button>
          <div style="font-size:0.78rem;color:var(--text-muted);">Questions welcome</div>
        </aside>
      </div>
    </section>
    `,
  ];
}

function renderProblemSection() {
  const listEl = document.getElementById("problem-list");
  const monEl = document.getElementById("problem-monitor");
  if (!listEl || !monEl) return;

  listEl.innerHTML = PROBLEM_ITEMS.map(
    (item) => `
    <button type="button" class="strike-item ${state.problemId === item.id ? "is-active" : ""}" data-problem="${item.id}">
      <h3><s>${item.struck}</s></h3>
      <p>${item.sub}</p>
    </button>
  `
  ).join("");

  const active = PROBLEM_ITEMS.find((p) => p.id === state.problemId) || PROBLEM_ITEMS[0];
  const isVeriq = state.problemMode === "veriq";
  const countText = isVeriq ? "0" : String(state.packetCount);

  monEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
      <div class="seg-group" role="tablist" aria-label="Compare mode">
        <button type="button" class="seg-btn ${!isVeriq ? "is-active" : ""}" data-prob-mode="typical" role="tab">Typical AI IDE</button>
        <button type="button" class="seg-btn ${isVeriq ? "is-active" : ""}" data-prob-mode="veriq" role="tab">With Veriq</button>
      </div>
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};">
        ${isVeriq ? "LOCAL ONLY" : "OUTBOUND TELEMETRY"}
      </span>
    </div>

    <div>
      <div class="packet-big ${isVeriq ? "good" : "bad"}" id="packet-counter">${countText}</div>
      <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);margin-top:0.25rem;">
        ${isVeriq ? "Outbound telemetry packets · $0 static checks" : "Outbound beacons & cloud lint payloads"}
      </div>
    </div>

    <div class="swap-in" style="padding-top:0.85rem;border-top:1px solid var(--border-hairline);font-size:0.95rem;">
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};display:block;margin-bottom:0.25rem;">
        ${isVeriq ? "VERIQ" : "CONVENTIONAL"}
      </span>
      <strong>${isVeriq ? active.veriq : active.conventional}</strong>
    </div>
  `;
}

function renderSolutionSection() {
  const railEl = document.getElementById("pipeline-rail");
  const traceEl = document.getElementById("pipeline-trace");
  if (!railEl || !traceEl) return;

  railEl.innerHTML = SOLUTION_STEPS.map(
    (s) => `
    <button type="button" class="pipe-step ${state.solutionLayer === s.id ? "is-active" : ""}" data-layer="${s.id}">
      <div>
        <div class="pipe-num">${s.num}</div>
        <h3 style="margin-top:0.35rem;">${s.title}</h3>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-top:0.35rem;">${s.sub}</p>
      </div>
      <div class="pipe-cost">${s.cost}</div>
    </button>
  `
  ).join("");

  const active = SOLUTION_STEPS.find((s) => s.id === state.solutionLayer) || SOLUTION_STEPS[0];
  traceEl.textContent = active.trace;
}

function runPipelineSimulation() {
  if (state.simulatingPipeline) return;
  state.simulatingPipeline = true;
  const btn = document.getElementById("btn-sim-pipeline");
  if (btn) btn.textContent = "Running...";
  const order = ["compiler", "static", "ai"];
  order.forEach((id, idx) => {
    setTimeout(() => {
      state.solutionLayer = id;
      renderSolutionSection();
      if (idx === order.length - 1) {
        state.simulatingPipeline = false;
        if (btn) btn.textContent = "Simulate Pass";
      }
    }, idx * 700);
  });
}

function renderArchInspector() {
  const detail = document.getElementById("arch-detail");
  if (!detail) return;
  const node = ARCH_NODES[state.archNode] || ARCH_NODES.engine;
  detail.innerHTML = `
    <div class="swap-in">
      <div class="kicker"><span class="acc">${node.files}</span></div>
      <h3 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-top:0.45rem;">${node.title}</h3>
      <p style="font-size:0.94rem;color:var(--text-secondary);margin-top:0.45rem;">${node.role}</p>
    </div>
    <pre class="code-box swap-in">${node.code}</pre>
  `;

  document.querySelectorAll("[data-arch]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.arch === state.archNode);
    btn.classList.toggle("is-pulse", btn.dataset.arch === state.tracedArchNode);
  });
}

let traceTimer = null;
function animateArchTrace() {
  if (traceTimer) return;
  const path = ["ui", "server", "fsbuild", "engine", "providers", "runtimes"];
  const flows = ["flow-1", "flow-2", "flow-3"];
  const btn = document.getElementById("btn-trace-arch");
  if (btn) btn.textContent = "Tracing...";
  let step = 0;

  const tick = () => {
    if (step >= path.length) {
      state.tracedArchNode = null;
      flows.forEach((f) => document.getElementById(f)?.classList.remove("is-flowing"));
      renderArchInspector();
      if (btn) btn.textContent = "Trace Flow";
      traceTimer = null;
      return;
    }
    state.archNode = path[step];
    state.tracedArchNode = path[step];
    flows.forEach((f, idx) => {
      document.getElementById(f)?.classList.toggle("is-flowing", idx === Math.floor(step / 2));
    });
    renderArchInspector();
    step++;
    traceTimer = setTimeout(tick, 620);
  };
  tick();
}

function renderProviderPanel() {
  const el = document.getElementById("provider-panel");
  if (!el) return;
  const p = AI_PROVIDERS[state.provider] || AI_PROVIDERS.gemini;
  const codeText = state.providerView === "schema" ? p.schema : p.code;
  const codeLabel = state.providerView === "schema" ? "JSON Schema Output" : "Provider Adapter";

  el.innerHTML = `
    <article class="surface swap-in">
      <div>
        <div class="kicker"><span class="acc">${p.tag}</span></div>
        <h3 style="font-family:var(--font-display);font-size:1.55rem;font-weight:800;margin-top:0.35rem;">${p.label}</h3>
        <p style="font-size:0.94rem;color:var(--text-secondary);margin-top:0.35rem;">${p.role}</p>
      </div>
      <ul class="bullet-minimal">
        ${p.bullets.map(([head, detail]) => `<li><strong>${head}</strong><span>${detail}</span></li>`).join("")}
      </ul>
    </article>

    <article class="surface swap-in">
      <div class="kicker"><span>${codeLabel}</span></div>
      <pre class="code-box">${codeText}</pre>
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
  const shield = document.getElementById("shield-grid");
  const probeBar = document.getElementById("probe-bar");
  if (!shield || !probeBar) return;

  const mode = PRIVACY_MODES[state.privacyMode] || PRIVACY_MODES.offline;
  const isCloud = state.privacyMode === "cloud";

  shield.innerHTML = `
    <article class="surface swap-in">
      <div class="kicker"><span style="color:var(--sev-ok);font-weight:600;">${mode.localTitle}</span></div>
      <ul class="bullet-minimal">
        ${mode.localItems.map(([t, s]) => `<li><strong>${t}</strong><span>${s}</span></li>`).join("")}
      </ul>
    </article>

    <div class="shield-divider ${isCloud ? "cloud" : ""}" aria-hidden="true"></div>

    <article class="surface swap-in">
      <div class="kicker"><span style="color:${isCloud ? "var(--accent)" : "var(--sev-ok)"};font-weight:600;">${mode.egressTitle}</span></div>
      <ul class="bullet-minimal">
        ${mode.egressItems.map(([t, s]) => `<li><strong>${t}</strong><span>${s}</span></li>`).join("")}
      </ul>
    </article>
  `;

  const activeProbe = PRIVACY_PROBES.find((p) => p.id === state.privacyProbe) || PRIVACY_PROBES[0];
  const toneColor =
    activeProbe.tone === "crit"
      ? "var(--sev-critical)"
      : activeProbe.tone === "acc"
      ? "var(--accent)"
      : "var(--sev-ok)";

  probeBar.innerHTML = `
    <div class="seg-group" role="group" aria-label="Security guard probes">
      ${PRIVACY_PROBES.map(
        (p) => `<button type="button" class="seg-btn ${p.id === state.privacyProbe ? "is-active" : ""}" data-probe="${p.id}">${p.label}</button>`
      ).join("")}
    </div>
    <div style="font-family:var(--font-mono);font-size:0.84rem;color:${toneColor};font-weight:600;">
      ${activeProbe.verdict}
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
  list.innerHTML = DEMO_STEPS.map((s) => {
    const done = state.checkedSteps.has(s.id);
    return `
      <button type="button" class="demo-step ${done ? "is-done" : ""}" data-demo-step="${s.id}">
        <span class="demo-box" aria-hidden="true">${done ? "✓" : ""}</span>
        <span>
          <strong style="display:block;font-size:0.95rem;">${s.title}</strong>
          <span style="display:block;font-size:0.8rem;color:var(--text-secondary);margin-top:0.1rem;">${s.sub}</span>
        </span>
      </button>
    `;
  }).join("");
}

function renderDemoViewer() {
  const viewer = document.getElementById("demo-viewer");
  if (!viewer) return;

  document.querySelectorAll("[data-demo-tab]").forEach((b) => {
    const active = b.dataset.demoTab === state.demoTab;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });

  if (state.demoTab === "preview") {
    const shot = DEMO_SHOTS.find((s) => s.id === state.demoShotId) || DEMO_SHOTS[0];
    viewer.innerHTML = `
      <div class="demo-viewer-bar">
        <span>${shot.cap}</span>
        <div style="display:flex;gap:0.35rem;">
          ${DEMO_SHOTS.map(
            (s) =>
              `<button type="button" class="hud-link ${s.id === state.demoShotId ? "is-active" : ""}" data-demo-shot="${s.id}">${s.label}</button>`
          ).join("")}
        </div>
      </div>
      <img
        src="${shot.src}"
        alt="${shot.cap}"
        class="swap-in"
        referrerpolicy="no-referrer"
        onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"
      />
      <div style="display:none;place-items:center;height:320px;font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);">
        Asset · ${shot.src}
      </div>
    `;
    return;
  }

  const fixed = state.demoFixState !== "bug";
  const rows = fixed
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
        [12, "  if (raw_data[0] == 0) { // uninitialized symbol", "bug"],
        [13, "    return ComponentHandle{0};", "bug"],
        [14, "  }", "bug"],
        [15, "  return ComponentHandle{next_id_}; // never inserted", "bug"],
      ];

  const barText =
    state.demoFixState === "offline"
      ? "PATCHED · Deterministic Apply ($0 tokens)"
      : state.demoFixState === "ai"
      ? "PATCHED · Gemini ±25-line slice"
      : "CRITICAL · Line 12–15 memory defect";

  viewer.innerHTML = `
    <div class="demo-viewer-bar">
      <span style="color:${fixed ? "var(--sev-ok)" : "var(--sev-critical)"};">${barText}</span>
      <span>ui_manager.cpp</span>
    </div>
    <div style="padding:0.9rem;display:flex;flex-direction:column;gap:0.85rem;justify-content:space-between;flex:1;">
      <div style="background:var(--bg-code);border:1px solid var(--border-hairline);border-radius:8px;padding:0.55rem 0.4rem;">
        ${rows.map(([n, txt, cls]) => `<div class="diff-row ${cls}"><span>${n}</span><span>${txt}</span></div>`).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
        <button type="button" class="hud-btn" data-sandbox-fix="offline">Apply ($0)</button>
        <button type="button" class="hud-btn accent" data-sandbox-fix="ai">Gemini Fix (±25 lines)</button>
        <button type="button" class="hud-btn" data-sandbox-fix="bug">Reset</button>
      </div>
    </div>
  `;
}

function renderEngineering() {
  const rows = document.getElementById("eng-rows");
  const insp = document.getElementById("eng-inspector");
  if (!rows || !insp) return;

  rows.innerHTML = ENGINEERING_DECISIONS.map(
    (d) => `
    <button type="button" class="eng-row ${d.id === state.decisionId ? "is-active" : ""}" data-decision="${d.id}">
      <strong>${d.title}</strong>
      <span style="color:var(--text-secondary);font-size:0.92rem;">${d.summary}</span>
      <span class="tag">${d.tag}</span>
    </button>
  `
  ).join("");

  const active = ENGINEERING_DECISIONS.find((d) => d.id === state.decisionId) || ENGINEERING_DECISIONS[0];
  insp.innerHTML = `
    <div class="surface swap-in">
      <div class="kicker"><span class="acc">Trade-Off</span></div>
      <p style="font-size:0.96rem;color:var(--text-primary);">${active.tradeoff}</p>
    </div>
    <pre class="code-box swap-in">${active.code}</pre>
  `;
}

function renderRoadmap() {
  const cols = document.getElementById("roadmap-cols");
  if (!cols) return;

  const showNow = state.roadmapFilter === "all" || state.roadmapFilter === "now";
  const showNext = state.roadmapFilter === "all" || state.roadmapFilter === "next";
  const blocks = [];

  if (showNow) {
    blocks.push(`
      <article class="surface swap-in">
        <div class="kicker"><span style="color:var(--sev-ok);font-weight:600;">Working Today (Beta)</span></div>
        <ul class="road-list">
          ${ROADMAP_NOW.map((r) => `<li><span>${r.name}</span><span style="color:var(--sev-ok);">${r.tag}</span></li>`).join("")}
        </ul>
      </article>
    `);
  }

  if (showNext) {
    blocks.push(`
      <article class="surface swap-in">
        <div class="kicker"><span style="color:var(--sev-warn);font-weight:600;">What’s Next</span></div>
        <ul class="road-list">
          ${ROADMAP_NEXT.map((r) => `<li><span>${r.name}</span><span style="color:var(--sev-warn);">${r.tag}</span></li>`).join("")}
        </ul>
      </article>
    `);
  }

  cols.style.gridTemplateColumns = blocks.length === 1 ? "1fr" : "";
  cols.innerHTML = blocks.join("");

  document.querySelectorAll("[data-roadmap-filter]").forEach((btn) => {
    const active = btn.dataset.roadmapFilter === state.roadmapFilter;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

function renderScrubber() {
  els.scrubber.innerHTML = SLIDES_META.map(
    (s, idx) =>
      `<button type="button" class="scrub-step ${idx === state.index ? "is-active" : ""}" role="tab" aria-selected="${idx === state.index}" aria-label="Slide ${idx + 1}: ${s.kicker}" data-goto="${idx}"></button>`
  ).join("");
}

function renderOverview() {
  els.overviewGrid.innerHTML = SLIDES_META.map(
    (s, idx) => `
    <button type="button" class="overview-card ${idx === state.index ? "is-current" : ""}" data-overview-goto="${idx}">
      <span class="overview-num">${pad2(idx + 1)} · ${s.kicker}</span>
      <span class="overview-title">${s.kicker}</span>
      <span class="overview-sub">${s.sub}</span>
    </button>
  `
  ).join("");
}

/* Slide 1 Particle Lattice Canvas (pauses when away from Slide 1) */
let heroRaf = null;
function setupHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || REDUCED_MOTION) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  let mx = -999;
  let my = -999;
  const pts = [];
  const COUNT = 54;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (pts.length === 0 && w > 0) {
      for (let i = 0; i < COUNT; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.3 + Math.random() * 1.6,
        });
      }
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  function draw() {
    if (state.index !== 0) {
      heroRaf = null;
      return;
    }
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      const dx = a.x - mx;
      const dy = a.y - my;
      const d = Math.hypot(dx, dy);
      if (d < 150 && d > 1) {
        a.x += (dx / d) * 0.9;
        a.y += (dy / d) * 0.9;
      }

      ctx.fillStyle = "rgba(164, 143, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 145) {
          ctx.strokeStyle = `rgba(164, 143, 255, ${(1 - dist / 145) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    heroRaf = requestAnimationFrame(draw);
  }

  resize();
  if (state.index === 0) heroRaf = requestAnimationFrame(draw);

  return () => {
    if (!heroRaf && state.index === 0) {
      resize();
      heroRaf = requestAnimationFrame(draw);
    }
  };
}

/* Slide 2 Packet Stream Canvas + Counter (pauses when away from Slide 2) */
let probRaf = null;
let packetTick = 0;
function setupProblemCanvas() {
  const canvas = document.getElementById("problem-canvas");
  if (!canvas || REDUCED_MOTION) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  const streaks = Array.from({ length: 24 }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: Math.random() * 480,
    speed: 1.4 + Math.random() * 1.8,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);

  function draw(now) {
    if (state.index !== 1) {
      probRaf = null;
      return;
    }
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.72;
    const cy = h * 0.54;

    if (state.problemMode === "typical") {
      for (const s of streaks) {
        s.dist += s.speed;
        if (s.dist > 520) s.dist = 30;
        const x1 = cx + Math.cos(s.angle) * s.dist;
        const y1 = cy + Math.sin(s.angle) * s.dist;
        const x2 = cx + Math.cos(s.angle) * (s.dist + 18);
        const y2 = cy + Math.sin(s.angle) * (s.dist + 18);
        ctx.strokeStyle = "rgba(255, 87, 87, 0.25)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      if (now - packetTick > 420) {
        packetTick = now;
        state.packetCount += 1;
        const counterEl = document.getElementById("packet-counter");
        if (counterEl && state.problemMode === "typical") {
          counterEl.textContent = String(state.packetCount);
        }
      }
    } else {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 150, 0, Math.PI * 2);
      ctx.stroke();
    }
    probRaf = requestAnimationFrame(draw);
  }

  resize();
  if (state.index === 1) probRaf = requestAnimationFrame(draw);

  return () => {
    if (!probRaf && state.index === 1) {
      resize();
      probRaf = requestAnimationFrame(draw);
    }
  };
}

let resumeHeroCanvas = null;
let resumeProblemCanvas = null;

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

  if (state.index === 0 && resumeHeroCanvas) resumeHeroCanvas();
  if (state.index === 1 && resumeProblemCanvas) resumeProblemCanvas();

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
  els.btnNotes.classList.toggle("is-active", next);
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    // Fullscreen can be blocked in embedded frames
  }
}

function syncFullscreenLabel() {
  els.fullscreenLabel.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
}

function parseInitialHash() {
  const match = window.location.hash.match(/^#slide-(\d+)$/);
  if (match) {
    const n = Number(match[1]) - 1;
    if (n >= 0 && n < TOTAL_SLIDES) state.index = n;
  }
}

function init() {
  parseInitialHash();
  els.viewport.innerHTML = buildSlideTemplates().join("");
  renderScrubber();
  renderProblemSection();
  renderSolutionSection();
  renderArchInspector();
  renderProviderPanel();
  renderPrivacyPanel();
  renderDemoChecklist();
  renderDemoViewer();
  renderEngineering();
  renderRoadmap();
  resumeHeroCanvas = setupHeroCanvas();
  resumeProblemCanvas = setupProblemCanvas();
  syncDeckUi();

  els.viewport.addEventListener("click", async (e) => {
    const probBtn = e.target.closest("[data-problem]");
    if (probBtn) {
      state.problemId = probBtn.dataset.problem;
      renderProblemSection();
      return;
    }

    const probModeBtn = e.target.closest("[data-prob-mode]");
    if (probModeBtn) {
      state.problemMode = probModeBtn.dataset.probMode;
      renderProblemSection();
      return;
    }

    const layerBtn = e.target.closest("[data-layer]");
    if (layerBtn) {
      state.solutionLayer = layerBtn.dataset.layer;
      renderSolutionSection();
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
      renderDemoViewer();
      return;
    }

    const shotBtn = e.target.closest("[data-demo-shot]");
    if (shotBtn) {
      state.demoShotId = shotBtn.dataset.demoShot;
      state.demoTab = "preview";
      renderDemoViewer();
      return;
    }

    const fixBtn = e.target.closest("[data-sandbox-fix]");
    if (fixBtn) {
      state.demoFixState = fixBtn.dataset.sandboxFix;
      renderDemoViewer();
      return;
    }

    const decBtn = e.target.closest("[data-decision]");
    if (decBtn) {
      state.decisionId = decBtn.dataset.decision;
      renderEngineering();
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
            btn.textContent = "Copy Repo URL";
          }, 1800);
        }
      } catch {
        if (btn) btn.textContent = "github.com/apilbhandarimss/Veriq";
      }
    }
  });

  els.btnPrev.addEventListener("click", () => goToSlide(state.index - 1));
  els.btnNext.addEventListener("click", () => goToSlide(state.index + 1));

  els.scrubber.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-goto]");
    if (btn) goToSlide(Number(btn.dataset.goto));
  });

  els.btnOverview.addEventListener("click", () => toggleOverview());
  els.btnCloseOverview.addEventListener("click", () => toggleOverview(false));
  els.overviewModal.addEventListener("click", (e) => {
    if (e.target === els.overviewModal) toggleOverview(false);
    const card = e.target.closest("[data-overview-goto]");
    if (card) {
      goToSlide(Number(card.dataset.overviewGoto));
      toggleOverview(false);
    }
  });

  els.btnShortcuts.addEventListener("click", () => toggleShortcuts());
  els.btnCloseShortcuts.addEventListener("click", () => toggleShortcuts(false));
  els.shortcutsModal.addEventListener("click", (e) => {
    if (e.target === els.shortcutsModal) toggleShortcuts(false);
  });

  els.btnNotes.addEventListener("click", () => toggleNotes());
  els.btnCloseNotes.addEventListener("click", () => toggleNotes(false));

  els.btnFullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreenLabel);

  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "Escape") {
      if (state.overviewOpen) toggleOverview(false);
      else if (state.shortcutsOpen) toggleShortcuts(false);
      else if (state.notesOpen) toggleNotes(false);
      return;
    }

    if (state.overviewOpen || state.shortcutsOpen) return;

    if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && tag !== "BUTTON" && tag !== "A")) {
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
    if (e.key === "g" || e.key === "G" || e.key === "o" || e.key === "O") {
      e.preventDefault();
      toggleOverview();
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
    if (e.key === "?") {
      e.preventDefault();
      toggleShortcuts();
      return;
    }
    if (/^[0-9]$/.test(e.key)) {
      const target = e.key === "0" ? 9 : Number(e.key) - 1;
      goToSlide(target);
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;
  els.viewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  els.viewport.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0) goToSlide(state.index + 1);
        else goToSlide(state.index - 1);
      }
    },
    { passive: true }
  );
}

init();
