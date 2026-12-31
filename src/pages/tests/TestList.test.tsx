import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TestList } from './TestList'
import type { MockTest, TestAttempt } from '../../types/test'

const mockOpenAuthModal = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

let mockUser: { id: string } | null = null
let mockLoading = false
const mockTests: MockTest[] = [
  {
    id: 't1',
    title: 'SSC CGL Tier-1 Mock',
    description: 'Full length SSC test',
    category: 'SSC',
    duration_minutes: 60,
    total_marks: 200,
    positive_marks: 2,
    negative_marks: 0.5,
    is_free: true,
    price: 0,
    is_published: true,
    created_at: new Date().toISOString(),
    questions_count: 100,
  },
  {
    id: 't2',
    title: 'Supreme Court JCA Mock',
    description: 'Court exam simulation',
    category: 'Court Exams',
    duration_minutes: 120,
    total_marks: 100,
    positive_marks: 1,
    negative_marks: 0.25,
    is_free: false,
    price: 99,
    is_published: true,
    created_at: new Date().toISOString(),
    questions_count: 100,
  },
]

let mockAttempts: TestAttempt[] = []

vi.mock('../../hooks/useAppQueries', () => ({
  usePublishedTests: () => ({
    data: mockLoading ? [] : mockTests,
    isLoading: mockLoading,
  }),
  useStudentAttempts: () => ({
    data: mockAttempts,
    isLoading: false,
  }),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    openAuthModal: mockOpenAuthModal,
  }),
}))

describe('TestList', () => {
  beforeEach(() => {
    mockUser = null
    mockLoading = false
    mockAttempts = []
    mockOpenAuthModal.mockReset()
    mockNavigate.mockReset()
  })

  it('renders skeleton cards while loading', () => {
    mockLoading = true
    const { container } = render(
      <MemoryRouter>
        <TestList />
      </MemoryRouter>
    )
    expect(container.querySelectorAll('.animate-pulse').length).toBe(6)
  })

  it('filters mock tests by category and search query', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <TestList />
      </MemoryRouter>
    )

    expect(screen.getByText('SSC CGL Tier-1 Mock')).toBeInTheDocument()
    expect(screen.getByText('Supreme Court JCA Mock')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Court Exams/i }))
    expect(screen.queryByText('SSC CGL Tier-1 Mock')).not.toBeInTheDocument()
    expect(screen.getByText('Supreme Court JCA Mock')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /All/i }))
    await user.type(screen.getByPlaceholderText('Search mock tests'), 'SSC CGL')
    expect(screen.getByText('SSC CGL Tier-1 Mock')).toBeInTheDocument()
    expect(screen.queryByText('Supreme Court JCA Mock')).not.toBeInTheDocument()
  })

  it('prompts sign in when unauthenticated user clicks Start mock test, and navigates when signed in', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <MemoryRouter>
        <TestList />
      </MemoryRouter>
    )

    const startButtons = screen.getAllByRole('button', { name: /start mock test/i })
    await user.click(startButtons[0])
    expect(mockOpenAuthModal).toHaveBeenCalledTimes(1)

    mockUser = { id: 'u1' }
    rerender(
      <MemoryRouter>
        <TestList />
      </MemoryRouter>
    )

    await user.click(screen.getAllByRole('button', { name: /start mock test/i })[0])
    expect(mockNavigate).toHaveBeenCalledWith('/tests/t1')
  })
})
