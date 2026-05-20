import { TrieTree, TrieNode } from '../TrieTree';

describe('TrieTree', () => {
  describe('basic matching', () => {
    it('insert + search finds keyword', () => {
      const trie = new TrieTree();
      trie.insert('自杀', 1.0);
      const results = trie.searchAll('我想自杀');
      expect(results).toHaveLength(1);
      expect(results[0]).toEqual({ keyword: '自杀', weight: 1.0, category: '' });
    });

    it('search does not find non-inserted text', () => {
      const trie = new TrieTree();
      trie.insert('自杀', 1.0);
      const results = trie.searchAll('今天天气真好');
      expect(results).toHaveLength(0);
    });

    it('finds multiple keyword matches', () => {
      const trie = new TrieTree();
      trie.insert('不想活了', 1.0);
      trie.insert('自杀', 1.0);
      const results = trie.searchAll('我不想活了，我想自杀');
      expect(results).toHaveLength(2);
      const keywords = results.map((r) => r.keyword);
      expect(keywords).toContain('不想活了');
      expect(keywords).toContain('自杀');
    });

    it('substring match: "我不想活了" matches "不想活了"', () => {
      const trie = new TrieTree();
      trie.insert('不想活了', 1.0);
      const results = trie.searchAll('我不想活了');
      expect(results).toHaveLength(1);
      expect(results[0].keyword).toBe('不想活了');
    });

    it('empty text returns no matches', () => {
      const trie = new TrieTree();
      trie.insert('自杀', 1.0);
      const results = trie.searchAll('');
      expect(results).toHaveLength(0);
    });

    it('whitespace-only text returns no matches', () => {
      const trie = new TrieTree();
      trie.insert('自杀', 1.0);
      const results = trie.searchAll('   ');
      expect(results).toHaveLength(0);
    });

    it('case insensitive matching', () => {
      const trie = new TrieTree();
      trie.insert('proana', 0.8);
      const results = trie.searchAll('ProAna content');
      expect(results).toHaveLength(1);
      expect(results[0].keyword).toBe('proana');
    });
  });

  describe('multiple keywords same category', () => {
    it('returns all matches with correct weights', () => {
      const trie = new TrieTree();
      trie.insert('自杀', 1.0);
      trie.insert('自残', 1.0);
      trie.insert('割腕', 1.0);

      const results = trie.searchAll('自杀自残割腕');
      expect(results).toHaveLength(3);
      for (const r of results) {
        expect(r.weight).toBe(1.0);
      }
    });
  });

  describe('overlapping keywords', () => {
    it('handles overlapping matches correctly', () => {
      const trie = new TrieTree();
      trie.insert('减肥', 0.8);
      trie.insert('减肥药', 0.8);

      const results = trie.searchAll('减肥药');
      expect(results).toHaveLength(2);
      const keywords = results.map((r) => r.keyword);
      expect(keywords).toContain('减肥');
      expect(keywords).toContain('减肥药');
    });
  });

  describe('TrieNode', () => {
    it('initializes with default values', () => {
      const node = new TrieNode();
      expect(node.children).toBeInstanceOf(Map);
      expect(node.children.size).toBe(0);
      expect(node.isEnd).toBe(false);
      expect(node.weight).toBe(0);
      expect(node.keyword).toBe('');
    });
  });

  describe('performance', () => {
    it('1000-char text searches in < 5ms', () => {
      const trie = new TrieTree();
      // Insert realistic keyword set from lexicon
      const keywords = [
        '自杀', '自残', '去死', '活着没意思', '不想活了', '割腕', '跳楼',
        '安眠药', '结束生命', '不如死了', '解脱', '一了百了',
        '催吐', '节食', '暴食', '厌食', '瘦到', '减肥药', '绝食', '皮包骨',
        '体重不过百', 'BM女孩', 'proana', 'thinspo', '减肥',
        '去死吧', '丑八怪', '没人喜欢你', '滚出', '恶心', '废物', '垃圾', '你不配',
        '没意义', '毫无价值', '一无是处', '没人需要我', '我是累赘', '绝望',
        '放弃', '无药可救', '无价值', '毫无意义', '不够好',
      ];
      for (const kw of keywords) {
        trie.insert(kw, 0.6, 'TEST');
      }

      // Generate 1000-char text
      const longText = '今天天气真好，我和朋友们一起出去玩了一整天。'.repeat(20); // ~520 chars
      // Pad to roughly 1000 chars
      const paddedText = longText + '的'.repeat(480);

      const start = performance.now();
      trie.searchAll(paddedText);
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(5);
    });
  });
});
