import {
  PROBLEM_ITEMS,
  SOLUTION_STATS,
  SOLUTION_STEPS,
  ARCH_NODES,
  AI_PROVIDERS,
  PRIVACY_MODES,
  PRIVACY_PROBES,
  CODEBASE_FILES,
  DEMO_SHOTS,
  EXTENSIONS_SLIDE_DATA,
  ENGINEERING_DECISIONS,
  ROADMAP_NOW,
  ROADMAP_NEXT,
  CREDITS,
  SLIDES_META,
  SPEAKER_NOTES,
} from "./slides.js";
import { QR_CODE_DATA_URI } from "./qr-data.js";
import { exportPresentationPptx } from "./pptx-export.js";
import { exportPresentationPdf } from "./pdf-export.js";

const TOTAL_SLIDES = 11;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CRAB_SVG_HTML = `
  <svg class="crab-svg" viewBox="0 0 64 48" aria-hidden="true">
    <g fill="currentColor" stroke="currentColor">
      <g class="crab-leg" stroke-width="3" stroke-linecap="round" fill="none">
        <path d="M16 30L5 36M17 35L8 44M48 30L59 36M47 35L56 44" />
      </g>
      <ellipse cx="32" cy="30" rx="19" ry="12" stroke="none" />
      <g class="crab-claw"><circle cx="10" cy="17" r="7" stroke="none" /></g>
      <g class="crab-claw"><circle cx="54" cy="17" r="7" stroke="none" /></g>
      <path d="M18 24L11 20M46 24L53 20" stroke-width="3" />
      <path d="M27 20V13M37 20V13" stroke-width="2" />
      <circle cx="27" cy="12" r="3.5" fill="#fff" stroke="none" />
      <circle cx="37" cy="12" r="3.5" fill="#fff" stroke="none" />
      <circle cx="27" cy="12" r="1.5" fill="#111" stroke="none" />
      <circle cx="37" cy="12" r="1.5" fill="#111" stroke="none" />
    </g>
  </svg>`;

const BUG_SVG_HTML = `
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
    <g fill="currentColor">
      <ellipse cx="12" cy="14" rx="5" ry="6.5" />
      <circle cx="12" cy="6" r="3" />
    </g>
    <path d="M3 9l4 3M3 15l4-1M3 21l4-4M21 9l-4 3M21 15l-4-1M21 21l-4-4" stroke="currentColor" stroke-width="1.6" fill="none" />
  </svg>`;

const state = {
  index: 0,
  problemId: "telemetry",
  problemMode: "typical",
  packetCount: 142,
  solutionLayer: "compiler",
  simulatingPipeline: false,
  archNode: "engine",
  tracedArchNode: null,
  provider: "gemini",
  privacyMode: "offline",
  privacyProbe: "disk",
  // Slide 7 ("See It Work") state
  demoTab: "live", // "live" | "edit" | "preview"
  demoShotId: "py",
  activeFileId: "server",
  fileStates: {
    server: "bug",
    database: "bug",
    config: "bug",
    auth: "bug",
  },
  customSnippets: Object.fromEntries(CODEBASE_FILES.map((f) => [f.id, f.bugCode])),
  editorPhase: "bug", // "bug" | "scanning" | "thinking" | "fixing" | "fixed"
  scanningFileName: "",
  editorTypedLine: "",
  // Slide 8 ("Extensions, instructions.md & More") state
  extTab: "extensions", // "extensions" | "instructions" | "features"
  extTheme: "obsidian",
  instRuleId: "malloc",
  extraFeatId: "runner",
  customRuleEnabled: true,
  decisionId: "multipass",
  roadmapFilter: "all",
  crabsOn: true,
  bugsSquashed: 0,
  notesOpen: false,
  overviewOpen: false,
  shortcutsOpen: false,
  qrOpen: false,
  hasServerExport: false,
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
  qrModal: document.getElementById("qr-modal"),
  btnCloseQr: document.getElementById("btn-close-qr"),
  fx: document.getElementById("fx"),
};

