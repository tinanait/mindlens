import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { getLLMConfig, isLLMConfigured } from '../lib/server/config'

describe('getLLMConfig', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('throws when LLM_API_KEY is not set', () => {
    delete process.env.LLM_API_KEY
    expect(() => getLLMConfig()).toThrow('LLM_API_KEY environment variable is not set')
  })

  it('returns expected shape when env vars are set', () => {
    process.env.LLM_API_KEY = 'test-key'
    process.env.LLM_API_URL = 'https://example.com/api'
    process.env.LLM_API_MODEL = 'test-model'
    const config = getLLMConfig()
    expect(config).toEqual({
      apiKey: 'test-key',
      apiUrl: 'https://example.com/api',
      model: 'test-model',
    })
  })

  it('uses default apiUrl when LLM_API_URL is not set', () => {
    process.env.LLM_API_KEY = 'test-key'
    delete process.env.LLM_API_URL
    delete process.env.LLM_API_MODEL
    const config = getLLMConfig()
    expect(config.apiUrl).toBe('https://openrouter.ai/api/v1')
  })

  it('uses default model when LLM_API_MODEL is not set', () => {
    process.env.LLM_API_KEY = 'test-key'
    delete process.env.LLM_API_MODEL
    const config = getLLMConfig()
    expect(config.model).toBe('deepseek/deepseek-v4-flash')
  })
})

describe('isLLMConfigured', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('returns false when LLM_API_KEY is not set', () => {
    delete process.env.LLM_API_KEY
    expect(isLLMConfigured()).toBe(false)
  })

  it('returns true when LLM_API_KEY is set', () => {
    process.env.LLM_API_KEY = 'some-key'
    expect(isLLMConfigured()).toBe(true)
  })
})
