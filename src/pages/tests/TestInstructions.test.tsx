import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { TestInstructions } from './TestInstructions'

const mockNavigate = vi.fn()
const mockOpenAuthModal = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

let mockLoading = false
let mockUser: { id: string } | null = { id: 'u1' }

vi.mock('../../hooks/useAppQueries', () => ({
  useTestWithQuestions: () => ({
    isLoading: mockLoading,
    data: mockLoading
      ? undefined
      : {
          test: {
            id: 't1',
            title: 'SSC CGL Full Mock',
            category: 'SSC',
            duration_minutes: 60,
            total_marks: 100,
            positive_marks: 2,
            negative_marks: 0.5,
          },
          questions: [
            { id: 'q1', section_name: 'Quant' },
            { id: 'q2', section_name: 'Quant' },
            { id: 'q3', section_name: 'English' },
          ],
        },
  }),
}))

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    openAuthModal: mockOpenAuthModal,
  }),
}))

function renderInstructions() {
  return render(
    <MemoryRouter initialEntries={['/tests/t1']}>
      <Routes>
        <Route path="/tests/:id" element={<TestInstructions />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('TestInstructions', () => {
  beforeEach(() => {
    mockLoading = false
    mockUser = { id: 'u1' }
    mockNavigate.mockReset()
    mockOpenAuthModal.mockReset()
  })

  it('shows skeleton loader while loading', () => {
    mockLoading = true
    const { container } = renderInstructions()
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('renders sectional question breakdown and requires declaration checkbox before starting', async () => {
    const user = userEvent.setup()
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})

    renderInstructions()

    expect(screen.getByText('SSC CGL Full Mock')).toBeInTheDocument()
    expect(screen.getByText('Quant')).toBeInTheDocument()
    expect(screen.getByText('English')).toBeInTheDocument()

    const startBtn = screen.getByRole('button', { name: /proceed to examination room/i })
    expect(startBtn).toBeDisabled()

    await user.click(screen.getByRole('checkbox'))
    expect(startBtn).toBeEnabled()
    await user.click(startBtn)
    expect(mockNavigate).toHaveBeenCalledWith('/tests/exam/t1')

    alertSpy.mockRestore()
  })
})
