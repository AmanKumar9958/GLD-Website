import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardCheck,
  Keyboard,
  Clock,
  Bookmark,
  RotateCcw,
  ArrowRight,
  Check
} from 'lucide-react'
import { computeLiveTypingStats } from '../../utils/typingEvaluator'

interface DemoQuestion {
  id: number
  section: string
  prompt: string
  options: string[]
  correctIndex: number
  note: string
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 1,
    section: 'Indian Polity',
    prompt: 'Which article of the Constitution of India directs the State to separate the judiciary from the executive in public services?',
    options: ['Article 44', 'Article 50', 'Article 51A', 'Article 214'],
    correctIndex: 1,
    note: 'Article 50 under the Directive Principles of State Policy directs separation of judiciary from executive.'
  },
  {
    id: 2,
    section: 'Quantitative Aptitude',
    prompt: 'If a candidate types 1,750 keystrokes accurately in 10 minutes, what is the standard typing speed in words per minute (5 keys = 1 word)?',
    options: ['28 WPM', '32 WPM', '35 WPM', '40 WPM'],
    correctIndex: 2,
    note: '1,750 keystrokes / 5 = 350 standard words. Over 10 minutes, 350 / 10 = 35 WPM.'
  }
]

const DEMO_TYPING_PASSAGE =
  'Public administration relies on clear record keeping, consistent spelling, and steady speed under timed examination rules.'

