import type { PersonaResponse } from '@teen-content-guardian/shared';

export class ResponseCache {
  private cache = new Map<string, { response: PersonaResponse; timestamp: number }>();
  private ttl: number;
  private maxSize: number = 100;
  public cacheHits: number = 0;

  constructor(ttlMs: number = 10_000) {
    this.ttl = ttlMs;
  }

  getKey(text: string, personaId: string): string {
    return `${personaId}:${this.hashText(text)}`;
  }

  get(key: string): PersonaResponse | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp < this.ttl) {
      this.cacheHits++;
      return entry.response;
    }

    this.cache.delete(key);
    return null;
  }

  set(key: string, response: PersonaResponse): void {
    this.cache.set(key, { response, timestamp: Date.now() });
    this.evictIfNeeded();
  }

  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(36);
  }

  private evictIfNeeded(): void {
    if (this.cache.size <= this.maxSize) return;

    let oldestKey = '';
    let oldestTime = Infinity;
    for (const [key, entry] of this.cache) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    }
    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  clear(): void {
    this.cache.clear();
    this.cacheHits = 0;
  }
}
