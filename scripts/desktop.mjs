import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ELECTRON_DIR = path.join(ROOT, "electron");
const STAGE_DIR = path.join(ELECTRON_DIR, ".stage", "veriq-runtime");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function run(cmd, args, cwd = ROOT, extraEnv = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: "inherit",
    shell: isWin,
    env: { ...process.env, ...extraEnv },
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function ensureRootDeps() {
  const tscBin = path.join(ROOT, "node_modules", ".bin", isWin ? "tsc.cmd" : "tsc");
  const twBin = path.join(ROOT, "node_modules", ".bin", isWin ? "tailwindcss.cmd" : "tailwindcss");
  if (!fs.existsSync(tscBin) || !fs.existsSync(twBin)) {
    console.log("[Veriq Desktop] Installing root dependencies...");
    run(npmCmd, ["install"], ROOT);
  }
}

function runWithRetry(cmd, args, cwd = ROOT, extraEnv = {}, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = spawnSync(cmd, args, {
      cwd,
      stdio: "inherit",
      shell: isWin,
      env: { ...process.env, ...extraEnv },
    });
    if (res.status === 0) return true;
    if (attempt < maxAttempts) {
      console.log(`[Veriq Desktop] Attempt ${attempt}/${maxAttempts} failed; retrying in 2s...`);
      const until = Date.now() + 2000;
      while (Date.now() < until) {
        // brief synchronous backoff
      }
    }
  }
  return false;
}

const MIRROR_ENV = {
  ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://npmmirror.com/mirrors/electron/",
  ELECTRON_BUILDER_BINARIES_MIRROR:
    process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://npmmirror.com/mirrors/electron-builder-binaries/",
};

function getElectronBinaryPath() {
  const distDir = path.join(ELECTRON_DIR, "node_modules", "electron", "dist");
  if (process.platform === "win32") return path.join(distDir, "electron.exe");
  if (process.platform === "darwin") return path.join(distDir, "Electron.app", "Contents", "MacOS", "Electron");
  return path.join(distDir, "electron");
}

function isElectronInstalled() {
  const pathTxt = path.join(ELECTRON_DIR, "node_modules", "electron", "path.txt");
  const binPath = getElectronBinaryPath();
  return fs.existsSync(pathTxt) && fs.existsSync(binPath);
}

function cleanPartialElectronDist() {
  const electronDistDir = path.join(ELECTRON_DIR, "node_modules", "electron", "dist");
  const pathTxt = path.join(ELECTRON_DIR, "node_modules", "electron", "path.txt");
  fs.rmSync(electronDistDir, { recursive: true, force: true });
  fs.rmSync(pathTxt, { force: true });
}

function ensureElectronDeps() {
  const electronBin = path.join(ELECTRON_DIR, "node_modules", ".bin", isWin ? "electron.cmd" : "electron");
  const builderBin = path.join(ELECTRON_DIR, "node_modules", ".bin", isWin ? "electron-builder.cmd" : "electron-builder");
  const rceditPkg = path.join(ELECTRON_DIR, "node_modules", "rcedit", "package.json");
  if (!fs.existsSync(electronBin) || !fs.existsSync(builderBin) || !fs.existsSync(rceditPkg)) {
    console.log("[Veriq Desktop] Installing Electron desktop dependencies...");
    const installed = runWithRetry(npmCmd, ["install"], ELECTRON_DIR, {}, 2);
    if (!installed) {
      console.log("[Veriq Desktop] Direct GitHub download failed; retrying Electron install via mirror...");
      run(npmCmd, ["install"], ELECTRON_DIR, MIRROR_ENV);
    }
  }
  const electronInstallScript = path.join(ELECTRON_DIR, "node_modules", "electron", "install.js");
  if (!isElectronInstalled() && fs.existsSync(electronInstallScript)) {
    console.log("[Veriq Desktop] Completing Electron binary extraction...");
    cleanPartialElectronDist();
    let extracted = runWithRetry("node", [electronInstallScript], ELECTRON_DIR, {}, 2) && isElectronInstalled();
    if (!extracted) {
      console.log("[Veriq Desktop] GitHub Electron binary incomplete or reset; downloading via Electron mirror...");
      cleanPartialElectronDist();
      extracted = runWithRetry("node", [electronInstallScript], ELECTRON_DIR, MIRROR_ENV, 3) && isElectronInstalled();
      if (!extracted) {
        console.error(`[Veriq Desktop] Electron binary missing at ${getElectronBinaryPath()} after extraction.`);
        process.exit(1);
      }
    }
  }
}

