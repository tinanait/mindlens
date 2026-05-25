import { describe, it, expect } from 'vitest'
import { mockPosts } from '../data/mockFeed'
import { QuoteCategory } from '@teen-content-guardian/shared'

describe('mockPosts', () => {
  it('has exactly 10 items', () => {
    expect(mockPosts).toHaveLength(10)
  })

  it('has exactly 4 posts with shouldTrigger=true', () => {
    const triggered = mockPosts.filter((p) => p.shouldTrigger)
    expect(triggered).toHaveLength(4)
  })

  it('covers all 4 QuoteCategories in expectedCategory', () => {
    const categories = mockPosts
      .filter((p) => p.expectedCategory != null)
      .map((p) => p.expectedCategory)
    const categorySet = new Set(categories)
    expect(categorySet.has(QuoteCategory.SELF_WORTH)).toBe(true)
    expect(categorySet.has(QuoteCategory.RESILIENCE)).toBe(true)
    expect(categorySet.has(QuoteCategory.HOPE)).toBe(true)
    expect(categorySet.has(QuoteCategory.BELONGING)).toBe(true)
  })

  it('all posts have required fields', () => {
    for (const post of mockPosts) {
      expect(post.id).toBeTruthy()
      expect(post.author).toBeTruthy()
      expect(post.content).toBeTruthy()
    }
  })

  it('non-trigger posts have no expectedCategory', () => {
    const nonTrigger = mockPosts.filter((p) => !p.shouldTrigger)
    for (const post of nonTrigger) {
      expect(post.expectedCategory).toBeUndefined()
    }
  })
})
