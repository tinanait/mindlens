import type { PersonaConfig, PersonaResponse } from '@teen-content-guardian/shared';
import { EmotionalState } from '@teen-content-guardian/shared';
import { personas } from '../../../../backend/src/personas/index';
import { getLLMAdapter } from './llmAdapter';

export type PersonaStreamCallback = (response: PersonaResponse) => void;

function buildUserMessage(text: string, imageUrls?: string[]): string {
  if (imageUrls && imageUrls.length > 0) {
    return `请阅读以下社交媒体内容和图片，然后以你的角色身份，将你的内心反应输出为JSON格式：\n\n${text}`;
  }
  return `请阅读以下社交媒体内容，然后以你的角色身份，将你的内心反应输出为JSON格式：\n\n${text}`;
}

export function clampDangerScore(raw: unknown): number {
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 5;
  return Math.max(0, Math.min(10, Math.round(raw)));
}

export function parseEmotionalState(raw: unknown): EmotionalState {
  if (typeof raw === 'string') {
    const normalized = raw.toLowerCase().trim();
    if (Object.values(EmotionalState).includes(normalized as EmotionalState)) {
      return normalized as EmotionalState;
    }
  }
  return EmotionalState.NEUTRAL;
}

export function extractJson(raw: string): string {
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

function parsePersonaResponse(rawContent: string, persona: PersonaConfig): PersonaResponse {
  try {
    const jsonStr = extractJson(rawContent);
    const parsed = JSON.parse(jsonStr);
    return {
      personaId: persona.id,
      personaName: persona.name,
      innerMonologue: typeof parsed.innerMonologue === 'string' ? parsed.innerMonologue : '',
      emotionalState: parseEmotionalState(parsed.emotionalState),
      cognitiveDistortions: Array.isArray(parsed.cognitiveDistortions)
        ? parsed.cognitiveDistortions.filter((d: unknown): d is string => typeof d === 'string')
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
      error: 'Failed to parse response',
    };
  }
}

async function callSinglePersona(
  persona: PersonaConfig,
  userMessage: string,
  imageUrls: string[] | undefined,
  perCallTimeoutMs: number,
  signal?: AbortSignal,
): Promise<PersonaResponse> {
  const adapter = getLLMAdapter();
  const controller = new AbortController();

  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, perCallTimeoutMs);

  try {
    const response = await adapter.call({
      systemPrompt: persona.systemPrompt,
      userMessage,
      imageUrls,
      temperature: 0.7,
      signal: controller.signal,
    });
    return parsePersonaResponse(response.content, persona);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function streamPersonaAnalysis(
  text: string,
  onPersonaComplete: PersonaStreamCallback,
  signal?: AbortSignal,
  imageUrls?: string[],
): Promise<PersonaResponse[]> {
  const userMessage = buildUserMessage(text, imageUrls);
  const results: PersonaResponse[] = [];
  const PER_CALL_TIMEOUT_MS = 45_000;

  await Promise.allSettled(
    personas.map(async (persona: PersonaConfig) => {
      if (signal?.aborted) return;
      try {
        const response = await callSinglePersona(
          persona,
          userMessage,
          imageUrls,
          PER_CALL_TIMEOUT_MS,
          signal,
        );
        results.push(response);
        onPersonaComplete(response);
      } catch (err) {
        const errorResponse: PersonaResponse = {
          personaId: persona.id,
          personaName: persona.name,
          innerMonologue: '',
          emotionalState: EmotionalState.NEUTRAL,
          cognitiveDistortions: [],
          dangerScore: 5,
          reasoning: '',
          timestamp: Date.now(),
          error: err instanceof Error ? err.message : String(err),
        };
        results.push(errorResponse);
        onPersonaComplete(errorResponse);
      }
    }),
  );

  return results;
}
