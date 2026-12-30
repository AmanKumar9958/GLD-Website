import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Keyboard,
  RotateCcw,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  ArrowLeft,
  ShieldAlert,
  Send,
  Shuffle,
  Lock,
  LogIn,
} from 'lucide-react'
import {
  submitTypingAttempt,
  grantTypingAttemptAccess,
} from '../../services/typingService'
import {
  TypingEvaluationResult,
  WpmTimelinePoint,
} from '../../types/typing'
import {
  normalizePassage,
  computeLiveTypingStats,
  evaluateTypingAttempt,
} from '../../utils/typingEvaluator'
import { TypingSpeedChart } from '../../components/typing/TypingSpeedChart'
import { useAuth } from '../../context/AuthContext'
import { useTypingTestById, queryKeys } from '../../hooks/useAppQueries'

const PRACTICE_PASSAGES = [
  {
    id: 'p1',
    title: 'Precision & Flow Drill',
    category: 'General Practice',
    text: 'Consistent typing speed grows naturally from calm accuracy rather than frantic bursts of effort. When your fingers memorize the exact distance to every key on the home row, top row, and punctuation cluster, rhythm locks in effortlessly. Keep your eyes two words ahead of your active cursor so your brain buffers upcoming patterns before your hands strike the keys. Over fifteen minutes of focused daily practice, both your net speed and error control will improve steadily.',
  },
  {
    id: 'p2',
    title: 'Governance & Digital Infrastructure',
    category: 'SSC / Administrative',
    text: 'Modern public administration relies on transparent workflows, verified digital records, and timely citizen service delivery across every district. Electronic document systems help clerical officers verify applications, cross-check statistical tables, and issue official orders without avoidable delays. Because every figure and punctuation mark in public correspondence carries institutional weight, candidates appearing for skill examinations must balance steady speed with strict accuracy under timed pressure.',
  },
  {
    id: 'p3',
    title: 'Economic Resilience & Productivity',
    category: 'Editorial',
    text: 'Long-term economic resilience depends upon skilled human capital, reliable logistics networks, and equitable access to formal financial credit. When regional enterprises adopt clean energy systems and modern supply chains, productivity rises while operational waste declines sharply. Sustainable growth also requires continuous vocational training so workers can adapt confidently to emerging digital tools and analytical responsibilities.',
  },
  {
    id: 'p4',
    title: 'Judicial Documentation Standards',
    category: 'Court / Stenography',
    text: 'Courtroom transcripts and statutory orders demand complete precision in dates, names, citations, and punctuation clauses. Even a single omitted word or misplaced comma can alter the legal interpretation of an obligation or timeline. Disciplined typists train themselves to read complete phrases carefully, avoid unnecessary backspaces, and sustain composure throughout the entire examination window.',
  },
]

