import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app';

describe('POST /api/v1/devices/register', () => {
  it('should return 201 when valid data is provided', async () => {
    const res = await request(app)
      .post('/api/v1/devices/register')
      .send({ parentId: 'parent-001', fcmToken: 'test-fcm-token-abc' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ status: 'ok', message: 'Device registered' });
  });

  it('should return 400 when parentId is missing', async () => {
    const res = await request(app)
      .post('/api/v1/devices/register')
      .send({ fcmToken: 'test-fcm-token' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when fcmToken is missing', async () => {
    const res = await request(app)
      .post('/api/v1/devices/register')
      .send({ parentId: 'parent-002' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should return 400 when body is empty', async () => {
    const res = await request(app)
      .post('/api/v1/devices/register')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('POST /api/v1/devices/unregister', () => {
  it('should return 200 when unregistering an existing device', async () => {
    await request(app)
      .post('/api/v1/devices/register')
      .send({ parentId: 'parent-to-unregister', fcmToken: 'token-123' });

    const res = await request(app)
      .post('/api/v1/devices/unregister')
      .send({ parentId: 'parent-to-unregister' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', message: 'Device unregistered' });
  });

  it('should return 200 when unregistering a nonexistent device (idempotent)', async () => {
    const res = await request(app)
      .post('/api/v1/devices/unregister')
      .send({ parentId: 'nonexistent-parent' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', message: 'Device unregistered' });
  });

  it('should return 400 when parentId is missing', async () => {
    const res = await request(app)
      .post('/api/v1/devices/unregister')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /api/v1/devices/:parentId', () => {
  it('should return device info without fcmToken', async () => {
    await request(app)
      .post('/api/v1/devices/register')
      .send({ parentId: 'parent-get-test', fcmToken: 'secret-token' });

    const res = await request(app).get('/api/v1/devices/parent-get-test');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body.device).toHaveProperty('parentId', 'parent-get-test');
    expect(res.body.device).toHaveProperty('registeredAt');
    expect(res.body.device).not.toHaveProperty('fcmToken');
  });

  it('should return 404 when device not found', async () => {
    const res = await request(app).get('/api/v1/devices/nonexistent-parent');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error', 'Device not found');
  });
});
