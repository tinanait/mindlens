import type {
  AnalyzeContentResponse,
  NotifyParentResponse,
} from '@teen-content-guardian/shared';
import { NotificationEventType } from '@teen-content-guardian/shared';

const API_BASE_URL = 'http://10.0.2.2:3001'; // Android emulator localhost

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async analyzeContent(
    text: string,
    imageUrls?: string[],
    sourceApp?: string,
  ): Promise<AnalyzeContentResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, imageUrls, sourceApp }),
    });
    if (!response.ok) {
      throw new Error(`Analyze failed: ${response.status}`);
    }
    return response.json();
  }

  async notifyParent(
    parentId: string,
    fcmToken: string,
    eventType: NotificationEventType,
    contentSummary: string,
  ): Promise<NotifyParentResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId, fcmToken, eventType, contentSummary }),
    });
    return response.json();
  }
}