export const HeroWorkbenchPreview: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cbt' | 'typing'>('cbt')

  // Demo CBT state (strictly local sample state, never persisted)
  const [qIdx, setQIdx] = useState(0)
  const [selectedMap, setSelectedMap] = useState<Record<number, number | null>>({ 0: null, 1: null })
  const [markedMap, setMarkedMap] = useState<Record<number, boolean>>({ 0: false, 1: false })
  const [showKey, setShowKey] = useState<Record<number, boolean>>({})

  // Demo Typing state (always starts empty so cursor begins cleanly at char 0)
  const [typedDemo, setTypedDemo] = useState('')
  const [demoStartMs, setDemoStartMs] = useState<number | null>(null)
  const [demoElapsedSecs, setDemoElapsedSecs] = useState(0)
  const [isDemoFocused, setIsDemoFocused] = useState(false)
  const typingInputRef = useRef<HTMLTextAreaElement | null>(null)

  const currentQ = DEMO_QUESTIONS[qIdx]
  const selectedOpt = selectedMap[qIdx]
  const isMarked = Boolean(markedMap[qIdx])
  const keyVisible = Boolean(showKey[qIdx])

  const refWords = useMemo(() => DEMO_TYPING_PASSAGE.split(' '), [])
  const typedWordSlots = useMemo(() => {
    const normalizedSpaces = typedDemo.replace(/^\s+/, '').replace(/ +/g, ' ')
    if (!normalizedSpaces) return ['']
    return normalizedSpaces.split(' ')
  }, [typedDemo])
  const activeWordIdx = Math.min(refWords.length - 1, Math.max(0, typedWordSlots.length - 1))

  const focusDemoInput = useCallback(() => {
    const el = typingInputRef.current
    if (!el) return
    el.focus({ preventScroll: true })
    const end = el.value.length
    try {
      el.setSelectionRange(end, end)
    } catch (e) {}
    setIsDemoFocused(true)
  }, [])

  useEffect(() => {
    if (activeTab !== 'typing' || !demoStartMs) return
    const isComplete =
      typedWordSlots.length > refWords.length ||
      (typedWordSlots.length === refWords.length &&
        (typedDemo.endsWith(' ') || typedWordSlots[refWords.length - 1] === refWords[refWords.length - 1]))
    if (isComplete) return

    const id = window.setInterval(() => {
      setDemoElapsedSecs(Math.max(1, (performance.now() - demoStartMs) / 1000))
    }, 250)
    return () => window.clearInterval(id)
  }, [activeTab, demoStartMs, typedDemo, typedWordSlots, refWords])

  const typingMetrics = useMemo(() => {
    const stats = computeLiveTypingStats(DEMO_TYPING_PASSAGE, typedDemo, demoElapsedSecs)
    const progress = Math.min(
      100,
      Math.round((Math.min(typedDemo.length, DEMO_TYPING_PASSAGE.length) / DEMO_TYPING_PASSAGE.length) * 100)
    )
    return {
      wpm: typedDemo.length > 0 ? stats.netWpm : 0,
      accuracy: typedDemo.length > 0 ? stats.accuracyPercentage : 100,
      progress,
    }
  }, [typedDemo, demoElapsedSecs])

  const handleDemoKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' || ['ArrowLeft', 'ArrowUp', 'Home'].includes(e.key)) {
      e.preventDefault()
    }
  }

  const handleDemoType = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value.replace(/[\r\n\t]+/g, ' ').slice(0, DEMO_TYPING_PASSAGE.length + 12)
    if (!demoStartMs && next.length > 0) {
      setDemoStartMs(performance.now())
      setDemoElapsedSecs(1)
    } else if (next.length === 0) {
      setDemoStartMs(null)
      setDemoElapsedSecs(0)
    }
    setTypedDemo(next)
  }

  return (
    <div className="bg-[#FCFBF8] dark:bg-[#1C1C1F] rounded-xl border border-[#18181B]/14 dark:border-white/12 shadow-premium overflow-hidden">
      {/* Workbench Window Header */}
      <div className="bg-[#EFEBE2] dark:bg-[#26262A] border-b border-[#18181B]/10 dark:border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-[#FCFBF8] dark:bg-[#1C1C1F] p-0.5 rounded-lg border border-[#18181B]/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('cbt')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              activeTab === 'cbt'
                ? 'bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416]'
                : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>CBT exam view</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('typing')
              window.setTimeout(() => focusDemoInput(), 40)
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              activeTab === 'typing'
                ? 'bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416]'
                : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Typing lab</span>
          </button>
        </div>

        <span className="font-mono text-xs text-[#736E66] dark:text-[#858179]">
          Interactive sample preview
        </span>
      </div>

      {/* TAB 1: CBT MOCK PREVIEW */}
      {activeTab === 'cbt' ? (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Exam Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#18181B]/10 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6]">
                Q{qIdx + 1} / {DEMO_QUESTIONS.length}
              </span>
              <span className="text-xs font-medium text-[#52504A] dark:text-[#A6A29A]">
                {currentQ.section}
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs text-[#52504A] dark:text-[#A6A29A] tabular-nums">
              <span className="text-[#15803D] dark:text-[#4CC38A]">+2.0</span>
              <span className="text-[#B91C1C] dark:text-[#F87171]">-0.5</span>
              <span className="inline-flex items-center gap-1 text-[#18181B] dark:text-[#EFECE6] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F59E0B]" strokeWidth={1.5} />
                44:18
              </span>
            </div>
          </div>

          {/* Question Statement */}
          <p className="text-sm sm:text-[15px] font-medium text-[#18181B] dark:text-[#EFECE6] leading-relaxed">
            {currentQ.prompt}
          </p>

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, idx) => {
              const letters = ['A', 'B', 'C', 'D']
              const isChosen = selectedOpt === idx
              const isRight = idx === currentQ.correctIndex
              const showCorrection = keyVisible && (isRight || isChosen)

              let boxStyle = 'bg-[#FCFBF8] dark:bg-[#141416]/60 border-[#18181B]/12 dark:border-white/12 hover:border-[#18181B]/30 dark:hover:border-white/25 text-[#18181B] dark:text-[#EFECE6]'
              let tagStyle = 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A]'

              if (showCorrection) {
                if (isRight) {
                  boxStyle = 'bg-[#EDF5EE] dark:bg-[#15803D]/15 border-[#15803D]/40 dark:border-[#4CC38A]/40 text-[#18181B] dark:text-[#EFECE6]'
                  tagStyle = 'bg-[#15803D] text-white'
                } else if (isChosen) {
                  boxStyle = 'bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border-[#B91C1C]/40 dark:border-[#F87171]/40 text-[#18181B] dark:text-[#EFECE6]'
                  tagStyle = 'bg-[#B91C1C] text-white'
                }
              } else if (isChosen) {
                boxStyle = 'bg-[#FDF8F2] dark:bg-[#B45309]/15 border-[#B45309] dark:border-[#F59E0B] text-[#18181B] dark:text-[#EFECE6]'
                tagStyle = 'bg-[#B45309] text-white'
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedMap((prev) => ({ ...prev, [qIdx]: idx }))}
                  className={`p-3 rounded-lg border text-left flex items-center gap-3 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer ${boxStyle}`}
                >
                  <span className={`w-6 h-6 rounded-[5px] font-mono text-xs flex items-center justify-center shrink-0 ${tagStyle}`}>
                    {letters[idx]}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {keyVisible && isRight && (
                    <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4CC38A] shrink-0" strokeWidth={2} />
                  )}
                </button>
              )
            })}
          </div>

          {keyVisible && (
            <div className="p-3 rounded-lg bg-[#EFEBE2]/70 dark:bg-[#26262A] border border-[#18181B]/10 dark:border-white/10 text-xs text-[#52504A] dark:text-[#A6A29A] leading-relaxed">
              <strong className="text-[#18181B] dark:text-[#EFECE6]">Solution note:</strong> {currentQ.note}
            </div>
          )}

          {/* Palette & Action Bar */}
          <div className="pt-3 border-t border-[#18181B]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {DEMO_QUESTIONS.map((q, idx) => {
                const answered = selectedMap[idx] !== null && selectedMap[idx] !== undefined
                const marked = markedMap[idx]
                const active = qIdx === idx

                let pillCls = 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#52504A] dark:text-[#A6A29A] border-[#18181B]/12 dark:border-white/12'
                if (marked) pillCls = 'bg-[#FDF8F2] dark:bg-[#B45309]/20 text-[#B45309] dark:text-[#F59E0B] border-[#B45309]/40'
                else if (answered) pillCls = 'bg-[#EDF5EE] dark:bg-[#15803D]/20 text-[#15803D] dark:text-[#4CC38A] border-[#15803D]/30'

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQIdx(idx)}
                    className={`w-7 h-7 rounded-[6px] border font-mono text-xs font-medium cursor-pointer ${pillCls} ${
                      active ? 'ring-2 ring-[#18181B] dark:ring-[#EFECE6] ring-offset-1 ring-offset-[#FCFBF8] dark:ring-offset-[#1C1C1F]' : ''
                    }`}
                    title={`Sample question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={() => setMarkedMap((prev) => ({ ...prev, [qIdx]: !isMarked }))}
                className={`ml-1 px-2.5 py-1 rounded-[6px] border text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isMarked
                    ? 'bg-[#FDF8F2] dark:bg-[#B45309]/20 border-[#B45309] dark:border-[#F59E0B] text-[#B45309] dark:text-[#F59E0B]'
                    : 'bg-[#FCFBF8] dark:bg-[#26262A] border-[#18181B]/12 dark:border-white/12 text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{isMarked ? 'Marked' : 'Review'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowKey((prev) => ({ ...prev, [qIdx]: !keyVisible }))}
                className="px-3 py-1.5 rounded-lg border border-[#18181B]/15 dark:border-white/15 text-xs font-medium text-[#18181B] dark:text-[#EFECE6] hover:bg-[#EFEBE2] dark:hover:bg-[#26262A] transition-colors cursor-pointer"
              >
                {keyVisible ? 'Hide key' : 'Check key'}
              </button>
              <Link
                to="/tests"
                className="px-3 py-1.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Open CBT portal</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: TYPING SKILL LAB LIVE PREVIEW */
        <div className="p-5 sm:p-6 bg-[#141416] text-[#EFECE6] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10 font-mono text-xs">
            <div className="flex items-center gap-5 tabular-nums">
              <div>
                <span className="text-[#858179] mr-1.5">WPM</span>
                <span className="text-[#D97706] font-semibold text-base">{typingMetrics.wpm}</span>
              </div>
              <div>
                <span className="text-[#858179] mr-1.5">Accuracy</span>
                <span className="text-[#4CC38A] font-semibold text-base">{typingMetrics.accuracy}%</span>
              </div>
              <div>
                <span className="text-[#858179] mr-1.5">Progress</span>
                <span className="text-[#EFECE6]">{typingMetrics.progress}%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setTypedDemo('')
                setDemoStartMs(null)
                setDemoElapsedSecs(0)
                focusDemoInput()
              }}
              className="text-xs text-[#A6A29A] hover:text-[#EFECE6] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Reset</span>
            </button>
          </div>

          <div
            onClick={focusDemoInput}
            className={`relative p-4 rounded-lg bg-[#1C1C1F] border transition-colors cursor-text ${
              isDemoFocused ? 'border-[#C2410C]/60' : 'border-white/10'
            }`}
          >
            <textarea
              ref={typingInputRef}
              value={typedDemo}
              onChange={handleDemoType}
              onKeyDown={handleDemoKeyDown}
              onPaste={(e) => e.preventDefault()}
              onFocus={focusDemoInput}
              onBlur={() => setIsDemoFocused(false)}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              aria-label="Sample typing drill"
              className="sr-only pointer-events-none"
            />
            <div className="font-mono text-sm sm:text-base leading-[1.9] select-none flex flex-wrap gap-x-[0.45em] gap-y-1">
              {refWords.map((refWord, wIdx) => {
                const typedWord = typedWordSlots[wIdx]
                const isCompletedWord = wIdx < activeWordIdx
                const isCurrentWord = wIdx === activeWordIdx
                const extraChars =
                  typedWord && typedWord.length > refWord.length
                    ? typedWord.slice(refWord.length)
                    : ''
                const isWordIncorrect = isCompletedWord && typedWord !== refWord

                return (
                  <span
                    key={wIdx}
                    className={`inline-flex items-center ${
                      isWordIncorrect ? 'underline decoration-[#E5484D] decoration-2 underline-offset-4' : ''
                    }`}
                  >
                    {refWord.split('').map((ch, cIdx) => {
                      const typedChar = typedWord?.[cIdx]
                      const isCaretHere = isCurrentWord && cIdx === (typedWord?.length || 0)

                      let cls = 'text-[#858179]'
                      if (typedChar !== undefined) {
                        cls = typedChar === ch ? 'text-[#EFECE6]' : 'text-[#E5484D]'
                      }

                      return (
                        <span key={cIdx} className={`relative ${cls}`}>
                          {isCaretHere && (
                            <span
                              className={`absolute -left-[1px] top-[12%] h-[76%] w-[2px] bg-[#C2410C] ${
                                isDemoFocused ? 'animate-caret' : 'opacity-60'
                              }`}
                            />
                          )}
                          {ch}
                        </span>
                      )
                    })}

                    {extraChars &&
                      extraChars.split('').map((eChar, eIdx) => (
                        <span key={`ex_${eIdx}`} className="text-[#B91C1C]">
                          {eChar}
                        </span>
                      ))}

                    {isCurrentWord && (typedWord?.length || 0) >= refWord.length && (
                      <span
                        className={`inline-block ml-[1px] h-[0.9em] w-[2px] bg-[#C2410C] align-middle ${
                          isDemoFocused ? 'animate-caret' : 'opacity-60'
                        }`}
                      />
                    )}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="font-mono text-xs text-[#858179]">
              {isDemoFocused ? 'Typing active — spaces advance words cleanly' : 'Click the passage box and type from the first word'}
            </span>
            <Link
              to="/typing-tests/practice"
              className="px-3.5 py-1.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Launch full typing lab</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
