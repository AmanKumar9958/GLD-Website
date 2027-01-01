import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Computer,
  Briefcase,
  Users,
  CheckCircle2,
  Smartphone,
  Award,
  ClipboardCheck,
  Keyboard
} from 'lucide-react'
import { fetchPublishedTests } from '../services/testService'
import { MockTest } from '../types/test'
import { HeroWorkbenchPreview } from '../components/home/HeroWorkbenchPreview'

const courseCategories = [
  {
    id: 'academics',
    index: '01',
    icon: BookOpen,
    title: 'School & Foundation',
    badge: 'Classes 8th to 12th',
    desc: 'Structured classroom grounding in CBSE & State board subjects, Science (PCB), and Arts with regular chapter tests.',
    highlights: [
      'Classes 8th–10th All Subjects',
      'Classes 11th & 12th Science (PCB)',
      'Classes 11th & 12th Arts Stream'
    ],
  },
  {
    id: 'competitive',
    index: '02',
    icon: Briefcase,
    title: 'Competitive Exams & CBT',
    badge: 'Government & Court Exams',
    desc: 'Focused coaching for Supreme Court, High Court, SSC, Banking, and Railways paired with full-length CBT mock tests.',
    highlights: [
      'Supreme Court & High Court JCA / Clerk',
      'SSC CGL, CHSL, MTS & GD',
      'Banking, Railways & State PSCs'
    ],
  },
  {
    id: 'technical',
    index: '03',
    icon: Computer,
    title: 'Practical & Computer Skills',
    badge: 'Career Readiness',
    desc: 'Hands-on computer lab sessions covering office software, DCA/ADCA diplomas, touch typing, and spoken English.',
    highlights: [
      'Computer Applications (DCA / ADCA)',
      'English & Hindi Typing Speed Drills',
      'Spoken English & Communication'
    ],
  },
]

const studyFeatures = [
  {
    tag: '01',
    title: 'Concept-first classroom teaching',
    desc: 'Every chapter begins with core principles and solved examples before moving to shortcut methods and timed drills.',
    icon: Award,
  },
  {
    tag: '02',
    title: 'Authentic CBT examination engine',
    desc: 'Timed countdowns, section switching, negative marking, and question-by-question keys matching real recruitment portals.',
    icon: ClipboardCheck,
  },
  {
    tag: '03',
    title: 'Exam-grade typing skill lab',
    desc: 'Calculates Net WPM, KDPH, and SSC full/half mistakes using word-alignment diffing without cascading errors.',
    icon: Keyboard,
  },
  {
    tag: '04',
    title: 'Small batches and doubt support',
    desc: 'Dedicated faculty track weekly progress in classroom batches so weak topics are addressed early.',
    icon: Users,
  },
  {
    tag: '05',
    title: 'Curated notes and study modules',
    desc: 'Concise formula sheets, solved previous-year question sets, and weekend revision tests across streams.',
    icon: BookOpen,
  },
  {
    tag: '06',
    title: 'Offline campus plus Android app',
    desc: 'Learn in person at our Badarpur campus and continue CBT mock tests anytime on our Android application.',
    icon: Smartphone,
  }
]

const trainingFlow = [
  {
    step: '01 / Classroom',
    title: 'Concept lectures & notes',
    detail: 'Structured offline classes in Badarpur covering school board syllabi, mathematics, reasoning, and general studies.',
  },
  {
    step: '02 / Simulation',
    title: 'Timed CBT & typing practice',
    detail: 'Switch directly from printed exercises to our web and Android mock exams with negative marking and speed diffs.',
  },
  {
    step: '03 / Review',
    title: 'Sectional analysis & solutions',
    detail: 'Compare multiple test attempts, inspect omitted or mistyped words, and fix recurring errors with faculty.',
  }
]

