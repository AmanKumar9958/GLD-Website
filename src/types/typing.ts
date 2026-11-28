export type TypingExamMode = 'practice' | 'exam_strict'

export interface TypingTest {
  id: string
  title: string
  description: string | null
  category: string
  language: string
  passage_text: string
  duration_minutes: number
  exam_mode: TypingExamMode
  allow_backspace: boolean
  highlight_live_errors: boolean
  strict_ssc_mistakes: boolean
  target_wpm: number
  target_kdph: number
  max_error_percentage: number
  is_free: boolean
  is_published: boolean
  created_at: string
  updated_at?: string
}

export type DiffTokenStatus = 'exact' | 'half' | 'full' | 'omitted' | 'extra'

export interface DiffToken {
  status: DiffTokenStatus
  expected?: string
  typed?: string
  reason?: string
}

export interface WpmTimelinePoint {
  second: number
  grossWpm: number
  netWpm: number
  errors: number
}

export interface TypingEvaluationResult {
  grossWpm: number
  netWpm: number
  accuracyPercentage: number
  wordAccuracyPercentage: number
  errorPercentage: number
  kdph: number
  totalKeystrokes: number
  correctKeystrokes: number
  incorrectKeystrokes: number
  backspaceCount: number
  fullMistakes: number
  halfMistakes: number
  omittedWords: number
  extraWords: number
  matchedWords: number
  evaluatedWords: number
  totalPassageWords: number
  passed: boolean
  tokens: DiffToken[]
}

export interface TypingAttempt {
  id: string
  user_id: string
  typing_test_id: string
  gross_wpm: number
  net_wpm: number
  accuracy_percentage: number
  word_accuracy_percentage: number
  error_percentage: number
  kdph: number
  total_keystrokes: number
  correct_keystrokes: number
  incorrect_keystrokes: number
  backspace_count: number
  full_mistakes: number
  half_mistakes: number
  omitted_words: number
  extra_words: number
  matched_words: number
  evaluated_words: number
  time_taken_seconds: number
  typed_text: string
  mistake_breakdown: DiffToken[]
  wpm_timeline: WpmTimelinePoint[]
  passed: boolean
  submitted_at: string
}
