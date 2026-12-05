import fs from "node:fs";
import path from "node:path";

export interface ToolchainSettings {
  cppCompiler: string;
  cCompiler: string;
  cmakeBin: string;
  pythonBin: string;
  nodeBin: string;
  defaultCppStd: "c++17" | "c++20" | "c++23";
  extraPaths: string[];
}

export interface WorkspaceSettings {
  toolchain: ToolchainSettings;
}

const DEFAULT_SETTINGS: WorkspaceSettings = {
  toolchain: {
    cppCompiler: "g++",
    cCompiler: "gcc",
    cmakeBin: "cmake",
    pythonBin: "python3",
    nodeBin: "node",
    defaultCppStd: "c++17",
    extraPaths: [],
  },
};

function sanitizeBinName(val: unknown, fallback: string): string {
  const s = String(val ?? "").trim();
  if (!s) return fallback;
  if (!/^[a-zA-Z0-9_./+-]{1,128}$/.test(s) || s.includes("..")) {
    throw new Error(`Invalid toolchain executable path: ${s}`);
  }
  return s;
}

function sanitizePaths(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const item of list) {
    const p = String(item ?? "").trim();
    if (!p) continue;
    if (!/^[a-zA-Z0-9_./:~ -]{1,260}$/.test(p) || p.includes("..")) {
      throw new Error(`Invalid PATH entry: ${p}`);
    }
    if (!out.includes(p)) out.push(p);
  }
  return out.slice(0, 20);
}

export class SettingsStore {
  private readonly storeFile: string;
  private data: WorkspaceSettings;

  constructor(cacheDir: string = ".veriq_cache") {
    this.storeFile = path.resolve(cacheDir, "settings.json");
    this.data = structuredClone(DEFAULT_SETTINGS);
    this.load();
  }

  private load(): void {
    if (!fs.existsSync(this.storeFile)) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.storeFile, "utf-8")) as Partial<WorkspaceSettings>;
      if (raw?.toolchain) {
        this.data.toolchain = {
          cppCompiler: sanitizeBinName(raw.toolchain.cppCompiler, "g++"),
          cCompiler: sanitizeBinName(raw.toolchain.cCompiler, "gcc"),
          cmakeBin: sanitizeBinName(raw.toolchain.cmakeBin, "cmake"),
          pythonBin: sanitizeBinName(raw.toolchain.pythonBin, "python3"),
          nodeBin: sanitizeBinName(raw.toolchain.nodeBin, "node"),
          defaultCppStd:
            raw.toolchain.defaultCppStd === "c++20" || raw.toolchain.defaultCppStd === "c++23"
              ? raw.toolchain.defaultCppStd
              : "c++17",
          extraPaths: sanitizePaths(raw.toolchain.extraPaths),
        };
      }
    } catch {
      // Keep defaults on malformed settings
    }
  }

  private save(): void {
    try {
      fs.mkdirSync(path.dirname(this.storeFile), { recursive: true });
      fs.writeFileSync(this.storeFile, JSON.stringify(this.data, null, 2), "utf-8");
    } catch {
      // Ephemeral fallback
    }
  }

  get(): WorkspaceSettings {
    return structuredClone(this.data);
  }

  updateToolchain(patch: Partial<ToolchainSettings>): WorkspaceSettings {
    const next: ToolchainSettings = {
      cppCompiler:
        patch.cppCompiler !== undefined
          ? sanitizeBinName(patch.cppCompiler, "g++")
          : this.data.toolchain.cppCompiler,
      cCompiler:
        patch.cCompiler !== undefined
          ? sanitizeBinName(patch.cCompiler, "gcc")
          : this.data.toolchain.cCompiler,
      cmakeBin:
        patch.cmakeBin !== undefined
          ? sanitizeBinName(patch.cmakeBin, "cmake")
          : this.data.toolchain.cmakeBin,
      pythonBin:
        patch.pythonBin !== undefined
          ? sanitizeBinName(patch.pythonBin, "python3")
          : this.data.toolchain.pythonBin,
      nodeBin:
        patch.nodeBin !== undefined
          ? sanitizeBinName(patch.nodeBin, "node")
          : this.data.toolchain.nodeBin,
      defaultCppStd:
        patch.defaultCppStd === "c++17" || patch.defaultCppStd === "c++20" || patch.defaultCppStd === "c++23"
          ? patch.defaultCppStd
          : this.data.toolchain.defaultCppStd,
      extraPaths:
        patch.extraPaths !== undefined ? sanitizePaths(patch.extraPaths) : this.data.toolchain.extraPaths,
    };
    this.data.toolchain = next;
    this.save();
    return this.get();
  }
}

export const settingsStore = new SettingsStore();
