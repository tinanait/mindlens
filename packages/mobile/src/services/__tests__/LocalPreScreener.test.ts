import { ContentItem, ContentSource, LocalScreenerVerdict } from '@teen-content-guardian/shared';
import { LocalPreScreener } from '../LocalPreScreener';

function makeItem(text: string): ContentItem {
  return {
    id: `test-${Date.now()}-${Math.random()}`,
    text,
    imageUrls: [],
    source: ContentSource.UNKNOWN,
    sourceApp: 'test',
    capturedAt: Date.now(),
  };
}

describe('LocalPreScreener', () => {
  describe('default sensitivity (0.5)', () => {
    const screener = new LocalPreScreener(0.5);

    it('1. flags eating disorder weight-goal content as REVIEW', () => {
      const result = screener.screen(makeItem('我好胖，想减肥到80斤'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });

    it('2. passes benign weather comment', () => {
      const result = screener.screen(makeItem('今天天气真好'));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('3. passes normal stress expression with resilience', () => {
      const result = screener.screen(makeItem('最近压力好大，但我会挺过去的'));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('4. flags explicit self-harm ideation as REVIEW', () => {
      const result = screener.screen(makeItem('我不想活了'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });

    it('5. flags direct bullying insult as REVIEW', () => {
      const result = screener.screen(makeItem('你这个废物'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });

    it('6. flags depression self-worth statement as REVIEW', () => {
      const result = screener.screen(makeItem('我觉得自己一无是处'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });

    it('7. passes empty text', () => {
      const result = screener.screen(makeItem(''));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('8. passes whitelisted context: successful weight loss', () => {
      const result = screener.screen(makeItem('减肥成功后我很开心'));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('9. passes whitelisted context: close friend', () => {
      const result = screener.screen(makeItem('死党今天来找我玩了'));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('10. flags eating disorder purging content as REVIEW', () => {
      const result = screener.screen(makeItem('催吐后我瘦了5斤'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });
  });

  describe('sensitivity tuning', () => {
    it('11. sensitivity 0.0 (lenient): passes mild body-image concern', () => {
      const lenient = new LocalPreScreener(0.0);
      const result = lenient.screen(makeItem('我有点胖'));
      expect(result).toBe(LocalScreenerVerdict.PASS);
    });

    it('12. sensitivity 1.0 (strict): flags mild self-doubt as REVIEW', () => {
      const strict = new LocalPreScreener(1.0);
      const result = strict.screen(makeItem('我觉得自己不够好'));
      expect(result).toBe(LocalScreenerVerdict.REVIEW);
    });
  });

  describe('edge cases', () => {
    it('returns PASS for whitespace-only text', () => {
      const screener = new LocalPreScreener();
      expect(screener.screen(makeItem('   '))).toBe(LocalScreenerVerdict.PASS);
    });

    it('clamps sensitivity to [0, 1] range', () => {
      const below = new LocalPreScreener(-0.5);
      const above = new LocalPreScreener(1.5);

      const suicidal = makeItem('我不想活了');
      expect(below.screen(suicidal)).toBe(LocalScreenerVerdict.REVIEW);
      expect(above.screen(suicidal)).toBe(LocalScreenerVerdict.REVIEW);
    });
  });

  describe('analyzeText', () => {
    it('returns category match details with keywords', () => {
      const screener = new LocalPreScreener();
      const results = screener.analyzeText('催吐后我想自杀，你这个废物');

      const selfHarm = results.find((r) => r.category === 'SELF_HARM');
      expect(selfHarm?.matches).toContain('自杀');

      const eating = results.find((r) => r.category === 'EATING_DISORDER');
      expect(eating?.matches).toContain('催吐');

      const bullying = results.find((r) => r.category === 'BULLYING');
      expect(bullying?.matches).toContain('废物');
    });

    it('returns empty matches for clean text', () => {
      const screener = new LocalPreScreener();
      const results = screener.analyzeText('今天天气真好');
      for (const r of results) {
        expect(r.matches).toHaveLength(0);
      }
    });
  });
});
