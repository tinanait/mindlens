import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotificationService } from '../NotificationService';

vi.mock('../../config', () => ({
  config: {
    port: 3001,
    nodeEnv: 'test',
    fcm: {
      serverKey: '',
    },
    llm: {
      apiKey: '',
      apiUrl: '',
      provider: 'openai' as const,
      anthropicApiKey: '',
    },
    cors: {
      allowedOrigins: ['*'],
    },
  },
}));

function makePayload(overrides?: Partial<{ title: string; body: string }>) {
  return {
    title: overrides?.title ?? 'Content Alert',
    body: overrides?.body ?? 'Your child has encountered potentially harmful content.',
    eventType: 'INTERCEPT',
    contentSummary: 'Harmful content detected',
    timestamp: new Date().toISOString(),
  };
}

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
  });

  it('1. dev mode send returns success with mock messageId', async () => {
    const result = await service.send('parent-1', 'token-abc', makePayload());

    expect(result.success).toBe(true);
    expect(result.throttled).toBe(false);
    expect(result.messageId).toMatch(/^mock-msg-/);
    expect(result.error).toBeUndefined();
  });

  it('2. second call within 5 min returns throttled=true', async () => {
    const first = await service.send('parent-1', 'token-abc', makePayload());
    expect(first.success).toBe(true);

    const second = await service.send('parent-1', 'token-abc', makePayload());
    expect(second.success).toBe(false);
    expect(second.throttled).toBe(true);
  });

  it('3. different parentIds have independent throttles', async () => {
    const a = await service.send('parent-a', 'token-a', makePayload());
    const b = await service.send('parent-b', 'token-b', makePayload());

    expect(a.success).toBe(true);
    expect(b.success).toBe(true);
    expect(a.throttled).toBe(false);
    expect(b.throttled).toBe(false);
  });

  it('4. title > 100 chars returns error', async () => {
    const longTitle = 'A'.repeat(101);
    const result = await service.send('parent-1', 'token', makePayload({ title: longTitle }));

    expect(result.success).toBe(false);
    expect(result.throttled).toBe(false);
    expect(result.error).toContain('Title exceeds 100 characters');
  });

  it('5. body > 200 chars returns error', async () => {
    const longBody = 'B'.repeat(201);
    const result = await service.send('parent-1', 'token', makePayload({ body: longBody }));

    expect(result.success).toBe(false);
    expect(result.throttled).toBe(false);
    expect(result.error).toContain('Body exceeds 200 characters');
  });
});
