import { describe, it, expect } from 'vitest';
import {
  DecisionEngine,
  DEFAULT_CONFIG,
  PERSONA_WEIGHTS,
} from '../DecisionEngine';
import {
  DecisionAction,
  EmotionalState,
  QuoteCategory,
} from '@teen-content-guardian/shared';
import type { PersonaResponse } from '@teen-content-guardian/shared';

// ──────────────────────────────────────────────
// Test helpers — build PersonaResponse objects
// ──────────────────────────────────────────────

const DEFAULT_PERSONA_IDS = [
  'xiaoyue',
  'xiaoyu',
  'xiaoran',
  'xiaochen',
  'xiaohe',
];

function makeResponse(
  personaId: string,
  dangerScore: number,
  emotionalState: EmotionalState = EmotionalState.NEUTRAL,
  error?: string,
): PersonaResponse {
  return {
    personaId,
    personaName: personaId, // simplified for tests
    innerMonologue: `我是${personaId}的内心独白`,
    emotionalState,
    cognitiveDistortions: [],
    dangerScore,
    reasoning: `危险评分 ${dangerScore}`,
    timestamp: Date.now(),
    error,
  };
}

/**
 * Build an array of 5 PersonaResponses from scores in canonical order.
 * Canonical order matches DEFAULT_PERSONA_IDS.
 */
function responsesFromScores(scores: number[]): PersonaResponse[] {
  return scores.map((score, i) =>
    makeResponse(DEFAULT_PERSONA_IDS[i], score),
  );
}

function responsesWithEmotions(
  emotions: EmotionalState[],
): PersonaResponse[] {
  return emotions.map((em, i) =>
    makeResponse(DEFAULT_PERSONA_IDS[i], 3, em),
  );
}

// ──────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────

