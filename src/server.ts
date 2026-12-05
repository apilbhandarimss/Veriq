import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import express, { Request, Response } from "express";
import { CacheManager } from "./core/cache.js";
import { DEFAULT_IGNORES } from "./core/indexer.js";
import { ReviewEngine } from "./core/engine.js";
import { ReviewReport } from "./core/schemas.js";
import { ModelRegistry, ModelProviderType } from "./core/modelRegistry.js";
import { extensionRegistry, ExtensionRule } from "./core/extensions.js";
import { settingsStore } from "./core/settings.js";
import {
  BuildTarget,
  ProjectTemplate,
  buildProjectTarget,
  getDeviceTerminalMeta,
  loadProjectTargets,
  runProjectTarget,
  runWorkspaceTerminalCommand,
  saveProjectTargets,
  scaffoldProject,
} from "./core/buildEngine.js";
import { buildProjectDescriptionMarkdown } from "./core/descriptionGenerator.js";
import { GeminiProvider, getProvider, getProviderFromProfile } from "./providers/index.js";
import { MarkdownReporter } from "./reporters/markdown.js";
import { renderHtmlDashboard } from "./web/dashboard.js";

const PORT = 3000;
const HOST = "0.0.0.0";
const WORKSPACE_ROOT = process.cwd();

const PROTECTED_ROOTS = new Set(["src", "node_modules", "dist", ".git", ".veriq_cache"]);
const PROTECTED_FILES = new Set(["package.json", "package-lock.json", "tsconfig.json", ".env", ".env.example"]);

const app = express();
app.use(express.json({ limit: "10mb" }));

// Serve open-source VS Code Monaco Editor assets locally (zero external CDN dependency)
app.use(
  "/monaco/vs",
  express.static(path.join(WORKSPACE_ROOT, "node_modules", "monaco-editor", "min", "vs"))
);

const modelRegistry = new ModelRegistry();
let latestReport: ReviewReport | null = null;

interface TreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: TreeNode[];
}

function resolveWorkspaceFolder(requestedRoot?: string): { name: string; fullPath: string } {
  const raw = (requestedRoot || "demo_repo").trim().replace(/^\/+|\/+$/g, "");
  if (!raw || raw === "." || raw.includes("..")) {
    throw new Error("Invalid folder name.");
  }
  const topSegment = raw.split(/[\\/]/)[0];
  if (PROTECTED_ROOTS.has(topSegment) || topSegment.startsWith(".")) {
    throw new Error(`Access to protected directory '${topSegment}' is not allowed.`);
  }
  const fullPath = path.resolve(WORKSPACE_ROOT, raw);
  if (!fullPath.startsWith(WORKSPACE_ROOT + path.sep)) {
    throw new Error("Folder path must stay within the workspace directory.");
  }
  return { name: raw, fullPath };
}

function resolveSafeChildPath(rootFullPath: string, relPath: string): string {
  const cleanRel = relPath.trim().replace(/^\/+/, "");
  if (!cleanRel || cleanRel.includes("..")) {
    throw new Error("Invalid file path.");
  }
  const parts = cleanRel.split(/[\\/]/);
  if (parts.some((p) => DEFAULT_IGNORES.has(p) || p.startsWith(".env") || PROTECTED_FILES.has(p))) {
    throw new Error("Access to protected path is not allowed.");
  }
  const resolved = path.resolve(rootFullPath, cleanRel);
  if (!resolved.startsWith(rootFullPath + path.sep)) {
    throw new Error("Path must stay within the active folder.");
  }
  return resolved;
}

function buildDirectoryTree(dirPath: string, rootPath: string): TreeNode[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }

  const folders: TreeNode[] = [];
  const files: TreeNode[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".") || DEFAULT_IGNORES.has(entry.name)) {
      continue;
    }
    const full = path.join(dirPath, entry.name);
    const rel = path.relative(rootPath, full).split(path.sep).join("/");
    if (entry.isDirectory()) {
      folders.push({
        name: entry.name,
        path: rel,
        type: "folder",
        children: buildDirectoryTree(full, rootPath),
      });
    } else if (entry.isFile()) {
      files.push({
        name: entry.name,
        path: rel,
        type: "file",
      });
    }
  }

  folders.sort((a, b) => a.name.localeCompare(b.name));
  files.sort((a, b) => a.name.localeCompare(b.name));
  return [...folders, ...files];
}