export const TypingArena: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, loading: authLoading, openAuthModal } = useAuth()
  const queryClient = useQueryClient()

  const isPracticeMode = !id

  const {
    data: fetchedExamTest,
    isLoading: queryLoading,
    isError: queryError,
    error: queryErrorObj,
  } = useTypingTestById(id, !isPracticeMode)

  const examTest = isPracticeMode ? null : (fetchedExamTest ?? null)
  const isLoading = !isPracticeMode && queryLoading
  const loadError = !isPracticeMode && !queryLoading
    ? queryError
      ? (queryErrorObj as Error)?.message || 'Failed to load typing test.'
      : !fetchedExamTest
      ? 'Typing test not found or no longer published.'
      : null
    : null

  const initialPracticeMins = Math.min(30, Math.max(1, Number(searchParams.get('duration')) || 3))
  const [practiceDurationMins, setPracticeDurationMins] = useState<number>(initialPracticeMins)
  const [practicePassageIdx, setPracticePassageIdx] = useState<number>(0)
  const [practiceAllowBackspace, setPracticeAllowBackspace] = useState<boolean>(true)
  const [practiceHighlightLive, setPracticeHighlightLive] = useState<boolean>(true)

  const [darkTheme, setDarkTheme] = useState<boolean>(true)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false)
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [viewMode, setViewMode] = useState<'flow' | 'split'>('flow')

  const [typedText, setTypedText] = useState<string>('')
  const [hasStarted, setHasStarted] = useState<boolean>(false)
  const [isFinished, setIsFinished] = useState<boolean>(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState<boolean>(true)
  const [blockedKeyNotice, setBlockedKeyNotice] = useState<string | null>(null)

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0)
  const [backspaceCount, setBackspaceCount] = useState<number>(0)
  const [wpmTimeline, setWpmTimeline] = useState<WpmTimelinePoint[]>([])
  const [practiceResult, setPracticeResult] = useState<TypingEvaluationResult | null>(null)
  const [practiceDiffFilter, setPracticeDiffFilter] = useState<'all' | 'mistakes'>('all')

  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const activeWordRef = useRef<HTMLSpanElement | null>(null)
  const flowContainerRef = useRef<HTMLDivElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const startPerfRef = useRef<number | null>(null)
  const lastSampledSecRef = useRef<number>(0)
  const typedTextRef = useRef<string>('')
  const backspaceCountRef = useRef<number>(0)
  const timelineRef = useRef<WpmTimelinePoint[]>([])
  const finishingRef = useRef<boolean>(false)
  const tabPressedAtRef = useRef<number>(0)

  const submitTypingMutation = useMutation({
    mutationFn: submitTypingAttempt,
    onSuccess: ({ attemptId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.studentTypingAttempts(user?.id) })
      grantTypingAttemptAccess(attemptId)
      navigate(`/typing-tests/result/${attemptId}`, { replace: true })
    },
    onError: (err: any) => {
      console.error('Failed to save typing attempt:', err)
      setSubmitError(err?.message || 'Failed to save your result. Click Retry Save below.')
      finishingRef.current = false
    },
  })
  const isSubmitting = submitTypingMutation.isPending

  useEffect(() => {
    if (!examTest) return
    if (examTest.exam_mode === 'exam_strict' && !examTest.highlight_live_errors) {
      setViewMode('split')
    } else {
      setViewMode('flow')
    }
  }, [examTest])

  const effectivePassage = useMemo(() => {
    const raw = isPracticeMode
      ? PRACTICE_PASSAGES[practicePassageIdx].text
      : examTest?.passage_text || ''
    return normalizePassage(raw)
  }, [isPracticeMode, practicePassageIdx, examTest])

  const refWords = useMemo(() => {
    return effectivePassage ? effectivePassage.split(' ') : []
  }, [effectivePassage])

  const durationMinutes = isPracticeMode ? practiceDurationMins : examTest?.duration_minutes || 10
  const totalSeconds = durationMinutes * 60
  const allowBackspace = isPracticeMode ? practiceAllowBackspace : examTest?.allow_backspace ?? true
  const highlightLiveErrors = isPracticeMode ? practiceHighlightLive : examTest?.highlight_live_errors ?? true
  const strictSscMistakes = isPracticeMode ? true : examTest?.strict_ssc_mistakes ?? true
  const targetWpm = isPracticeMode ? 35 : examTest?.target_wpm ?? 35
  const targetKdph = isPracticeMode ? 8000 : examTest?.target_kdph ?? 8000
  const maxErrorPct = isPracticeMode ? 5 : examTest?.max_error_percentage ?? 5

  useEffect(() => {
    typedTextRef.current = typedText
  }, [typedText])

  useEffect(() => {
    backspaceCountRef.current = backspaceCount
  }, [backspaceCount])

  const playClickSound = useCallback(
    (isError = false) => {
      if (!soundEnabled) return
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
        if (!AudioCtx) return
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx()
        }
        const ctx = audioCtxRef.current
        if (ctx.state === 'suspended') {
          ctx.resume()
        }
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = isError ? 'sawtooth' : 'triangle'
        osc.frequency.setValueAtTime(isError ? 180 : 460, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(isError ? 90 : 130, ctx.currentTime + 0.028)
        gain.gain.setValueAtTime(0.045, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.032)
      } catch (e) {}
    },
    [soundEnabled]
  )

  const liveStats = useMemo(() => {
    return computeLiveTypingStats(effectivePassage, typedText, elapsedSeconds)
  }, [effectivePassage, typedText, elapsedSeconds])

  const finishAttempt = useCallback(
    async (forcedElapsedSeconds?: number) => {
      if (finishingRef.current || isFinished) return
      finishingRef.current = true
      setIsFinished(true)

      const finalElapsed =
        forcedElapsedSeconds !== undefined
          ? forcedElapsedSeconds
          : startPerfRef.current
            ? Math.max(1, Math.min(totalSeconds, Math.round((performance.now() - startPerfRef.current) / 1000)))
            : Math.max(1, elapsedSeconds)

      const currentTyped = typedTextRef.current
      const evaluation = evaluateTypingAttempt({
        referenceText: effectivePassage,
        typedText: currentTyped,
        elapsedSeconds: finalElapsed,
        backspaceCount: backspaceCountRef.current,
        strictSscMistakes,
        targetWpm,
        targetKdph,
        maxErrorPercentage: maxErrorPct,
        examMode: isPracticeMode ? 'practice' : examTest?.exam_mode || 'practice',
      })

      const finalTimeline = [...timelineRef.current]
      if (
        finalTimeline.length === 0 ||
        finalTimeline[finalTimeline.length - 1].second < finalElapsed
      ) {
        finalTimeline.push({
          second: finalElapsed,
          grossWpm: Math.round(evaluation.grossWpm),
          netWpm: Math.round(evaluation.netWpm),
          errors: Math.round(evaluation.fullMistakes + evaluation.halfMistakes),
        })
      }
      setWpmTimeline(finalTimeline)

      if (isPracticeMode) {
        setPracticeResult(evaluation)
        finishingRef.current = false
        return
      }

      if (!user || !examTest) {
        setSubmitError('Session missing. Please sign in to save your exam attempt.')
        finishingRef.current = false
        return
      }

      setSubmitError(null)
      submitTypingMutation.mutate({
        typingTestId: examTest.id,
        userId: user.id,
        grossWpm: evaluation.grossWpm,
        netWpm: evaluation.netWpm,
        accuracyPercentage: evaluation.accuracyPercentage,
        wordAccuracyPercentage: evaluation.wordAccuracyPercentage,
        errorPercentage: evaluation.errorPercentage,
        kdph: evaluation.kdph,
        totalKeystrokes: evaluation.totalKeystrokes,
        correctKeystrokes: evaluation.correctKeystrokes,
        incorrectKeystrokes: evaluation.incorrectKeystrokes,
        backspaceCount: evaluation.backspaceCount,
        fullMistakes: evaluation.fullMistakes,
        halfMistakes: evaluation.halfMistakes,
        omittedWords: evaluation.omittedWords,
        extraWords: evaluation.extraWords,
        matchedWords: evaluation.matchedWords,
        evaluatedWords: evaluation.evaluatedWords,
        timeTakenSeconds: finalElapsed,
        typedText: currentTyped,
        mistakeBreakdown: evaluation.tokens,
        wpmTimeline: finalTimeline,
        passed: evaluation.passed,
      })
    },
    [
      isFinished,
      totalSeconds,
      elapsedSeconds,
      effectivePassage,
      strictSscMistakes,
      targetWpm,
      targetKdph,
      maxErrorPct,
      isPracticeMode,
      examTest,
      user,
      submitTypingMutation,
    ]
  )

  const handleRetrySubmit = async () => {
    if (!examTest || !user) return
    finishingRef.current = false
    setIsFinished(false)
    await finishAttempt(elapsedSeconds || 1)
  }

  useEffect(() => {
    if (!hasStarted || isFinished) return

    const timer = window.setInterval(() => {
      if (!startPerfRef.current) return
      const elapsed = Math.floor((performance.now() - startPerfRef.current) / 1000)
      const clampedElapsed = Math.min(totalSeconds, elapsed)
      setElapsedSeconds(clampedElapsed)

      if (clampedElapsed > lastSampledSecRef.current) {
        lastSampledSecRef.current = clampedElapsed
        const stats = computeLiveTypingStats(effectivePassage, typedTextRef.current, clampedElapsed)
        const point: WpmTimelinePoint = {
          second: clampedElapsed,
          grossWpm: stats.grossWpm,
          netWpm: stats.netWpm,
          errors: stats.incorrectWords,
        }
        timelineRef.current = [...timelineRef.current, point]
        setWpmTimeline(timelineRef.current)
      }

      if (elapsed >= totalSeconds) {
        window.clearInterval(timer)
        finishAttempt(totalSeconds)
      }
    }, 150)

    return () => window.clearInterval(timer)
  }, [hasStarted, isFinished, totalSeconds, effectivePassage, finishAttempt])

  useEffect(() => {
    if (viewMode !== 'flow' || !activeWordRef.current || !flowContainerRef.current) return
    const container = flowContainerRef.current
    const wordEl = activeWordRef.current
    const rowHeight = Math.max(36, wordEl.offsetHeight + 8)
    const relativeTop = wordEl.offsetTop - container.offsetTop
    const targetTop = Math.max(0, relativeTop - rowHeight)
    if (Math.abs(container.scrollTop - targetTop) > rowHeight * 0.65) {
      container.scrollTo({ top: targetTop, behavior: 'smooth' })
    }
  }, [typedText, viewMode])

  const focusTypingInput = useCallback(() => {
    setIsFocused(true)
    const el = inputRef.current
    if (!el) return
    el.focus({ preventScroll: true })
    if (viewMode === 'flow' || !allowBackspace) {
      const end = el.value.length
      try {
        el.setSelectionRange(end, end)
      } catch (e) {}
    }
  }, [viewMode, allowBackspace])

  const resetSession = useCallback(
    (nextPassageIdx?: number) => {
      finishingRef.current = false
      startPerfRef.current = null
      lastSampledSecRef.current = 0
      timelineRef.current = []
      typedTextRef.current = ''
      backspaceCountRef.current = 0

      setTypedText('')
      setHasStarted(false)
      setIsFinished(false)
      setElapsedSeconds(0)
      setBackspaceCount(0)
      setWpmTimeline([])
      setPracticeResult(null)
      setSubmitError(null)
      setBlockedKeyNotice(null)

      if (nextPassageIdx !== undefined) {
        setPracticePassageIdx(nextPassageIdx)
      }
      if (flowContainerRef.current) {
        flowContainerRef.current.scrollTop = 0
      }
      window.setTimeout(() => focusTypingInput(), 40)
    },
    [focusTypingInput]
  )

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        tabPressedAtRef.current = Date.now()
      } else if (e.key === 'Enter' && Date.now() - tabPressedAtRef.current < 900 && isPracticeMode) {
        e.preventDefault()
        resetSession()
      }
    }
    window.addEventListener('keydown', onGlobalKey)
    return () => window.removeEventListener('keydown', onGlobalKey)
  }, [isPracticeMode, resetSession])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isFinished) {
      e.preventDefault()
      return
    }

    if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a'].includes(e.key.toLowerCase())) {
      if (!allowBackspace || e.key.toLowerCase() === 'v') {
        e.preventDefault()
        return
      }
    }

    if (e.key === 'Backspace' || e.key === 'Delete') {
      if (!allowBackspace) {
        e.preventDefault()
        setBlockedKeyNotice('backspace locked')
        window.setTimeout(() => setBlockedKeyNotice(null), 1600)
        return
      }
      setBackspaceCount((prev) => prev + 1)
    }

    if ((viewMode === 'flow' || !allowBackspace) && ['ArrowLeft', 'ArrowUp', 'Home'].includes(e.key)) {
      e.preventDefault()
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      return
    }
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isFinished) return
    let nextVal = e.target.value.replace(/[\r\n\t]+/g, ' ')

    if (!allowBackspace && nextVal.length < typedText.length) {
      nextVal = typedText
    }

    if (!hasStarted && nextVal.length > 0) {
      startPerfRef.current = performance.now()
      setHasStarted(true)
    }

    if (nextVal.length > typedText.length) {
      const addedChar = nextVal[nextVal.length - 1]
      const expectedChar = effectivePassage[nextVal.length - 1]
      playClickSound(Boolean(expectedChar && addedChar !== expectedChar))
    }

    setTypedText(nextVal)
    typedTextRef.current = nextVal

    const tokens = nextVal.trim() ? nextVal.trim().split(/\s+/) : []
    if (
      refWords.length > 0 &&
      tokens.length >= refWords.length &&
      (tokens.length > refWords.length ||
        nextVal.endsWith(' ') ||
        tokens[refWords.length - 1] === refWords[refWords.length - 1])
    ) {
      finishAttempt()
    }
  }

  const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds)
  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const typedWordSlots = useMemo(() => {
    const normalizedSpaces = typedText.replace(/^\s+/, '').replace(/ +/g, ' ')
    if (!normalizedSpaces) return ['']
    return normalizedSpaces.split(' ')
  }, [typedText])

  const activeWordIdx = Math.min(refWords.length - 1, Math.max(0, typedWordSlots.length - 1))
  const typedWordCount = typedText.trim() ? typedText.trim().split(/\s+/).length : 0

  const fontClass =
    fontSize === 'sm'
      ? 'text-lg sm:text-xl leading-[2.15]'
      : fontSize === 'lg'
        ? 'text-2xl sm:text-[30px] leading-[2.05]'
        : 'text-xl sm:text-[25px] leading-[2.1]'

  if (!isPracticeMode && !authLoading && !user) {
    return (
      <div className="min-h-screen bg-[#141416] text-[#F7F4EE] flex items-center justify-center p-4">
        <div className="max-w-md w-full border border-white/15 bg-[#1C1C1F] p-8 space-y-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C2410C] flex items-center gap-2">
            <LogIn className="w-4 h-4" />
            <span>Authentication Check</span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold">Sign in to record official speed.</h2>
          <p className="text-sm text-[#A8A49B] leading-relaxed">
            Your Net WPM, KDPH, and full mistake proof sheet are saved to your student logbook after submission.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              onClick={() => openAuthModal()}
              className="w-full py-3 bg-[#C2410C] hover:bg-[#9A3412] text-white font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Sign In to Continue
            </button>
            <button
              onClick={() => navigate('/typing-tests')}
              className="w-full py-2.5 border border-white/15 text-[#A8A49B] hover:text-white font-mono text-xs cursor-pointer"
            >
              Return to Directory
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div
        className={`min-h-screen flex flex-col animate-pulse ${
          darkTheme ? 'bg-[#141416]' : 'bg-[#F7F4EE]'
        }`}
      >
        <header
          className={`border-b px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 ${
            darkTheme ? 'border-white/10' : 'border-[#1C1C1F]/12'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`h-4 w-20 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-4 w-44 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
          </div>
          <div className="flex items-center gap-3">
            <div className={`h-7 w-16 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-7 w-16 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
          </div>
        </header>

        <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className={`h-8 w-28 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-6 w-36 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
          </div>

          <div
            className={`p-6 sm:p-8 rounded-xl border space-y-3.5 ${
              darkTheme ? 'bg-[#1C1C1F] border-white/10' : 'bg-[#FCFBF8] border-[#18181B]/12'
            }`}
          >
            <div className={`h-4 w-full rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-4 w-11/12 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-4 w-full rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
            <div className={`h-4 w-4/5 rounded ${darkTheme ? 'bg-[#26262A]' : 'bg-[#EFEBE2]'}`} />
          </div>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#141416] text-[#F7F4EE] flex items-center justify-center p-4">
        <div className="max-w-md w-full border border-[#C2410C]/40 bg-[#1C1C1F] p-8 space-y-4">
          <h2 className="font-heading text-xl font-bold">Specimen Unavailable</h2>
          <p className="text-xs text-[#A8A49B] font-mono">{loadError}</p>
          <button
            onClick={() => navigate('/typing-tests')}
            className="px-4 py-2 bg-[#F7F4EE] text-[#1C1C1F] font-mono text-xs font-bold uppercase cursor-pointer"
          >
            Back to Directory
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkTheme ? 'bg-[#141416] text-[#EFECE6]' : 'bg-[#F7F4EE] text-[#18181B]'
      }`}
    >
      {/* Accent alignment */}
      {/* Keeping #C2410C across arena controls */}
      <header
        className={`border-b px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs ${
          darkTheme ? 'border-white/10 text-[#9A968E]' : 'border-[#1C1C1F]/12 text-[#5E5C56]'
        }`}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/typing-tests')}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              darkTheme ? 'hover:text-white' : 'hover:text-[#1C1C1F]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>directory</span>
          </button>

          <span className="opacity-30">|</span>

          <div className="flex items-center gap-2.5">
            <span className={darkTheme ? 'text-[#E6E2D8] font-bold' : 'text-[#1C1C1F] font-bold'}>
              {isPracticeMode ? PRACTICE_PASSAGES[practicePassageIdx].title : examTest?.title}
            </span>
            {!allowBackspace && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] uppercase bg-[#C2410C]/15 text-[#C2410C] border border-[#C2410C]/40">
                <Lock className="w-2.5 h-2.5" /> no-bs
              </span>
            )}
          </div>
        </div>

        {/* Pure Typographic Monkeytype-Style Controls */}
        <div className="flex flex-wrap items-center gap-4">
          {/* View Mode */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('flow')
                focusTypingInput()
              }}
              className={`cursor-pointer transition-colors ${
                viewMode === 'flow'
                  ? 'text-[#C2410C] font-bold'
                  : darkTheme
                    ? 'hover:text-white'
                    : 'hover:text-[#1C1C1F]'
              }`}
            >
              flow
            </button>
            <span className="opacity-30">/</span>
            <button
              type="button"
              onClick={() => {
                setViewMode('split')
                focusTypingInput()
              }}
              className={`cursor-pointer transition-colors ${
                viewMode === 'split'
                  ? 'text-[#C2410C] font-bold'
                  : darkTheme
                    ? 'hover:text-white'
                    : 'hover:text-[#1C1C1F]'
              }`}
            >
              exam-split
            </button>
          </div>

          <span className="opacity-30 hidden sm:inline">|</span>

          {/* Font size */}
          <div className="flex items-center gap-2">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`cursor-pointer transition-colors ${
                  fontSize === sz
                    ? 'text-[#C2410C] font-bold'
                    : darkTheme
                      ? 'hover:text-white'
                      : 'hover:text-[#1C1C1F]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <span className="opacity-30">|</span>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`inline-flex items-center gap-1 cursor-pointer ${
              soundEnabled ? 'text-[#C2410C] font-bold' : ''
            }`}
            title="Toggle subtle key click audio"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'sound' : 'mute'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkTheme((d) => !d)}
            className="inline-flex items-center gap-1 cursor-pointer"
            title="Switch between Ink Dark & Archival Paper"
          >
            {darkTheme ? <Sun className="w-3.5 h-3.5 text-[#C2410C]" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{darkTheme ? 'paper' : 'ink'}</span>
          </button>
        </div>
      </header>

      {/* ── INLINE PRACTICE CONFIG STRIP (Pure text toggles, zero box bloat) ── */}
      {isPracticeMode && !practiceResult && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6">
          <div
            className={`flex flex-wrap items-center justify-between gap-4 pb-3 border-b font-mono text-xs ${
              darkTheme ? 'border-white/10 text-[#8E8A81]' : 'border-[#1C1C1F]/12 text-[#6E6B64]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="uppercase text-[10px] tracking-wider opacity-70">time:</span>
              {[1, 3, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPracticeDurationMins(m)
                    resetSession()
                  }}
                  className={`cursor-pointer transition-colors ${
                    practiceDurationMins === m
                      ? 'text-[#C2410C] font-bold underline underline-offset-4'
                      : darkTheme
                        ? 'hover:text-white'
                        : 'hover:text-[#1C1C1F]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => {
                  setPracticeAllowBackspace((b) => !b)
                  focusTypingInput()
                }}
                className={`cursor-pointer transition-colors ${
                  !practiceAllowBackspace ? 'text-[#C2410C] font-bold' : ''
                }`}
              >
                backspace: {practiceAllowBackspace ? 'on' : 'locked'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPracticeHighlightLive((h) => !h)
                  focusTypingInput()
                }}
                className={`cursor-pointer transition-colors ${
                  !practiceHighlightLive ? 'text-[#C2410C] font-bold' : ''
                }`}
              >
                feedback: {practiceHighlightLive ? 'live' : 'blind'}
              </button>

              <button
                type="button"
                onClick={() => resetSession((practicePassageIdx + 1) % PRACTICE_PASSAGES.length)}
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  darkTheme ? 'hover:text-white' : 'hover:text-[#1C1C1F]'
                }`}
              >
                <Shuffle className="w-3 h-3" />
                <span>switch text</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN WORKSPACE ── */}
      <main className="flex-1 flex flex-col justify-center max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        {isPracticeMode && practiceResult ? (
          /* ── MONKEYTYPE OPEN TELEMETRY PRACTICE SUMMARY (Zero SaaS boxes) ── */
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Big Numbers */}
              <div className="lg:col-span-3 space-y-5">
                <div>
                  <span className="block font-mono text-xs uppercase tracking-widest text-[#8E8A81]">
                    wpm
                  </span>
                  <div className="font-mono text-6xl font-bold text-[#C2410C] leading-none mt-1 tabular-nums">
                    {Math.round(practiceResult.netWpm)}
                  </div>
                  <span className="font-mono text-[11px] text-[#8E8A81]">
                    exact {practiceResult.netWpm}
                  </span>
                </div>

                <div>
                  <span className="block font-mono text-xs uppercase tracking-widest text-[#8E8A81]">
                    acc
                  </span>
                  <div
                    className={`font-mono text-5xl font-bold leading-none mt-1 tabular-nums ${
                      darkTheme ? 'text-[#E6E2D8]' : 'text-[#1C1C1F]'
                    }`}
                  >
                    {practiceResult.accuracyPercentage}%
                  </div>
                </div>
              </div>

              {/* Right Chart */}
              <div className="lg:col-span-9">
                <TypingSpeedChart timeline={wpmTimeline} targetWpm={targetWpm} dark={darkTheme} />
              </div>
            </div>

            {/* Secondary Metrics Line */}
            <div
              className={`grid grid-cols-2 sm:grid-cols-5 gap-4 py-4 border-y font-mono ${
                darkTheme ? 'border-white/10' : 'border-[#1C1C1F]/15'
              }`}
            >
              <div>
                <span className="block text-[10px] uppercase text-[#8E8A81]">gross speed</span>
                <span className="text-lg font-bold tabular-nums">{practiceResult.grossWpm} wpm</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8E8A81]">kdph rate</span>
                <span className="text-lg font-bold tabular-nums">{practiceResult.kdph}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8E8A81]">mistakes (f/h)</span>
                <span className="text-lg font-bold tabular-nums">
                  {practiceResult.fullMistakes}f / {practiceResult.halfMistakes}h
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8E8A81]">error rate</span>
                <span className="text-lg font-bold tabular-nums">{practiceResult.errorPercentage}%</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8E8A81]">backspaces</span>
                <span className="text-lg font-bold tabular-nums">{practiceResult.backspaceCount}</span>
              </div>
            </div>

            {/* Proof Sheet */}
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="uppercase tracking-wider text-[#8E8A81]">
                  Word Alignment Proof ({practiceResult.evaluatedWords} words)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPracticeDiffFilter('all')}
                    className={`cursor-pointer ${
                      practiceDiffFilter === 'all' ? 'text-[#C2410C] font-bold' : 'text-[#8E8A81]'
                    }`}
                  >
                    all
                  </button>
                  <button
                    onClick={() => setPracticeDiffFilter('mistakes')}
                    className={`cursor-pointer ${
                      practiceDiffFilter === 'mistakes' ? 'text-[#C2410C] font-bold' : 'text-[#8E8A81]'
                    }`}
                  >
                    mistakes only ({practiceResult.fullMistakes + practiceResult.halfMistakes})
                  </button>
                </div>
              </div>

              <div
                className={`p-5 border font-mono text-sm leading-loose flex flex-wrap gap-x-2.5 gap-y-2 ${
                  darkTheme
                    ? 'bg-[#1C1C1F] border-white/10'
                    : 'bg-[#FCFBF8] border-[#1C1C1F]/15'
                }`}
              >
                {practiceResult.tokens
                  .filter((t) => practiceDiffFilter === 'all' || t.status !== 'exact')
                  .map((tok, idx) => {
                    if (tok.status === 'exact') {
                      return (
                        <span key={idx} className={darkTheme ? 'text-[#9A968E]' : 'text-[#4E4C47]'}>
                          {tok.expected}
                        </span>
                      )
                    }
                    if (tok.status === 'half') {
                      return (
                        <span
                          key={idx}
                          title={tok.reason}
                          className="inline-flex items-baseline gap-1 px-1.5 border-b-2 border-amber-500 text-amber-400"
                        >
                          <span className="line-through opacity-75">{tok.typed}</span>
                          <span className="text-emerald-400 font-bold">{tok.expected}</span>
                          <sup className="text-[9px]">½</sup>
                        </span>
                      )
                    }
                    if (tok.status === 'omitted') {
                      return (
                        <span
                          key={idx}
                          title={tok.reason}
                          className="px-1 border-b-2 border-dashed border-[#C2410C] text-[#C2410C]"
                        >
                          [omit:{tok.expected}]
                        </span>
                      )
                    }
                    if (tok.status === 'extra') {
                      return (
                        <span
                          key={idx}
                          title={tok.reason}
                          className="px-1 border-b border-purple-400 text-purple-400 line-through"
                        >
                          +{tok.typed}
                        </span>
                      )
                    }
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="inline-flex items-baseline gap-1 px-1 border-b-2 border-[#C2410C]"
                      >
                        <span className="line-through text-[#C2410C]">{tok.typed}</span>
                        <span className="text-emerald-400 font-bold">{tok.expected}</span>
                      </span>
                    )
                  })}
              </div>
            </div>

            {/* Keycap Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => resetSession()}
                className={`px-5 py-2.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer border border-b-[3px] active:translate-y-[1px] ${
                  darkTheme
                    ? 'bg-[#2A2C32] text-[#F7F4EE] border-[#3D4048] border-b-[#111214]'
                    : 'bg-white text-[#1C1C1F] border-[#D5D0C5] border-b-[#B5AFA2]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Repeat</span>
              </button>
              <button
                onClick={() => resetSession((practicePassageIdx + 1) % PRACTICE_PASSAGES.length)}
                className="px-5 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white border border-[#EA580C] border-b-[3px] border-b-[#7C2D12] active:translate-y-[1px] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Next Passage</span>
              </button>
            </div>
          </div>
        ) : (
          /* ── ACTIVE TYPING WORKSPACE ── */
          <div className="space-y-7">
            {/* Minimalist Telemetry HUD (No background card) */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-baseline gap-8 sm:gap-12 font-mono">
                <span
                  className={`text-3xl sm:text-4xl font-bold tabular-nums tracking-tight ${
                    remainingSeconds <= 15 && hasStarted
                      ? 'text-[#C2410C] animate-pulse'
                      : 'text-[#C2410C]'
                  }`}
                >
                  {formatClock(remainingSeconds)}
                </span>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-bold tabular-nums">
                    {hasStarted ? liveStats.netWpm : '0'}
                  </span>
                  <span className="text-xs text-[#8E8A81] uppercase">wpm</span>
                </div>

                {(highlightLiveErrors || isPracticeMode) && (
                  <div className="hidden sm:flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-bold tabular-nums text-emerald-500">
                      {hasStarted ? `${liveStats.accuracyPercentage}%` : '100%'}
                    </span>
                    <span className="text-xs text-[#8E8A81] uppercase">acc</span>
                  </div>
                )}

                <span className="hidden md:inline text-xs text-[#8E8A81] tabular-nums">
                  {typedWordCount}/{refWords.length} words
                </span>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs">
                {blockedKeyNotice && (
                  <span className="text-[#C2410C] font-bold">{blockedKeyNotice}</span>
                )}

                {isPracticeMode && (
                  <button
                    type="button"
                    onClick={() => resetSession()}
                    className={`px-3 py-1.5 rounded border transition-colors flex items-center gap-1.5 cursor-pointer ${
                      darkTheme
                        ? 'border-white/15 text-[#A8A49B] hover:text-white'
                        : 'border-[#1C1C1F]/20 text-[#5E5C56] hover:text-[#1C1C1F]'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>reset</span>
                  </button>
                )}

                {hasStarted && (
                  <button
                    type="button"
                    onClick={() => finishAttempt()}
                    disabled={isSubmitting}
                    className="px-4 py-1.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white border border-[#EA580C] border-b-[3px] border-b-[#7C2D12] active:translate-y-[1px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3 h-3" />
                    <span>{isSubmitting ? 'saving...' : 'finish'}</span>
                  </button>
                )}
              </div>
            </div>

            {submitError && (
              <div className="p-4 border border-[#C2410C]/50 bg-[#C2410C]/10 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                <div className="flex items-center gap-2 text-[#C2410C]">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
                <button
                  onClick={handleRetrySubmit}
                  className="px-3.5 py-1.5 bg-[#C2410C] text-white font-bold cursor-pointer"
                >
                  Retry Save
                </button>
              </div>
            )}

            {/* VIEW 1: OPEN MONKEYTYPE FLOW (NO CARD CONTAINER AROUND THE TEXT!) */}
            {viewMode === 'flow' ? (
              <div
                onClick={focusTypingInput}
                className="relative py-2 cursor-text select-none"
              >
                <textarea
                  ref={inputRef}
                  value={typedText}
                  onChange={handleTextChange}
                  onKeyDown={handleKeyDown}
                  onPaste={(e) => e.preventDefault()}
                  onDrop={(e) => e.preventDefault()}
                  onCopy={(e) => e.preventDefault()}
                  onFocus={focusTypingInput}
                  onBlur={() => setIsFocused(false)}
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-label="Typing input area"
                  className="sr-only pointer-events-none"
                />

                <div
                  ref={flowContainerRef}
                  className={`relative h-56 sm:h-64 pt-1 overflow-hidden font-mono tracking-normal flex flex-wrap content-start gap-x-[0.55em] gap-y-2 ${fontClass} ${
                    !isFocused ? 'blur-[3px] opacity-40 transition-all' : 'transition-all'
                  }`}
                >
                  {refWords.map((refWord, wIdx) => {
                    const typedWord = typedWordSlots[wIdx]
                    const isCompletedWord = wIdx < activeWordIdx
                    const isCurrentWord = wIdx === activeWordIdx
                    const extraChars =
                      typedWord && typedWord.length > refWord.length
                        ? typedWord.slice(refWord.length)
                        : ''

                    const isWordIncorrect =
                      highlightLiveErrors && isCompletedWord && typedWord !== refWord

                    return (
                      <span
                        key={wIdx}
                        ref={isCurrentWord ? activeWordRef : undefined}
                        className={`relative inline-flex items-center ${
                          isWordIncorrect
                            ? 'underline decoration-[#EF4444] decoration-2 underline-offset-4'
                            : ''
                        }`}
                      >
                        {refWord.split('').map((char, cIdx) => {
                          const typedChar = typedWord?.[cIdx]
                          const isCursorHere =
                            isCurrentWord && cIdx === (typedWord?.length || 0)

                          let colorClass = darkTheme ? 'text-[#5A5D66]' : 'text-[#A8A49B]'
                          if (typedChar !== undefined) {
                            if (highlightLiveErrors) {
                              colorClass =
                                typedChar === char
                                  ? darkTheme
                                    ? 'text-[#F7F4EE]'
                                    : 'text-[#1C1C1F]'
                                  : darkTheme
                                    ? 'text-[#F87171]'
                                    : 'text-[#DC2626]'
                            } else {
                              colorClass = darkTheme ? 'text-[#C8C4BA]' : 'text-[#3D3C38]'
                            }
                          }

                          return (
                            <span key={cIdx} className={`relative ${colorClass}`}>
                              {isCursorHere && isFocused && (
                                <span className="absolute -left-[1.5px] top-[12%] h-[78%] w-[2px] bg-[#C2410C] rounded-full animate-caret" />
                              )}
                              {char}
                            </span>
                          )
                        })}

                        {extraChars &&
                          extraChars.split('').map((eChar, eIdx) => (
                            <span
                              key={`extra_${eIdx}`}
                              className={
                                highlightLiveErrors
                                  ? darkTheme
                                    ? 'text-[#EF4444]/85'
                                    : 'text-[#B91C1C]'
                                  : 'text-[#8E8A81]'
                              }
                            >
                              {eChar}
                            </span>
                          ))}

                        {isCurrentWord &&
                          isFocused &&
                          (typedWord?.length || 0) >= refWord.length && (
                            <span className="inline-block ml-[1px] h-[0.95em] w-[2px] bg-[#C2410C] rounded-full animate-caret align-middle" />
                          )}
                      </span>
                    )
                  })}
                </div>

                {!isFocused && !isFinished && (
                  <div
                    onClick={focusTypingInput}
                    className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
                  >
                    <div className="px-5 py-2.5 bg-[#1C1C1F] border border-[#C2410C] text-[#F7F4EE] font-mono text-xs font-semibold flex items-center gap-2">
                      <Keyboard className="w-4 h-4 text-[#C2410C]" />
                      <span>Click to resume focus</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* VIEW 2: ARCHITECTURAL SPLIT-PANE EXAM TERMINAL */
              <div className="space-y-4">
                <div
                  className={`border p-5 sm:p-6 max-h-60 overflow-y-auto select-none font-mono leading-relaxed ${
                    fontSize === 'sm' ? 'text-base' : fontSize === 'lg' ? 'text-xl' : 'text-lg'
                  } ${
                    darkTheme
                      ? 'bg-[#1C1C1F] border-white/15 text-[#E6E2D8]'
                      : 'bg-[#FCFBF8] border-[#1C1C1F]/20 text-[#1C1C1F]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-current/10 font-mono text-[10px] uppercase tracking-widest opacity-60">
                    <span>Reference Sheet</span>
                    <span>
                      Word {Math.min(refWords.length, activeWordIdx + 1)} / {refWords.length}
                    </span>
                  </div>
                  <p className="flex flex-wrap gap-x-2 gap-y-1">
                    {refWords.map((word, wIdx) => {
                      const typedWord = typedWordSlots[wIdx]
                      const isCurrent = wIdx === activeWordIdx
                      const isCompleted = wIdx < activeWordIdx

                      let cls = ''
                      if (isCurrent) {
                        cls = darkTheme
                          ? 'bg-[#C2410C]/25 text-white px-1'
                          : 'bg-[#C2410C]/15 text-[#1C1C1F] px-1 font-bold'
                      } else if (isCompleted) {
                        if (highlightLiveErrors) {
                          cls = typedWord === word ? 'text-emerald-500' : 'text-[#C2410C] underline'
                        } else {
                          cls = 'opacity-45'
                        }
                      }

                      return (
                        <span key={wIdx} className={cls}>
                          {word}
                        </span>
                      )
                    })}
                  </p>
                </div>

                <textarea
                  ref={inputRef}
                  value={typedText}
                  onChange={handleTextChange}
                  onKeyDown={handleKeyDown}
                  onPaste={(e) => e.preventDefault()}
                  onDrop={(e) => e.preventDefault()}
                  onCopy={(e) => e.preventDefault()}
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  rows={6}
                  placeholder="Begin typing passage word-for-word..."
                  className={`w-full border p-5 font-mono focus:outline-none focus:border-[#C2410C] resize-none ${
                    fontSize === 'sm' ? 'text-base' : fontSize === 'lg' ? 'text-xl' : 'text-lg'
                  } ${
                    darkTheme
                      ? 'bg-[#111214] border-white/15 text-white placeholder-[#5A5D66]'
                      : 'bg-white border-[#1C1C1F]/20 text-[#1C1C1F] placeholder-[#A8A49B]'
                  }`}
                />
              </div>
            )}

            {/* Quiet Bottom Instrumentation Footer */}
            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] ${
                darkTheme ? 'border-white/10 text-[#6F6C65]' : 'border-[#1C1C1F]/10 text-[#78746C]'
              }`}
            >
              <div className="flex items-center gap-5">
                {!hasStarted && (
                  <span className="text-[#C2410C] font-semibold">
                    awaiting first keystroke to start clock
                  </span>
                )}
                <span>keys: {typedText.length}</span>
                <span>backspaces: {backspaceCount}</span>
                {!highlightLiveErrors && (
                  <span className="text-[#C2410C]">blind exam mode</span>
                )}
              </div>
              {isPracticeMode && (
                <span>
                  <kbd className="px-1.5 py-0.5 border border-current/25">tab</kbd> +{' '}
                  <kbd className="px-1.5 py-0.5 border border-current/25">enter</kbd> restart
                </span>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
