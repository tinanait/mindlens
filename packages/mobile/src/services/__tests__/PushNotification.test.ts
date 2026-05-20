import { PushNotification } from '../PushNotification';

describe('PushNotification', () => {
  it('1. getToken() returns a non-empty string', () => {
    const push = new PushNotification();
    const token = push.getToken();

    expect(token).toBeTruthy();
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);
    expect(token).toMatch(/^mock-fcm-/);
  });

  it('2. consecutive calls return the same token', () => {
    const push = new PushNotification();
    const token1 = push.getToken();
    const token2 = push.getToken();
    const token3 = push.getToken();

    expect(token1).toBe(token2);
    expect(token2).toBe(token3);
  });
});
