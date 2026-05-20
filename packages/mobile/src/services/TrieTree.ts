/**
 * Trie-based keyword matching for content pre-screening.
 * Replaces O(n*m) linear search with O(n) where n = text length.
 */

export class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEnd: boolean = false;
  weight: number = 0;
  keyword: string = '';
  category: string = '';
}

export interface TrieMatchResult {
  keyword: string;
  weight: number;
  category: string;
}

export class TrieTree {
  private root = new TrieNode();

  insert(keyword: string, weight: number, category: string = ''): void {
    let node = this.root;
    for (const char of keyword.toLowerCase()) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char)!;
    }
    node.isEnd = true;
    node.weight = weight;
    node.keyword = keyword;
    node.category = category;
  }

  /**
   * Search text and return all matched keywords with weights.
   * Runs in O(n) where n = text.length (amortized, assuming bounded keyword length).
   */
  searchAll(text: string): TrieMatchResult[] {
    const results: TrieMatchResult[] = [];
    const lower = text.toLowerCase();

    for (let i = 0; i < lower.length; i++) {
      let node = this.root;
      for (let j = i; j < lower.length; j++) {
        const char = lower[j];
        if (!node.children.has(char)) break;
        node = node.children.get(char)!;
        if (node.isEnd) {
          results.push({ keyword: node.keyword, weight: node.weight, category: node.category });
        }
      }
    }
    return results;
  }
}
