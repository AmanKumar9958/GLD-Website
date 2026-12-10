import React, { useEffect, useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  History,
  ChevronRight,
  Keyboard
} from 'lucide-react'
import { fetchPublishedTests, fetchStudentAttempts, grantAttemptAccess } from '../../services/testService'
import { MockTest, TestAttempt } from '../../types/test'
import { useAuth } from '../../context/AuthContext'

export const TestList: React.FC = () => {
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()

  const [tests, setTests] = useState<MockTest[]>([])
  const [attempts, setAttempts] = useState<TestAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true)
        const testsData = await fetchPublishedTests()
        setTests(testsData)

        if (user) {
          const attemptsData = await fetchStudentAttempts(user.id)
          setAttempts(attemptsData)
        }
      } catch (err) {
        console.error('Failed to load tests:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [user])

  const categories = useMemo(() => {
    const map = new Map<string, number>()
    map.set('All', tests.length)
    tests.forEach((t) => {
      const cat = t.category || 'General'
      map.set(cat, (map.get(cat) || 0) + 1)
    })
    return Array.from(map.entries())
  }, [tests])

  const filteredTests = useMemo(() => {
    return tests.filter((t) => {
      const matchCat = selectedCategory === 'All' || t.category === selectedCategory
      const matchSearch =
        !searchQuery.trim() ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
      return matchCat && matchSearch
    })
  }, [tests, selectedCategory, searchQuery])

  const latestAttemptMap = useMemo(() => {
    const map: Record<string, TestAttempt> = {}
    attempts.forEach((a) => {
      if (!map[a.test_id]) {
        map[a.test_id] = a
      } else {
        const existingTime = new Date(map[a.test_id].submitted_at).getTime()
        const newTime = new Date(a.submitted_at).getTime()
        if (newTime > existingTime) {
          map[a.test_id] = a
        }
      }
    })
    return map
  }, [attempts])

  const bestAttemptMap = useMemo(() => {
    const map: Record<string, TestAttempt> = {}
    attempts.forEach((a) => {
      if (!map[a.test_id] || a.score > map[a.test_id].score) {
        map[a.test_id] = a
      }
    })
    return map
  }, [attempts])

  const attemptCountMap = useMemo(() => {
    const map: Record<string, number> = {}
    attempts.forEach((a) => {
      map[a.test_id] = (map[a.test_id] || 0) + 1
    })
    return map
  }, [attempts])

  const attemptOrderMap = useMemo(() => {
    const map: Record<string, { attemptNumber: number; totalAttempts: number; isReattempt: boolean }> = {}
    const grouped: Record<string, TestAttempt[]> = {}

    attempts.forEach((a) => {
      if (!grouped[a.test_id]) grouped[a.test_id] = []
      grouped[a.test_id].push(a)
    })

    Object.values(grouped).forEach((group) => {
      const sorted = [...group].sort(
        (a, b) => new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime()
      )
      const total = sorted.length
      sorted.forEach((att, index) => {
        map[att.id] = {
          attemptNumber: index + 1,
          totalAttempts: total,
          isReattempt: index > 0,
        }
      })
    })

    return map
  }, [attempts])

  const handleStartTest = (test: MockTest) => {
    if (!user) {
      openAuthModal()
      return
    }
    navigate(`/tests/${test.id}`)
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#18181B] pt-16 pb-24 md:pb-14">
      {/* ── HEADER / BANNER ── */}
      <section className="py-10 sm:py-14 border-b border-[#18181B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="font-mono text-xs text-[#B45309]">Online CBT simulation</span>
            <h1 className="font-heading font-semibold text-3xl sm:text-5xl text-[#18181B] tracking-tight leading-tight">
              All-India Mock Test Series
            </h1>
            <p className="text-[#52504A] text-sm sm:text-base leading-relaxed">
              Timed computer-based exams following government recruiting patterns with negative marking, question palettes, and answer explanations.
            </p>
          </div>

          <Link
            to="/typing-tests"
            className="shrink-0 bg-[#FCFBF8] hover:bg-white text-[#18181B] px-5 py-4 border border-[#18181B]/14 border-b-[3px] border-b-[#18181B] flex items-center gap-4 transition-colors group max-w-sm rounded-xl"
          >
            <div className="p-2.5 bg-[#EFEBE2] text-[#C2410C] rounded-lg">
              <Keyboard className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div className="flex-1">
              <span className="block font-mono text-xs text-[#C2410C]">
                Skill testing
              </span>
              <h2 className="font-heading font-semibold text-base text-[#18181B]">
                Typing Speed &amp; Skill Lab
              </h2>
              <p className="font-mono text-xs text-[#52504A] mt-0.5">
                SSC CHSL, CGL DEST &amp; Court drills
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#736E66] group-hover:text-[#C2410C]" strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      {/* ── CONTROLS & TEST CATALOG ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Category Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 mb-8 border-b border-[#18181B]/12">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {categories.map(([cat, count]) => {
              const isActive = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                    isActive ? 'text-[#18181B]' : 'text-[#52504A] hover:text-[#18181B]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-xs text-[#736E66]">{count}</span>
                  {isActive && (
                    <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#B45309]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative w-full md:w-72 pb-1">
            <Search className="w-4 h-4 text-[#736E66] absolute left-0 top-2" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mock tests"
              className="w-full pl-6 pr-2 py-1.5 bg-transparent border-b border-[#18181B]/20 focus:border-[#B45309] text-sm text-[#18181B] placeholder-[#736E66] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* LOADING */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="academic-card p-6 animate-pulse space-y-4">
                <div className="h-4 bg-[#EFEBE2] rounded w-1/3" />
                <div className="h-6 bg-[#EFEBE2] rounded w-3/4" />
                <div className="h-14 bg-[#EFEBE2] rounded" />
                <div className="h-10 bg-[#EFEBE2] rounded-lg" />
              </div>
            ))}
          </div>
        )}

        {/* EMPTY */}
        {!isLoading && filteredTests.length === 0 && (
          <div className="text-center py-14 academic-card p-8 max-w-xl mx-auto">
            <BookOpen className="w-10 h-10 text-[#736E66] mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="font-heading font-semibold text-lg text-[#18181B]">No mock tests found</h3>
            <p className="text-sm text-[#52504A] mt-1">
              {searchQuery
                ? `No tests match "${searchQuery}". Try another keyword.`
                : 'There are currently no published tests in this category.'}
            </p>
          </div>
        )}

        {/* TEST CARDS GRID */}
        {!isLoading && filteredTests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map((test) => {
              const latestAttempt = latestAttemptMap[test.id]
              const bestAttempt = bestAttemptMap[test.id]
              const attemptCount = attemptCountMap[test.id] || 0

              return (
                <div
                  key={test.id}
                  className="academic-card p-6 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-xs px-2 py-0.5 rounded-[5px] bg-[#EFEBE2] text-[#52504A]">
                        {test.category || 'General'}
                      </span>
                      {test.is_free ? (
                        <span className="font-mono text-xs font-medium text-[#15803D]">
                          Free mock
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-medium text-[#B45309]">
                          ₹{test.price}
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading font-semibold text-lg text-[#18181B] group-hover:text-[#B45309] transition-colors leading-snug mb-2">
                      {test.title}
                    </h3>

                    <p className="text-sm text-[#52504A] line-clamp-2 leading-relaxed mb-5 min-h-[42px]">
                      {test.description || 'Full-length computer-based examination following current exam syllabus and timing.'}
                    </p>

                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#18181B]/10 mb-4 font-mono tabular-nums">
                      <div>
                        <span className="block text-xs text-[#736E66]">Time</span>
                        <span className="text-sm font-medium text-[#18181B]">{test.duration_minutes}m</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#736E66]">Marks</span>
                        <span className="text-sm font-medium text-[#18181B]">{test.total_marks}</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#736E66]">Questions</span>
                        <span className="text-sm font-medium text-[#18181B]">{test.questions_count ?? 'Full'}</span>
                      </div>
                    </div>

                    {latestAttempt && (
                      <div className="mb-4 p-3 rounded-lg bg-[#EDF5EE] border border-[#15803D]/20 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-[#18181B] font-medium flex-wrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" strokeWidth={1.75} />
                          <span>Last:</span>
                          <span className="font-mono font-semibold tabular-nums">{latestAttempt.score}/{test.total_marks}</span>
                          {attemptCount > 1 && (
                            <span className="font-mono text-xs text-[#52504A]">
                              (#{attemptCount})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {attemptCount > 1 && bestAttempt && bestAttempt.id !== latestAttempt.id && (
                            <span className="font-mono text-xs text-[#52504A] hidden sm:inline tabular-nums">
                              Best {bestAttempt.score}
                            </span>
                          )}
                          <button
                            onClick={() => {
                              grantAttemptAccess(latestAttempt.id)
                              navigate(`/tests/result/${latestAttempt.id}`)
                            }}
                            className="font-medium text-[#15803D] hover:underline flex items-center cursor-pointer"
                          >
                            Review <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleStartTest(test)}
                    className="h-10 w-full px-4 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] font-medium text-xs transition-colors duration-150 flex items-center justify-between cursor-pointer"
                  >
                    <span>{latestAttempt ? 'Retake examination' : 'Start mock test'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* EXAMINATION HISTORY TABLE */}
        {user && attempts.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#18181B]/12">
            <div className="flex items-center gap-3 mb-5">
              <History className="w-5 h-5 text-[#B45309]" strokeWidth={1.5} />
              <div>
                <h3 className="font-heading font-semibold text-xl text-[#18181B]">
                  Examination history
                </h3>
                <p className="text-xs text-[#52504A]">
                  {attempts.length} attempt(s) recorded in your student account
                </p>
              </div>
            </div>

            <div className="overflow-x-auto bg-[#FCFBF8] border border-[#18181B]/12 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#EFEBE2] text-[#52504A] font-medium border-b border-[#18181B]/10">
                    <th className="py-3 px-4">Test title</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Correct / incorrect</th>
                    <th className="py-3 px-4">Accuracy</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Solutions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#18181B]/10">
                  {attempts.slice(0, 10).map((att) => {
                    const testObj = tests.find((t) => t.id === att.test_id)
                    const isAvailable = Boolean(testObj && testObj.is_published)
                    const attemptInfo = attemptOrderMap[att.id]
                    const isReattempt = attemptInfo?.isReattempt ?? false

                    return (
                      <tr key={att.id} className="hover:bg-[#F7F4EE]/70 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-[#18181B] max-w-xs">
                          <div className="flex items-center gap-2">
                            <span className="truncate">{testObj?.title || 'Archived test'}</span>
                            {isReattempt && (
                              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#EFEBE2] text-[#B45309] shrink-0">
                                Reattempt
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#18181B] tabular-nums">
                          {att.score} <span className="text-[#736E66] font-normal">/{att.total_marks}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums">
                          <span className="text-[#15803D] font-medium">+{att.correct_count}</span>
                          {' / '}
                          <span className="text-[#B91C1C] font-medium">-{att.incorrect_count}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium text-[#15803D] tabular-nums">
                          {att.accuracy_percentage}%
                        </td>
                        <td className="py-3.5 px-4 text-[#52504A] font-mono tabular-nums">
                          {new Date(att.submitted_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {isAvailable ? (
                            <button
                              onClick={() => {
                                grantAttemptAccess(att.id)
                                navigate(`/tests/result/${att.id}`)
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#EFEBE2] hover:bg-[#18181B] hover:text-[#F7F4EE] text-[#18181B] font-medium transition-colors text-xs cursor-pointer"
                            >
                              View analysis
                            </button>
                          ) : (
                            <span className="text-[#736E66] text-xs select-none">Expired</span>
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
      </div>
    </div>
  )
}
