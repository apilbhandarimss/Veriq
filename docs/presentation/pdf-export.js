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
} from "./slides.js";
import { QR_CODE_DATA_URI } from "./qr-data.js";

const PAL = {
  bg: "#08080B",
  surface: "#111117",
  elevated: "#181822",
  code: "#050508",
  border: "#242430",
  borderStrong: "#3A3A4D",
  text: "#F4F1EA",
  secondary: "#A7A49D",
  muted: "#716F6A",
  accent: "#A48FFF",
  crit: "#FF5757",
  critBg: "#251215",
  warn: "#F59E0B",
  ok: "#34D399",
  okBg: "#0E231C",
  white: "#FFFFFF",
};

async function browserLoadImageAsDataUri(url) {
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

function drawText(doc, text, x, y, opts = {}) {
  const {
    size = 13,
    color = PAL.text,
    bold = false,
    mono = false,
    maxW = 11.5,
    align = "left",
    lineHeight = 1.28,
    strike = false,
  } = opts;
  doc.setFont(mono ? "courier" : "helvetica", bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(color);
  const str = String(text ?? "");
  const lines = doc.splitTextToSize(str, maxW);
  const step = (size / 72) * lineHeight;
  lines.forEach((line, idx) => {
    const ly = y + idx * step;
    doc.text(line, x, ly, { align });
    if (strike) {
      const tw = doc.getTextWidth(line);
      const sx = align === "center" ? x - tw / 2 : align === "right" ? x - tw : x;
      doc.setDrawColor(color);
      doc.setLineWidth(0.014);
      doc.line(sx, ly - (size / 72) * 0.28, sx + tw, ly - (size / 72) * 0.28);
    }
  });
  return y + lines.length * step;
}

function drawCard(doc, { x, y, w, h, fill = PAL.surface, border = PAL.border }) {
  doc.setFillColor(fill);
  doc.setDrawColor(border);
  doc.setLineWidth(0.015);
  doc.roundedRect(x, y, w, h, 0.08, 0.08, "FD");
}

function startPage(doc, kicker, title, slideIndex, totalRef, isFirst = false) {
  if (!isFirst) doc.addPage([13.333, 7.5], "landscape");
  doc.setFillColor(PAL.bg);
  doc.rect(0, 0, 13.333, 7.5, "F");

  // Top accent strip
  doc.setFillColor(PAL.accent);
  doc.rect(0, 0, 13.333, 0.05, "F");

  drawText(doc, kicker.toUpperCase(), 0.65, 0.52, {
    size: 10.5,
    color: PAL.accent,
    bold: true,
    mono: true,
    maxW: 11.5,
  });

  if (title) {
    drawText(doc, title, 0.65, 1.02, {
      size: 25,
      color: PAL.text,
      bold: true,
      maxW: 12.0,
    });
  }

  drawText(doc, "VERIQ · Agents of Change Buildathon · DevFest Nepal 2026", 0.65, 7.18, {
    size: 9.5,
    color: PAL.muted,
    mono: true,
    maxW: 9.5,
  });

  drawText(doc, `${String(slideIndex).padStart(2, "0")} / ${String(totalRef).padStart(2, "0")}`, 12.68, 7.18, {
    size: 9.5,
    color: PAL.secondary,
    mono: true,
    align: "right",
    maxW: 2.0,
  });
}

export async function buildPresentationPdf({ jsPDF, loadImage = browserLoadImageAsDataUri } = {}) {
  const Ctor = jsPDF || window.jspdf?.jsPDF;
  if (!Ctor) {
    throw new Error("PDF generator library is not loaded.");
  }

  const doc = new Ctor({
    orientation: "landscape",
    unit: "in",
    format: [13.333, 7.5],
  });

  const TOTAL = 36;
  let num = 0;

  const shotDataList = await Promise.all(DEMO_SHOTS.map((sh) => loadImage(sh.src)));

  // 1. TITLE SLIDE (No author names)
  {
    num++;
    startPage(doc, "Agents of Change: Buildathon · DevFest Nepal 2026 · Top 5 Finalist", "", num, TOTAL, true);
    drawText(doc, "VERIQ.", 6.666, 2.95, { size: 78, bold: true, color: PAL.text, align: "center", maxW: 11 });
    drawText(doc, "A free, private code editor that checks your code before AI does.", 6.666, 4.05, {
      size: 20,
      color: PAL.secondary,
      align: "center",
      maxW: 10.5,
    });
    drawCard(doc, { x: 2.2, y: 4.95, w: 8.93, h: 0.9, fill: PAL.surface, border: PAL.borderStrong });
    drawText(doc, "Expanded Deck (36 Pages) · Every interactive button, AI engine, rule & feature included", 6.666, 5.47, {
      size: 11.5,
      color: PAL.accent,
      mono: true,
      align: "center",
      maxW: 8.4,
    });
  }

  // 2. PROBLEM OVERVIEW
  {
    num++;
    startPage(doc, "02 · The Problem — Overview", "Why other editors slow developers down.", num, TOTAL);
    PROBLEM_ITEMS.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.65 + row * 2.5;
      drawCard(doc, { x, y, w: 5.88, h: 2.22 });
      drawText(doc, p.struck, x + 0.28, y + 0.42, { size: 17, bold: true, color: PAL.secondary, maxW: 5.3, strike: true });
      drawText(doc, p.sub, x + 0.28, y + 0.82, { size: 12.5, color: PAL.muted, maxW: 5.3 });
      drawText(doc, `Other Editors: ${p.conventional}`, x + 0.28, y + 1.25, { size: 12, color: PAL.crit, maxW: 5.3 });
      drawText(doc, `With Veriq: ${p.veriq}`, x + 0.28, y + 1.72, { size: 12.5, bold: true, color: PAL.ok, maxW: 5.3 });
    });
  }

  // 3-6. PROBLEM DEEP DIVES
  PROBLEM_ITEMS.forEach((p, idx) => {
    num++;
    startPage(doc, `02.${idx + 1} · Problem Detail`, p.struck, num, TOTAL);
    drawText(doc, p.sub, 0.65, 1.55, { size: 17, color: PAL.secondary, maxW: 11.8 });

    drawCard(doc, { x: 0.65, y: 2.2, w: 5.8, h: 3.9, fill: PAL.critBg, border: PAL.crit });
    drawText(doc, "OTHER EDITORS", 0.95, 2.6, { size: 11.5, bold: true, mono: true, color: PAL.crit, maxW: 5.2 });
    drawText(doc, p.conventional, 0.95, 3.25, { size: 20, bold: true, color: PAL.text, maxW: 5.2 });

    drawCard(doc, { x: 6.88, y: 2.2, w: 5.8, h: 3.9, fill: PAL.okBg, border: PAL.ok });
    drawText(doc, "WITH VERIQ", 7.18, 2.6, { size: 11.5, bold: true, mono: true, color: PAL.ok, maxW: 5.2 });
    drawText(doc, p.veriq, 7.18, 3.25, { size: 20, bold: true, color: PAL.text, maxW: 5.2 });
  });

  // 7. SOLUTION + NUMBERS
  {
    num++;
    startPage(doc, "03 · The Solution", "Run locally first. Use AI only when needed.", num, TOTAL);
    SOLUTION_STATS.forEach((st, idx) => {
      const x = 0.65 + idx * 3.06;
      drawCard(doc, { x, y: 1.55, w: 2.86, h: 1.55, border: PAL.borderStrong });
      drawText(doc, st.num, x + 0.2, 2.05, { size: 24, bold: true, color: PAL.accent, maxW: 2.46 });
      drawText(doc, st.label, x + 0.2, 2.45, { size: 11.5, color: PAL.secondary, maxW: 2.46 });
    });

    SOLUTION_STEPS.forEach((step, idx) => {
      const x = 0.65 + idx * 4.1;
      drawCard(doc, { x, y: 3.45, w: 3.85, h: 3.15 });
      drawText(doc, step.num, x + 0.24, 3.8, { size: 11.5, bold: true, mono: true, color: PAL.accent, maxW: 1.5 });
      drawText(doc, step.title, x + 0.24, 4.22, { size: 18, bold: true, color: PAL.text, maxW: 3.35 });
      drawText(doc, step.sub, x + 0.24, 4.65, { size: 13, color: PAL.secondary, maxW: 3.35 });
      drawText(doc, step.cost, x + 0.24, 5.65, { size: 11.5, bold: true, mono: true, color: PAL.ok, maxW: 3.35 });
      drawText(doc, step.trace, x + 0.24, 6.02, { size: 10, color: PAL.muted, maxW: 3.35 });
    });
  }

  // 8. ARCHITECTURE OVERVIEW
  {
    num++;
    startPage(doc, "04 · How It Works — Overview", "How all 6 pieces fit together.", num, TOTAL);
    const nodeKeys = ["ui", "server", "fsbuild", "engine", "providers", "runtimes"];
    nodeKeys.forEach((k, idx) => {
      const n = ARCH_NODES[k];
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.6 + row * 1.72;
      drawCard(doc, { x, y, w: 5.88, h: 1.48, border: idx === 3 ? PAL.accent : PAL.border });
      drawText(doc, n.title, x + 0.24, y + 0.36, { size: 15.5, bold: true, color: PAL.text, maxW: 5.4 });
      drawText(doc, n.where, x + 0.24, y + 0.66, { size: 10, mono: true, color: PAL.accent, maxW: 5.4 });
      drawText(doc, n.role, x + 0.24, y + 0.96, { size: 11.5, color: PAL.secondary, maxW: 5.4 });
    });
  }

  // 9-10. ARCHITECTURE DETAILS
  [
    ["04.1 · Architecture Steps 1–3", "Frontend, Local Server & Project Runner", ["ui", "server", "fsbuild"]],
    ["04.2 · Architecture Steps 4–6", "Fast Bug Checker, AI Switcher & AI Brain", ["engine", "providers", "runtimes"]],
  ].forEach(([kicker, headline, keys]) => {
    num++;
    startPage(doc, kicker, headline, num, TOTAL);
    keys.forEach((k, idx) => {
      const n = ARCH_NODES[k];
      const y = 1.65 + idx * 1.72;
      drawCard(doc, { x: 0.65, y, w: 12.03, h: 1.5 });
      drawText(doc, n.title, 0.9, y + 0.42, { size: 16, bold: true, color: PAL.text, maxW: 4.0 });
      drawText(doc, n.where, 0.9, y + 0.82, { size: 10.5, mono: true, color: PAL.accent, maxW: 4.0 });
      drawText(doc, n.role, 5.1, y + 0.4, { size: 13.5, color: PAL.text, maxW: 7.3 });
      drawText(doc, `In plain words: ${n.example}`, 5.1, y + 0.95, { size: 12, color: PAL.secondary, maxW: 7.3 });
    });
  });

  // 11-15. AI PROVIDERS
  Object.entries(AI_PROVIDERS).forEach(([, p], idx) => {
    num++;
    startPage(doc, `05.${idx + 1} · AI Choice — ${p.label}`, `AI Engine: ${p.label}`, num, TOTAL);
    drawText(doc, `${p.tag} — ${p.role}`, 0.65, 1.55, { size: 15, color: PAL.secondary, maxW: 12.0 });

    drawCard(doc, { x: 0.65, y: 2.15, w: 6.1, h: 4.4 });
    drawText(doc, "KEY CAPABILITIES", 0.92, 2.52, { size: 10.5, bold: true, mono: true, color: PAL.accent, maxW: 5.5 });
    p.bullets.forEach(([head, detail], bIdx) => {
      const by = 3.0 + bIdx * 1.15;
      drawText(doc, head, 0.92, by, { size: 15, bold: true, color: PAL.text, maxW: 5.5 });
      drawText(doc, detail, 0.92, by + 0.34, { size: 12.5, color: PAL.secondary, maxW: 5.5 });
    });

    drawCard(doc, { x: 7.05, y: 2.15, w: 5.63, h: 4.4, fill: PAL.elevated, border: PAL.borderStrong });
    drawText(doc, p.previewTitle.toUpperCase(), 7.32, 2.52, { size: 10.5, bold: true, mono: true, color: PAL.ok, maxW: 5.1 });
    p.previewLines.forEach(([k, v], lIdx) => {
      const ly = 3.08 + lIdx * 0.85;
      drawText(doc, k, 7.32, ly, { size: 11.5, bold: true, mono: true, color: PAL.accent, maxW: 1.65 });
      drawText(doc, v, 9.0, ly, { size: 12.5, color: PAL.text, maxW: 3.45 });
    });
  });

  // 16-17. PRIVACY MODES
  [
    ["06.1 · Privacy — Offline Mode ($0)", "Offline Mode: 100% on your laptop.", PRIVACY_MODES.offline],
    ["06.2 · Privacy — Cloud AI Mode", "Cloud AI Mode: Locked down & bounded.", PRIVACY_MODES.cloud],
  ].forEach(([kicker, headline, mode]) => {
    num++;
    startPage(doc, kicker, headline, num, TOTAL);
    drawCard(doc, { x: 0.65, y: 1.7, w: 5.8, h: 4.85, border: PAL.ok });
    drawText(doc, mode.localTitle.toUpperCase(), 0.92, 2.1, { size: 11.5, bold: true, mono: true, color: PAL.ok, maxW: 5.2 });
    mode.localItems.forEach(([t, d], i) => {
      const y = 2.7 + i * 1.25;
      drawText(doc, t, 0.92, y, { size: 15, bold: true, color: PAL.text, maxW: 5.2 });
      drawText(doc, d, 0.92, y + 0.34, { size: 12.5, color: PAL.secondary, maxW: 5.2 });
    });

    drawCard(doc, { x: 6.88, y: 1.7, w: 5.8, h: 4.85, border: PAL.accent });
    drawText(doc, mode.egressTitle.toUpperCase(), 7.15, 2.1, { size: 11.5, bold: true, mono: true, color: PAL.accent, maxW: 5.2 });
    mode.egressItems.forEach(([t, d], i) => {
      const y = 2.7 + i * 1.25;
      drawText(doc, t, 7.15, y, { size: 15, bold: true, color: PAL.text, maxW: 5.2 });
      drawText(doc, d, 7.15, y + 0.34, { size: 12.5, color: PAL.secondary, maxW: 5.2 });
    });
  });

  // 18. PRIVACY PROBES
  {
    num++;
    startPage(doc, "06.3 · Privacy Guardrails", "All 4 safety checks verified.", num, TOTAL);
    PRIVACY_PROBES.forEach((probe, idx) => {
      const y = 1.65 + idx * 1.25;
      const borderColor = probe.tone === "crit" ? PAL.crit : probe.tone === "acc" ? PAL.accent : PAL.ok;
      drawCard(doc, { x: 0.65, y, w: 12.03, h: 1.02, border: borderColor });
      drawText(doc, `Action: ${probe.label}`, 0.95, y + 0.56, { size: 16, bold: true, color: PAL.text, maxW: 5.5 });
      drawText(doc, probe.verdict, 12.35, y + 0.56, { size: 13, bold: true, mono: true, color: borderColor, align: "right", maxW: 5.8 });
    });
  }

  // 19. SEE IT WORK OVERVIEW
  {
    num++;
    startPage(doc, "07 · See It Work — Overview", "Watch AI scan the whole codebase & fix it.", num, TOTAL);
    drawText(doc, "Step 1: $0 offline scan sweeps all 4 files  ->  Step 2: Gemini thinks & patches broken lines  ->  Step 3: 4/4 clean on disk", 0.65, 1.55, {
      size: 11.5,
      mono: true,
      color: PAL.accent,
      maxW: 12.0,
    });
    CODEBASE_FILES.forEach((f, idx) => {
      const y = 2.05 + idx * 1.15;
      drawCard(doc, { x: 0.65, y, w: 12.03, h: 0.95 });
      drawText(doc, f.name, 0.95, y + 0.52, { size: 15, bold: true, mono: true, color: PAL.text, maxW: 2.5 });
      drawText(doc, `Caught: ${f.issue}`, 3.65, y + 0.52, { size: 13, color: PAL.crit, maxW: 4.3 });
      drawText(doc, `Fixed: ${f.typedFixLine.trim()}`, 8.15, y + 0.52, { size: 10.5, mono: true, color: PAL.ok, maxW: 4.2 });
    });
  }

  // 20-23. CODEBASE FILES BEFORE / AFTER
  CODEBASE_FILES.forEach((f, idx) => {
    num++;
    startPage(doc, `07.${idx + 1} · Live Code Fix — ${f.name}`, `${f.name}: ${f.issue}`, num, TOTAL);

    drawCard(doc, { x: 0.65, y: 1.68, w: 5.8, h: 4.9, fill: PAL.code, border: PAL.crit });
    drawText(doc, "BEFORE (BUG DETECTED)", 0.92, 2.06, { size: 11, bold: true, mono: true, color: PAL.crit, maxW: 5.2 });
    drawText(doc, f.bugCode, 0.92, 2.52, { size: 12, mono: true, color: "#FFB3B3", maxW: 5.2 });

    drawCard(doc, { x: 6.88, y: 1.68, w: 5.8, h: 4.9, fill: PAL.code, border: PAL.ok });
    drawText(doc, "AFTER (PATCHED ON DISK)", 7.15, 2.06, { size: 11, bold: true, mono: true, color: PAL.ok, maxW: 5.2 });
    drawText(doc, f.fixedCode, 7.15, 2.52, { size: 12, mono: true, color: "#A7F3D0", maxW: 5.2 });
  });

  // 24-26. SCREENSHOTS
  DEMO_SHOTS.forEach((shot, idx) => {
    num++;
    startPage(doc, `07.${idx + 5} · Real Screenshot — ${shot.label}`, shot.cap, num, TOTAL);
    const dataUri = shotDataList[idx];
    drawCard(doc, { x: 0.85, y: 1.55, w: 11.63, h: 5.15, fill: PAL.code, border: PAL.borderStrong });
    if (dataUri) {
      doc.addImage(dataUri, "PNG", 1.15, 1.72, 11.03, 4.82, undefined, "FAST");
    } else {
      drawText(doc, `${shot.label} Screenshot (${shot.src})`, 6.666, 4.0, {
        size: 14,
        mono: true,
        color: PAL.secondary,
        align: "center",
        maxW: 10.5,
      });
    }
  });

  // 27. CUSTOM EXTENSIONS & OPEN VSX
  {
    num++;
    const ext = EXTENSIONS_SLIDE_DATA.extensions;
    startPage(doc, "08.1 · Custom Extensions & Open VSX", ext.title, num, TOTAL);
    drawText(doc, ext.sub, 0.65, 1.55, { size: 14.5, color: PAL.secondary, maxW: 12.0 });

    drawCard(doc, { x: 0.65, y: 2.05, w: 6.3, h: 4.6 });
    ext.bullets.forEach(([h, d], idx) => {
      const y = 2.48 + idx * 1.38;
      drawText(doc, h, 0.92, y, { size: 15, bold: true, color: PAL.accent, maxW: 5.75 });
      drawText(doc, d, 0.92, y + 0.34, { size: 12.5, color: PAL.text, maxW: 5.75 });
    });

    drawCard(doc, { x: 7.2, y: 2.05, w: 5.48, h: 4.6, fill: PAL.elevated });
    drawText(doc, "OPEN VSX THEMES & CUSTOM REGEX RULES", 7.45, 2.44, { size: 10.5, bold: true, mono: true, color: PAL.ok, maxW: 5.0 });
    ext.themes.forEach((t, idx) => {
      const y = 2.75 + idx * 0.72;
      drawCard(doc, { x: 7.45, y, w: 4.98, h: 0.56, fill: PAL.code, border: PAL.borderStrong });
      drawText(doc, `${t.label}  —  ${t.sample}`, 7.65, y + 0.33, { size: 10.5, mono: true, color: PAL.text, maxW: 4.6 });
    });
    drawCard(doc, { x: 7.45, y: 5.05, w: 4.98, h: 1.3, fill: PAL.code, border: PAL.accent });
    drawText(doc, `${ext.sampleRule.name} (${ext.sampleRule.severity})\nPattern: ${ext.sampleRule.pattern}\nFix: ${ext.sampleRule.fix}`, 7.65, 5.4, {
      size: 10.5,
      mono: true,
      color: PAL.accent,
      maxW: 4.6,
    });
  }

  // 28. INSTRUCTIONS.MD
  {
    num++;
    const inst = EXTENSIONS_SLIDE_DATA.instructions;
    startPage(doc, "08.2 · instructions.md Rulebook", inst.title, num, TOTAL);
    drawText(doc, inst.sub, 0.65, 1.55, { size: 14.5, color: PAL.secondary, maxW: 12.0 });
    inst.rules.forEach((r, idx) => {
      const y = 2.0 + idx * 1.22;
      drawCard(doc, { x: 0.65, y, w: 12.03, h: 1.04 });
      drawText(doc, `${r.level.toUpperCase()}:  ${r.bad}  ->  ${r.good}`, 0.92, y + 0.38, {
        size: 12.5,
        bold: true,
        mono: true,
        color: PAL.accent,
        maxW: 6.2,
      });
      drawText(doc, r.note, 0.92, y + 0.72, { size: 11.5, color: PAL.secondary, maxW: 6.2 });
      drawText(doc, `Caught ($0): ${r.caught.replace(/\n/g, " ")}`, 12.4, y + 0.56, {
        size: 10.5,
        mono: true,
        color: "#FFB3B3",
        align: "right",
        maxW: 5.15,
      });
    });
  }

  // 29-30. ALL 8 BUILT-IN FEATURES
  [
    ["08.3 · All Built-In Features (1–4)", "Build Runner, Git, Terminal & Live Cache", EXTENSIONS_SLIDE_DATA.features.cards.slice(0, 4)],
    ["08.4 · All Built-In Features (5–8)", "Auto Docs, Keys, IntelliSense & Desktop/OSS", EXTENSIONS_SLIDE_DATA.features.cards.slice(4, 8)],
  ].forEach(([kicker, headline, cards]) => {
    num++;
    startPage(doc, kicker, headline, num, TOTAL);
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.65 + col * 6.15;
      const y = 1.65 + row * 2.52;
      drawCard(doc, { x, y, w: 5.88, h: 2.28 });
      drawText(doc, c.tag, x + 0.25, y + 0.35, { size: 10, bold: true, mono: true, color: PAL.accent, maxW: 5.35 });
      drawText(doc, c.name, x + 0.25, y + 0.72, { size: 17, bold: true, color: PAL.text, maxW: 5.35 });
      drawText(doc, c.summary, x + 0.25, y + 1.08, { size: 11.5, color: PAL.secondary, maxW: 5.35 });
      drawText(doc, c.example, x + 0.25, y + 1.9, { size: 10, mono: true, color: PAL.ok, maxW: 5.35 });
    });
  });

  // 31-34. SMART DESIGN CHOICES
  ENGINEERING_DECISIONS.forEach((d, idx) => {
    num++;
    startPage(doc, `09.${idx + 1} · Design Choice (${d.tag})`, d.title, num, TOTAL);
    drawText(doc, d.summary, 0.65, 1.55, { size: 17, color: PAL.secondary, maxW: 12.0 });

    drawCard(doc, { x: 0.65, y: 2.2, w: 12.03, h: 2.2 });
    drawText(doc, "WHY IT MATTERS", 0.95, 2.56, { size: 10.5, bold: true, mono: true, color: PAL.accent, maxW: 4.0 });
    drawText(doc, d.why, 0.95, 3.02, { size: 15.5, color: PAL.text, maxW: 11.4 });

    drawCard(doc, { x: 0.65, y: 4.68, w: 12.03, h: 1.55, fill: PAL.elevated });
    drawText(doc, "HOW IT LOOKS", 0.95, 5.04, { size: 10.5, bold: true, mono: true, color: PAL.ok, maxW: 4.0 });
    drawText(doc, d.example, 0.95, 5.48, { size: 13, mono: true, color: PAL.text, maxW: 11.4 });
  });

  // 35. TODAY & NEXT
  {
    num++;
    startPage(doc, "10 · Today & Next", "What works today vs. what’s next.", num, TOTAL);
    drawCard(doc, { x: 0.65, y: 1.65, w: 5.8, h: 5.0, border: PAL.ok });
    drawText(doc, "WORKING TODAY (BETA)", 0.92, 2.04, { size: 11.5, bold: true, mono: true, color: PAL.ok, maxW: 5.2 });
    ROADMAP_NOW.forEach((r, i) => {
      const y = 2.6 + i * 0.68;
      drawText(doc, r.name, 0.92, y, { size: 13.5, color: PAL.text, maxW: 4.0 });
      drawText(doc, r.tag, 6.18, y, { size: 11, mono: true, color: PAL.ok, align: "right", maxW: 1.2 });
    });

    drawCard(doc, { x: 6.88, y: 1.65, w: 5.8, h: 5.0, border: PAL.warn });
    drawText(doc, "COMING NEXT", 7.15, 2.04, { size: 11.5, bold: true, mono: true, color: PAL.warn, maxW: 5.2 });
    ROADMAP_NEXT.forEach((r, i) => {
      const y = 2.6 + i * 0.68;
      drawText(doc, r.name, 7.15, y, { size: 13.5, color: PAL.text, maxW: 3.9 });
      drawText(doc, r.tag, 12.4, y, { size: 11, mono: true, color: PAL.warn, align: "right", maxW: 1.35 });
    });
  }

  // 36. CLOSING, CREDITS & QR CODE
  {
    num++;
    startPage(doc, "11 · Closing & Credits", "", num, TOTAL);
    drawText(doc, "VERIQ.", 0.65, 1.85, { size: 52, bold: true, color: PAL.text, maxW: 7.2 });
    drawText(doc, "Check locally. Spend AI wisely. Keep control.", 0.65, 2.55, { size: 17, color: PAL.secondary, maxW: 7.2 });
    drawText(doc, "CREDITS", 0.65, 3.4, { size: 11.5, bold: true, mono: true, color: PAL.accent, maxW: 7.2 });
    CREDITS.forEach((name, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      drawText(doc, name, 0.65 + col * 3.5, 3.92 + row * 0.68, { size: 19, bold: true, color: PAL.text, maxW: 3.3 });
    });
    drawText(doc, "https://github.com/apilbhandarimss/Veriq", 0.65, 5.72, { size: 12.5, mono: true, color: PAL.accent, maxW: 7.2 });

    drawCard(doc, { x: 8.35, y: 1.45, w: 4.3, h: 4.95, fill: PAL.surface, border: PAL.borderStrong });
    drawCard(doc, { x: 9.0, y: 1.85, w: 3.0, h: 3.0, fill: PAL.white, border: PAL.white });
    doc.addImage(QR_CODE_DATA_URI, "PNG", 9.18, 2.03, 2.64, 2.64, undefined, "FAST");
    drawText(doc, "Scan to open Veriq on GitHub", 10.5, 5.3, { size: 12.5, color: PAL.secondary, align: "center", maxW: 3.9 });
    drawText(doc, "Questions welcome!", 10.5, 5.72, { size: 11.5, mono: true, color: PAL.accent, align: "center", maxW: 3.9 });
  }

  return { doc, count: TOTAL };
}

export async function exportPresentationPdf() {
  const { doc, count } = await buildPresentationPdf();
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Veriq-Presentation-Expanded.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return count;
}
