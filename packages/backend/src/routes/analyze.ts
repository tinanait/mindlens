import { Router, Request, Response } from 'express';
import { config } from '../config';
import { PersonaEngine } from '../services/PersonaEngine';
import { DecisionEngine } from '../services/DecisionEngine';
import { OpenAIAdapter } from '../services/llm/OpenAIAdapter';
import { ClaudeAdapter } from '../services/llm/ClaudeAdapter';
import type { LLMAdapter } from '../services/llm/LLMAdapter';
import type { PersonaResponse } from '@teen-content-guardian/shared';
import type { AnalyzeContentRequest } from '@teen-content-guardian/shared';

const router = Router();

function createAdapter(): LLMAdapter | null {
  if (config.llm.provider === 'claude' && config.llm.anthropicApiKey) {
    return new ClaudeAdapter(config.llm.anthropicApiKey);
  }
  if (config.llm.apiKey) {
    return new OpenAIAdapter(config.llm.apiKey);
  }
  return null;
}

const adapter = createAdapter();

router.post('/', async (req: Request, res: Response) => {
  const startTime = Date.now();
  const { text, imageUrls } = req.body as AnalyzeContentRequest;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({
      status: 'error' as const,
      error: 'Missing required field: text',
    });
    return;
  }

  if (!adapter) {
    res.status(503).json({
      status: 'error' as const,
      error: 'LLM service not configured — set LLM_API_KEY or ANTHROPIC_API_KEY',
    });
    return;
  }

  const engine = new PersonaEngine(adapter);

  try {
    const personaResponses = await engine.analyze(text, imageUrls);

    const decisionEngine = new DecisionEngine();
    const decision = decisionEngine.decide(personaResponses);

    res.json({
      status: 'ok' as const,
      data: {
        personaResponses,
        decision,
      },
      processingTimeMs: Date.now() - startTime,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed';
    res.status(500).json({
      status: 'error' as const,
      error: message,
      processingTimeMs: Date.now() - startTime,
    });
  }
});

export default router;
