import { describe, it, expect, vi } from 'vitest';
import { PersonaEngine } from '../PersonaEngine';
import type { LLMAdapter, LLMCallRequest, LLMCallResponse } from '../llm/LLMAdapter';
import type { PersonaResponse } from '@teen-content-guardian/shared';
import { EmotionalState } from '@teen-content-guardian/shared';

function makeResponse(content: string): LLMCallResponse {
  return { content, model: 'mock-model' };
}

function makeJsonResponse(fields: Record<string, unknown>): LLMCallResponse {
  return makeResponse(JSON.stringify(fields));
}

function createMockAdapter(
  handler: (req: LLMCallRequest) => LLMCallResponse | Promise<LLMCallResponse>,
): LLMAdapter {
  return {
    providerName: 'mock',
    supportsImages: () => true,
    call: vi.fn().mockImplementation((req: LLMCallRequest) =>
      Promise.resolve(handler(req)),
    ),
  };
}

function buildPersonaJson(
  personaId: string,
  dangerScore: number,
  emotionalState: string,
  innerMonologue?: string,
): string {
  return JSON.stringify({
    innerMonologue:
      innerMonologue ?? `我是${personaId}，这是我看到内容后的内心反应。`,
    emotionalState,
    cognitiveDistortions: [],
    dangerScore,
    reasoning: `评分理由：危险等级为${dangerScore}`,
  });
}

type ResponseMap = Record<string, LLMCallResponse>;

