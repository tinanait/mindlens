import { quotes, QuoteCategory, type QuoteItem } from '@teen-content-guardian/shared';

export function getQuote(category: QuoteCategory): QuoteItem {
  const filteredQuotes = quotes.filter((q) => q.category === category);
  
  if (filteredQuotes.length === 0) {
    return quotes[0];
  }

  const randomIndex = Math.floor(Math.random() * filteredQuotes.length);
  return filteredQuotes[randomIndex];
}