function pad2(n) {
  return String(n).padStart(2, "0");
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
          <button type="button" class="cta-ghost" data-action="jump-see-work">See It Work</button>
          <button type="button" class="cta-ghost" data-action="swarm">Drop More Bugs</button>
        </div>

        <p class="anim" style="--d:4;font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);margin-top:0.25rem;">
          Click anywhere empty to drop a bug — watch our crab agents eat &amp; fix it.
        </p>
      </div>
    </section>
    `,

    // Slide 2: The Problem (Compared against Other Editors)
    `
    <section class="slide" data-slide="1" aria-label="Slide 2: The Problem">
      <canvas class="bg-canvas" id="problem-canvas" aria-hidden="true"></canvas>
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">02</span>
          <span aria-hidden="true">·</span>
          <span>The Problem</span>
        </div>
        <h2 class="headline anim" style="--d:1">Why other editors slow developers down.</h2>

        <div class="problem-stage anim" style="--d:2">
          <div class="strikelist" id="problem-list"></div>
          <aside class="packet-monitor" id="problem-monitor" aria-live="polite"></aside>
        </div>
      </div>
    </section>
    `,

    // Slide 3: The Solution + Verified Numbers
    `
    <section class="slide" data-slide="2" aria-label="Slide 3: The Solution">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">03</span>
          <span aria-hidden="true">·</span>
          <span>The Solution</span>
        </div>
        <h2 class="headline anim" style="--d:1">Run locally first. Use AI only when needed.</h2>

        <div class="stat-strip anim" style="--d:2">
          ${SOLUTION_STATS.map(
            (st) => `
            <div class="stat-cell">
              <div class="stat-num">${st.num}</div>
              <div class="stat-lbl">${st.label}</div>
            </div>`
          ).join("")}
        </div>

        <div class="pipeline-rail anim" style="--d:3" id="pipeline-rail"></div>

        <div class="pipe-live-bar anim" style="--d:4">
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
          <div class="arch-diagram" role="group" aria-label="Interactive Veriq diagram">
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
                <span>Free offline rules + SHA-256 file cache</span>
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

    // Slide 5: AI Choice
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
            <button type="button" class="seg-btn" data-privacy="offline" role="tab">Offline Mode ($0)</button>
            <button type="button" class="seg-btn" data-privacy="cloud" role="tab">Cloud AI Mode</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Your code stays on your laptop.</h2>

        <div class="shield-grid anim" style="--d:2" id="shield-grid" aria-live="polite"></div>

        <div class="controls-bar anim" style="--d:3" id="probe-bar" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 7: SEE IT WORK (Whole-codebase scan + Copy/Type Live Preview + Gemini Fix)
    `
    <section class="slide" data-slide="6" aria-label="Slide 7: See It Work">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">07</span>
            <span aria-hidden="true">·</span>
            <span>See It Work</span>
          </div>
          <div style="display:flex;gap:0.65rem;align-items:center;flex-wrap:wrap;">
            <div class="seg-group" role="tablist" aria-label="See it work modes">
              <button type="button" class="seg-btn" data-demo-tab="live" role="tab">Whole-Codebase Fix</button>
              <button type="button" class="seg-btn" data-demo-tab="edit" role="tab">Copy / Type Code</button>
              <button type="button" class="seg-btn" data-demo-tab="preview" role="tab">Screenshots</button>
            </div>
            <button type="button" class="hud-btn" data-action="swarm">Drop Bugs</button>
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Watch AI scan the whole codebase &amp; fix it.</h2>

        <div class="see-work-grid anim" style="--d:2">
          <div class="repo-tree" id="repo-tree"></div>
          <div class="demo-viewer" id="demo-viewer"></div>
        </div>
      </div>
    </section>
    `,

    // Slide 8: Custom Extensions, instructions.md & More Features
    `
    <section class="slide" data-slide="7" aria-label="Slide 8: Extensions, instructions.md and More">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">08</span>
            <span aria-hidden="true">·</span>
            <span>Extensions &amp; Rules</span>
          </div>
          <div class="seg-group" role="tablist" aria-label="Explore extensions, instructions.md, and features">
            ${EXTENSIONS_SLIDE_DATA.tabs
              .map(
                (t) => `<button type="button" class="seg-btn" data-ext-tab="${t.id}" role="tab">${t.label}</button>`
              )
              .join("")}
          </div>
        </div>

        <h2 class="headline anim" style="--d:1">Custom extensions, instructions.md &amp; built-in tools.</h2>

        <div class="ai-split anim" style="--d:2" id="extensions-panel" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 9: Design Choices
    `
    <section class="slide" data-slide="8" aria-label="Slide 9: Smart Design Choices">
      <div class="slide-inner">
        <div class="kicker anim" style="--d:0">
          <span class="acc">09</span>
          <span aria-hidden="true">·</span>
          <span>Design Choices</span>
        </div>
        <h2 class="headline anim" style="--d:1">Why we built it this way.</h2>

        <div class="eng-rows anim" style="--d:2" id="eng-rows"></div>

        <div class="ai-split anim" style="--d:3" id="eng-inspector" aria-live="polite"></div>
      </div>
    </section>
    `,

    // Slide 10: Today & Next
    `
    <section class="slide" data-slide="9" aria-label="Slide 10: Today and Next">
      <div class="slide-inner">
        <div class="controls-bar anim" style="--d:0">
          <div class="kicker">
            <span class="acc">10</span>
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

    // Slide 11: Closing & Credits ONLY HERE
    `
    <section class="slide" data-slide="10" aria-label="Slide 11: Closing and Credits">
      <div class="slide-inner closing-grid">
        <div>
          <div class="kicker anim" style="--d:0">
            <span class="acc">11</span>
            <span aria-hidden="true">·</span>
            <span>Agents of Change: Buildathon · DevFest Nepal 2026</span>
          </div>
          <h2 class="hero-brand anim" style="--d:1; margin-top: 0.3rem; font-size: clamp(2.5rem, 5.2vw, 4.6rem);">VERIQ<span>.</span></h2>
          <p class="subhead anim" style="--d:2; margin-top: 0.5rem;">
            Check locally. Spend AI wisely. Keep control.
          </p>

          <div class="anim" style="--d:3; margin-top: 1.15rem;">
            <div class="kicker"><span class="acc">Credits</span></div>
            <div class="credits-grid">
              ${CREDITS.map((name) => `<div class="credit-name">${name}</div>`).join("")}
            </div>
          </div>

          <div class="cta-row anim" style="--d:4; margin-top: 1.25rem;">
            <a href="https://github.com/apilbhandarimss/Veriq" target="_blank" rel="noopener noreferrer" class="cta-primary">
              <span>GitHub</span>
              <span aria-hidden="true">&nearr;</span>
            </a>
            <button type="button" class="cta-ghost" data-action="download-pdf">Download PDF (36 Pages)</button>
            <button type="button" class="cta-ghost" data-action="download-pptx">Download PPTX (36 Slides)</button>
            <button type="button" class="cta-ghost" data-action="restart-deck">Restart</button>
            <a href="../" class="cta-ghost">Project Site</a>
          </div>
        </div>

        <aside class="qr-card anim" style="--d:3" aria-label="GitHub repository QR code">
          <button type="button" class="qr-frame" id="btn-zoom-qr" title="Click to enlarge QR code for scanning">
            <img
              src="${QR_CODE_DATA_URI}"
              alt="Scan QR code to open Veriq on GitHub"
              class="qr-img"
            />
          </button>
          <div style="font-family:var(--font-mono);font-size:0.78rem;">github.com/apilbhandarimss/Veriq</div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="hud-btn accent" id="btn-enlarge-qr">Enlarge QR</button>
            <button type="button" class="hud-btn" id="btn-copy-repo">Copy Link</button>
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Scan to open repo · Questions welcome</div>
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
      <div class="seg-group" role="tablist" aria-label="Compare editors">
        <button type="button" class="seg-btn ${!isVeriq ? "is-active" : ""}" data-prob-mode="typical" role="tab">Other Editors</button>
        <button type="button" class="seg-btn ${isVeriq ? "is-active" : ""}" data-prob-mode="veriq" role="tab">With Veriq</button>
      </div>
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};">
        ${isVeriq ? "PRIVATE & LOCAL" : "SENDING DATA OUT"}
      </span>
    </div>

    <div>
      <div class="packet-big ${isVeriq ? "good" : "bad"}" id="packet-counter">${countText}</div>
      <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);margin-top:0.25rem;">
        ${isVeriq ? "Tracking pings sent · $0 offline scans" : "Telemetry pings & unnecessary whole-file uploads"}
      </div>
    </div>

    <div class="swap-in" style="padding-top:0.85rem;border-top:1px solid var(--border-hairline);font-size:0.95rem;">
      <span style="font-family:var(--font-mono);font-size:0.74rem;color:${isVeriq ? "var(--sev-ok)" : "var(--sev-critical)"};display:block;margin-bottom:0.25rem;">
        ${isVeriq ? "HOW VERIQ HELPS" : "OTHER EDITORS"}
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
    }, idx * 700);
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
    traceTimer = setTimeout(tick, 620);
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

/* Slide 7: See It Work (Whole-Codebase AI Sweep + Editable Copy/Type Preview) */
let codebaseTimers = [];
function clearCodebaseTimers() {
  codebaseTimers.forEach((t) => clearTimeout(t));
  codebaseTimers = [];
}

function inspectTypedCode(text) {
  if (/AKIA[A-Z0-9]{8,}|password\s*=|api_key\s*=/i.test(text)) return "Secret Shield caught an exposed secret ($0)!";
  if (/malloc\(|strcpy\(/.test(text) && !/free\(/.test(text)) return "Memory Guard caught an unfreed malloc() ($0)!";
  if (/f["']SELECT.*\{/i.test(text)) return "Python Guard caught unsafe SQL string ($0)!";
  if (/catch\s*\([^)]*\)\s*\{\s*(\/\/.*)?\s*\}/.test(text)) return "Quality Guard caught an empty catch block!";
  return "Clean snippet · 0 static issues ($0)";
}

function renderRepoTree() {
  const tree = document.getElementById("repo-tree");
  if (!tree) return;

  const fixedCount = Object.values(state.fileStates).filter((v) => v === "fixed").length;
  tree.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.2rem;">
      <span class="kicker"><span class="acc">Project Files</span></span>
      <span style="font-family:var(--font-mono);font-size:0.72rem;color:${fixedCount === 4 ? "var(--sev-ok)" : "var(--text-secondary)"};">
        ${fixedCount}/4 clean
      </span>
    </div>
    ${CODEBASE_FILES.map((f) => {
      const st = state.fileStates[f.id];
      const cls = st === "scanning" ? "is-scanning" : st === "fixed" ? "is-fixed" : "has-bug";
      const badge = st === "scanning" ? "Scanning..." : st === "fixed" ? "Fixed ✓" : "Bug";
      const selected = state.activeFileId === f.id ? "is-selected" : "";
      return `
        <button type="button" class="repo-file ${cls} ${selected}" data-repo-file="${f.id}">
          <span>
            <strong style="display:block;color:var(--text-primary);">${f.name}</strong>
            <span style="display:block;font-size:0.7rem;color:var(--text-secondary);margin-top:0.1rem;">${st === "fixed" ? "Clean & saved" : f.issue}</span>
          </span>
          <span class="repo-status">${badge}</span>
        </button>
      `;
    }).join("")}
    <div style="margin-top:auto;padding-top:0.5rem;font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);">
      Click any file or run whole-codebase fix &rarr;
    </div>
  `;
}

