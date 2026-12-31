import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../../context/ThemeContext'
import Navbar from './Navbar'

const mockOpenAuthModal = vi.fn()
const mockLogout = vi.fn()
let mockUser: { email: string; user_metadata?: { name?: string } } | null = null

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    profile: mockUser ? { name: 'Aman Kumar', photo_url: null } : null,
    logout: mockLogout,
    openAuthModal: mockOpenAuthModal,
  }),
}))

function renderNavbar() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/']}>
        <Navbar />
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    mockUser = null
    mockOpenAuthModal.mockReset()
    mockLogout.mockReset()
  })

  it('renders primary navigation links and triggers Sign in modal when logged out', async () => {
    const user = userEvent.setup()
    renderNavbar()

    expect(screen.getByText('GLD Shikshalaya')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mock Tests' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Typing Lab' })).toBeInTheDocument()

    const signInButtons = screen.getAllByRole('button', { name: /sign in/i })
    await user.click(signInButtons[0])
    expect(mockOpenAuthModal).toHaveBeenCalledTimes(1)
  })

  it('shows user dropdown and signs out when authenticated', async () => {
    const user = userEvent.setup()
    mockUser = { email: 'aman@example.com' }
    renderNavbar()

    const userBtn = screen.getByRole('button', { name: /aman kumar/i })
    await user.click(userBtn)

    expect(screen.getByText('aman@example.com')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /sign out/i }))
    expect(mockLogout).toHaveBeenCalledTimes(1)
  })

  it('opens and closes the mobile navigation drawer', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }))
    expect(screen.getByRole('button', { name: /close navigation menu/i })).toBeInTheDocument()
    expect(screen.getByText(/book campus counseling/i)).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('button', { name: /close navigation menu/i })).not.toBeInTheDocument()
  })
})
