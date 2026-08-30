import type { ToolDefinition } from "@/lib/types";
import { calculatorTool } from "./calculator";
import { timeTool } from "./time";

/**
 * Register new tools here. Each tool must actually execute and return real
 * output — never fabricate a tool result. Web search and weather are
 * intentionally NOT included yet: wire them up here once you have a real
 * provider/API key, following the same ToolDefinition shape.
 */
export const TOOLS: ToolDefinition[] = [calculatorTool, timeTool];

export async function runMatchingTools(
  message: string
): Promise<{ tool: string; output: string }[]> {
  const matched = TOOLS.filter((tool) => tool.match(message));

  const results = await Promise.all(
    matched.map(async (tool) => ({
      tool: tool.name,
      output: await tool.run(message),
    }))
  );

  return results;
}
