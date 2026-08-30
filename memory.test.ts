import { describe, it, expect, beforeEach, vi } from "vitest";

// Minimal localStorage + crypto stub since these tests run in a Node
// environment, not a browser.
function installBrowserStubs() {
  const store = new Map<string, string>();

  (globalThis as any).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  };

  if (!globalThis.crypto || !("randomUUID" in globalThis.crypto)) {
    (globalThis as any).crypto = {
      randomUUID: () => Math.random().toString(36).slice(2),
    };
  }
}

describe("memory", () => {
  beforeEach(() => {
    vi.resetModules();
    installBrowserStubs();
  });

  it("saves and retrieves memories", async () => {
    const { saveMemory, getMemories } = await import("../memory");
    saveMemory("User likes concise answers");
    const memories = getMemories();
    expect(memories).toHaveLength(1);
    expect(memories[0].content).toBe("User likes concise answers");
  });

  it("searches memories by substring", async () => {
    const { saveMemory, searchMemories } = await import("../memory");
    saveMemory("Loves Hinglish captions");
    saveMemory("Prefers dark mode UI");
    expect(searchMemories("hinglish")).toHaveLength(1);
  });

  it("deletes a single memory", async () => {
    const { saveMemory, deleteMemory, getMemories } = await import("../memory");
    const m = saveMemory("Temporary note");
    deleteMemory(m.id);
    expect(getMemories()).toHaveLength(0);
  });

  it("clears all memories", async () => {
    const { saveMemory, clearMemories, getMemories } = await import("../memory");
    saveMemory("One");
    saveMemory("Two");
    clearMemories();
    expect(getMemories()).toHaveLength(0);
  });
});
