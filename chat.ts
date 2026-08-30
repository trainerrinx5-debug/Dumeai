import { getGeminiClient, getGeminiModelName } from "./client";
import { DUM_E_SYSTEM_PROMPT, buildMemoryContext, buildToolContext } from "./prompts";
import { runMatchingTools } from "@/lib/tools/registry";
import type { ChatMessage } from "@/lib/types";

interface GenerateReplyOptions {
  messages: ChatMessage[];
  memories?: string[];
}

export async function generateReply({
  messages,
  memories = [],
}: GenerateReplyOptions): Promise<{ reply: string; toolsUsed: string[] }> {
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");

  const toolOutputs = lastUserMessage
    ? await runMatchingTools(lastUserMessage.content)
    : [];

  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: getGeminiModelName(),
    systemInstruction:
      DUM_E_SYSTEM_PROMPT +
      buildMemoryContext(memories) +
      buildToolContext(toolOutputs),
  });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: m.content }],
  }));

  const chat = model.startChat({ history });
  const lastText = messages[messages.length - 1]?.content ?? "";

  const result = await chat.sendMessage(lastText);
  const reply = result.response.text();

  return { reply, toolsUsed: toolOutputs.map((t) => t.tool) };
}
