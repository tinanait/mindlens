import { OpenAIAdapter } from '../../../../backend/src/services/llm/OpenAIAdapter';
import { getLLMConfig } from './config';

let adapter: OpenAIAdapter | null = null;

export function getLLMAdapter(): OpenAIAdapter {
  if (!adapter) {
    const config = getLLMConfig();
    adapter = new OpenAIAdapter(config.apiKey, config.model, config.apiUrl);
  }
  return adapter;
}
