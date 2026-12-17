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
  SPEAKER_NOTES,
} from "./slides.js";
import { QR_CODE_DATA_URI } from "./qr-data.js";

const PAL = {
  bg: "08080B",
  surface: "111117",
  elevated: "181822",
  code: "050508",
  border: "242430",
  borderStrong: "3A3A4D",
  text: "F4F1EA",
  secondary: "A7A49D",
  muted: "716F6A",
  accent: "A48FFF",
  accentInk: "120E21",
  crit: "FF5757",
  critBg: "251215",
  warn: "F59E0B",
  ok: "34D399",
  okBg: "0E231C",
  white: "FFFFFF",
};

const FONT_HEAD = "Arial";
const FONT_BODY = "Arial";
const FONT_MONO = "Courier New";

async function loadImageAsDataUri(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function baseSlide(pptx, kicker, title, slideIndex, totalRef) {
  const s = pptx.addSlide();
  s.background = { color: PAL.bg };

  // Subtle top bar accent strip
  s.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.05,
    fill: { color: PAL.accent },
    line: { color: PAL.accent, width: 0 },
  });

  // Top header kicker + footer branding
  s.addText(kicker.toUpperCase(), {
    x: 0.65,
    y: 0.32,
    w: 9.5,
    h: 0.32,
    fontFace: FONT_MONO,
    fontSize: 11,
    bold: true,
    color: PAL.accent,
  });

  if (title) {
    s.addText(title, {
      x: 0.65,
      y: 0.68,
      w: 12.0,
      h: 0.72,
      fontFace: FONT_HEAD,
      fontSize: 28,
      bold: true,
      color: PAL.text,
      valign: "top",
    });
  }

  // Footer
  s.addText("VERIQ · Agents of Change Buildathon · DevFest Nepal 2026", {
    x: 0.65,
    y: 7.05,
    w: 9.0,
    h: 0.28,
    fontFace: FONT_MONO,
    fontSize: 9.5,
    color: PAL.muted,
  });

  s.addText(`${String(slideIndex).padStart(2, "0")} / ${String(totalRef).padStart(2, "0")}`, {
    x: 11.4,
    y: 7.05,
    w: 1.28,
    h: 0.28,
    align: "right",
    fontFace: FONT_MONO,
    fontSize: 9.5,
    color: PAL.secondary,
  });

  return s;
}

function addCard(pptx, s, { x, y, w, h, fill = PAL.surface, border = PAL.border }) {
  s.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: fill },
    line: { color: border, width: 1 },
  });
}

