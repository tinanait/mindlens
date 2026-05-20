import { ContentItem } from './content';
import { QuoteCategory } from './quote';
import type { QuoteItem } from './quote';

export enum DecisionAction {
  PASS = 'PASS',
  INTERCEPT = 'INTERCEPT',
}

export enum LocalScreenerVerdict {
  PASS = 'PASS',
  REVIEW = 'REVIEW',
}

export interface DecisionResult {
  action: DecisionAction;
  confidence: number; // 0-1
  triggeredPersonas: string[]; // persona IDs that scored above threshold
  averageDangerScore: number;
  recommendedQuoteCategory: QuoteCategory;
  cognitiveDistortionSummary: string; // natural language summary
  timestamp: number;
}

export interface InterceptionEvent {
  id: string;
  contentItem: ContentItem;
  decision: DecisionResult;
  quote: QuoteItem;
  timestamp: number;
}
