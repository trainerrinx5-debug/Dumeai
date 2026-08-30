import type { ToolDefinition } from "@/lib/types";

// Matches things like "728 x 492", "12 + 4 * 3", "what is 5 / 2"
const MATH_PATTERN = /(-?\d+(\.\d+)?)\s*([+\-*x×/])\s*(-?\d+(\.\d+)?)/i;

function safeEvaluate(expr: string): number {
  // Only digits, whitespace, and + - * / ( ) . are allowed — no eval() of
  // arbitrary strings from the model or user.
  const cleaned = expr.replace(/x|×/gi, "*");
  if (!/^[\d\s+\-*/.()]+$/.test(cleaned)) {
    throw new Error("Unsupported expression");
  }
  // eslint-disable-next-line no-new-func
  return Function(`"use strict"; return (${cleaned});`)();
}

export const calculatorTool: ToolDefinition = {
  name: "calculator",
  description: "Evaluates basic arithmetic expressions.",
  match: (message: string) => MATH_PATTERN.test(message),
  run: (message: string) => {
    const match = message.match(/[\d\s+\-*x×/.()]{3,}/i);
    if (!match) return "No valid expression found.";
    try {
      const value = safeEvaluate(match[0]);
      return `${match[0].trim()} = ${value}`;
    } catch {
      return "Could not evaluate that expression.";
    }
  },
};
