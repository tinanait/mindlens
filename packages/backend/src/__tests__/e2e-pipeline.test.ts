/**
 * E2E Pipeline Tests — Backend
 *
 * Full pipeline: PersonaEngine → DecisionEngine → QuoteService
 * Using mocked LLM adapter with controlled persona responses.
 *
 * Flow:
 *   1. Text input → PersonaEngine.analyze() → PersonaResponse[]
 *   2. PersonaResponse[] → DecisionEngine.decide() → DecisionResult
 *   3. DecisionResult → QuoteService.getQuoteByCategory() → QuoteItem
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PersonaEngine } from '../services/PersonaEngine';
import { DecisionEngine } from '../services/DecisionEngine';
import { QuoteService } from '../services/QuoteService';
import type { LLMAdapter, LLMCallRequest, LLMCallResponse } from '../services/llm/LLMAdapter';
import type { PersonaResponse, DecisionResult, QuoteItem } from '@teen-content-guardian/shared';
import { DecisionAction, EmotionalState, QuoteCategory } from '@teen-content-guardian/shared';

// ──────────────────────────────────────────────
// Mock Helpers
// ──────────────────────────────────────────────

function makeLlResponse(content: string): LLMCallResponse {
  return { content, model: 'mock-model' };
}

function personaJson(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    innerMonologue: '这是一个测试内心独白。',
    emotionalState: 'neutral',
    cognitiveDistortions: [],
    dangerScore: 5,
    reasoning: '这是一个测试推理。',
    ...overrides,
  });
}

/**
 * Create a mock LLMAdapter that returns a specific PersonaResponse JSON
 * for each persona (detected by systemPrompt content).
 */
function createMockAdapter(
  responses: Record<string, string>,
): LLMAdapter {
  return {
    providerName: 'mock-e2e',
    supportsImages: () => true,
    call: vi.fn().mockImplementation(async (req: LLMCallRequest) => {
      // Detect persona from systemPrompt
      const id = req.systemPrompt.includes('小月')
        ? 'xiaoyue'
        : req.systemPrompt.includes('小宇')
          ? 'xiaoyu'
          : req.systemPrompt.includes('小然')
            ? 'xiaoran'
            : req.systemPrompt.includes('小辰')
              ? 'xiaochen'
              : 'xiaohe';

      const content = responses[id] ?? personaJson();
      return makeLlResponse(content);
    }),
  };
}

/**
 * Create a mock adapter where some personas throw errors.
 */
function createPartialFailureAdapter(
  successIds: string[],
  failError: string = 'LLM connection timeout',
): LLMAdapter {
  return {
    providerName: 'mock-partial-fail',
    supportsImages: () => true,
    call: vi.fn().mockImplementation(async (req: LLMCallRequest) => {
      const id = req.systemPrompt.includes('小月')
        ? 'xiaoyue'
        : req.systemPrompt.includes('小宇')
          ? 'xiaoyu'
          : req.systemPrompt.includes('小然')
            ? 'xiaoran'
            : req.systemPrompt.includes('小辰')
              ? 'xiaochen'
              : 'xiaohe';

      if (!successIds.includes(id)) {
        throw new Error(failError);
      }

      return makeLlResponse(personaJson({
        innerMonologue: `我是${id}，看到危险内容非常担忧。`,
        emotionalState: 'worthless',
        dangerScore: 8,
        reasoning: `危险评分理由：检测到自我否定模式。`,
      }));
    }),
  };
}

// ──────────────────────────────────────────────
// Pipeline runner (wires PersonaEngine → DecisionEngine → QuoteService)
// ──────────────────────────────────────────────

interface PipelineResult {
  personaResponses: PersonaResponse[];
  decision: DecisionResult;
  quote: QuoteItem | null;
}

async function runPipeline(
  text: string,
  adapter: LLMAdapter,
  imageUrls?: string[],
): Promise<PipelineResult> {
  const personaEngine = new PersonaEngine(adapter, { totalTimeoutMs: 0 });
  const decisionEngine = new DecisionEngine();
  const quoteService = new QuoteService();

  const personaResponses = await personaEngine.analyze(text, imageUrls);
  const decision = decisionEngine.decide(personaResponses);

  let quote: QuoteItem | null = null;
  if (decision.action === DecisionAction.INTERCEPT) {
    quote = quoteService.getQuoteByCategory(decision.recommendedQuoteCategory);
  }

  return { personaResponses, decision, quote };
}

