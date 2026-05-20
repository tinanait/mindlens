import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('POST /api/v1/analyze', () => {
  it('should return 400 when body is empty', async () => {
    const res = await request(app).post('/api/v1/analyze').send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when text field is missing', async () => {
    const res = await request(app)
      .post('/api/v1/analyze')
      .send({ imageUrls: [] });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('status', 'error');
  });

  it('should return 503 when no LLM API key is configured', async () => {
    const res = await request(app)
      .post('/api/v1/analyze')
      .send({ text: 'Hello world' });

    // Without API keys, the route returns 503 Service Unavailable
    expect(res.status).toBe(503);
    expect(res.body).toHaveProperty('status', 'error');
    expect(res.body.error).toContain('not configured');
  });
});
