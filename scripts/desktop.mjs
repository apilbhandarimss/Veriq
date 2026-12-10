import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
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
  ELECTRON_MIRROR: process.env.ELECTRON_MIRROR || "https://cdn.npmmirror.com/binaries/electron/",
  ELECTRON_BUILDER_BINARIES_MIRROR:
    process.env.ELECTRON_BUILDER_BINARIES_MIRROR || "https://cdn.npmmirror.com/binaries/electron-builder-binaries/",
};

function getElectronRelativeBinaryPath(platform = process.env.npm_config_platform || process.platform) {
  if (platform === "win32") return "electron.exe";
  if (platform === "darwin" || platform === "mas") return "Electron.app/Contents/MacOS/Electron";
  return "electron";
}

function getElectronBinaryPath() {
  const distDir = path.join(ELECTRON_DIR, "node_modules", "electron", "dist");
  return path.join(distDir, getElectronRelativeBinaryPath());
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

async function downloadFileWithHash(url, destPath) {
  const ac = new AbortController();
  const connectTimer = setTimeout(() => ac.abort(new Error("Connection timeout")), 25000);
  let res;
  try {
    res = await fetch(url, { redirect: "follow", signal: ac.signal });
  } finally {
    clearTimeout(connectTimer);
  }
  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  const totalBytes = Number(res.headers.get("content-length") || 0);
  const hash = crypto.createHash("sha256");
  const out = fs.createWriteStream(destPath);
  let downloaded = 0;
  let nextPctLog = 25;

  try {
    const reader = res.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const buf = Buffer.from(value);
      hash.update(buf);
      downloaded += buf.length;
      if (!out.write(buf)) {
        await new Promise((resolve) => out.once("drain", resolve));
      }
      if (totalBytes > 0) {
        const pct = Math.floor((downloaded / totalBytes) * 100);
        if (pct >= nextPctLog) {
          console.log(`[Veriq Desktop] Downloaded ${Math.min(pct, 100)}% (${(downloaded / 1048576).toFixed(1)} MB)`);
          nextPctLog += 25;
        }
      }
    }
    await new Promise((resolve, reject) => {
      out.on("error", reject);
      out.end(resolve);
    });
  } catch (err) {
    out.destroy();
    fs.rmSync(destPath, { force: true });
    throw err;
  }

  return hash.digest("hex");
}

async function extractElectronZip(zipPath, distDir) {
  if (!isWin) {
    for (const [cmd, args] of [
      ["unzip", ["-oq", zipPath, "-d", distDir]],
      ["bsdtar", ["-xf", zipPath, "-C", distDir]],
    ]) {
      const res = spawnSync(cmd, args, { stdio: "inherit" });
      if (res.status === 0) return;
    }
  }

  const sevenZipPkg = path.join(ELECTRON_DIR, "node_modules", "7zip-bin", "index.js");
  if (fs.existsSync(sevenZipPkg)) {
    const req = createRequire(import.meta.url);
    const { path7za } = req(sevenZipPkg);
    if (path7za && fs.existsSync(path7za)) {
      if (!isWin) {
        try {
          fs.chmodSync(path7za, 0o755);
        } catch {
          // ignore
        }
      }
      const res = spawnSync(path7za, ["x", "-y", `-o${distDir}`, zipPath], { stdio: "inherit" });
      if (res.status === 0) return;
    }
  }

  if (isWin) {
    const tarRes = spawnSync("tar", ["-xf", zipPath, "-C", distDir], { stdio: "inherit" });
    if (tarRes.status === 0) return;
    const psCmd = `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${distDir.replace(/'/g, "''")}' -Force`;
    const psRes = spawnSync("powershell", ["-NoProfile", "-Command", psCmd], { stdio: "inherit" });
    if (psRes.status === 0) return;
  }

  const pyRes = spawnSync("python3", ["-m", "zipfile", "-e", zipPath, distDir], { stdio: "inherit" });
  if (pyRes.status === 0) {
    if (!isWin) {
      for (const binName of ["electron", "chrome-sandbox", "chrome_crashpad_handler"]) {
        const p = path.join(distDir, binName);
        if (fs.existsSync(p)) {
          fs.chmodSync(p, binName === "chrome-sandbox" ? 0o4755 : 0o755);
        }
      }
    }
    return;
  }

  throw new Error("No zip extractor succeeded (tried unzip, bsdtar, 7zip-bin, tar/powershell, python3)");
}

