export enum NotificationEventType {
  INTERCEPT = 'INTERCEPT',
}

export interface ParentNotification {
  id: string;
  parentId: string;
  eventType: NotificationEventType;
  title: string;
  body: string;
  contentSummary: string; // never full content, privacy-preserving
  timestamp: number;
  read: boolean;
}