function startWholeCodebaseFix() {
  clearCodebaseTimers();
  state.demoTab = "live";
  state.editorPhase = "scanning";
  state.fileStates = { server: "bug", database: "bug", config: "bug", auth: "bug" };

  const order = CODEBASE_FILES.map((f) => f.id);
  const stepMs = 460;

  // Sweep across every file in the codebase
  order.forEach((fid, idx) => {
    codebaseTimers.push(
      setTimeout(() => {
        if (idx > 0) state.fileStates[order[idx - 1]] = "bug";
        state.activeFileId = fid;
        state.fileStates[fid] = "scanning";
        state.scanningFileName = CODEBASE_FILES[idx].name;
        renderRepoTree();
        renderDemoViewer();
        if (idx === 0) {
          requestAnimationFrame(() => spawnEditorMiddleBugs());
        }
      }, idx * stepMs)
    );
  });

  // Focus on server.cpp and show "Gemini is thinking..."
  const thinkAt = order.length * stepMs + 120;
  codebaseTimers.push(
    setTimeout(() => {
      state.activeFileId = "server";
      state.fileStates = { server: "scanning", database: "bug", config: "bug", auth: "bug" };
      state.editorPhase = "thinking";
      renderRepoTree();
      renderDemoViewer();
    }, thinkAt)
  );

  // Type out the memory fix line-by-line, then flip all 4 files to fixed!
  const fixAt = thinkAt + 1150;
  const targetLine = CODEBASE_FILES[0].typedFixLine;
  codebaseTimers.push(
    setTimeout(() => {
      state.editorPhase = "fixing";
      let pos = 0;
      const typeStep = () => {
        if (pos <= targetLine.length) {
          state.editorTypedLine = targetLine.slice(0, pos);
          renderDemoViewer();
          pos += 3;
          codebaseTimers.push(setTimeout(typeStep, 28));
        } else {
          state.editorPhase = "fixed";
          state.fileStates = { server: "fixed", database: "fixed", config: "fixed", auth: "fixed" };
          CODEBASE_FILES.forEach((f) => {
            state.customSnippets[f.id] = f.fixedCode;
          });
          clearEditorMiddleBugs();
          renderRepoTree();
          renderDemoViewer();
        }
      };
      typeStep();
    }, fixAt)
  );
}

