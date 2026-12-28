import { createGeminiProvider } from './gemini.js';
import { createOpenAICompatProvider } from './openaiCompat.js';

export function createAIClient(config) {
  const provider = String(config.provider || 'gemini').trim().toLowerCase();

  if (provider === 'gemini') {
    return createGeminiProvider(config);
  }
  if (provider === 'openai-compat') {
    return createOpenAICompatProvider(config);
  }

  throw new Error(
    `Unsupported AI_PROVIDER "${provider}". Choose: gemini | openai-compat`
  );
}
