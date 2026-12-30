import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'

interface ToggleOrigin {
  x: number
  y: number
}

interface ThemeContextType {
  theme: Theme
  isDark: boolean
  setTheme: (next: Theme, origin?: ToggleOrigin) => void
  toggleTheme: (origin?: ToggleOrigin) => void
}

const STORAGE_KEY = 'gld-theme'

const ThemeContext = createContext<ThemeContextType | null>(null)

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light'
}

function applyThemeToDom(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    applyThemeToDom(theme)
  }, [theme])

  // Sync with OS preference changes only if the user hasn't explicitly saved a choice
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!media) return

    const onChange = (e: MediaQueryListEvent) => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored !== 'light' && stored !== 'dark') {
          const next: Theme = e.matches ? 'dark' : 'light'
          setThemeState(next)
          applyThemeToDom(next)
        }
      } catch {
        // Ignore
      }
    }

    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const setTheme = useCallback(
    (next: Theme, origin?: ToggleOrigin) => {
      if (next === theme) return

      try {
        window.localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore storage errors
      }

      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>
          finished: Promise<void>
        }
      }

      if (prefersReducedMotion) {
        setThemeState(next)
        applyThemeToDom(next)
        return
      }

      if (typeof doc.startViewTransition === 'function') {
        const root = document.documentElement
        const x = origin?.x ?? window.innerWidth - 48
        const y = origin?.y ?? 32
        const maxRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )

        root.classList.add('theme-vt-active')

        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            setThemeState(next)
          })
          applyThemeToDom(next)
        })

        transition.ready
          .then(() => {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 460,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            )
          })
          .catch(() => {
            // Ignore animation errors if interrupted
          })

        transition.finished.finally(() => {
          root.classList.remove('theme-vt-active')
        })
        return
      }

      // Smooth CSS fallback for browsers without View Transitions API
      const root = document.documentElement
      root.classList.add('theme-transitioning')
      setThemeState(next)
      applyThemeToDom(next)
      window.setTimeout(() => {
        root.classList.remove('theme-transitioning')
      }, 360)
    },
    [theme]
  )

  const toggleTheme = useCallback(
    (origin?: ToggleOrigin) => {
      setTheme(theme === 'dark' ? 'light' : 'dark', origin)
    },
    [theme, setTheme]
  )

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return ctx
}
