export async function tavilySearch(
  query,
  { apiKey, timeoutMs = 8000, maxResults = 5 } = {}
) {
  if (!apiKey || !String(query || '').trim()) {
    return { ok: false, summary: 'Web search is disabled or query is empty.' };
  }

  const safeTimeout = timeoutMs > 0 ? timeoutMs : 8000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), safeTimeout);

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: String(query).trim(),
        search_depth: 'basic',
        max_results: Math.min(Math.max(1, maxResults), 10),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      return { ok: false, summary: `Web search failed (HTTP ${res.status}).` };
    }

    const data = await res.json();
    const items = Array.isArray(data.results) ? data.results : [];
    if (!items.length) {
      return { ok: true, summary: 'No relevant results found.' };
    }

    const lines = items.map((item, idx) => {
      const title = String(item.title || 'Untitled').trim();
      const url = String(item.url || '').trim();
      const content = String(item.content || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 300);
      return `${idx + 1}. ${title} (${url}): ${content}`;
    });

    return { ok: true, summary: lines.join('\n') };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : 'network error';
    return { ok: false, summary: `Web search failed (${reason}).` };
  } finally {
    clearTimeout(timer);
  }
}
