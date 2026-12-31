import { describe, it, expect } from 'vitest'
import {
  normalizePassage,
  computeLiveTypingStats,
  evaluateTypingAttempt,
} from './typingEvaluator'

describe('typingEvaluator', () => {
  describe('normalizePassage', () => {
    it('collapses extra whitespace, tabs, and newlines into single spaces', () => {
      expect(normalizePassage('  Hello   world\n\tfrom   GLD  ')).toBe('Hello world from GLD')
    })
  })

  describe('evaluateTypingAttempt', () => {
    it('returns zeroed stats when nothing is typed', () => {
      const result = evaluateTypingAttempt({
        referenceText: 'Public administration relies on accurate records.',
        typedText: '',
        elapsedSeconds: 60,
        backspaceCount: 0,
      })

      expect(result.grossWpm).toBe(0)
      expect(result.netWpm).toBe(0)
      expect(result.accuracyPercentage).toBe(0)
      expect(result.passed).toBe(false)
      expect(result.tokens).toEqual([])
    })

    it('scores 100% accuracy and passes when passage is typed accurately above cutoff', () => {
      const passage = 'Public administration relies on clear record keeping and steady speed'
      const result = evaluateTypingAttempt({
        referenceText: passage,
        typedText: passage,
        elapsedSeconds: 15, // 67 chars / 5 = 13.4 words in 0.25m => ~53.6 WPM
        backspaceCount: 0,
        targetWpm: 35,
        maxErrorPercentage: 5,
      })

      expect(result.fullMistakes).toBe(0)
      expect(result.halfMistakes).toBe(0)
      expect(result.accuracyPercentage).toBe(100)
      expect(result.wordAccuracyPercentage).toBe(100)
      expect(result.errorPercentage).toBe(0)
      expect(result.netWpm).toBeGreaterThan(35)
      expect(result.passed).toBe(true)
    })

    it('classifies capitalization and adjacent transposition errors as half mistakes under SSC rules', () => {
      const result = evaluateTypingAttempt({
        referenceText: 'The court order came from Delhi',
        typedText: 'the court order came form Delhi',
        elapsedSeconds: 30,
        backspaceCount: 0,
        strictSscMistakes: true,
      })

      expect(result.halfMistakes).toBe(2) // "the" (capitalization) + "form" (transposition of "from")
      expect(result.fullMistakes).toBe(0)
      expect(result.matchedWords).toBe(4)
    })

    it('aligns omitted words without cascading errors to subsequent words', () => {
      const result = evaluateTypingAttempt({
        referenceText: 'one two three four five six',
        typedText: 'one two four five six',
        elapsedSeconds: 30,
        backspaceCount: 0,
      })

      expect(result.omittedWords).toBe(1)
      expect(result.matchedWords).toBe(5)
      expect(result.tokens.some((t) => t.status === 'omitted' && t.expected === 'three')).toBe(true)
    })

    it('detects extra inserted words without breaking alignment', () => {
      const result = evaluateTypingAttempt({
        referenceText: 'one two three four',
        typedText: 'one extra two three four',
        elapsedSeconds: 30,
        backspaceCount: 0,
      })

      expect(result.extraWords).toBe(1)
      expect(result.matchedWords).toBe(4)
      expect(result.tokens.some((t) => t.status === 'extra' && t.typed === 'extra')).toBe(true)
    })
  })

  describe('computeLiveTypingStats', () => {
    it('computes live WPM and accuracy for partial typing', () => {
      const stats = computeLiveTypingStats('Public administration relies on speed', 'Public admin', 12)
      expect(stats.typedKeystrokes).toBe(12)
      expect(stats.grossWpm).toBeGreaterThan(0)
      expect(stats.accuracyPercentage).toBe(100)
    })
  })
})
