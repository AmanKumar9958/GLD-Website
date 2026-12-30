import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  Computer,
  Briefcase,
  ArrowRight,
  ShieldCheck,
  Users,
  MapPin,
  Check,
  ClipboardCheck,
  LucideIcon
} from 'lucide-react'

interface CourseItem {
  name: string
  duration: string
  mode: string
  batch: string
  description: string
  curriculum: string[]
  recommendedFor: string
}

interface Category {
  id: string
  title: string
  icon: LucideIcon
  badge: string
  summary: string
  courses: CourseItem[]
}

const courseCategories: Category[] = [
  {
    id: 'academics',
    title: 'School & Foundation',
    icon: BookOpen,
    badge: 'Classes 8th to 12th',
    summary: 'Building subject fundamentals with structured classroom guidance, daily problem sets, and board exam simulation.',
    courses: [
      {
        name: 'Class 8th, 9th & 10th (All Subjects Foundation)',
        duration: '1 Academic Year',
        mode: 'Classroom Offline',
        batch: 'Morning & Evening Batches',
        description: 'Comprehensive coverage of Mathematics, Science, Social Sciences, Hindi, and English as per State & CBSE board syllabus.',
        curriculum: [
          'Conceptual Science (Physics, Chemistry, Biology)',
          'Mathematics & Algebra foundations',
          'Social Sciences & Map work',
          'Weekly chapter tests & progress tracking'
        ],
        recommendedFor: 'Students aiming for strong board exam scores and early foundation'
      },
      {
        name: 'Class 11th & 12th — Science PCB (Physics, Chemistry, Biology)',
        duration: '2 Academic Years',
        mode: 'Classroom Offline',
        batch: 'Special Focus Batches',
        description: 'Targeted coaching for higher secondary board exams alongside preparation for medical and allied science exams.',
        curriculum: [
          'Detailed Theory & Numerical Problem Solving',
          'NCERT line-by-line concept breakdown',
          'Previous 10 Years solved board questions',
          'Sunday revision & doubt-clearing sessions'
        ],
        recommendedFor: 'Medical aspirants and Class 11–12 Science students'
      },
      {
        name: 'Class 11th & 12th — Arts & Humanities Stream',
        duration: '1 to 2 Years',
        mode: 'Classroom Offline',
        batch: 'Enrolling Now',
        description: 'Analytical coaching in History, Political Science, Geography, Economics, and Hindi for academic clarity.',
        curriculum: [
          'Structured answer-writing practice for boards',
          'Constitutional & historical timeline mastery',
          'Map point plotting & case studies',
          'Presentation & writing clarity'
        ],
        recommendedFor: 'Arts stream students and civil services foundation builders'
      }
    ]
  },
  {
    id: 'competitive',
    title: 'Competitive Exams & CBT',
    icon: Briefcase,
    badge: 'Government & Judicial',
    summary: 'Exam-focused methods, comprehensive GS notes, English comprehension, and daily computer-based mock tests.',
    courses: [
      {
        name: 'Supreme Court & High Court Recruitment (JCA & Clerk)',
        duration: '6 to 9 Months',
        mode: 'Classroom + CBT Portal',
        batch: 'Dedicated Court Batch',
        description: 'Targeted syllabus covering General English, Legal Aptitude, General Awareness, and Typing/Computer tests.',
        curriculum: [
          'High Court & Supreme Court PYQ analysis',
          'Legal terminology & constitutional GK',
          'Full-length computer-based mock tests',
          'Typing speed evaluation & drills'
        ],
        recommendedFor: 'Court assistant, clerk, and judicial service aspirants'
      },
      {
        name: 'SSC Target Series (CGL, CHSL, MTS & GD)',
        duration: '8 to 12 Months',
        mode: 'Classroom + CBT Portal',
        batch: 'Morning / Afternoon',
        description: 'Systematic modular coverage of Quantitative Aptitude, Logical Reasoning, General Awareness, and English.',
        curriculum: [
          'Arithmetic & Advanced Maths speed methods',
          'Reasoning tricks for accurate execution',
          'Static GK & current affairs compilations',
          'Sectional & full CBT Tier-1 and Tier-2 drills'
        ],
        recommendedFor: 'SSC government job aspirants'
      },
      {
        name: 'Banking & Railway Examinations (PO, Clerk & NTPC)',
        duration: '6 Months',
        mode: 'Classroom + CBT Portal',
        batch: 'Fast-Track',
        description: 'Speed problem solving, Data Interpretation, Banking Awareness, and General Science for Railways.',
        curriculum: [
          'Data Interpretation & calculation shortcuts',
          'Financial & banking terminology',
          'Railway General Science (Physics & Chemistry)',
          'Timed speed & accuracy drills'
        ],
        recommendedFor: 'IBPS, SBI, and RRB aspirants'
      }
    ]
  },
  {
    id: 'technical',
    title: 'Practical Skills & Tech',
    icon: Computer,
    badge: 'Career Skills',
    summary: 'Computer software education, hands-on lab practice, office certifications, and spoken English fluency.',
    courses: [
      {
        name: 'Computer Applications & Office Suite (DCA / ADCA)',
        duration: '6 to 12 Months',
        mode: 'Lab Hands-on + Hybrid',
        batch: 'Multiple Batches Daily',
        description: 'Master computer fundamentals, Microsoft Office (Word, Excel, PowerPoint), Internet operations, and data entry.',
        curriculum: [
          'Operating Systems & Windows fundamentals',
          'MS Excel (Formulas, Pivot Tables & Data Entry)',
          'Hindi & English touch typing practice',
          'Basic DTP, Canva & Web fundamentals'
        ],
        recommendedFor: 'Job seekers, students, and office administration candidates'
      },
      {
        name: 'Spoken English & Professional Communication',
        duration: '3 Months',
        mode: 'Interactive Classroom',
        batch: 'Evening Special',
        description: 'Build fluent speaking habits, practical vocabulary, pronunciation clarity, and interview composure.',
        curriculum: [
          'Daily speaking drills & group discussions',
          'Practical grammar usage without rote rules',
          'Clear pronunciation & listening exercises',
          'Mock interview practice & resume structure'
        ],
        recommendedFor: 'College students, job interviewees, and young professionals'
      }
    ]
  }
]