async function downloadAndExtractElectronDirectly() {
  const electronPkgDir = path.join(ELECTRON_DIR, "node_modules", "electron");
  const pkg = JSON.parse(fs.readFileSync(path.join(electronPkgDir, "package.json"), "utf8"));
  const version = String(pkg.version).replace(/^v/, "");
  const platform = process.env.npm_config_platform || process.platform;
  const arch = process.env.npm_config_arch || process.arch;
  const relBinPath = getElectronRelativeBinaryPath(platform);
  const fileName = `electron-v${version}-${platform}-${arch}.zip`;

  let expectedSha256 = null;
  const checksumsPath = path.join(electronPkgDir, "checksums.json");
  if (fs.existsSync(checksumsPath)) {
    try {
      const checksums = JSON.parse(fs.readFileSync(checksumsPath, "utf8"));
      expectedSha256 = checksums[fileName] || null;
    } catch {
      // ignore invalid checksums.json
    }
  }

  const candidateBases = [
    process.env.ELECTRON_MIRROR,
    "https://cdn.npmmirror.com/binaries/electron/",
    "https://npmmirror.com/mirrors/electron/",
    "https://github.com/electron/electron/releases/download/",
  ].filter(Boolean);

  const urls = [...new Set(candidateBases.map((base) => `${base.replace(/\/+$/, "")}/v${version}/${fileName}`))];
  const tempZip = path.join(os.tmpdir(), `veriq-${fileName}-${process.pid}.zip`);
  const distDir = path.join(electronPkgDir, "dist");

  let downloaded = false;
  for (const url of urls) {
    try {
      console.log(`[Veriq Desktop] Fetching ${fileName} from ${url}...`);
      fs.rmSync(tempZip, { force: true });
      const actualSha = await downloadFileWithHash(url, tempZip);
      if (expectedSha256 && actualSha.toLowerCase() !== expectedSha256.toLowerCase()) {
        throw new Error(`SHA-256 mismatch (expected ${expectedSha256}, got ${actualSha})`);
      }
      cleanPartialElectronDist();
      fs.mkdirSync(distDir, { recursive: true });
      console.log("[Veriq Desktop] Extracting Electron archive...");
      await extractElectronZip(tempZip, distDir);

      const srcDts = path.join(distDir, "electron.d.ts");
      const dstDts = path.join(electronPkgDir, "electron.d.ts");
      if (fs.existsSync(srcDts)) {
        fs.renameSync(srcDts, dstDts);
      }
      fs.writeFileSync(path.join(electronPkgDir, "path.txt"), relBinPath, "utf8");

      const binPath = path.join(distDir, relBinPath);
      if (!isWin && fs.existsSync(binPath)) {
        fs.chmodSync(binPath, 0o755);
      }
      if (!isElectronInstalled()) {
        throw new Error(`Extracted archive did not contain ${binPath}`);
      }
      downloaded = true;
      break;
    } catch (err) {
      console.warn(`[Veriq Desktop] Download from ${url} failed: ${err?.message || err}`);
      cleanPartialElectronDist();
    } finally {
      fs.rmSync(tempZip, { force: true });
    }
  }

  return downloaded;
}

async function ensureElectronDeps() {
  const electronBin = path.join(ELECTRON_DIR, "node_modules", ".bin", isWin ? "electron.cmd" : "electron");
  const builderBin = path.join(ELECTRON_DIR, "node_modules", ".bin", isWin ? "electron-builder.cmd" : "electron-builder");
  const rceditPkg = path.join(ELECTRON_DIR, "node_modules", "rcedit", "package.json");
  if (!fs.existsSync(electronBin) || !fs.existsSync(builderBin) || !fs.existsSync(rceditPkg)) {
    console.log("[Veriq Desktop] Installing Electron desktop dependencies...");
    const installed = runWithRetry(npmCmd, ["install"], ELECTRON_DIR, {}, 1);
    if (!installed) {
      console.log("[Veriq Desktop] Direct GitHub download failed; retrying Electron install via mirror...");
      run(npmCmd, ["install"], ELECTRON_DIR, MIRROR_ENV);
    }
  }
  const electronPkgJson = path.join(ELECTRON_DIR, "node_modules", "electron", "package.json");
  if (!isElectronInstalled() && fs.existsSync(electronPkgJson)) {
    console.log("[Veriq Desktop] Downloading & extracting Electron binary...");
    cleanPartialElectronDist();
    const ok = await downloadAndExtractElectronDirectly();
    if (!ok || !isElectronInstalled()) {
      console.error(`[Veriq Desktop] Electron binary missing at ${getElectronBinaryPath()} after all download attempts.`);
      process.exit(1);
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
await ensureElectronDeps();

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

  let ok = runWithRetry(ebBin, ebArgs, ELECTRON_DIR, builderEnv, 1);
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
