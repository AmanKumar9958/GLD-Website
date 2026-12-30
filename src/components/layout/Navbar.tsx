import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
  BookOpen,
  Home as HomeIcon,
  FileText,
  Keyboard,
  ClipboardCheck,
  FolderOpen
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ThemeToggle } from './ThemeToggle'

const Navbar: React.FC = () => {
  const location = useLocation()
  const { user, profile, logout, openAuthModal } = useAuth()

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/courses', label: 'Courses' },
    { path: '/tests', label: 'Mock Tests' },
    { path: '/typing-tests', label: 'Typing Lab' },
    { path: '/study-material', label: 'Study Material' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ]

  const studentName =
    profile?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Student'
  const studentPhoto =
    profile?.photo_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    null
  const studentInitial = studentName.charAt(0).toUpperCase()

  return (
    <>
      {/* Top Main Navbar — Fixed 64px height for deterministic sticky offsets */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-16 transition-[background-color,border-color] duration-150 ${
          scrolled
            ? 'bg-[#F7F4EE]/95 dark:bg-[#141416]/95 backdrop-blur-sm border-b border-[#18181B]/12 dark:border-white/10'
            : 'bg-[#F7F4EE] dark:bg-[#141416] border-b border-[#18181B]/10 dark:border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/icon.png"
              alt="GLD Shikshalaya"
              className="w-9 h-9 rounded-lg object-contain border border-[#18181B]/12 dark:border-white/15 bg-[#FCFBF8] dark:bg-[#1C1C1F]"
            />
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-heading font-semibold text-base sm:text-lg tracking-tight text-[#18181B] dark:text-[#EFECE6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors duration-150">
                  GLD Shikshalaya
                </span>
                <span className="hidden xl:inline font-mono text-[11px] text-[#736E66] dark:text-[#858179]">
                  EST. 2020
                </span>
              </div>
              <span className="text-xs text-[#52504A] dark:text-[#A6A29A] leading-none mt-0.5 hidden sm:block">
                School foundation, CBT exams and typing lab
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — Quiet text links with active underline */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
            {navItems.map(({ path, label }) => {
              const isActive =
                path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
              return (
                <Link
                  key={path}
                  to={path}
                  className={`relative py-1 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-[#18181B] dark:text-[#EFECE6]'
                      : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
                  }`}
                >
                  {label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#B45309] dark:bg-[#F59E0B] rounded-full" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right Action / Auth */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg border border-[#18181B]/12 dark:border-white/12 bg-[#FCFBF8] dark:bg-[#1C1C1F] hover:border-[#18181B]/25 dark:hover:border-white/25 text-xs font-medium text-[#18181B] dark:text-[#EFECE6] transition-colors duration-150 cursor-pointer"
                >
                  {studentPhoto ? (
                    <img
                      src={studentPhoto}
                      alt={studentName}
                      className="w-6 h-6 rounded-md object-cover border border-[#18181B]/10 dark:border-white/10"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-md bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416] flex items-center justify-center font-semibold text-xs">
                      {studentInitial}
                    </div>
                  )}
                  <span className="max-w-[112px] truncate">{studentName}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#736E66] dark:text-[#858179]" strokeWidth={1.5} />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[#FCFBF8] dark:bg-[#1C1C1F] rounded-xl shadow-elevated border border-[#18181B]/12 dark:border-white/12 py-1.5 z-50 text-xs">
                    <div className="px-4 py-2.5 border-b border-[#18181B]/10 dark:border-white/10">
                      <p className="font-semibold text-[#18181B] dark:text-[#EFECE6] truncate">{studentName}</p>
                      <p className="text-xs text-[#736E66] dark:text-[#858179] truncate">{user.email}</p>
                    </div>

                    <Link
                      to="/tests"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2]/60 dark:hover:bg-[#26262A] font-medium transition-colors"
                    >
                      <FileText className="w-4 h-4 text-[#736E66] dark:text-[#858179]" strokeWidth={1.5} />
                      <span>Mock tests and history</span>
                    </Link>

                    <Link
                      to="/typing-tests"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2]/60 dark:hover:bg-[#26262A] font-medium transition-colors"
                    >
                      <Keyboard className="w-4 h-4 text-[#736E66] dark:text-[#858179]" strokeWidth={1.5} />
                      <span>Typing skill lab</span>
                    </Link>

                    <Link
                      to="/study-material"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2]/60 dark:hover:bg-[#26262A] font-medium transition-colors"
                    >
                      <FolderOpen className="w-4 h-4 text-[#736E66] dark:text-[#858179]" strokeWidth={1.5} />
                      <span>Study material &amp; papers</span>
                    </Link>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false)
                        logout()
                      }}
                      className="w-full text-left px-4 py-2.5 text-[#B91C1C] dark:text-[#F87171] hover:bg-[#EFEBE2]/60 dark:hover:bg-[#26262A] font-medium flex items-center gap-2.5 border-t border-[#18181B]/10 dark:border-white/10 mt-1 cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal()}
                className="text-sm font-medium text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] transition-colors duration-150 cursor-pointer"
              >
                Sign in
              </button>
            )}

            <Link
              to="/contact"
              className="h-9 px-4 rounded-lg text-sm font-medium transition-colors duration-150 bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416] hover:bg-[#27272A] dark:hover:bg-[#E2DFD7] inline-flex items-center justify-center"
            >
              Enroll
            </Link>
          </div>

          {/* Mobile/Tablet Right Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle className="md:hidden" />
            {!user ? (
              <button
                onClick={() => openAuthModal()}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2] dark:hover:bg-[#26262A] transition-colors cursor-pointer"
              >
                Sign in
              </button>
            ) : (
              <Link
                to="/tests"
                className="w-8 h-8 rounded-lg bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416] flex items-center justify-center font-semibold text-xs border border-[#18181B]/12 dark:border-white/12"
                aria-label="My account"
              >
                {studentPhoto ? (
                  <img
                    src={studentPhoto}
                    alt={studentName}
                    className="w-8 h-8 rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  studentInitial
                )}
              </Link>
            )}

            <button
              onClick={() => setMenuOpen(true)}
              className="p-2 rounded-lg text-[#18181B] dark:text-[#EFECE6] hover:bg-[#EFEBE2] dark:hover:bg-[#26262A] transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-in Drawer */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#141416]/50 z-50 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />

          <div className="fixed top-0 right-0 bottom-0 w-[84%] max-w-sm bg-[#F7F4EE] dark:bg-[#141416] border-l border-[#18181B]/12 dark:border-white/10 shadow-elevated z-50 flex flex-col lg:hidden overflow-y-auto">
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#18181B]/10 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <img src="/icon.png" alt="GLD Shikshalaya" className="w-7 h-7 rounded-md object-contain" />
                <span className="font-heading font-semibold text-base text-[#18181B] dark:text-[#EFECE6]">
                  GLD Shikshalaya
                </span>
              </div>
              <button
                className="p-1.5 rounded-lg text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2] dark:hover:bg-[#26262A] transition-colors cursor-pointer"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {user ? (
              <div className="px-6 py-4 bg-[#EFEBE2]/60 dark:bg-[#1C1C1F] border-b border-[#18181B]/10 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {studentPhoto ? (
                    <img
                      src={studentPhoto}
                      alt={studentName}
                      className="w-9 h-9 rounded-lg object-cover border border-[#18181B]/12 dark:border-white/12"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416] flex items-center justify-center font-semibold text-sm">
                      {studentInitial}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18181B] dark:text-[#EFECE6] truncate">{studentName}</p>
                    <p className="text-xs text-[#736E66] dark:text-[#858179] truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout()
                    setMenuOpen(false)
                  }}
                  className="p-2 text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FCFBF8] dark:hover:bg-[#26262A] rounded-lg cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="p-4 mx-6 mt-4 rounded-xl bg-[#FCFBF8] dark:bg-[#1C1C1F] border border-[#18181B]/10 dark:border-white/10">
                <p className="text-xs text-[#52504A] dark:text-[#A6A29A] mb-3">
                  Sign in with your Google account to save CBT test scores and typing records.
                </p>
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    openAuthModal()
                  }}
                  className="w-full h-10 rounded-lg bg-[#18181B] dark:bg-[#EFECE6] text-[#F7F4EE] dark:text-[#141416] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4" strokeWidth={1.5} />
                  <span>Continue with Google</span>
                </button>
              </div>
            )}

            <div className="flex flex-col px-4 py-4 space-y-1 flex-grow">
              {navItems.map(({ path, label }) => {
                const isActive =
                  path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EFEBE2] dark:bg-[#26262A] text-[#18181B] dark:text-[#EFECE6]'
                        : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6] hover:bg-[#EFEBE2]/50 dark:hover:bg-[#26262A]/60'
                    }`}
                  >
                    <span>{label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#B45309] dark:bg-[#F59E0B]" />}
                  </Link>
                )
              })}
            </div>

            <div className="p-6 border-t border-[#18181B]/10 dark:border-white/10 space-y-2.5 bg-[#EFEBE2]/40 dark:bg-[#1C1C1F]">
              <Link
                to="/contact"
                onClick={() => setMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white font-medium text-sm transition-colors"
              >
                Book campus counseling
              </Link>
              <p className="text-xs text-[#736E66] dark:text-[#858179] text-center">
                Badarpur, New Delhi
              </p>
            </div>
          </div>
        </>
      )}

      {/* Mobile Sticky Bottom Thumb Bar — Includes Mock Tests & Typing Lab */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#F7F4EE]/95 dark:bg-[#141416]/95 backdrop-blur-sm border-t border-[#18181B]/12 dark:border-white/10 px-2 flex items-center justify-around"
      >
        {[
          { to: '/', label: 'Home', icon: HomeIcon, match: location.pathname === '/' },
          { to: '/courses', label: 'Courses', icon: BookOpen, match: location.pathname.startsWith('/courses') },
          { to: '/tests', label: 'Tests', icon: ClipboardCheck, match: location.pathname.startsWith('/tests') },
          { to: '/typing-tests', label: 'Typing', icon: Keyboard, match: location.pathname.startsWith('/typing-tests') },
          { to: '/study-material', label: 'Material', icon: FolderOpen, match: location.pathname.startsWith('/study-material') },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2.5 rounded-lg text-xs font-medium transition-colors ${
                item.match
                  ? 'text-[#B45309] dark:text-[#F59E0B]'
                  : 'text-[#52504A] dark:text-[#A6A29A] hover:text-[#18181B] dark:hover:text-[#EFECE6]'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}

export default Navbar
