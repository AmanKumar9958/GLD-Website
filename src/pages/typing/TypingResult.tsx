import React, { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ArrowUpRight,
  FileText,
} from 'lucide-react'
import {
  fetchTypingAttemptDetails,
  fetchStudentTypingAttempts,
  isTypingAttemptAccessGranted,
  grantTypingAttemptAccess,
} from '../../services/typingService'
import { TypingAttempt, TypingTest, DiffTokenStatus } from '../../types/typing'
import { TypingSpeedChart } from '../../components/typing/TypingSpeedChart'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export const TypingResult: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const { isDark } = useTheme()

  const [attempt, setAttempt] = useState<TypingAttempt | null>(null)
  const [test, setTest] = useState<TypingTest | null>(null)
  const [allAttempts, setAllAttempts] = useState<TypingAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [accessDeniedReason, setAccessDeniedReason] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<'diff' | 'history'>('diff')
  const [tokenFilter, setTokenFilter] = useState<'all' | 'mistakes' | DiffTokenStatus>('all')
  const [showRawTyped, setShowRawTyped] = useState(false)

  useEffect(() => {
    if (!attemptId) {
      navigate('/typing-tests', { replace: true })
      return
    }

    if (!isTypingAttemptAccessGranted(attemptId)) {
      setAccessDeniedReason(
        'Direct URL access across windows is restricted. Open your typing report directly from the Examination Logbook.'
      )
      setIsLoading(false)
      return
    }

    if (authLoading) return

    if (!user) {
      setAccessDeniedReason('Please sign in to inspect your typing evaluation dossier.')
      setIsLoading(false)
      return
    }

    async function load() {
      try {
        setIsLoading(true)
        const data = await fetchTypingAttemptDetails(attemptId!)
        if (!user || data.attempt.user_id !== user.id) {
          setAccessDeniedReason('Access Denied. This typing record belongs to another candidate.')
          return
        }

        setAttempt(data.attempt)
        setTest(data.test)

        try {
          const studentAttempts = await fetchStudentTypingAttempts(user.id)
          const forThisTest = studentAttempts
            .filter((a) => a.typing_test_id === data.attempt.typing_test_id)
            .sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime())
          setAllAttempts(forThisTest)
        } catch (err) {
          console.error('Failed to load typing attempt history:', err)
        }

        if (data.attempt.passed) {
          confetti({ particleCount: 65, spread: 60, origin: { y: 0.6 } })
        }
      } catch (err) {
        console.error('Failed to load typing result:', err)
        setAccessDeniedReason('Unable to load typing attempt details.')
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [attemptId, user, authLoading, navigate])

  const filteredTokens = useMemo(() => {
    const tokens = attempt?.mistake_breakdown || []
    if (tokenFilter === 'all') return tokens
    if (tokenFilter === 'mistakes') return tokens.filter((t) => t.status !== 'exact')
    return tokens.filter((t) => t.status === tokenFilter)
  }, [attempt, tokenFilter])

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}m ${s}s`
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] pt-16 pb-20 animate-pulse">
        {/* Dark Telemetry Dossier Header Skeleton */}
        <section className="bg-[#141416] border-b border-white/10 py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#26262A]" />
                <div className="space-y-2">
                  <div className="h-3.5 w-32 rounded bg-[#26262A]" />
                  <div className="h-7 w-56 sm:w-80 rounded bg-[#26262A]" />
                </div>
              </div>
              <div className="h-10 w-32 rounded-lg bg-[#26262A]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 grid grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 w-16 rounded bg-[#26262A]" />
                    <div className="h-10 w-24 rounded bg-[#26262A]" />
                  </div>
                ))}
              </div>
              <div className="lg:col-span-8 h-44 rounded-lg bg-[#1C1C1F] border border-white/10" />
            </div>
          </div>
        </section>

        {/* Diff Body Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
          <div className="h-9 w-64 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl p-6 space-y-3">
            <div className="h-4 w-full rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="h-4 w-11/12 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="h-4 w-4/5 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
          </div>
        </div>
      </div>
    )
  }

  if (accessDeniedReason || !attempt || !test) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] pt-24 pb-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#C2410C] dark:text-[#FB923C] mx-auto" strokeWidth={1.5} />
          <h2 className="font-heading font-semibold text-xl text-[#18181B] dark:text-[#EFECE6]">Dossier restricted</h2>
          <p className="text-xs text-[#52504A] dark:text-[#A6A29A] leading-relaxed font-mono">{accessDeniedReason}</p>
          <button
            onClick={() => navigate('/typing-tests')}
            className="w-full h-10 rounded-lg bg-[#18181B] text-[#F7F4EE] font-mono text-xs font-medium cursor-pointer"
          >
            Return to typing directory
          </button>
        </div>
      </div>
    )
  }

  const totalErrorUnits = Number((attempt.full_mistakes + 0.5 * attempt.half_mistakes).toFixed(1))

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20">
      {/* ── DARK INK TELEMETRY DOSSIER HEADER ── */}
      <section className="bg-[#141416] text-[#EFECE6] border-b border-white/10 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-start gap-3.5">
              <button
                onClick={() => navigate('/typing-tests')}
                className="p-2 rounded-lg border border-white/15 text-[#A6A29A] hover:text-white cursor-pointer mt-0.5"
                title="Back to typing directory"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <div>
                <div className="flex items-center gap-3 flex-wrap font-mono text-xs">
                  <span className="text-[#A6A29A]">{test.category}</span>
                  <span className="text-white/25">/</span>
                  {attempt.passed ? (
                    <span className="inline-flex items-center gap-1 text-[#4CC38A] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Qualified cutoff
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#C2410C] dark:text-[#FB923C] font-medium">
                      <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> Below cutoff
                    </span>
                  )}
                </div>
                <h1 className="font-heading font-semibold text-2xl sm:text-3xl tracking-tight mt-1">
                  {test.title}
                </h1>
              </div>
            </div>

            <button
              onClick={() => navigate(`/typing-tests/arena/${test.id}`)}
              className="h-10 px-4 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white font-mono text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Retake test</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 grid grid-cols-2 gap-x-6 gap-y-6 font-mono tabular-nums">
              <div>
                <span className="block text-xs text-[#858179]">
                  Net speed
                </span>
                <div className="text-5xl font-semibold text-[#D97706] mt-1">
                  {attempt.net_wpm}
                </div>
                <span className="text-xs text-[#858179]">target {test.target_wpm} wpm</span>
              </div>

              <div>
                <span className="block text-xs text-[#858179]">
                  Accuracy
                </span>
                <div className="text-5xl font-semibold text-[#EFECE6] mt-1">
                  {attempt.accuracy_percentage}%
                </div>
                <span className="text-xs text-[#858179]">
                  word acc {attempt.word_accuracy_percentage}%
                </span>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className="block text-xs text-[#858179]">
                  Gross / KDPH
                </span>
                <div className="text-lg font-medium text-[#EFECE6] mt-0.5">
                  {attempt.gross_wpm} <span className="text-xs text-[#858179]">/ {attempt.kdph}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className="block text-xs text-[#858179]">
                  Error % / clock
                </span>
                <div className="text-lg font-medium mt-0.5">
                  <span
                    className={
                      attempt.error_percentage <= test.max_error_percentage
                        ? 'text-[#4CC38A]'
                        : 'text-[#C2410C] dark:text-[#FB923C]'
                    }
                  >
                    {attempt.error_percentage}%
                  </span>{' '}
                  <span className="text-xs text-[#858179]">/ {formatDuration(attempt.time_taken_seconds)}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <TypingSpeedChart
                timeline={attempt.wpm_timeline || []}
                targetWpm={test.target_wpm}
                dark={isDark}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── PROOFREADER SHEET & HISTORY LEDGER ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border border-[#18181B]/12 dark:border-white/12 rounded-xl bg-[#FCFBF8] dark:bg-[#1C1C1F] divide-y sm:divide-y-0 sm:divide-x divide-[#18181B]/10 font-mono tabular-nums">
          {[
            { label: 'Total keys', val: attempt.total_keystrokes },
            { label: 'Correct keys', val: attempt.correct_keystrokes },
            { label: 'Wrong keys', val: attempt.incorrect_keystrokes },
            { label: 'Backspaces', val: attempt.backspace_count },
            { label: 'Full mistakes', val: attempt.full_mistakes, highlight: 'text-[#B91C1C] dark:text-[#F87171]' },
            { label: 'Half (0.5×)', val: attempt.half_mistakes, highlight: 'text-[#B45309] dark:text-[#F59E0B]' },
            { label: 'Penalty units', val: totalErrorUnits },
          ].map((stat) => (
            <div key={stat.label} className="p-4">
              <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                {stat.label}
              </span>
              <span className={`text-xl font-semibold mt-1 block ${stat.highlight || 'text-[#18181B] dark:text-[#EFECE6]'}`}>
                {stat.val}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#18181B]/12 dark:border-white/12">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('diff')}
              className={`relative pb-3 text-sm font-medium cursor-pointer ${
                activeTab === 'diff' ? 'text-[#18181B] dark:text-[#EFECE6]' : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
              }`}
            >
              Word-by-word proof sheet
              {activeTab === 'diff' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#C2410C]" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`relative pb-3 text-sm font-medium cursor-pointer ${
                activeTab === 'history' ? 'text-[#18181B] dark:text-[#EFECE6]' : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
              }`}
            >
              Previous attempts ({allAttempts.length})
              {activeTab === 'history' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#C2410C]" />
              )}
            </button>
          </div>

          {activeTab === 'diff' && (
            <button
              onClick={() => setShowRawTyped((s) => !s)}
              className="pb-3 font-mono text-xs font-medium text-[#52504A] dark:text-[#A6A29A] hover:text-[#C2410C] dark:text-[#FB923C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{showRawTyped ? 'Hide raw transcript' : 'Show raw transcript'}</span>
            </button>
          )}
        </div>

        {activeTab === 'diff' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <div className="flex flex-wrap items-center gap-4">
                {[
                  { key: 'all', label: `All (${attempt.mistake_breakdown?.length || 0})` },
                  { key: 'mistakes', label: 'Mistakes only' },
                  { key: 'full', label: 'Full' },
                  { key: 'half', label: `Half (${attempt.half_mistakes})` },
                  { key: 'omitted', label: `Omitted (${attempt.omitted_words})` },
                  { key: 'extra', label: `Extra (${attempt.extra_words})` },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    onClick={() => setTokenFilter(pill.key as any)}
                    className={`cursor-pointer transition-colors ${
                      tokenFilter === pill.key
                        ? 'text-[#C2410C] dark:text-[#FB923C] font-semibold underline underline-offset-4'
                        : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs text-[#52504A] dark:text-[#A6A29A]">
                <span>
                  <span className="inline-block w-2.5 h-[2px] bg-[#C2410C] align-middle mr-1" /> Full
                </span>
                <span>
                  <span className="inline-block w-2.5 h-[2px] bg-[#B45309] align-middle mr-1" /> Half
                </span>
                <span>
                  <span className="inline-block w-2.5 h-[2px] border-b border-dashed border-[#C2410C] align-middle mr-1" /> Omitted
                </span>
              </div>
            </div>

            {filteredTokens.length === 0 ? (
              <div className="p-10 bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl text-center font-mono text-xs text-[#52504A] dark:text-[#A6A29A]">
                Zero tokens match this filter.
              </div>
            ) : (
              <div className="p-6 sm:p-8 bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl font-mono text-sm sm:text-base leading-[2.2] flex flex-wrap gap-x-2.5 gap-y-2">
                {filteredTokens.map((tok, idx) => {
                  if (tok.status === 'exact') {
                    return (
                      <span key={idx} className="text-[#52504A] dark:text-[#A6A29A]">
                        {tok.expected}
                      </span>
                    )
                  }
                  if (tok.status === 'half') {
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="inline-flex items-baseline gap-1.5 px-1.5 bg-[#FDF8F2] dark:bg-[#C2410C]/15 border-b-2 border-[#B45309]"
                      >
                        <span className="line-through text-[#B45309] dark:text-[#F59E0B]">{tok.typed}</span>
                        <span className="text-[#15803D] dark:text-[#4CC38A] font-semibold">{tok.expected}</span>
                        <sup className="text-[10px] font-semibold text-[#B45309] dark:text-[#F59E0B]">½</sup>
                      </span>
                    )
                  }
                  if (tok.status === 'omitted') {
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="px-1.5 bg-[#FEF2F2] border-b-2 border-dashed border-[#B91C1C] text-[#B91C1C] dark:text-[#F87171]"
                      >
                        [omit: {tok.expected}]
                      </span>
                    )
                  }
                  if (tok.status === 'extra') {
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="px-1.5 bg-purple-50 border-b border-purple-700 text-purple-800 line-through"
                      >
                        +{tok.typed}
                      </span>
                    )
                  }
                  return (
                    <span
                      key={idx}
                      title={tok.reason}
                      className="inline-flex items-baseline gap-1.5 px-1.5 bg-[#FEF2F2] border-b-2 border-[#B91C1C]"
                    >
                      <span className="line-through text-[#B91C1C] dark:text-[#F87171]">{tok.typed}</span>
                      <span className="text-[#15803D] dark:text-[#4CC38A] font-semibold">{tok.expected}</span>
                    </span>
                  )
                })}
              </div>
            )}

            {showRawTyped && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl">
                  <span className="block font-mono text-xs text-[#736E66] dark:text-[#858179] mb-2">
                    Original specimen text
                  </span>
                  <p className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] leading-relaxed whitespace-pre-wrap">
                    {test.passage_text}
                  </p>
                </div>
                <div className="p-5 bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#C2410C]/30 rounded-xl">
                  <span className="block font-mono text-xs text-[#C2410C] dark:text-[#FB923C] mb-2">
                    Your raw transcript
                  </span>
                  <p className="font-mono text-xs text-[#18181B] dark:text-[#EFECE6] leading-relaxed whitespace-pre-wrap">
                    {attempt.typed_text || '(empty)'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="overflow-x-auto bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/12 dark:border-white/12 rounded-xl">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[#18181B]/10 dark:border-white/10 bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A]">
                  <th className="py-3 px-4 font-medium">#</th>
                  <th className="py-3 px-4 font-medium">Net WPM</th>
                  <th className="py-3 px-4 font-medium">Gross / KDPH</th>
                  <th className="py-3 px-4 font-medium">Accuracy</th>
                  <th className="py-3 px-4 font-medium">Mistakes (F/H)</th>
                  <th className="py-3 px-4 font-medium">Verdict</th>
                  <th className="py-3 px-4 font-medium">Submitted</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18181B]/10">
                {allAttempts.map((att, idx) => {
                  const isCurrent = att.id === attempt.id
                  return (
                    <tr key={att.id} className={isCurrent ? 'bg-[#FDF8F2] dark:bg-[#C2410C]/15' : 'hover:bg-[#F7F4EE] dark:bg-[#141416]'}>
                      <td className="py-3.5 px-4 font-medium">
                        #{idx + 1}
                        {isCurrent && (
                          <span className="ml-2 text-xs text-[#C2410C] dark:text-[#FB923C]">current</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#C2410C] dark:text-[#FB923C]">{att.net_wpm} WPM</td>
                      <td className="py-3.5 px-4 text-[#52504A] dark:text-[#A6A29A]">
                        {att.gross_wpm} / {att.kdph}
                      </td>
                      <td className="py-3.5 px-4 font-medium">{att.accuracy_percentage}%</td>
                      <td className="py-3.5 px-4">
                        <span className="text-[#B91C1C] dark:text-[#F87171] font-medium">{att.full_mistakes}F</span> /{' '}
                        <span className="text-[#B45309] dark:text-[#F59E0B] font-medium">{att.half_mistakes}H</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={att.passed ? 'text-[#15803D] dark:text-[#4CC38A] font-medium' : 'text-[#C2410C] dark:text-[#FB923C] font-medium'}>
                          {att.passed ? 'Qualified' : 'Below cutoff'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#52504A] dark:text-[#A6A29A]">
                        {new Date(att.submitted_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isCurrent && (
                          <button
                            onClick={() => {
                              grantTypingAttemptAccess(att.id)
                              navigate(`/typing-tests/result/${att.id}`)
                            }}
                            className="inline-flex items-center gap-0.5 font-medium underline decoration-[#18181B]/25 hover:text-[#C2410C] dark:text-[#FB923C] cursor-pointer"
                          >
                            Inspect <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