function stagePackagedRuntime() {
  console.log("[Veriq Desktop] Staging runtime payload for packaging...");
  fs.rmSync(path.join(ELECTRON_DIR, ".stage"), { recursive: true, force: true });
  fs.mkdirSync(STAGE_DIR, { recursive: true });

  for (const dir of ["dist", "public", "demo_repo"]) {
    const src = path.join(ROOT, dir);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(STAGE_DIR, dir), { recursive: true });
    }
  }

  fs.copyFileSync(path.join(ROOT, "package.json"), path.join(STAGE_DIR, "package.json"));
  const lockFile = path.join(ROOT, "package-lock.json");
  if (fs.existsSync(lockFile)) {
    fs.copyFileSync(lockFile, path.join(STAGE_DIR, "package-lock.json"));
  }

  console.log("[Veriq Desktop] Installing production runtime dependencies...");
  run(npmCmd, ["install", "--omit=dev", "--no-audit", "--no-fund"], STAGE_DIR);
}

function getElectronDistArgs() {
  const electronDistDir = path.join(ELECTRON_DIR, "node_modules", "electron", "dist");
  return isElectronInstalled() ? [`-c.electronDist=${electronDistDir}`] : [];
}

const mode = process.argv[2] || "run";
ensureRootDeps();
ensureElectronDeps();

const ebBin = path.join(ELECTRON_DIR, "node_modules", ".bin", isWin ? "electron-builder.cmd" : "electron-builder");
const distArgs = getElectronDistArgs();
const builderEnv = {
  CSC_IDENTITY_AUTO_DISCOVERY: "false",
  ...(process.platform === "linux" ? { ELECTRON_BUILDER_ALLOW_UNRESOLVED_DEPENDENCIES: "true" } : {}),
};

if (mode === "build") {
  console.log("[Veriq Desktop] Building TypeScript server & offline CSS...");
  run(npmCmd, ["run", "build"], ROOT);
  run("node", ["scripts/generate-icons.mjs"], ROOT);
  stagePackagedRuntime();
  console.log("[Veriq Desktop] Packaging unpacked desktop app (dist-desktop/)...");
  run(ebBin, ["--dir", ...distArgs], ELECTRON_DIR, builderEnv);
} else if (mode === "installer") {
  console.log("[Veriq Desktop] Building TypeScript server & offline CSS...");
  run(npmCmd, ["run", "build"], ROOT);
  run("node", ["scripts/generate-icons.mjs"], ROOT);
  stagePackagedRuntime();
  console.log("[Veriq Desktop] Building Setup installer (dist-desktop/)...");
  const ebArgs = isWin
    ? ["--win", "nsis", ...distArgs]
    : process.platform === "darwin"
    ? ["--mac", "dmg", "zip", ...distArgs]
    : ["--linux", "AppImage", ...distArgs];

  let ok = runWithRetry(ebBin, ebArgs, ELECTRON_DIR, builderEnv, 2);
  if (!ok) {
    console.log("[Veriq Desktop] Retrying installer packaging with binary mirror...");
    ok = runWithRetry(ebBin, ebArgs, ELECTRON_DIR, { ...builderEnv, ...MIRROR_ENV }, 2);
  }
  if (!ok) {
    if (process.platform === "linux") {
      console.log("[Veriq Desktop] AppImage tool download failed; falling back to portable tar.gz + unpacked Linux bundle...");
      run(ebBin, ["--linux", "tar.gz", "dir", ...distArgs], ELECTRON_DIR, { ...builderEnv, ...MIRROR_ENV });
    } else {
      process.exit(1);
    }
  }
} else {
  console.log("[Veriq Desktop] Building offline CSS & launching Electron...");
  run(npmCmd, ["run", "build"], ROOT);
  run("node", ["scripts/generate-icons.mjs"], ROOT);
  run(npmCmd, ["start"], ELECTRON_DIR);
}