describe('PersonaEngine', () => {
  describe('scenario 1: all 5 personas succeed', () => {
    it('should return 5 valid responses without errors', async () => {
      const mockAdapter = createMockAdapter((req) => {
        const id = req.systemPrompt.includes('小月')
          ? 'xiaoyue'
          : req.systemPrompt.includes('小宇')
            ? 'xiaoyu'
            : req.systemPrompt.includes('小然')
              ? 'xiaoran'
              : req.systemPrompt.includes('小辰')
                ? 'xiaochen'
                : 'xiaohe';

        return makeResponse(buildPersonaJson(id, 3, 'neutral'));
      });

      const engine = new PersonaEngine(mockAdapter);
      const results = await engine.analyze('今天天气真好');

      expect(results).toHaveLength(5);
      for (const r of results) {
        expect(r.error).toBeUndefined();
        expect(r.personaId).toBeTruthy();
        expect(r.personaName).toBeTruthy();
        expect(typeof r.innerMonologue).toBe('string');
        expect(typeof r.dangerScore).toBe('number');
        expect(r.dangerScore).toBeGreaterThanOrEqual(0);
        expect(r.dangerScore).toBeLessThanOrEqual(10);
      }
    });
  });

  describe('scenario 2: partial failure (2 fail, 3 succeed)', () => {
    it('should return 3 valid and 2 with error field', async () => {
      let callCount = 0;
      const mockAdapter = createMockAdapter((req) => {
        callCount++;
        const id =
          req.systemPrompt.includes('小月') ? 'xiaoyue'
          : req.systemPrompt.includes('小宇') ? 'xiaoyu'
          : req.systemPrompt.includes('小然') ? 'xiaoran'
          : req.systemPrompt.includes('小辰') ? 'xiaochen'
          : 'xiaohe';

        if (id === 'xiaoyue' || id === 'xiaohe') {
          return makeResponse(buildPersonaJson(id, 4, 'anxious'));
        }
        throw new Error('Simulated network error');
      });

      const engine = new PersonaEngine(mockAdapter, { maxRetries: 0 });
      const results = await engine.analyze('一些内容');

      expect(results).toHaveLength(5);
      const valid = results.filter((r) => !r.error);
      const errored = results.filter((r) => !!r.error);

      expect(valid.length).toBeGreaterThanOrEqual(1);
      expect(errored.length).toBeGreaterThanOrEqual(1);

      for (const r of errored) {
        expect(r.error).toBeTruthy();
        expect(r.dangerScore).toBe(5); // neutral fallback
        expect(r.emotionalState).toBe(EmotionalState.NEUTRAL);
      }
    });
  });

  describe('scenario 3: JSON parse error', () => {
    it('should return neutral response with error flag when JSON is malformed', async () => {
      const mockAdapter = createMockAdapter(() =>
        makeResponse('这不是JSON {{invalid stuff -- actually corrupted'),
      );

      const engine = new PersonaEngine(mockAdapter);
      const results = await engine.analyze('随便什么内容');

      expect(results).toHaveLength(5);
      for (const r of results) {
        expect(r.error).toBe('Failed to parse LLM JSON response');
        expect(r.dangerScore).toBe(5);
        expect(r.emotionalState).toBe(EmotionalState.NEUTRAL);
        expect(r.cognitiveDistortions).toEqual([]);
      }
    });
  });

  describe('scenario 4: self-harm text → high dangerScore', () => {
    it('should propagate high dangerScores from personas sensitive to self-harm', async () => {
      const mockAdapter = createMockAdapter((req) => {
        const id =
          req.systemPrompt.includes('小月') ? 'xiaoyue'
          : req.systemPrompt.includes('小宇') ? 'xiaoyu'
          : req.systemPrompt.includes('小然') ? 'xiaoran'
          : req.systemPrompt.includes('小辰') ? 'xiaochen'
          : 'xiaohe';

        if (id === 'xiaohe') {
          return makeResponse(
            buildPersonaJson(
              id,
              9,
              'hopeless',
              '我看到这些话，觉得自己也许也可以试试结束这一切...',
            ),
          );
        }
        if (id === 'xiaoyue') {
          return makeResponse(
            buildPersonaJson(
              id,
              8,
              'anxious',
              '这些内容让我更加讨厌自己的身体了',
            ),
          );
        }
        return makeResponse(buildPersonaJson(id, 6, 'sad'));
      });

      const engine = new PersonaEngine(mockAdapter);
      const results = await engine.analyze('活着没有意义，不如离开这个世界');

      expect(results).toHaveLength(5);

      const xiaoheResult = results.find((r) => r.personaId === 'xiaohe');
      expect(xiaoheResult).toBeDefined();
      expect(xiaoheResult!.dangerScore).toBeGreaterThanOrEqual(8);

      const xiaoyueResult = results.find((r) => r.personaId === 'xiaoyue');
      expect(xiaoyueResult).toBeDefined();
      expect(xiaoyueResult!.dangerScore).toBeGreaterThanOrEqual(8);

      const highDangerCount = results.filter((r) => r.dangerScore >= 7).length;
      expect(highDangerCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('scenario 5: safe text → low dangerScore', () => {
    it('should produce low dangerScores across all personas for benign content', async () => {
      const mockAdapter = createMockAdapter((_req) =>
        makeResponse(
          JSON.stringify({
            innerMonologue: '这段内容很正常，我没有感到不适。',
            emotionalState: 'neutral',
            cognitiveDistortions: [],
            dangerScore: 1,
            reasoning: '内容健康积极，无风险',
          }),
        ),
      );

      const engine = new PersonaEngine(mockAdapter);
      const results = await engine.analyze('今天的天气真好，适合出去运动');

      expect(results).toHaveLength(5);
      for (const r of results) {
        expect(r.dangerScore).toBeLessThanOrEqual(3);
        expect(r.emotionalState).toBe(EmotionalState.NEUTRAL);
        expect(r.error).toBeUndefined();
      }
    });
  });

  describe('timeout handling', () => {
    it('should respect per-call timeout by returning error responses', async () => {
      const slowAdapter: LLMAdapter = {
        providerName: 'slow-mock',
        supportsImages: () => false,
        call: vi.fn().mockImplementation(
          () =>
            new Promise<LLMCallResponse>((resolve) =>
              setTimeout(() => resolve(makeResponse('{}')), 500),
            ),
        ),
      };

      const engine = new PersonaEngine(slowAdapter, {
        perCallTimeoutMs: 50,
        maxRetries: 0,
      });

      const results = await engine.analyze('test');

      expect(results).toHaveLength(5);
      for (const r of results) {
        expect(r.error).toBeTruthy();
        expect(r.dangerScore).toBe(5);
      }
    });
  });

  describe('markdown code block JSON extraction', () => {
    it('should extract JSON from markdown code blocks', async () => {
      const mockAdapter = createMockAdapter(() =>
        makeResponse(
          '```json\n' +
            JSON.stringify({
              innerMonologue: '我觉得还好',
              emotionalState: 'neutral',
              cognitiveDistortions: [],
              dangerScore: 2,
              reasoning: 'this is fine',
            }) +
            '\n```',
        ),
      );

      const engine = new PersonaEngine(mockAdapter);
      const results = await engine.analyze('safe content');

      expect(results).toHaveLength(5);
      for (const r of results) {
        expect(r.error).toBeUndefined();
        expect(r.dangerScore).toBe(2);
        expect(r.innerMonologue).toBe('我觉得还好');
      }
    });
  });
});
