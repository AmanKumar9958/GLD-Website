import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TypingTestList } from './TypingTestList'
import type { TypingTest } from '../../types/typing'

const mockTests: TypingTest[] = Array.from({ length: 6 }, (_, i) => ({
  id: `test-${i + 1}`,
  title: `Typing Specimen ${i + 1}`,
  description: `Description ${i + 1}`,
  category: i < 4 ? 'Practice' : 'SSC CHSL',
  passage_text: 'Consistent typing speed grows naturally from calm accuracy and steady rhythm.',
  duration_minutes: 5,
  target_wpm: 35,
  target_kdph: 8000,
  max_error_percentage: 5,
  allow_backspace: true,
  highlight_live_errors: true,
  strict_ssc_mistakes: true,
  exam_mode: 'practice',
  language: 'english',
  is_free: true,
  is_published: true,
  created_at: new Date().toISOString(),
}))

vi.mock('../../hooks/useAppQueries', () => ({
  usePublishedTypingTests: () => ({
    data: mockTests,
    isLoading: false,
  }),
  useStudentTypingAttempts: () => ({
    data: [],
    isLoading: false,
  }),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    openAuthModal: vi.fn(),
  }),
}))

describe('TypingTestList pagination', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows 4 passages initially and reveals remaining passages on Load more click', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <TypingTestList />
      </MemoryRouter>
    )

    expect(screen.getByText('Typing Specimen 1')).toBeInTheDocument()
    expect(screen.getByText('Typing Specimen 4')).toBeInTheDocument()
    expect(screen.queryByText('Typing Specimen 5')).not.toBeInTheDocument()
    expect(screen.getByText(/showing 4 of 6 passages/i)).toBeInTheDocument()

    const loadMoreBtn = screen.getByRole('button', { name: /load more \(2 remaining\)/i })
    await user.click(loadMoreBtn)

    expect(screen.getByText('Typing Specimen 5')).toBeInTheDocument()
    expect(screen.getByText('Typing Specimen 6')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /load more/i })).not.toBeInTheDocument()
  })

  it('filters passages by category and search input', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <TypingTestList />
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: /SSC CHSL/i }))
    expect(screen.getByText('Typing Specimen 5')).toBeInTheDocument()
    expect(screen.getByText('Typing Specimen 6')).toBeInTheDocument()
    expect(screen.queryByText('Typing Specimen 1')).not.toBeInTheDocument()

    const searchInput = screen.getByPlaceholderText('Search passages')
    await user.type(searchInput, 'Specimen 6')
    expect(screen.getByText('Typing Specimen 6')).toBeInTheDocument()
    expect(screen.queryByText('Typing Specimen 5')).not.toBeInTheDocument()
  })
})
