import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthModal } from './AuthModal'

const mockCloseAuthModal = vi.fn()
const mockSignInWithGoogle = vi.fn()
let mockIsOpen = true

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthModalOpen: mockIsOpen,
    closeAuthModal: mockCloseAuthModal,
    signInWithGoogle: mockSignInWithGoogle,
  }),
}))

describe('AuthModal', () => {
  beforeEach(() => {
    mockIsOpen = true
    mockCloseAuthModal.mockReset()
    mockSignInWithGoogle.mockReset()
  })

  it('does not render when closed', () => {
    mockIsOpen = false
    render(<AuthModal />)
    expect(screen.queryByText(/sign in to gld shikshalaya/i)).not.toBeInTheDocument()
  })

  it('calls signInWithGoogle and displays an error message on failure', async () => {
    const user = userEvent.setup()
    mockSignInWithGoogle.mockResolvedValue({ success: false, error: 'OAuth popup blocked' })

    render(<AuthModal />)

    await user.click(screen.getByRole('button', { name: /continue with google/i }))
    expect(mockSignInWithGoogle).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('OAuth popup blocked')).toBeInTheDocument()
  })

  it('closes when clicking the close button', async () => {
    const user = userEvent.setup()
    render(<AuthModal />)

    await user.click(screen.getByRole('button', { name: /close modal/i }))
    expect(mockCloseAuthModal).toHaveBeenCalledTimes(1)
  })
})
