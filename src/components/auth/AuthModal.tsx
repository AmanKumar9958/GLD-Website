import React, { useState } from 'react'
import { X, AlertCircle, Loader2, Smartphone, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, signInWithGoogle } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isAuthModalOpen) return null

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    setErrorMsg('')

    try {
      const res = await signInWithGoogle()
      if (!res.success) {
        setErrorMsg(res.error || 'Unable to connect to Google. Please try again.')
        setIsLoading(false)
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during sign-in.')
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={closeAuthModal}
        className="fixed inset-0 bg-[#141416]/60 backdrop-blur-xs"
      />

      <div className="relative w-full max-w-md bg-[#FCFBF8] dark:bg-[#1C1C1F] rounded-2xl shadow-elevated border border-[#18181B]/12 dark:border-white/12 overflow-hidden z-10">
        {/* Header */}
        <div className="bg-[#141416] text-[#EFECE6] p-6 relative border-b border-white/10">
          <button
            onClick={closeAuthModal}
            className="absolute right-4 top-4 p-1.5 rounded-lg text-[#A6A29A] hover:text-[#EFECE6] hover:bg-[#26262A] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} strokeWidth={1.5} />
          </button>

          <div className="flex items-center gap-3.5">
            <img
              src="/icon.png"
              alt="GLD Shikshalaya"
              className="w-10 h-10 rounded-lg object-contain border border-white/15 bg-[#1C1C1F]"
            />
            <div>
              <span className="font-mono text-xs text-[#D97706]">Student portal</span>
              <h3 className="text-xl font-heading font-semibold text-[#EFECE6] mt-0.5">
                Sign in to GLD Shikshalaya
              </h3>
            </div>
          </div>

          <p className="text-xs text-[#A6A29A] mt-3 leading-relaxed">
            Access computer-based mock exams, typing skill evaluations, and synced scores across web and mobile.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#B91C1C]/15 border border-[#B91C1C]/20 dark:border-[#F87171]/30 text-[#B91C1C] dark:text-[#F87171] text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full h-11 flex items-center justify-center gap-3 px-4 rounded-lg bg-[#FCFBF8] dark:bg-[#26262A] hover:bg-[#EFEBE2] dark:hover:bg-[#2E2E33] text-[#18181B] dark:text-[#EFECE6] font-medium text-sm border border-[#18181B]/20 dark:border-white/15 transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#18181B] dark:text-[#EFECE6]" strokeWidth={1.5} />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <div className="pt-4 border-t border-[#18181B]/10 dark:border-white/10 space-y-2.5 text-xs text-[#52504A] dark:text-[#A6A29A]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#736E66] dark:text-[#858179] shrink-0" strokeWidth={1.5} />
              <span>Single sign-in across desktop browser and mobile app</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-[#736E66] dark:text-[#858179] shrink-0" strokeWidth={1.5} />
              <span>Syncs attempt history with the GLD Android App</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#736E66] dark:text-[#858179] shrink-0" strokeWidth={1.5} />
              <span>Tracks marks, typing speed, and answer key breakdowns</span>
            </div>
          </div>

          <p className="text-xs text-[#736E66] dark:text-[#858179] text-center leading-normal pt-1">
            By continuing, you agree to GLD Shikshalaya&apos;s Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  )
}

export default AuthModal
