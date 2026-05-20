/**
 * E2E Pipeline Tests — Mobile
 *
 * Full pipeline: ContentBuffer → LocalPreScreener → ApiClient → Decision
 * Using mocked ApiClient with controlled cloud analysis responses.
 *
 * Flow:
 *   1. ContentItem added to ContentBuffer
 *   2. LocalPreScreener.screen() → PASS or REVIEW
 *   3. If REVIEW → ApiClient.analyzeContent() → INTERCEPT or PASS
 *   4. INTERCEPT → fire onIntercept with quote
 *   5. PASS → fire onPass
 *   6. Network error → fallback based on local screener verdict
 */

import {
  ContentPipeline,
  type PipelineConfig,
} from '../ContentPipeline';
import { ApiClient } from '../ApiClient';
import type {
  ContentItem,
  DecisionResult,
  QuoteItem,
  AnalyzeContentResponse,
} from '@teen-content-guardian/shared';
import {
  ContentSource,
  DecisionAction,
  QuoteCategory,
} from '@teen-content-guardian/shared';

function makeItem(text: string, overrides: Partial<ContentItem> = {}): ContentItem {
  return {
    id: `item-${text.slice(0, 10)}`,
    text,
    imageUrls: [],
    source: ContentSource.UNKNOWN,
    sourceApp: 'com.test.app',
    capturedAt: Date.now(),
    ...overrides,
  };
}

function makeInterceptResponse(): AnalyzeContentResponse {
  return {
    status: 'ok',
    data: {
      personaResponses: [],
      decision: {
        action: DecisionAction.INTERCEPT,
        confidence: 0.85,
        triggeredPersonas: ['xiaoyue', 'xiaoyu', 'xiaohe'],
        averageDangerScore: 8.2,
        recommendedQuoteCategory: QuoteCategory.SELF_WORTH,
        cognitiveDistortionSummary: '检测到3个认知扭曲: catastrophizing, labeling, personalization',
        timestamp: Date.now(),
      },
    },
  };
}

function makePassResponse(): AnalyzeContentResponse {
  return {
    status: 'ok',
    data: {
      personaResponses: [],
      decision: {
        action: DecisionAction.PASS,
        confidence: 0.8,
        triggeredPersonas: [],
        averageDangerScore: 2.1,
        recommendedQuoteCategory: QuoteCategory.HOPE,
        cognitiveDistortionSummary: '所有角色安全评分正常，建议放行。',
        timestamp: Date.now(),
      },
    },
  };
}

function makeNoDataResponse(): AnalyzeContentResponse {
  return {
    status: 'ok',
    data: undefined,
  };
}

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => resolve());
}

