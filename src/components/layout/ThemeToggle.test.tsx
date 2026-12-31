import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '../../context/ThemeContext'
import { ThemeToggle } from './ThemeToggle'

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
    document.documentElement.style.colorScheme = ''
  })

  it('toggles between light and dark mode and persists to localStorage', async () => {
    const user = userEvent.setup()

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    )

    const toggleBtn = screen.getByRole('button', { name: /switch to dark theme/i })
    expect(document.documentElement).not.toHaveClass('dark')

    await user.click(toggleBtn)

    expect(document.documentElement).toHaveClass('dark')
    expect(window.localStorage.getItem('gld-theme')).toBe('dark')
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /switch to light theme/i }))

    expect(document.documentElement).not.toHaveClass('dark')
    expect(window.localStorage.getItem('gld-theme')).toBe('light')
  })
})
