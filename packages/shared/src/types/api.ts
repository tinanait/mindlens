import { ContentSource } from './content';
import { PersonaResponse } from './persona';
import { DecisionResult } from './decision';
import { NotificationEventType } from './notification';

export interface AnalyzeContentRequest {
  text: string;
  imageUrls?: string[];
  source?: ContentSource;
  sourceApp?: string;
}

export interface AnalyzeContentResponse {
  status: 'ok' | 'error';
  data?: {
    personaResponses: PersonaResponse[];
    decision: DecisionResult;
  };
  error?: string;
  processingTimeMs?: number;
}

export interface NotifyParentRequest {
  parentId: string;
  fcmToken: string;
  eventType: NotificationEventType;
  contentSummary: string;
}

export interface NotifyParentResponse {
  status: 'ok' | 'error';
  message?: string;
  throttled?: boolean;
}

export interface HealthResponse {
  status: 'ok';
  version: string;
  uptime: number;
}
