export abstract class ModelProvider {
  public readonly modelName?: string;

  constructor(modelName?: string) {
    this.modelName = modelName;
  }

  abstract analyze(
    systemPrompt: string,
    userPrompt: string,
    responseSchema?: Record<string, unknown>,
    temperature?: number
  ): Promise<Record<string, unknown>>;

  static extractJsonFromText(text: string): Record<string, unknown> {
    let trimmed = text.trim();

    // 1. Direct parse attempt
    try {
      return JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      // continue
    }

    // 2. Extract from markdown code fences
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      const candidate = match[1].trim();
      try {
        return JSON.parse(candidate) as Record<string, unknown>;
      } catch {
        trimmed = candidate;
      }
    }

    // 3. Find outermost curly braces or brackets
    const braceStart = trimmed.indexOf("{");
    const bracketStart = trimmed.indexOf("[");

    if (braceStart !== -1 && (bracketStart === -1 || braceStart < bracketStart)) {
      const braceEnd = trimmed.lastIndexOf("}");
      if (braceEnd !== -1) {
        const candidate = trimmed.slice(braceStart, braceEnd + 1);
        try {
          return JSON.parse(candidate) as Record<string, unknown>;
        } catch {
          // continue
        }
      }
    } else if (bracketStart !== -1) {
      const bracketEnd = trimmed.lastIndexOf("]");
      if (bracketEnd !== -1) {
        const candidate = trimmed.slice(bracketStart, bracketEnd + 1);
        try {
          return JSON.parse(candidate) as Record<string, unknown>;
        } catch {
          // continue
        }
      }
    }

    // 4. Fallback: try removing trailing commas before braces
    const cleaned = trimmed.replace(/,\s*([\]}])/g, "$1");
    try {
      return JSON.parse(cleaned) as Record<string, unknown>;
    } catch (err) {
      throw new Error(`Failed to parse model output into JSON: ${String(err)}\nRaw output:\n${trimmed.slice(0, 500)}`);
    }
  }
}
