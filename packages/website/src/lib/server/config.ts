// No dotenv — Next.js automatically loads env vars from .env.local

export interface LLMConfig {
  apiKey: string;
  apiUrl: string;
  model: string;
}

export function getLLMConfig(): LLMConfig {
  const apiKey = process.env.LLM_API_KEY;
  const apiUrl = process.env.LLM_API_URL ?? 'https://openrouter.ai/api/v1';
  const model = process.env.LLM_API_MODEL ?? 'deepseek/deepseek-v4-flash';

  if (!apiKey) {
    throw new Error('LLM_API_KEY environment variable is not set');
  }

  return { apiKey, apiUrl, model };
}

export function isLLMConfigured(): boolean {
  return !!process.env.LLM_API_KEY;
}
