export function createMemoryStore({
  maxMsgs = 12,
  ttlMs = 3_600_000,
  maxChats = 200,
} = {}) {
  const store = new Map();
  const safeMaxMsgs = Math.max(2, maxMsgs);
  const safeMaxChats = Math.max(1, maxChats);

  function pruneIfExpired(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() - entry.updatedAt > ttlMs) {
      store.delete(key);
      return null;
    }
    return entry;
  }

  function get(key) {
    const entry = pruneIfExpired(key);
    if (!entry) return [];
    // Refresh insertion order for simple LRU-style eviction
    store.delete(key);
    store.set(key, entry);
    return [...entry.messages];
  }

  function append(key, role, content) {
    const text = String(content || '').trim();
    if (!text) return;
    const entry = pruneIfExpired(key);
    const messages = entry ? [...entry.messages] : [];
    messages.push({ role, content: text });
    const trimmed = messages.slice(-safeMaxMsgs);

    store.delete(key);
    store.set(key, { messages: trimmed, updatedAt: Date.now() });

    while (store.size > safeMaxChats) {
      const oldestKey = store.keys().next().value;
      store.delete(oldestKey);
    }
  }

  function clear(key) {
    store.delete(key);
  }

  return { get, append, clear };
}