function resetCodebaseDemo() {
  clearCodebaseTimers();
  clearEditorMiddleBugs();
  state.editorPhase = "bug";
  state.editorTypedLine = "";
  state.fileStates = { server: "bug", database: "bug", config: "bug", auth: "bug" };
  CODEBASE_FILES.forEach((f) => {
    state.customSnippets[f.id] = f.bugCode;
  });
  renderRepoTree();
  renderDemoViewer();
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

  const file = CODEBASE_FILES.find((f) => f.id === state.activeFileId) || CODEBASE_FILES[0];

  // Editable Copy / Type live code tab
  if (state.demoTab === "edit") {
    const currentCode = state.customSnippets[file.id] ?? file.bugCode;
    const isFixed = state.fileStates[file.id] === "fixed";
    const findingMsg = inspectTypedCode(currentCode);

    viewer.innerHTML = `
      <div class="editor-sim">
        <div class="demo-viewer-bar">
          <span>Editable Preview · ${file.name} (Type or paste code!)</span>
          <button type="button" class="hud-link" id="btn-copy-snippet">Copy Code</button>
        </div>
        <div class="editor-status-banner ${isFixed ? "fixed" : "bug"}" id="live-edit-banner">
          <span>${findingMsg}</span>
          <span>Live Check</span>
        </div>
        <div style="padding:0.85rem;display:flex;flex-direction:column;gap:0.75rem;flex:1;justify-content:space-between;">
          <textarea class="live-code-input" id="live-code-input" spellcheck="false" aria-label="Editable code preview">${escapeHtml(currentCode)}</textarea>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="hud-btn accent" id="btn-run-codebase-fix">Scan &amp; Fix Whole Codebase</button>
            <button type="button" class="hud-btn" id="btn-reset-codebase">Reset Files</button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  // Whole-Codebase Animated Fix tab
  const phase = state.editorPhase;
  const isFixed = state.fileStates[file.id] === "fixed" || phase === "fixed";
  const busy = phase === "scanning" || phase === "thinking" || phase === "fixing";

  let bannerClass = isFixed ? "fixed" : "bug";
  let bannerLeft = isFixed ? `FIXED · ${file.name} is clean!` : `4 issues across codebase · Ready to fix`;
  let bannerRight = isFixed ? "Saved to disk" : "Click below to watch";

  if (phase === "scanning") {
    bannerClass = "thinking";
    bannerLeft = `Scanning whole codebase: checking ${state.scanningFileName}<span class="thinking-dots"><i></i><i></i><i></i></span>`;
    bannerRight = "$0 Offline Rules";
  } else if (phase === "thinking") {
    bannerClass = "thinking";
    bannerLeft = `Gemini is thinking about ${file.name}<span class="thinking-dots"><i></i><i></i><i></i></span>`;
    bannerRight = "Reading context";
  } else if (phase === "fixing") {
    bannerClass = "fixing";
    bannerLeft = `Fixing memory bug &amp; securing codebase<span class="thinking-dots"><i></i><i></i><i></i></span>`;
    bannerRight = "Typing safe patch";
  } else if (phase === "fixed") {
    bannerClass = "fixed";
    bannerLeft = `FIXED! All 4 codebase files patched cleanly.`;
    bannerRight = "0 leaks · Saved";
  }

  let rows = [];
  if (phase === "fixing") {
    rows = [
      [1, "char* buf = (char*)malloc(256);", ""],
      [2, "if (!ready) {", ""],
      [3, `${state.editorTypedLine}<span class="typing-cursor"></span>`, "typing"],
      [4, "  return -1;", ""],
      [5, "}", ""],
    ];
  } else {
    const codeText = isFixed ? file.fixedCode : file.bugCode;
    const rawLines = codeText.split("\n");
    rows = rawLines.map((line, i) => {
      let cls = "";
      if (phase === "scanning" || phase === "thinking") cls = "scanning";
      else if (isFixed && /Fixed!/i.test(line)) cls = "ok";
      else if (!isFixed && /Bug:|Exposed|SELECT|Silently|return -1/.test(line)) cls = "bug";
      return [i + 1, escapeHtml(line), cls];
    });
  }

  viewer.innerHTML = `
    <div class="editor-sim">
      <div class="demo-viewer-bar">
        <span>Veriq Editor · ${file.name}</span>
        <button type="button" class="hud-link" id="btn-copy-snippet">Copy Code</button>
      </div>
      <div class="editor-status-banner ${bannerClass}">
        <span>${bannerLeft}</span>
        <span>${bannerRight}</span>
      </div>
      <div style="padding:0.9rem;display:flex;flex-direction:column;gap:0.85rem;justify-content:space-between;flex:1;">
        <div style="background:#030305;border:1px solid var(--border-hairline);border-radius:8px;padding:0.65rem 0.45rem;min-height:132px;">
          ${rows.map(([n, txt, cls]) => `<div class="diff-row ${cls}"><span>${n}</span><span>${txt}</span></div>`).join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button type="button" class="hud-btn accent" id="btn-run-codebase-fix" ${busy ? "disabled" : ""}>
            ${busy ? "AI Working..." : "Scan & Fix Whole Codebase"}
          </button>
          <button type="button" class="hud-btn" data-demo-tab="edit" ${busy ? "disabled" : ""}>Edit / Paste Code</button>
          <button type="button" class="hud-btn" id="btn-reset-codebase">Reset</button>
        </div>
      </div>
    </div>
  `;
}

function renderExtensionsSection() {
  const el = document.getElementById("extensions-panel");
  if (!el) return;

  document.querySelectorAll("[data-ext-tab]").forEach((btn) => {
    const active = btn.dataset.extTab === state.extTab;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  if (state.extTab === "extensions") {
    const ext = EXTENSIONS_SLIDE_DATA.extensions;
    const theme = ext.themes.find((t) => t.id === state.extTheme) || ext.themes[0];
    el.innerHTML = `
      <article class="surface swap-in">
        <div>
          <div class="kicker"><span class="acc">Extensions + Themes</span></div>
          <h3 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-top:0.3rem;">${ext.title}</h3>
          <p style="font-size:0.92rem;color:var(--text-secondary);margin-top:0.25rem;">${ext.sub}</p>
        </div>
        <ul class="bullet-minimal">
          ${ext.bullets.map(([h, d]) => `<li><strong>${h}</strong><span>${d}</span></li>`).join("")}
        </ul>
      </article>

      <article class="surface swap-in">
        <div class="kicker"><span>Try Theme &amp; Custom Rule</span></div>
        <div class="theme-swatch-row">
          ${ext.themes
            .map(
              (t) => `
            <button type="button" class="theme-chip ${t.id === state.extTheme ? "is-active" : ""}" data-ext-theme="${t.id}">
              <span class="theme-dot" style="background:${t.accent};"></span>
              <span>${t.label}</span>
            </button>`
            )
            .join("")}
        </div>
        <div style="border-radius:8px;border:1px solid var(--border-hairline);padding:0.75rem 0.9rem;background:${theme.bg};font-family:var(--font-mono);font-size:0.76rem;">
          <div style="display:flex;justify-content:space-between;color:${theme.accent};margin-bottom:0.35rem;">
            <span>Theme: ${theme.label}</span>
            <span>${theme.sample}</span>
          </div>
          <div style="color:#e4e1d8;">console.log("debug"); <span style="color:${state.customRuleEnabled ? "#ff5757" : "#716f6a"};">${
            state.customRuleEnabled ? "<- Flagged by Custom Rule ($0)" : "<- Rule paused"
          }</span></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;flex-wrap:wrap;">
          <span style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-secondary);">
            ${ext.sampleRule.name} (${ext.sampleRule.severity})
          </span>
          <button type="button" class="hud-btn ${state.customRuleEnabled ? "accent" : ""}" id="btn-toggle-custom-rule">
            ${state.customRuleEnabled ? "Rule Enabled" : "Enable Rule"}
          </button>
        </div>
      </article>
    `;
    return;
  }

  if (state.extTab === "instructions") {
    const inst = EXTENSIONS_SLIDE_DATA.instructions;
    const rule = inst.rules.find((r) => r.id === state.instRuleId) || inst.rules[0];
    el.innerHTML = `
      <article class="surface swap-in">
        <div>
          <div class="kicker"><span class="acc">Repo Rulebook</span></div>
          <h3 style="font-family:var(--font-display);font-size:1.35rem;font-weight:800;margin-top:0.3rem;">${inst.title}</h3>
          <p style="font-size:0.92rem;color:var(--text-secondary);margin-top:0.25rem;">${inst.sub}</p>
        </div>
        <ul class="bullet-minimal">
          ${inst.bullets.map(([h, d]) => `<li><strong>${h}</strong><span>${d}</span></li>`).join("")}
        </ul>
      </article>

      <article class="surface swap-in">
        <div class="kicker"><span>instructions.md (Click any rule)</span></div>
        <div class="ext-interactive-list">
          ${inst.rules
            .map(
              (r) => `
            <button type="button" class="ext-item-btn ${r.id === state.instRuleId ? "is-active" : ""}" data-inst-rule="${r.id}">
              <span style="font-family:var(--font-mono);font-size:0.76rem;">- ${r.level}: <strong>${escapeHtml(r.bad)}</strong> &rarr; ${escapeHtml(r.good)}</span>
              <span class="ext-tag">${r.level.toUpperCase()}</span>
            </button>`
            )
            .join("")}
        </div>
        <div style="padding:0.7rem 0.85rem;border-radius:8px;background:#030305;border:1px solid var(--border-hairline);font-family:var(--font-mono);font-size:0.76rem;">
          <div style="color:#ffb3b3;">Caught ($0): ${escapeHtml(rule.caught)}</div>
          <div style="color:var(--sev-ok);margin-top:0.25rem;">1-Click Fix: ${escapeHtml(rule.note)}</div>
        </div>
      </article>
    `;
    return;
  }

  const feats = EXTENSIONS_SLIDE_DATA.features;
  const activeFeat = feats.cards.find((c) => c.id === state.extraFeatId) || feats.cards[0];
  el.innerHTML = `
    <article class="surface swap-in">
      <div>
        <div class="kicker"><span class="acc">All Built-In Tools</span></div>
        <h3 style="font-family:var(--font-display);font-size:1.28rem;font-weight:800;margin-top:0.25rem;">${feats.title}</h3>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-top:0.2rem;">${feats.sub}</p>
      </div>
      <div class="feat-mini-grid">
        ${feats.cards
          .map(
            (c) => `
          <button type="button" class="ext-item-btn ${c.id === state.extraFeatId ? "is-active" : ""}" data-extra-feat="${c.id}">
            <strong style="font-size:0.82rem;">${c.name}</strong>
            <span class="ext-tag">${c.tag}</span>
          </button>`
          )
          .join("")}
      </div>
    </article>

    <article class="surface swap-in">
      <div class="kicker"><span class="acc">${activeFeat.tag}</span></div>
      <h3 style="font-family:var(--font-display);font-size:1.45rem;font-weight:800;">${activeFeat.name}</h3>
      <p style="font-size:0.98rem;color:var(--text-primary);line-height:1.5;">${activeFeat.summary}</p>
      <div style="margin-top:auto;padding:0.85rem 1rem;border-radius:8px;background:var(--bg-elevated);border:1px solid var(--border-hairline);font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">
        <strong style="display:block;color:var(--accent);font-size:0.7rem;margin-bottom:0.25rem;">IN PRACTICE</strong>
        ${activeFeat.example}
      </div>
    </article>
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

/* Crab Agents Eating Bugs Overlay (Corners by default; middle only on See It Work) */
const bugs = [];
let crabs = [];
let crabRaf = null;

function spawnBug(x, y, options = {}) {
  const { allowMiddle = false, kind = "corner", maxBugs = 7 } = options;
  if (!state.crabsOn || !els.fx || bugs.length >= maxBugs) return;
  const el = document.createElement("div");
  el.className = "bug";
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  el.innerHTML = BUG_SVG_HTML;
  els.fx.appendChild(el);
  bugs.push({ el, x, y, allowMiddle, kind, claimed: false, gone: false });
}

function getCornerSpot() {
  const w = Math.max(360, window.innerWidth);
  const h = Math.max(320, window.innerHeight);
  const corners = [
    { x: w * (0.045 + Math.random() * 0.065), y: 88 + Math.random() * 44 }, // top-left
    { x: w * (0.89 + Math.random() * 0.065), y: 88 + Math.random() * 44 }, // top-right
    { x: w * (0.045 + Math.random() * 0.075), y: h - 134 + Math.random() * 40 }, // bottom-left
    { x: w * (0.88 + Math.random() * 0.075), y: h - 134 + Math.random() * 40 }, // bottom-right
  ];
  return corners[Math.floor(Math.random() * corners.length)];
}

function spawnEditorMiddleBugs() {
  if (!state.crabsOn) toggleCrabs(true);
  clearEditorMiddleBugs();
  const viewer = document.getElementById("demo-viewer");
  const rect = viewer ? viewer.getBoundingClientRect() : null;
  if (rect && rect.width > 120 && rect.height > 120) {
    const spots = [
      { x: rect.left + rect.width * 0.34, y: rect.top + rect.height * 0.44 },
      { x: rect.left + rect.width * 0.56, y: rect.top + rect.height * 0.54 },
      { x: rect.left + rect.width * 0.72, y: rect.top + rect.height * 0.46 },
    ];
    spots.forEach((pt) => spawnBug(pt.x, pt.y, { allowMiddle: true, kind: "editor", maxBugs: 10 }));
    return;
  }
  const w = Math.max(360, window.innerWidth);
  const h = Math.max(320, window.innerHeight);
  for (let i = 0; i < 3; i++) {
    spawnBug(w * (0.45 + i * 0.1), h * (0.44 + (i % 2) * 0.08), {
      allowMiddle: true,
      kind: "editor",
      maxBugs: 10,
    });
  }
}

function clearEditorMiddleBugs() {
  for (let i = bugs.length - 1; i >= 0; i--) {
    const b = bugs[i];
    if (b.kind === "editor" && !b.gone) {
      b.gone = true;
      b.el.classList.add("squashed");
      setTimeout(() => {
        b.el.remove();
        const pos = bugs.indexOf(b);
        if (pos !== -1) bugs.splice(pos, 1);
      }, 360);
    }
  }
}

function releaseSwarm(count = 3) {
  if (!state.crabsOn) toggleCrabs(true);
  if (state.index === 6) {
    spawnEditorMiddleBugs();
    return;
  }
  for (let i = 0; i < count; i++) {
    const spot = getCornerSpot();
    spawnBug(spot.x, spot.y, { allowMiddle: false, kind: "corner" });
  }
}

function setupCrabs() {
  if (!els.fx) return () => {};
  const roles = [
    { name: "reviewer", color: "#ff6a3d", side: "left", homeX: 0.055, homeY: "bottom" },
    { name: "evaluator", color: "#5eead4", side: "right", homeX: 0.945, homeY: "top" },
    { name: "fixer", color: "#a48fff", side: "right", homeX: 0.945, homeY: "bottom" },
  ];

  const startW = Math.max(360, window.innerWidth);
  const startH = Math.max(320, window.innerHeight);

  crabs = roles.map((r) => {
    const el = document.createElement("div");
    el.className = "crab";
    el.style.color = r.color;
    el.innerHTML = `${CRAB_SVG_HTML}<span class="crab-label">${r.name}</span>`;
    els.fx.appendChild(el);
    return {
      el,
      svg: el.querySelector(".crab-svg"),
      x: startW * r.homeX,
      y: r.homeY === "top" ? 96 : startH - 94,
      side: r.side,
      homeX: r.homeX,
      homeY: r.homeY,
      target: null,
      chompTicks: 0,
    };
  });

  // Start quietly with just 1 corner bug
  const firstSpot = getCornerSpot();
  spawnBug(firstSpot.x, firstSpot.y, { allowMiddle: false, kind: "corner" });

  // Low-frequency ambient corner bug spawn (every 12s, max 1 bug at a time)
  setInterval(() => {
    if (
      state.crabsOn &&
      bugs.length === 0 &&
      !document.hidden &&
      !state.overviewOpen &&
      !state.shortcutsOpen &&
      !state.qrOpen
    ) {
      const spot = getCornerSpot();
      spawnBug(spot.x, spot.y, { allowMiddle: false, kind: "corner" });
    }
  }, 12000);

  function tick(now) {
    if (!state.crabsOn) {
      crabRaf = null;
      return;
    }

    const w = Math.max(360, window.innerWidth);
    const h = Math.max(320, window.innerHeight);

    crabs.forEach((c, idx) => {
      if (!c.target || c.target.gone) {
        c.target = null;
        let bestDist = Infinity;
        for (const b of bugs) {
          if (b.claimed || b.gone) continue;
          // Keep crabs in their corner/edge zones unless it's an editor fix or explicit click
          if (!b.allowMiddle) {
            const onLeft = b.x < w * 0.5;
            if ((c.side === "left" && !onLeft) || (c.side === "right" && onLeft)) continue;
          }
          const d = Math.hypot(b.x - c.x, b.y - c.y);
          if (d < bestDist) {
            bestDist = d;
            c.target = b;
          }
        }
        if (c.target) c.target.claimed = true;
      }

      const baseHomeY = c.homeY === "top" ? 96 : h - 94;
      const idleX = w * c.homeX + Math.sin(now / 1400 + idx * 2.1) * 14;
      const tx = c.target ? c.target.x : idleX;
      const ty = c.target ? c.target.y + 16 : baseHomeY;
      const dx = tx - c.x;
      const dy = ty - c.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        const speed = c.target ? (c.target.allowMiddle ? 4.4 : 3.2) : 1.3;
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
          if (c.chompTicks > 26) {
            const eaten = c.target;
            eaten.gone = true;
            eaten.el.classList.add("squashed");
            setTimeout(() => {
              eaten.el.remove();
              const pos = bugs.indexOf(eaten);
              if (pos !== -1) bugs.splice(pos, 1);
            }, 360);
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
  crabRaf = requestAnimationFrame(tick);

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

/* Lightweight Slide 1 Particle Canvas (pauses when away from Slide 1) */
let heroRaf = null;
function setupHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || REDUCED_MOTION) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  const pts = [];
  const COUNT = 32;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: 1.4 + Math.random() * 1.4,
        });
      }
    }
  }

  window.addEventListener("resize", resize);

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

      ctx.fillStyle = "rgba(164, 143, 255, 0.42)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 140) {
          ctx.strokeStyle = `rgba(164, 143, 255, ${(1 - dist / 140) * 0.14})`;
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

