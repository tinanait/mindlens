import { ContentItem } from '@teen-content-guardian/shared';

interface ContentBufferOptions {
  maxSize?: number;
  dedupWindowMs?: number;
  batchIntervalMs?: number;
  batchThreshold?: number;
}

type FlushCallback = (items: ContentItem[]) => void;

export class ContentBuffer {
  private buffer: ContentItem[] = [];
  private hashTimestamps: Map<string, number> = new Map();
  private readonly maxSize: number;
  private readonly dedupWindowMs: number;
  private readonly batchIntervalMs: number;
  private readonly batchThreshold: number;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private onFlush: FlushCallback | null = null;

  constructor(options: ContentBufferOptions = {}) {
    this.maxSize = options.maxSize ?? 50;
    this.dedupWindowMs = options.dedupWindowMs ?? 5000;
    this.batchIntervalMs = options.batchIntervalMs ?? 500;
    this.batchThreshold = options.batchThreshold ?? 3;
  }

  add(item: ContentItem): boolean {
    const hash = this.hashText(item.text);

    const lastSeen = this.hashTimestamps.get(hash);
    if (lastSeen !== undefined && Date.now() - lastSeen < this.dedupWindowMs) {
      return false;
    }

    this.hashTimestamps.set(hash, Date.now());
    this.buffer.push(item);

    if (this.buffer.length >= this.maxSize) {
      const overflow = this.buffer.splice(0, this.buffer.length - this.maxSize);
      overflow.forEach((i) => this.hashTimestamps.delete(this.hashText(i.text)));
    }

    if (this.buffer.length >= this.batchThreshold && this.onFlush) {
      this.emitBatch();
    }

    return true;
  }

  flush(): ContentItem[] {
    const items = [...this.buffer];
    this.buffer = [];
    this.hashTimestamps.clear();
    return items;
  }

  start(callback: FlushCallback): void {
    this.stop();
    this.onFlush = callback;
    this.intervalId = setInterval(() => {
      if (this.buffer.length > 0) {
        this.emitBatch();
      }
    }, this.batchIntervalMs);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.onFlush = null;
  }

  get size(): number {
    return this.buffer.length;
  }

  private emitBatch(): void {
    if (this.buffer.length === 0 || !this.onFlush) return;
    const items = this.flush();
    this.onFlush(items);
  }

  private hashText(text: string): string {
    let hash = 5381;
    for (let i = 0; i < text.length; i++) {
      hash = (hash * 33) ^ text.charCodeAt(i);
    }
    return (hash >>> 0).toString(16);
  }
}
