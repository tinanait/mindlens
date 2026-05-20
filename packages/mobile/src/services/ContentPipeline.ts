import { ContentBuffer } from './ContentBuffer';
import { LocalPreScreener } from './LocalPreScreener';
import { ApiClient } from './ApiClient';
import type {
  ContentItem,
  DecisionResult,
  QuoteItem,
} from '@teen-content-guardian/shared';
import {
  DecisionAction,
  LocalScreenerVerdict,
  QuoteCategory,
} from '@teen-content-guardian/shared';
import { quotes } from '@teen-content-guardian/shared';

export interface PipelineConfig {
  sensitivity: number;
  parentId?: string;
  fcmToken?: string;
  onIntercept: (
    quote: QuoteItem,
    decision: DecisionResult,
    content: ContentItem,
  ) => void;
  onPass: (content: ContentItem) => void;
  onError: (error: Error, content: ContentItem) => void;
}

export class ContentPipeline {
  private buffer: ContentBuffer;
  private screener: LocalPreScreener;
  private apiClient: ApiClient;
  private config: PipelineConfig;
  private isRunning = false;

  constructor(config: PipelineConfig) {
    this.config = config;
    this.buffer = new ContentBuffer();
    this.screener = new LocalPreScreener(config.sensitivity);
    this.apiClient = new ApiClient();
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.buffer.start(async (items) => {
      for (const item of items) {
        await this.processItem(item);
      }
    });
  }

  stop(): void {
    this.isRunning = false;
    this.buffer.stop();
  }

  updateSensitivity(value: number): void {
    this.config.sensitivity = value;
    this.screener.setSensitivity(value);
  }

  addContent(item: ContentItem): boolean {
    return this.buffer.add(item);
  }

  get running(): boolean {
    return this.isRunning;
  }

  private async processItem(item: ContentItem): Promise<void> {
    const t0 = Date.now();

    try {
      const verdict = this.screener.screen(item);
      console.log(
        `[Pipeline] Step 1 — LocalScreener: ${verdict} (${Date.now() - t0}ms)`,
      );

      if (verdict === LocalScreenerVerdict.PASS) {
        this.config.onPass(item);
        return;
      }

      const response = await this.apiClient.analyzeContent(
        item.text,
        item.imageUrls,
        item.sourceApp,
      );
      console.log(
        `[Pipeline] Step 2 — CloudAnalysis: ${Date.now() - t0}ms`,
      );

      if (!response.data) {
        this.config.onPass(item);
        return;
      }

      const decision = response.data.decision;
      console.log(
        `[Pipeline] Step 3 — Decision: ${decision.action} (${Date.now() - t0}ms)`,
      );

      if (decision.action === DecisionAction.INTERCEPT) {
        const quote = this.getQuote(decision.recommendedQuoteCategory);
        this.config.onIntercept(quote, decision, item);

        if (this.config.parentId && this.config.fcmToken) {
          this.apiClient
            .notifyParent(
              this.config.parentId,
              this.config.fcmToken,
              'INTERCEPT' as any,
              decision.cognitiveDistortionSummary.substring(0, 200),
            )
            .catch((err) =>
              console.error('[Pipeline] Notification failed:', err),
            );
        }
      } else {
        this.config.onPass(item);
      }
    } catch (error) {
      console.error('[Pipeline] Error:', error);

      if (this.screener.screen(item) === LocalScreenerVerdict.REVIEW) {
        const fallbackQuote: QuoteItem = {
          id: 'fallback',
          text: '请稍后再试，我们正在保护你。',
          author: '守护者',
          category: QuoteCategory.HOPE,
          language: 'zh',
        };
        this.config.onIntercept(
          fallbackQuote,
          {
            action: DecisionAction.INTERCEPT,
            confidence: 0.5,
            triggeredPersonas: [],
            averageDangerScore: 0,
            recommendedQuoteCategory: QuoteCategory.HOPE,
            cognitiveDistortionSummary: '网络连接异常，暂时无法进行深度分析',
            timestamp: Date.now(),
          },
          item,
        );
      } else {
        this.config.onError(error as Error, item);
      }
    }

    console.log(`[Pipeline] Total processing time: ${Date.now() - t0}ms`);
  }

  private getQuote(category: QuoteCategory): QuoteItem {
    const categoryQuotes = quotes.filter((q) => q.category === category);
    if (categoryQuotes.length > 0) {
      return categoryQuotes[Math.floor(Math.random() * categoryQuotes.length)];
    }
    return {
      id: 'local-default',
      text: '天生我材必有用，千金散尽还复来。',
      author: '李白',
      category: QuoteCategory.SELF_WORTH,
      language: 'zh',
    };
  }
}
