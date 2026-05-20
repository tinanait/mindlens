import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResponseCache } from '../ResponseCache';
import { EmotionalState } from '@teen-content-guardian/shared';
import type { PersonaResponse } from '@teen-content-guardian/shared';

function makeResponse(personaId: string, dangerScore: number): PersonaResponse {
  return {
    personaId,
    personaName: `persona-${personaId}`,
    innerMonologue: `test monologue ${personaId}`,
    emotionalState: EmotionalState.NEUTRAL,
    cognitiveDistortions: [],
    dangerScore,
    reasoning: 'test reasoning',
    timestamp: Date.now(),
  };
}

describe('ResponseCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  describe('cache hit within TTL', () => {
    it('returns cached response', () => {
      const cache = new ResponseCache(10_000);
      const key = cache.getKey('test text', 'xiaoyue');
      const response = makeResponse('xiaoyue', 3);

      cache.set(key, response);
      const cached = cache.get(key);

      expect(cached).toEqual(response);
    });

    it('stores and retrieves different persona entries separately', () => {
      const cache = new ResponseCache(10_000);
      const keyA = cache.getKey('some text', 'xiaoyue');
      const keyB = cache.getKey('some text', 'xiaohe');
      const respA = makeResponse('xiaoyue', 3);
      const respB = makeResponse('xiaohe', 7);

      cache.set(keyA, respA);
      cache.set(keyB, respB);

      expect(cache.get(keyA)).toEqual(respA);
      expect(cache.get(keyB)).toEqual(respB);
    });
  });

  describe('cache miss', () => {
    it('returns null for missing key', () => {
      const cache = new ResponseCache(10_000);
      const result = cache.get('nonexistent:key');
      expect(result).toBeNull();
    });
  });

  describe('TTL expiration', () => {
    it('expires entry after TTL', () => {
      const cache = new ResponseCache(1_000); // 1 second TTL
      const key = cache.getKey('text', 'xiaoyue');
      const response = makeResponse('xiaoyue', 3);

      cache.set(key, response);

      // Should be valid at t=0
      expect(cache.get(key)).toEqual(response);

      // Advance past TTL
      vi.advanceTimersByTime(1_001);

      // Should be expired
      expect(cache.get(key)).toBeNull();
    });

    it('still valid within TTL', () => {
      const cache = new ResponseCache(10_000);
      const key = cache.getKey('text', 'xiaoyue');
      const response = makeResponse('xiaoyue', 3);

      cache.set(key, response);
      vi.advanceTimersByTime(5_000);

      expect(cache.get(key)).toEqual(response);
    });
  });

  describe('eviction', () => {
    it('evicts oldest entry when exceeding max size', () => {
      const cache = new ResponseCache(60_000);
      // Override maxSize through internal logic - fill beyond 100
      for (let i = 0; i < 110; i++) {
        const key = cache.getKey(`text ${i}`, 'xiaoyue');
        cache.set(key, makeResponse('xiaoyue', i % 10));
      }

      const firstKey = cache.getKey('text 0', 'xiaoyue');
      expect(cache.get(firstKey)).toBeNull(); // oldest should be evicted

      const lastKey = cache.getKey('text 109', 'xiaoyue');
      expect(cache.get(lastKey)).not.toBeNull(); // newest should remain
    });
  });

  describe('cache hits counter', () => {
    it('increments cacheHits counter', () => {
      const cache = new ResponseCache(10_000);
      const key = cache.getKey('text', 'xiaoyue');

      cache.set(key, makeResponse('xiaoyue', 3));
      cache.get(key);
      cache.get(key);

      expect(cache.cacheHits).toBe(2);
    });

    it('does not increment on cache miss', () => {
      const cache = new ResponseCache(10_000);
      cache.get('no-such-key');
      expect(cache.cacheHits).toBe(0);
    });
  });

  describe('hash consistency', () => {
    it('same text produces same key', () => {
      const cache = new ResponseCache(10_000);
      const key1 = cache.getKey('hello世界', 'xiaoyue');
      const key2 = cache.getKey('hello世界', 'xiaoyue');
      expect(key1).toBe(key2);
    });

    it('different text produces different keys', () => {
      const cache = new ResponseCache(10_000);
      const key1 = cache.getKey('hello', 'xiaoyue');
      const key2 = cache.getKey('world', 'xiaoyue');
      expect(key1).not.toBe(key2);
    });

    it('different persona produces different keys for same text', () => {
      const cache = new ResponseCache(10_000);
      const key1 = cache.getKey('hello', 'xiaoyue');
      const key2 = cache.getKey('hello', 'xiaohe');
      expect(key1).not.toBe(key2);
    });
  });
});
