import React from 'react'
import {
  Users,
  Target,
  Award,
  ShieldCheck,
  ArrowRight,
  ClipboardCheck
} from 'lucide-react'
import { Link } from 'react-router-dom'

const About: React.FC = () => {
  const pillars = [
    {
      icon: Users,
      title: 'Individual mentorship',
      description: 'Small classroom batches allow mentors to track how each student solves problems and resolve doubts early.'
    },
    {
      icon: Target,
      title: 'Concept-first teaching',
      description: 'Students master the core reasoning behind physics, mathematics, and grammar before drilling timed speed techniques.'
    },
    {
      icon: ClipboardCheck,
      title: 'Integrated CBT & typing portal',
      description: 'Candidates practice on an interface modeled after official government tests so exam day feels familiar.'
    },
    {
      icon: Award,
      title: 'Communication readiness',
      description: 'Alongside syllabus mastery, we support spoken English fluency and interview presentation.'
    }
  ]

  const milestones = [
    {
      year: '2014',
      title: 'Foundation of GLD Shikshalaya',
      description: 'Established to bring disciplined, small-batch board and competitive exam coaching to students.'
    },
    {
      year: '2018',
      title: 'Computer lab & skills wing',
      description: 'Added dedicated workstations for DCA/ADCA courses and practical office literacy.'
    },
    {
      year: '2022',
      title: 'CBT examination portal',
      description: 'Built online mock examination tools for SSC, High Court, and banking test patterns.'
    },
    {
      year: '2026',
      title: 'Android app & typing lab',
      description: 'Expanded online testing with our Google Play app and SSC-grade typing skill assessments.'
    }
  ]

  return (
    <div className="min-h-screen bg-[#F7F4EE] dark:bg-[#141416] text-[#18181B] dark:text-[#EFECE6] pt-16 pb-20 md:pb-12">
      {/* ── HEADER ── */}
      <section className="py-12 sm:py-16 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">The GLD Shikshalaya story</span>
            <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-[#18181B] dark:text-[#EFECE6] tracking-tight leading-tight">
              An academic institution built on discipline and direct mentorship
            </h1>
            <p className="text-[#52504A] dark:text-[#A6A29A] text-base leading-relaxed">
              GLD Shikshalaya focuses on structured learning, personal accountability in small batches, and practical examination tools rather than oversized crowded classrooms.
            </p>
          </div>
        </div>
      </section>

      {/* ── CORE PILLARS ── */}
      <section className="py-14 sm:py-16 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Our foundation</span>
            <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6] mt-1">
              Guiding principles of our campus
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((p) => {
              const Icon = p.icon
              return (
                <div key={p.title} className="academic-card p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <Icon className="w-5 h-5 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
                    <h3 className="font-heading font-semibold text-lg text-[#18181B] dark:text-[#EFECE6]">
                      {p.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                    {p.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── JOURNEY TIMELINE (Preserving 2014 until verified) ── */}
      <section className="py-14 sm:py-16 bg-[#FCFBF8] dark:bg-[#1C1C1F]/40 border-b border-[#18181B]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="font-mono text-xs text-[#B45309] dark:text-[#F59E0B]">Institutional milestones</span>
            <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#18181B] dark:text-[#EFECE6] mt-1">
              How GLD Shikshalaya evolved
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {milestones.map((m) => (
              <div key={m.year} className="p-6 rounded-xl bg-[#F7F4EE] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <span className="font-mono text-2xl font-semibold text-[#B45309] dark:text-[#F59E0B] block mb-2">
                    {m.year}
                  </span>
                  <h3 className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">
                    {m.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
                  {m.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FACULTY COMMITMENT ── */}
      <section className="py-16 bg-[#141416] text-[#EFECE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#D97706]">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
              <span>The GLD commitment</span>
            </div>
            <h2 className="font-heading font-semibold text-3xl sm:text-4xl text-[#EFECE6] leading-tight">
              Transparent guidance for every student and parent
            </h2>
            <p className="text-[#A6A29A] text-sm sm:text-base leading-relaxed">
              We focus on clear concept building, regular assessment feedback, and realistic mock testing from your initial batch counseling right up to exam day.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="h-11 px-6 rounded-lg bg-[#EFECE6] hover:bg-white text-[#18181B] font-medium text-sm inline-flex items-center gap-2 transition-colors"
              >
                <span>Visit campus and meet faculty</span>
                <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