function listWorkspaceFolders(): string[] {
  const entries = fs.readdirSync(WORKSPACE_ROOT, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith(".") && !PROTECTED_ROOTS.has(e.name))
    .map((e) => e.name)
    .sort((a, b) => (a === "demo_repo" ? -1 : b === "demo_repo" ? 1 : a.localeCompare(b)));
}

function searchFolderFiles(dirPath: string, rootPath: string, query: string) {
  const results: Array<{ file: string; line: number; text: string }> = [];
  const needle = query.toLowerCase();

  const walk = (current: string) => {
    if (results.length >= 100) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (results.length >= 100) return;
      if (entry.name.startsWith(".") || DEFAULT_IGNORES.has(entry.name)) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        try {
          if (fs.statSync(full).size > 500 * 1024) continue;
          const content = fs.readFileSync(full, "utf-8");
          const rel = path.relative(rootPath, full).split(path.sep).join("/");
          const lines = content.split(/\r?\n/);
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].toLowerCase().includes(needle)) {
              results.push({ file: rel, line: i + 1, text: lines[i].trim() });
              if (results.length >= 100) break;
            }
          }
        } catch {
          // skip unreadable
        }
      }
    }
  };

  walk(dirPath);
  return results;
}

async function executeReview(options?: {
  targetPath?: string;
  files?: Record<string, string>;
  rootName?: string;
  providerName?: string;
  modelId?: string;
  types?: string[];
  enableCache?: boolean;
}): Promise<ReviewReport> {
  let provider;
  let agentInstructions: string | undefined;
  let agentName = "Veriq Reviewer";
  if (options?.modelId) {
    const profile = modelRegistry.get(options.modelId);
    if (!profile) {
      throw new Error(`Unknown model profile: ${options.modelId}`);
    }
    provider = getProviderFromProfile(profile);
    agentInstructions = profile.systemInstructions;
    agentName = profile.name;
  } else {
    provider = getProvider(options?.providerName);
    agentName = provider.modelName || "Veriq Reviewer";
  }

  const engine = new ReviewEngine(
    provider,
    new CacheManager(),
    options?.enableCache ?? true,
    agentName
  );

  if (options?.files && typeof options.files === "object") {
    return engine.runReviewOnFiles(
      options.rootName || "local-folder",
      options.files,
      options?.types,
      12000,
      agentInstructions
    );
  }

  const { fullPath } = resolveWorkspaceFolder(options?.targetPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Target folder does not exist: ${options?.targetPath || "demo_repo"}`);
  }
  return engine.runReview(fullPath, options?.types, 12000, agentInstructions);
}

async function runReviewTask(options?: {
  targetPath?: string;
  files?: Record<string, string>;
  rootName?: string;
  providerName?: string;
  modelId?: string;
  types?: string[];
  enableCache?: boolean;
}): Promise<ReviewReport> {
  let report = await executeReview(options);
  if (
    !options?.providerName &&
    !options?.modelId &&
    report.triage.cohorts.length === 0 &&
    report.triage.reason.startsWith("Automated risk calculation")
  ) {
    report = await executeReview({
      ...options,
      providerName: "mock",
      enableCache: false,
    });
  }
  latestReport = report;
  return report;
}

let initialScanPromise: Promise<ReviewReport> | null = null;

function getOrStartInitialReport(): Promise<ReviewReport> {
  if (initialScanPromise) {
    return initialScanPromise;
  }
  if (latestReport) {
    return Promise.resolve(latestReport);
  }
  initialScanPromise = runReviewTask({ targetPath: "demo_repo", modelId: "mock-default" }).finally(() => {
    initialScanPromise = null;
  });
  return initialScanPromise;
}

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Workspace & Filesystem APIs
app.get("/api/workspace/folders", (_req: Request, res: Response) => {
  try {
    res.json({ folders: listWorkspaceFolders() });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/workspace/folders", (req: Request, res: Response) => {
  try {
    const name = String((req.body as { name?: string })?.name || "").trim();
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(name)) {
      res.status(400).json({ error: "Folder name must contain only letters, numbers, dashes, or underscores." });
      return;
    }
    const { fullPath } = resolveWorkspaceFolder(name);
    fs.mkdirSync(fullPath, { recursive: true });
    res.json({ name, folders: listWorkspaceFolders() });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/workspace/scaffold", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { name?: string; template?: ProjectTemplate };
    const name = String(body.name || "").trim();
    const template = body.template;
    if (template !== "cpp" && template !== "python" && template !== "react") {
      res.status(400).json({ error: "Template must be 'cpp', 'python', or 'react'." });
      return;
    }
    const projectDir = scaffoldProject(WORKSPACE_ROOT, name, template);
    res.json({
      name,
      template,
      folders: listWorkspaceFolders(),
      targets: loadProjectTargets(projectDir),
    });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

// Toolchain & Path Settings
app.get("/api/settings", (_req: Request, res: Response) => {
  res.json(settingsStore.get());
});

app.put("/api/settings", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { toolchain?: Record<string, unknown> };
    const updated = settingsStore.updateToolchain(body.toolchain || {});
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

// CMake, Compiler, Custom Targets & Sandboxed Workspace Terminal
app.get("/api/build/targets", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const { fullPath } = resolveWorkspaceFolder(rootParam);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: "Project folder not found." });
      return;
    }
    res.json({ targets: loadProjectTargets(fullPath) });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.put("/api/build/targets", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; targets?: BuildTarget[] };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const saved = saveProjectTargets(fullPath, Array.isArray(body.targets) ? body.targets : []);
    res.json({ targets: saved });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/build/compile", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; targetId?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const result = await buildProjectTarget(fullPath, String(body.targetId || ""), settingsStore.get().toolchain);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/build/run", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; targetId?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const result = await runProjectTarget(fullPath, String(body.targetId || ""), settingsStore.get().toolchain);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.get("/api/terminal/info", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId : rootParam;
    const { fullPath } = resolveWorkspaceFolder(rootParam);
    res.json(getDeviceTerminalMeta(fullPath, sessionId));
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/terminal/exec", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; command?: string; sessionId?: string };
    const rootName = body.root || "demo_repo";
    const { fullPath } = resolveWorkspaceFolder(rootName);
    const result = await runWorkspaceTerminalCommand(
      fullPath,
      String(body.command || ""),
      settingsStore.get().toolchain,
      body.sessionId || rootName
    );
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.get("/api/fs/tree", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const { name, fullPath } = resolveWorkspaceFolder(rootParam);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: `Folder '${name}' does not exist.` });
      return;
    }
    res.json({
      root: name,
      tree: buildDirectoryTree(fullPath, fullPath),
    });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

function extractWorkspaceSymbols(dirPath: string, rootPath: string) {
  const symbols: Array<{ name: string; kind: string; file: string; line: number; detail: string }> = [];
  const walk = (current: string) => {
    if (symbols.length >= 500) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (symbols.length >= 500) return;
      if (entry.name.startsWith(".") || DEFAULT_IGNORES.has(entry.name)) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        try {
          if (fs.statSync(full).size > 300 * 1024) continue;
          const content = fs.readFileSync(full, "utf-8");
          const rel = path.relative(rootPath, full).split(path.sep).join("/");
          const lines = content.split(/\r?\n/);
          lines.forEach((line, idx) => {
            if (symbols.length >= 500) return;
            const pyFn = line.match(/^\s*(?:async\s+)?def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
            if (pyFn) {
              symbols.push({ name: pyFn[1], kind: "function", file: rel, line: idx + 1, detail: `def ${pyFn[1]}(${pyFn[2]})` });
              return;
            }
            const pyCls = line.match(/^\s*class\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
            if (pyCls) {
              symbols.push({ name: pyCls[1], kind: "class", file: rel, line: idx + 1, detail: `class ${pyCls[1]}` });
              return;
            }
            const jsFn = line.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(([^)]*)\)/);
            if (jsFn) {
              symbols.push({ name: jsFn[1], kind: "function", file: rel, line: idx + 1, detail: `function ${jsFn[1]}(${jsFn[2]})` });
              return;
            }
            const jsConst = line.match(/^\s*(?:export\s+)?(?:const|let|interface|type|class)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/);
            if (jsConst) {
              symbols.push({ name: jsConst[1], kind: "variable", file: rel, line: idx + 1, detail: line.trim().slice(0, 80) });
              return;
            }
            const cppFn = line.match(/^\s*(?:[\w:*&<>]+\s+)+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^;)]*)\)\s*\{/);
            if (cppFn && !["if", "for", "while", "switch", "catch"].includes(cppFn[1])) {
              symbols.push({ name: cppFn[1], kind: "function", file: rel, line: idx + 1, detail: `${cppFn[1]}(${cppFn[2]})` });
            }
          });
        } catch {
          // skip unreadable
        }
      }
    }
  };
  walk(dirPath);
  return symbols;
}

app.get("/api/fs/search", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q) {
      res.json({ results: [] });
      return;
    }
    const { fullPath } = resolveWorkspaceFolder(rootParam);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: "Folder does not exist." });
      return;
    }
    res.json({ results: searchFolderFiles(fullPath, fullPath, q) });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.get("/api/fs/symbols", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const { fullPath } = resolveWorkspaceFolder(rootParam);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: "Folder does not exist." });
      return;
    }
    res.json({ symbols: extractWorkspaceSymbols(fullPath, fullPath) });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.get("/api/fs/file", (req: Request, res: Response) => {
  try {
    const rootParam = typeof req.query.root === "string" ? req.query.root : "demo_repo";
    const fileParam = typeof req.query.path === "string" ? req.query.path : "";
    const { fullPath } = resolveWorkspaceFolder(rootParam);
    const targetFile = resolveSafeChildPath(fullPath, fileParam);
    if (!fs.existsSync(targetFile) || !fs.statSync(targetFile).isFile()) {
      res.status(404).json({ error: `File not found: ${fileParam}` });
      return;
    }
    const content = fs.readFileSync(targetFile, "utf-8");
    res.json({ path: fileParam, content });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/fs/file", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; path?: string; content?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const targetFile = resolveSafeChildPath(fullPath, String(body.path || ""));
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, String(body.content ?? ""), "utf-8");
    res.json({ ok: true, path: body.path });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/fs/folder", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; path?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const targetDir = resolveSafeChildPath(fullPath, String(body.path || ""));
    fs.mkdirSync(targetDir, { recursive: true });
    res.json({ ok: true, path: body.path });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/fs/rename", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; oldPath?: string; newPath?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const srcPath = resolveSafeChildPath(fullPath, String(body.oldPath || ""));
    const destPath = resolveSafeChildPath(fullPath, String(body.newPath || ""));
    if (!fs.existsSync(srcPath)) {
      res.status(404).json({ error: "Source path not found." });
      return;
    }
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.renameSync(srcPath, destPath);
    res.json({ ok: true, oldPath: body.oldPath, newPath: body.newPath });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.delete("/api/fs/entry", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as { root?: string; path?: string };
    const { fullPath } = resolveWorkspaceFolder(body.root || "demo_repo");
    const targetPath = resolveSafeChildPath(fullPath, String(body.path || ""));
    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: "Path not found." });
      return;
    }
    fs.rmSync(targetPath, { recursive: true, force: true });
    res.json({ ok: true, path: body.path });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

// Model Registry APIs (secrets read server-side from process.env only)
app.get("/api/models", (_req: Request, res: Response) => {
  res.json({
    models: modelRegistry.list(),
    envStatus: modelRegistry.getEnvStatus(),
  });
});

app.post("/api/models", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      name?: string;
      role?: string;
      providerType?: ModelProviderType;
      modelId?: string;
      baseUrl?: string;
      envKeyVar?: string;
      temperature?: number;
      systemInstructions?: string;
    };
    const allowedTypes: ModelProviderType[] = ["mock", "gemini", "claude", "ollama", "openai-compatible"];
    if (!body.providerType || !allowedTypes.includes(body.providerType)) {
      res.status(400).json({ error: "Invalid provider type." });
      return;
    }
    const created = modelRegistry.add({
      name: String(body.name || ""),
      role: body.role,
      providerType: body.providerType,
      modelId: String(body.modelId || ""),
      baseUrl: body.baseUrl,
      envKeyVar: body.envKeyVar,
      temperature: typeof body.temperature === "number" ? body.temperature : 0.1,
      systemInstructions: body.systemInstructions,
    });
    res.json({ model: created, models: modelRegistry.list(), envStatus: modelRegistry.getEnvStatus() });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.patch("/api/models/:id", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      name?: string;
      role?: string;
      modelId?: string;
      baseUrl?: string;
      envKeyVar?: string;
      temperature?: number;
      systemInstructions?: string;
    };
    const updated = modelRegistry.update(String(req.params.id || ""), body);
    if (!updated) {
      res.status(404).json({ error: "Agent / model profile not found." });
      return;
    }
    res.json({ model: updated, models: modelRegistry.list(), envStatus: modelRegistry.getEnvStatus() });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.delete("/api/models/:id", (req: Request, res: Response) => {
  const removed = modelRegistry.remove(String(req.params.id || ""));
  if (!removed) {
    res.status(400).json({ error: "Cannot delete built-in or missing model." });
    return;
  }
  res.json({ models: modelRegistry.list(), envStatus: modelRegistry.getEnvStatus() });
});

app.post("/api/models/:id/test", async (req: Request, res: Response) => {
  const profile = modelRegistry.get(String(req.params.id || ""));
  if (!profile) {
    res.status(404).json({ ok: false, message: "Model profile not found." });
    return;
  }

  if (profile.providerType === "mock") {
    res.json({ ok: true, message: "Mock evaluator ready (offline)." });
    return;
  }

  if (profile.providerType === "gemini") {
    const envKey = profile.envKeyVar ? process.env[profile.envKeyVar] : process.env.GEMINI_API_KEY;
    const provider = new GeminiProvider(envKey, profile.modelId);
    const result = await provider.testConnection();
    res.json(result);
    return;
  }

  if (profile.providerType === "claude") {
    const keySet = profile.envKeyVar ? Boolean(process.env[profile.envKeyVar]) : false;
    res.json({
      ok: keySet,
      message: keySet
        ? `${profile.envKeyVar} is configured on server.`
        : `${profile.envKeyVar || "API key"} is not set in server environment.`,
    });
    return;
  }

  const base = (profile.baseUrl || (profile.providerType === "ollama" ? "http://localhost:11434" : "http://localhost:1234/v1")).replace(/\/+$/, "");
  const checkUrl = profile.providerType === "ollama" ? `${base}/api/tags` : `${base}/models`;
  const headers: Record<string, string> = {};
  const token = profile.envKeyVar ? process.env[profile.envKeyVar] : undefined;
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const resp = await fetch(checkUrl, { headers, signal: controller.signal });
    res.json({
      ok: resp.ok,
      message: resp.ok
        ? `Connected to ${base} (HTTP ${resp.status}).`
        : `Endpoint responded with HTTP ${resp.status}.`,
    });
  } catch (err) {
    res.json({
      ok: false,
      message: `Unreachable (${base}): ${String(err)}`,
    });
  } finally {
    clearTimeout(timer);
  }
});

// Extensions Registry & Open VSX Open-Source Marketplace APIs
app.get("/api/extensions", (_req: Request, res: Response) => {
  res.json({ extensions: extensionRegistry.list() });
});

app.get("/api/extensions/marketplace", async (req: Request, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const query = q || "python";
  const url = `https://open-vsx.org/api/-/search?query=${encodeURIComponent(query)}&size=18&sortBy=downloadCount&sortOrder=desc`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) {
      res.status(502).json({ error: `Open VSX returned HTTP ${resp.status}` });
      return;
    }
    const data = (await resp.json()) as {
      extensions?: Array<{
        namespace?: string;
        name?: string;
        displayName?: string;
        version?: string;
        description?: string;
        downloadCount?: number;
        verified?: boolean;
        url?: string;
      }>;
    };

    const installedIds = new Set(extensionRegistry.list().map((e) => e.id));
    const items = (data.extensions || []).map((item) => {
      const id = `${item.namespace}.${item.name}`;
      return {
        id,
        namespace: item.namespace || "",
        name: item.name || "",
        displayName: item.displayName || item.name || "",
        version: item.version || "latest",
        description: item.description || "",
        downloadCount: item.downloadCount || 0,
        verified: Boolean(item.verified),
        installed: installedIds.has(id),
      };
    });

    res.json({ results: items });
  } catch (err) {
    res.status(502).json({ error: `Failed to reach Open VSX registry: ${String(err)}` });
  } finally {
    clearTimeout(timer);
  }
});

