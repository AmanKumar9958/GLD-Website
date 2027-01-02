import { supabase } from '../lib/supabase'
import { fetchFromRedisEdge } from '../lib/edgeCache'
import { TypingTest, TypingAttempt, DiffToken, WpmTimelinePoint } from '../types/typing'

/**
 * Fetch all published typing tests
 */
export async function fetchPublishedTypingTests(): Promise<TypingTest[]> {
  const cached = await fetchFromRedisEdge<TypingTest[]>('published_typing_tests')
  if (cached) return cached

  const { data, error } = await supabase
    .from('typing_tests')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching typing tests:', error)
    throw error
  }
  return (data || []) as TypingTest[]
}

/**
 * Fetch a single typing test by ID
 */
export async function fetchTypingTestById(testId: string): Promise<TypingTest | null> {
  const cached = await fetchFromRedisEdge<TypingTest | null>('typing_test', { testId })
  if (cached) return cached

  const { data, error } = await supabase
    .from('typing_tests')
    .select('*')
    .eq('id', testId)
    .maybeSingle()

  if (error) throw error
  return data as TypingTest | null
}

/**
 * Submit a student's typing attempt
 */
export async function submitTypingAttempt(payload: {
  typingTestId: string
  userId: string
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
  timeTakenSeconds: number
  typedText: string
  mistakeBreakdown: DiffToken[]
  wpmTimeline: WpmTimelinePoint[]
  passed: boolean
}): Promise<{ attemptId: string }> {
  const record = {
    typing_test_id: payload.typingTestId,
    user_id: payload.userId,
    gross_wpm: payload.grossWpm,
    net_wpm: payload.netWpm,
    accuracy_percentage: payload.accuracyPercentage,
    word_accuracy_percentage: payload.wordAccuracyPercentage,
    error_percentage: payload.errorPercentage,
    kdph: payload.kdph,
    total_keystrokes: payload.totalKeystrokes,
    correct_keystrokes: payload.correctKeystrokes,
    incorrect_keystrokes: payload.incorrectKeystrokes,
    backspace_count: payload.backspaceCount,
    full_mistakes: payload.fullMistakes,
    half_mistakes: payload.halfMistakes,
    omitted_words: payload.omittedWords,
    extra_words: payload.extraWords,
    matched_words: payload.matchedWords,
    evaluated_words: payload.evaluatedWords,
    time_taken_seconds: payload.timeTakenSeconds,
    typed_text: payload.typedText,
    mistake_breakdown: payload.mistakeBreakdown,
    wpm_timeline: payload.wpmTimeline,
    passed: payload.passed,
    submitted_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('typing_attempts')
    .insert([record])
    .select('id')
    .single()

  if (error) {
    console.error('Error submitting typing attempt:', error)
    throw error
  }

  return { attemptId: data.id }
}

/**
 * Fetch all typing attempts for a student (sorted latest first)
 */
export async function fetchStudentTypingAttempts(userId: string): Promise<TypingAttempt[]> {
  const { data, error } = await supabase
    .from('typing_attempts')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })

  if (error) throw error
  return (data || []) as TypingAttempt[]
}

/**
 * Fetch detailed typing attempt + parent typing test metadata
 */
export async function fetchTypingAttemptDetails(
  attemptId: string
): Promise<{ attempt: TypingAttempt; test: TypingTest }> {
  const { data: attempt, error: aErr } = await supabase
    .from('typing_attempts')
    .select('*')
    .eq('id', attemptId)
    .single()

  if (aErr) throw aErr

  const test = await fetchTypingTestById(attempt.typing_test_id)
  if (!test) throw new Error('Typing test not found or removed')

  return {
    attempt: attempt as TypingAttempt,
    test,
  }
}

/**
 * Session gate matching CBT test result protection (prevents sharing direct result URLs across windows)
 */
export function grantTypingAttemptAccess(attemptId: string) {
  try {
    sessionStorage.setItem('allow_typing_result_' + attemptId, 'granted_' + Date.now())
  } catch (e) {}
}

export function isTypingAttemptAccessGranted(attemptId: string): boolean {
  try {
    return !!sessionStorage.getItem('allow_typing_result_' + attemptId)
  } catch (e) {
    return false
  }
}
