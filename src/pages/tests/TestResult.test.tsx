import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { TestResult } from './TestResult'

let mockAccessGranted = true

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}))

vi.mock('../../services/testService', () => ({
  isAttemptAccessGranted: () => mockAccessGranted,
  grantAttemptAccess: vi.fn(),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1' },
    loading: false,
  }),
}))

vi.mock('../../hooks/useAppQueries', () => ({
  useAttemptDetails: () => ({
    isLoading: false,
    isError: false,
    data: {
      attempt: {
        id: 'att-1',
        test_id: 't1',
        user_id: 'u1',
        score: 4,
        total_marks: 6,
        correct_count: 2,
        incorrect_count: 1,
        unattempted_count: 0,
        accuracy_percentage: 66.7,
        time_taken_seconds: 125,
        submitted_at: new Date().toISOString(),
        answers: [
          { question_id: 'q1', selected_option_index: 1, is_correct: true, is_marked_for_review: false, time_spent_seconds: 30 },
          { question_id: 'q2', selected_option_index: 0, is_correct: false, is_marked_for_review: false, time_spent_seconds: 40 },
        ],
      },
      test: {
        id: 't1',
        title: 'Polity & Quant Mock',
        positive_marks: 2,
        negative_marks: 0.5,
      },
      questions: [
        {
          id: 'q1',
          section_name: 'Polity',
          question_text: 'Correct question stem',
          options: ['A', 'B', 'C', 'D'],
          correct_option_index: 1,
          explanation: 'Option B is right.',
        },
        {
          id: 'q2',
          section_name: 'Quant',
          question_text: 'Incorrect question stem',
          options: ['10', '20', '30', '40'],
          correct_option_index: 2,
          explanation: '30 is right.',
        },
      ],
    },
  }),
  useStudentAttempts: () => ({
    data: [],
  }),
}))

function renderResult() {
  return render(
    <MemoryRouter initialEntries={['/tests/result/att-1']}>
      <Routes>
        <Route path="/tests/result/:attemptId" element={<TestResult />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('TestResult', () => {
  beforeEach(() => {
    mockAccessGranted = true
  })

  it('blocks direct URL access when attempt access is not granted', () => {
    mockAccessGranted = false
    renderResult()
    expect(screen.getByText(/access restricted/i)).toBeInTheDocument()
  })

  it('renders scorecard metrics and filters solution review tabs', async () => {
    const user = userEvent.setup()
    renderResult()

    expect(screen.getByText('Polity & Quant Mock')).toBeInTheDocument()
    expect(screen.getByText('66.7%')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /solutions & keys/i }))
    expect(screen.getByText('Correct question stem')).toBeInTheDocument()
    expect(screen.getByText('Incorrect question stem')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Incorrect/i }))
    expect(screen.queryByText('Correct question stem')).not.toBeInTheDocument()
    expect(screen.getByText('Incorrect question stem')).toBeInTheDocument()
  })
})