function stripJsonc(input: string): string {
  let out = "";
  let inString = false;
  let escape = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];
    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false;
        out += ch;
      }
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([\]}])/g, "$1");
}

function extractVsixEntryText(zipBuffer: Buffer, relPath: string): string | null {
  const normalizedTarget = `extension/${relPath.replace(/^\.?\//, "")}`.toLowerCase();
  // Locate End of Central Directory (0x06054b50) scanning backwards
  let eocdOffset = -1;
  const minOffset = Math.max(0, zipBuffer.length - 65558);
  for (let i = zipBuffer.length - 22; i >= minOffset; i--) {
    if (zipBuffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) return null;

  const totalEntries = zipBuffer.readUInt16LE(eocdOffset + 10);
  let cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < totalEntries; i++) {
    if (cdOffset + 46 > zipBuffer.length || zipBuffer.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const method = zipBuffer.readUInt16LE(cdOffset + 10);
    const compressedSize = zipBuffer.readUInt32LE(cdOffset + 20);
    const nameLen = zipBuffer.readUInt16LE(cdOffset + 28);
    const extraLen = zipBuffer.readUInt16LE(cdOffset + 30);
    const commentLen = zipBuffer.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = zipBuffer.readUInt32LE(cdOffset + 42);
    const entryName = zipBuffer.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString("utf-8").toLowerCase();

    if (entryName === normalizedTarget || entryName.endsWith("/" + relPath.replace(/^\.?\//, "").toLowerCase())) {
      if (zipBuffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) return null;
      const lfhNameLen = zipBuffer.readUInt16LE(localHeaderOffset + 26);
      const lfhExtraLen = zipBuffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
      const compressed = zipBuffer.subarray(dataStart, dataStart + compressedSize);
      if (method === 0) return compressed.toString("utf-8");
      if (method === 8) return zlib.inflateRawSync(compressed).toString("utf-8");
      return null;
    }
    cdOffset += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

app.post("/api/extensions/install-openvsx", async (req: Request, res: Response) => {
  const body = (req.body || {}) as { namespace?: string; name?: string };
  const namespace = String(body.namespace || "").trim();
  const name = String(body.name || "").trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(namespace) || !/^[a-zA-Z0-9_.-]+$/.test(name)) {
    res.status(400).json({ error: "Invalid Open VSX extension identifier." });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const metaResp = await fetch(`https://open-vsx.org/api/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}`, {
      signal: controller.signal,
    });
    if (!metaResp.ok) {
      res.status(metaResp.status).json({ error: `Extension not found on Open VSX (${namespace}.${name}).` });
      return;
    }

    const meta = (await metaResp.json()) as {
      displayName?: string;
      version?: string;
      description?: string;
      license?: string;
      repository?: string;
      categories?: string[];
      tags?: string[];
      files?: { manifest?: string; download?: string };
    };

    let languages: string[] = [];
    let themeData:
      | {
          id: string;
          label: string;
          base: "vs-dark" | "vs";
          colors: Record<string, string>;
          rules: Array<{ token: string; foreground?: string; background?: string; fontStyle?: string }>;
        }
      | undefined;

    if (meta.files?.manifest) {
      try {
        const manResp = await fetch(meta.files.manifest, { signal: controller.signal });
        if (manResp.ok) {
          const manifest = (await manResp.json()) as {
            contributes?: {
              languages?: Array<{ id?: string }>;
              themes?: Array<{ label?: string; uiTheme?: string; path?: string }>;
            };
          };
          languages = (manifest.contributes?.languages || [])
            .map((l) => l.id || "")
            .filter(Boolean);

          const firstTheme = manifest.contributes?.themes?.[0];
          if (firstTheme && firstTheme.path) {
            let rawThemeText: string | null = null;
            if (meta.files.download) {
              try {
                const vsixResp = await fetch(meta.files.download, { signal: controller.signal });
                if (vsixResp.ok) {
                  const cl = Number(vsixResp.headers.get("content-length") || "0");
                  if (cl <= 8 * 1024 * 1024) {
                    const buf = Buffer.from(await vsixResp.arrayBuffer());
                    rawThemeText = extractVsixEntryText(buf, firstTheme.path);
                  }
                }
              } catch {
                // fallback below
              }
            }
            if (!rawThemeText && meta.version) {
              const cleanThemePath = firstTheme.path.replace(/^\.\//, "");
              const themeUrl = `https://open-vsx.org/api/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}/${encodeURIComponent(meta.version)}/file/${cleanThemePath}`;
              const themeResp = await fetch(themeUrl, { signal: controller.signal });
              if (themeResp.ok) rawThemeText = await themeResp.text();
            }
            if (rawThemeText) {
              try {
                const parsedTheme = JSON.parse(stripJsonc(rawThemeText)) as {
                  colors?: Record<string, string>;
                  tokenColors?: Array<{
                    scope?: string | string[];
                    settings?: { foreground?: string; background?: string; fontStyle?: string };
                  }>;
                };
                const rules: Array<{ token: string; foreground?: string; background?: string; fontStyle?: string }> = [];
                for (const tc of parsedTheme.tokenColors || []) {
                  const scopes = Array.isArray(tc.scope) ? tc.scope : tc.scope ? [tc.scope] : [];
                  for (const s of scopes.slice(0, 3)) {
                    if (tc.settings) {
                      rules.push({
                        token: String(s).split(" ")[0],
                        foreground: tc.settings.foreground?.replace(/^#/, ""),
                        background: tc.settings.background?.replace(/^#/, ""),
                        fontStyle: tc.settings.fontStyle,
                      });
                    }
                  }
                }
                const validColors: Record<string, string> = {};
                for (const [k, v] of Object.entries(parsedTheme.colors || {})) {
                  if (typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v)) {
                    validColors[k] = v;
                  }
                }
                themeData = {
                  id: `${namespace}-${name}`.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                  label: firstTheme.label || meta.displayName || name,
                  base: firstTheme.uiTheme === "vs" ? "vs" : "vs-dark",
                  colors: validColors,
                  rules,
                };
              } catch {
                // Skip non-standard theme JSON
              }
            }
          }
        }
      } catch {
        // Manifest optional
      }
    }

    const categories = Array.isArray(meta.categories) ? meta.categories : [];
    const kind = categories.includes("Formatters")
      ? "formatter"
      : categories.includes("Linters")
      ? "analyzer"
      : "marketplace";

    const installed = extensionRegistry.addOpenVsxExtension({
      id: `${namespace}.${name}`,
      name: meta.displayName || name,
      version: meta.version || "1.0.0",
      author: namespace,
      description: meta.description || "Open-source VS Code extension from Open VSX.",
      kind,
      enabled: true,
      builtIn: false,
      source: "open-vsx",
      namespace,
      categories,
      repository: meta.repository,
      license: meta.license,
      languages,
      themeData,
    });

    res.json({ extension: installed, extensions: extensionRegistry.list() });
  } catch (err) {
    res.status(502).json({ error: `Failed to install Open VSX extension: ${String(err)}` });
  } finally {
    clearTimeout(timer);
  }
});

app.patch("/api/extensions/:id", (req: Request, res: Response) => {
  const body = (req.body || {}) as { enabled?: boolean; instructionsMd?: string };
  const extId = String(req.params.id || "");
  let updated = extensionRegistry.get(extId) || null;
  if (!updated) {
    res.status(404).json({ error: "Extension not found." });
    return;
  }
  if (typeof body.enabled === "boolean") {
    updated = extensionRegistry.toggle(extId, body.enabled);
  }
  if (typeof body.instructionsMd === "string") {
    updated = extensionRegistry.updateInstructions(extId, body.instructionsMd);
  }
  res.json({ extension: updated, extensions: extensionRegistry.list() });
});

app.post("/api/extensions", (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      name?: string;
      description?: string;
      extensions?: string[] | string;
      pattern?: string;
      category?: ExtensionRule["category"];
      severity?: ExtensionRule["severity"];
      title?: string;
      explanation?: string;
      suggested_fix?: string;
      instructionsMd?: string;
    };
    const extList = Array.isArray(body.extensions)
      ? body.extensions
      : String(body.extensions || "*")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const created = extensionRegistry.addCustom({
      name: String(body.name || ""),
      description: body.description,
      extensions: extList,
      pattern: body.pattern ? String(body.pattern) : undefined,
      category: body.category,
      severity: body.severity,
      title: body.title ? String(body.title) : undefined,
      explanation: body.explanation,
      suggested_fix: body.suggested_fix,
      instructionsMd: body.instructionsMd ? String(body.instructionsMd) : undefined,
    });
    res.json({ extension: created, extensions: extensionRegistry.list() });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.delete("/api/extensions/:id", (req: Request, res: Response) => {
  const removed = extensionRegistry.remove(String(req.params.id || ""));
  if (!removed) {
    res.status(400).json({ error: "Cannot uninstall built-in or missing extension." });
    return;
  }
  res.json({ extensions: extensionRegistry.list() });
});

// Review & Report APIs
app.get("/api/report", async (_req: Request, res: Response) => {
  try {
    const report = await getOrStartInitialReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get("/api/report.md", async (_req: Request, res: Response) => {
  try {
    const report = await getOrStartInitialReport();
    const markdown = MarkdownReporter.render(report);
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.send(markdown);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/review", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      path?: string;
      files?: Record<string, string>;
      rootName?: string;
      provider?: string;
      modelId?: string;
      types?: string[];
      noCache?: boolean;
    };
    const report = await runReviewTask({
      targetPath: body.path,
      files: body.files,
      rootName: body.rootName,
      providerName: body.provider,
      modelId: body.modelId,
      types: Array.isArray(body.types) ? body.types : undefined,
      enableCache: !body.noCache,
    });
    const usedExternalModel =
      (body.modelId && body.modelId !== "mock-default") ||
      (body.provider && body.provider.toLowerCase() !== "mock");
    if (usedExternalModel && report.llm_error) {
      res.status(502).json({ error: report.llm_error, report });
      return;
    }
    res.json(report);
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/review/file", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      root?: string;
      path?: string;
      content?: string;
      instructionsMd?: string;
      modelId?: string;
    };
    const filePath = String(body.path || "").trim();
    if (!filePath) {
      res.status(400).json({ error: "File path is required." });
      return;
    }
    let content = typeof body.content === "string" ? body.content : undefined;
    let workspaceInstructions = typeof body.instructionsMd === "string" ? body.instructionsMd : "";

    if (body.root) {
      const { fullPath } = resolveWorkspaceFolder(body.root);
      if (content === undefined) {
        const target = resolveSafeChildPath(fullPath, filePath);
        if (!fs.existsSync(target)) {
          res.status(404).json({ error: `File not found: ${filePath}` });
          return;
        }
        content = fs.readFileSync(target, "utf-8");
      }
      if (!workspaceInstructions) {
        const instPath = path.join(fullPath, "instructions.md");
        if (fs.existsSync(instPath)) {
          workspaceInstructions = fs.readFileSync(instPath, "utf-8");
        }
      }
    }

    const filesMap: Record<string, string> = { [filePath]: content || "" };
    if (workspaceInstructions && filePath !== "instructions.md") {
      filesMap["instructions.md"] = workspaceInstructions;
    }

    const report = await executeReview({
      files: filesMap,
      rootName: body.root || "live-file",
      modelId: body.modelId,
      enableCache: false,
    });
    if (body.modelId && body.modelId !== "mock-default" && report.llm_error) {
      res.status(502).json({ error: report.llm_error });
      return;
    }
    res.json({
      file: filePath,
      findings: report.findings.filter((f) => f.file === filePath),
      duration_seconds: report.duration_seconds,
    });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.post("/api/project/description", async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as {
      root?: string;
      files?: Record<string, string>;
      rootName?: string;
      modelId?: string;
      saveToWorkspace?: boolean;
      fileName?: string;
    };

    const report = await runReviewTask({
      targetPath: body.files ? undefined : body.root || "demo_repo",
      files: body.files,
      rootName: body.rootName,
      modelId: body.modelId || "mock-default",
      enableCache: false,
    });

    let projectDir: string | undefined;
    let projectName = body.rootName || body.root || "workspace";
    if (!body.files) {
      const resolved = resolveWorkspaceFolder(body.root || "demo_repo");
      projectDir = resolved.fullPath;
      projectName = resolved.name;
    }

    const markdown = buildProjectDescriptionMarkdown({
      projectName,
      projectDir,
      filesMap: body.files,
      report,
    });

    const outNameRaw = String(body.fileName || "PROJECT_DESCRIPTION.md").trim().replace(/^\/+/, "");
    const outName = outNameRaw.endsWith(".md") ? outNameRaw : `${outNameRaw}.md`;

    if (body.saveToWorkspace !== false && projectDir) {
      const targetFile = resolveSafeChildPath(projectDir, outName);
      fs.writeFileSync(targetFile, markdown, "utf-8");
    }

    res.json({ path: outName, markdown, report });
  } catch (err) {
    res.status(400).json({ error: String(err) });
  }
});

app.get("/", async (_req: Request, res: Response) => {
  try {
    const report = await getOrStartInitialReport();
    const html = renderHtmlDashboard(
      report,
      modelRegistry.list(),
      extensionRegistry.list(),
      modelRegistry.getEnvStatus(),
      settingsStore.get()
    );
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (err) {
    res.status(500).send(`Error running Veriq review: ${String(err)}`);
  }
});

app.listen(PORT, HOST, () => {
  console.log(`[Veriq IDE] Serving workspace editor at http://${HOST}:${PORT}`);
  void getOrStartInitialReport().catch((err) => {
    console.warn(`[Veriq] Initial demo_repo scan deferred: ${String(err)}`);
  });
});
