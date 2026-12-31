import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { HeroWorkbenchPreview } from './HeroWorkbenchPreview'

describe('HeroWorkbenchPreview', () => {
  it('supports CBT option selection, answer key reveal, and bookmarking', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <HeroWorkbenchPreview />
      </MemoryRouter>
    )

    expect(screen.getByText(/Article 50/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Article 50/i }))
    await user.click(screen.getByRole('button', { name: /check key/i }))

    expect(screen.getByText(/solution note:/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /review/i }))
    expect(screen.getByRole('button', { name: /marked/i })).toBeInTheDocument()
  })

  it('switches to the Typing lab preview tab and updates live WPM/progress', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <HeroWorkbenchPreview />
      </MemoryRouter>
    )

    await user.click(screen.getByRole('button', { name: /typing lab/i }))
    const input = screen.getByLabelText(/sample typing drill/i)
    await user.type(input, 'Public administration')

    expect(screen.getByText(/launch full typing lab/i)).toBeInTheDocument()
    expect(screen.queryByText('0%')).not.toBeInTheDocument()
  })
})