const Home: React.FC = () => {
  const [featuredTests, setFeaturedTests] = useState<MockTest[]>([])
  const [loadingTests, setLoadingTests] = useState(true)

  useEffect(() => {
    async function getTests() {
      try {
        const tests = await fetchPublishedTests()
        setFeaturedTests(tests.slice(0, 3))
      } catch (err) {
        console.error('Error fetching tests for homepage:', err)
      } finally {
        setLoadingTests(false)
      }
    }
    getTests()
  }, [])

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-16 md:pb-0">
      {/* ── 1. HERO SECTION (Asymmetric Split + Interactive Workbench) ── */}
      <section className="border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-6">
              <p className="font-mono text-xs text-[#736E66] dark:text-[#858179]">
                Badarpur, New Delhi &bull; Campus &amp; Exam Portal
              </p>

              <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-[#18181B] dark:text-[#EFECE6] tracking-[-0.025em] leading-[1.08]">
                Where school foundation meets competitive readiness
              </h1>

              <p className="text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed max-w-lg">
                Classroom coaching for Classes 8th to 12th, timed CBT mock tests for SSC and Court exams, and precision typing practice in one quiet workspace.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/tests"
                  className="h-11 px-6 rounded-lg bg-[#18181B] hover:bg-[#27272A] dark:bg-[#EFECE6] dark:hover:bg-white text-[#F7F4EE] dark:text-[#141416] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150"
                >
                  <span>Explore mock tests</span>
                  <ArrowRight className="w-4 h-4 text-[#D97706]" strokeWidth={1.5} />
                </Link>

                <Link
                  to="/courses"
                  className="h-11 px-6 rounded-lg bg-[#FCFBF8] hover:bg-[#EFEBE2] dark:bg-[#1C1C1F] dark:hover:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6] text-sm font-medium border border-[#18181B]/15 dark:border-white/12 inline-flex items-center justify-center gap-2 transition-colors duration-150"
                >
                  <span>Browse courses</span>
                </Link>
              </div>
            </div>

            {/* Right Interactive Product Preview */}
            <div className="lg:col-span-7">
              <HeroWorkbenchPreview />
            </div>
          </div>

          {/* Grounded Platform Specs Strip */}
          <div className="mt-12 sm:mt-16 pt-6 border-t border-[#18181B]/10 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <span className="block font-mono text-xs text-[#736E66] dark:text-[#858179]">School classes</span>
              <span className="block font-heading font-medium text-base text-[#18181B] dark:text-[#EFECE6] mt-1">
                8th to 12th (PCB &amp; Arts)
              </span>
            </div>
            <div>
              <span className="block font-mono text-xs text-[#736E66] dark:text-[#858179]">Exam simulation</span>
              <span className="block font-heading font-medium text-base text-[#18181B] dark:text-[#EFECE6] mt-1">
                Sectional CBT mock series
              </span>
            </div>
            <div>
              <span className="block font-mono text-xs text-[#736E66] dark:text-[#858179]">Skill testing</span>
              <span className="block font-heading font-medium text-base text-[#18181B] dark:text-[#EFECE6] mt-1">
                Net WPM, KDPH &amp; mistake diff
              </span>
            </div>
            <div>
              <span className="block font-mono text-xs text-[#736E66] dark:text-[#858179]">Offline center</span>
              <span className="block font-heading font-medium text-base text-[#18181B] dark:text-[#EFECE6] mt-1">
                Hari Nagar Extn, Badarpur
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. FEATURED CBT MOCK TESTS ── */}
      <section className="py-16 sm:py-20 bg-[#EFEBE2]/55 dark:bg-[#1C1C1F]/60 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#18181B]/10 dark:border-white/10">
            <div>
              <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Online examination portal</span>
              <h2 className="font-heading font-semibold text-2xl sm:text-4xl text-[#18181B] dark:text-[#EFECE6] mt-1">
                All-India CBT mock test series
              </h2>
              <p className="text-[#52504A] dark:text-[#A6A29A] text-sm sm:text-base mt-2 max-w-xl">
                Timed examinations with question palettes, negative marking rules, and complete answer-key breakdowns.
              </p>
            </div>

            <Link
              to="/tests"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#18181B] dark:text-[#EFECE6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors shrink-0"
            >
              <span>View all mock tests</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loadingTests ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="academic-card p-6 animate-pulse flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="h-5 bg-[#EFEBE2] dark:bg-[#26262A] rounded-[5px] w-20" />
                      <div className="h-4 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-12" />
                    </div>
                    <div className="h-6 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-4/5 mb-2.5" />
                    <div className="space-y-2 mb-5">
                      <div className="h-3.5 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-full" />
                      <div className="h-3.5 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-3/4" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#18181B]/10 dark:border-white/10">
                      {[1, 2, 3].map((col) => (
                        <div key={col} className="space-y-1.5">
                          <div className="h-3 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-10" />
                          <div className="h-4 bg-[#EFEBE2] dark:bg-[#26262A] rounded w-12" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="h-10 bg-[#EFEBE2] dark:bg-[#26262A] rounded-lg w-full" />
                </div>
              ))
            ) : featuredTests.length > 0 ? (
              featuredTests.map((test) => (
                <div
                  key={test.id}
                  className="academic-card p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] px-2 py-0.5 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A]">
                        {test.category || 'General'}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#15803D] dark:text-[#4CC38A]">
                        {test.is_free ? 'Free' : `₹${test.price}`}
                      </span>
                    </div>

                    <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6] leading-snug mb-2">
                      {test.title}
                    </h3>

                    <p className="text-sm text-[#52504A] dark:text-[#A6A29A] line-clamp-2 leading-relaxed mb-5">
                      {test.description || 'Full-length computer-based mock exam adhering to current recruiting patterns.'}
                    </p>

                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#18181B]/10 dark:border-white/10 mb-5 font-mono tabular-nums">
                      <div>
                        <span className="block text-xs text-[#736E66] dark:text-[#858179]">Time</span>
                        <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">{test.duration_minutes}m</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#736E66] dark:text-[#858179]">Marks</span>
                        <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">{test.total_marks}</span>
                      </div>
                      <div>
                        <span className="block text-xs text-[#736E66] dark:text-[#858179]">Negative</span>
                        <span className="text-sm font-medium text-[#18181B] dark:text-[#EFECE6]">
                          {test.negative_marks > 0 ? `-${test.negative_marks}` : 'None'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/tests/${test.id}`}
                    className="h-10 px-4 rounded-lg bg-[#18181B] hover:bg-[#B45309] dark:bg-[#EFECE6] dark:hover:bg-[#F59E0B] text-[#F7F4EE] dark:text-[#141416] dark:hover:text-white text-xs font-medium inline-flex items-center justify-between transition-colors duration-150"
                  >
                    <span>Attempt mock test</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              ))
            ) : (
              [
                { title: 'Supreme Court JCA mock test', cat: 'Court Exams', time: '120m', marks: '100' },
                { title: 'SSC CGL Tier-1 full length mock', cat: 'SSC', time: '60m', marks: '200' },
                { title: 'Patna High Court clerk practice', cat: 'High Court', time: '90m', marks: '100' },
              ].map((item, idx) => (
                <div key={idx} className="academic-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs text-[#52504A] dark:text-[#A6A29A] px-2 py-0.5 rounded-[5px] bg-[#EFEBE2] dark:bg-[#26262A]">
                        {item.cat}
                      </span>
                      <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">{item.time} &bull; {item.marks} marks</span>
                    </div>
                    <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#52504A] dark:text-[#A6A29A] mb-5 leading-relaxed">
                      Structured exam series with bilingual solutions, sectional breakdowns, and attempt history.
                    </p>
                  </div>
                  <Link
                    to="/tests"
                    className="h-10 px-4 rounded-lg bg-[#18181B] hover:bg-[#B45309] dark:bg-[#EFECE6] dark:hover:bg-[#F59E0B] text-[#F7F4EE] dark:text-[#141416] dark:hover:text-white text-xs font-medium inline-flex items-center justify-between transition-colors duration-150"
                  >
                    <span>Open mock tests</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ── 3. COURSE PATHWAYS (Booklet Index Layout) ── */}
      <section className="py-16 sm:py-20 bg-[#F7F4EE] dark:bg-[#141416] border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Structured academic streams</span>
            <h2 className="font-heading font-semibold text-2xl sm:text-4xl text-[#18181B] dark:text-[#EFECE6] mt-1">
              Educational programs built for clarity
            </h2>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-sm sm:text-base mt-2">
              Three distinct tracks spanning school board subjects, competitive recruitment examinations, and practical computer literacy.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {courseCategories.map((cat) => {
              const Icon = cat.icon
              return (
                <div
                  key={cat.id}
                  className="academic-card p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#18181B]/10 dark:border-white/10">
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#52504A] dark:text-[#A6A29A]" strokeWidth={1.5} />
                        <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">{cat.index}</span>
                      </div>
                      <span className="text-xs font-medium text-[#B45309] dark:text-[#F59E0B]">
                        {cat.badge}
                      </span>
                    </div>

                    <h3 className="font-heading font-semibold text-xl text-[#18181B] dark:text-[#EFECE6] mb-2">
                      {cat.title}
                    </h3>
                    <p className="text-[#52504A] dark:text-[#A6A29A] text-sm leading-relaxed mb-6">
                      {cat.desc}
                    </p>

                    <div className="space-y-2.5 mb-8">
                      {cat.highlights.map((item) => (
                        <div key={item} className="flex items-start gap-2.5 text-sm text-[#18181B] dark:text-[#EFECE6]">
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#4CC38A] shrink-0 mt-0.5" strokeWidth={1.5} />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/courses"
                    className="inline-flex items-center justify-between w-full pt-4 border-t border-[#18181B]/10 dark:border-white/10 text-sm font-medium text-[#18181B] dark:text-[#EFECE6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors group"
                  >
                    <span>View full syllabus and timings</span>
                    <ArrowRight className="w-4 h-4 text-[#736E66] dark:text-[#858179] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B]" strokeWidth={1.5} />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 4. INSTITUTIONAL METHODOLOGY (Ledger List Layout, not generic Bento) ── */}
      <section className="py-16 sm:py-20 bg-[#FCFBF8] dark:bg-[#1C1C1F]/40 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Pedagogy &amp; tooling</span>
              <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6]">
                Built for steady, measurable progress
              </h2>
              <p className="text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                Combining offline classroom discipline with computer-based examination software used across government recruitments.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#18181B]/10 dark:divide-white/10 border-y border-[#18181B]/10 dark:border-white/10">
              {studyFeatures.map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.tag}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
                  >
                    <div className="sm:col-span-5 flex items-center gap-3">
                      <span className="font-mono text-xs text-[#736E66] dark:text-[#858179] w-6 shrink-0">{feat.tag}</span>
                      <Icon className="w-4 h-4 text-[#52504A] dark:text-[#A6A29A] shrink-0" strokeWidth={1.5} />
                      <h3 className="font-heading font-medium text-base text-[#18181B] dark:text-[#EFECE6]">
                        {feat.title}
                      </h3>
                    </div>
                    <p className="sm:col-span-7 text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed sm:pl-0 pl-9">
                      {feat.desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. ANDROID APP SPOTLIGHT (Dark Ink Surface, Zero Glow Blobs) ── */}
      <section className="py-16 sm:py-20 bg-[#141416] text-[#EFECE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="font-mono text-xs text-[#D97706]">
                Official Android application
              </span>

              <h2 className="font-heading font-semibold text-3xl sm:text-4xl text-[#EFECE6] leading-tight">
                Continue your CBT mock tests on mobile
              </h2>

              <p className="text-[#A6A29A] text-sm sm:text-base leading-relaxed max-w-xl">
                Take full-length mock tests, inspect sectional accuracy, and sync your test attempts between our web portal and your Android device.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#1C1C1F] border border-white/10">
                  <h4 className="text-sm font-medium text-[#EFECE6]">
                    Synchronized exam timer
                  </h4>
                  <p className="text-xs text-[#A6A29A] mt-1">
                    Sectional switching, negative marking, and question palette status.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#1C1C1F] border border-white/10">
                  <h4 className="text-sm font-medium text-[#EFECE6]">
                    Detailed scorecards
                  </h4>
                  <p className="text-xs text-[#A6A29A] mt-1">
                    Question explanations, diagram zooming, and reattempt comparisons.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="https://play.google.com/store/apps/details?id=com.solostackdev.gldshikshalaya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#EFECE6] hover:bg-white text-[#18181B] px-5 py-3 rounded-lg font-medium transition-colors duration-150"
                >
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M3.6 1.48L14.37 12 3.6 22.52c-.38-.34-.6-.83-.6-1.37V2.85c0-.54.22-1.03.6-1.37z" />
                    <path fill="#FBBC04" d="M17.7 8.78L14.37 12l3.33 3.22 3.75-2.15c.67-.38.67-1.76 0-2.14l-3.75-2.15z" />
                    <path fill="#34A853" d="M14.37 12L3.6 22.52c.45.41 1.13.46 1.69.14l12.41-7.14L14.37 12z" />
                    <path fill="#EA4335" d="M17.7 8.78L5.29 1.64C4.73 1.32 4.05 1.37 3.6 1.78L14.37 12l3.33-3.22z" />
                  </svg>
                  <div className="text-left">
                    <span className="block text-[11px] text-[#52504A] leading-none">Get it on</span>
                    <span className="text-sm font-semibold text-[#18181B]">Google Play</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Clean App Interface Sample Panel */}
            <div className="lg:col-span-5">
              <div className="bg-[#1C1C1F] border border-white/12 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 font-mono text-xs">
                  <span className="text-[#EFECE6]">Supreme Court JCA Mock</span>
                  <span className="text-[#D97706] tabular-nums">45:12</span>
                </div>

                <div className="space-y-3">
                  <span className="font-mono text-xs text-[#858179]">Question 14 of 100 &bull; General Studies</span>
                  <p className="text-sm text-[#EFECE6] leading-relaxed">
                    Which article of the Constitution provides for a High Court for each state?
                  </p>
                  <div className="space-y-2 pt-1 text-xs">
                    <div className="p-3 rounded-lg bg-[#26262A] text-[#A6A29A] flex justify-between">
                      <span>Article 50</span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#1E2E24] border border-[#4CC38A]/40 text-[#EFECE6] font-medium flex justify-between">
                      <span>Article 214</span>
                      <span className="text-[#4CC38A] font-mono">Selected</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. LEARNING WORKFLOW (Factual Three-Stage Format) ── */}
      <section className="py-16 sm:py-20 bg-[#F7F4EE] dark:bg-[#141416] border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Study cadence</span>
            <h2 className="font-heading font-semibold text-2xl sm:text-4xl text-[#18181B] dark:text-[#EFECE6] mt-1">
              How students prepare at GLD Shikshalaya
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trainingFlow.map((item) => (
              <div key={item.step} className="academic-card p-6 space-y-3">
                <span className="font-mono text-xs text-[#736E66] dark:text-[#858179] block">{item.step}</span>
                <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6]">{item.title}</h3>
                <p className="text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 7. CLOSING CTA ── */}
      <section className="py-16 sm:py-20 bg-[#EFEBE2] dark:bg-[#1C1C1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-heading font-semibold text-2xl sm:text-4xl text-[#18181B] dark:text-[#EFECE6]">
              Visit our Badarpur campus or start practicing online
            </h2>
            <p className="text-sm sm:text-base text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              Speak with faculty about upcoming school or competitive batches, or jump straight into a timed mock exam or typing drill.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="h-11 px-6 rounded-lg bg-[#18181B] hover:bg-[#27272A] dark:bg-[#EFECE6] dark:hover:bg-white text-[#F7F4EE] dark:text-[#141416] text-sm font-medium inline-flex items-center justify-center transition-colors duration-150"
            >
              Book campus counseling
            </Link>
            <Link
              to="/typing-tests/practice"
              className="h-11 px-6 rounded-lg bg-[#FCFBF8] hover:bg-white dark:bg-[#26262A] dark:hover:bg-[#2E2E33] text-[#18181B] dark:text-[#EFECE6] text-sm font-medium border border-[#18181B]/15 dark:border-white/12 inline-flex items-center justify-center transition-colors duration-150"
            >
              Try free typing drill
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
