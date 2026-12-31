import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ExamRoom } from './ExamRoom'

const mockSubmitTestAttempt = vi.fn()
const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

let mockLoading = false

vi.mock('../../hooks/useAppQueries', () => ({
  queryKeys: {
    studentAttempts: (id?: string) => ['studentAttempts', id],
  },
  useTestWithQuestions: () => ({
    isLoading: mockLoading,
    isError: false,
    data: mockLoading
      ? undefined
      : {
          test: {
            id: 't1',
            title: 'Live CBT Mock',
            duration_minutes: 30,
            total_marks: 4,
            positive_marks: 2,
            negative_marks: 0.5,
          },
          questions: [
            {
              id: 'q1',
              test_id: 't1',
              section_name: 'Polity',
              question_text: 'Which article separates judiciary from executive?',
              options: ['Article 44', 'Article 50', 'Article 51', 'Article 214'],
              correct_option_index: 1,
              order_index: 1,
            },
            {
              id: 'q2',
              test_id: 't1',
              section_name: 'Maths',
              question_text: 'What is 15 * 4?',
              options: ['45', '50', '60', '75'],
              correct_option_index: 2,
              order_index: 2,
            },
          ],
        },
  }),
}))

vi.mock('../../services/testService', () => ({
  submitTestAttempt: (...args: unknown[]) => mockSubmitTestAttempt(...args),
  grantAttemptAccess: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', email: 'student@gld.com', user_metadata: { name: 'Aman' } },
  }),
}))

function renderExamRoom() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/tests/exam/t1']}>
        <Routes>
          <Route path="/tests/exam/:id" element={<ExamRoom />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('ExamRoom', () => {
  beforeEach(() => {
    mockLoading = false
    mockSubmitTestAttempt.mockReset()
    mockNavigate.mockReset()
  })

  it('shows skeleton loader while questions are loading', () => {
    mockLoading = true
    const { container } = renderExamRoom()
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('allows selecting an option, clearing it, navigating, and submitting the exam', async () => {
    const user = userEvent.setup()
    mockSubmitTestAttempt.mockResolvedValue({ attemptId: 'att-99' })

    renderExamRoom()

    expect(screen.getByText('Which article separates judiciary from executive?')).toBeInTheDocument()
    await user.click(screen.getByText('Article 50'))
    await user.click(screen.getByRole('button', { name: /clear/i }))

    await user.click(screen.getByText('Article 50'))
    await user.click(screen.getByRole('button', { name: /save & next/i }))

    expect(screen.getByText('What is 15 * 4?')).toBeInTheDocument()
    await user.click(screen.getByText('60'))

    await user.click(screen.getAllByRole('button', { name: /submit test/i })[0])
    await user.click(screen.getByRole('button', { name: /confirm submission/i }))

    expect(mockSubmitTestAttempt).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/tests/result/att-99', { replace: true })
  })
})
