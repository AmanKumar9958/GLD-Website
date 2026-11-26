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

export const TypingResult: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()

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
      <div className="min-h-screen bg-[#1A1B1E] flex flex-col items-center justify-center gap-3 text-[#A8A49B]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-[#D94E1F] rounded-full animate-spin" />
        <p className="font-mono text-xs uppercase tracking-widest">Compiling Evaluation Dossier...</p>
      </div>
    )
  }

  if (accessDeniedReason || !attempt || !test) {
    return (
      <div className="min-h-screen bg-[#F5F3EE] pt-28 pb-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#FAF9F5] border border-[#141517]/20 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#D94E1F] mx-auto" />
          <h2 className="font-heading font-extrabold text-xl text-[#141517]">Dossier Restricted</h2>
          <p className="text-xs text-[#5E5C56] leading-relaxed font-mono">{accessDeniedReason}</p>
          <button
            onClick={() => navigate('/typing-tests')}
            className="w-full py-3 bg-[#141517] text-[#F5F3EE] font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Return to Typing Directory
          </button>
        </div>
      </div>
    )
  }

  const totalErrorUnits = Number((attempt.full_mistakes + 0.5 * attempt.half_mistakes).toFixed(1))

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#141517] pt-20 sm:pt-24 pb-20">
      {/* ── DARK INK TELEMETRY DOSSIER HEADER (Architectural Hairlines, Zero Box Clutter) ── */}
      <section className="bg-[#1A1B1E] text-[#F5F3EE] border-b border-black py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top Dossier Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-start gap-4">
              <button
                onClick={() => navigate('/typing-tests')}
                className="p-2 border border-white/15 text-[#A8A49B] hover:text-white cursor-pointer mt-0.5"
                title="Back to Typing Directory"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <div className="flex items-center gap-3 flex-wrap font-mono text-[11px] uppercase tracking-wider">
                  <span className="text-[#9A968E]">{test.category}</span>
                  <span className="text-white/25">/</span>
                  {attempt.passed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Qualified Cutoff
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#D94E1F] font-bold">
                      <XCircle className="w-3.5 h-3.5" /> Below Cutoff
                    </span>
                  )}
                </div>
                <h1 className="font-heading font-extrabold text-2xl sm:text-3xl tracking-tight mt-1">
                  {test.title}
                </h1>
              </div>
            </div>

            <button
              onClick={() => navigate(`/typing-tests/arena/${test.id}`)}
              className="px-5 py-2.5 rounded-lg bg-[#D94E1F] hover:bg-[#E55828] text-white border border-[#F0683A] border-b-[3px] border-b-[#9E320F] active:translate-y-[1px] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Test</span>
            </button>
          </div>

          {/* Primary Metrics Strip + Speed Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 grid grid-cols-2 gap-x-6 gap-y-6 font-mono">
              <div>
                <span className="block text-[10px] uppercase tracking-widest text-[#8E8A81]">
                  Net Speed
                </span>
                <div className="text-5xl font-bold text-[#D94E1F] tabular-nums mt-1">
                  {attempt.net_wpm}
                </div>
                <span className="text-[11px] text-[#7D7970]">target {test.target_wpm} wpm</span>
              </div>

              <div>
                <span className="block text-[10px] uppercase tracking-widest text-[#8E8A81]">
                  Accuracy
                </span>
                <div className="text-5xl font-bold text-[#F5F3EE] tabular-nums mt-1">
                  {attempt.accuracy_percentage}%
                </div>
                <span className="text-[11px] text-[#7D7970]">
                  word acc {attempt.word_accuracy_percentage}%
                </span>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className="block text-[10px] uppercase tracking-widest text-[#8E8A81]">
                  Gross / KDPH
                </span>
                <div className="text-xl font-bold text-[#E6E2D8] tabular-nums mt-0.5">
                  {attempt.gross_wpm} <span className="text-xs text-[#7D7970]">/ {attempt.kdph}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <span className="block text-[10px] uppercase tracking-widest text-[#8E8A81]">
                  Error % / Clock
                </span>
                <div className="text-xl font-bold tabular-nums mt-0.5">
                  <span
                    className={
                      attempt.error_percentage <= test.max_error_percentage
                        ? 'text-emerald-400'
                        : 'text-[#D94E1F]'
                    }
                  >
                    {attempt.error_percentage}%
                  </span>{' '}
                  <span className="text-xs text-[#7D7970]">/ {formatDuration(attempt.time_taken_seconds)}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <TypingSpeedChart
                timeline={attempt.wpm_timeline || []}
                targetWpm={test.target_wpm}
                dark={true}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── PROOFREADER SHEET & HISTORY LEDGER ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Continuous Horizontal Telemetry Ledger */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border border-[#141517]/15 bg-[#FAF9F5] divide-y sm:divide-y-0 sm:divide-x divide-[#141517]/12 font-mono">
          {[
            { label: 'Total Keys', val: attempt.total_keystrokes },
            { label: 'Correct Keys', val: attempt.correct_keystrokes },
            { label: 'Wrong Keys', val: attempt.incorrect_keystrokes },
            { label: 'Backspaces', val: attempt.backspace_count },
            { label: 'Full Mistakes', val: attempt.full_mistakes, highlight: 'text-[#B83A10]' },
            { label: 'Half (0.5×)', val: attempt.half_mistakes, highlight: 'text-amber-700' },
            { label: 'Penalty Units', val: totalErrorUnits },
          ].map((stat) => (
            <div key={stat.label} className="p-4">
              <span className="block text-[10px] uppercase tracking-wider text-[#78746C]">
                {stat.label}
              </span>
              <span className={`text-xl font-bold tabular-nums mt-1 block ${stat.highlight || 'text-[#141517]'}`}>
                {stat.val}
              </span>
            </div>
          ))}
        </div>

        {/* Underline Tabs */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141517]/15">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('diff')}
              className={`relative pb-3 text-sm font-semibold cursor-pointer ${
                activeTab === 'diff' ? 'text-[#141517]' : 'text-[#6E6B64] hover:text-[#141517]'
              }`}
            >
              Word-by-Word Proof Sheet
              {activeTab === 'diff' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#D94E1F]" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`relative pb-3 text-sm font-semibold cursor-pointer ${
                activeTab === 'history' ? 'text-[#141517]' : 'text-[#6E6B64] hover:text-[#141517]'
              }`}
            >
              Previous Attempts ({allAttempts.length})
              {activeTab === 'history' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#D94E1F]" />
              )}
            </button>
          </div>

          {activeTab === 'diff' && (
            <button
              onClick={() => setShowRawTyped((s) => !s)}
              className="pb-3 font-mono text-xs font-semibold text-[#5E5C56] hover:text-[#D94E1F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{showRawTyped ? 'Hide Raw Transcript' : 'Show Raw Transcript'}</span>
            </button>
          )}
        </div>

        {activeTab === 'diff' && (
          <div className="space-y-5">
            {/* Filter Line */}
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <div className="flex flex-wrap items-center gap-4">
                {[
                  { key: 'all', label: `All (${attempt.mistake_breakdown?.length || 0})` },
                  { key: 'mistakes', label: 'Mistakes Only' },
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
                        ? 'text-[#D94E1F] font-bold underline underline-offset-4'
                        : 'text-[#6E6B64] hover:text-[#141517]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-[11px] text-[#6E6B64]">
                <span>
                  <span className="inline-block w-2.5 h-[2px] bg-[#D94E1F] align-middle mr-1" /> Full
                </span>
                <span>
                  <span className="inline-block w-2.5 h-[2px] bg-amber-600 align-middle mr-1" /> Half
                </span>
                <span>
                  <span className="inline-block w-2.5 h-[2px] border-b border-dashed border-[#D94E1F] align-middle mr-1" /> Omitted
                </span>
              </div>
            </div>

            {filteredTokens.length === 0 ? (
              <div className="p-10 bg-[#FAF9F5] border border-[#141517]/15 text-center font-mono text-xs text-[#6E6B64]">
                Zero tokens match this filter.
              </div>
            ) : (
              <div className="p-6 sm:p-8 bg-[#FAF9F5] border border-[#141517]/15 font-mono text-sm sm:text-base leading-[2.2] flex flex-wrap gap-x-2.5 gap-y-2">
                {filteredTokens.map((tok, idx) => {
                  if (tok.status === 'exact') {
                    return (
                      <span key={idx} className="text-[#3C3A36]">
                        {tok.expected}
                      </span>
                    )
                  }
                  if (tok.status === 'half') {
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="inline-flex items-baseline gap-1.5 px-1.5 bg-amber-500/10 border-b-2 border-amber-600"
                      >
                        <span className="line-through text-amber-800">{tok.typed}</span>
                        <span className="text-emerald-800 font-bold">{tok.expected}</span>
                        <sup className="text-[10px] font-bold text-amber-800">½</sup>
                      </span>
                    )
                  }
                  if (tok.status === 'omitted') {
                    return (
                      <span
                        key={idx}
                        title={tok.reason}
                        className="px-1.5 bg-[#D94E1F]/10 border-b-2 border-dashed border-[#D94E1F] text-[#B83A10]"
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
                        className="px-1.5 bg-purple-500/10 border-b border-purple-700 text-purple-800 line-through"
                      >
                        +{tok.typed}
                      </span>
                    )
                  }
                  return (
                    <span
                      key={idx}
                      title={tok.reason}
                      className="inline-flex items-baseline gap-1.5 px-1.5 bg-[#D94E1F]/10 border-b-2 border-[#D94E1F]"
                    >
                      <span className="line-through text-[#B83A10]">{tok.typed}</span>
                      <span className="text-emerald-800 font-bold">{tok.expected}</span>
                    </span>
                  )
                })}
              </div>
            )}

            {showRawTyped && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-[#FAF9F5] border border-[#141517]/15">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#78746C] mb-2">
                    Original Specimen Text
                  </span>
                  <p className="font-mono text-xs text-[#3C3A36] leading-relaxed whitespace-pre-wrap">
                    {test.passage_text}
                  </p>
                </div>
                <div className="p-5 bg-[#FAF9F5] border border-[#D94E1F]/30">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[#B83A10] mb-2">
                    Your Raw Transcript
                  </span>
                  <p className="font-mono text-xs text-[#141517] leading-relaxed whitespace-pre-wrap">
                    {attempt.typed_text || '(empty)'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="overflow-x-auto bg-[#FAF9F5] border border-[#141517]/15">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#141517]/15 bg-[#EFECE4] text-[10px] uppercase tracking-wider text-[#6E6B64]">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Net WPM</th>
                  <th className="py-3 px-4">Gross / KDPH</th>
                  <th className="py-3 px-4">Accuracy</th>
                  <th className="py-3 px-4">Mistakes (F/H)</th>
                  <th className="py-3 px-4">Verdict</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141517]/10">
                {allAttempts.map((att, idx) => {
                  const isCurrent = att.id === attempt.id
                  return (
                    <tr key={att.id} className={isCurrent ? 'bg-[#D94E1F]/5' : 'hover:bg-white'}>
                      <td className="py-3.5 px-4 font-bold">
                        #{idx + 1}
                        {isCurrent && (
                          <span className="ml-2 text-[10px] uppercase text-[#D94E1F]">current</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#D94E1F]">{att.net_wpm} WPM</td>
                      <td className="py-3.5 px-4 text-[#4E4C47]">
                        {att.gross_wpm} / {att.kdph}
                      </td>
                      <td className="py-3.5 px-4 font-bold">{att.accuracy_percentage}%</td>
                      <td className="py-3.5 px-4">
                        <span className="text-[#B83A10] font-bold">{att.full_mistakes}F</span> /{' '}
                        <span className="text-amber-700 font-bold">{att.half_mistakes}H</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={att.passed ? 'text-emerald-800 font-bold' : 'text-[#B83A10] font-bold'}>
                          {att.passed ? 'Qualified' : 'Below Cutoff'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#6E6B64]">
                        {new Date(att.submitted_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isCurrent && (
                          <button
                            onClick={() => {
                              grantTypingAttemptAccess(att.id)
                              navigate(`/typing-tests/result/${att.id}`)
                            }}
                            className="inline-flex items-center gap-0.5 font-bold underline decoration-[#141517]/25 hover:text-[#D94E1F] cursor-pointer"
                          >
                            Inspect <ArrowUpRight className="w-3 h-3" />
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