const features = [
  {
    icon: ShieldCheck,
    title: 'Structured syllabus',
    desc: 'Every batch follows clear chapter objectives and weekly topic checklists.'
  },
  {
    icon: Users,
    title: 'Small classroom batches',
    desc: 'Faculty monitor individual progress and clear conceptual doubts directly.'
  },
  {
    icon: ClipboardCheck,
    title: 'Integrated CBT & typing portal',
    desc: 'Competitive students practice directly on our online mock test and typing engines.'
  },
  {
    icon: MapPin,
    title: 'Badarpur offline campus',
    desc: 'Quiet study classrooms and dedicated computer workstations for hands-on lab drills.'
  }
]

const Courses: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('academics')

  const currentCategory = courseCategories.find((c) => c.id === activeTab) || courseCategories[0]
  const CategoryIcon = currentCategory.icon

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20 md:pb-12">
      {/* ── HEADER SECTION ── */}
      <section className="py-12 sm:py-16 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Academic catalog 2026</span>
            <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-[#18181B] dark:text-[#EFECE6] tracking-tight leading-tight">
              Curriculum built for conceptual clarity
            </h1>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-base leading-relaxed">
              Structured coaching programs across school education, competitive government examinations, and practical computer training.
            </p>
          </div>
        </div>
      </section>

      {/* ── STICKY CATEGORY FILTER TABS (Deterministic top-16 matching 64px Navbar) ── */}
      <section className="sticky top-16 z-30 bg-[#F7F4EE]/95 dark:bg-[#141416]/95 backdrop-blur-sm border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {courseCategories.map((cat) => {
              const isActive = activeTab === cat.id
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'text-[#18181B] dark:text-[#EFECE6]'
                      : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
                  }`}
                >
                  <Icon size={16} strokeWidth={1.5} className={isActive ? 'text-[#B45309] dark:text-[#F59E0B]' : 'text-[#736E66] dark:text-[#858179]'} />
                  <span>{cat.title}</span>
                  <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">{cat.courses.length}</span>
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#B45309] dark:bg-[#F59E0B]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── COURSE LISTINGS ── */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Summary Header */}
          <div className="p-6 rounded-xl bg-[#EFEBE2]/65 dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-lg bg-[#FCFBF8] dark:bg-[#26262A] border border-[#18181B]/12 dark:border-white/12 text-[#18181B] dark:text-[#EFECE6] shrink-0">
                <CategoryIcon size={18} strokeWidth={1.5} />
              </div>
              <div>
                <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">{currentCategory.badge}</span>
                <h2 className="font-heading font-semibold text-2xl text-[#18181B] dark:text-[#EFECE6] mt-0.5">
                  {currentCategory.title}
                </h2>
                <p className="text-[#52504A] dark:text-[#A6A29A] text-sm mt-1 max-w-2xl leading-relaxed">
                  {currentCategory.summary}
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="h-10 px-4 rounded-lg bg-[#18181B] hover:bg-[#27272A] dark:bg-[#EFECE6] dark:hover:bg-white text-[#F7F4EE] dark:text-[#141416] font-medium text-xs inline-flex items-center justify-center gap-2 transition-colors shrink-0 self-start md:self-auto"
            >
              <span>Book batch inquiry</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
          </div>

          {/* Course Cards */}
          <div className="space-y-6">
            {currentCategory.courses.map((course) => (
              <div
                key={course.name}
                className="academic-card p-6 sm:p-7 flex flex-col lg:flex-row gap-6 justify-between items-start"
              >
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6]">
                      {course.duration}
                    </span>
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#EDF5EE] dark:bg-[#15803D]/15 text-[#15803D] dark:text-[#4CC38A] border border-[#15803D]/20 dark:border-[#4CC38A]/25">
                      {course.mode}
                    </span>
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#FDF8F2] dark:bg-[#B45309]/15 text-[#B45309] dark:text-[#F59E0B] border border-[#B45309]/25 dark:border-[#F59E0B]/25">
                      {course.batch}
                    </span>
                  </div>

                  <h3 className="font-heading font-semibold text-xl sm:text-2xl text-[#18181B] dark:text-[#EFECE6] leading-snug">
                    {course.name}
                  </h3>

                  <p className="text-[#52504A] dark:text-[#A6A29A] text-sm leading-relaxed max-w-3xl">
                    {course.description}
                  </p>

                  <div className="pt-2">
                    <p className="text-xs font-medium text-[#736E66] dark:text-[#858179] mb-2.5">
                      Core syllabus &amp; focus areas
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#18181B] dark:text-[#EFECE6]">
                      {course.curriculum.map((c) => (
                        <div key={c} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#15803D] dark:text-[#4CC38A] shrink-0 mt-0.5" strokeWidth={1.75} />
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-[#52504A] dark:text-[#A6A29A]">
                    <span className="font-medium text-[#18181B] dark:text-[#EFECE6]">Recommended for: </span>
                    {course.recommendedFor}
                  </div>
                </div>

                {/* Right Action Box */}
                <div className="w-full lg:w-64 p-5 rounded-xl bg-[#EFEBE2]/60 dark:bg-[#26262A]/70 border border-[#18181B]/10 dark:border-white/10 space-y-4 flex flex-col justify-between self-stretch">
                  <div>
                    <p className="font-mono text-xs text-[#736E66] dark:text-[#858179]">Offline classroom</p>
                    <h4 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6] mt-1">
                      Small batch intake
                    </h4>
                    <p className="text-xs text-[#52504A] dark:text-[#A6A29A] mt-1 leading-relaxed">
                      Visit the campus or call to check upcoming batch schedules and seat availability.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <Link
                      to="/contact"
                      className="h-10 w-full rounded-lg bg-[#18181B] hover:bg-[#27272A] dark:bg-[#EFECE6] dark:hover:bg-white text-[#F7F4EE] dark:text-[#141416] font-medium text-xs flex items-center justify-center transition-colors"
                    >
                      Enroll in this course
                    </Link>
                    <Link
                      to="/tests"
                      className="h-10 w-full rounded-lg bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/15 dark:border-white/15 text-[#18181B] dark:text-[#EFECE6] font-medium text-xs flex items-center justify-center hover:bg-[#EFEBE2] dark:hover:bg-[#2E2E33] transition-colors"
                    >
                      Practice CBT mock
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTITUTION QUALITY PILLARS ── */}
      <section className="py-14 bg-[#FCFBF8] dark:bg-[#1C1C1F]/40 border-t border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6]">
              Academic commitments
            </h2>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-sm mt-2">
              Consistent instruction, quiet classrooms, and structured test feedback.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon
              return (
                <div key={feat.title} className="p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 space-y-2.5">
                  <Icon size={18} strokeWidth={1.5} className="text-[#B45309] dark:text-[#F59E0B]" />
                  <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CALL TO ACTION ── */}
      <section className="py-14 bg-[#EFEBE2] dark:bg-[#1C1C1F] border-t border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-heading font-semibold text-2xl text-[#18181B] dark:text-[#EFECE6]">
              Need guidance choosing the right batch
            </h2>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-sm">
              Speak directly with our faculty for board and competitive course timings.
            </p>
          </div>
          <Link
            to="/contact"
            className="h-11 px-6 rounded-lg bg-[#18181B] hover:bg-[#27272A] dark:bg-[#EFECE6] dark:hover:bg-white text-[#F7F4EE] dark:text-[#141416] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <span>Schedule counseling</span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Courses
