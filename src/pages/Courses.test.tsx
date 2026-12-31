import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Courses from './Courses'

describe('Courses', () => {
  it('switches between academic, competitive, and computer skill categories', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Courses />
      </MemoryRouter>
    )

    expect(screen.getByText(/Class 8th, 9th & 10th/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Competitive Exams & CBT/i }))
    expect(screen.getByText(/Supreme Court & High Court/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Practical Skills & Tech/i }))
    expect(screen.getByText(/DCA \/ ADCA/i)).toBeInTheDocument()
  })
})
