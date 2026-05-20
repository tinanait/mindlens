import { quotes, QuoteCategory, QuoteItem } from '@teen-content-guardian/shared';

export class QuoteService {
  private recentIds: string[] = [];
  private maxRecent = 30;

  /**
   * Get a random quote by category, preferring quotes not recently shown.
   */
  getQuoteByCategory(category: QuoteCategory): QuoteItem {
    const pool = quotes.filter((q) => q.category === category);
    const available = pool.filter((q) => !this.recentIds.includes(q.id));

    const pick = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : pool[Math.floor(Math.random() * pool.length)];

    this.addToRecent(pick.id);
    return pick;
  }

  /**
   * Get a random quote from all quotes, preferring quotes not recently shown.
   */
  getRandomQuote(): QuoteItem {
    const available = quotes.filter((q) => !this.recentIds.includes(q.id));

    const pick = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : quotes[Math.floor(Math.random() * quotes.length)];

    this.addToRecent(pick.id);
    return pick;
  }

  /**
   * Search quotes by keyword (case-insensitive, matches text and author).
   */
  searchQuotes(keyword: string): QuoteItem[] {
    const lower = keyword.toLowerCase();
    return quotes.filter(
      (q) =>
        q.text.toLowerCase().includes(lower) ||
        q.author.toLowerCase().includes(lower),
    );
  }

  /**
   * Reset the recent history, making all quotes available again.
   */
  resetRecent(): void {
    this.recentIds = [];
  }

  private addToRecent(id: string): void {
    this.recentIds.push(id);
    if (this.recentIds.length > this.maxRecent) {
      this.recentIds.shift();
    }
  }
}
