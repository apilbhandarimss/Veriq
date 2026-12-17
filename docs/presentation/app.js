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
  privacyMode: "offline",
  privacyProbe: "disk",
  demoTab: "sandbox", // Default to Live Fix Demo on Slide 7
  demoShotId: "py",
  editorPhase: "bug", // "bug" | "thinking" | "fixing" | "fixed"
  editorTypedLine: "",
  editorFixLabel: "Gemini",
  checkedSteps: new Set(),
  decisionId: "multipass",
  roadmapFilter: "all",
  crabsOn: !REDUCED_MOTION,
  bugsSquashed: 0,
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
  btnCrabs: document.getElementById("btn-crabs"),
  btnCloseNotes: document.getElementById("btn-close-notes"),
  notesDrawer: document.getElementById("notes-drawer"),
  notesSlideNum: document.getElementById("notes-slide-num"),
  notesBody: document.getElementById("notes-body"),
  btnShortcuts: document.getElementById("btn-shortcuts"),
  btnCloseShortcuts: document.getElementById("btn-close-shortcuts"),
  shortcutsModal: document.getElementById("shortcuts-modal"),
  fx: document.getElementById("fx"),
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
          A free, private code editor that checks your code before AI does.
        </p>

        <div class="cta-row anim" style="--d:3">
          <button type="button" class="cta-primary" data-action="start-deck">
            <span>Start Presentation</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
          <button type="button" class="cta-ghost" data-action="jump-arch">How It Works</button>
          <button type="button" class="cta-ghost" data-action="swarm">Release Crabs</button>
        </div>

        <p class="anim" style="--d:4;font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);margin-top:0.25rem;">
          Tip: click anywhere empty to drop a bug for the crab agents to eat.
        </p>
      </div>
    </section>
    `,

    // Slide 2: The Problem
    `
    <section class="slide" data-slide="1" aria-label="Slide 2: The Problem">
      <canvas class="bg-canvas" id="problem-canvas" aria-hidden="true"></canvas>
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">02</span>
          <span aria-hidden="true">·</span>
          <span>The Problem</span>
        </div>
        <h2 class="headline anim" style="--d:1">Why AI coding tools feel frustrating.</h2>

        <div class="problem-stage anim" style="--d:2">
          <div class="strikelist" id="problem-list"></div>
          <aside class="packet-monitor" id="problem-monitor" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 3: The Solution
    `
    <section class="slide" data-slide="2" aria-label="Slide 3: The Solution">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">03</span>
          <span aria-hidden="true">·</span>
          <span>The Solution</span>
        </div>
        <h2 class="headline anim" style="--d:1">Run locally first. Use AI only when needed.</h2>

        <div class="pipeline-rail anim" style="--d:2" id="pipeline-rail"></div>

        <div class="pipe-live-bar anim" style="--d:3">
          <span id="pipeline-trace" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <button type="button" class="hud-btn accent" id="btn-sim-pipeline">Simulate Pass</button>
        </div>
      </div>
    </section>
    `,

    // Slide 4: How It Works
    `
    <section class="slide" data-slide="3" aria-label="Slide 4: How It Works">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">04</span>
            <span aria-hidden="true">·</span>
            <span>How It Works</span>
          </div>
          <button type="button" class="hud-btn accent" id="btn-trace-arch">Trace Flow</button>
        </div>

        <h2 class="headline anim" style="--d:1">How the pieces fit together.</h2>

        <div class="arch-stage anim" style="--d:2">
          <div class="arch-diagram" role="group" aria-label="Interactive Veriq architecture diagram">
            <div class="arch-row one">
              <button type="button" class="arch-node" data-arch="ui">
                <strong>1. The Editor</strong>
                <span>Write code &amp; click fixes (Browser or Desktop)</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-1"></div></div>
            <div class="arch-row one">
              <button type="button" class="arch-node" data-arch="server">
                <strong>2. Local Server</strong>
                <span>Runs on your laptop · Blocks secret files</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-2"></div></div>
            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="fsbuild">
                <strong>3. Files &amp; Code Runner</strong>
                <span>Opens files · Runs Python, C++, Git</span>
              </button>
              <button type="button" class="arch-node" data-arch="engine">
                <strong>4. Fast Bug Checker</strong>
                <span>Free offline rules + skips unchanged files</span>
              </button>
            </div>
            <div class="flow-track" aria-hidden="true"><div class="flow-line" id="flow-3"></div></div>
            <div class="arch-row">
              <button type="button" class="arch-node" data-arch="providers">
                <strong>5. AI Switcher</strong>
                <span>Pick any model · Keys stay hidden</span>
              </button>
              <button type="button" class="arch-node" data-arch="runtimes">
                <strong>6. AI Brain</strong>
                <span>Gemini · Claude · NIM · Ollama · Offline</span>
              </button>
            </div>
          </div>

          <aside class="arch-detail" id="arch-detail" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 5: AI Integration
    `
    <section class="slide" data-slide="4" aria-label="Slide 5: AI Choice">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">05</span>
          <span aria-hidden="true">·</span>
          <span>AI Choice</span>
        </div>
        <h2 class="headline anim" style="--d:1">Powered by Gemini. Works with any AI.</h2>

        <div class="controls-bar anim" style="--d:2">
          <div class="seg-group" role="tablist" aria-label="Select AI option">
            ${Object.entries(AI_PROVIDERS)
              .map(([id, p]) => `<button type="button" class="seg-btn" data-provider="${id}" role="tab">${p.label}</button>`)
              .join("")}
          </div>
        </div>

        <div class="ai-split anim" style="--d:3" id="provider-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 6: Privacy & Control
    `
    <section class="slide" data-slide="5" aria-label="Slide 6: Privacy and Control">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">06</span>
            <span aria-hidden="true">·</span>
            <span>Privacy &amp; Control</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Compare privacy modes">
            <button type="button" class="seg-btn" data-privacy="offline" role="tab">Offline Mode (Free)</button>
            <button type="button" class="seg-btn" data-privacy="cloud" role="tab">Cloud AI Mode</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Your code stays on your laptop.</h2>

        <div class="shield-grid anim" style="--d:2" id="shield-grid" aria-live="polite"></div>

        <div class="controls-bar anim" style="--d:3" id="probe-bar" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 7: Live Demo (Animated Code Editor Fixing Memory Bug + Crabs)
    `
    <section class="slide" data-slide="6" aria-label="Slide 7: Live Demo">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">07</span>
            <span aria-hidden="true">·</span>
            <span>Live Demo</span>
          </div>
          <div style="display:flex;gap:0.65rem;align-items:center;flex-wrap:wrap;">
            <div class="seg-group" role="tablist" aria-label="Demo view">
              <button type="button" class="seg-btn" data-demo-tab="sandbox" role="tab">Live Fix Demo</button>
              <button type="button" class="seg-btn" data-demo-tab="preview" role="tab">Real Screenshots</button>
            </div>
            <button type="button" class="hud-btn" data-action="swarm">Release Crabs</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Watch Gemini fix a memory bug.</h2>

        <div class="demo-stage anim" style="--d:2">
          <div class="demo-checks" id="demo-checklist"></div>
          <div class="demo-viewer" id="demo-viewer"></div>
        </div>
      </div>
    </section>
    `,

    // Slide 8: Why We Built It This Way
    `
    <section class="slide" data-slide="7" aria-label="Slide 8: Smart Design Choices">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">08</span>
          <span aria-hidden="true">·</span>
          <span>Design Choices</span>
        </div>
        <h2 class="headline anim" style="--d:1">Why we built it this way.</h2>

        <div class="eng-rows anim" style="--d:2" id="eng-rows"></div>

        <div class="ai-split anim" style="--d:3" id="eng-inspector" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 9: Today & Next
    `
    <section class="slide" data-slide="8" aria-label="Slide 9: Today and Next">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">09</span>
            <span aria-hidden="true">·</span>
            <span>Today &amp; Next</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Filter items">
            <button type="button" class="seg-btn" data-roadmap-filter="all" role="tab">All</button>
            <button type="button" class="seg-btn" data-roadmap-filter="now" role="tab">Working Today</button>
            <button type="button" class="seg-btn" data-roadmap-filter="next" role="tab">Coming Next</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">What works today vs. what’s next.</h2>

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
            Check locally. Spend AI wisely. Keep control.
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
          <button type="button" class="hud-btn" id="btn-copy-repo">Copy Repo Link</button>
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
        <button type="button" class="seg-btn ${!isVeriq ? "is-active" : ""}" data-prob-mode="typical" role="tab">Typical AI Editor</button>
        <button type="button" class="seg-btn ${isVeriq ? "is-active" : ""}" data-prob-mode="veriq" role="tab">With Veriq</button>
      </div>
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};">
        ${isVeriq ? "PRIVATE & LOCAL" : "SENDING DATA OUT"}
      </span>
    </div>

    <div>
      <div class="packet-big ${isVeriq ? "good" : "bad"}" id="packet-counter">${countText}</div>
      <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);margin-top:0.25rem;">
        ${isVeriq ? "Tracking signals sent · $0 basic scans" : "Background pings & unnecessary AI uploads"}
      </div>
    </div>

    <div class="swap-in" style="padding-top:0.85rem;border-top:1px solid var(--border-hairline);font-size:0.95rem;">
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};display:block;margin-bottom:0.25rem;">
        ${isVeriq ? "HOW VERIQ HELPS" : "THE PROBLEM"}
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
        <p style="font-size:0.9rem;color:var(--text-secondary);margin-top:0.35rem;">${s.sub}</p>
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
    }, idx * 750);
  });
}

function renderArchInspector() {
  const detail = document.getElementById("arch-detail");
  if (!detail) return;
  const node = ARCH_NODES[state.archNode] || ARCH_NODES.engine;
  detail.innerHTML = `
    <div class="swap-in">
      <div class="kicker"><span class="acc">${node.where}</span></div>
      <h3 style="font-family:var(--font-display);font-size:1.45rem;font-weight:800;margin-top:0.45rem;">${node.title}</h3>
      <p style="font-size:1rem;color:var(--text-primary);margin-top:0.55rem;line-height:1.5;">${node.role}</p>
    </div>
    <div class="swap-in" style="padding:1rem 1.15rem;border-radius:10px;background:var(--bg-elevated);border:1px solid var(--border-hairline);font-size:0.9rem;color:var(--text-secondary);">
      <strong style="display:block;color:var(--accent);font-family:var(--font-mono);font-size:0.75rem;margin-bottom:0.25rem;">IN PLAIN WORDS</strong>
      ${node.example}
    </div>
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
    traceTimer = setTimeout(tick, 650);
  };
  tick();
}

