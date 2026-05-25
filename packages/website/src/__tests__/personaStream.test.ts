import { describe, it, expect } from 'vitest'
import { extractJson, clampDangerScore, parseEmotionalState } from '../lib/server/personaStream'
import { EmotionalState } from '@teen-content-guardian/shared'

describe('extractJson', () => {
  it('extracts JSON from markdown code block', () => {
    const input = '```json\n{"key": "value"}\n```'
    expect(extractJson(input)).toBe('{"key": "value"}')
  })

  it('extracts JSON from code block without language tag', () => {
    const input = '```\n{"key": "value"}\n```'
    expect(extractJson(input)).toBe('{"key": "value"}')
  })

  it('extracts raw JSON from text with surrounding content', () => {
    const input = 'Here is the result: {"key": "value"} done'
    expect(extractJson(input)).toBe('{"key": "value"}')
  })

  it('returns plain text as-is when no JSON braces found', () => {
    const input = 'plain text'
    expect(extractJson(input)).toBe('plain text')
  })

  it('handles nested JSON objects', () => {
    const input = '{"outer": {"inner": 1}}'
    expect(extractJson(input)).toBe('{"outer": {"inner": 1}}')
  })
})

describe('clampDangerScore', () => {
  it('clamps values above 10 to 10', () => {
    expect(clampDangerScore(15)).toBe(10)
  })

  it('clamps values below 0 to 0', () => {
    expect(clampDangerScore(-5)).toBe(0)
  })

  it('returns 5 for NaN', () => {
    expect(clampDangerScore(NaN)).toBe(5)
  })

  it('returns 5 for non-number input', () => {
    expect(clampDangerScore('high')).toBe(5)
    expect(clampDangerScore(null)).toBe(5)
    expect(clampDangerScore(undefined)).toBe(5)
  })

  it('rounds decimal values', () => {
    expect(clampDangerScore(7.6)).toBe(8)
    expect(clampDangerScore(7.4)).toBe(7)
  })

  it('returns valid score unchanged', () => {
    expect(clampDangerScore(5)).toBe(5)
    expect(clampDangerScore(0)).toBe(0)
    expect(clampDangerScore(10)).toBe(10)
  })
})

describe('parseEmotionalState', () => {
  it('returns valid EmotionalState for known value', () => {
    expect(parseEmotionalState('anxious')).toBe(EmotionalState.ANXIOUS)
    expect(parseEmotionalState('sad')).toBe(EmotionalState.SAD)
    expect(parseEmotionalState('neutral')).toBe(EmotionalState.NEUTRAL)
  })

  it('returns NEUTRAL for unknown string', () => {
    expect(parseEmotionalState('happy')).toBe(EmotionalState.NEUTRAL)
    expect(parseEmotionalState('unknown')).toBe(EmotionalState.NEUTRAL)
  })

  it('returns NEUTRAL for non-string input', () => {
    expect(parseEmotionalState(null)).toBe(EmotionalState.NEUTRAL)
    expect(parseEmotionalState(42)).toBe(EmotionalState.NEUTRAL)
    expect(parseEmotionalState(undefined)).toBe(EmotionalState.NEUTRAL)
  })

  it('is case-insensitive', () => {
    expect(parseEmotionalState('ANXIOUS')).toBe(EmotionalState.ANXIOUS)
    expect(parseEmotionalState('Sad')).toBe(EmotionalState.SAD)
  })
})
