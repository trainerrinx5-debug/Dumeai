import type { Memory } from "@/lib/types";

/**
 * V1 memory store: browser localStorage. This is intentionally isolated
 * behind these five functions so it can be swapped for Postgres/Supabase/etc.
 * later without touching any UI code.
 */

const STORAGE_KEY = "dume:memories";

function readAll(): Memory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Memory[]) : [];
  } catch {
    return [];
  }
}

function writeAll(memories: Memory[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

export function saveMemory(content: string): Memory {
  const memories = readAll();
  const memory: Memory = {
    id: crypto.randomUUID(),
    content: content.trim(),
    createdAt: Date.now(),
  };
  memories.push(memory);
  writeAll(memories);
  return memory;
}

export function getMemories(): Memory[] {
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

export function searchMemories(query: string): Memory[] {
  const q = query.toLowerCase();
  return readAll().filter((m) => m.content.toLowerCase().includes(q));
}

export function deleteMemory(id: string): void {
  writeAll(readAll().filter((m) => m.id !== id));
}

export function clearMemories(): void {
  writeAll([]);
}