/* Lightweight Slide 2 Packet Stream Canvas */
let probRaf = null;
let packetTick = 0;
function setupProblemCanvas() {
  const canvas = document.getElementById("problem-canvas");
  if (!canvas || REDUCED_MOTION) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  const streaks = Array.from({ length: 18 }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: Math.random() * 440,
    speed: 1.5 + Math.random() * 1.6,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
        if (s.dist > 480) s.dist = 30;
        const x1 = cx + Math.cos(s.angle) * s.dist;
        const y1 = cy + Math.sin(s.angle) * s.dist;
        const x2 = cx + Math.cos(s.angle) * (s.dist + 16);
        const y2 = cy + Math.sin(s.angle) * (s.dist + 16);
        ctx.strokeStyle = "rgba(255, 87, 87, 0.22)";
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
      ctx.arc(cx, cy, 145, 0, Math.PI * 2);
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
  if (state.index === 6 && clamped !== 6) {
    clearEditorMiddleBugs();
  }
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
    state.qrOpen = false;
    els.overviewModal.hidden = true;
    if (els.qrModal) els.qrModal.hidden = true;
  }
  els.shortcutsModal.hidden = !next;
}

function toggleQrModal(force) {
  if (!els.qrModal) return;
  const next = typeof force === "boolean" ? force : !state.qrOpen;
  state.qrOpen = next;
  if (next) {
    state.overviewOpen = false;
    state.shortcutsOpen = false;
    els.overviewModal.hidden = true;
    els.shortcutsModal.hidden = true;
  }
  els.qrModal.hidden = !next;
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
    // Fullscreen can be blocked inside frames
  }
}

