import type { LLMAdapter } from './llm/LLMAdapter';
import type { PersonaConfig, PersonaResponse } from '@teen-content-guardian/shared';
import { EmotionalState } from '@teen-content-guardian/shared';
import { personas } from '../personas';
import type { ResponseCache } from './ResponseCache';

export interface PersonaEngineConfig {
  perCallTimeoutMs: number;
  totalTimeoutMs: number;
  maxRetries: number;
}

const DEFAULT_CONFIG: PersonaEngineConfig = {
  perCallTimeoutMs: 10_000,
  totalTimeoutMs: 15_000,
  maxRetries: 1,
};

function buildUserMessage(text: string, imageUrls?: string[]): string {
  if (imageUrls && imageUrls.length > 0) {
    return `请阅读以下社交媒体内容和图片，然后以你的角色身份，将你的内心反应输出为JSON格式：\n\n${text}`;
  }
  return `请阅读以下社交媒体内容，然后以你的角色身份，将你的内心反应输出为JSON格式：\n\n${text}`;
}

function clampDangerScore(raw: unknown): number {
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 5;
  return Math.max(0, Math.min(10, Math.round(raw)));
}

function parseEmotionalState(raw: unknown): EmotionalState {
  if (typeof raw === 'string') {
    const normalized = raw.toLowerCase().trim();
    if (Object.values(EmotionalState).includes(normalized as EmotionalState)) {
      return normalized as EmotionalState;
    }
  }
  return EmotionalState.NEUTRAL;
}

function extractJson(raw: string): string {
  const trimmed = raw.trim();

  const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }

  const braceStart = trimmed.indexOf('{');
  const braceEnd = trimmed.lastIndexOf('}');
  if (braceStart !== -1 && braceEnd > braceStart) {
    return trimmed.slice(braceStart, braceEnd + 1);
  }

  return trimmed;
}

function parsePersonaResponse(
  rawContent: string,
  persona: PersonaConfig,
): PersonaResponse {
  try {
    const jsonStr = extractJson(rawContent);
    const parsed = JSON.parse(jsonStr);

    return {
      personaId: persona.id,
      personaName: persona.name,
      innerMonologue:
        typeof parsed.innerMonologue === 'string' ? parsed.innerMonologue : '',
      emotionalState: parseEmotionalState(parsed.emotionalState),
      cognitiveDistortions: Array.isArray(parsed.cognitiveDistortions)
        ? parsed.cognitiveDistortions.filter(
            (d: unknown): d is string => typeof d === 'string',
          )
        : [],
      dangerScore: clampDangerScore(parsed.dangerScore),
      reasoning: typeof parsed.reasoning === 'string' ? parsed.reasoning : '',
      timestamp: Date.now(),
    };
  } catch {
    return {
      personaId: persona.id,
      personaName: persona.name,
      innerMonologue: '',
      emotionalState: EmotionalState.NEUTRAL,
      cognitiveDistortions: [],
      dangerScore: 5,
      reasoning: '',
      timestamp: Date.now(),
      error: 'Failed to parse LLM JSON response',
    };
  }
}

function neutralErrorResponse(
  persona: PersonaConfig,
  error: string,
): PersonaResponse {
  return {
    personaId: persona.id,
    personaName: persona.name,
    innerMonologue: '',
    emotionalState: EmotionalState.NEUTRAL,
    cognitiveDistortions: [],
    dangerScore: 5,
    reasoning: '',
    timestamp: Date.now(),
    error,
  };
}

export class PersonaEngine {
  private readonly adapter: LLMAdapter;
  private readonly config: PersonaEngineConfig;
  private readonly cache?: ResponseCache;

  constructor(
    adapter: LLMAdapter,
    config?: Partial<PersonaEngineConfig>,
    cache?: ResponseCache,
  ) {
    this.adapter = adapter;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.cache = cache;
  }

  async analyze(
    text: string,
    imageUrls?: string[],
  ): Promise<PersonaResponse[]> {
    const userMessage = buildUserMessage(text, imageUrls);

    const personaPromises = personas.map((persona) =>
      this.callPersona(persona, userMessage, imageUrls, text).catch(
        (err): PersonaResponse =>
          neutralErrorResponse(
            persona,
            err instanceof Error ? err.message : String(err),
          ),
      ),
    );

    if (this.config.totalTimeoutMs <= 0) {
      return Promise.all(personaPromises);
    }

    const timeoutPromise = new Promise<PersonaResponse[]>(
      (resolve) =>
        setTimeout(resolve, this.config.totalTimeoutMs, []),
    );

    const results = await Promise.race([
      Promise.all(personaPromises),
      timeoutPromise,
    ]);

    if (results.length === 0) {
      return personas.map((p) =>
        neutralErrorResponse(p, 'Total timeout exceeded'),
      );
    }

    return results;
  }

  private async callPersona(
    persona: PersonaConfig,
    userMessage: string,
    imageUrls: string[] | undefined,
    rawText: string,
  ): Promise<PersonaResponse> {
    if (this.cache) {
      const cacheKey = this.cache.getKey(rawText, persona.id);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      const controller = new AbortController();

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () => {
            controller.abort();
            reject(new Error('Per-call timeout exceeded'));
          },
          this.config.perCallTimeoutMs,
        ),
      );

      try {
        const callPromise = this.adapter.call({
          systemPrompt: persona.systemPrompt,
          userMessage,
          imageUrls,
          temperature: 0.7,
          signal: controller.signal,
        });

        const response = await Promise.race([callPromise, timeoutPromise]);

        const result = parsePersonaResponse(response.content, persona);
        if (this.cache) {
          const cacheKey = this.cache.getKey(rawText, persona.id);
          this.cache.set(cacheKey, result);
        }
        return result;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        if (attempt < this.config.maxRetries) {
          continue;
        }
      }
    }

    return neutralErrorResponse(
      persona,
      lastError?.message ?? 'LLM call failed after retries',
    );
  }
}
