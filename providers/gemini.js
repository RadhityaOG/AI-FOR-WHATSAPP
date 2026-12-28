import { GoogleGenAI, Type } from '@google/genai';

const WEB_SEARCH_TOOL = {
  functionDeclarations: [
    {
      name: 'web_search',
      description:
        'Search the web for up-to-date information such as news, sports scores, prices, weather, schedules, software versions, or recent facts.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          query: {
            type: Type.STRING,
            description: 'Specific search query keywords.',
          },
        },
        required: ['query'],
      },
    },
  ],
};

export function createGeminiProvider({ apiKey, model }) {
  if (!apiKey) {
    throw new Error('AI_API_KEY is required when AI_PROVIDER=gemini');
  }
  const ai = new GoogleGenAI({ apiKey });
  const activeModel = model || 'gemini-3.5-flash-lite';

  return {
    provider: 'gemini',
    model: activeModel,
    async generateReply({ systemInstruction, history, userPrompt, searchFn }) {
      const contents = history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      contents.push({ role: 'user', parts: [{ text: userPrompt }] });

      const baseConfig = { systemInstruction };
      if (searchFn) baseConfig.tools = [WEB_SEARCH_TOOL];

      const first = await ai.models.generateContent({
        model: activeModel,
        contents,
        config: baseConfig,
      });

      const call = first.functionCalls?.find((c) => c.name === 'web_search');
      if (searchFn && call) {
        const query = String(call.args?.query || '').trim();
        console.log(`[SEARCH] gemini -> "${query}"`);
        const result = await searchFn(query);

        const modelContent = first.candidates?.[0]?.content || {
          role: 'model',
          parts: [{ functionCall: call }],
        };
        contents.push(modelContent);
        contents.push({
          role: 'user',
          parts: [
            {
              functionResponse: {
                name: call.name,
                response: { result: result.summary },
              },
            },
          ],
        });

        // Force mode NONE on the second pass to prevent tool-call loops
        const second = await ai.models.generateContent({
          model: activeModel,
          contents,
          config: {
            systemInstruction,
            tools: [WEB_SEARCH_TOOL],
            toolConfig: { functionCallingConfig: { mode: 'NONE' } },
          },
        });
        return String(second.text || '').trim();
      }

      return String(first.text || '').trim();
    },
  };
}
