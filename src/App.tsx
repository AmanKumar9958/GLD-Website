import React, { useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import About from './pages/About'
import Courses from './pages/Courses'
import Contact from './pages/Contact'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Footer from './components/layout/Footer'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthModal } from './components/auth/AuthModal'
import { TestList } from './pages/tests/TestList'
import { TestInstructions } from './pages/tests/TestInstructions'
import { ExamRoom } from './pages/tests/ExamRoom'
import { TestResult } from './pages/tests/TestResult'
import { TypingTestList } from './pages/typing/TypingTestList'
import { TypingArena } from './pages/typing/TypingArena'
import { TypingResult } from './pages/typing/TypingResult'
import { StudyMaterial } from './pages/materials/StudyMaterial'

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const AppContent: React.FC = () => {
  const location = useLocation()
  const isExam =
    location.pathname.startsWith('/tests/exam/') ||
    location.pathname.startsWith('/typing-tests/arena/') ||
    location.pathname.startsWith('/typing-tests/practice')

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#18181B] dark:bg-[#141416] dark:text-[#EFECE6]">
      <ScrollToTop />
      {!isExam && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/tests" element={<TestList />} />
          <Route path="/tests/:id" element={<TestInstructions />} />
          <Route path="/tests/exam/:id" element={<ExamRoom />} />
          <Route path="/tests/result/:attemptId" element={<TestResult />} />
          <Route path="/typing-tests" element={<TypingTestList />} />
          <Route path="/typing-tests/practice" element={<TypingArena />} />
          <Route path="/typing-tests/arena/:id" element={<TypingArena />} />
          <Route path="/typing-tests/result/:attemptId" element={<TypingResult />} />
          <Route path="/study-material" element={<StudyMaterial />} />
        </Routes>
      </main>
      {!isExam && <Footer />}
      <AuthModal />
    </div>
  )
}

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
