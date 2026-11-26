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

export const TypingTestList: React.FC = () => {
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()

  const [tests, setTests] = useState<TypingTest[]>([])
  const [attempts, setAttempts] = useState<TypingAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [quickMinutes, setQuickMinutes] = useState(3)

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
    <div className="min-h-screen bg-[#F5F3EE] text-[#141517] pt-20 sm:pt-24 pb-24 md:pb-16">
      {/* ── EDITORIAL MASTHEAD & TACTILE PRACTICE CONSOLE ── */}
      <section className="border-b border-[#141517]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Top Index Rule Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 border-b border-[#141517]/12 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E5C56]">
            <span>GLD Type Specimen &amp; Skill Examiner // 04</span>
            <span>5 Keystrokes = 1 Word &bull; SSC &amp; Court Evaluation Standard</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Left: Editorial Display Typography */}
            <div className="lg:col-span-7 space-y-5">
              <h1 className="font-heading font-extrabold text-4xl sm:text-6xl tracking-[-0.035em] leading-[1.02] text-[#141517]">
                Measure every keystroke under real exam pressure.
              </h1>

              <p className="text-[#4E4C47] text-sm sm:text-base leading-relaxed max-w-xl">
                Built for SSC CHSL, CGL DEST, and Court Clerk candidates. Unlike generic speed
                widgets, our word-alignment engine isolates omitted words, extra insertions,
                transpositions, and spacing half-mistakes without cascading penalties.
              </p>

              {/* Subtle Inline Telemetry Strip (either Student Personal Bests or Engine Specs) */}
              {personalSummary ? (
                <div className="pt-2 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#141517]/10">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Personal Peak
                    </span>
                    <span className="font-mono text-xl font-bold text-[#D94E1F]">
                      {personalSummary.bestNetWpm} <span className="text-xs text-[#141517]">WPM</span>
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Avg. Accuracy
                    </span>
                    <span className="font-mono text-xl font-bold text-[#141517]">
                      {personalSummary.avgAcc}%
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Peak KDPH
                    </span>
                    <span className="font-mono text-xl font-bold text-[#141517]">
                      {personalSummary.bestKdph.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Logged Drills
                    </span>
                    <span className="font-mono text-xl font-bold text-[#141517]">
                      {personalSummary.count}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-2 grid grid-cols-3 gap-6 border-t border-[#141517]/10 max-w-lg">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Timer Drift
                    </span>
                    <span className="font-mono text-sm font-bold text-[#141517]">0ms Monotonic</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Error Logic
                    </span>
                    <span className="font-mono text-sm font-bold text-[#141517]">Full &amp; Half (0.5×)</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#6D6A63]">
                      Arena Modes
                    </span>
                    <span className="font-mono text-sm font-bold text-[#141517]">Flow + Exam Split</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Tactile Mechanical Keycap Bench (No glow, crisp industrial unit) */}
            <div className="lg:col-span-5">
              <div className="bg-[#1A1B1E] text-[#F5F3EE] p-6 sm:p-7 rounded-xl border border-[#141517] shadow-[0_14px_0_-6px_#CFCAC0]">
                {/* Top Instrument Strip */}
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#D94E1F]" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A8A49B]">
                      Free Practice Deck
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#7D7970]">NO LOGIN NEEDED</span>
                </div>

                {/* Readout Screen */}
                <div className="bg-[#111214] border border-white/10 rounded-lg px-4 py-3.5 mb-5 flex items-baseline justify-between">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#7D7970]">
                      Session Clock
                    </span>
                    <span className="font-mono text-3xl font-bold tracking-tight text-[#F5F3EE] tabular-nums">
                      {String(quickMinutes).padStart(2, '0')}:00
                    </span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="block text-[10px] uppercase tracking-wider text-[#7D7970]">
                      Layout
                    </span>
                    <span className="text-xs font-semibold text-[#E8E4DB]">Inline + Split</span>
                  </div>
                </div>

                {/* Physical Sculpted Keycaps for Duration */}
                <div className="mb-5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#8E8A81] mb-2.5">
                    Select Keycap Timer
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[1, 3, 5, 10].map((mins) => {
                      const active = quickMinutes === mins
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setQuickMinutes(mins)}
                          className={`font-mono text-xs font-bold py-2.5 rounded-lg transition-all cursor-pointer select-none ${
                            active
                              ? 'bg-[#D94E1F] text-white border border-[#F0683A] border-b-[4px] border-b-[#9E320F] translate-y-0 active:translate-y-[2px] active:border-b-[2px]'
                              : 'bg-[#2A2C32] text-[#D8D4CC] border border-[#3B3E46] border-b-[4px] border-b-[#111214] hover:bg-[#32353C] active:translate-y-[2px] active:border-b-[2px]'
                          }`}
                        >
                          {mins}m
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Tactile Return Key CTA */}
                <button
                  type="button"
                  onClick={() => navigate(`/typing-tests/practice?duration=${quickMinutes}`)}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#F5F3EE] hover:bg-white text-[#141517] border border-[#E5E0D5] border-b-[4px] border-b-[#B5AFA2] active:translate-y-[2px] active:border-b-[2px] font-mono text-xs font-extrabold uppercase tracking-[0.12em] flex items-center justify-between transition-all cursor-pointer"
                >
                  <span>Start {quickMinutes}-Min Drill</span>
                  <span className="inline-flex items-center gap-1.5 text-[#D94E1F]">
                    <span>ENTER</span>
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── EXAM PASSAGE DIRECTORY (SWISS LEDGER STYLE) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Controls Toolbar: Underline Tabs + Minimalist Rule Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-4 border-b border-[#141517]/15">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {categories.map(([cat, count]) => {
              const isActive = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'text-[#141517]'
                      : 'text-[#6E6B64] hover:text-[#141517]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-[11px] text-[#8E8A81]">{count}</span>
                  {isActive && (
                    <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#D94E1F]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#7D7970] absolute left-0 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter passages by exam or text..."
              className="w-full pl-6 pr-2 py-1.5 bg-transparent border-b border-[#141517]/25 focus:border-[#D94E1F] text-sm text-[#141517] placeholder-[#8E8A81] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Directory Column Headers (Desktop) */}
        {!isLoading && filteredTests.length > 0 && (
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#78746C] border-b border-[#141517]/10">
            <div className="col-span-2">Specimen / Rules</div>
            <div className="col-span-5">Exam Passage &amp; Excerpt</div>
            <div className="col-span-3">Targets &amp; Tolerance</div>
            <div className="col-span-2 text-right">Session</div>
          </div>
        )}

        {/* Loading Skeleton Rows */}
        {isLoading && (
          <div className="divide-y divide-[#141517]/10">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="py-6 px-4 animate-pulse flex items-center justify-between gap-6">
                <div className="space-y-2.5 flex-1">
                  <div className="h-3 bg-[#E3DFD6] rounded w-28" />
                  <div className="h-5 bg-[#DCD7CC] rounded w-2/3" />
                  <div className="h-3 bg-[#E6E2D9] rounded w-1/2" />
                </div>
                <div className="h-9 bg-[#DCD7CC] rounded w-32" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredTests.length === 0 && (
          <div className="py-16 text-center border-b border-[#141517]/10">
            <Keyboard className="w-10 h-10 text-[#8E8A81] mx-auto mb-3" />
            <h3 className="font-heading font-bold text-lg text-[#141517]">No Matching Passages</h3>
            <p className="text-xs text-[#6E6B64] mt-1">
              {searchQuery
                ? `Nothing matches "${searchQuery}". Try another exam keyword or use the Free Practice Deck above.`
                : 'No official typing sets published in this category yet.'}
            </p>
          </div>
        )}

        {/* SPECIMEN DIRECTORY ROWS */}
        {!isLoading && filteredTests.length > 0 && (
          <div className="divide-y divide-[#141517]/12 border-b border-[#141517]/15">
            {filteredTests.map((test, index) => {
              const wordCount = test.passage_text.trim().split(/\s+/).length
              const latestAttempt = latestAttemptMap[test.id]
              const bestWpm = bestWpmMap[test.id]
              const isStrict = test.exam_mode === 'exam_strict'

              return (
                <div
                  key={test.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center px-3 sm:px-4 py-6 hover:bg-[#FAF9F5] transition-colors group"
                >
                  {/* Col 1: Index + Category + Strictness */}
                  <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#8E8A81]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#141517]">
                        {test.category}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                          isStrict
                            ? 'border-[#141517]/30 text-[#141517] bg-[#EAE6DC]'
                            : 'border-emerald-700/30 text-emerald-800 bg-emerald-50/70'
                        }`}
                      >
                        {isStrict ? 'Strict Exam' : 'Practice'}
                      </span>

                      {!test.allow_backspace && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border border-[#D94E1F]/40 text-[#B83A10] bg-[#D94E1F]/10">
                          <Lock className="w-2.5 h-2.5" /> No BS
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Col 2: Title + Real Passage Excerpt */}
                  <div className="lg:col-span-5 space-y-1.5 pr-2">
                    <h3 className="font-heading font-bold text-lg sm:text-xl text-[#141517] group-hover:text-[#D94E1F] transition-colors leading-snug">
                      {test.title}
                    </h3>
                    <p className="font-mono text-[11px] text-[#66635B] line-clamp-1">
                      “{test.passage_text.slice(0, 110)}…”
                    </p>
                    {latestAttempt && (
                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-mono">
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            latestAttempt.passed ? 'text-emerald-700' : 'text-[#B83A10]'
                          }`}
                        >
                          {latestAttempt.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          Last: {latestAttempt.net_wpm} WPM ({latestAttempt.accuracy_percentage}%)
                        </span>
                        {bestWpm !== undefined && bestWpm > latestAttempt.net_wpm && (
                          <span className="text-[#78746C]">Peak: {bestWpm}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            grantTypingAttemptAccess(latestAttempt.id)
                            navigate(`/typing-tests/result/${latestAttempt.id}`)
                          }}
                          className="inline-flex items-center gap-0.5 text-[#141517] underline decoration-[#141517]/30 hover:decoration-[#D94E1F] hover:text-[#D94E1F] font-semibold cursor-pointer"
                        >
                          Diff Report <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Col 3: Tabular Numeric Specs (Zero Boxes) */}
                  <div className="lg:col-span-3 grid grid-cols-4 lg:grid-cols-3 gap-3 font-mono border-t lg:border-t-0 pt-3 lg:pt-0 border-[#141517]/10">
                    <div>
                      <span className="block text-[10px] uppercase text-[#8E8A81]">Clock</span>
                      <span className="text-sm font-bold text-[#141517] tabular-nums">
                        {test.duration_minutes}m
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-[#8E8A81]">Cutoff</span>
                      <span className="text-sm font-bold text-[#141517] tabular-nums">
                        {test.target_wpm} <span className="text-[10px] font-normal">wpm</span>
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-[#8E8A81]">Max Err</span>
                      <span className="text-sm font-bold text-[#141517] tabular-nums">
                        &le;{test.max_error_percentage}%
                      </span>
                    </div>
                    <div className="lg:hidden">
                      <span className="block text-[10px] uppercase text-[#8E8A81]">Words</span>
                      <span className="text-sm font-bold text-[#141517] tabular-nums">{wordCount}</span>
                    </div>
                  </div>

                  {/* Col 4: Tactile Action Button */}
                  <div className="lg:col-span-2 flex lg:justify-end items-center gap-3">
                    <span className="hidden lg:inline font-mono text-[11px] text-[#8E8A81]">
                      {wordCount}w
                    </span>
                    <button
                      onClick={() => handleStartExamTest(test)}
                      className="w-full lg:w-auto px-4 py-2.5 rounded-lg bg-[#141517] hover:bg-[#D94E1F] text-[#F5F3EE] border border-[#141517] border-b-[3px] border-b-black active:translate-y-[1px] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>{latestAttempt ? 'Retake' : 'Begin'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* ARCHIVAL LOGBOOK: TYPING HISTORY */}
        {user && attempts.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#141517]/20">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#78746C]">
                  Recorded Sessions
                </span>
                <h3 className="font-heading font-extrabold text-2xl text-[#141517]">
                  Examination Logbook
                </h3>
              </div>
              <span className="font-mono text-xs text-[#6E6B64]">
                Showing {Math.min(15, attempts.length)} of {attempts.length} records
              </span>
            </div>

            <div className="overflow-x-auto bg-[#FAF9F5] border border-[#141517]/15">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#141517]/15 font-mono text-[10px] uppercase tracking-wider text-[#6E6B64] bg-[#EFECE4]">
                    <th className="py-3 px-4">Test Passage</th>
                    <th className="py-3 px-4">Net WPM</th>
                    <th className="py-3 px-4">Gross / KDPH</th>
                    <th className="py-3 px-4">Acc / Error %</th>
                    <th className="py-3 px-4">Mistakes (F/H)</th>
                    <th className="py-3 px-4">Verdict</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Proof Sheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141517]/10 font-mono">
                  {attempts.slice(0, 15).map((att) => {
                    const testObj = tests.find((t) => t.id === att.typing_test_id)
                    return (
                      <tr key={att.id} className="hover:bg-white transition-colors">
                        <td className="py-3.5 px-4 font-sans font-semibold text-[#141517] max-w-xs truncate">
                          {testObj?.title || 'Typing Test'}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#D94E1F] text-sm tabular-nums">
                          {att.net_wpm}
                        </td>
                        <td className="py-3.5 px-4 text-[#4E4C47] tabular-nums">
                          {att.gross_wpm} / {att.kdph}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          <span className="font-bold text-[#141517]">{att.accuracy_percentage}%</span>
                          <span className="text-[#78746C] ml-1.5">({att.error_percentage}% err)</span>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums">
                          <span className="text-[#B83A10] font-bold">{att.full_mistakes}F</span>
                          {' / '}
                          <span className="text-amber-700 font-bold">{att.half_mistakes}H</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 border ${
                              att.passed
                                ? 'border-emerald-700/30 text-emerald-800 bg-emerald-50/70'
                                : 'border-[#D94E1F]/40 text-[#B83A10] bg-[#D94E1F]/10'
                            }`}
                          >
                            {att.passed ? 'Qualified' : 'Below Cutoff'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#6E6B64]">
                          {new Date(att.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {testObj ? (
                            <button
                              onClick={() => {
                                grantTypingAttemptAccess(att.id)
                                navigate(`/typing-tests/result/${att.id}`)
                              }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#141517] hover:text-[#D94E1F] underline decoration-[#141517]/25 cursor-pointer"
                            >
                              Inspect <ArrowUpRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-[#8E8A81]">Archived</span>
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
