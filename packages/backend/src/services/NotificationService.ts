import { config } from '../config';

interface ThrottleEntry {
  lastSent: number;
  count: number;
}

interface NotificationPayload {
  title: string;
  body: string;
  eventType: string;
  contentSummary: string;
  timestamp: string;
}

interface SendResult {
  success: boolean;
  throttled: boolean;
  messageId?: string;
  error?: string;
}

export class NotificationService {
  private throttleMap = new Map<string, ThrottleEntry>();
  private throttleWindowMs = 5 * 60 * 1000;
  private fcmEndpoint = 'https://fcm.googleapis.com/fcm/send';

  async send(
    parentId: string,
    fcmToken: string,
    payload: NotificationPayload,
  ): Promise<SendResult> {
    if (payload.title.length > 100) {
      return {
        success: false,
        throttled: false,
        error: `Title exceeds 100 characters (got ${payload.title.length})`,
      };
    }
    if (payload.body.length > 200) {
      return {
        success: false,
        throttled: false,
        error: `Body exceeds 200 characters (got ${payload.body.length})`,
      };
    }

    const now = Date.now();
    const entry = this.throttleMap.get(parentId);

    if (entry) {
      const elapsed = now - entry.lastSent;
      if (elapsed < this.throttleWindowMs) {
        return { success: false, throttled: true };
      }
    }

    if (!config.fcm.serverKey) {
      const mockMessageId = `mock-msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      this.updateThrottle(parentId, now);
      return { success: true, throttled: false, messageId: mockMessageId };
    }

    try {
      const response = await fetch(this.fcmEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `key=${config.fcm.serverKey}`,
        },
        body: JSON.stringify({
          to: fcmToken,
          notification: {
            title: payload.title,
            body: payload.body,
          },
          data: {
            eventType: payload.eventType,
            contentSummary: payload.contentSummary,
            timestamp: payload.timestamp,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown FCM error');
        return {
          success: false,
          throttled: false,
          error: `FCM responded with ${response.status}: ${errorText}`,
        };
      }

      const result = await response.json();
      const messageId = result?.name || `fcm-${Date.now()}`;

      this.updateThrottle(parentId, now);
      return { success: true, throttled: false, messageId };
    } catch (err) {
      return {
        success: false,
        throttled: false,
        error: err instanceof Error ? err.message : 'Unknown FCM error',
      };
    }
  }

  resetThrottle(parentId: string): void {
    this.throttleMap.delete(parentId);
  }

  private updateThrottle(parentId: string, now: number): void {
    const existing = this.throttleMap.get(parentId);
    this.throttleMap.set(parentId, {
      lastSent: now,
      count: (existing?.count ?? 0) + 1,
    });
  }
}
