import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('GET /api/v1/verify', () => {
  it('should return 200 HTML response with valid token', async () => {
    const res = await request(app).get('/api/v1/verify?token=test-token-123');

    expect(res.status).toBe(200);
    expect(res.type).toMatch(/html/);
    expect(res.text).toContain('Teen Guardian');
    expect(res.text).toContain('确认将此设备绑定为家长通知设备吗？');
    expect(res.text).toContain('确认绑定');
    expect(res.text).toContain('/api/v1/devices/register');
  });

  it('should return 400 when token is missing', async () => {
    const res = await request(app).get('/api/v1/verify');

    expect(res.status).toBe(400);
    expect(res.text).toContain('缺少 token 参数');
  });

  it('should return 400 when token is empty', async () => {
    const res = await request(app).get('/api/v1/verify?token=');

    expect(res.status).toBe(400);
    expect(res.text).toContain('缺少 token 参数');
  });
});
