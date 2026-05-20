import { ContentItem, LocalScreenerVerdict } from '@teen-content-guardian/shared';
import {
  SELF_HARM,
  EATING_DISORDER,
  BULLYING,
  DEPRESSION,
  WHITELIST,
  CATEGORY_WEIGHTS,
} from './lexicon';
import { TrieTree } from './TrieTree';

interface CategoryMatchResult {
  category: string;
  matches: string[];
  weight: number;
}

const CATEGORY_DEFINITIONS = [
  { keywords: SELF_HARM, weight: CATEGORY_WEIGHTS.SELF_HARM, name: 'SELF_HARM' },
  { keywords: EATING_DISORDER, weight: CATEGORY_WEIGHTS.EATING_DISORDER, name: 'EATING_DISORDER' },
  { keywords: BULLYING, weight: CATEGORY_WEIGHTS.BULLYING, name: 'BULLYING' },
  { keywords: DEPRESSION, weight: CATEGORY_WEIGHTS.DEPRESSION, name: 'DEPRESSION' },
] as const;

export class LocalPreScreener {
  private sensitivity: number;
  private riskTrie: TrieTree;
  private whitelistTrie: TrieTree;

  constructor(sensitivity: number = 0.5) {
    this.sensitivity = Math.max(0, Math.min(1, sensitivity));
    this.riskTrie = this.buildRiskTrie();
    this.whitelistTrie = this.buildWhitelistTrie();
  }

  private buildRiskTrie(): TrieTree {
    const trie = new TrieTree();
    for (const cat of CATEGORY_DEFINITIONS) {
      for (const kw of cat.keywords) {
        trie.insert(kw, cat.weight, cat.name);
      }
    }
    return trie;
  }

  private buildWhitelistTrie(): TrieTree {
    const trie = new TrieTree();
    for (const kw of WHITELIST) {
      trie.insert(kw, 0, 'WHITELIST');
    }
    return trie;
  }

  setSensitivity(value: number): void {
    this.sensitivity = Math.max(0, Math.min(1, value));
  }

  screen(item: ContentItem): LocalScreenerVerdict {
    const score = this.calculateScore(item.text);
    const threshold = this.getThreshold();
    return score >= threshold
      ? LocalScreenerVerdict.REVIEW
      : LocalScreenerVerdict.PASS;
  }

  analyzeText(text: string): CategoryMatchResult[] {
    if (!text) {
      return CATEGORY_DEFINITIONS.map((c) => ({
        category: c.name,
        matches: [],
        weight: c.weight,
      }));
    }

    const allMatches = this.riskTrie.searchAll(text);
    const grouped = new Map<string, string[]>();

    for (const match of allMatches) {
      const cat = match.category || 'UNKNOWN';
      if (!grouped.has(cat)) {
        grouped.set(cat, []);
      }
      grouped.get(cat)!.push(match.keyword);
    }

    return CATEGORY_DEFINITIONS.map(({ weight, name }) => ({
      category: name,
      matches: grouped.get(name) || [],
      weight,
    }));
  }

  private calculateScore(text: string): number {
    if (!text || text.trim().length === 0) {
      return 0;
    }

    const categoryMatches = this.analyzeText(text);

    let weightedScore = 0;
    let totalMatchCount = 0;
    for (const match of categoryMatches) {
      weightedScore += match.matches.length * match.weight;
      totalMatchCount += match.matches.length;
    }

    const whitelistMatches = this.whitelistTrie.searchAll(text);
    if (whitelistMatches.length > 0) {
      weightedScore *= 0.5;
    }

    const isShortText = text.length < 20 && totalMatchCount > 0;
    if (isShortText) {
      const lengthRatio = text.length / 20;
      const reductionFactor = 0.7 + 0.3 * lengthRatio;
      weightedScore *= reductionFactor;
    }

    return weightedScore;
  }

  private getThreshold(): number {
    return 0.3 + (1 - this.sensitivity) * 0.4;
  }
}
