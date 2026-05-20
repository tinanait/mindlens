import { Router, Request, Response } from 'express';
import { NotificationService } from '../services/NotificationService';
import type { NotifyParentRequest, NotifyParentResponse } from '@teen-content-guardian/shared';

const router = Router();
const notificationService = new NotificationService();

const MAX_SUMMARY_LENGTH = 200;

function buildTitle(eventType: string): string {
  switch (eventType) {
    case 'INTERCEPT':
      return '内容监测提醒';
    default:
      return '系统通知';
  }
}

router.post('/', async (req: Request, res: Response) => {
  const { parentId, fcmToken, eventType, contentSummary } =
    req.body as Partial<NotifyParentRequest>;

  const missingFields: string[] = [];
  if (!parentId || typeof parentId !== 'string' || parentId.trim().length === 0) {
    missingFields.push('parentId');
  }
  if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.trim().length === 0) {
    missingFields.push('fcmToken');
  }
  if (!eventType || typeof eventType !== 'string' || eventType.trim().length === 0) {
    missingFields.push('eventType');
  }
  if (
    !contentSummary ||
    typeof contentSummary !== 'string' ||
    contentSummary.trim().length === 0
  ) {
    missingFields.push('contentSummary');
  }

  if (missingFields.length > 0) {
    const response: NotifyParentResponse = {
      status: 'error',
      message: `Missing required fields: ${missingFields.join(', ')}`,
    };
    res.status(400).json(response);
    return;
  }

  if (eventType !== 'INTERCEPT') {
    const response: NotifyParentResponse = {
      status: 'error',
      message: 'eventType must be INTERCEPT',
    };
    res.status(400).json(response);
    return;
  }

  if (contentSummary!.length > MAX_SUMMARY_LENGTH) {
    const response: NotifyParentResponse = {
      status: 'error',
      message: `contentSummary exceeds ${MAX_SUMMARY_LENGTH} characters (got ${contentSummary!.length})`,
    };
    res.status(400).json(response);
    return;
  }

  const truncatedSummary = contentSummary!.slice(0, MAX_SUMMARY_LENGTH);

  const result = await notificationService.send(parentId!, fcmToken!, {
    title: buildTitle(eventType!),
    body: truncatedSummary,
    eventType: eventType!,
    contentSummary: truncatedSummary,
    timestamp: new Date().toISOString(),
  });

  if (result.throttled) {
    const response: NotifyParentResponse = {
      status: 'error',
      message: 'Rate limited: max 1 notification per 5 minutes per parent',
      throttled: true,
    };
    res.status(429).json(response);
    return;
  }

  if (result.success) {
    const response: NotifyParentResponse = {
      status: 'ok',
      message: `Notification sent (messageId: ${result.messageId})`,
    };
    res.json(response);
    return;
  }

  const response: NotifyParentResponse = {
    status: 'error',
    message: result.error || 'Failed to send notification',
  };
  res.status(500).json(response);
});

export default router;
