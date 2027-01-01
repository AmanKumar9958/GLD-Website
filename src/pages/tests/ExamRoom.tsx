import React, { useEffect, useState, useMemo, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  RotateCcw,
  Send,
  HelpCircle,
  CheckCircle2,
  X,
  User as UserIcon,
  LayoutGrid
} from 'lucide-react'
import { submitTestAttempt, grantAttemptAccess } from '../../services/testService'
import { StudentAnswerItem, QuestionStatus } from '../../types/test'
import { useAuth } from '../../context/AuthContext'
import { useTestWithQuestions, queryKeys } from '../../hooks/useAppQueries'

export const ExamRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: testData, isLoading, isError } = useTestWithQuestions(id)
  const test = testData?.test ?? null
  const questions = testData?.questions ?? []

  const [currentIndex, setCurrentIndex] = useState(0)
  const [activeSection, setActiveSection] = useState<string>('')
  const [answers, setAnswers] = useState<Record<string, { optionIndex: number | null; isMarked: boolean; timeSpent: number }>>({})
  const [visitedQuestions, setVisitedQuestions] = useState<Record<string, boolean>>({})

  const [timeLeft, setTimeLeft] = useState<number>(0)

  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false)

  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [showSectionSwitchModal, setShowSectionSwitchModal] = useState(false)
  const [pendingSectionSwitch, setPendingSectionSwitch] = useState<string | null>(null)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const initializedTestIdRef = useRef<string | null>(null)

  const submitMutation = useMutation({
    mutationFn: submitTestAttempt,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.studentAttempts(user?.id) })
      grantAttemptAccess(result.attemptId)
      navigate(`/tests/result/${result.attemptId}`, { replace: true })
    },
    onError: (err: any) => {
      alert('Failed to submit exam: ' + err.message)
    },
  })
  const isSubmitting = submitMutation.isPending

  useEffect(() => {
    if (!isLoading && (isError || (id && !test))) {
      alert('Failed to load test questions. Redirecting to tests catalog.')
      navigate('/tests')
    }
  }, [isLoading, isError, id, test, navigate])

  useEffect(() => {
    if (!test || initializedTestIdRef.current === test.id) return
    initializedTestIdRef.current = test.id

    if (questions.length > 0) {
      const firstSec = questions[0].section_name || 'General'
      setActiveSection(firstSec)
      setVisitedQuestions({ [questions[0].id]: true })
    }
    setTimeLeft(test.duration_minutes * 60)
  }, [test, questions])

  useEffect(() => {
    if (timeLeft <= 0 || isLoading || isSubmitting) return

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })

      if (questions[currentIndex]) {
        const qId = questions[currentIndex].id
        setAnswers((prev) => ({
          ...prev,
          [qId]: {
            optionIndex: prev[qId]?.optionIndex ?? null,
            isMarked: prev[qId]?.isMarked ?? false,
            timeSpent: (prev[qId]?.timeSpent ?? 0) + 1,
          },
        }))
      }
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [timeLeft, isLoading, isSubmitting, currentIndex, questions])

  const sections = useMemo(() => {
    const set = new Set<string>()
    questions.forEach((q) => set.add(q.section_name || 'General'))
    return Array.from(set)
  }, [questions])

  const sectionQuestions = useMemo(() => {
    return questions.filter((q) => (q.section_name || 'General') === activeSection)
  }, [questions, activeSection])

  const currentQuestion = questions[currentIndex]

  const getQuestionStatus = (qId: string): QuestionStatus => {
    const ans = answers[qId]
    const isVisited = visitedQuestions[qId]

    if (ans?.isMarked && ans.optionIndex !== null) return 'marked_and_answered'
    if (ans?.isMarked) return 'marked'
    if (ans?.optionIndex !== null && ans?.optionIndex !== undefined) return 'answered'
    if (isVisited) return 'not_answered'
    return 'not_visited'
  }

  const summary = useMemo(() => {
    let answered = 0
    let notAnswered = 0
    let marked = 0
    let notVisited = 0

    questions.forEach((q) => {
      const status = getQuestionStatus(q.id)
      if (status === 'answered' || status === 'marked_and_answered') answered++
      else if (status === 'marked') marked++
      else if (status === 'not_answered') notAnswered++
      else notVisited++
    })

    return { answered, notAnswered, marked, notVisited }
  }, [questions, answers, visitedQuestions])

  const navigateToQuestion = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= questions.length) return
    const targetQ = questions[targetIdx]
    setCurrentIndex(targetIdx)
    setActiveSection(targetQ.section_name || 'General')
    setVisitedQuestions((prev) => ({ ...prev, [targetQ.id]: true }))
    setMobilePaletteOpen(false)
  }

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion) return
    const qId = currentQuestion.id
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        optionIndex: optIdx,
        isMarked: prev[qId]?.isMarked ?? false,
        timeSpent: prev[qId]?.timeSpent ?? 0,
      },
    }))
  }

  const handleClearResponse = () => {
    if (!currentQuestion) return
    const qId = currentQuestion.id
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        optionIndex: null,
        isMarked: false,
        timeSpent: prev[qId]?.timeSpent ?? 0,
      },
    }))
  }

  const handleMarkForReviewAndNext = () => {
    if (!currentQuestion) return
    const qId = currentQuestion.id
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        optionIndex: prev[qId]?.optionIndex ?? null,
        isMarked: true,
        timeSpent: prev[qId]?.timeSpent ?? 0,
      },
    }))
    if (currentIndex < questions.length - 1) {
      navigateToQuestion(currentIndex + 1)
    } else {
      setShowSubmitModal(true)
    }
  }

  const handleSaveAndNext = () => {
    if (currentIndex < questions.length - 1) {
      navigateToQuestion(currentIndex + 1)
    } else {
      setShowSubmitModal(true)
    }
  }

  const handleSectionTabClick = (secName: string) => {
    if (secName === activeSection) return
    setPendingSectionSwitch(secName)
    setShowSectionSwitchModal(true)
  }

  const confirmSectionSwitch = () => {
    if (pendingSectionSwitch) {
      const firstQIdx = questions.findIndex((q) => (q.section_name || 'General') === pendingSectionSwitch)
      if (firstQIdx !== -1) {
        navigateToQuestion(firstQIdx)
      }
    }
    setShowSectionSwitchModal(false)
    setPendingSectionSwitch(null)
  }

  const handleFinalSubmit = () => {
    if (!test || !user || submitMutation.isPending) return
    setShowSubmitModal(false)

    const payloadAnswers: StudentAnswerItem[] = questions.map((q) => ({
      question_id: q.id,
      selected_option_index: answers[q.id]?.optionIndex ?? null,
      is_marked_for_review: answers[q.id]?.isMarked ?? false,
      time_spent_seconds: answers[q.id]?.timeSpent ?? 0,
    }))

    const totalTimeSeconds = test.duration_minutes * 60 - timeLeft

    submitMutation.mutate({
      testId: test.id,
      userId: user.id,
      studentName: user.user_metadata?.name || user.email?.split('@')[0] || 'Student',
      studentEmail: user.email || '',
      answers: payloadAnswers,
      timeTakenSeconds: Math.max(1, totalTimeSeconds),
    })
  }

  const handleAutoSubmit = () => {
    alert('Time has expired. Submitting your test automatically.')
    handleFinalSubmit()
  }

  const formatTimer = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    const pad = (n: number) => String(n).padStart(2, '0')
    if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
    return `${pad(minutes)}:${pad(seconds)}`
  }

  if (isLoading || !test) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] flex flex-col animate-pulse">
        {/* Top Exam Header Skeleton */}
        <header className="bg-[#141416] px-4 sm:px-6 h-14 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-[#26262A]" />
            <div className="space-y-1.5">
              <div className="h-3.5 w-40 sm:w-56 rounded bg-[#26262A]" />
              <div className="h-2.5 w-28 rounded bg-[#26262A] hidden sm:block" />
            </div>
          </div>
          <div className="h-7 w-20 rounded-lg bg-[#26262A]" />
          <div className="h-8 w-24 rounded-lg bg-[#26262A]" />
        </header>

        {/* Section Tabs Skeleton */}
        <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border-b border-[#18181B]/10 dark:border-white/10 px-4 sm:px-6 py-2.5 flex items-center gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-6 w-24 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
          ))}
        </div>

        {/* Main CBT Question + Palette Skeleton */}
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 academic-card p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#18181B]/10 dark:border-white/10">
              <div className="h-5 w-28 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              <div className="h-5 w-20 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            </div>
            <div className="space-y-2.5">
              <div className="h-4 w-full rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              <div className="h-4 w-5/6 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            </div>
            <div className="space-y-3 pt-2">
              {[1, 2, 3, 4].map((opt) => (
                <div key={opt} className="h-12 w-full rounded-lg border border-[#18181B]/10 dark:border-white/10 bg-[#F7F4EE] dark:bg-[#26262A]/60" />
              ))}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 academic-card p-5 space-y-4">
            <div className="h-4 w-32 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 15 }).map((_, idx) => (
                <div key={idx} className="h-9 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const isLowTime = timeLeft <= 300

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] flex flex-col select-none text-[#18181B] dark:text-[#EFECE6] font-sans">
      {/* ── FOCUSED DARK TOP EXAM HEADER ── */}
      <header className="bg-[#141416] text-[#EFECE6] px-4 sm:px-6 h-14 flex items-center justify-between border-b border-white/10 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          <img src="/icon.png" alt="GLD" className="w-7 h-7 rounded-md object-contain flex-shrink-0 bg-[#1C1C1F] border border-white/12" />
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-medium font-heading text-[#EFECE6] truncate max-w-[180px] sm:max-w-md">
              {test.title}
            </h1>
            <p className="text-xs text-[#858179] truncate hidden sm:block">
              Section: <span className="text-[#D97706]">{activeSection}</span>
            </p>
          </div>
        </div>

        {/* Center Monotonic Timer */}
        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-lg font-mono text-xs sm:text-sm font-semibold tabular-nums border ${
            isLowTime
              ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
              : 'bg-[#1C1C1F] text-[#EFECE6] border-white/12'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.5} />
          <span>{formatTimer(timeLeft)}</span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobilePaletteOpen(true)}
            className="lg:hidden p-2 rounded-lg bg-[#1C1C1F] hover:bg-[#26262A] text-[#EFECE6] border border-white/12 cursor-pointer"
            title="Open question palette"
          >
            <LayoutGrid className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
          </button>

          <button
            onClick={() => setShowSubmitModal(true)}
            disabled={isSubmitting}
            className="h-8 px-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Submit test</span>
            <span className="sm:hidden">Submit</span>
          </button>
        </div>
      </header>

      {/* ── SECTION TABS ROW ── */}
      <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] border-b border-[#18181B]/10 dark:border-white/10 px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="font-mono text-xs text-[#736E66] dark:text-[#858179] whitespace-nowrap mr-1">
          Sections:
        </span>
        {sections.map((sec) => {
          const isActive = sec === activeSection
          const count = questions.filter((q) => (q.section_name || 'General') === sec).length
          return (
            <button
              key={sec}
              onClick={() => handleSectionTabClick(sec)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#18181B] text-[#F7F4EE]'
                  : 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6]'
              }`}
            >
              {sec} ({count})
            </button>
          )
        })}
      </div>

      {/* ── MAIN WORKSPACE ── */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Active Question */}
        <div className="lg:col-span-8 academic-card flex flex-col min-h-[560px]">
          {currentQuestion ? (
            <>
              <div className="p-4 sm:px-6 border-b border-[#18181B]/10 dark:border-white/10 flex items-center justify-between bg-[#EFEBE2] dark:bg-[#26262A]/55 rounded-t-xl">
                <span className="font-heading font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#EFECE6] tabular-nums">
                  Question {currentIndex + 1} of {questions.length}
                </span>

                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="px-2 py-0.5 rounded-[5px] bg-[#EDF5EE] dark:bg-[#15803D]/15 text-[#15803D] dark:text-[#4CC38A] border border-[#15803D]/20 font-medium">
                    +{currentQuestion.positive_marks ?? test.positive_marks}
                  </span>
                  <span className="px-2 py-0.5 rounded-[5px] bg-[#FEF2F2] dark:bg-[#B91C1C]/15 text-[#B91C1C] dark:text-[#F87171] border border-[#B91C1C]/20 font-medium">
                    -{currentQuestion.negative_marks ?? test.negative_marks}
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 space-y-4">
                <div className="text-sm sm:text-base font-medium text-[#18181B] dark:text-[#EFECE6] leading-relaxed whitespace-pre-line">
                  {currentQuestion.question_text}
                </div>

                {currentQuestion.question_image_url && (
                  <div className="p-3 border border-[#18181B]/12 dark:border-white/12 rounded-lg bg-[#F7F4EE] dark:bg-[#141416] inline-block">
                    <img
                      src={currentQuestion.question_image_url}
                      alt="Question diagram"
                      className="max-h-60 object-contain rounded"
                    />
                  </div>
                )}

                <div className="space-y-2.5 pt-2">
                  {(currentQuestion.options || []).map((opt, optIdx) => {
                    const letters = ['A', 'B', 'C', 'D']
                    const isSelected = answers[currentQuestion.id]?.optionIndex === optIdx
                    const optImg = currentQuestion.option_images?.[optIdx]?.trim()

                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectOption(optIdx)}
                        className={`p-3.5 sm:p-4 rounded-lg border transition-colors cursor-pointer flex items-start gap-3.5 min-h-[48px] ${
                          isSelected
                            ? 'bg-[#FDF8F2] dark:bg-[#B45309]/15 border-[#B45309]'
                            : 'bg-[#FCFBF8] dark:bg-[#1C1C1F] border-[#18181B]/12 dark:border-white/12 hover:border-[#18181B]/25 hover:bg-[#F7F4EE] dark:bg-[#141416]'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-[6px] flex items-center justify-center font-mono font-semibold text-xs shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? 'bg-[#B45309] text-white'
                              : 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A]'
                          }`}
                        >
                          {letters[optIdx]}
                        </div>
                        <div className="flex-1 space-y-2 min-w-0">
                          {opt && (
                            <div className="text-xs sm:text-sm font-medium text-[#18181B] dark:text-[#EFECE6] leading-normal">
                              {opt}
                            </div>
                          )}
                          {optImg && (
                            <div className="p-2 border border-[#18181B]/10 dark:border-white/10 rounded-md bg-[#F7F4EE] dark:bg-[#141416] inline-block max-w-full">
                              <img
                                src={optImg}
                                alt={`Option ${letters[optIdx]}`}
                                className="max-h-40 max-w-full object-contain rounded"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-4 border-t border-[#18181B]/10 dark:border-white/10 bg-[#EFEBE2] dark:bg-[#26262A]/55 rounded-b-xl flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleMarkForReviewAndNext}
                    className="h-9 px-3 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-700/25 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Review &amp; next</span>
                  </button>

                  <button
                    onClick={handleClearResponse}
                    className="h-9 px-3 rounded-lg bg-[#FCFBF8] dark:bg-[#1C1C1F] hover:bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] border border-[#18181B]/15 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Clear</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentIndex === 0}
                    onClick={() => navigateToQuestion(currentIndex - 1)}
                    className="h-9 px-3.5 rounded-lg bg-[#FCFBF8] dark:bg-[#1C1C1F] hover:bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] border border-[#18181B]/15 disabled:opacity-40 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                    <span>Previous</span>
                  </button>

                  {currentIndex === questions.length - 1 ? (
                    <button
                      onClick={() => setShowSubmitModal(true)}
                      className="h-9 px-4 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Submit test</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveAndNext}
                      className="h-9 px-4 rounded-lg bg-[#18181B] hover:bg-[#B45309] text-[#F7F4EE] text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Save &amp; next</span>
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-[#736E66] dark:text-[#858179] text-sm">No question selected.</div>
          )}
        </div>

        {/* Right: Candidate + Palette */}
        <div className="hidden lg:block lg:col-span-4 space-y-4">
          <div className="academic-card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#18181B] text-[#F7F4EE] flex items-center justify-center shrink-0">
              <UserIcon className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#18181B] dark:text-[#EFECE6] truncate">
                {user?.user_metadata?.name || user?.email?.split('@')[0] || 'Candidate'}
              </div>
              <div className="text-xs text-[#736E66] dark:text-[#858179] truncate">{user?.email}</div>
            </div>
          </div>

          <div className="academic-card p-5 space-y-4">
            <h4 className="font-mono text-xs font-medium text-[#52504A] dark:text-[#A6A29A] border-b border-[#18181B]/10 dark:border-white/10 pb-2.5">
              Question palette &bull; {activeSection}
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-[#EDF5EE] dark:bg-[#15803D]/15 border border-[#15803D]/20">
                <span className="w-5 h-5 rounded-[4px] bg-[#15803D] text-white font-mono text-[11px] flex items-center justify-center tabular-nums">
                  {summary.answered}
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Answered</span>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border border-[#B91C1C]/20">
                <span className="w-5 h-5 rounded-[4px] bg-[#B91C1C] text-white font-mono text-[11px] flex items-center justify-center tabular-nums">
                  {summary.notAnswered}
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Unanswered</span>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-700/20 dark:border-purple-400/25">
                <span className="w-5 h-5 rounded-[4px] bg-purple-700 text-white font-mono text-[11px] flex items-center justify-center tabular-nums">
                  {summary.marked}
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Marked</span>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] border border-[#18181B]/12 dark:border-white/12">
                <span className="w-5 h-5 rounded-[4px] bg-[#D6D1C7] dark:bg-[#3A3A40] text-[#18181B] dark:text-[#EFECE6] font-mono text-[11px] flex items-center justify-center tabular-nums">
                  {summary.notVisited}
                </span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Not visited</span>
              </div>
            </div>

            <div className="pt-1">
              <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto p-1">
                {sectionQuestions.map((q) => {
                  const globalIdx = questions.findIndex((item) => item.id === q.id)
                  const isCurrent = globalIdx === currentIndex
                  const status = getQuestionStatus(q.id)

                  let bgClass = 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] border-[#18181B]/15 hover:bg-[#E5E0D5]'
                  if (status === 'answered' || status === 'marked_and_answered') {
                    bgClass = 'bg-[#15803D] text-white border-[#15803D]'
                  } else if (status === 'marked') {
                    bgClass = 'bg-purple-700 text-white border-purple-700'
                  } else if (status === 'not_answered') {
                    bgClass = 'bg-[#B91C1C] text-white border-[#B91C1C]'
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => navigateToQuestion(globalIdx)}
                      className={`h-9 rounded-lg font-mono text-xs font-medium flex items-center justify-center border transition-colors cursor-pointer tabular-nums ${bgClass} ${
                        isCurrent ? 'ring-2 ring-[#18181B] ring-offset-1 ring-offset-[#FCFBF8]' : ''
                      }`}
                    >
                      {globalIdx + 1}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#18181B]/10 dark:border-white/10">
              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={isSubmitting}
                className="w-full h-10 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Submit exam</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE PALETTE DRAWER */}
      {mobilePaletteOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-[#141416]/60 lg:hidden">
          <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto border-t border-[#18181B]/15 space-y-4">
            <div className="flex items-center justify-between border-b border-[#18181B]/10 dark:border-white/10 pb-3">
              <h4 className="font-heading font-semibold text-sm text-[#18181B] dark:text-[#EFECE6]">
                Question palette &bull; {activeSection}
              </h4>
              <button
                onClick={() => setMobilePaletteOpen(false)}
                className="p-1.5 rounded-lg text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:text-[#EFECE6] cursor-pointer"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {sectionQuestions.map((q) => {
                const globalIdx = questions.findIndex((item) => item.id === q.id)
                const isCurrent = globalIdx === currentIndex
                const status = getQuestionStatus(q.id)

                let bgClass = 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6]'
                if (status === 'answered' || status === 'marked_and_answered') {
                  bgClass = 'bg-[#15803D] text-white'
                } else if (status === 'marked') {
                  bgClass = 'bg-purple-700 text-white'
                } else if (status === 'not_answered') {
                  bgClass = 'bg-[#B91C1C] text-white'
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => navigateToQuestion(globalIdx)}
                    className={`h-11 rounded-lg font-mono text-xs font-medium flex items-center justify-center cursor-pointer tabular-nums ${bgClass} ${
                      isCurrent ? 'ring-2 ring-[#18181B] ring-offset-1' : ''
                    }`}
                  >
                    {globalIdx + 1}
                  </button>
                )
              })}
            </div>

            <div className="pt-3 border-t border-[#18181B]/10 dark:border-white/10">
              <button
                onClick={() => {
                  setMobilePaletteOpen(false)
                  setShowSubmitModal(true)
                }}
                disabled={isSubmitting}
                className="w-full h-11 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" strokeWidth={1.5} />
                <span>Submit exam</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: CONFIRM SECTION SWITCH */}
      {showSectionSwitchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141416]/60">
          <div className="academic-card p-6 max-w-md w-full shadow-elevated space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] text-[#B45309] dark:text-[#F59E0B]">
                <HelpCircle className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">Switch section?</h3>
                <p className="text-xs text-[#52504A] dark:text-[#A6A29A]">Navigating to: {pendingSectionSwitch}</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              Your selected answers in the current section are saved automatically.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSectionSwitchModal(false)
                  setPendingSectionSwitch(null)
                }}
                className="h-9 px-4 rounded-lg border border-[#18181B]/15 text-[#18181B] dark:text-[#EFECE6] text-xs font-medium hover:bg-[#EFEBE2] dark:bg-[#26262A] cursor-pointer"
              >
                Stay here
              </button>
              <button
                onClick={confirmSectionSwitch}
                className="h-9 px-4 rounded-lg bg-[#18181B] text-[#F7F4EE] text-xs font-medium hover:bg-[#B45309] cursor-pointer"
              >
                Switch section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CONFIRM SUBMIT TEST */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141416]/60">
          <div className="academic-card p-6 max-w-md w-full shadow-elevated space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#EDF5EE] dark:bg-[#15803D]/15 text-[#15803D] dark:text-[#4CC38A]">
                <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">Final test submission</h3>
                <p className="text-xs text-[#52504A] dark:text-[#A6A29A]">Review your attempt summary before submitting.</p>
              </div>
            </div>

            <div className="bg-[#EFEBE2] dark:bg-[#26262A]/70 p-4 rounded-lg border border-[#18181B]/10 dark:border-white/10 grid grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <span className="text-[#736E66] dark:text-[#858179]">Total questions</span>
                <p className="font-semibold text-[#18181B] dark:text-[#EFECE6] text-sm tabular-nums">{questions.length}</p>
              </div>
              <div>
                <span className="text-[#736E66] dark:text-[#858179]">Answered</span>
                <p className="font-semibold text-[#15803D] dark:text-[#4CC38A] text-sm tabular-nums">{summary.answered}</p>
              </div>
              <div>
                <span className="text-[#736E66] dark:text-[#858179]">Marked for review</span>
                <p className="font-semibold text-purple-700 text-sm tabular-nums">{summary.marked}</p>
              </div>
              <div>
                <span className="text-[#736E66] dark:text-[#858179]">Unanswered</span>
                <p className="font-semibold text-[#B91C1C] dark:text-[#F87171] text-sm tabular-nums">{summary.notAnswered + summary.notVisited}</p>
              </div>
            </div>

            <p className="text-xs text-[#52504A] dark:text-[#A6A29A] leading-normal">
              Once submitted, this examination attempt closes and generates your scorecard immediately.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="h-9 px-4 rounded-lg border border-[#18181B]/15 text-[#18181B] dark:text-[#EFECE6] text-xs font-medium hover:bg-[#EFEBE2] dark:bg-[#26262A] cursor-pointer"
              >
                Return to exam
              </button>
              <button
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="h-9 px-4 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium cursor-pointer"
              >
                {isSubmitting ? 'Evaluating score...' : 'Confirm submission'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
