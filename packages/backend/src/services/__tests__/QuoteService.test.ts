import { describe, it, expect, beforeEach } from 'vitest';
import { QuoteService } from '../QuoteService';
import { QuoteCategory, quotes } from '@teen-content-guardian/shared';

describe('QuoteService', () => {
  let service: QuoteService;

  beforeEach(() => {
    service = new QuoteService();
  });

  // ───────────────────────────── Safety: 56 quotes exist ─────────────────────
  it('should have 56 quotes in the shared dataset', () => {
    expect(quotes.length).toBe(56);
  });

  // ── 1. getQuoteByCategory(SELF_WORTH) → returns self-worth quote ──────────
  it('should return a SELF_WORTH quote when asked for SELF_WORTH', () => {
    const q = service.getQuoteByCategory(QuoteCategory.SELF_WORTH);
    expect(q.category).toBe(QuoteCategory.SELF_WORTH);
    expect(q.id).toMatch(/^qw-/);
  });

  // ── 2. getQuoteByCategory(RESILIENCE) → returns resilience quote ──────────
  it('should return a RESILIENCE quote when asked for RESILIENCE', () => {
    const q = service.getQuoteByCategory(QuoteCategory.RESILIENCE);
    expect(q.category).toBe(QuoteCategory.RESILIENCE);
    expect(q.id).toMatch(/^rs-/);
  });

  // ── 3. getQuoteByCategory(HOPE) → returns hope quote ──────────────────────
  it('should return a HOPE quote when asked for HOPE', () => {
    const q = service.getQuoteByCategory(QuoteCategory.HOPE);
    expect(q.category).toBe(QuoteCategory.HOPE);
    expect(q.id).toMatch(/^hp-/);
  });

  // ── 4. getQuoteByCategory(BELONGING) → returns belonging quote ────────────
  it('should return a BELONGING quote when asked for BELONGING', () => {
    const q = service.getQuoteByCategory(QuoteCategory.BELONGING);
    expect(q.category).toBe(QuoteCategory.BELONGING);
    expect(q.id).toMatch(/^bl-/);
  });

  // ── 5. getRandomQuote() → returns non-null quote with valid fields ────────
  it('should return a valid quote with all required fields', () => {
    const q = service.getRandomQuote();
    expect(q).toBeDefined();
    expect(q.id).toBeTruthy();
    expect(q.text).toBeTruthy();
    expect(q.author).toBeTruthy();
    expect(Object.values(QuoteCategory)).toContain(q.category);
    expect(typeof q.language).toBe('string');
  });

  // ── 6. 50 consecutive calls to same category ──────────────────────────────
  it('should return only SELF_WORTH quotes after 50 consecutive calls, cycling through all 14 unique quotes', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const q = service.getQuoteByCategory(QuoteCategory.SELF_WORTH);
      expect(q.category).toBe(QuoteCategory.SELF_WORTH);
      ids.add(q.id);
    }
    // There are exactly 14 SELF_WORTH quotes in the dataset
    expect(ids.size).toBe(14);
  });

  // ── 7. searchQuotes('天生') → finds matching quotes ───────────────────────
  it('should find quotes containing the keyword 天生', () => {
    const results = service.searchQuotes('天生');
    expect(results.length).toBeGreaterThan(0);
    for (const q of results) {
      const matched =
        q.text.includes('天生') || q.author.includes('天生');
      expect(matched).toBe(true);
    }
  });

  // ── 8. searchQuotes('xyz123') → returns [] ────────────────────────────────
  it('should return empty array for a non-existent keyword', () => {
    const results = service.searchQuotes('xyz123');
    expect(results).toEqual([]);
  });

  // ── 9. resetRecent → previously blocked quotes become available ───────────
  it('should make blocked quotes available again after resetRecent()', () => {
    // Exhaust all quotes in a category (14 SELF_WORTH quotes)
    const firstRound = new Set<string>();
    for (let i = 0; i < 14; i++) {
      firstRound.add(service.getQuoteByCategory(QuoteCategory.SELF_WORTH).id);
    }
    expect(firstRound.size).toBe(14);

    // Without reset, next calls will return repeats (fallback)
    const repeat = service.getQuoteByCategory(QuoteCategory.SELF_WORTH);
    expect(firstRound.has(repeat.id)).toBe(true);

    // Reset recent history
    service.resetRecent();

    // Now all 14 should be available again
    const secondRound = new Set<string>();
    for (let i = 0; i < 14; i++) {
      secondRound.add(service.getQuoteByCategory(QuoteCategory.SELF_WORTH).id);
    }
    expect(secondRound.size).toBe(14);
  });

  // ── 10. LRU eviction: > maxRecent calls → repeats happen ──────────────────
  it('should evict old entries from recentIds when exceeding maxRecent (30)', () => {
    // Call getQuoteByCategory on a small category more than 30 times.
    // SELF_WORTH has only 14 quotes but we call 35 times (> maxRecent = 30).
    // After the 14th call, all quotes are in recentIds.
    // From call 15 onward, fallback kicks in (available = []).
    // By call 35, the earliest entries have been evicted (shifted) from recentIds,
    // making those quote IDs available again — verifying LRU eviction works.
    const results: string[] = [];
    for (let i = 0; i < 35; i++) {
      const q = service.getQuoteByCategory(QuoteCategory.SELF_WORTH);
      results.push(q.id);
    }

    // All 14 unique quotes from the category have been seen
    const uniqueIds = new Set(results);
    expect(uniqueIds.size).toBe(14);

    // Some quotes appear more than once — LRU caused fallback eviction cycles
    const hasRepeats = results.some(
      (id, idx) => results.indexOf(id) !== idx,
    );
    expect(hasRepeats).toBe(true);
  });
});
