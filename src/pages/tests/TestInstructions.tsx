import React, { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Info,
  ChevronRight,
  FileSpreadsheet
} from 'lucide-react'
import { fetchTestWithQuestions } from '../../services/testService'
import { MockTest, TestQuestion } from '../../types/test'
import { useAuth } from '../../context/AuthContext'

export const TestInstructions: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, openAuthModal } = useAuth()

  const [test, setTest] = useState<MockTest | null>(null)
  const [questions, setQuestions] = useState<TestQuestion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasAgreed, setHasAgreed] = useState(false)

  useEffect(() => {
    async function loadTest() {
      if (!id) return
      try {
        setIsLoading(true)
        const data = await fetchTestWithQuestions(id)
        setTest(data.test)
        setQuestions(data.questions)
      } catch (err) {
        console.error('Failed to load test instructions:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadTest()
  }, [id])

  const sectionBreakdown = useMemo(() => {
    const map: Record<string, number> = {}
    questions.forEach((q) => {
      const sec = q.section_name || 'General'
      map[sec] = (map[sec] || 0) + 1
    })
    return Object.entries(map).map(([name, count]) => ({
      name,
      count,
      marks: (count * (test?.positive_marks || 1)).toFixed(1),
    }))
  }, [questions, test])

  const handleStartExam = () => {
    if (!user) {
      openAuthModal()
      return
    }
    if (!hasAgreed) {
      alert('Please read and agree to the examination instructions by checking the declaration box below.')
      return
    }
    navigate(`/tests/exam/${id}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] pt-16 pb-20 animate-pulse">
        {/* Header Skeleton */}
        <section className="py-8 border-b border-[#18181B]/10 dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1C1C1F]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] shrink-0 mt-0.5" />
            <div className="space-y-2.5 flex-1">
              <div className="h-3.5 w-32 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
              <div className="h-7 w-2/3 max-w-md rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            </div>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* 4-Spec Strip Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#18181B]/12 dark:border-white/12 rounded-xl bg-[#FCFBF8] dark:bg-[#1C1C1F] divide-y sm:divide-y-0 sm:divide-x divide-[#18181B]/10 dark:divide-white/10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-[#EFEBE2] dark:bg-[#26262A] shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 w-14 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-4 w-20 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
              </div>
            ))}
          </div>

          {/* Section Breakdown Skeleton */}
          <div className="academic-card p-6 space-y-4">
            <div className="h-5 w-44 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center justify-between py-2 border-b border-[#18181B]/10 dark:border-white/10">
                  <div className="h-4 w-1/3 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-4 w-16 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                  <div className="h-4 w-16 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines Card Skeleton */}
          <div className="academic-card p-6 space-y-3">
            <div className="h-5 w-48 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="h-3.5 w-full rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="h-3.5 w-5/6 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
            <div className="h-3.5 w-4/5 rounded bg-[#EFEBE2] dark:bg-[#26262A]" />
          </div>
        </div>
      </div>
    )
  }

  if (!test) {
    return (
      <div className="pt-24 pb-20 min-h-screen bg-[#F7F4EE] dark:bg-[#141416] flex items-center justify-center p-4">
        <div className="academic-card p-8 text-center max-w-md space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#B91C1C] dark:text-[#F87171] mx-auto" strokeWidth={1.5} />
          <h2 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6]">Exam not found</h2>
          <p className="text-sm text-[#52504A] dark:text-[#A6A29A]">This mock test is either unpublished or does not exist.</p>
          <Link to="/tests" className="inline-block px-5 py-2.5 rounded-lg bg-[#18181B] text-[#F7F4EE] dark:bg-[#EFECE6] dark:text-[#141416] text-xs font-medium">
            Back to mock tests
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20">
      {/* Header */}
      <section className="py-8 border-b border-[#18181B]/10 dark:border-white/10 bg-[#FCFBF8] dark:bg-[#1C1C1F]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-start gap-3.5">
            <button
              onClick={() => navigate('/tests')}
              className="p-2 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] hover:bg-[#18181B] hover:text-[#F7F4EE] text-[#18181B] dark:text-[#EFECE6] transition-colors mt-0.5 cursor-pointer"
              title="Back to tests"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div>
              <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">
                {test.category} examination
              </span>
              <h1 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6] mt-1">
                {test.title}
              </h1>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* 4 Key Specs Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#18181B]/12 dark:border-white/12 rounded-xl bg-[#FCFBF8] dark:bg-[#1C1C1F] divide-y sm:divide-y-0 sm:divide-x divide-[#18181B]/10 font-mono">
          <div className="p-4 flex items-center gap-3">
            <Clock className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-[#736E66] dark:text-[#858179]">Duration</p>
              <p className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6] tabular-nums">{test.duration_minutes} mins</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <Award className="w-4 h-4 text-[#52504A] dark:text-[#A6A29A] shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-[#736E66] dark:text-[#858179]">Total marks</p>
              <p className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6] tabular-nums">{test.total_marks}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#4CC38A] shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-[#736E66] dark:text-[#858179]">Correct</p>
              <p className="text-sm font-semibold text-[#15803D] dark:text-[#4CC38A] tabular-nums">+{test.positive_marks} marks</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-[#B91C1C] dark:text-[#F87171] shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-[#736E66] dark:text-[#858179]">Negative</p>
              <p className="text-sm font-semibold text-[#B91C1C] dark:text-[#F87171] tabular-nums">-{test.negative_marks}</p>
            </div>
          </div>
        </div>

        {/* Section Breakdown Table */}
        <div className="academic-card p-6">
          <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6] mb-4 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
            <span>Sectional question pattern ({sectionBreakdown.length} sections)</span>
          </h3>

          <div className="overflow-x-auto border border-[#18181B]/10 dark:border-white/10 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] font-medium border-b border-[#18181B]/10 dark:border-white/10">
                  <th className="py-2.5 px-4">Section name</th>
                  <th className="py-2.5 px-4 text-center">Questions</th>
                  <th className="py-2.5 px-4 text-right">Maximum marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18181B]/10">
                {sectionBreakdown.map((sec, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4 font-medium text-[#18181B] dark:text-[#EFECE6]">{sec.name}</td>
                    <td className="py-3 px-4 text-center text-[#52504A] dark:text-[#A6A29A] font-mono tabular-nums">{sec.count}</td>
                    <td className="py-3 px-4 text-right font-mono font-medium text-[#18181B] dark:text-[#EFECE6] tabular-nums">{sec.marks}</td>
                  </tr>
                ))}
                <tr className="bg-[#EFEBE2] dark:bg-[#26262A]/60 font-semibold border-t border-[#18181B]/15">
                  <td className="py-3 px-4 text-[#18181B] dark:text-[#EFECE6]">Total</td>
                  <td className="py-3 px-4 text-center text-[#18181B] dark:text-[#EFECE6] font-mono tabular-nums">{questions.length}</td>
                  <td className="py-3 px-4 text-right text-[#18181B] dark:text-[#EFECE6] font-mono tabular-nums">{test.total_marks}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Standard Examination Instructions */}
        <div className="academic-card p-6 space-y-4 text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
          <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
            <span>Examination instructions</span>
          </h3>

          <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
            <li>Total examination duration is <strong className="text-[#18181B] dark:text-[#EFECE6]">{test.duration_minutes} minutes</strong>.</li>
            <li>The exam automatically submits when the countdown clock reaches 00:00:00.</li>
            <li>Each question has four options with one official correct answer.</li>
            <li>Use the question palette to switch sections or jump directly to any question.</li>
            <li>You may change or clear any selected option prior to final submission.</li>
          </ul>

          <div className="pt-4 border-t border-[#18181B]/10 dark:border-white/10">
            <p className="text-xs font-medium text-[#18181B] dark:text-[#EFECE6] mb-3">Question palette status legend</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#EDF5EE] border border-[#15803D]/20">
                <span className="w-6 h-6 rounded-[5px] bg-[#15803D] text-white font-mono font-medium flex items-center justify-center">1</span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Answered</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#FEF2F2] border border-[#B91C1C]/20">
                <span className="w-6 h-6 rounded-[5px] bg-[#B91C1C] text-white font-mono font-medium flex items-center justify-center">2</span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Not answered</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-purple-50 border border-purple-700/20">
                <span className="w-6 h-6 rounded-[5px] bg-purple-700 text-white font-mono font-medium flex items-center justify-center">3</span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Marked review</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#EFEBE2] dark:bg-[#26262A] border border-[#18181B]/12 dark:border-white/12">
                <span className="w-6 h-6 rounded-[5px] bg-[#D6D1C7] text-[#18181B] dark:text-[#EFECE6] font-mono font-medium flex items-center justify-center">4</span>
                <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Not visited</span>
              </div>
            </div>
          </div>
        </div>

        {/* Declaration & CTA */}
        <div className="academic-card p-6 space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={hasAgreed}
              onChange={(e) => setHasAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#18181B] rounded border-[#18181B]/30 cursor-pointer"
            />
            <span className="text-xs sm:text-sm text-[#52504A] dark:text-[#A6A29A] leading-normal select-none">
              I have read and understood all instructions above and agree to follow the examination rules sincerely.
            </span>
          </label>

          <button
            onClick={handleStartExam}
            disabled={!hasAgreed}
            className="w-full h-11 px-6 rounded-lg bg-[#18181B] hover:bg-[#B45309] disabled:opacity-45 text-[#F7F4EE] font-medium text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Proceed to examination room</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  )
}