export async function buildPresentationPptx({ PptxGenJS, loadImage = loadImageAsDataUri } = {}) {
  const Ctor = PptxGenJS || window.PptxGenJS;
  if (!Ctor) {
    throw new Error("PPTX generator library is not loaded.");
  }

  const pptx = new Ctor();
  pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 inches
  pptx.author = "Team Veriq";
  pptx.company = "Veriq";
  pptx.subject = "Veriq — Agents of Change Buildathon Keynote (Expanded Deck)";
  pptx.title = "Veriq Interactive Keynote (All Tabs & Features Expanded)";

  // Total expanded slide count = 36
  const TOTAL = 36;
  let num = 0;

  // Load real app screenshots ahead of time
  const shotDataList = await Promise.all(DEMO_SHOTS.map((sh) => loadImage(sh.src)));

  // 1. TITLE SLIDE (No author names — credits at the end)
  {
    num++;
    const s = baseSlide(pptx, "Agents of Change: Buildathon · DevFest Nepal 2026 · Top 5 Finalist", "", num, TOTAL);
    s.addText("VERIQ.", {
      x: 0.65,
      y: 1.9,
      w: 12.0,
      h: 1.5,
      align: "center",
      fontFace: FONT_HEAD,
      fontSize: 82,
      bold: true,
      color: PAL.text,
    });
    s.addText("A free, private code editor that checks your code before AI does.", {
      x: 1.6,
      y: 3.65,
      w: 10.1,
      h: 0.8,
      align: "center",
      fontFace: FONT_BODY,
      fontSize: 22,
      color: PAL.secondary,
    });
    addCard(pptx, s, { x: 2.3, y: 4.95, w: 8.7, h: 0.95, fill: PAL.surface, border: PAL.borderStrong });
    s.addText("Expanded Deck (36 Slides) · Every interactive tab, AI engine, file fix, rule & feature included", {
      x: 2.5,
      y: 5.15,
      w: 8.3,
      h: 0.55,
      align: "center",
      fontFace: FONT_MONO,
      fontSize: 12,
      color: PAL.accent,
      valign: "middle",
    });
    s.addNotes(SPEAKER_NOTES[0]);
  }

  // 2. PROBLEM OVERVIEW
  {
    num++;
    const s = baseSlide(pptx, "02 · The Problem — Overview", "Why other editors slow developers down.", num, TOTAL);
    PROBLEM_ITEMS.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.65 + row * 2.5;
      addCard(pptx, s, { x, y, w: 5.88, h: 2.22 });
      s.addText(p.struck, {
        x: x + 0.28,
        y: y + 0.22,
        w: 5.3,
        h: 0.42,
        fontFace: FONT_HEAD,
        fontSize: 18,
        bold: true,
        strike: true,
        color: PAL.secondary,
      });
      s.addText(p.sub, {
        x: x + 0.28,
        y: y + 0.68,
        w: 5.3,
        h: 0.35,
        fontFace: FONT_BODY,
        fontSize: 13,
        color: PAL.muted,
      });
      s.addText(`Other Editors: ${p.conventional}`, {
        x: x + 0.28,
        y: y + 1.12,
        w: 5.3,
        h: 0.4,
        fontFace: FONT_BODY,
        fontSize: 12.5,
        color: PAL.crit,
      });
      s.addText(`With Veriq: ${p.veriq}`, {
        x: x + 0.28,
        y: y + 1.58,
        w: 5.3,
        h: 0.45,
        fontFace: FONT_BODY,
        fontSize: 13,
        bold: true,
        color: PAL.ok,
      });
    });
    s.addNotes(SPEAKER_NOTES[1]);
  }

  // 3-6. PROBLEM DEEP DIVES (1 per button)
  PROBLEM_ITEMS.forEach((p, idx) => {
    num++;
    const s = baseSlide(pptx, `02.${idx + 1} · Problem Detail`, p.struck, num, TOTAL);
    s.addText(p.sub, {
      x: 0.65,
      y: 1.42,
      w: 12.0,
      h: 0.45,
      fontFace: FONT_BODY,
      fontSize: 18,
      color: PAL.secondary,
    });

    addCard(pptx, s, { x: 0.65, y: 2.25, w: 5.8, h: 3.9, fill: PAL.critBg, border: PAL.crit });
    s.addText("OTHER EDITORS", {
      x: 0.95,
      y: 2.55,
      w: 5.2,
      h: 0.35,
      fontFace: FONT_MONO,
      fontSize: 12,
      bold: true,
      color: PAL.crit,
    });
    s.addText(p.conventional, {
      x: 0.95,
      y: 3.15,
      w: 5.2,
      h: 2.4,
      fontFace: FONT_HEAD,
      fontSize: 22,
      bold: true,
      color: PAL.text,
      valign: "top",
    });

    addCard(pptx, s, { x: 6.88, y: 2.25, w: 5.8, h: 3.9, fill: PAL.okBg, border: PAL.ok });
    s.addText("WITH VERIQ", {
      x: 7.18,
      y: 2.55,
      w: 5.2,
      h: 0.35,
      fontFace: FONT_MONO,
      fontSize: 12,
      bold: true,
      color: PAL.ok,
    });
    s.addText(p.veriq, {
      x: 7.18,
      y: 3.15,
      w: 5.2,
      h: 2.4,
      fontFace: FONT_HEAD,
      fontSize: 22,
      bold: true,
      color: PAL.text,
      valign: "top",
    });
  });

  // 7. THE SOLUTION + REAL NUMBERS
  {
    num++;
    const s = baseSlide(pptx, "03 · The Solution", "Run locally first. Use AI only when needed.", num, TOTAL);
    SOLUTION_STATS.forEach((st, idx) => {
      const x = 0.65 + idx * 3.06;
      addCard(pptx, s, { x, y: 1.55, w: 2.86, h: 1.55, fill: PAL.surface, border: PAL.borderStrong });
      s.addText(st.num, {
        x: x + 0.2,
        y: 1.72,
        w: 2.46,
        h: 0.58,
        fontFace: FONT_HEAD,
        fontSize: 26,
        bold: true,
        color: PAL.accent,
      });
      s.addText(st.label, {
        x: x + 0.2,
        y: 2.34,
        w: 2.46,
        h: 0.62,
        fontFace: FONT_BODY,
        fontSize: 12,
        color: PAL.secondary,
      });
    });

    SOLUTION_STEPS.forEach((step, idx) => {
      const x = 0.65 + idx * 4.1;
      addCard(pptx, s, { x, y: 3.45, w: 3.85, h: 3.15 });
      s.addText(step.num, {
        x: x + 0.24,
        y: 3.65,
        w: 1.5,
        h: 0.3,
        fontFace: FONT_MONO,
        fontSize: 12,
        bold: true,
        color: PAL.accent,
      });
      s.addText(step.title, {
        x: x + 0.24,
        y: 4.0,
        w: 3.35,
        h: 0.45,
        fontFace: FONT_HEAD,
        fontSize: 19,
        bold: true,
        color: PAL.text,
      });
      s.addText(step.sub, {
        x: x + 0.24,
        y: 4.52,
        w: 3.35,
        h: 0.9,
        fontFace: FONT_BODY,
        fontSize: 13.5,
        color: PAL.secondary,
      });
      s.addText(step.cost, {
        x: x + 0.24,
        y: 5.55,
        w: 3.35,
        h: 0.3,
        fontFace: FONT_MONO,
        fontSize: 12,
        bold: true,
        color: PAL.ok,
      });
      s.addText(step.trace, {
        x: x + 0.24,
        y: 5.92,
        w: 3.35,
        h: 0.52,
        fontFace: FONT_BODY,
        fontSize: 10.5,
        color: PAL.muted,
      });
    });
    s.addNotes(SPEAKER_NOTES[2]);
  }

  // 8. HOW IT WORKS: ARCHITECTURE OVERVIEW DIAGRAM
  {
    num++;
    const s = baseSlide(pptx, "04 · How It Works — Overview", "How all 6 pieces fit together.", num, TOTAL);
    const nodeKeys = ["ui", "server", "fsbuild", "engine", "providers", "runtimes"];
    nodeKeys.forEach((k, idx) => {
      const n = ARCH_NODES[k];
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.6 + row * 1.72;
      addCard(pptx, s, { x, y, w: 5.88, h: 1.48, fill: PAL.surface, border: idx === 3 ? PAL.accent : PAL.border });
      s.addText(n.title, {
        x: x + 0.24,
        y: y + 0.16,
        w: 5.4,
        h: 0.38,
        fontFace: FONT_HEAD,
        fontSize: 16,
        bold: true,
        color: PAL.text,
      });
      s.addText(n.where, {
        x: x + 0.24,
        y: y + 0.54,
        w: 5.4,
        h: 0.26,
        fontFace: FONT_MONO,
        fontSize: 10.5,
        color: PAL.accent,
      });
      s.addText(n.role, {
        x: x + 0.24,
        y: y + 0.85,
        w: 5.4,
        h: 0.52,
        fontFace: FONT_BODY,
        fontSize: 12,
        color: PAL.secondary,
      });
    });
    s.addNotes(SPEAKER_NOTES[3]);
  }

  // 9-10. ARCHITECTURE DETAILS PART 1 (Steps 1-3) & PART 2 (Steps 4-6)
  [
    ["04.1 · Architecture Steps 1–3", "Frontend, Local Server & Project Runner", ["ui", "server", "fsbuild"]],
    ["04.2 · Architecture Steps 4–6", "Fast Bug Checker, AI Switcher & AI Brain", ["engine", "providers", "runtimes"]],
  ].forEach(([kicker, headline, keys]) => {
    num++;
    const s = baseSlide(pptx, kicker, headline, num, TOTAL);
    keys.forEach((k, idx) => {
      const n = ARCH_NODES[k];
      const y = 1.65 + idx * 1.72;
      addCard(pptx, s, { x: 0.65, y, w: 12.03, h: 1.5 });
      s.addText(n.title, {
        x: 0.9,
        y: y + 0.18,
        w: 4.0,
        h: 0.38,
        fontFace: FONT_HEAD,
        fontSize: 17,
        bold: true,
        color: PAL.text,
      });
      s.addText(n.where, {
        x: 0.9,
        y: y + 0.62,
        w: 4.0,
        h: 0.32,
        fontFace: FONT_MONO,
        fontSize: 11,
        color: PAL.accent,
      });
      s.addText(n.role, {
        x: 5.1,
        y: y + 0.18,
        w: 7.3,
        h: 0.52,
        fontFace: FONT_BODY,
        fontSize: 14,
        color: PAL.text,
      });
      s.addText(`In plain words: ${n.example}`, {
        x: 5.1,
        y: y + 0.78,
        w: 7.3,
        h: 0.52,
        fontFace: FONT_BODY,
        fontSize: 12.5,
        color: PAL.secondary,
      });
    });
  });

  // 11-15. AI PROVIDERS (1 slide per AI button!)
  Object.entries(AI_PROVIDERS).forEach(([, p], idx) => {
    num++;
    const s = baseSlide(pptx, `05.${idx + 1} · AI Choice — ${p.label}`, `AI Engine: ${p.label}`, num, TOTAL);
    s.addText(`${p.tag} — ${p.role}`, {
      x: 0.65,
      y: 1.4,
      w: 12.0,
      h: 0.45,
      fontFace: FONT_BODY,
      fontSize: 16,
      color: PAL.secondary,
    });

    addCard(pptx, s, { x: 0.65, y: 2.15, w: 6.1, h: 4.4 });
    s.addText("KEY CAPABILITIES", {
      x: 0.92,
      y: 2.38,
      w: 5.5,
      h: 0.32,
      fontFace: FONT_MONO,
      fontSize: 11,
      bold: true,
      color: PAL.accent,
    });
    p.bullets.forEach(([head, detail], bIdx) => {
      const by = 2.85 + bIdx * 1.15;
      s.addText(head, {
        x: 0.92,
        y: by,
        w: 5.5,
        h: 0.34,
        fontFace: FONT_HEAD,
        fontSize: 16,
        bold: true,
        color: PAL.text,
      });
      s.addText(detail, {
        x: 0.92,
        y: by + 0.36,
        w: 5.5,
        h: 0.6,
        fontFace: FONT_BODY,
        fontSize: 13.5,
        color: PAL.secondary,
      });
    });

    addCard(pptx, s, { x: 7.05, y: 2.15, w: 5.63, h: 4.4, fill: PAL.elevated, border: PAL.borderStrong });
    s.addText(p.previewTitle.toUpperCase(), {
      x: 7.32,
      y: 2.38,
      w: 5.1,
      h: 0.32,
      fontFace: FONT_MONO,
      fontSize: 11,
      bold: true,
      color: PAL.ok,
    });
    p.previewLines.forEach(([k, v], lIdx) => {
      const ly = 2.9 + lIdx * 0.85;
      s.addText(k, {
        x: 7.32,
        y: ly,
        w: 1.65,
        h: 0.36,
        fontFace: FONT_MONO,
        fontSize: 12,
        bold: true,
        color: PAL.accent,
      });
      s.addText(v, {
        x: 9.0,
        y: ly,
        w: 3.45,
        h: 0.6,
        fontFace: FONT_BODY,
        fontSize: 13.5,
        color: PAL.text,
      });
    });
    if (idx === 0) s.addNotes(SPEAKER_NOTES[4]);
  });

  // 16-17. PRIVACY MODES (Offline Mode vs Cloud AI Mode)
  [
    ["06.1 · Privacy — Offline Mode ($0)", "Offline Mode: 100% on your laptop.", PRIVACY_MODES.offline],
    ["06.2 · Privacy — Cloud AI Mode", "Cloud AI Mode: Locked down & bounded.", PRIVACY_MODES.cloud],
  ].forEach(([kicker, headline, mode], idx) => {
    num++;
    const s = baseSlide(pptx, kicker, headline, num, TOTAL);
    addCard(pptx, s, { x: 0.65, y: 1.7, w: 5.8, h: 4.85, fill: PAL.surface, border: PAL.ok });
    s.addText(mode.localTitle.toUpperCase(), {
      x: 0.92,
      y: 1.95,
      w: 5.2,
      h: 0.35,
      fontFace: FONT_MONO,
      fontSize: 12,
      bold: true,
      color: PAL.ok,
    });
    mode.localItems.forEach(([t, d], i) => {
      const y = 2.5 + i * 1.25;
      s.addText(t, { x: 0.92, y, w: 5.2, h: 0.35, fontFace: FONT_HEAD, fontSize: 16, bold: true, color: PAL.text });
      s.addText(d, { x: 0.92, y: y + 0.36, w: 5.2, h: 0.65, fontFace: FONT_BODY, fontSize: 13.5, color: PAL.secondary });
    });

    addCard(pptx, s, { x: 6.88, y: 1.7, w: 5.8, h: 4.85, fill: PAL.surface, border: PAL.accent });
    s.addText(mode.egressTitle.toUpperCase(), {
      x: 7.15,
      y: 1.95,
      w: 5.2,
      h: 0.35,
      fontFace: FONT_MONO,
      fontSize: 12,
      bold: true,
      color: PAL.accent,
    });
    mode.egressItems.forEach(([t, d], i) => {
      const y = 2.5 + i * 1.25;
      s.addText(t, { x: 7.15, y, w: 5.2, h: 0.35, fontFace: FONT_HEAD, fontSize: 16, bold: true, color: PAL.text });
      s.addText(d, { x: 7.15, y: y + 0.36, w: 5.2, h: 0.65, fontFace: FONT_BODY, fontSize: 13.5, color: PAL.secondary });
    });
    if (idx === 0) s.addNotes(SPEAKER_NOTES[5]);
  });

  // 18. PRIVACY LIVE PROBES (4 interactive checks expanded)
  {
    num++;
    const s = baseSlide(pptx, "06.3 · Privacy Guardrails", "All 4 safety checks verified.", num, TOTAL);
    PRIVACY_PROBES.forEach((probe, idx) => {
      const y = 1.65 + idx * 1.25;
      const borderColor = probe.tone === "crit" ? PAL.crit : probe.tone === "acc" ? PAL.accent : PAL.ok;
      addCard(pptx, s, { x: 0.65, y, w: 12.03, h: 1.02, fill: PAL.surface, border: borderColor });
      s.addText(`Action: ${probe.label}`, {
        x: 0.95,
        y: y + 0.28,
        w: 5.5,
        h: 0.45,
        fontFace: FONT_HEAD,
        fontSize: 17,
        bold: true,
        color: PAL.text,
      });
      s.addText(probe.verdict, {
        x: 6.7,
        y: y + 0.28,
        w: 5.65,
        h: 0.45,
        align: "right",
        fontFace: FONT_MONO,
        fontSize: 14,
        bold: true,
        color: borderColor,
      });
    });
  }

  // 19. SEE IT WORK — WHOLE CODEBASE OVERVIEW
  {
    num++;
    const s = baseSlide(pptx, "07 · See It Work — Overview", "Watch AI scan the whole codebase & fix it.", num, TOTAL);
    s.addText("Step 1: $0 offline scan sweeps all 4 files  ->  Step 2: Gemini thinks & patches only broken lines  ->  Step 3: 4/4 clean on disk", {
      x: 0.65,
      y: 1.42,
      w: 12.0,
      h: 0.4,
      fontFace: FONT_MONO,
      fontSize: 12.5,
      color: PAL.accent,
    });
    CODEBASE_FILES.forEach((f, idx) => {
      const y = 2.05 + idx * 1.15;
      addCard(pptx, s, { x: 0.65, y, w: 12.03, h: 0.95 });
      s.addText(f.name, { x: 0.95, y: y + 0.22, w: 2.6, h: 0.45, fontFace: FONT_MONO, fontSize: 16, bold: true, color: PAL.text });
      s.addText(`Caught: ${f.issue}`, { x: 3.7, y: y + 0.22, w: 4.5, h: 0.45, fontFace: FONT_BODY, fontSize: 14, color: PAL.crit });
      s.addText(`Fixed: ${f.typedFixLine.trim()}`, { x: 8.3, y: y + 0.22, w: 4.1, h: 0.45, fontFace: FONT_MONO, fontSize: 11, color: PAL.ok });
    });
    s.addNotes(SPEAKER_NOTES[6]);
  }

  // 20-23. SEE IT WORK — 1 SLIDE PER FILE (Bug Code vs Fixed Code)
  CODEBASE_FILES.forEach((f, idx) => {
    num++;
    const s = baseSlide(pptx, `07.${idx + 1} · Live Code Fix — ${f.name}`, `${f.name}: ${f.issue}`, num, TOTAL);

    addCard(pptx, s, { x: 0.65, y: 1.68, w: 5.8, h: 4.9, fill: PAL.code, border: PAL.crit });
    s.addText("BEFORE (BUG DETECTED)", {
      x: 0.92,
      y: 1.9,
      w: 5.2,
      h: 0.32,
      fontFace: FONT_MONO,
      fontSize: 11.5,
      bold: true,
      color: PAL.crit,
    });
    s.addText(f.bugCode, {
      x: 0.92,
      y: 2.38,
      w: 5.2,
      h: 3.9,
      fontFace: FONT_MONO,
      fontSize: 13,
      color: "FFB3B3",
      valign: "top",
    });

    addCard(pptx, s, { x: 6.88, y: 1.68, w: 5.8, h: 4.9, fill: PAL.code, border: PAL.ok });
    s.addText("AFTER (PATCHED ON DISK)", {
      x: 7.15,
      y: 1.9,
      w: 5.2,
      h: 0.32,
      fontFace: FONT_MONO,
      fontSize: 11.5,
      bold: true,
      color: PAL.ok,
    });
    s.addText(f.fixedCode, {
      x: 7.15,
      y: 2.38,
      w: 5.2,
      h: 3.9,
      fontFace: FONT_MONO,
      fontSize: 13,
      color: "A7F3D0",
      valign: "top",
    });
  });

  // 24-26. REAL APP SCREENSHOTS (1 slide per screenshot tab!)
  DEMO_SHOTS.forEach((shot, idx) => {
    num++;
    const s = baseSlide(pptx, `07.${idx + 5} · Real Screenshot — ${shot.label}`, shot.cap, num, TOTAL);
    const dataUri = shotDataList[idx];
    addCard(pptx, s, { x: 0.85, y: 1.55, w: 11.63, h: 5.15, fill: PAL.code, border: PAL.borderStrong });
    if (dataUri) {
      s.addImage({
        data: dataUri,
        x: 1.0,
        y: 1.68,
        w: 11.33,
        h: 4.9,
        sizing: { type: "contain", w: 11.33, h: 4.9 },
      });
    } else {
      s.addText(`${shot.label} Screenshot (${shot.src})\nOpen the web presentation to view full-resolution live image.`, {
        x: 1.2,
        y: 3.3,
        w: 10.9,
        h: 1.4,
        align: "center",
        fontFace: FONT_MONO,
        fontSize: 14,
        color: PAL.secondary,
      });
    }
  });

  // 27. CUSTOM EXTENSIONS & OPEN VSX
  {
    num++;
    const ext = EXTENSIONS_SLIDE_DATA.extensions;
    const s = baseSlide(pptx, "08.1 · Custom Extensions & Open VSX", ext.title, num, TOTAL);
    s.addText(ext.sub, { x: 0.65, y: 1.4, w: 12.0, h: 0.42, fontFace: FONT_BODY, fontSize: 15, color: PAL.secondary });

    addCard(pptx, s, { x: 0.65, y: 2.05, w: 6.3, h: 4.6 });
    ext.bullets.forEach(([h, d], idx) => {
      const y = 2.3 + idx * 1.38;
      s.addText(h, { x: 0.92, y, w: 5.75, h: 0.34, fontFace: FONT_HEAD, fontSize: 16, bold: true, color: PAL.accent });
      s.addText(d, { x: 0.92, y: y + 0.36, w: 5.75, h: 0.85, fontFace: FONT_BODY, fontSize: 13, color: PAL.text });
    });

    addCard(pptx, s, { x: 7.2, y: 2.05, w: 5.48, h: 4.6, fill: PAL.elevated });
    s.addText("OPEN VSX THEMES & CUSTOM REGEX RULES", {
      x: 7.45,
      y: 2.28,
      w: 5.0,
      h: 0.32,
      fontFace: FONT_MONO,
      fontSize: 11,
      bold: true,
      color: PAL.ok,
    });
    ext.themes.forEach((t, idx) => {
      const y = 2.75 + idx * 0.72;
      addCard(pptx, s, { x: 7.45, y, w: 4.98, h: 0.56, fill: PAL.code, border: PAL.borderStrong });
      s.addText(`${t.label}  —  ${t.sample}`, {
        x: 7.65,
        y: y + 0.12,
        w: 4.6,
        h: 0.32,
        fontFace: FONT_MONO,
        fontSize: 11.5,
        color: PAL.text,
      });
    });
    addCard(pptx, s, { x: 7.45, y: 5.05, w: 4.98, h: 1.3, fill: PAL.code, border: PAL.accent });
    s.addText(`${ext.sampleRule.name} (${ext.sampleRule.severity})\nPattern: ${ext.sampleRule.pattern}\nFix: ${ext.sampleRule.fix}`, {
      x: 7.65,
      y: 5.2,
      w: 4.6,
      h: 1.0,
      fontFace: FONT_MONO,
      fontSize: 11,
      color: PAL.accent,
    });
    s.addNotes(SPEAKER_NOTES[7]);
  }

  // 28. INSTRUCTIONS.MD TEAM RULEBOOK
  {
    num++;
    const inst = EXTENSIONS_SLIDE_DATA.instructions;
    const s = baseSlide(pptx, "08.2 · instructions.md Rulebook", inst.title, num, TOTAL);
    s.addText(inst.sub, { x: 0.65, y: 1.4, w: 12.0, h: 0.42, fontFace: FONT_BODY, fontSize: 15, color: PAL.secondary });
    inst.rules.forEach((r, idx) => {
      const y = 2.0 + idx * 1.22;
      addCard(pptx, s, { x: 0.65, y, w: 12.03, h: 1.04 });
      s.addText(`${r.level.toUpperCase()}:  ${r.bad}  ->  ${r.good}`, {
        x: 0.92,
        y: y + 0.14,
        w: 6.2,
        h: 0.36,
        fontFace: FONT_MONO,
        fontSize: 13.5,
        bold: true,
        color: PAL.accent,
      });
      s.addText(r.note, {
        x: 0.92,
        y: y + 0.54,
        w: 6.2,
        h: 0.34,
        fontFace: FONT_BODY,
        fontSize: 12,
        color: PAL.secondary,
      });
      s.addText(`Caught ($0): ${r.caught.replace(/\n/g, " ")}`, {
        x: 7.25,
        y: y + 0.28,
        w: 5.15,
        h: 0.46,
        align: "right",
        fontFace: FONT_MONO,
        fontSize: 11.5,
        color: "FFB3B3",
      });
    });
  }

  // 29-30. ALL 8 BUILT-IN FEATURES (4 per slide)
  [
    ["08.3 · All Built-In Features (1–4)", "Build Runner, Git, Terminal & Live Cache", EXTENSIONS_SLIDE_DATA.features.cards.slice(0, 4)],
    ["08.4 · All Built-In Features (5–8)", "Auto Docs, Keys, IntelliSense & Desktop/OSS", EXTENSIONS_SLIDE_DATA.features.cards.slice(4, 8)],
  ].forEach(([kicker, headline, cards]) => {
    num++;
    const s = baseSlide(pptx, kicker, headline, num, TOTAL);
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.65 + row * 2.52;
      addCard(pptx, s, { x, y, w: 5.88, h: 2.28 });
      s.addText(c.tag, { x: x + 0.25, y: y + 0.18, w: 5.35, h: 0.28, fontFace: FONT_MONO, fontSize: 10.5, bold: true, color: PAL.accent });
      s.addText(c.name, { x: x + 0.25, y: y + 0.48, w: 5.35, h: 0.4, fontFace: FONT_HEAD, fontSize: 18, bold: true, color: PAL.text });
      s.addText(c.summary, { x: x + 0.25, y: y + 0.92, w: 5.35, h: 0.72, fontFace: FONT_BODY, fontSize: 12.5, color: PAL.secondary });
      s.addText(c.example, { x: x + 0.25, y: y + 1.72, w: 5.35, h: 0.42, fontFace: FONT_MONO, fontSize: 10.5, color: PAL.ok });
    });
  });

  // 31-34. SMART DESIGN CHOICES (1 slide per decision row!)
  ENGINEERING_DECISIONS.forEach((d, idx) => {
    num++;
    const s = baseSlide(pptx, `09.${idx + 1} · Design Choice (${d.tag})`, d.title, num, TOTAL);
    s.addText(d.summary, { x: 0.65, y: 1.45, w: 12.0, h: 0.45, fontFace: FONT_BODY, fontSize: 18, color: PAL.secondary });

    addCard(pptx, s, { x: 0.65, y: 2.2, w: 12.03, h: 2.2 });
    s.addText("WHY IT MATTERS", { x: 0.95, y: 2.42, w: 4.0, h: 0.3, fontFace: FONT_MONO, fontSize: 11, bold: true, color: PAL.accent });
    s.addText(d.why, { x: 0.95, y: 2.82, w: 11.4, h: 1.35, fontFace: FONT_BODY, fontSize: 17, color: PAL.text });

    addCard(pptx, s, { x: 0.65, y: 4.68, w: 12.03, h: 1.55, fill: PAL.elevated });
    s.addText("HOW IT LOOKS", { x: 0.95, y: 4.9, w: 4.0, h: 0.3, fontFace: FONT_MONO, fontSize: 11, bold: true, color: PAL.ok });
    s.addText(d.example, { x: 0.95, y: 5.3, w: 11.4, h: 0.72, fontFace: FONT_MONO, fontSize: 14, color: PAL.text });
    if (idx === 0) s.addNotes(SPEAKER_NOTES[8]);
  });

  // 35. TODAY & NEXT
  {
    num++;
    const s = baseSlide(pptx, "10 · Today & Next", "What works today vs. what’s next.", num, TOTAL);
    addCard(pptx, s, { x: 0.65, y: 1.65, w: 5.8, h: 5.0, border: PAL.ok });
    s.addText("WORKING TODAY (BETA)", { x: 0.92, y: 1.9, w: 5.2, h: 0.34, fontFace: FONT_MONO, fontSize: 12, bold: true, color: PAL.ok });
    ROADMAP_NOW.forEach((r, i) => {
      const y = 2.42 + i * 0.68;
      s.addText(r.name, { x: 0.92, y, w: 4.1, h: 0.4, fontFace: FONT_BODY, fontSize: 14, color: PAL.text });
      s.addText(r.tag, { x: 5.05, y, w: 1.15, h: 0.4, align: "right", fontFace: FONT_MONO, fontSize: 11.5, color: PAL.ok });
    });

    addCard(pptx, s, { x: 6.88, y: 1.65, w: 5.8, h: 5.0, border: PAL.warn });
    s.addText("COMING NEXT", { x: 7.15, y: 1.9, w: 5.2, h: 0.34, fontFace: FONT_MONO, fontSize: 12, bold: true, color: PAL.warn });
    ROADMAP_NEXT.forEach((r, i) => {
      const y = 2.42 + i * 0.68;
      s.addText(r.name, { x: 7.15, y, w: 3.9, h: 0.4, fontFace: FONT_BODY, fontSize: 14, color: PAL.text });
      s.addText(r.tag, { x: 11.1, y, w: 1.3, h: 0.4, align: "right", fontFace: FONT_MONO, fontSize: 11.5, color: PAL.warn });
    });
    s.addNotes(SPEAKER_NOTES[9]);
  }

  // 36. CLOSING, CREDITS & QR CODE
  {
    num++;
    const s = baseSlide(pptx, "11 · Closing & Credits", "", num, TOTAL);
    s.addText("VERIQ.", { x: 0.65, y: 1.25, w: 7.2, h: 1.0, fontFace: FONT_HEAD, fontSize: 56, bold: true, color: PAL.text });
    s.addText("Check locally. Spend AI wisely. Keep control.", {
      x: 0.65,
      y: 2.35,
      w: 7.2,
      h: 0.5,
      fontFace: FONT_BODY,
      fontSize: 18,
      color: PAL.secondary,
    });
    s.addText("CREDITS", { x: 0.65, y: 3.25, w: 7.2, h: 0.34, fontFace: FONT_MONO, fontSize: 12, bold: true, color: PAL.accent });
    CREDITS.forEach((name, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      s.addText(name, {
        x: 0.65 + col * 3.5,
        y: 3.72 + row * 0.68,
        w: 3.3,
        h: 0.48,
        fontFace: FONT_HEAD,
        fontSize: 20,
        bold: true,
        color: PAL.text,
      });
    });
    s.addText("https://github.com/apilbhandarimss/Veriq", {
      x: 0.65,
      y: 5.55,
      w: 7.2,
      h: 0.42,
      fontFace: FONT_MONO,
      fontSize: 13,
      color: PAL.accent,
    });

    addCard(pptx, s, { x: 8.35, y: 1.45, w: 4.3, h: 4.95, fill: PAL.surface, border: PAL.borderStrong });
    s.addShape(pptx.ShapeType.roundRect, {
      x: 9.0,
      y: 1.85,
      w: 3.0,
      h: 3.0,
      rectRadius: 0.1,
      fill: { color: PAL.white },
      line: { color: PAL.white, width: 1 },
    });
    s.addImage({
      data: QR_CODE_DATA_URI,
      x: 9.18,
      y: 2.03,
      w: 2.64,
      h: 2.64,
    });
    s.addText("Scan to open Veriq on GitHub", {
      x: 8.55,
      y: 5.15,
      w: 3.9,
      h: 0.35,
      align: "center",
      fontFace: FONT_BODY,
      fontSize: 13,
      color: PAL.secondary,
    });
    s.addText("Questions welcome!", {
      x: 8.55,
      y: 5.55,
      w: 3.9,
      h: 0.35,
      align: "center",
      fontFace: FONT_MONO,
      fontSize: 12,
      color: PAL.accent,
    });
    s.addNotes(SPEAKER_NOTES[10]);
  }

  return { pptx, count: TOTAL };
}

export async function exportPresentationPptx() {
  const { pptx, count } = await buildPresentationPptx();
  const blob = await pptx.write({ outputType: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Veriq-Presentation-Expanded.pptx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return count;
}