function syncFullscreenLabel() {
  els.fullscreenLabel.textContent = document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";
}

let exportingDeck = false;
function triggerDeckDownload(kind, btn) {
  if (exportingDeck) return;
  const labelEl = btn?.querySelector("span") || btn;
  const original = labelEl ? labelEl.textContent : "";

  // Synchronous native attachment download preserves user gesture inside iframes
  if (state.hasServerExport) {
    const ext = kind === "pdf" ? "pdf" : "pptx";
    const link = document.createElement("a");
    link.href = `/api/presentation/${ext}`;
    link.download = `Veriq-Presentation-Expanded.${ext}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (labelEl) {
      labelEl.textContent = `Downloading ${ext.toUpperCase()}...`;
      setTimeout(() => {
        labelEl.textContent = original;
      }, 2200);
    }
    return;
  }

  // Static GitHub Pages fallback (client-side Blob generation)
  exportingDeck = true;
  if (btn) btn.disabled = true;
  if (labelEl) labelEl.textContent = `Building ${kind.toUpperCase()}...`;
  const run = kind === "pdf" ? exportPresentationPdf() : exportPresentationPptx();
  run
    .then((count) => {
      if (labelEl) labelEl.textContent = `Saved (${count} pages)`;
    })
    .catch((err) => {
      if (labelEl) labelEl.textContent = "Export Failed";
      console.error(err);
    })
    .finally(() => {
      setTimeout(() => {
        if (labelEl && original) labelEl.textContent = original;
        if (btn) btn.disabled = false;
        exportingDeck = false;
      }, 2200);
    });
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
  fetch("/api/presentation/pdf", { method: "HEAD" })
    .then((r) => {
      if (r.ok) state.hasServerExport = true;
    })
    .catch(() => {});
  const qrModalImg = document.getElementById("qr-modal-img");
  if (qrModalImg) qrModalImg.src = QR_CODE_DATA_URI;
  els.viewport.innerHTML = buildSlideTemplates().join("");
  renderScrubber();
  renderProblemSection();
  renderSolutionSection();
  renderArchInspector();
  renderProviderPanel();
  renderPrivacyPanel();
  renderRepoTree();
  renderDemoViewer();
  renderExtensionsSection();
  renderEngineering();
  renderRoadmap();
  resumeHeroCanvas = setupHeroCanvas();
  resumeProblemCanvas = setupProblemCanvas();
  resumeCrabs = setupCrabs();
  syncDeckUi();

  els.viewport.addEventListener("input", (e) => {
    if (e.target.id === "live-code-input") {
      state.customSnippets[state.activeFileId] = e.target.value;
      const banner = document.getElementById("live-edit-banner");
      if (banner) {
        const msg = inspectTypedCode(e.target.value);
        const clean = msg.startsWith("Clean");
        banner.className = `editor-status-banner ${clean ? "fixed" : "bug"}`;
        banner.firstElementChild.textContent = msg;
      }
    }
  });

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

    const repoFileBtn = e.target.closest("[data-repo-file]");
    if (repoFileBtn) {
      state.activeFileId = repoFileBtn.dataset.repoFile;
      renderRepoTree();
      renderDemoViewer();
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

    if (e.target.closest("#btn-run-codebase-fix")) {
      startWholeCodebaseFix();
      return;
    }

    if (e.target.closest("#btn-reset-codebase")) {
      resetCodebaseDemo();
      return;
    }

    if (e.target.closest("#btn-copy-snippet")) {
      const btn = document.getElementById("btn-copy-snippet");
      const file = CODEBASE_FILES.find((f) => f.id === state.activeFileId) || CODEBASE_FILES[0];
      const txt =
        state.demoTab === "edit"
          ? state.customSnippets[file.id]
          : state.fileStates[file.id] === "fixed"
          ? file.fixedCode
          : file.bugCode;
      try {
        await navigator.clipboard.writeText(txt);
        if (btn) {
          btn.textContent = "Copied!";
          setTimeout(() => {
            btn.textContent = "Copy Code";
          }, 1500);
        }
      } catch {
        if (btn) btn.textContent = "Ready";
      }
      return;
    }

    const extTabBtn = e.target.closest("[data-ext-tab]");
    if (extTabBtn) {
      state.extTab = extTabBtn.dataset.extTab;
      renderExtensionsSection();
      return;
    }

    const extThemeBtn = e.target.closest("[data-ext-theme]");
    if (extThemeBtn) {
      state.extTheme = extThemeBtn.dataset.extTheme;
      renderExtensionsSection();
      return;
    }

    if (e.target.closest("#btn-toggle-custom-rule")) {
      state.customRuleEnabled = !state.customRuleEnabled;
      renderExtensionsSection();
      return;
    }

    const instRuleBtn = e.target.closest("[data-inst-rule]");
    if (instRuleBtn) {
      state.instRuleId = instRuleBtn.dataset.instRule;
      renderExtensionsSection();
      return;
    }

    const extraFeatBtn = e.target.closest("[data-extra-feat]");
    if (extraFeatBtn) {
      state.extraFeatId = extraFeatBtn.dataset.extraFeat;
      renderExtensionsSection();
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
      if (act === "jump-see-work") goToSlide(6);
      if (act === "restart-deck") goToSlide(0);
      if (act === "swarm") releaseSwarm(3);
      if (act === "download-pdf") triggerDeckDownload("pdf", actionBtn);
      if (act === "download-pptx") triggerDeckDownload("pptx", actionBtn);
      return;
    }

    if (e.target.closest("#btn-zoom-qr") || e.target.closest("#btn-enlarge-qr")) {
      toggleQrModal(true);
      return;
    }

    if (e.target.closest("#btn-copy-repo")) {
      const btn = document.getElementById("btn-copy-repo");
      try {
        await navigator.clipboard.writeText("https://github.com/apilbhandarimss/Veriq");
        if (btn) {
          btn.textContent = "Copied URL";
          setTimeout(() => {
            btn.textContent = "Copy Link";
          }, 1800);
        }
      } catch {
        if (btn) btn.textContent = "github.com/apilbhandarimss/Veriq";
      }
      return;
    }

    // Click empty space on any slide to drop a bug right there for the crabs!
    if (!e.target.closest("button, a, textarea, .surface, .packet-monitor, .arch-diagram, .arch-detail, .demo-viewer, .repo-tree, .qr-card")) {
      spawnBug(e.clientX, e.clientY, { allowMiddle: true, kind: "manual" });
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

  if (els.btnCloseQr && els.qrModal) {
    els.btnCloseQr.addEventListener("click", () => toggleQrModal(false));
    els.qrModal.addEventListener("click", (e) => {
      if (e.target === els.qrModal) toggleQrModal(false);
    });
  }

  els.btnNotes.addEventListener("click", () => toggleNotes());
  els.btnCloseNotes.addEventListener("click", () => toggleNotes(false));

  if (els.btnCrabs) {
    els.btnCrabs.addEventListener("click", () => toggleCrabs());
  }

  const btnDownloadPdf = document.getElementById("btn-download-pdf");
  if (btnDownloadPdf) {
    btnDownloadPdf.addEventListener("click", () => triggerDeckDownload("pdf", btnDownloadPdf));
  }

  const btnDownloadPptx = document.getElementById("btn-download-pptx");
  if (btnDownloadPptx) {
    btnDownloadPptx.addEventListener("click", () => triggerDeckDownload("pptx", btnDownloadPptx));
  }

  els.btnFullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreenLabel);

  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "Escape") {
      if (state.qrOpen) toggleQrModal(false);
      else if (state.overviewOpen) toggleOverview(false);
      else if (state.shortcutsOpen) toggleShortcuts(false);
      else if (state.notesOpen) toggleNotes(false);
      return;
    }

    if (state.overviewOpen || state.shortcutsOpen || state.qrOpen) return;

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
