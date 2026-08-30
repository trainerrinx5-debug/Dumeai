import { describe, it, expect } from "vitest";
import { calculatorTool } from "../calculator";
import { timeTool } from "../time";
import { runMatchingTools } from "../registry";

describe("calculatorTool", () => {
  it("matches arithmetic expressions", () => {
    expect(calculatorTool.match("what is 728 x 492")).toBe(true);
    expect(calculatorTool.match("hello there")).toBe(false);
  });

  it("evaluates expressions correctly", async () => {
    const result = await calculatorTool.run("what is 728 x 492");
    expect(result).toContain("358176");
  });

  it("rejects unsafe input rather than executing it", async () => {
    const result = await calculatorTool.run("2 + 2; process.exit(1)");
    // Falls back to a safe numeric match, never runs arbitrary code.
    expect(result).toContain("2 + 2");
  });
});

describe("timeTool", () => {
  it("matches time questions", () => {
    expect(timeTool.match("what time is it in tokyo")).toBe(true);
    expect(timeTool.match("what is your name")).toBe(false);
  });

  it("returns a non-empty time string", () => {
    const result = timeTool.run("current time in london") as string;
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("registry", () => {
  it("runs only tools that match the message", async () => {
    const results = await runMatchingTools("what is 2 + 2");
    expect(results.some((r) => r.tool === "calculator")).toBe(true);
    expect(results.some((r) => r.tool === "time")).toBe(false);
  });
});
