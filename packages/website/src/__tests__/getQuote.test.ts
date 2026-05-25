import { describe, it, expect } from 'vitest'
import { getQuote } from '../components/intercept/getQuote'
import { QuoteCategory } from '@teen-content-guardian/shared'

describe('getQuote', () => {
  it('returns a non-null quote for SELF_WORTH', () => {
    const quote = getQuote(QuoteCategory.SELF_WORTH)
    expect(quote).toBeTruthy()
    expect(quote.text).toBeTruthy()
  })

  it('returns a non-null quote for RESILIENCE', () => {
    const quote = getQuote(QuoteCategory.RESILIENCE)
    expect(quote).toBeTruthy()
    expect(quote.text).toBeTruthy()
  })

  it('returns a non-null quote for HOPE', () => {
    const quote = getQuote(QuoteCategory.HOPE)
    expect(quote).toBeTruthy()
    expect(quote.text).toBeTruthy()
  })

  it('returns a non-null quote for BELONGING', () => {
    const quote = getQuote(QuoteCategory.BELONGING)
    expect(quote).toBeTruthy()
    expect(quote.text).toBeTruthy()
  })

  it('returned quote has correct category for SELF_WORTH', () => {
    const quote = getQuote(QuoteCategory.SELF_WORTH)
    expect(quote.category).toBe(QuoteCategory.SELF_WORTH)
  })

  it('returned quote has correct category for HOPE', () => {
    const quote = getQuote(QuoteCategory.HOPE)
    expect(quote.category).toBe(QuoteCategory.HOPE)
  })
})
