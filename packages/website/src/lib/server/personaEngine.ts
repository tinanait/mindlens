import { PersonaEngine } from '../../../../backend/src/services/PersonaEngine';
import { ResponseCache } from '../../../../backend/src/services/ResponseCache';
import { getLLMAdapter } from './llmAdapter';

let engineInstance: PersonaEngine | null = null;

export function getPersonaEngine(): PersonaEngine {
  if (!engineInstance) {
    const adapter = getLLMAdapter();
    const cache = new ResponseCache();
    engineInstance = new PersonaEngine(adapter, {
      perCallTimeoutMs: 45_000,
      totalTimeoutMs: 60_000,
    }, cache);
  }
  return engineInstance;
}
