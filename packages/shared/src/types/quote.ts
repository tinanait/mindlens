export enum QuoteCategory {
  SELF_WORTH = 'self-worth',
  RESILIENCE = 'resilience',
  HOPE = 'hope',
  BELONGING = 'belonging',
}

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
  category: QuoteCategory;
  language: string; // 'zh' or 'en'
}

export interface QuoteService {
  getQuoteByCategory(category: QuoteCategory): QuoteItem;
  getRandomQuote(): QuoteItem;
  searchQuotes(keyword: string): QuoteItem[];
}
