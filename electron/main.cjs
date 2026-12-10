const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

app.commandLine.appendSwitch("no-proxy-server");
app.commandLine.appendSwitch("proxy-bypass-list", "<-loopback>;127.0.0.1;localhost");

const ROOT_DIR = app.isPackaged
  ? path.join(process.resourcesPath, "veriq-runtime")
  : path.resolve(__dirname, "..");
const ICON_PATH = path.join(__dirname, "build", "icon.png");
let mainWindow = null;
let serverProc = null;
let cachedServerUrl = null;
let embeddedServerStarted = false;

function getEnvFilePath() {
  return app.isPackaged
    ? path.join(app.getPath("userData"), ".env")
    : path.join(ROOT_DIR, ".env");
}

function runUiAction(expr) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.executeJavaScript(expr).catch(() => {});
}

function probeHealth(serverUrl) {
  return new Promise((resolve) => {
    const req = http.get(`${serverUrl}/api/health`, { timeout: 1500 }, (res) => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 400);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServerReady(serverUrl, maxWaitMs = 10000) {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    if (await probeHealth(serverUrl)) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

function allocateFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = addr && typeof addr === "object" ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

function resolveRuntimeConfig() {
  const distEntry = path.join(ROOT_DIR, "dist", "server.js");
  const tsEntry = path.join(ROOT_DIR, "src", "server.ts");
  const useCompiled = fs.existsSync(distEntry);
  const cacheDir = app.isPackaged
    ? path.join(app.getPath("userData"), ".veriq_cache")
    : path.join(ROOT_DIR, ".veriq_cache");

  let demoWorkspaceDir = path.join(ROOT_DIR, "demo_repo");
  if (app.isPackaged) {
    const writableDemo = path.join(app.getPath("userData"), "demo_repo");
    const bundledDemo = path.join(ROOT_DIR, "demo_repo");
    try {
      if (!fs.existsSync(writableDemo) && fs.existsSync(bundledDemo)) {
        fs.cpSync(bundledDemo, writableDemo, { recursive: true });
      }
      if (fs.existsSync(writableDemo)) {
        demoWorkspaceDir = writableDemo;
      }
    } catch {
      // Fallback to bundled demo_repo if copy fails
    }
  }

  let runtimePath = process.env.PATH || "";
  if (process.platform === "darwin") {
    const macExtras = ["/opt/homebrew/bin", "/opt/homebrew/sbin", "/usr/local/bin", "/usr/bin", "/bin"];
    const parts = runtimePath.split(":").filter(Boolean);
    for (const extra of macExtras) {
      if (!parts.includes(extra)) parts.unshift(extra);
    }
    runtimePath = parts.join(":");
  }

  return {
    distEntry,
    tsEntry,
    useCompiled,
    cacheDir,
    demoWorkspaceDir,
    runtimePath,
    envFilePath: getEnvFilePath(),
  };
}

async function startEmbeddedServer(cfg) {
  if (embeddedServerStarted && cachedServerUrl) {
    if (await waitForServerReady(cachedServerUrl, 3000)) {
      return cachedServerUrl;
    }
  }
  const freePort = Number(process.env.VERIQ_DESKTOP_PORT || "0") || (await allocateFreePort());
  process.env.PATH = cfg.runtimePath;
  process.env.HOST = "127.0.0.1";
  process.env.PORT = String(freePort);
  process.env.VERIQ_CACHE_DIR = cfg.cacheDir;
  process.env.VERIQ_ENV_FILE_PATH = cfg.envFilePath;
  if (fs.existsSync(cfg.demoWorkspaceDir)) {
    process.env.VERIQ_DEFAULT_WORKSPACE = cfg.demoWorkspaceDir;
  }
  process.chdir(ROOT_DIR);
  await import(pathToFileURL(cfg.distEntry).href);
  embeddedServerStarted = true;
  const fallbackUrl = `http://127.0.0.1:${freePort}`;
  const ready = await waitForServerReady(fallbackUrl, 10000);
  if (!ready) {
    throw new Error(`Embedded server did not respond at ${fallbackUrl}`);
  }
  cachedServerUrl = fallbackUrl;
  return fallbackUrl;
}

function startVeriqServer() {
  if (cachedServerUrl && (embeddedServerStarted || (serverProc && !serverProc.killed))) {
    return Promise.resolve(cachedServerUrl);
  }
  const cfg = resolveRuntimeConfig();

  return new Promise((resolve, reject) => {
    const cmd = cfg.useCompiled ? process.execPath : process.platform === "win32" ? "npx.cmd" : "npx";
    const args = cfg.useCompiled ? [cfg.distEntry] : ["tsx", cfg.tsEntry];

    const env = {
      ...process.env,
      PATH: cfg.runtimePath,
      HOST: "127.0.0.1",
      PORT: process.env.VERIQ_DESKTOP_PORT || "0",
      VERIQ_CACHE_DIR: cfg.cacheDir,
      VERIQ_ENV_FILE_PATH: cfg.envFilePath,
      ...(fs.existsSync(cfg.demoWorkspaceDir) ? { VERIQ_DEFAULT_WORKSPACE: cfg.demoWorkspaceDir } : {}),
      ...(cfg.useCompiled ? { ELECTRON_RUN_AS_NODE: "1" } : {}),
    };

    try {
      serverProc = spawn(cmd, args, {
        cwd: ROOT_DIR,
        env,
        shell: process.platform === "win32" && !cfg.useCompiled,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (spawnErr) {
      if (cfg.useCompiled) {
        startEmbeddedServer(cfg).then(resolve, reject);
        return;
      }
      reject(spawnErr);
      return;
    }

    let settled = false;
    let stdoutBuf = "";
    let stderrBuf = "";
    const finishFallbackOrReject = (reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        if (serverProc && !serverProc.killed) serverProc.kill();
      } catch {}
      if (cfg.useCompiled) {
        startEmbeddedServer(cfg).then(resolve, (embErr) => {
          reject(new Error(`${reason}\n\nEmbedded fallback error: ${embErr.message}\n${stderrBuf}`));
        });
      } else {
        reject(new Error(`${reason}\n${stderrBuf}`));
      }
    };

    const timeout = setTimeout(() => {
      finishFallbackOrReject("Timed out waiting for Veriq local server to start.");
    }, 15000);

    serverProc.on("error", (err) => {
      finishFallbackOrReject(`Failed to spawn Veriq local server: ${err.message}`);
    });

    serverProc.stdout.on("data", (chunk) => {
      stdoutBuf += chunk.toString("utf8");
      const match = stdoutBuf.match(/Serving workspace editor at (http:\/\/[^\s\r\n]+)/);
      if (match && !settled) {
        let candidateUrl = match[1].replace("http://0.0.0.0:", "http://127.0.0.1:");
        settled = true;
        clearTimeout(timeout);
        waitForServerReady(candidateUrl, 8000).then((ok) => {
          if (ok) {
            cachedServerUrl = candidateUrl;
            resolve(candidateUrl);
          } else if (cfg.useCompiled) {
            startEmbeddedServer(cfg).then(resolve, reject);
          } else {
            reject(new Error(`Veriq server bound ${candidateUrl} but health check failed.\n${stderrBuf}`));
          }
        });
      }
    });

    serverProc.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString("utf8");
    });

    serverProc.on("exit", (code) => {
      cachedServerUrl = null;
      finishFallbackOrReject(`Veriq server exited early (code ${code}).`);
    });
  });
}

function buildAppMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about" },
              { type: "separator" },
              { label: "Settings...", accelerator: "Cmd+,", click: () => runUiAction("openSettingsModal('general')") },
              { type: "separator" },
              { role: "services" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit" },
            ],
          },
        ]
      : []),
    {
      label: "File",
      submenu: [
        { label: "New File...", accelerator: "CmdOrCtrl+N", click: () => runUiAction("promptInlineCreate('file')") },
        {
          label: "Open Folder...",
          accelerator: "CmdOrCtrl+O",
          click: async () => {
            if (!mainWindow) return;
            const res = await dialog.showOpenDialog(mainWindow, {
              properties: ["openDirectory"],
            });
            if (!res.canceled && res.filePaths[0]) {
              const target = JSON.stringify(res.filePaths[0]);
              runUiAction(`if (typeof openWorkspacePathDirect === 'function') openWorkspacePathDirect(${target});`);
            }
          },
        },
        { label: "Save", accelerator: "CmdOrCtrl+S", click: () => runUiAction("saveActiveFile()") },
        { label: "Close Tab", accelerator: "CmdOrCtrl+W", click: () => runUiAction("if (state.activeFile) closeTab(state.activeFile);") },
        { type: "separator" },
        isMac ? { role: "close" } : { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
        { type: "separator" },
        { label: "Find in File", accelerator: "CmdOrCtrl+F", click: () => runUiAction("runEditorCommand('actions.find')") },
        { label: "Replace in File", accelerator: "CmdOrCtrl+H", click: () => runUiAction("runEditorCommand('editor.action.startFindReplaceAction')") },
        { label: "Format Document", click: () => runUiAction("formatActiveFile()") },
      ],
    },
    {
      label: "Selection",
      submenu: [
        { role: "selectAll" },
        { label: "Duplicate Line Down", click: () => runUiAction("runEditorCommand('editor.action.copyLinesDownAction')") },
        { label: "Move Line Up", click: () => runUiAction("runEditorCommand('editor.action.moveLinesUpAction')") },
        { label: "Move Line Down", click: () => runUiAction("runEditorCommand('editor.action.moveLinesDownAction')") },
        { label: "Toggle Line Comment", accelerator: "CmdOrCtrl+/", click: () => runUiAction("runEditorCommand('editor.action.commentLine')") },
      ],
    },
    {
      label: "View",
      submenu: [
        { label: "Command Palette...", accelerator: "CmdOrCtrl+Shift+P", click: () => runUiAction("openPalette(true)") },
        { type: "separator" },
        { label: "Explorer", click: () => runUiAction("setSidebarView('explorer')") },
        { label: "Search", click: () => runUiAction("setSidebarView('search')") },
        { label: "Source Control (Git)", click: () => runUiAction("setSidebarView('git')") },
        { label: "Problems / Review", accelerator: "CmdOrCtrl+Shift+M", click: () => runUiAction("toggleProblemsPanel()") },
        { label: "Terminal", accelerator: "CmdOrCtrl+`", click: () => runUiAction("openTerminalTab()") },
        { label: "Toggle Primary Sidebar", accelerator: "CmdOrCtrl+B", click: () => runUiAction("executeShortcutAction('toggleSidebar')") },
        { type: "separator" },
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Go",
      submenu: [
        { label: "Quick Open File...", accelerator: "CmdOrCtrl+P", click: () => runUiAction("openPalette(false)") },
        { label: "Go to Line...", accelerator: "CmdOrCtrl+G", click: () => runUiAction("runEditorCommand('editor.action.gotoLine')") },
        { label: "Go to Symbol...", click: () => runUiAction("runEditorCommand('editor.action.quickOutline')") },
      ],
    },
    {
      label: "Run",
      submenu: [
        { label: "Build Active Target", accelerator: "CmdOrCtrl+Shift+B", click: () => runUiAction("buildActiveTarget()") },
        { label: "Run Active Target", accelerator: "F5", click: () => runUiAction("runActiveTarget()") },
        { label: "Run AI / Code Review", accelerator: "CmdOrCtrl+Shift+R", click: () => runUiAction("runWorkspaceReview()") },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  const serverUrl = await startVeriqServer();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 680,
    title: "Veriq — Code Editor & Review",
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    backgroundColor: "#131519",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.platform !== "darwin") {
    mainWindow.setMenuBarVisibility(false);
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http://127.0.0.1") || url.startsWith("http://localhost")) {
      return { action: "allow" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  await mainWindow.webContents.session.setProxy({ mode: "direct" }).catch(() => {});

  let lastLoadErr = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await mainWindow.loadURL(serverUrl);
      lastLoadErr = null;
      break;
    } catch (err) {
      lastLoadErr = err;
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  if (lastLoadErr) {
    throw lastLoadErr;
  }
}

ipcMain.handle("veriq:open-folder", async () => {
  if (!mainWindow) return null;
  const res = await dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"],
  });
  return res.canceled ? null : res.filePaths[0] || null;
});

ipcMain.handle("veriq:open-env-file", async () => {
  const envPath = getEnvFilePath();
  try {
    fs.mkdirSync(path.dirname(envPath), { recursive: true });
    if (!fs.existsSync(envPath)) {
      const examplePath = path.join(ROOT_DIR, ".env.example");
      let initial = [
        "# Veriq IDE Environment Variables",
        "# Save this file after editing keys; Veriq reloads it automatically.",
        "GEMINI_API_KEY=",
        "NVIDIA_API_KEY=",
        "OPENAI_API_KEY=",
        "ANTHROPIC_API_KEY=",
        "OLLAMA_HOST=http://127.0.0.1:11434",
        "",
      ].join("\n");
      if (fs.existsSync(examplePath)) {
        const exampleContent = fs.readFileSync(examplePath, "utf-8");
        initial = `# Veriq IDE Environment Variables\n# Save this file after editing keys; Veriq reloads it automatically.\n\n${exampleContent}`;
      }
      fs.writeFileSync(envPath, initial, "utf-8");
    }
    const openErr = await shell.openPath(envPath);
    if (openErr) {
      shell.showItemInFolder(envPath);
      return { ok: true, path: envPath, revealedOnly: true, warning: openErr };
    }
    return { ok: true, path: envPath };
  } catch (err) {
    return { ok: false, path: envPath, error: err instanceof Error ? err.message : String(err) };
  }
});

app.whenReady().then(async () => {
  if (process.platform === "darwin" && app.dock && fs.existsSync(ICON_PATH)) {
    try {
      app.dock.setIcon(ICON_PATH);
    } catch {
      // Ignore invalid icon
    }
  }
  buildAppMenu();
  try {
    await createWindow();
  } catch (err) {
    dialog.showErrorBox("Veriq Startup Error", err instanceof Error ? err.message : String(err));
    app.quit();
  }
});

app.on("activate", async () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    try {
      await createWindow();
    } catch (err) {
      dialog.showErrorBox("Veriq Startup Error", err instanceof Error ? err.message : String(err));
    }
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    if (serverProc && !serverProc.killed) {
      serverProc.kill("SIGTERM");
    }
    app.quit();
  }
});

app.on("before-quit", () => {
  if (serverProc && !serverProc.killed) {
    serverProc.kill("SIGTERM");
  }
});
