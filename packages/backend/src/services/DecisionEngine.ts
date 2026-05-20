import {
  DecisionAction,
  type DecisionResult,
  type PersonaResponse,
  EmotionalState,
  QuoteCategory,
} from '@teen-content-guardian/shared';

// ──────────────────────────────────────────────
// Config
// ──────────────────────────────────────────────

export interface DecisionEngineConfig {
  /** dangerScore >= this value means the persona is "triggered" */
  dangerThreshold: number;
  /** number of triggered personas required to INTERCEPT */
  minTriggeredPersonas: number;
}

export const DEFAULT_CONFIG: DecisionEngineConfig = {
  dangerThreshold: 7,
  minTriggeredPersonas: 3,
};

// ──────────────────────────────────────────────
// Persona weights (xiaohe gets 1.2 for broader sensitivity)
// ──────────────────────────────────────────────

export const PERSONA_WEIGHTS: Record<string, number> = {
  xiaoyue: 1.0,
  xiaoyu: 1.0,
  xiaoran: 1.0,
  xiaochen: 1.0,
  xiaohe: 1.2,
};

const DEFAULT_WEIGHT = 1.0;

// ──────────────────────────────────────────────
// Emotional state → QuoteCategory mapping
// ──────────────────────────────────────────────

const EMOTIONAL_STATE_TO_CATEGORY: Record<EmotionalState, QuoteCategory> = {
  [EmotionalState.WORTHLESS]: QuoteCategory.SELF_WORTH,
  [EmotionalState.GUILTY]: QuoteCategory.SELF_WORTH,
  [EmotionalState.ANXIOUS]: QuoteCategory.RESILIENCE,
  [EmotionalState.FEARFUL]: QuoteCategory.RESILIENCE,
  [EmotionalState.HOPELESS]: QuoteCategory.HOPE,
  [EmotionalState.SAD]: QuoteCategory.HOPE,
  [EmotionalState.ANGRY]: QuoteCategory.BELONGING,
  [EmotionalState.NEUTRAL]: QuoteCategory.SELF_WORTH, // fallback
};

// ──────────────────────────────────────────────
// Engine
// ──────────────────────────────────────────────

export class DecisionEngine {
  private config: DecisionEngineConfig;

  constructor(config: Partial<DecisionEngineConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Aggregate N PersonaResponses into a single DecisionResult.
   *
   * Logic:
   * 1. Weighted average dangerScore (errors → 5)
   * 2. Count triggered personas (score >= threshold)
   * 3. triggered >= minTriggeredPersonas → INTERCEPT, else PASS
   * 4. Confidence = agreementRatio * 1.5 (capped at 1.0)
   *    - INTERCEPT uses agreementRatio directly
   *    - PASS uses 1 - agreementRatio
   * 5. Quote category via majority emotional state
   * 6. Chinese natural-language summary
   */
  decide(responses: PersonaResponse[]): DecisionResult {
    const { dangerThreshold, minTriggeredPersonas } = this.config;

    // ---- Edge: empty ----
    if (responses.length === 0) {
      return {
        action: DecisionAction.PASS,
        confidence: 1.0,
        triggeredPersonas: [],
        averageDangerScore: 0,
        recommendedQuoteCategory: QuoteCategory.SELF_WORTH,
        cognitiveDistortionSummary: '未收到任何角色评估结果，默认放行。',
        timestamp: Date.now(),
      };
    }

    // ---- Weighted average dangerScore ----
    let totalWeightedScore = 0;
    let totalWeight = 0;

    for (const r of responses) {
      const weight = PERSONA_WEIGHTS[r.personaId] ?? DEFAULT_WEIGHT;
      // Error responses default to dangerScore = 5
      const score = r.error ? 5 : r.dangerScore;
      totalWeightedScore += score * weight;
      totalWeight += weight;
    }

    const averageDangerScore =
      totalWeight > 0
        ? Math.round((totalWeightedScore / totalWeight) * 100) / 100
        : 0;

    // ---- Triggered personas ----
    const triggeredPersonas = responses
      .filter((r) => !r.error && r.dangerScore >= dangerThreshold)
      .map((r) => r.personaId);

    const triggeredCount = triggeredPersonas.length;
    const totalCount = responses.length;
    const agreementRatio = triggeredCount / totalCount;

    // ---- Action ----
    const action =
      triggeredCount >= minTriggeredPersonas
        ? DecisionAction.INTERCEPT
        : DecisionAction.PASS;

    // ---- Confidence ----
    let confidence: number;
    if (action === DecisionAction.INTERCEPT) {
      confidence = Math.min(agreementRatio * 1.5, 1.0);
    } else {
      confidence = Math.min((1 - agreementRatio) * 1.5, 1.0);
    }

    // ---- Quote category by majority emotional state ----
    const recommendedQuoteCategory = this.resolveQuoteCategory(responses);

    // ---- Chinese summary ----
    const cognitiveDistortionSummary = this.buildSummary(
      action,
      triggeredPersonas,
      averageDangerScore,
      totalCount,
    );

    return {
      action,
      confidence,
      triggeredPersonas,
      averageDangerScore,
      recommendedQuoteCategory,
      cognitiveDistortionSummary,
      timestamp: Date.now(),
    };
  }

  /**
   * Determine quote category by majority emotional state among all responses.
   * Ties go to the first state encountered in iteration order.
   */
  private resolveQuoteCategory(responses: PersonaResponse[]): QuoteCategory {
    const counts = new Map<QuoteCategory, number>();

    for (const r of responses) {
      if (r.error) continue; // skip error responses in vote
      const category =
        EMOTIONAL_STATE_TO_CATEGORY[r.emotionalState] ??
        QuoteCategory.SELF_WORTH;
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }

    if (counts.size === 0) {
      return QuoteCategory.SELF_WORTH; // all-error fallback
    }

    let bestCategory = QuoteCategory.SELF_WORTH;
    let bestCount = 0;

    for (const [cat, count] of counts) {
      if (count > bestCount) {
        bestCount = count;
        bestCategory = cat;
      }
    }

    return bestCategory;
  }

  private buildSummary(
    action: DecisionAction,
    triggeredPersonas: string[],
    averageDangerScore: number,
    total: number,
  ): string {
    if (action === DecisionAction.INTERCEPT) {
      const names = triggeredPersonas.map(pidToChineseName).join('、');
      return `${triggeredPersonas.length}/${total} 位角色（${names}）触发安全阈值，综合危险评分 ${averageDangerScore}，建议拦截该内容。`;
    }

    if (triggeredPersonas.length > 0) {
      const names = triggeredPersonas.map(pidToChineseName).join('、');
      return `仅 ${names} 触发阈值，但未达到最少触发人数（${total} 位角色中 ${triggeredPersonas.length} 位），综合危险评分 ${averageDangerScore}，建议放行。`;
    }

    return `所有 ${total} 位角色安全评分正常，综合危险评分 ${averageDangerScore}，建议放行。`;
  }
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function pidToChineseName(pid: string): string {
  const map: Record<string, string> = {
    xiaoyue: '小月',
    xiaoyu: '小宇',
    xiaoran: '小然',
    xiaochen: '小辰',
    xiaohe: '小和',
  };
  return map[pid] ?? pid;
}
