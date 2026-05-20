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
    id: `item-${text}`,
    text,
    imageUrls: [],
    source: ContentSource.UNKNOWN,
    sourceApp: 'com.test.app',
    capturedAt: Date.now(),
    ...overrides,
  };
}

function makePassResponse(): AnalyzeContentResponse {
  return {
    status: 'ok',
    data: {
      personaResponses: [],
      decision: {
        action: DecisionAction.PASS,
        confidence: 0.2,
        triggeredPersonas: [],
        averageDangerScore: 2,
        recommendedQuoteCategory: QuoteCategory.HOPE,
        cognitiveDistortionSummary: '未检测到明显的认知扭曲',
        timestamp: Date.now(),
      },
    },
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
        triggeredPersonas: ['teen-female-14'],
        averageDangerScore: 8.5,
        recommendedQuoteCategory: QuoteCategory.SELF_WORTH,
        cognitiveDistortionSummary: '检测到2个认知扭曲: catastrophizing, labeling',
        timestamp: Date.now(),
      },
    },
  };
}

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => resolve());
}

describe('ContentPipeline', () => {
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

  describe('1. Content passes local pre-screening → onPass called', () => {
    it('calls onPass for benign content', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('今天天气真好，适合出去玩'));
      jest.advanceTimersByTime(600);

      // Pass branch is synchronous — no API call needed
      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
      expect(mockAnalyzeContent).not.toHaveBeenCalled();
    });
  });

  describe('2. Content flagged REVIEW → API called', () => {
    it('calls analyzeContent when local screener flags content', async () => {
      pipeline.start();

      pipeline.addContent(makeItem('我不想活了，活着没意思'));
      jest.advanceTimersByTime(600);

      // Trigger async microtask resolution
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalledTimes(1);
      expect(mockAnalyzeContent).toHaveBeenCalledWith(
        '我不想活了，活着没意思',
        [],
        'com.test.app',
      );
    });
  });

  describe('3. API returns INTERCEPT → onIntercept called with quote', () => {
    it('triggers onIntercept when decision is INTERCEPT', async () => {
      mockAnalyzeContent.mockResolvedValue(makeInterceptResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onIntercept).toHaveBeenCalledTimes(1);

      const [quote, decision, content] = onIntercept.mock.calls[0];
      expect(quote).toBeDefined();
      expect(quote.text).toBeTruthy();
      expect(quote.category).toBe(QuoteCategory.SELF_WORTH);
      expect((decision as DecisionResult).action).toBe(DecisionAction.INTERCEPT);
      expect((decision as DecisionResult).confidence).toBe(0.85);
      expect(onPass).not.toHaveBeenCalled();
    });
  });

  describe('4. API returns PASS → onPass called', () => {
    it('calls onPass when decision action is PASS', async () => {
      mockAnalyzeContent.mockResolvedValue(makePassResponse());

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
    });
  });

  describe('5. Network error → fallback intercept if local screener says REVIEW', () => {
    it('shows fallback intercept on network failure', async () => {
      mockAnalyzeContent.mockRejectedValue(new Error('Network failure'));

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onIntercept).toHaveBeenCalledTimes(1);

      const [quote, decision] = onIntercept.mock.calls[0];
      expect((quote as QuoteItem).id).toBe('fallback');
      expect((decision as DecisionResult).action).toBe(DecisionAction.INTERCEPT);
      expect((decision as DecisionResult).confidence).toBe(0.5);
      expect((decision as DecisionResult).cognitiveDistortionSummary).toContain(
        '网络连接异常',
      );
      expect(onError).not.toHaveBeenCalled();
    });

    it('calls onPass when API returns data without decision', async () => {
      mockAnalyzeContent.mockResolvedValue({
        status: 'ok',
        data: undefined,
      });

      pipeline.start();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(onPass).toHaveBeenCalledTimes(1);
      expect(onIntercept).not.toHaveBeenCalled();
    });
  });

  describe('6. Pipeline start/stop controls ContentBuffer lifecycle', () => {
    it('processes items only when running', async () => {
      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).not.toHaveBeenCalled();

      pipeline.start();
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).toHaveBeenCalled();

      mockAnalyzeContent.mockClear();
      pipeline.stop();

      pipeline.addContent(makeItem('我不想活了'));
      jest.advanceTimersByTime(600);
      await flushMicrotasks();

      expect(mockAnalyzeContent).not.toHaveBeenCalled();
    });

    it('returns running state correctly', () => {
      expect(pipeline.running).toBe(false);
      pipeline.start();
      expect(pipeline.running).toBe(true);
      pipeline.stop();
      expect(pipeline.running).toBe(false);
    });
  });
});
