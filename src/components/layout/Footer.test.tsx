import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Footer from './Footer'

describe('Footer', () => {
  it('renders YouTube and Telegram social links and campus details', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )

    const youtube = screen.getByRole('link', { name: 'YouTube' })
    const telegram = screen.getByRole('link', { name: 'Telegram' })

    expect(youtube).toHaveAttribute('href', 'https://youtube.com/@gldianknights?si=ls5oy-6R9teSI1fA')
    expect(telegram).toHaveAttribute('href', 'https://t.me/gldinstitutionEnglish')
    expect(screen.queryByRole('link', { name: 'Instagram' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Facebook' })).not.toBeInTheDocument()

    expect(screen.getByText(/\+91 9999302537/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy-policy')
  })
})
