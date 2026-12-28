const WEB_SEARCH_TOOL = {
  type: 'function',
  function: {
    name: 'web_search',
    description:
      'Search the web for up-to-date information such as news, sports scores, prices, weather, schedules, software versions, or recent facts.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Specific search query keywords.',
        },
      },
      required: ['query'],
    },
  },
};

function resolveEndpoint(baseUrl) {
  const clean = String(baseUrl || '').replace(/\/+$/, '');
  return clean.endsWith('/chat/completions')
    ? clean
    : `${clean}/chat/completions`;
}

function extractText(content) {
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('')
      .trim();
  }
  return '';
}

async function postChat(endpoint, headers, body, timeoutMs) {
  const safeTimeout = timeoutMs > 0 ? timeoutMs : 25_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), safeTimeout);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = (await res.text().catch(() => '')).slice(0, 200);
      const err = new Error(`HTTP ${res.status}: ${errText}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function createOpenAICompatProvider({
  apiKey,
  model,
  baseUrl,
  timeoutMs = 25_000,
}) {
  if (!baseUrl || !model) {
    throw new Error(
      'AI_BASE_URL and AI_MODEL are required when AI_PROVIDER=openai-compat'
    );
  }
  const endpoint = resolveEndpoint(baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  return {
    provider: 'openai-compat',
    model,
    async generateReply({ systemInstruction, history, userPrompt, searchFn }) {
      const messages = [
        { role: 'system', content: systemInstruction },
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: userPrompt },
      ];

      const body = { model, messages };
      if (searchFn) {
        body.tools = [WEB_SEARCH_TOOL];
        body.tool_choice = 'auto';
      }

      let data;
      try {
        data = await postChat(endpoint, headers, body, timeoutMs);
      } catch (err) {
        // Retry without tools if the endpoint rejects function calling
        if (searchFn && err.status === 400) {
          console.warn('[AI] Endpoint rejected tools (400), retrying without tools.');
          delete body.tools;
          delete body.tool_choice;
          data = await postChat(endpoint, headers, body, timeoutMs);
        } else {
          throw err;
        }
      }

      const msg = data.choices?.[0]?.message;
      const tc = msg?.tool_calls?.find(
        (c) => c?.type === 'function' && c?.function?.name === 'web_search'
      );

      if (searchFn && tc) {
        let query = '';
        try {
          const parsed = JSON.parse(tc.function.arguments || '{}');
          query = String(parsed.query || '').trim();
        } catch {
          query = '';
        }

        console.log(`[SEARCH] openai-compat -> "${query}"`);
        const result = await searchFn(query);

        const followUpBody = {
          model,
          messages: [
            ...messages,
            msg,
            { role: 'tool', tool_call_id: tc.id, content: result.summary },
          ],
          tools: [WEB_SEARCH_TOOL],
          tool_choice: 'none',
        };
        const second = await postChat(
          endpoint,
          headers,
          followUpBody,
          timeoutMs
        );
        return extractText(second.choices?.[0]?.message?.content);
      }

      return extractText(msg?.content);
    },
  };
}
