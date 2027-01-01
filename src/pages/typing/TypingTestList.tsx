import React, { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowUpRight,
  Lock,
  CornerDownLeft,
  Keyboard,
} from 'lucide-react'
import {
  fetchPublishedTypingTests,
  fetchStudentTypingAttempts,
  grantTypingAttemptAccess,
} from '../../services/typingService'
import { TypingTest, TypingAttempt } from '../../types/typing'
import { useAuth } from '../../context/AuthContext'

const INITIAL_VISIBLE_PASSAGES = 4
const LOAD_MORE_STEP = 4

export const TypingTestList: React.FC = () => {
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()

  const [tests, setTests] = useState<TypingTest[]>([])
  const [attempts, setAttempts] = useState<TypingAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [quickMinutes, setQuickMinutes] = useState(3)
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PASSAGES)

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_PASSAGES)
  }, [selectedCategory, searchQuery])

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true)
        const testsData = await fetchPublishedTypingTests()
        setTests(testsData)

        if (user) {
          const attData = await fetchStudentTypingAttempts(user.id)
          setAttempts(attData)
        }
      } catch (err) {
        console.error('Failed to load typing tests:', err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [user])

  const categories = useMemo(() => {
    const map = new Map<string, number>()
    map.set('All', tests.length)
    tests.forEach((t) => {
      const cat = t.category || 'Practice'
      map.set(cat, (map.get(cat) || 0) + 1)
    })
    return Array.from(map.entries())
  }, [tests])

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      const matchCat = selectedCategory === 'All' || t.category === selectedCategory
      const q = searchQuery.trim().toLowerCase()
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        t.category.toLowerCase().includes(q) ||
        t.passage_text.toLowerCase().includes(q)
      return matchCat && matchSearch
    })
  }, [tests, selectedCategory, searchQuery])

  const latestAttemptMap = useMemo(() => {
    const map: Record<string, TypingAttempt> = {}
    attempts.forEach((a) => {
      if (!map[a.typing_test_id]) {
        map[a.typing_test_id] = a
      } else if (
        new Date(a.submitted_at).getTime() >
        new Date(map[a.typing_test_id].submitted_at).getTime()
      ) {
        map[a.typing_test_id] = a
      }
    })
    return map
  }, [attempts])

  const bestWpmMap = useMemo(() => {
    const map: Record<string, number> = {}
    attempts.forEach((a) => {
      if (map[a.typing_test_id] === undefined || a.net_wpm > map[a.typing_test_id]) {
        map[a.typing_test_id] = a.net_wpm
      }
    })
    return map
  }, [attempts])

  const personalSummary = useMemo(() => {
    if (!attempts.length) return null
    const bestNetWpm = Math.max(...attempts.map((a) => Number(a.net_wpm) || 0))
    const avgAcc = (
      attempts.reduce((s, a) => s + (Number(a.accuracy_percentage) || 0), 0) / attempts.length
    ).toFixed(1)
    const bestKdph = Math.max(...attempts.map((a) => Number(a.kdph) || 0))
    return { bestNetWpm, avgAcc, bestKdph, count: attempts.length }
  }, [attempts])

  const handleStartExamTest = (test: TypingTest) => {
    if (!user) {
      openAuthModal()
      return
    }
    navigate(`/typing-tests/arena/${test.id}`)
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-24 md:pb-16">
      {/* ── EDITORIAL MASTHEAD & TACTILE PRACTICE CONSOLE ── */}
      <section className="border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Top Index Rule Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 border-b border-[#18181B]/10 dark:border-white/10 font-mono text-xs text-[#736E66] dark:text-[#858179]">
            <span>GLD Type Specimen &amp; Skill Examiner</span>
            <span>5 keystrokes = 1 word &bull; SSC &amp; Court evaluation rules</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Left: Editorial Display Typography */}
            <div className="lg:col-span-7 space-y-5">
              <h1 className="font-heading font-semibold text-4xl sm:text-5xl tracking-[-0.025em] leading-[1.06] text-[#18181B] dark:text-[#EFECE6]">
                Measure every keystroke under real exam pressure
              </h1>

              <p className="text-[#52504A] dark:text-[#A6A29A] text-sm sm:text-base leading-relaxed max-w-xl">
                Built for SSC CHSL, CGL DEST, and Court Clerk candidates. Our word-alignment engine isolates omitted words, extra insertions, transpositions, and spacing half-mistakes without cascading penalties.
              </p>

              {/* Inline Telemetry Strip */}
              {personalSummary ? (
                <div className="pt-4 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#18181B]/10 dark:border-white/10 font-mono tabular-nums">
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Personal peak
                    </span>
                    <span className="text-xl font-semibold text-[#C2410C] dark:text-[#FB923C]">
                      {personalSummary.bestNetWpm} <span className="text-xs text-[#18181B] dark:text-[#EFECE6]">WPM</span>
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Avg. accuracy
                    </span>
                    <span className="text-xl font-semibold text-[#18181B] dark:text-[#EFECE6]">
                      {personalSummary.avgAcc}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Peak KDPH
                    </span>
                    <span className="text-xl font-semibold text-[#18181B] dark:text-[#EFECE6]">
                      {personalSummary.bestKdph.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Logged drills
                    </span>
                    <span className="text-xl font-semibold text-[#18181B] dark:text-[#EFECE6]">
                      {personalSummary.count}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 grid grid-cols-3 gap-6 border-t border-[#18181B]/10 dark:border-white/10 max-w-lg font-mono">
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Timer drift
                    </span>
                    <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">0ms monotonic</span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Error logic
                    </span>
                    <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">Full &amp; half (0.5&times;)</span>
                  </div>
                  <div>
                    <span className="block text-xs text-[#736E66] dark:text-[#858179]">
                      Arena modes
                    </span>
                    <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">Flow + exam split</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Tactile Mechanical Keycap Bench */}
            <div className="lg:col-span-5">
              <div className="bg-[#141416] text-[#EFECE6] p-6 sm:p-7 rounded-xl border border-[#18181B] shadow-elevated">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#C2410C]" />
                    <span className="text-[#A6A29A]">
                      Free practice deck
                    </span>
                  </div>
                  <span className="text-[#858179]">No login needed</span>
                </div>

                <div className="bg-[#1C1C1F] border border-white/10 rounded-lg px-4 py-3.5 mb-5 flex items-baseline justify-between">
                  <div>
                    <span className="block font-mono text-xs text-[#858179]">
                      Session clock
                    </span>
                    <span className="font-mono text-3xl font-semibold tracking-tight text-[#EFECE6] tabular-nums">
                      {String(quickMinutes).padStart(2, '0')}:00
                    </span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="block text-xs text-[#858179]">
                      Layout
                    </span>
                    <span className="text-xs font-medium text-[#EFECE6]">Flow + Split</span>
                  </div>
                </div>

                <div className="mb-5">
                  <span className="block font-mono text-xs text-[#A6A29A] mb-2.5">
                    Select keycap timer
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[1, 3, 5, 10].map((mins) => {
                      const active = quickMinutes === mins
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setQuickMinutes(mins)}
                          className={`font-mono text-xs font-semibold py-2.5 rounded-lg transition-colors cursor-pointer select-none ${
                            active
                              ? 'bg-[#C2410C] text-white border border-[#EA580C] border-b-[4px] border-b-[#7C2D12] active:translate-y-[1px]'
                              : 'bg-[#26262A] text-[#EFECE6] border border-white/12 border-b-[4px] border-b-black hover:bg-[#2E2E33] active:translate-y-[1px]'
                          }`}
                        >
                          {mins}m
                        </button>
                      )
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/typing-tests/practice?duration=${quickMinutes}`)}
                  className="w-full py-3 px-5 rounded-lg bg-[#F7F4EE] hover:bg-white text-[#18181B] dark:text-[#EFECE6] border border-[#EFEBE2] border-b-[4px] border-b-[#B5AFA2] active:translate-y-[1px] font-mono text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>Start {quickMinutes}-min drill</span>
                  <span className="inline-flex items-center gap-1.5 text-[#C2410C] dark:text-[#FB923C]">
                    <span>Enter</span>
                    <CornerDownLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXAM PASSAGE DIRECTORY ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-3 border-b border-[#18181B]/12">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {categories.map(([cat, count]) => {
              const isActive = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'text-[#18181B] dark:text-[#EFECE6]'
                      : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">{count}</span>
                  {isActive && (
                    <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#C2410C]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative w-full md:w-72 pb-1">
            <Search className="w-4 h-4 text-[#736E66] dark:text-[#858179] absolute left-0 top-2" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search passages"
              className="w-full pl-6 pr-2 py-1.5 bg-transparent border-b border-[#18181B]/20 focus:border-[#C2410C] text-sm text-[#18181B] dark:text-[#EFECE6] placeholder-[#736E66] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {!isLoading && filteredTests.length > 0 && (
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-4 py-3 font-mono text-xs text-[#736E66] dark:text-[#858179] border-b border-[#18181B]/10 dark:border-white/10">
            <div className="col-span-2">Specimen &amp; rules</div>
            <div className="col-span-5">Exam passage &amp; excerpt</div>
            <div className="col-span-3">Targets &amp; tolerance</div>
            <div className="col-span-2 text-right">Session</div>
          </div>
        )}

        {isLoading && (
          <div className="divide-y divide-[#18181B]/10 dark:divide-white/10 border-b border-[#18181B]/12 dark:border-white/12">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center px-3 sm:px-4 py-6 animate-pulse">
                <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                  <div className="h-4 w-24 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-5 w-20 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <div className="h-5 w-3/4 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-3.5 w-5/6 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
                <div className="lg:col-span-3 grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((col) => (
                    <div key={col} className="space-y-1.5">
                      <div className="h-3 w-10 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                      <div className="h-4 w-12 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                    </div>
                  ))}
                </div>
                <div className="lg:col-span-2 flex lg:justify-end items-center gap-3">
                  <div className="hidden lg:block h-3.5 w-10 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="w-full lg:w-24 h-10 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredTests.length === 0 && (
          <div className="py-16 text-center border-b border-[#18181B]/10 dark:border-white/10">
            <Keyboard className="w-10 h-10 text-[#736E66] dark:text-[#858179] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6]">No matching passages</h3>
            <p className="text-xs text-[#52504A] dark:text-[#A6A29A] mt-1">
              {searchQuery
                ? `Nothing matches "${searchQuery}". Try another keyword or use the free practice deck above.`
                : 'No official typing sets published in this category yet.'}
            </p>
          </div>
        )}

        {!isLoading && filteredTests.length > 0 && (
          <>
            <div className="divide-y divide-[#18181B]/10 dark:divide-white/10 border-b border-[#18181B]/12 dark:border-white/12">
              {filteredTests.slice(0, visibleCount).map((test, index) => {
              const wordCount = test.passage_text.trim().split(/\s+/).length
              const latestAttempt = latestAttemptMap[test.id]
              const bestWpm = bestWpmMap[test.id]
              const isStrict = test.exam_mode === 'exam_strict'

              return (
                <div
                  key={test.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center px-3 sm:px-4 py-6 hover:bg-[#FCFBF8] dark:hover:bg-[#1C1C1F]/60 transition-colors group"
                >
                  <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-[#736E66] dark:text-[#858179] tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#18181B] dark:text-[#EFECE6]">
                        {test.category}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-[5px] border ${
                          isStrict
                            ? 'border-[#18181B]/18 dark:border-white/15 text-[#18181B] dark:text-[#EFECE6] bg-[#EFEBE2] dark:bg-[#26262A]'
                            : 'border-[#15803D]/25 text-[#15803D] dark:text-[#4CC38A] bg-[#EDF5EE] dark:bg-[#15803D]/15'
                        }`}
                      >
                        {isStrict ? 'Strict exam' : 'Practice'}
                      </span>

                      {!test.allow_backspace && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] border border-[#C2410C]/35 text-[#C2410C] dark:text-[#FB923C] bg-[#FDF8F2] dark:bg-[#C2410C]/15">
                          <Lock className="w-3 h-3" strokeWidth={1.5} /> No BS
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-1.5 pr-2">
                    <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6] group-hover:text-[#C2410C] dark:group-hover:text-[#FB923C] transition-colors leading-snug">
                      {test.title}
                    </h3>
                    <p className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] line-clamp-1">
                      “{test.passage_text.slice(0, 110)}…”
                    </p>
                    {latestAttempt && (
                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            latestAttempt.passed ? 'text-[#15803D] dark:text-[#4CC38A]' : 'text-[#C2410C] dark:text-[#FB923C]'
                          }`}
                        >
                          {latestAttempt.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                          )}
                          Last: {latestAttempt.net_wpm} WPM ({latestAttempt.accuracy_percentage}%)
                        </span>
                        {bestWpm !== undefined && bestWpm > latestAttempt.net_wpm && (
                          <span className="text-[#736E66] dark:text-[#858179]">Peak {bestWpm}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            grantTypingAttemptAccess(latestAttempt.id)
                            navigate(`/typing-tests/result/${latestAttempt.id}`)
                          }}
                          className="inline-flex items-center gap-0.5 text-[#18181B] dark:text-[#EFECE6] underline decoration-[#18181B]/30 dark:decoration-white/30 hover:text-[#C2410C] dark:hover:text-[#FB923C] font-medium cursor-pointer"
                        >
                          Diff report <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-3 grid grid-cols-4 lg:grid-cols-3 gap-3 font-mono border-t lg:border-t-0 pt-3 lg:pt-0 border-[#18181B]/10 dark:border-white/10 tabular-nums">
                    <div>
                      <span className="block text-xs text-[#736E66] dark:text-[#858179]">Clock</span>
                      <span className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6]">
                        {test.duration_minutes}m
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-[#736E66] dark:text-[#858179]">Cutoff</span>
                      <span className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6]">
                        {test.target_wpm} <span className="text-xs font-normal">wpm</span>
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-[#736E66] dark:text-[#858179]">Max err</span>
                      <span className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6]">
                        &le;{test.max_error_percentage}%
                      </span>
                    </div>
                    <div className="lg:hidden">
                      <span className="block text-xs text-[#736E66] dark:text-[#858179]">Words</span>
                      <span className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6]">{wordCount}</span>
                    </div>
                  </div>

                  <div className="lg:col-span-2 flex lg:justify-end items-center gap-3">
                    <span className="hidden lg:inline font-mono text-xs text-[#736E66] dark:text-[#858179] tabular-nums">
                      {wordCount}w
                    </span>
                    <button
                      onClick={() => handleStartExamTest(test)}
                      className="w-full lg:w-auto h-10 px-4 rounded-lg bg-[#18181B] hover:bg-[#C2410C] text-[#F7F4EE] border border-[#18181B] border-b-[3px] border-b-black dark:bg-[#EFECE6] dark:hover:bg-[#C2410C] dark:text-[#141416] dark:hover:text-white dark:border-[#EFECE6] dark:border-b-[#9E9A90] active:translate-y-[1px] font-mono text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{latestAttempt ? 'Retake' : 'Begin'}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )
            })}
            </div>

            {filteredTests.length > visibleCount && (
              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#736E66] dark:text-[#858179] tabular-nums">
                  Showing {Math.min(visibleCount, filteredTests.length)} of {filteredTests.length} passages
                </span>
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                  className="w-full sm:w-auto h-10 px-5 rounded-lg bg-[#FCFBF8] hover:bg-[#EFEBE2] dark:bg-[#1C1C1F] dark:hover:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] border border-[#18181B]/15 dark:border-white/15 font-mono text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Load more ({filteredTests.length - visibleCount} remaining)</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </>
        )}

        {/* EXAMINATION LOGBOOK */}
        {user && attempts.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#18181B]/15">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
              <div>
                <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">
                  Recorded sessions
                </span>
                <h3 className="font-heading font-semibold text-2xl text-[#18181B] dark:text-[#EFECE6] mt-0.5">
                  Typing examination logbook
                </h3>
              </div>
              <span className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] tabular-nums">
                Showing {Math.min(15, attempts.length)} of {attempts.length} records
              </span>
            </div>

            <div className="overflow-x-auto bg-[#FCFBF8] border border-[#18181B]/12 dark:bg-[#1C1C1F] dark:border-white/12 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#18181B]/10 dark:border-white/10 font-mono text-[#52504A] dark:text-[#A6A29A] bg-[#EFEBE2] dark:bg-[#26262A]">
                    <th className="py-3 px-4 font-medium">Test passage</th>
                    <th className="py-3 px-4 font-medium">Net WPM</th>
                    <th className="py-3 px-4 font-medium">Gross / KDPH</th>
                    <th className="py-3 px-4 font-medium">Acc / error %</th>
                    <th className="py-3 px-4 font-medium">Mistakes (F/H)</th>
                    <th className="py-3 px-4 font-medium">Verdict</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium text-right">Proof sheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#18181B]/10 font-mono tabular-nums">
                  {attempts.slice(0, 15).map((att) => {
                    const testObj = tests.find((t) => t.id === att.typing_test_id)
                    return (
                      <tr key={att.id} className="hover:bg-[#F7F4EE] dark:hover:bg-[#26262A]/60 transition-colors">
                        <td className="py-3.5 px-4 font-sans font-medium text-[#18181B] dark:text-[#EFECE6] max-w-xs truncate">
                          {testObj?.title || 'Typing test'}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#C2410C] dark:text-[#FB923C] text-sm">
                          {att.net_wpm}
                        </td>
                        <td className="py-3.5 px-4 text-[#52504A] dark:text-[#A6A29A]">
                          {att.gross_wpm} / {att.kdph}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">{att.accuracy_percentage}%</span>
                          <span className="text-[#736E66] dark:text-[#858179] ml-1.5">({att.error_percentage}% err)</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[#B91C1C] dark:text-[#F87171] font-medium">{att.full_mistakes}F</span>
                          {' / '}
                          <span className="text-[#B45309] dark:text-[#F59E0B] font-medium">{att.half_mistakes}H</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-[5px] border ${
                              att.passed
                                ? 'border-[#15803D]/25 text-[#15803D] dark:text-[#4CC38A] bg-[#EDF5EE] dark:bg-[#15803D]/15'
                                : 'border-[#C2410C]/35 text-[#C2410C] dark:text-[#FB923C] bg-[#FDF8F2] dark:bg-[#C2410C]/15'
                            }`}
                          >
                            {att.passed ? 'Qualified' : 'Below cutoff'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#52504A] dark:text-[#A6A29A]">
                          {new Date(att.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {testObj ? (
                            <button
                              onClick={() => {
                                grantTypingAttemptAccess(att.id)
                                navigate(`/typing-tests/result/${att.id}`)
                              }}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#18181B] dark:text-[#EFECE6] hover:text-[#C2410C] dark:text-[#FB923C] underline decoration-[#18181B]/25 cursor-pointer"
                            >
                              Inspect <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          ) : (
                            <span className="text-[#736E66] dark:text-[#858179]">Archived</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