function renderProviderPanel() {
  const el = document.getElementById("provider-panel");
  if (!el) return;
  const p = AI_PROVIDERS[state.provider] || AI_PROVIDERS.gemini;

  el.innerHTML = `
    <article class="surface swap-in">
      <div>
        <div class="kicker"><span class="acc">${p.tag}</span></div>
        <h3 style="font-family:var(--font-display);font-size:1.55rem;font-weight:800;margin-top:0.35rem;">${p.label}</h3>
        <p style="font-size:0.96rem;color:var(--text-secondary);margin-top:0.35rem;">${p.role}</p>
      </div>
      <ul class="bullet-minimal">
        ${p.bullets.map(([head, detail]) => `<li><strong>${head}</strong><span>${detail}</span></li>`).join("")}
      </ul>
    </article>

    <article class="surface swap-in">
      <div>
        <div class="kicker"><span>${p.previewTitle}</span></div>
        <h3 style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;margin-top:0.35rem;">Simple Summary Card</h3>
      </div>
      <ul class="bullet-minimal">
        ${p.previewLines.map(([label, val]) => `<li><strong>${label}</strong><span style="font-size:0.86rem;color:var(--text-primary);">${val}</span></li>`).join("")}
      </ul>
    </article>
  `;

  document.querySelectorAll("[data-provider]").forEach((btn) => {
    const active = btn.dataset.provider === state.provider;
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
    <div class="seg-group" role="group" aria-label="Try privacy checks">
      ${PRIVACY_PROBES.map(
        (p) => `<button type="button" class="seg-btn ${p.id === state.privacyProbe ? "is-active" : ""}" data-probe="${p.id}">${p.label}</button>`
      ).join("")}
    </div>
    <div style="font-family:var(--font-mono);font-size:0.86rem;color:${toneColor};font-weight:600;">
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
          <span style="display:block;font-size:0.82rem;color:var(--text-secondary);margin-top:0.1rem;">${s.sub}</span>
        </span>
      </button>
    `;
  }).join("");
}

let editorAnimTimers = [];
function clearEditorTimers() {
  editorAnimTimers.forEach((t) => clearTimeout(t));
  editorAnimTimers = [];
}

function startEditorFixAnimation(label = "Gemini") {
  clearEditorTimers();
  state.demoTab = "sandbox";
  state.editorFixLabel = label;

  const targetLine = "  free(buf); // Fixed! Memory freed before returning";
  if (REDUCED_MOTION) {
    state.editorPhase = "fixed";
    state.editorTypedLine = targetLine;
    renderDemoViewer();
    return;
  }

  // Step 1: Thinking
  state.editorPhase = "thinking";
  state.editorTypedLine = "";
  renderDemoViewer();

  // Step 2: Typing out memory fix
  const t1 = setTimeout(() => {
    state.editorPhase = "fixing";
    let idx = 0;
    const typeNext = () => {
      if (idx <= targetLine.length) {
        state.editorTypedLine = targetLine.slice(0, idx);
        renderDemoViewer();
        idx += 2;
        editorAnimTimers.push(setTimeout(typeNext, 28));
      } else {
        state.editorPhase = "fixed";
        state.editorTypedLine = targetLine;
        renderDemoViewer();
      }
    };
    typeNext();
  }, 1150);

  editorAnimTimers.push(t1);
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
        Preview · ${shot.src}
      </div>
    `;
    return;
  }

  const phase = state.editorPhase;
  let bannerHtml = "";
  let rows = [];

  if (phase === "bug") {
    bannerHtml = `<span>BUG FOUND · Memory leak in server.cpp (line 13)</span><span>Offline Check</span>`;
    rows = [
      [11, "char* buf = (char*)malloc(256);", ""],
      [12, "if (!ready) {", ""],
      [13, "  // Bug! Returns early without freeing memory", "bug"],
      [14, "  return -1;", "bug"],
      [15, "}", ""],
    ];
  } else if (phase === "thinking") {
    bannerHtml = `<span>${state.editorFixLabel} is thinking<span class="thinking-dots"><i></i><i></i><i></i></span></span><span>Reading lines 11–15</span>`;
    rows = [
      [11, "char* buf = (char*)malloc(256);", "scanning"],
      [12, "if (!ready) {", "scanning"],
      [13, "  // Analyzing early return memory path...", "scanning"],
      [14, "  return -1;", "scanning"],
      [15, "}", "scanning"],
    ];
  } else if (phase === "fixing") {
    bannerHtml = `<span>Fixing memory bug<span class="thinking-dots"><i></i><i></i><i></i></span></span><span>Writing safe patch</span>`;
    rows = [
      [11, "char* buf = (char*)malloc(256);", ""],
      [12, "if (!ready) {", ""],
      [13, `${state.editorTypedLine}<span class="typing-cursor"></span>`, "typing"],
      [14, "  return -1;", ""],
      [15, "}", ""],
    ];
  } else {
    bannerHtml = `<span>FIXED · Memory bug solved by ${state.editorFixLabel}!</span><span>0 leaks · Saved</span>`;
    rows = [
      [11, "char* buf = (char*)malloc(256);", ""],
      [12, "if (!ready) {", ""],
      [13, "  free(buf); // Fixed! Memory freed before returning", "ok"],
      [14, "  return -1;", "ok"],
      [15, "}", ""],
    ];
  }

  const busy = phase === "thinking" || phase === "fixing";
  viewer.innerHTML = `
    <div class="editor-sim">
      <div class="demo-viewer-bar">
        <span>Veriq Editor · server.cpp</span>
        <span>${phase === "fixed" ? "Saved to disk" : "Problems: " + (phase === "fixed" ? "0" : "1")}</span>
      </div>
      <div class="editor-status-banner ${phase}">${bannerHtml}</div>
      <div style="padding:0.95rem;display:flex;flex-direction:column;gap:0.9rem;justify-content:space-between;flex:1;">
        <div style="background:#030305;border:1px solid var(--border-hairline);border-radius:8px;padding:0.65rem 0.45rem;">
          ${rows.map(([n, txt, cls]) => `<div class="diff-row ${cls}"><span>${n}</span><span>${txt}</span></div>`).join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button type="button" class="hud-btn accent" data-sandbox-fix="Gemini" ${busy ? "disabled" : ""}>Fix Memory Bug with Gemini</button>
          <button type="button" class="hud-btn" data-sandbox-fix="Offline Rule" ${busy ? "disabled" : ""}>Fix Free (Offline)</button>
          <button type="button" class="hud-btn" data-sandbox-reset="1">Reset</button>
        </div>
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
      <span style="color:var(--text-secondary);font-size:0.94rem;">${d.summary}</span>
      <span class="tag">${d.tag}</span>
    </button>
  `
  ).join("");

  const active = ENGINEERING_DECISIONS.find((d) => d.id === state.decisionId) || ENGINEERING_DECISIONS[0];
  insp.innerHTML = `
    <div class="surface swap-in">
      <div class="kicker"><span class="acc">Why It Matters</span></div>
      <p style="font-size:0.96rem;color:var(--text-primary);">${active.why}</p>
    </div>
    <div class="surface swap-in">
      <div class="kicker"><span>How It Looks</span></div>
      <p style="font-family:var(--font-mono);font-size:0.84rem;color:var(--text-secondary);">${active.example}</p>
    </div>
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
        <div class="kicker"><span style="color:var(--sev-warn);font-weight:600;">Coming Next</span></div>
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

/* Crab Agents Eating Bugs Overlay */
const bugs = [];
let crabs = [];
let crabRaf = null;

function spawnBug(x, y) {
  if (!state.crabsOn || !els.fx || bugs.length >= 8) return;
  const el = document.createElement("div");
  el.className = "bug";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><use href="#bug"/></svg>';
  els.fx.appendChild(el);
  bugs.push({ el, x, y, claimed: false, gone: false });
}

function releaseSwarm(count = 6) {
  if (!state.crabsOn) toggleCrabs(true);
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i = 0; i < count; i++) {
    spawnBug(w * (0.14 + Math.random() * 0.72), h * (0.18 + Math.random() * 0.56));
  }
}

function setupCrabs() {
  if (!els.fx) return;
  const roles = [
    { name: "reviewer", color: "#ff6a3d" },
    { name: "evaluator", color: "#5eead4" },
    { name: "fixer", color: "#a48fff" },
  ];

  crabs = roles.map((r, i) => {
    const el = document.createElement("div");
    el.className = "crab";
    el.style.color = r.color;
    el.innerHTML = `<svg class="crab-svg" viewBox="0 0 64 48"><use href="#crab"/></svg><span class="crab-label">${r.name}</span>`;
    els.fx.appendChild(el);
    return {
      el,
      svg: el.querySelector(".crab-svg"),
      x: window.innerWidth * (0.28 + i * 0.22),
      y: window.innerHeight - 72,
      homeX: 0.28 + i * 0.22,
      target: null,
      chompTicks: 0,
    };
  });

  setInterval(() => {
    if (state.crabsOn && bugs.length < 3 && !document.hidden) {
      spawnBug(window.innerWidth * (0.12 + Math.random() * 0.76), window.innerHeight * (0.18 + Math.random() * 0.55));
    }
  }, 3400);

  function tick(now) {
    if (!state.crabsOn) {
      crabRaf = null;
      return;
    }

    const baseLine = window.innerHeight - 72;
    crabs.forEach((c, idx) => {
      if (!c.target || c.target.gone) {
        c.target = bugs.find((b) => !b.claimed && !b.gone) || null;
        if (c.target) c.target.claimed = true;
      }

      const idleX = window.innerWidth * c.homeX + Math.sin(now / 1200 + idx * 2) * 28;
      const tx = c.target ? c.target.x : idleX;
      const ty = c.target ? c.target.y + 18 : baseLine;
      const dx = tx - c.x;
      const dy = ty - c.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        const speed = c.target ? 3.5 : 1.4;
        c.x += (dx / dist) * Math.min(speed, dist);
        c.y += (dy / dist) * Math.min(speed, dist);
        c.el.classList.add("walk");
        c.el.classList.remove("snip");
        if (c.svg) c.svg.style.transform = dx < -1 ? "scaleX(-1)" : "";
      } else {
        c.el.classList.remove("walk");
        if (c.target) {
          c.el.classList.add("snip");
          c.chompTicks++;
          if (c.chompTicks > 34) {
            const eaten = c.target;
            eaten.gone = true;
            eaten.el.classList.add("squashed");
            setTimeout(() => {
              eaten.el.remove();
              const pos = bugs.indexOf(eaten);
              if (pos !== -1) bugs.splice(pos, 1);
            }, 380);
            c.target = null;
            c.chompTicks = 0;
            state.bugsSquashed += 1;
            syncCrabButton();
          }
        }
      }

      c.el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
    });

    crabRaf = requestAnimationFrame(tick);
  }

  syncCrabButton();
  if (state.crabsOn) {
    els.fx.style.display = "";
    crabRaf = requestAnimationFrame(tick);
  } else {
    els.fx.style.display = "none";
  }

  return () => {
    if (state.crabsOn && !crabRaf) {
      crabRaf = requestAnimationFrame(tick);
    }
  };
}

let resumeCrabs = null;

function syncCrabButton() {
  if (!els.btnCrabs) return;
  if (!state.crabsOn) {
    els.btnCrabs.textContent = "Crabs off (C)";
    els.btnCrabs.classList.remove("is-active");
  } else {
    els.btnCrabs.textContent = state.bugsSquashed > 0 ? `Crabs on · ${state.bugsSquashed} fixed (C)` : "Crabs on (C)";
    els.btnCrabs.classList.add("is-active");
  }
}

function toggleCrabs(force) {
  const next = typeof force === "boolean" ? force : !state.crabsOn;
  state.crabsOn = next;
  if (els.fx) els.fx.style.display = next ? "" : "none";
  syncCrabButton();
  if (next && resumeCrabs) resumeCrabs();
}

/* Slide 1 Particle Lattice Canvas */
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
  const COUNT = 50;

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

/* Slide 2 Packet Stream Canvas */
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
  resumeCrabs = setupCrabs();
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
      startEditorFixAnimation(fixBtn.dataset.sandboxFix);
      return;
    }

    if (e.target.closest("[data-sandbox-reset]")) {
      clearEditorTimers();
      state.editorPhase = "bug";
      state.editorTypedLine = "";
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
      if (act === "swarm") releaseSwarm(6);
      return;
    }

    if (e.target.closest("#btn-copy-repo")) {
      const btn = document.getElementById("btn-copy-repo");
      try {
        await navigator.clipboard.writeText("https://github.com/apilbhandarimss/Veriq");
        if (btn) {
          btn.textContent = "Copied URL";
          setTimeout(() => {
            btn.textContent = "Copy Repo Link";
          }, 1800);
        }
      } catch {
        if (btn) btn.textContent = "github.com/apilbhandarimss/Veriq";
      }
      return;
    }

    // Click empty slide space to drop a bug for the crabs!
    if (!e.target.closest("button, a, .surface, .packet-monitor, .arch-diagram, .arch-detail, .demo-viewer, .qr-card")) {
      spawnBug(e.clientX, e.clientY);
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

  if (els.btnCrabs) {
    els.btnCrabs.addEventListener("click", () => toggleCrabs());
  }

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
    if (e.key === "c" || e.key === "C") {
      e.preventDefault();
      toggleCrabs();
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
