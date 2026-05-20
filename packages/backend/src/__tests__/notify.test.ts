import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app';

function validBody(overrides?: Record<string, unknown>) {
  return {
    parentId: 'parent-001',
    fcmToken: 'test-fcm-token',
    eventType: 'INTERCEPT',
    contentSummary: 'test content summary',
    ...overrides,
  };
}

describe('POST /api/v1/notify', () => {
  it('should return 400 when body is empty', async () => {
    const res = await request(app).post('/api/v1/notify').send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body).toHaveProperty('message');
  });

  it('should return 400 when parentId is missing', async () => {
    const res = await request(app)
      .post('/api/v1/notify')
      .send({ fcmToken: 't', eventType: 'INTERCEPT', contentSummary: 's' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body.message).toContain('parentId');
  });

  it('should return 400 when fcmToken is missing', async () => {
    const res = await request(app)
      .post('/api/v1/notify')
      .send({ parentId: 'p1', eventType: 'INTERCEPT', contentSummary: 's' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body.message).toContain('fcmToken');
  });

  it('should return 400 when eventType is missing', async () => {
    const res = await request(app)
      .post('/api/v1/notify')
      .send({ parentId: 'p1', fcmToken: 't', contentSummary: 's' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body.message).toContain('eventType');
  });

  it('should return 400 when contentSummary is missing', async () => {
    const res = await request(app)
      .post('/api/v1/notify')
      .send({ parentId: 'p1', fcmToken: 't', eventType: 'INTERCEPT' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body.message).toContain('contentSummary');
  });

  it('should return 200 when all required fields are provided', async () => {
    const res = await request(app)
      .post('/api/v1/notify')
      .send(validBody());

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body.message).toContain('messageId');
  });

  it('should return 429 on second call within throttle window', async () => {
    await request(app).post('/api/v1/notify').send(validBody());
    const res = await request(app).post('/api/v1/notify').send(validBody());

    expect(res.status).toBe(429);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body).toHaveProperty('throttled', true);
  });
});
