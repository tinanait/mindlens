export class PushNotification {
  private token: string | null = null;

  getToken(): string {
    if (!this.token) {
      this.token = this.generateMockToken();
    }
    return this.token;
  }

  registerForRemoteNotifications(): Promise<string> {
    return Promise.resolve(this.getToken());
  }

  private generateMockToken(): string {
    const prefix = 'mock-fcm-';
    const random = Math.random().toString(36).slice(2, 12);
    const timestamp = Date.now().toString(36);
    return `${prefix}${random}-${timestamp}`;
  }
}
