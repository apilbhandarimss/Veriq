import { ModelProvider } from "./base.js";

export class MockProvider extends ModelProvider {
  constructor(modelName: string = "mock-evaluator") {
    super(modelName);
  }

  async analyze(
    systemPrompt: string,
    userPrompt: string,
    _responseSchema?: Record<string, unknown>,
    _temperature: number = 0.1
  ): Promise<Record<string, unknown>> {
    const hasCustomInstructions =
      systemPrompt.includes("CUSTOM REVIEW & EXTENSION INSTRUCTIONS") ||
      userPrompt.includes("Active instructions.md");

    if (systemPrompt.includes("risk_level") || systemPrompt.includes("Triage")) {
      const files = Array.from(userPrompt.matchAll(/^- ([^\s(]+) \(\d+ lines\)/gm)).map((m) => m[1]);
      const hasCrit = /Critical:\s*[1-9]\d*/.test(userPrompt);
      const hasHigh = /High:\s*[1-9]\d*/.test(userPrompt);
      const hasAny = /Total:\s*[1-9]\d*/.test(userPrompt);
      const instSuffix = hasCustomInstructions ? " Evaluated against active instructions.md rules." : "";

      if (files.includes("server.cpp") && files.includes("config.py")) {
        return {
          risk_level: "high",
          reason: `Critical resource leaks and credential exposures detected in backend components.${instSuffix}`,
          cohorts: [
            {
              name: "Backend Services & Storage",
              description: "C++ memory management, socket connections, and database queries",
              files: files.filter((f) => f.endsWith(".cpp") || f.includes("database")),
            },
            {
              name: "Configuration & Secrets",
              description: "Credential loading and auth header construction",
              files: files.filter((f) => f.includes("config") || f.includes("auth")),
            },
          ],
          plain_english_summary:
            "The codebase handles configuration and data/network processing. " +
            "Unfreed heap allocations on error paths, unclosed database connections, and hardcoded credentials introduce critical reliability and security risks.",
        };
      }

      const riskLevel = hasCrit || hasHigh ? "high" : hasAny ? "medium" : "low";
      return {
        risk_level: riskLevel,
        reason: hasAny
          ? `Findings detected across active workspace files. Review prioritized diagnostics below.${instSuffix}`
          : `No critical issues detected across scanned files.${instSuffix}`,
        cohorts: [
          {
            name: "Active Workspace",
            description: `Reviewed ${files.length} source file${files.length === 1 ? "" : "s"} in the current directory`,
            files,
          },
        ],
        plain_english_summary: hasAny
          ? `Reviewed ${files.length} file${files.length === 1 ? "" : "s"}. Static and heuristic checks surfaced actionable security, resource lifecycle, and code quality improvements.`
          : `Reviewed ${files.length} file${files.length === 1 ? "" : "s"}. Everything looks clean.`,
      };
    }

    const findings: Array<Record<string, unknown>> = [];
    const fileSections = Array.from(
      userPrompt.matchAll(/--- FILE: ([^\n]+) ---\n([\s\S]*?)--- END FILE:/g)
    );

    // Parse natural-language focus rules from instructions.md / agent instructions
    const instrMatch = systemPrompt.match(/CUSTOM REVIEW & EXTENSION INSTRUCTIONS[^:]*:\n([\s\S]*)$/);
    const instrText = (instrMatch?.[1] || "").toLowerCase();

    for (const [, filePath, numberedBody] of fileSections) {
      if (filePath.toLowerCase().endsWith("instructions.md")) continue;
      const rawLines = numberedBody.split(/\r?\n/).map((l) => l.replace(/^\s*\d+\s*\|\s?/, ""));
      const rawContent = rawLines.join("\n");
      const lower = rawContent.toLowerCase();

      if (
        (rawContent.includes("malloc(") || rawContent.includes("new ")) &&
        filePath.endsWith(".cpp")
      ) {
        const mallocLine = rawLines.findIndex((l) => l.includes("malloc(")) + 1;
        const followedRule = instrText.includes("raii") || instrText.includes("malloc")
          ? " (Enforced via instructions.md)"
          : "";
        findings.push({
          file: filePath,
          line_start: mallocLine || 12,
          line_end: Math.min(rawLines.length, (mallocLine || 12) + 9),
          category: "memory_leak",
          severity: "critical",
          confidence: "certain",
          title: `Unfreed dynamic memory in early-return error branch${followedRule}`,
          explanation:
            "Heap buffer allocated with malloc() is not released before returning nullptr on malformed input, leaking memory on every invalid request.",
          suggested_fix:
            "    std::vector<char> buffer(length + 1024);\n    if (raw_data[0] == '\\0') {\n        std::cerr << \"Malformed payload detected!\\n\";\n        return nullptr;\n    }",
        });
      }

      if (
        (lower.includes("password") || lower.includes("secret") || lower.includes("token")) &&
        /=/.test(rawContent)
      ) {
        const lineIdx = rawLines.findIndex((l) => /GITHUB_ACCESS_TOKEN|API_SECRET_KEY|DATABASE_PASSWORD/i.test(l)) + 1;
        if (lineIdx > 0) {
          findings.push({
            file: filePath,
            line_start: lineIdx,
            line_end: lineIdx,
            category: "security",
            severity: "critical",
            confidence: "certain",
            title: "Credential stored as plaintext literal",
            explanation:
              "Hardcoded credentials in source control can be extracted from repository history and compromise external services.",
            suggested_fix: "DATABASE_PASSWORD = os.environ.get(\"DATABASE_PASSWORD\", \"\")",
          });
        }
      }

      if (rawContent.includes("except:")) {
        const lineIdx = rawLines.findIndex((l) => l.includes("except:")) + 1;
        findings.push({
          file: filePath,
          line_start: lineIdx || 16,
          line_end: Math.min(rawLines.length, (lineIdx || 16) + 3),
          category: "quality",
          severity: "high",
          confidence: "high",
          title: "Bare exception clause masks fatal connection faults",
          explanation:
            "Catching bare exceptions swallows KeyboardInterrupt, SystemExit, and hides root-cause database errors.",
          suggested_fix:
            "    except sqlite3.Error as err:\n        print(f\"Database lookup error: {err}\")\n        return []",
        });
      }

      // Enforce natural-language instructions.md checks
      if ((instrText.includes("key prop") || instrText.includes("accessible")) && filePath.endsWith(".jsx")) {
        const mapIdx = rawLines.findIndex((l) => /\.map\s*\(/.test(l));
        if (mapIdx !== -1 && !rawLines.slice(mapIdx, mapIdx + 4).join(" ").includes("key=")) {
          findings.push({
            file: filePath,
            line_start: mapIdx + 1,
            line_end: mapIdx + 1,
            category: "quality",
            severity: "medium",
            confidence: "high",
            title: "Missing explicit React key prop inside .map() list (instructions.md)",
            explanation: "Repository instructions require explicit key props on rendered JSX lists.",
            suggested_fix: "// Add key={item.id} on the outermost JSX element returned inside .map()",
          });
        }
      }
    }

    return { findings };
  }
}
