import React, { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Check,
  X,
  Lightbulb,
  ShieldAlert,
  History,
  ChevronRight,
  Target
} from 'lucide-react'
import { fetchAttemptDetails, isAttemptAccessGranted, fetchStudentAttempts, grantAttemptAccess } from '../../services/testService'
import { MockTest, TestQuestion, TestAttempt } from '../../types/test'
import { useAuth } from '../../context/AuthContext'

export const TestResult: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()

  const [attempt, setAttempt] = useState<TestAttempt | null>(null)
  const [test, setTest] = useState<MockTest | null>(null)
  const [questions, setQuestions] = useState<TestQuestion[]>([])
  const [allAttempts, setAllAttempts] = useState<TestAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [accessDeniedReason, setAccessDeniedReason] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState<'analysis' | 'solutions'>('analysis')
  const [solutionFilter, setSolutionFilter] = useState<'all' | 'correct' | 'incorrect' | 'unattempted'>('all')
  const [solutionSectionFilter, setSolutionSectionFilter] = useState('All')

  // Anti-Copy and Content Protection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'u', 'p', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i')) {
        e.preventDefault()
      }
    }
    const preventContext = (e: MouseEvent) => e.preventDefault()
    const preventCopy = (e: ClipboardEvent) => e.preventDefault()

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('contextmenu', preventContext)
    window.addEventListener('copy', preventCopy)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('contextmenu', preventContext)
      window.removeEventListener('copy', preventCopy)
    }
  }, [])

  useEffect(() => {
    if (!attemptId) {
      navigate('/tests', { replace: true })
      return
    }

    if (!isAttemptAccessGranted(attemptId)) {
      setAccessDeniedReason(
        'Direct URL access is blocked to protect test integrity and prevent question sharing. Please open your results directly from the Examination History section.'
      )
      setIsLoading(false)
      return
    }

    if (authLoading) return

    if (!user) {
      setAccessDeniedReason('Please sign in to your student account to view this examination attempt.')
      setIsLoading(false)
      return
    }

    async function load() {
      try {
        setIsLoading(true)
        const data = await fetchAttemptDetails(attemptId!)

        if (!user || data.attempt.user_id !== user.id) {
          setAccessDeniedReason('Access denied. You do not have permission to view another student attempt.')
          return
        }

        setAttempt(data.attempt)
        setTest(data.test)
        setQuestions(data.questions)

        try {
          const userAttempts = await fetchStudentAttempts(user.id)
          const testAttempts = userAttempts
            .filter((a) => a.test_id === data.attempt.test_id)
            .sort((a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime())
          setAllAttempts(testAttempts)
        } catch (attErr) {
          console.error('Failed to load all student attempts for test:', attErr)
        }

        const pct = (data.attempt.score / data.attempt.total_marks) * 100
        if (pct >= 40) {
          confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.6 },
          })
        }
      } catch (err) {
        console.error('Failed to load attempt details:', err)
        setAccessDeniedReason('Unable to load attempt details.')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [attemptId, user, authLoading, navigate])

  const sections = useMemo(() => {
    const set = new Set(['All'])
    questions.forEach((q) => set.add(q.section_name || 'General'))
    return Array.from(set)
  }, [questions])

  const sectionAnalytics = useMemo(() => {
    if (!attempt || !questions.length) return []

    const map: Record<string, { total: number; attempted: number; correct: number; incorrect: number; marks: number }> = {}

    questions.forEach((q) => {
      const sec = q.section_name || 'General'
      if (!map[sec]) {
        map[sec] = { total: 0, attempted: 0, correct: 0, incorrect: 0, marks: 0 }
      }
      map[sec].total++

      const ans = (attempt.answers || []).find((a) => a.question_id === q.id)
      if (ans && ans.selected_option_index !== null && ans.selected_option_index !== undefined) {
        map[sec].attempted++
        if (ans.is_correct) {
          map[sec].correct++
          map[sec].marks += ans.marks_awarded ?? (test?.positive_marks || 1)
        } else {
          map[sec].incorrect++
          map[sec].marks += ans.marks_awarded ?? -(test?.negative_marks || 0.25)
        }
      }
    })

    return Object.entries(map).map(([name, data]) => ({
      name,
      ...data,
      marks: Number(data.marks.toFixed(2)),
    }))
  }, [attempt, questions, test])

  const filteredSolutionQuestions = useMemo(() => {
    if (!attempt) return []

    return questions.filter((q) => {
      const ans = (attempt.answers || []).find((a) => a.question_id === q.id)
      const isAttempted = ans && ans.selected_option_index !== null && ans.selected_option_index !== undefined

      if (solutionSectionFilter !== 'All' && (q.section_name || 'General') !== solutionSectionFilter) {
        return false
      }

      if (solutionFilter === 'correct') return Boolean(ans?.is_correct)
      if (solutionFilter === 'incorrect') return isAttempted && !ans?.is_correct
      if (solutionFilter === 'unattempted') return !isAttempted
      return true
    })
  }, [questions, attempt, solutionFilter, solutionSectionFilter])

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}m ${s}s`
  }

  if (accessDeniedReason) {
    return (
      <div className="pt-24 pb-20 min-h-screen bg-[#F7F4EE] dark:bg-[#141416] flex items-center justify-center p-4">
        <div className="academic-card max-w-md w-full p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] dark:bg-[#B91C1C]/15 text-[#B91C1C] dark:text-[#F87171] flex items-center justify-center mx-auto border border-[#B91C1C]/20">
            <ShieldAlert className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-xl text-[#18181B] dark:text-[#EFECE6]">Access restricted</h2>
            <p className="text-xs sm:text-sm text-[#52504A] dark:text-[#A6A29A] mt-2 leading-relaxed">{accessDeniedReason}</p>
          </div>
          <button
            onClick={() => navigate('/tests')}
            className="w-full h-10 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] text-xs font-medium transition-colors cursor-pointer"
          >
            Go to mock tests
          </button>
        </div>
      </div>
    )
  }

  if (isLoading || !attempt || !test) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] pt-16 pb-20 animate-pulse">
        {/* Header Skeleton */}
        <section className="py-8 bg-[#FCFBF8] dark:bg-[#1C1C1F] border-b border-[#18181B]/10 dark:border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] shrink-0" />
              <div className="space-y-2">
                <div className="h-3.5 w-36 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                <div className="h-7 w-64 sm:w-80 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              </div>
            </div>
            <div className="h-10 w-40 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* 4 KPI Score Cards Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="academic-card p-5 space-y-2.5">
                <div className="h-3 w-20 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                <div className="h-8 w-24 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                <div className="h-3 w-16 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              </div>
            ))}
          </div>

          {/* Analysis Table Skeleton */}
          <div className="academic-card p-6 space-y-4">
            <div className="flex gap-4 border-b border-[#18181B]/10 dark:border-white/10 pb-3">
              <div className="h-5 w-28 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              <div className="h-5 w-28 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            </div>
            {[1, 2, 3].map((r) => (
              <div key={r} className="h-10 w-full rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const attemptedCount = attempt.correct_count + attempt.incorrect_count
  const scorePct = ((attempt.score / attempt.total_marks) * 100).toFixed(1)
  const currentAttemptIndex = allAttempts.findIndex((a) => a.id === attempt.id)
  const currentAttemptNumber = currentAttemptIndex !== -1 ? currentAttemptIndex + 1 : 1
  const isLatestAttempt = allAttempts.length > 0 && attempt.id === allAttempts[allAttempts.length - 1].id

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20 select-none">
      {/* Header */}
      <section className="py-8 bg-[#FCFBF8] dark:bg-[#1C1C1F] border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => navigate('/tests')}
              className="p-2 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] hover:bg-[#18181B] hover:text-[#F7F4EE] text-[#18181B] dark:text-[#EFECE6] transition-colors mt-0.5 cursor-pointer"
              title="Back to tests"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
                <span className="text-[#15803D] dark:text-[#4CC38A]">Performance scorecard</span>
                {allAttempts.length > 1 && (
                  <>
                    <span className="text-[#736E66] dark:text-[#858179]">&bull;</span>
                    <span className="text-[#B45309] dark:text-[#F59E0B]">
                      Attempt #{currentAttemptNumber} of {allAttempts.length} {isLatestAttempt && '(Latest)'}
                    </span>
                  </>
                )}
              </div>
              <h1 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6] mt-1">
                {test.title}
              </h1>
            </div>
          </div>

          <Link
            to={`/tests/${test.id}`}
            className="h-10 px-4 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Retake examination</span>
          </Link>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Attempt Switcher */}
        {allAttempts.length > 1 && (
          <div className="academic-card p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
                <span className="text-xs font-semibold text-[#18181B] dark:text-[#EFECE6]">
                  Switch between your attempts ({allAttempts.length})
                </span>
              </div>
              <span className="text-xs text-[#736E66] dark:text-[#858179]">Select an attempt to inspect its scorecard and solutions</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {allAttempts.map((att, idx) => {
                const isCurrent = att.id === attempt.id
                const isLatest = idx === allAttempts.length - 1
                return (
                  <button
                    key={att.id}
                    onClick={() => {
                      if (!isCurrent) {
                        grantAttemptAccess(att.id)
                        navigate(`/tests/result/${att.id}`)
                      }
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 cursor-pointer border ${
                      isCurrent
                        ? 'bg-[#18181B] text-[#F7F4EE] border-[#18181B]'
                        : 'bg-[#F7F4EE] dark:bg-[#141416] hover:bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] border-[#18181B]/12 dark:border-white/12'
                    }`}
                  >
                    <span className="font-mono tabular-nums">
                      #{idx + 1}: <strong>{att.score}/{att.total_marks}</strong> ({att.accuracy_percentage}%)
                    </span>
                    {isLatest && (
                      <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded ${
                        isCurrent ? 'bg-[#B45309] text-white' : 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#B45309] dark:text-[#F59E0B]'
                      }`}>
                        Latest
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Primary Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="academic-card p-5 space-y-1">
            <p className="font-mono text-xs text-[#736E66] dark:text-[#858179]">Final score</p>
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#18181B] dark:text-[#EFECE6]">{attempt.score}</span>
              <span className="text-sm text-[#736E66] dark:text-[#858179]">/ {attempt.total_marks}</span>
            </div>
            <p className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] tabular-nums">Overall {scorePct}%</p>
          </div>

          <div className="academic-card p-5 space-y-1">
            <p className="font-mono text-xs text-[#736E66] dark:text-[#858179]">Correct answers</p>
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#15803D] dark:text-[#4CC38A]">{attempt.correct_count}</span>
              <span className="text-sm text-[#736E66] dark:text-[#858179]">/ {attempt.total_questions} Qs</span>
            </div>
            <p className="font-mono text-xs text-[#15803D] dark:text-[#4CC38A] tabular-nums">
              +{(attempt.correct_count * (test.positive_marks || 1)).toFixed(1)} marks
            </p>
          </div>

          <div className="academic-card p-5 space-y-1">
            <p className="font-mono text-xs text-[#736E66] dark:text-[#858179]">Incorrect answers</p>
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-3xl font-semibold text-[#B91C1C] dark:text-[#F87171]">{attempt.incorrect_count}</span>
              <span className="text-sm text-[#736E66] dark:text-[#858179]">/ {attempt.total_questions} Qs</span>
            </div>
            <p className="font-mono text-xs text-[#B91C1C] dark:text-[#F87171] tabular-nums">
              -{(attempt.incorrect_count * (test.negative_marks || 0.25)).toFixed(1)} marks
            </p>
          </div>
        </div>

        {/* Secondary Metrics Ledger */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#18181B]/12 dark:border-white/12 rounded-xl bg-[#FCFBF8] dark:bg-[#1C1C1F] divide-y sm:divide-y-0 sm:divide-x divide-[#18181B]/10 font-mono">
          <div className="p-4">
            <p className="text-xs text-[#736E66] dark:text-[#858179]">Accuracy</p>
            <p className="text-lg font-semibold text-[#18181B] dark:text-[#EFECE6] mt-0.5 tabular-nums">{attempt.accuracy_percentage}%</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#736E66] dark:text-[#858179]">Time taken</p>
            <p className="text-lg font-semibold text-[#18181B] dark:text-[#EFECE6] mt-0.5 tabular-nums">{formatTime(attempt.time_taken_seconds)}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#736E66] dark:text-[#858179]">Attempted</p>
            <p className="text-lg font-semibold text-[#15803D] dark:text-[#4CC38A] mt-0.5 tabular-nums">
              {attemptedCount} <span className="text-xs text-[#736E66] dark:text-[#858179] font-normal">/{attempt.total_questions}</span>
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#736E66] dark:text-[#858179]">Unattempted</p>
            <p className="text-lg font-semibold text-[#52504A] dark:text-[#A6A29A] mt-0.5 tabular-nums">{attempt.unattempted_count}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-6 border-b border-[#18181B]/12 dark:border-white/12">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'analysis' ? 'text-[#18181B] dark:text-[#EFECE6]' : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
            }`}
          >
            <Target className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
            <span>Review &amp; analysis {allAttempts.length > 0 && `(${allAttempts.length})`}</span>
            {activeTab === 'analysis' && (
              <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#B45309]" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('solutions')}
            className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'solutions' ? 'text-[#18181B] dark:text-[#EFECE6]' : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
            <span>Solutions &amp; keys ({questions.length})</span>
            {activeTab === 'solutions' && (
              <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#B45309]" />
            )}
          </button>
        </div>

        {/* Tab 1: Attempts + Sectional Table */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            <div className="academic-card p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <History className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
                <div>
                  <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">
                    All examination attempts
                  </h3>
                  <p className="text-xs text-[#52504A] dark:text-[#A6A29A]">
                    Marks breakdown across {allAttempts.length} attempt(s) for this examination
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#18181B]/10 dark:border-white/10 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] font-medium border-b border-[#18181B]/10 dark:border-white/10">
                      <th className="py-3 px-4">Attempt</th>
                      <th className="py-3 px-4">Score</th>
                      <th className="py-3 px-4">Correct / incorrect</th>
                      <th className="py-3 px-4 text-center">Accuracy</th>
                      <th className="py-3 px-4 text-center">Time</th>
                      <th className="py-3 px-4">Submitted</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#18181B]/10">
                    {allAttempts.map((att, idx) => {
                      const isCurrent = att.id === attempt.id
                      const isLatest = idx === allAttempts.length - 1
                      const m = Math.floor(att.time_taken_seconds / 60)
                      const s = att.time_taken_seconds % 60

                      return (
                        <tr
                          key={att.id}
                          className={isCurrent ? 'bg-[#FDF8F2] dark:bg-[#B45309]/15' : 'hover:bg-[#F7F4EE] dark:bg-[#141416]'}
                        >
                          <td className="py-3.5 px-4 font-medium text-[#18181B] dark:text-[#EFECE6]">
                            <div className="flex items-center gap-2">
                              <span className="font-mono">#{idx + 1}</span>
                              {isLatest && (
                                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#EFEBE2] dark:bg-[#26262A] text-[#B45309] dark:text-[#F59E0B]">
                                  Latest
                                </span>
                              )}
                              {isCurrent && (
                                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#EDF5EE] dark:bg-[#15803D]/15 text-[#15803D] dark:text-[#4CC38A]">
                                  Viewing
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#18181B] dark:text-[#EFECE6] tabular-nums">
                            {att.score} <span className="text-[#736E66] dark:text-[#858179] font-normal">/{att.total_marks}</span>
                            <span className="ml-1.5 text-[#52504A] dark:text-[#A6A29A] font-normal">
                              ({((att.score / att.total_marks) * 100).toFixed(1)}%)
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums">
                            <span className="text-[#15803D] dark:text-[#4CC38A]">+{att.correct_count}</span>
                            {' / '}
                            <span className="text-[#B91C1C] dark:text-[#F87171]">-{att.incorrect_count}</span>
                            <span className="text-[#736E66] dark:text-[#858179] ml-1.5">({att.unattempted_count} unattempted)</span>
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-medium text-[#15803D] dark:text-[#4CC38A] tabular-nums">
                            {att.accuracy_percentage}%
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-[#52504A] dark:text-[#A6A29A] tabular-nums">
                            {m}m {s}s
                          </td>
                          <td className="py-3.5 px-4 text-[#52504A] dark:text-[#A6A29A] font-mono tabular-nums">
                            {new Date(att.submitted_at).toLocaleDateString()} {new Date(att.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {isCurrent ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#4CC38A]">
                                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Active
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  grantAttemptAccess(att.id)
                                  navigate(`/tests/result/${att.id}`)
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] font-medium text-xs cursor-pointer inline-flex items-center gap-1 transition-colors"
                              >
                                <span>Switch</span>
                                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="academic-card p-6">
              <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6] mb-1">
                Section-wise accuracy &amp; marks
              </h3>
              <p className="text-xs text-[#52504A] dark:text-[#A6A29A] mb-4">
                Breakdown for attempt #{currentAttemptNumber} ({attempt.score}/{attempt.total_marks} marks)
              </p>

              <div className="overflow-x-auto border border-[#18181B]/10 dark:border-white/10 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] font-medium border-b border-[#18181B]/10 dark:border-white/10">
                      <th className="py-3 px-4">Section</th>
                      <th className="py-3 px-4 text-center">Questions</th>
                      <th className="py-3 px-4 text-center">Attempted</th>
                      <th className="py-3 px-4 text-center">Correct</th>
                      <th className="py-3 px-4 text-center">Incorrect</th>
                      <th className="py-3 px-4 text-right">Net marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#18181B]/10">
                    {sectionAnalytics.map((sec, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-4 font-medium text-[#18181B] dark:text-[#EFECE6]">{sec.name}</td>
                        <td className="py-3 px-4 text-center text-[#52504A] dark:text-[#A6A29A] font-mono tabular-nums">{sec.total}</td>
                        <td className="py-3 px-4 text-center text-[#52504A] dark:text-[#A6A29A] font-mono tabular-nums">{sec.attempted}</td>
                        <td className="py-3 px-4 text-center font-medium text-[#15803D] dark:text-[#4CC38A] font-mono tabular-nums">+{sec.correct}</td>
                        <td className="py-3 px-4 text-center font-medium text-[#B91C1C] dark:text-[#F87171] font-mono tabular-nums">-{sec.incorrect}</td>
                        <td className="py-3 px-4 text-right font-semibold text-[#18181B] dark:text-[#EFECE6] font-mono tabular-nums">{sec.marks}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#EFEBE2] dark:bg-[#26262A]/60 font-semibold border-t border-[#18181B]/15">
                      <td className="py-3 px-4 text-[#18181B] dark:text-[#EFECE6]">Total</td>
                      <td className="py-3 px-4 text-center font-mono tabular-nums">{attempt.total_questions}</td>
                      <td className="py-3 px-4 text-center font-mono tabular-nums">{attemptedCount}</td>
                      <td className="py-3 px-4 text-center text-[#15803D] dark:text-[#4CC38A] font-mono tabular-nums">+{attempt.correct_count}</td>
                      <td className="py-3 px-4 text-center text-[#B91C1C] dark:text-[#F87171] font-mono tabular-nums">-{attempt.incorrect_count}</td>
                      <td className="py-3 px-4 text-right text-[#18181B] dark:text-[#EFECE6] font-mono tabular-nums">{attempt.score}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Detailed Solutions */}
        {activeTab === 'solutions' && (
          <div className="space-y-6">
            <div className="academic-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                {(['all', 'correct', 'incorrect', 'unattempted'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSolutionFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                      solutionFilter === filter
                        ? 'bg-[#18181B] text-[#F7F4EE]'
                        : 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#52504A] dark:text-[#A6A29A] font-medium">Section:</span>
                <select
                  value={solutionSectionFilter}
                  onChange={(e) => setSolutionSectionFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[#18181B]/15 text-xs font-medium focus:outline-none focus:border-[#B45309] bg-[#F7F4EE] dark:bg-[#141416]"
                >
                  {sections.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredSolutionQuestions.length === 0 ? (
              <div className="text-center py-12 academic-card p-6">
                <p className="text-sm text-[#52504A] dark:text-[#A6A29A]">No questions match this filter.</p>
              </div>
            ) : (
              filteredSolutionQuestions.map((q) => {
                const globalIdx = questions.findIndex((item) => item.id === q.id)
                const ans = (attempt.answers || []).find((a) => a.question_id === q.id)
                const isAttempted = ans && ans.selected_option_index !== null && ans.selected_option_index !== undefined
                const isCorrect = Boolean(ans?.is_correct)
                const letters = ['A', 'B', 'C', 'D']

                return (
                  <div key={q.id} className="academic-card p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-[#18181B]/10 dark:border-white/10 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-[6px] bg-[#18181B] text-[#F7F4EE] font-mono font-medium text-xs flex items-center justify-center tabular-nums">
                          {globalIdx + 1}
                        </span>
                        <span className="text-xs font-medium text-[#52504A] dark:text-[#A6A29A]">
                          {q.section_name || 'General'}
                        </span>
                      </div>

                      <div className="font-mono text-xs tabular-nums">
                        {!isAttempted ? (
                          <span className="px-2.5 py-1 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A]">
                            Unattempted
                          </span>
                        ) : isCorrect ? (
                          <span className="px-2.5 py-1 rounded-[5px] bg-[#EDF5EE] dark:bg-[#15803D]/15 text-[#15803D] dark:text-[#4CC38A] border border-[#15803D]/20 inline-flex items-center gap-1 font-medium">
                            <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Correct (+{ans?.marks_awarded ?? (test.positive_marks || 1)})</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-[5px] bg-[#FEF2F2] dark:bg-[#B91C1C]/15 text-[#B91C1C] dark:text-[#F87171] border border-[#B91C1C]/20 inline-flex items-center gap-1 font-medium">
                            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Incorrect ({ans?.marks_awarded ?? -(test.negative_marks || 0.25)})</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-sm sm:text-base font-medium text-[#18181B] dark:text-[#EFECE6] leading-relaxed whitespace-pre-line">
                      {q.question_text}
                    </div>

                    {q.question_image_url && (
                      <div className="p-2 border border-[#18181B]/12 dark:border-white/12 rounded-lg bg-[#F7F4EE] dark:bg-[#141416] inline-block">
                        <img src={q.question_image_url} alt="Question" className="max-h-52 rounded object-contain" />
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      {(q.options || []).map((opt, optIdx) => {
                        const isChosen = ans?.selected_option_index === optIdx
                        const isOfficialCorrect = q.correct_option_index === optIdx
                        const optImg = q.option_images?.[optIdx]?.trim()

                        let borderClass = 'border-[#18181B]/12 dark:border-white/12 bg-[#FCFBF8] dark:bg-[#1C1C1F]'
                        let badgeClass = 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A]'
                        let statusTag = null

                        if (isOfficialCorrect) {
                          borderClass = 'border-[#15803D]/40 bg-[#EDF5EE] dark:bg-[#15803D]/15 font-medium'
                          badgeClass = 'bg-[#15803D] text-white'
                          statusTag = (
                            <span className="text-xs font-medium text-[#15803D] dark:text-[#4CC38A] ml-auto flex items-center gap-1 shrink-0">
                              <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> Correct answer
                            </span>
                          )
                        } else if (isChosen && !isCorrect) {
                          borderClass = 'border-[#B91C1C]/40 bg-[#FEF2F2] dark:bg-[#B91C1C]/15 font-medium'
                          badgeClass = 'bg-[#B91C1C] text-white'
                          statusTag = (
                            <span className="text-xs font-medium text-[#B91C1C] dark:text-[#F87171] ml-auto flex items-center gap-1 shrink-0">
                              <X className="w-3.5 h-3.5" strokeWidth={1.75} /> Your response
                            </span>
                          )
                        }

                        return (
                          <div
                            key={optIdx}
                            className={`p-3.5 rounded-lg border flex items-start gap-3 text-xs sm:text-sm ${borderClass}`}
                          >
                            <span
                              className={`w-6 h-6 rounded-[5px] flex items-center justify-center font-mono font-medium text-xs shrink-0 mt-0.5 ${badgeClass}`}
                            >
                              {letters[optIdx]}
                            </span>
                            <div className="flex-1 space-y-2 min-w-0">
                              {opt && (
                                <span className="text-[#18181B] dark:text-[#EFECE6] leading-normal block">{opt}</span>
                              )}
                              {optImg && (
                                <div className="p-2 border border-[#18181B]/10 dark:border-white/10 rounded-md bg-[#F7F4EE] dark:bg-[#141416] inline-block max-w-full">
                                  <img
                                    src={optImg}
                                    alt={`Option ${letters[optIdx]}`}
                                    className="max-h-36 max-w-full object-contain rounded"
                                  />
                                </div>
                              )}
                            </div>
                            {statusTag}
                          </div>
                        )
                      })}
                    </div>

                    {q.explanation && (
                      <div className="p-4 rounded-lg bg-[#FDF8F2] dark:bg-[#B45309]/15 border border-[#B45309]/25 space-y-1 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 font-medium text-[#B45309] dark:text-[#F59E0B]">
                          <Lightbulb className="w-4 h-4" strokeWidth={1.5} />
                          <span>Explanation</span>
                        </div>
                        <p className="text-[#52504A] dark:text-[#A6A29A] leading-relaxed whitespace-pre-line pl-5">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}
