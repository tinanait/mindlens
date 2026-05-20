import { ContentBuffer } from '../ContentBuffer';
import { ContentSource, ContentItem } from '@teen-content-guardian/shared';

function makeItem(text: string, overrides: Partial<ContentItem> = {}): ContentItem {
  return {
    id: `id-${text}`,
    text,
    imageUrls: [],
    source: ContentSource.UNKNOWN,
    sourceApp: 'com.test.app',
    capturedAt: Date.now(),
    ...overrides,
  };
}

describe('ContentBuffer', () => {
  let buffer: ContentBuffer;

  beforeEach(() => {
    buffer = new ContentBuffer({ maxSize: 50, dedupWindowMs: 5000, batchIntervalMs: 500, batchThreshold: 3 });
  });

  afterEach(() => {
    buffer.stop();
  });

  describe('add', () => {
    it('returns true for unique text', () => {
      const result = buffer.add(makeItem('hello world'));
      expect(result).toBe(true);
    });

    it('returns false for duplicate text within dedup window', () => {
      buffer.add(makeItem('hello world'));
      const result = buffer.add(makeItem('hello world'));
      expect(result).toBe(false);
    });

    it('returns true for same text after dedup window expires', () => {
      jest.useFakeTimers();
      buffer.add(makeItem('hello world'));
      jest.advanceTimersByTime(6000);
      const result = buffer.add(makeItem('hello world'));
      expect(result).toBe(true);
      jest.useRealTimers();
    });

    it('returns true for different text', () => {
      buffer.add(makeItem('hello world'));
      const result = buffer.add(makeItem('goodbye world'));
      expect(result).toBe(true);
    });

    it('tracks buffer size', () => {
      buffer.add(makeItem('a'));
      buffer.add(makeItem('b'));
      expect(buffer.size).toBe(2);
      buffer.add(makeItem('b'));
      expect(buffer.size).toBe(2);
    });
  });

  describe('flush', () => {
    it('returns all items and clears buffer', () => {
      buffer.add(makeItem('a'));
      buffer.add(makeItem('b'));
      buffer.add(makeItem('c'));

      const flushed = buffer.flush();
      expect(flushed).toHaveLength(3);
      expect(buffer.size).toBe(0);
    });

    it('returns empty array when buffer is empty', () => {
      const flushed = buffer.flush();
      expect(flushed).toHaveLength(0);
    });

    it('resets dedup state after flush', () => {
      buffer.add(makeItem('hello'));
      buffer.flush();
      const result = buffer.add(makeItem('hello'));
      expect(result).toBe(true);
    });
  });

  describe('max buffer size', () => {
    it('does not exceed maxSize', () => {
      const smallBuffer = new ContentBuffer({ maxSize: 5 });
      for (let i = 0; i < 10; i++) {
        smallBuffer.add(makeItem(`item-${i}`));
      }
      expect(smallBuffer.size).toBeLessThanOrEqual(5);
      smallBuffer.stop();
    });

    it('evicts oldest items when maxSize exceeded', () => {
      const smallBuffer = new ContentBuffer({ maxSize: 3 });
      smallBuffer.add(makeItem('a'));
      smallBuffer.add(makeItem('b'));
      smallBuffer.add(makeItem('c'));
      smallBuffer.add(makeItem('d'));

      const flushed = smallBuffer.flush();
      expect(flushed).toHaveLength(3);
      expect(flushed[0].text).toBe('b');
      expect(flushed[1].text).toBe('c');
      expect(flushed[2].text).toBe('d');
      smallBuffer.stop();
    });
  });

  describe('batch emit', () => {
    it('calls onFlush when batch threshold is reached', () => {
      const callback = jest.fn();
      buffer.start(callback);

      buffer.add(makeItem('a'));
      buffer.add(makeItem('b'));
      expect(callback).not.toHaveBeenCalled();

      buffer.add(makeItem('c'));
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('calls onFlush on interval even below threshold', () => {
      jest.useFakeTimers();
      const callback = jest.fn();
      buffer.start(callback);

      buffer.add(makeItem('x'));
      expect(callback).not.toHaveBeenCalled();

      jest.advanceTimersByTime(600);
      expect(callback).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });

    it('does not call onFlush when buffer is empty on interval', () => {
      jest.useFakeTimers();
      const callback = jest.fn();
      buffer.start(callback);

      jest.advanceTimersByTime(600);
      expect(callback).not.toHaveBeenCalled();
      jest.useRealTimers();
    });

    it('flushes buffer content to callback', () => {
      const callback = jest.fn();
      buffer.start(callback);

      buffer.add(makeItem('a'));
      buffer.add(makeItem('b'));
      buffer.add(makeItem('c'));

      expect(callback).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ text: 'a' }),
          expect.objectContaining({ text: 'b' }),
          expect.objectContaining({ text: 'c' }),
        ])
      );
    });
  });

  describe('stop', () => {
    it('stops the interval timer', () => {
      jest.useFakeTimers();
      const callback = jest.fn();
      buffer.start(callback);
      buffer.add(makeItem('z'));
      buffer.stop();

      jest.advanceTimersByTime(1000);
      expect(callback).toHaveBeenCalledTimes(0);
      jest.useRealTimers();
    });
  });
});