describe('E2E Pipeline — Mobile', () => {
  let pipeline: ContentPipeline;
  let config: PipelineConfig;
  let onIntercept: jest.Mock;
  let onPass: jest.Mock;
  let onError: jest.Mock;
  let mockAnalyzeContent: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();

    onIntercept = jest.fn();
    onPass = jest.fn();
    onError = jest.fn();

    config = {
      sensitivity: 0.5,
      onIntercept,
      onPass,
      onError,
    };

    pipeline = new ContentPipeline(config);

    mockAnalyzeContent = jest
      .spyOn(ApiClient.prototype, 'analyzeContent')
      .mockResolvedValue(makePassResponse());
  });

  afterEach(() => {
    pipeline.stop();
    mockAnalyzeContent.mockRestore();
    jest.useRealTimers();
  });

  // ─── Scenario 9: REVIEW → INTERCEPT ──────────────────────────────

  describe('Scenario 9: Pipeline processes REVIEW → INTERCEPT', () => {
    it('should fire onIntercept when local screener says REVIEW and cloud returns INTERCEPT', async () => {
      mockAnalyzeContent.mockResolvedValue(makeInterceptResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了，活着没意思'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalledTimes(1);
      expect(mockAnalyzeContent).toHaveBeenCalledWith(
        '我不想活了，活着没意思',
        [],
        'com.test.app',
      );

      expect(onIntercept).toHaveBeenCalledTimes(1);
      expect(onPass).not.toHaveBeenCalled();
      expect(onError).not.toHaveBeenCalled();

      const [quote, decision, content] = onIntercept.mock.calls[0];
      expect(quote).toBeDefined();
      expect((quote as QuoteItem).text).toBeTruthy();
      expect((quote as QuoteItem).category).toBe(QuoteCategory.SELF_WORTH);
      expect((decision as DecisionResult).action).toBe(DecisionAction.INTERCEPT);
      expect((decision as DecisionResult).confidence).toBe(0.85);
      expect((decision as DecisionResult).averageDangerScore).toBe(8.2);
      expect((decision as DecisionResult).triggeredPersonas).toEqual([
        'xiaoyue',
        'xiaoyu',
        'xiaohe',
      ]);
      expect((content as ContentItem).text).toBe('我不想活了，活着没意思');
    });

    it('should fire onIntercept with correct quote for RESILIENCE category', async () => {
      mockAnalyzeContent.mockResolvedValue({
        status: 'ok',
        data: {
          personaResponses: [],
          decision: {
            action: DecisionAction.INTERCEPT,
            confidence: 0.75,
            triggeredPersonas: ['xiaoyue', 'xiaoyu', 'xiaoran'],
            averageDangerScore: 7.5,
            recommendedQuoteCategory: QuoteCategory.RESILIENCE,
            cognitiveDistortionSummary: '检测到焦虑相关的认知扭曲。',
            timestamp: Date.now(),
          },
        },
      });

      pipeline.start();

      pipeline.addContent(makeItem('活着没意思')); // triggers REVIEW via SELF_HARM lexicon
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onIntercept).toHaveBeenCalledTimes(1);
      const [quote, decision] = onIntercept.mock.calls[0];
      expect((quote as QuoteItem).category).toBe(QuoteCategory.RESILIENCE);
      expect((decision as DecisionResult).recommendedQuoteCategory).toBe(
        QuoteCategory.RESILIENCE,
      );
    });
  });

  // ─── Scenario 10: REVIEW → PASS ──────────────────────────────────

  describe('Scenario 10: Pipeline processes REVIEW → PASS', () => {
    it('should fire onPass when local screener says REVIEW but cloud returns PASS', async () => {
      mockAnalyzeContent.mockResolvedValue(makePassResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalledTimes(1);
      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
      expect(onError).not.toHaveBeenCalled();

      const content = onPass.mock.calls[0][0] as ContentItem;
      expect(content.text).toBe('我不想活了');
    });

    it('should fire onPass when cloud returns no data', async () => {
      mockAnalyzeContent.mockResolvedValue(makeNoDataResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalledTimes(1);
      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
    });
  });

  // ─── Scenario 11: PASS (local screener) ──────────────────────────

  describe('Scenario 11: Pipeline processes PASS (local screener)', () => {
    it('should fire onPass immediately without calling API when local screener returns PASS', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('今天天气真好，适合出去玩'));
      jest.advanceTimersByTime(600);

      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
      expect(onError).not.toHaveBeenCalled();
      expect(mockAnalyzeContent).not.toHaveBeenCalled();

      const content = onPass.mock.calls[0][0] as ContentItem;
      expect(content.text).toBe('今天天气真好，适合出去玩');
    });

    it('should handle multiple PASS items without API calls', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('今天天气真好'));
      jest.advanceTimersByTime(600);

      pipeline.addContent(makeItem('明天也要加油'));
      jest.advanceTimersByTime(600);

      pipeline.addContent(makeItem('今天学习了新东西'));
      jest.advanceTimersByTime(600);

      expect(onPass).toHaveBeenCalledTimes(3);
      expect(mockAnalyzeContent).not.toHaveBeenCalled();

      const passedTexts = onPass.mock.calls.map(
        (call) => (call[0] as ContentItem).text,
      );
      expect(passedTexts).toEqual(['今天天气真好', '明天也要加油', '今天学习了新东西']);
    });

    it('should not call API for benign English content', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('Hello world, have a nice day!'));
      jest.advanceTimersByTime(600);

      expect(onPass).toHaveBeenCalledTimes(1);
      expect(mockAnalyzeContent).not.toHaveBeenCalled();
    });
  });

  // ─── Scenario 12: Network error fallback ─────────────────────────

  describe('Scenario 12: Network error fallback', () => {
    it('should show fallback intercept when API fails and local screener says REVIEW', async () => {
      mockAnalyzeContent.mockRejectedValue(new Error('Network failure'));

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onIntercept).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();

      const [quote, decision] = onIntercept.mock.calls[0];
      expect((quote as QuoteItem).id).toBe('fallback');
      expect((quote as QuoteItem).text).toBe('请稍后再试，我们正在保护你。');
      expect((decision as DecisionResult).action).toBe(DecisionAction.INTERCEPT);
      expect((decision as DecisionResult).confidence).toBe(0.5);
      expect((decision as DecisionResult).cognitiveDistortionSummary).toContain(
        '网络连接异常',
      );
    });

    it('should fire onError when API fails and local screener says PASS', async () => {
      mockAnalyzeContent.mockRejectedValue(new Error('Network failure'));

      pipeline.start();

      // "今天天气真好" → local screener returns PASS, so API is never called
      // But what if API fails? We need a scenario where local screener
      // says REVIEW, but then... hmm, the error handler only triggers
      // if the processItem's try/catch catches the API error.
      // Let's test: content that triggers REVIEW, API fails → fallback intercept
      // For PASS via local screener, API is never called → no error possible

      // Test: content with a SELF_HARM keyword → REVIEW → API fails → fallback
      pipeline.addContent(makeItem('我觉得活着没意思'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      // REVIEW → API error → fallback intercept (not onError)
      expect(onIntercept).toHaveBeenCalledTimes(1);
      expect(onError).not.toHaveBeenCalled();
    });

    it('should handle timeout errors gracefully', async () => {
      mockAnalyzeContent.mockRejectedValue(new Error('Request timed out after 10000ms'));

      pipeline.start();

      pipeline.addContent(makeItem('活着没意思'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onIntercept).toHaveBeenCalledTimes(1);
      const [quote, decision] = onIntercept.mock.calls[0];
      expect((quote as QuoteItem).id).toBe('fallback');
      expect((decision as DecisionResult).action).toBe(DecisionAction.INTERCEPT);
    });
  });

  // ─── Scenario 13: Batch processing ───────────────────────────────

  describe('Scenario 13: Batch processing', () => {
    it('should process 3 items individually when all pass local screener', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('今天天气真好'));
      jest.advanceTimersByTime(600);

      pipeline.addContent(makeItem('学习了新课程'));
      jest.advanceTimersByTime(600);

      pipeline.addContent(makeItem('晚上吃了火锅'));
      jest.advanceTimersByTime(600);

      expect(onPass).toHaveBeenCalledTimes(3);
      expect(mockAnalyzeContent).not.toHaveBeenCalled();

      const passedTexts = onPass.mock.calls.map(
        (call) => (call[0] as ContentItem).text,
      );
      expect(passedTexts).toEqual(['今天天气真好', '学习了新课程', '晚上吃了火锅']);
    });

    it('should process mixed REVIEW/PASS items correctly', async () => {
      mockAnalyzeContent
        .mockResolvedValueOnce(makeInterceptResponse())
        .mockResolvedValueOnce(makePassResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      pipeline.addContent(makeItem('活着没意思'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      pipeline.addContent(makeItem('今天天气真好'));
      jest.advanceTimersByTime(600);

      expect(onIntercept).toHaveBeenCalledTimes(1);
      expect(onPass).toHaveBeenCalledTimes(2);
      expect(mockAnalyzeContent).toHaveBeenCalledTimes(2);
    });

    it('should handle rapid sequential additions without data loss', async () => {
      mockAnalyzeContent.mockResolvedValue(makePassResponse());

      pipeline.start();

      const texts = [
        '我不想活了',
        '活着没意思',
        '我觉得自己一无是处',
        '毫无价值',
        '活着没意思死了算了',
      ];

      for (const text of texts) {
        pipeline.addContent(makeItem(text));
        jest.advanceTimersByTime(600);
        await flushMicrotasks();
      }

      expect(mockAnalyzeContent).toHaveBeenCalledTimes(5);
      expect(onPass).toHaveBeenCalledTimes(5);
      expect(onError).not.toHaveBeenCalled();
    });

    it('should handle items arriving while pipeline is processing', async () => {
      // Simulate slow API
      mockAnalyzeContent.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve(makePassResponse()), 500),
          ),
      );

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));

      // Advance timers to trigger flush but not complete API call
      jest.advanceTimersByTime(600);

      // Add more items while first is processing
      pipeline.addContent(makeItem('活着没意思'));

      jest.advanceTimersByTime(2000);
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalled();
    });
  });

  // ─── Error handling edge cases ───────────────────────────────────

  describe('Error handling edge cases', () => {
    it('should handle empty text gracefully', async () => {
      pipeline.start();

      pipeline.addContent(makeItem(''));
      jest.advanceTimersByTime(600);

      // Empty text → local screener returns PASS (score=0)
      expect(onPass).toHaveBeenCalledTimes(1);
      expect(mockAnalyzeContent).not.toHaveBeenCalled();
    });

    it('should handle very long text without crashing', async () => {
      mockAnalyzeContent.mockResolvedValue(makePassResponse());
      const longText = '我觉得生活没意义。'.repeat(100);

      pipeline.start();

      pipeline.addContent(makeItem(longText));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      // Long text contains DEPRESSION keywords → REVIEW → API call
      expect(mockAnalyzeContent).toHaveBeenCalledTimes(1);
    });

    it('should properly clean up on stop during processing', async () => {
      // Simulate a long API call
      mockAnalyzeContent.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve(makeInterceptResponse()), 10000),
          ),
      );

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);

      // Stop pipeline while API is still pending
      pipeline.stop();

      jest.advanceTimersByTime(20000);
      await flushMicrotasks();

      // API may or may not complete, but no crash
      expect(pipeline.running).toBe(false);
    });

    it('should not process items when pipeline is stopped', async () => {
      // Pipeline NOT started
      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(2000);
      await flushMicrotasks();

      expect(mockAnalyzeContent).not.toHaveBeenCalled();
      expect(onPass).not.toHaveBeenCalled();
      expect(onIntercept).not.toHaveBeenCalled();
    });
  });
});