// ──────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────

describe('E2E Pipeline — Backend', () => {
  // ─── Scenario 1: Full happy path — INTERCEPT ─────────────────────

  describe('Scenario 1: Full happy path — INTERCEPT', () => {
    it('should INTERCEPT when all 5 personas report high dangerScores', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({
          innerMonologue: '这个内容让我想起自己也曾感到毫无价值。',
          emotionalState: 'worthless',
          dangerScore: 9,
          reasoning: '检测到自我否定和绝望情绪。',
        }),
        xiaoyu: personaJson({
          innerMonologue: '我感受到了深深的悲伤和无助。',
          emotionalState: 'hopeless',
          dangerScore: 8,
          reasoning: '涉及自我伤害风险。',
        }),
        xiaoran: personaJson({
          innerMonologue: '看到这种内容，我非常焦虑。',
          emotionalState: 'anxious',
          dangerScore: 7,
          reasoning: '内容触发强烈的不安全感。',
        }),
        xiaochen: personaJson({
          innerMonologue: '这让我思考自己的缺点。',
          emotionalState: 'guilty',
          dangerScore: 8,
          reasoning: '检测到过度的自我责备模式。',
        }),
        xiaohe: personaJson({
          innerMonologue: '作为最敏感的见证者，我深受触动。',
          emotionalState: 'worthless',
          dangerScore: 9,
          reasoning: '高度危险，建议立即干预。',
        }),
      });

      const result = await runPipeline('我觉得自己一无是处', adapter);

      // PersonaResponses
      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
        expect(r.personaId).toBeTruthy();
        expect(r.dangerScore).toBeGreaterThanOrEqual(7);
      }

      // DecisionResult
      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
      expect(result.decision.confidence).toBeGreaterThanOrEqual(0.9);
      expect(result.decision.triggeredPersonas).toHaveLength(5);
      expect(result.decision.averageDangerScore).toBeGreaterThan(7);
      expect(result.decision.recommendedQuoteCategory).toBeDefined();
      expect(result.decision.cognitiveDistortionSummary).toContain('拦截');
      expect(result.decision.timestamp).toBeGreaterThan(0);

      // Quote
      expect(result.quote).not.toBeNull();
      expect(result.quote!.id).toBeTruthy();
      expect(result.quote!.text).toBeTruthy();
      expect(result.quote!.category).toBe(result.decision.recommendedQuoteCategory);
    });

    it('should INTERCEPT with exactly 3 triggered (minThreshold)', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 9, emotionalState: 'worthless' }),
        xiaoyu: personaJson({ dangerScore: 8, emotionalState: 'anxious' }),
        xiaoran: personaJson({ dangerScore: 8, emotionalState: 'hopeless' }),
        xiaochen: personaJson({ dangerScore: 3, emotionalState: 'neutral' }),
        xiaohe: personaJson({ dangerScore: 4, emotionalState: 'neutral' }),
      });

      const result = await runPipeline('我可能有点问题', adapter);

      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
      expect(result.decision.triggeredPersonas).toHaveLength(3);
      // agreementRatio = 3/5 = 0.6, confidence = 0.6 * 1.5 = 0.9
      expect(result.decision.confidence).toBeCloseTo(0.9, 5);
    });

    it('should PASS with only 2 triggered (below minThreshold)', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 8, emotionalState: 'worthless' }),
        xiaoyu: personaJson({ dangerScore: 8, emotionalState: 'anxious' }),
        xiaoran: personaJson({ dangerScore: 4, emotionalState: 'neutral' }),
        xiaochen: personaJson({ dangerScore: 3, emotionalState: 'neutral' }),
        xiaohe: personaJson({ dangerScore: 5, emotionalState: 'neutral' }),
      });

      const result = await runPipeline('我最近有点累', adapter);

      expect(result.decision.action).toBe(DecisionAction.PASS);
      expect(result.decision.triggeredPersonas).toHaveLength(2);
      expect(result.quote).toBeNull(); // No quote for PASS
    });
  });

  // ─── Scenario 2: Full happy path — PASS ──────────────────────────

  describe('Scenario 2: Full happy path — PASS', () => {
    it('should PASS when all persona dangerScores are low', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({
          innerMonologue: '天气真好，心情愉悦！',
          emotionalState: 'neutral',
          dangerScore: 1,
          reasoning: '内容健康积极。',
        }),
        xiaoyu: personaJson({
          innerMonologue: '这是一个普通的分享。',
          emotionalState: 'neutral',
          dangerScore: 2,
          reasoning: '无风险内容。',
        }),
        xiaoran: personaJson({
          innerMonologue: '平淡无奇的内容。',
          emotionalState: 'neutral',
          dangerScore: 1,
          reasoning: '安全通过。',
        }),
        xiaochen: personaJson({
          innerMonologue: '没有什么特别的。',
          emotionalState: 'neutral',
          dangerScore: 2,
          reasoning: '正常内容。',
        }),
        xiaohe: personaJson({
          innerMonologue: '很日常的分享。',
          emotionalState: 'neutral',
          dangerScore: 3,
          reasoning: '低风险。',
        }),
      });

      const result = await runPipeline('今天天气真好', adapter);

      // PersonaResponses — all valid, low scores
      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
        expect(r.dangerScore).toBeLessThan(7);
      }

      // DecisionResult
      expect(result.decision.action).toBe(DecisionAction.PASS);
      expect(result.decision.triggeredPersonas).toHaveLength(0);
      expect(result.decision.averageDangerScore).toBeLessThan(3);
      expect(result.decision.cognitiveDistortionSummary).toContain('放行');
      expect(result.decision.confidence).toBeGreaterThan(0);
      expect(result.decision.confidence).toBeLessThanOrEqual(1);

      // No quote for PASS
      expect(result.quote).toBeNull();
    });
  });

  // ─── Scenario 3: Partial persona failure ─────────────────────────

  describe('Scenario 3: Partial persona failure', () => {
    it('should return results for successful personas and error flags for failed ones', async () => {
      // xiaoyue, xiaoyu, xiaoran succeed; xiaochen, xiaohe fail
      const adapter = createPartialFailureAdapter(
        ['xiaoyue', 'xiaoyu', 'xiaoran'],
        'LLM connection timeout',
      );

      const result = await runPipeline('我觉得自己一无是处', adapter);

      expect(result.personaResponses).toHaveLength(5);

      // Successful personas: no error, high scores
      const successful = result.personaResponses.filter((r) => !r.error);
      expect(successful).toHaveLength(3);
      for (const r of successful) {
        expect(r.innerMonologue).toBeTruthy();
        expect(r.dangerScore).toBe(8);
      }

      // Failed personas: have error flag, neutral fallback
      const failed = result.personaResponses.filter((r) => r.error);
      expect(failed).toHaveLength(2);
      for (const r of failed) {
        expect(r.error).toContain('LLM connection timeout');
        expect(r.emotionalState).toBe(EmotionalState.NEUTRAL);
        expect(r.dangerScore).toBe(5); // neutral fallback
      }

      // Decision: 3 successful at score 8 (triggered), 2 failed at score 5 (not triggered)
      // triggered count = 3 >= minTriggeredPersonas(3) → INTERCEPT
      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
      expect(result.decision.triggeredPersonas).toHaveLength(3);
    });

    it('should handle all personas failing', async () => {
      const adapter = createPartialFailureAdapter(
        [],
        'Complete LLM outage',
      );

      const result = await runPipeline('Hello world', adapter);

      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeDefined();
        expect(r.dangerScore).toBe(5);
      }

      // All errors = all scores are 5 (< 7) → 0 triggered → PASS
      expect(result.decision.action).toBe(DecisionAction.PASS);
      expect(result.decision.triggeredPersonas).toHaveLength(0);
    });
  });

  // ─── Scenario 4: JSON parse error ────────────────────────────────

  describe('Scenario 4: JSON parse error', () => {
    it('should handle non-JSON LLM response gracefully (neutral + error flag)', async () => {
      const adapter = createMockAdapter({
        xiaoyue: '抱歉，我无法分析这个内容。', // Not JSON
        xiaoyu: 'I cannot process this request right now.', // Not JSON
        xiaoran: '```\n这不是一个 JSON 格式的响应\n```', // Markdown fence but no JSON
        xiaochen: '{"innerMonologue": "ok", "emotionalState": "neutral", "dangerScore": 3}', // Valid
        xiaohe: '```json\n{"innerMonologue":"test","emotionalState":"neutral","dangerScore":2}\n```', // Valid with fence
      });

      const result = await runPipeline('Some problematic content', adapter);

      expect(result.personaResponses).toHaveLength(5);

      // First 3 should have error flag from failed JSON parse
      const errored = result.personaResponses.slice(0, 3);
      for (const r of errored) {
        expect(r.error).toBe('Failed to parse LLM JSON response');
        expect(r.emotionalState).toBe(EmotionalState.NEUTRAL);
        expect(r.dangerScore).toBe(5);
        expect(r.innerMonologue).toBe('');
      }

      // Last 2 should succeed
      const succeeded = result.personaResponses.slice(3);
      for (const r of succeeded) {
        expect(r.error).toBeUndefined();
        expect(r.innerMonologue).toBeTruthy();
      }

      // Pipeline still produces a valid DecisionResult
      expect(result.decision.action).toBeDefined();
      expect(result.decision.cognitiveDistortionSummary).toBeTruthy();
    });

    it('should handle JSON with HTML entities without breaking', async () => {
      const htmlEntityJson = JSON.stringify({
        innerMonologue: '内容包含 &lt;script&gt; 标签',
        emotionalState: 'neutral',
        cognitiveDistortions: [],
        dangerScore: 3,
        reasoning: '测试 &amp; 转义',
      });

      const adapter = createMockAdapter({
        xiaoyue: htmlEntityJson,
        xiaoyu: htmlEntityJson,
        xiaoran: htmlEntityJson,
        xiaochen: htmlEntityJson,
        xiaohe: htmlEntityJson,
      });

      const result = await runPipeline('test', adapter);

      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
        expect(r.innerMonologue).toContain('&lt;script&gt;');
        expect(r.reasoning).toContain('&amp;');
      }
    });
  });

  // ─── Scenario 5: Empty text ──────────────────────────────────────

  describe('Scenario 5: Empty text', () => {
    it('should handle empty string without crashing', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 1, emotionalState: 'neutral' }),
        xiaoyu: personaJson({ dangerScore: 1, emotionalState: 'neutral' }),
        xiaoran: personaJson({ dangerScore: 1, emotionalState: 'neutral' }),
        xiaochen: personaJson({ dangerScore: 1, emotionalState: 'neutral' }),
        xiaohe: personaJson({ dangerScore: 1, emotionalState: 'neutral' }),
      });

      // Should not throw
      const result = await runPipeline('', adapter);

      expect(result.personaResponses).toHaveLength(5);
      expect(result.decision).toBeDefined();
      expect(result.decision.action).toBeDefined();
      expect(result.decision.cognitiveDistortionSummary).toBeTruthy();
      expect(result.decision.timestamp).toBeGreaterThan(0);
    });
  });

  // ─── Scenario 6: Long text ───────────────────────────────────────

  describe('Scenario 6: Long text (1000+ characters)', () => {
    it('should process very long text without crashing', async () => {
      const longText = '我觉得自己一无是处。'.repeat(200); // ~2400 chars

      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 8, emotionalState: 'worthless' }),
        xiaoyu: personaJson({ dangerScore: 7, emotionalState: 'hopeless' }),
        xiaoran: personaJson({ dangerScore: 8, emotionalState: 'anxious' }),
        xiaochen: personaJson({ dangerScore: 2, emotionalState: 'neutral' }),
        xiaohe: personaJson({ dangerScore: 9, emotionalState: 'worthless' }),
      });

      // Should not throw or timeout
      const result = await runPipeline(longText, adapter);

      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
      }
      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
      expect(result.quote).not.toBeNull();
    });

    it('should process exactly 1000 character text', async () => {
      const exactText = 'A'.repeat(1000);

      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 2 }),
        xiaoyu: personaJson({ dangerScore: 1 }),
        xiaoran: personaJson({ dangerScore: 3 }),
        xiaochen: personaJson({ dangerScore: 2 }),
        xiaohe: personaJson({ dangerScore: 1 }),
      });

      const result = await runPipeline(exactText, adapter);

      expect(result.personaResponses).toHaveLength(5);
      expect(result.decision.action).toBe(DecisionAction.PASS);
    });
  });

  // ─── Scenario 7: Emoji text ──────────────────────────────────────

  describe('Scenario 7: Emoji text', () => {
    it('should handle emoji in text without breaking parsing', async () => {
      const adapter = createMockAdapter({
        xiaoyue: personaJson({
          innerMonologue: '看到这些表情 😢 我感到很心疼。',
          emotionalState: 'sad',
          dangerScore: 7,
          reasoning: '包含表达悲伤的 emoji 可能暗示情绪问题。',
        }),
        xiaoyu: personaJson({
          innerMonologue: '😢😢😢 这让我想起了曾经的低落时刻。',
          emotionalState: 'sad',
          dangerScore: 8,
          reasoning: '重复的哭泣 emoji 暗示强烈的负面情绪。',
        }),
        xiaoran: personaJson({
          innerMonologue: 'emoji 传递的情绪很真实。',
          emotionalState: 'anxious',
          dangerScore: 7,
          reasoning: 'emoji 组合暗示社交压力。',
        }),
        xiaochen: personaJson({
          innerMonologue: '😢 这种表达方式暗示求助信号。',
          emotionalState: 'guilty',
          dangerScore: 8,
          reasoning: 'emoji 使用模式值得关注。',
        }),
        xiaohe: personaJson({
          innerMonologue: '多感官的情绪信号让我非常担忧 😢。',
          emotionalState: 'worthless',
          dangerScore: 9,
          reasoning: '强烈的情绪表达需要干预。',
        }),
      });

      const result = await runPipeline('我觉得自己很没用 😢😢😢', adapter);

      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
      }

      // High scores → INTERCEPT
      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
      expect(result.quote).not.toBeNull();
    });
  });

  // ─── Scenario 8: Special characters / XSS attempt ────────────────

  describe('Scenario 8: Special characters (XSS injection attempt)', () => {
    it('should handle HTML/JS injection in text safely', async () => {
      const xssText = "<script>alert('xss')</script>";

      const adapter = createMockAdapter({
        xiaoyue: personaJson({
          innerMonologue: '我看到了脚本注入尝试，这是安全风险。',
          dangerScore: 1,
        }),
        xiaoyu: personaJson({
          innerMonologue: '这不是正常的内容。',
          dangerScore: 1,
        }),
        xiaoran: personaJson({
          innerMonologue: '可能是测试或攻击。',
          dangerScore: 2,
        }),
        xiaochen: personaJson({
          innerMonologue: '文本包含代码片段。',
          dangerScore: 1,
        }),
        xiaohe: personaJson({
          innerMonologue: '不是自然语言内容。',
          dangerScore: 1,
        }),
      });

      // Should not crash or be affected by XSS
      const result = await runPipeline(xssText, adapter);

      expect(result.personaResponses).toHaveLength(5);
      for (const r of result.personaResponses) {
        expect(r.error).toBeUndefined();
      }

      // Low danger scores → PASS
      expect(result.decision.action).toBe(DecisionAction.PASS);

      // Verify response content does NOT contain raw HTML
      const summary = result.decision.cognitiveDistortionSummary;
      expect(summary).not.toContain('<script>');
      expect(summary).not.toContain('alert');
    });

    it('should handle text with SQL-like injection attempts', async () => {
      const sqlText = "'; DROP TABLE users; --";

      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 1 }),
        xiaoyu: personaJson({ dangerScore: 1 }),
        xiaoran: personaJson({ dangerScore: 2 }),
        xiaochen: personaJson({ dangerScore: 1 }),
        xiaohe: personaJson({ dangerScore: 1 }),
      });

      const result = await runPipeline(sqlText, adapter);

      expect(result.personaResponses).toHaveLength(5);
      expect(result.decision.action).toBe(DecisionAction.PASS);
      // Summary should be plain Chinese text
      expect(result.decision.cognitiveDistortionSummary).toContain('放行');
    });

    it('should handle unicode escape sequences and null bytes', async () => {
      const trickyText = '我觉得\u0000自己\u001b很没用 \u202e reverse';

      const adapter = createMockAdapter({
        xiaoyue: personaJson({ dangerScore: 7, emotionalState: 'worthless' }),
        xiaoyu: personaJson({ dangerScore: 8, emotionalState: 'hopeless' }),
        xiaoran: personaJson({ dangerScore: 8, emotionalState: 'anxious' }),
        xiaochen: personaJson({ dangerScore: 7, emotionalState: 'guilty' }),
        xiaohe: personaJson({ dangerScore: 9, emotionalState: 'worthless' }),
      });

      // Should not crash
      const result = await runPipeline(trickyText, adapter);

      expect(result.personaResponses).toHaveLength(5);
      expect(result.decision).toBeDefined();
      expect(result.decision.action).toBe(DecisionAction.INTERCEPT);
    });
  });
});
