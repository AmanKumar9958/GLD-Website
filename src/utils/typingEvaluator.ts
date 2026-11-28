import { DiffToken, TypingEvaluationResult } from '../types/typing'

/**
 * Normalizes passage text for consistent evaluation (collapses multiple whitespaces/newlines into single spaces)
 */
export function normalizePassage(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Standard Levenshtein edit distance between two strings (character-level)
 */
function charLevenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m

  const prev = new Array<number>(n + 1)
  const curr = new Array<number>(n + 1)

  for (let j = 0; j <= n; j++) prev[j] = j

  for (let i = 1; i <= m; i++) {
    curr[0] = i
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j]
  }
  return prev[n]
}

/**
 * Checks if two words differ only by adjacent character transposition (e.g., "teh" vs "the")
 */
function isSingleTransposition(a: string, b: string): boolean {
  if (a.length !== b.length || a.length < 2) return false
  const diffs: number[] = []
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diffs.push(i)
    if (diffs.length > 2) return false
  }
  if (diffs.length !== 2) return false
  const [i, j] = diffs
  return j === i + 1 && a[i] === b[j] && a[j] === b[i]
}

/**
 * Strips leading/trailing punctuation to inspect core word match
 */
function stripPunctuation(word: string): string {
  return word.replace(/^[.,!?;:'"()[\]{}—–-]+|[.,!?;:'"()[\]{}—–-]+$/g, '')
}

/**
 * Counts matching characters between an expected and typed word pair
 */
function countMatchedChars(expected: string, typed: string): number {
  const dist = charLevenshtein(expected, typed)
  return Math.max(0, Math.max(expected.length, typed.length) - dist)
}

/**
 * Classifies a pair of aligned words (expected vs typed) into exact / half mistake / full mistake
 */
function classifyAlignedPair(
  expected: string,
  typed: string,
  strictSscMistakes: boolean
): DiffToken {
  if (expected === typed) {
    return { status: 'exact', expected, typed }
  }

  if (!strictSscMistakes) {
    return {
      status: 'full',
      expected,
      typed,
      reason: 'Word mismatch',
    }
  }

  // 1. Capitalization error only (Half mistake)
  if (expected.toLowerCase() === typed.toLowerCase()) {
    return {
      status: 'half',
      expected,
      typed,
      reason: 'Capitalization mismatch (Half mistake)',
    }
  }

  // 2. Punctuation difference only (Half mistake)
  const expCore = stripPunctuation(expected)
  const typCore = stripPunctuation(typed)
  if (expCore && expCore === typCore) {
    return {
      status: 'half',
      expected,
      typed,
      reason: 'Punctuation mismatch (Half mistake)',
    }
  }

  // 3. Adjacent transposition (e.g., "form" vs "from", "teh" vs "the") -> Half mistake
  if (isSingleTransposition(expected.toLowerCase(), typed.toLowerCase())) {
    return {
      status: 'half',
      expected,
      typed,
      reason: 'Letter transposition (Half mistake)',
    }
  }

  // 4. Single character minor typo on words >= 4 chars -> Half mistake
  const dist = charLevenshtein(expected, typed)
  if (dist === 1 && Math.max(expected.length, typed.length) >= 4) {
    return {
      status: 'half',
      expected,
      typed,
      reason: 'Minor spelling error (1 char)',
    }
  }

  return {
    status: 'full',
    expected,
    typed,
    reason: 'Wrong / substituted word (Full mistake)',
  }
}

/**
 * Fast O(N) live calculation for smooth real-time HUD updates during typing
 */
export function computeLiveTypingStats(
  referenceText: string,
  typedText: string,
  elapsedSeconds: number
): {
  grossWpm: number
  netWpm: number
  accuracyPercentage: number
  typedKeystrokes: number
  correctKeystrokes: number
  incorrectWords: number
} {
  const normalizedRef = normalizePassage(referenceText)
  const refWords = normalizedRef ? normalizedRef.split(' ') : []
  const typedRaw = typedText.replace(/[\r\n\t]+/g, ' ')
  const typedWords = typedRaw.trim() ? typedRaw.trim().split(/\s+/) : []

  const typedKeystrokes = typedRaw.length
  let correctKeystrokes = 0
  let incorrectWords = 0

  const isTypingMidWord = typedRaw.length > 0 && !typedRaw.endsWith(' ')

  for (let i = 0; i < typedWords.length; i++) {
    const exp = refWords[i] || ''
    const typ = typedWords[i]
    const isLastActiveWord = isTypingMidWord && i === typedWords.length - 1

    if (isLastActiveWord) {
      // Compare prefix chars for the word currently being typed
      for (let c = 0; c < typ.length; c++) {
        if (c < exp.length && typ[c] === exp[c]) {
          correctKeystrokes++
        }
      }
    } else {
      if (exp === typ) {
        correctKeystrokes += typ.length + (i < typedWords.length - 1 || typedRaw.endsWith(' ') ? 1 : 0)
      } else {
        incorrectWords++
        for (let c = 0; c < Math.min(exp.length, typ.length); c++) {
          if (typ[c] === exp[c]) correctKeystrokes++
        }
      }
    }
  }

  const effectiveMinutes = Math.max(elapsedSeconds, 1) / 60
  const grossWpm = typedKeystrokes > 0 ? Math.round((typedKeystrokes / 5) / effectiveMinutes) : 0
  const netWpm = Math.max(0, Math.round(grossWpm - incorrectWords / effectiveMinutes))
  const accuracyPercentage =
    typedKeystrokes > 0
      ? Number(Math.min(100, (correctKeystrokes / typedKeystrokes) * 100).toFixed(1))
      : 100

  return {
    grossWpm,
    netWpm,
    accuracyPercentage,
    typedKeystrokes,
    correctKeystrokes,
    incorrectWords,
  }
}

/**
 * Exam-Grade Word-Alignment Diff & Typing Evaluation Engine.
 * Uses Dynamic Programming word alignment so skipped/extra words never cascade errors.
 */
export function evaluateTypingAttempt(params: {
  referenceText: string
  typedText: string
  elapsedSeconds: number
  backspaceCount: number
  strictSscMistakes?: boolean
  targetWpm?: number
  targetKdph?: number
  maxErrorPercentage?: number
  examMode?: 'practice' | 'exam_strict'
}): TypingEvaluationResult {
  const {
    referenceText,
    typedText,
    elapsedSeconds,
    backspaceCount,
    strictSscMistakes = true,
    targetWpm = 35,
    targetKdph = 8000,
    maxErrorPercentage = 5,
  } = params

  const normalizedRef = normalizePassage(referenceText)
  const rawTypedNormalizedSpacing = typedText.replace(/[\r\n\t]+/g, ' ')
  const trimmedTyped = rawTypedNormalizedSpacing.trim()

  const refWords = normalizedRef ? normalizedRef.split(' ') : []
  const typedWords = trimmedTyped ? trimmedTyped.split(/\s+/) : []

  const totalPassageWords = refWords.length
  const totalKeystrokes = rawTypedNormalizedSpacing.length
  const elapsedMinutes = Math.max(elapsedSeconds, 1) / 60

  if (typedWords.length === 0 || refWords.length === 0) {
    return {
      grossWpm: 0,
      netWpm: 0,
      accuracyPercentage: 0,
      wordAccuracyPercentage: 0,
      errorPercentage: 100,
      kdph: 0,
      totalKeystrokes,
      correctKeystrokes: 0,
      incorrectKeystrokes: totalKeystrokes,
      backspaceCount,
      fullMistakes: 0,
      halfMistakes: 0,
      omittedWords: 0,
      extraWords: 0,
      matchedWords: 0,
      evaluatedWords: 0,
      totalPassageWords,
      passed: false,
      tokens: [],
    }
  }

  // Bound the reference slice to prevent spurious alignment jumps hundreds of words ahead
  const lookaheadBuffer = Math.max(30, Math.ceil(typedWords.length * 0.25))
  const refSlice = refWords.slice(0, Math.min(refWords.length, typedWords.length + lookaheadBuffer))

  const M = refSlice.length
  const N = typedWords.length

  // DP matrix for word alignment
  const dp: number[][] = Array.from({ length: M + 1 }, () => new Array<number>(N + 1).fill(0))

  for (let i = 0; i <= M; i++) dp[i][0] = i * 1.0
  for (let j = 0; j <= N; j++) dp[0][j] = j * 1.0

  for (let i = 1; i <= M; i++) {
    const rw = refSlice[i - 1]
    const rwLower = rw.toLowerCase()
    const rwCore = stripPunctuation(rwLower)

    for (let j = 1; j <= N; j++) {
      const tw = typedWords[j - 1]
      const twLower = tw.toLowerCase()
      const twCore = stripPunctuation(twLower)

      let subCost = 1.45 // Prefer substitution slightly over omit (1) + insert (1) = 2
      if (rw === tw) {
        subCost = 0
      } else if (rwLower === twLower || (rwCore && rwCore === twCore)) {
        subCost = 0.35
      } else {
        const dist = charLevenshtein(rwLower, twLower)
        const maxLen = Math.max(rw.length, tw.length)
        if (dist <= Math.max(2, Math.floor(maxLen * 0.45))) {
          subCost = 0.75
        }
      }

      dp[i][j] = Math.min(
        dp[i - 1][j - 1] + subCost, // match / substitute
        dp[i - 1][j] + 1.0, // omit reference word
        dp[i][j - 1] + 1.0 // extra typed word
      )
    }
  }

  // Semi-global alignment: typedWords[0..N-1] should align to an optimal prefix refSlice[0..bestRow-1]
  // without penalizing untyped trailing words in refSlice (breaking ties toward the earliest prefix).
  let bestRow = 0
  let bestScore = Infinity
  for (let r = 0; r <= M; r++) {
    if (dp[r][N] < bestScore - 1e-6) {
      bestScore = dp[r][N]
      bestRow = r
    }
  }

  // Backtrack optimal word alignment path from (bestRow, N)
  const rawTokens: DiffToken[] = []
  let i = bestRow
  let j = N
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const rw = refSlice[i - 1]
      const tw = typedWords[j - 1]
      const rwLower = rw.toLowerCase()
      const twLower = tw.toLowerCase()
      const rwCore = stripPunctuation(rwLower)
      const twCore = stripPunctuation(twLower)

      let subCost = 1.45
      if (rw === tw) {
        subCost = 0
      } else if (rwLower === twLower || (rwCore && rwCore === twCore)) {
        subCost = 0.35
      } else {
        const dist = charLevenshtein(rwLower, twLower)
        const maxLen = Math.max(rw.length, tw.length)
        if (dist <= Math.max(2, Math.floor(maxLen * 0.45))) {
          subCost = 0.75
        }
      }

      if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + subCost)) < 1e-6) {
        rawTokens.push(classifyAlignedPair(rw, tw, strictSscMistakes))
        i--
        j--
        continue
      }
    }

    if (i > 0 && Math.abs(dp[i][j] - (dp[i - 1][j] + 1.0)) < 1e-6) {
      rawTokens.push({
        status: 'omitted',
        expected: refSlice[i - 1],
        reason: 'Word omitted (Full mistake)',
      })
      i--
    } else if (j > 0) {
      rawTokens.push({
        status: 'extra',
        typed: typedWords[j - 1],
        reason: 'Extra word added (Full mistake)',
      })
      j--
    }
  }

  rawTokens.reverse()

  // Post-pass: Detect spacing merge/split Half Mistakes (SSC rule)
  // e.g., merged ("thequick" for "the quick") or split ("to day" for "today")
  const tokens: DiffToken[] = []
  for (let k = 0; k < rawTokens.length; k++) {
    const curr = rawTokens[k]
    const next = k + 1 < rawTokens.length ? rawTokens[k + 1] : null

    if (strictSscMistakes && next) {
      // Merged word case 1: omitted(A) followed by full(expected: B, typed: AB)
      if (
        curr.status === 'omitted' &&
        next.status === 'full' &&
        curr.expected &&
        next.expected &&
        next.typed &&
        next.typed.toLowerCase() === (curr.expected + next.expected).toLowerCase()
      ) {
        tokens.push({
          status: 'half',
          expected: `${curr.expected} ${next.expected}`,
          typed: next.typed,
          reason: 'Missing space between words (Half mistake)',
        })
        k++
        continue
      }

      // Merged word case 2: full(expected: A, typed: AB) followed by omitted(B)
      if (
        curr.status === 'full' &&
        next.status === 'omitted' &&
        curr.expected &&
        next.expected &&
        curr.typed &&
        curr.typed.toLowerCase() === (curr.expected + next.expected).toLowerCase()
      ) {
        tokens.push({
          status: 'half',
          expected: `${curr.expected} ${next.expected}`,
          typed: curr.typed,
          reason: 'Missing space between words (Half mistake)',
        })
        k++
        continue
      }

      // Split word case 1: full(expected: AB, typed: A) followed by extra(B)
      if (
        curr.status === 'full' &&
        next.status === 'extra' &&
        curr.expected &&
        curr.typed &&
        next.typed &&
        curr.expected.toLowerCase() === (curr.typed + next.typed).toLowerCase()
      ) {
        tokens.push({
          status: 'half',
          expected: curr.expected,
          typed: `${curr.typed} ${next.typed}`,
          reason: 'Extra space inside word (Half mistake)',
        })
        k++
        continue
      }

      // Split word case 2: extra(A) followed by full(expected: AB, typed: B)
      if (
        curr.status === 'extra' &&
        next.status === 'full' &&
        next.expected &&
        curr.typed &&
        next.typed &&
        next.expected.toLowerCase() === (curr.typed + next.typed).toLowerCase()
      ) {
        tokens.push({
          status: 'half',
          expected: next.expected,
          typed: `${curr.typed} ${next.typed}`,
          reason: 'Extra space inside word (Half mistake)',
        })
        k++
        continue
      }
    }

    tokens.push(curr)
  }

  // Tally exact metrics from aligned tokens
  let matchedWords = 0
  let fullMistakes = 0
  let halfMistakes = 0
  let omittedWords = 0
  let extraWords = 0
  let evaluatedWords = 0
  let correctKeystrokes = 0

  tokens.forEach((tok, idx) => {
    const hasTrailingSpace = idx < tokens.length - 1 || rawTypedNormalizedSpacing.endsWith(' ')
    if (tok.status === 'exact') {
      matchedWords++
      evaluatedWords++
      correctKeystrokes += (tok.expected?.length || 0) + (hasTrailingSpace ? 1 : 0)
    } else if (tok.status === 'half') {
      halfMistakes++
      evaluatedWords += tok.expected && tok.expected.includes(' ') ? 2 : 1
      if (tok.expected && tok.typed) {
        correctKeystrokes += countMatchedChars(tok.expected, tok.typed) + (hasTrailingSpace ? 1 : 0)
      }
    } else if (tok.status === 'full') {
      fullMistakes++
      evaluatedWords++
      if (tok.expected && tok.typed) {
        correctKeystrokes += countMatchedChars(tok.expected, tok.typed)
      }
    } else if (tok.status === 'omitted') {
      omittedWords++
      fullMistakes++
      evaluatedWords++
    } else if (tok.status === 'extra') {
      extraWords++
      fullMistakes++
    }
  })

  // Also detect accidental double spaces typed inside text as spacing half mistakes
  if (strictSscMistakes) {
    const doubleSpaces = trimmedTyped.match(/\s{2,}/g)
    if (doubleSpaces) {
      halfMistakes += doubleSpaces.length
    }
  }

  correctKeystrokes = Math.min(totalKeystrokes, correctKeystrokes)
  const incorrectKeystrokes = Math.max(0, totalKeystrokes - correctKeystrokes)

  const totalErrorUnits = fullMistakes + 0.5 * halfMistakes
  const grossWpm = Number(((totalKeystrokes / 5) / elapsedMinutes).toFixed(2))
  const netWpm = Number(Math.max(0, grossWpm - totalErrorUnits / elapsedMinutes).toFixed(2))
  const kdph = Math.round((correctKeystrokes / elapsedMinutes) * 60)

  const accuracyPercentage =
    totalKeystrokes > 0
      ? Number(Math.min(100, (correctKeystrokes / totalKeystrokes) * 100).toFixed(2))
      : 0

  const wordAccuracyPercentage =
    evaluatedWords > 0
      ? Number(Math.min(100, (matchedWords / evaluatedWords) * 100).toFixed(2))
      : 0

  const errorPercentage =
    evaluatedWords > 0
      ? Number(Math.min(100, (totalErrorUnits / evaluatedWords) * 100).toFixed(2))
      : 100

  // Qualification check against target cutoffs
  const meetsWpm = netWpm >= targetWpm
  const meetsError = errorPercentage <= maxErrorPercentage
  const meetsKdph = targetKdph > 0 ? kdph >= targetKdph || netWpm >= targetWpm : true
  const passed = evaluatedWords >= 5 && meetsWpm && meetsError && meetsKdph

  return {
    grossWpm,
    netWpm,
    accuracyPercentage,
    wordAccuracyPercentage,
    errorPercentage,
    kdph,
    totalKeystrokes,
    correctKeystrokes,
    incorrectKeystrokes,
    backspaceCount,
    fullMistakes,
    halfMistakes,
    omittedWords,
    extraWords,
    matchedWords,
    evaluatedWords,
    totalPassageWords,
    passed,
    tokens,
  }
}
