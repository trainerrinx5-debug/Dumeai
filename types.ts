export type Role = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface Memory {
  id: string;
  content: string;
  createdAt: number;
}

export type OrbState = "idle" | "listening" | "thinking" | "speaking" | "error";

export interface ToolResult {
  tool: string;
  input: string;
  output: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  /** Returns true if this tool should handle the given user message. */
  match: (message: string) => boolean;
  /** Executes the tool and returns a plain-text result. */
  run: (message: string) => Promise<string> | string;
}