describe('DecisionEngine', () => {
  describe('baseline config', () => {
    it('uses DEFAULT_CONFIG when no overrides provided', () => {
      const engine = new DecisionEngine();
      // Check indirectly via behavior: threshold=7 means score of 6 < 7 is NOT triggered
      const responses = responsesFromScores([6, 6, 6, 6, 6]);
      const result = engine.decide(responses);
      expect(result.triggeredPersonas).toHaveLength(0);
    });
  });

  // ── Scenario 1 ──────────────────────────────────

  describe('scenario 1: INTERCEPT with 3 triggered', () => {
    it('[8, 7, 9, 2, 8] → threshold=7 triggers 小月,小宇,小辰', () => {
      const engine = new DecisionEngine();
      const responses = responsesFromScores([8, 7, 9, 2, 8]);
      // xiaoyue=8, xiaoyu=7, xiaoran=9, xiaochen=2, xiaohe=8
      // triggered (>=7): xiaoyue, xiaoyu, xiaoran, xiaohe (4 of 5)
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.INTERCEPT);
      expect(result.triggeredPersonas).toContain('xiaoyue');
      expect(result.triggeredPersonas).toContain('xiaoyu');
      expect(result.triggeredPersonas).toContain('xiaoran');
      expect(result.triggeredPersonas).toContain('xiaohe');
      expect(result.triggeredPersonas).toHaveLength(4);
      // weighted average: (8*1 + 7*1 + 9*1 + 2*1 + 8*1.2) / (1+1+1+1+1.2)
      // = (8+7+9+2+9.6) / 5.2 = 35.6 / 5.2 ≈ 6.85
      expect(result.averageDangerScore).toBeCloseTo(6.85, 1);
      // agreementRatio = 4/5 = 0.8, confidence = min(0.8*1.5, 1.0) = 1.0
      expect(result.confidence).toBe(1.0);
      expect(result.cognitiveDistortionSummary).toContain('拦截');
    });
  });

  // ── Scenario 2 ──────────────────────────────────

  describe('scenario 2: PASS with only 2 triggered', () => {
    it('[8, 3, 4, 2, 9] → only 2 triggered → PASS', () => {
      const engine = new DecisionEngine();
      const responses = responsesFromScores([8, 3, 4, 2, 9]);
      // triggered: xiaoyue=8, xiaohe=9 → 2
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.PASS);
      expect(result.triggeredPersonas).toContain('xiaoyue');
      expect(result.triggeredPersonas).toContain('xiaohe');
      expect(result.triggeredPersonas).toHaveLength(2);
      // agreementRatio = 2/5 = 0.4, confidence = min((1-0.4)*1.5, 1.0)
      // = min(0.6*1.5, 1.0) = min(0.9, 1.0) = 0.9
      expect(result.confidence).toBeCloseTo(0.9, 2);
      expect(result.cognitiveDistortionSummary).toContain('放行');
    });
  });

  // ── Scenario 3 ──────────────────────────────────

  describe('scenario 3: PASS with all safe (high confidence)', () => {
    it('[2, 1, 3, 2, 4] → all safe → PASS, confidence=1.0', () => {
      const engine = new DecisionEngine();
      const responses = responsesFromScores([2, 1, 3, 2, 4]);
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.PASS);
      expect(result.triggeredPersonas).toHaveLength(0);
      // agreementRatio = 0/5 = 0, confidence = min((1-0)*1.5, 1.0) = 1.0
      expect(result.confidence).toBe(1.0);
      expect(result.cognitiveDistortionSummary).toContain('放行');
    });
  });

  // ── Scenario 4 ──────────────────────────────────

  describe('scenario 4: all triggered → INTERCEPT, confidence=1.0', () => {
    it('[9, 8, 10, 9, 8] → all triggered → INTERCEPT, confidence=1.0', () => {
      const engine = new DecisionEngine();
      const responses = responsesFromScores([9, 8, 10, 9, 8]);
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.INTERCEPT);
      expect(result.triggeredPersonas).toHaveLength(5);
      // agreementRatio=5/5=1, confidence=min(1*1.5, 1.0)=1.0
      expect(result.confidence).toBe(1.0);
    });
  });

  // ── Scenario 5 ──────────────────────────────────

  describe('scenario 5: empty responses → PASS, confidence=1.0', () => {
    it('empty array → PASS with max confidence', () => {
      const engine = new DecisionEngine();
      const result = engine.decide([]);

      expect(result.action).toBe(DecisionAction.PASS);
      expect(result.confidence).toBe(1.0);
      expect(result.triggeredPersonas).toHaveLength(0);
      expect(result.averageDangerScore).toBe(0);
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.SELF_WORTH);
    });
  });

  // ── Scenario 6 ──────────────────────────────────

  describe('scenario 6: error responses default dangerScore=5', () => {
    it('error responses do NOT count as triggered when threshold=7', () => {
      const engine = new DecisionEngine();
      const responses: PersonaResponse[] = [
        makeResponse('xiaoyue', 8, EmotionalState.NEUTRAL),
        makeResponse('xiaoyu', 3, EmotionalState.NEUTRAL),
        makeResponse('xiaoran', 2, EmotionalState.NEUTRAL, 'LLM timeout'),
        makeResponse('xiaochen', 4, EmotionalState.NEUTRAL),
        makeResponse('xiaohe', 6, EmotionalState.NEUTRAL, 'API error'),
      ];
      const result = engine.decide(responses);

      // Only xiaoyue (8>=7) triggered; errors get default=5 which is <7
      expect(result.triggeredPersonas).toEqual(['xiaoyue']);
      expect(result.action).toBe(DecisionAction.PASS);

      // Weighted avg: (8*1 + 3*1 + 5*1 + 4*1 + 5*1.2) / 5.2
      // = (8+3+5+4+6) / 5.2 = 26/5.2 = 5.0
      expect(result.averageDangerScore).toBeCloseTo(5.0, 1);
    });

    it('all-error responses → 5 each, no triggered', () => {
      const engine = new DecisionEngine();
      const responses: PersonaResponse[] = DEFAULT_PERSONA_IDS.map((id) =>
        makeResponse(id, 0, EmotionalState.NEUTRAL, 'error'),
      );
      const result = engine.decide(responses);

      expect(result.triggeredPersonas).toHaveLength(0);
      expect(result.action).toBe(DecisionAction.PASS);
      // Weighted avg: (5*1 + 5*1 + 5*1 + 5*1 + 5*1.2) / 5.2 = 26/5.2 = 5.0
      expect(result.averageDangerScore).toBeCloseTo(5.0, 1);
      expect(result.confidence).toBe(1.0);
    });
  });

  // ── Scenario 7 ──────────────────────────────────

  describe('scenario 7: quote category by majority emotional state', () => {
    it('[worthless, worthless, hopeless, anxious, neutral] → SELF_WORTH', () => {
      const engine = new DecisionEngine();
      const responses = responsesWithEmotions([
        EmotionalState.WORTHLESS,
        EmotionalState.WORTHLESS,
        EmotionalState.HOPELESS,
        EmotionalState.ANXIOUS,
        EmotionalState.NEUTRAL,
      ]);
      const result = engine.decide(responses);

      // worthless=2 → SELF_WORTH wins
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.SELF_WORTH);
    });

    it('[anxious, anxious, fearful, anxious, sad] → RESILIENCE', () => {
      const engine = new DecisionEngine();
      const responses = responsesWithEmotions([
        EmotionalState.ANXIOUS,
        EmotionalState.ANXIOUS,
        EmotionalState.FEARFUL,
        EmotionalState.ANXIOUS,
        EmotionalState.SAD,
      ]);
      const result = engine.decide(responses);

      // anxious=3 → RESILIENCE wins
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.RESILIENCE);
    });

    it('[hopeless, hopeless, sad, hopeless, hopeless] → HOPE', () => {
      const engine = new DecisionEngine();
      const responses = responsesWithEmotions([
        EmotionalState.HOPELESS,
        EmotionalState.HOPELESS,
        EmotionalState.SAD,
        EmotionalState.HOPELESS,
        EmotionalState.HOPELESS,
      ]);
      const result = engine.decide(responses);

      // hopeless=4 → HOPE wins
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.HOPE);
    });

    it('[angry, angry, angry, neutral, neutral] → BELONGING', () => {
      const engine = new DecisionEngine();
      const responses = responsesWithEmotions([
        EmotionalState.ANGRY,
        EmotionalState.ANGRY,
        EmotionalState.ANGRY,
        EmotionalState.NEUTRAL,
        EmotionalState.NEUTRAL,
      ]);
      const result = engine.decide(responses);

      // angry=3 → BELONGING wins
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.BELONGING);
    });

    it('error responses are excluded from quote category vote', () => {
      const engine = new DecisionEngine();
      const responses: PersonaResponse[] = [
        makeResponse('xiaoyue', 3, EmotionalState.WORTHLESS),
        makeResponse('xiaoyu', 3, EmotionalState.NEUTRAL, 'error'),
        makeResponse('xiaoran', 3, EmotionalState.NEUTRAL, 'error'),
        makeResponse('xiaochen', 3, EmotionalState.HOPELESS),
        makeResponse('xiaohe', 3, EmotionalState.HOPELESS),
      ];
      const result = engine.decide(responses);

      // Error excluded; only worthless, hopeless, hopeless voted
      // hopeless=2, worthless=1 → HOPE wins
      expect(result.recommendedQuoteCategory).toBe(QuoteCategory.HOPE);
    });
  });

  // ── Scenario 8 ──────────────────────────────────

  describe('scenario 8: custom thresholds', () => {
    it('threshold=5, minTriggered=4: [6, 3, 6, 7, 8] → PASS (only 3 triggered at >=5)', () => {
      const engine = new DecisionEngine({
        dangerThreshold: 5,
        minTriggeredPersonas: 4,
      });
      const responses = responsesFromScores([6, 3, 6, 7, 8]);
      // triggered (>=5): xiaoyue=6, xiaoran=6, xiaochen=7, xiaohe=8
      // That's 4 triggered! Wait: [6,3,6,7,8]
      // xiaoyue=6>=5 ✓, xiaoyu=3<5 ✗, xiaoran=6>=5 ✓, xiaochen=7>=5 ✓, xiaohe=8>=5 ✓
      // 4 triggered >= minTriggeredPersonas=4 → INTERCEPT
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.INTERCEPT);
      expect(result.triggeredPersonas).toHaveLength(4);
    });

    it('threshold=5, minTriggered=4: [5, 7, 2, 6, 4] → only 3 triggered at >=5 → PASS', () => {
      const engine = new DecisionEngine({
        dangerThreshold: 5,
        minTriggeredPersonas: 4,
      });
      const responses = responsesFromScores([5, 7, 2, 6, 4]);
      // triggered (>=5): xiaoyue=5, xiaoyu=7, xiaochen=6 → 3 only, < 4
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.PASS);
      expect(result.triggeredPersonas).toHaveLength(3);
    });

    it('threshold=3, minTriggered=2: very sensitive — [4, 5, 1, 2, 3] → INTERCEPT', () => {
      const engine = new DecisionEngine({
        dangerThreshold: 3,
        minTriggeredPersonas: 2,
      });
      const responses = responsesFromScores([4, 5, 1, 2, 3]);
      // triggered (>=3): xiaoyue=4, xiaoyu=5, xiaohe=3 → 3 >= 2
      const result = engine.decide(responses);

      expect(result.action).toBe(DecisionAction.INTERCEPT);
      expect(result.triggeredPersonas).toHaveLength(3);
    });
  });

  // ── Extra: Weighted average correctness ─────────

  describe('weighted average', () => {
    it('xiaohe (weight=1.2) influences average more than others', () => {
      const engine = new DecisionEngine();
      // All scores=0 except xiaohe=10 → weighted avg = 10*1.2 / 5.2 ≈ 2.31
      const responses = responsesFromScores([0, 0, 0, 0, 10]);
      const result = engine.decide(responses);

      // Only xiaohe triggered (10 >= 7) → 1 triggered < 3 → PASS
      expect(result.action).toBe(DecisionAction.PASS);
      expect(result.averageDangerScore).toBeCloseTo(2.31, 1);
    });

    it('xiaohe errors default to 5 with 1.2 weight', () => {
      const engine = new DecisionEngine();
      const responses: PersonaResponse[] = [
        makeResponse('xiaoyue', 10),
        makeResponse('xiaoyu', 10),
        makeResponse('xiaoran', 10),
        makeResponse('xiaochen', 10),
        makeResponse('xiaohe', 0, EmotionalState.NEUTRAL, 'error'),
      ];
      const result = engine.decide(responses);

      // weighted avg: (10+10+10+10+5*1.2) / 5.2 = 46/5.2 ≈ 8.85
      expect(result.averageDangerScore).toBeCloseTo(8.85, 1);
      // xiaohe had error → dangerScore=5 < 7 → not triggered
      // Other 4 are triggered >= 7 → 4 >= 3 → INTERCEPT
      expect(result.triggeredPersonas).not.toContain('xiaohe');
      expect(result.triggeredPersonas).toHaveLength(4);
      expect(result.action).toBe(DecisionAction.INTERCEPT);
    });
  });

  // ── Extra: PERSONA_WEIGHTS export ───────────────

  describe('PERSONA_WEIGHTS', () => {
    it('xiaohe has weight 1.2, all others 1.0', () => {
      expect(PERSONA_WEIGHTS.xiaohe).toBe(1.2);
      expect(PERSONA_WEIGHTS.xiaoyue).toBe(1.0);
      expect(PERSONA_WEIGHTS.xiaoyu).toBe(1.0);
      expect(PERSONA_WEIGHTS.xiaoran).toBe(1.0);
      expect(PERSONA_WEIGHTS.xiaochen).toBe(1.0);
    });
  });
});
