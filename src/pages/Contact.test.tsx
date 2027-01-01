import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact from './Contact'

describe('Contact', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('submits counseling inquiry via WhatsApp and allows resetting', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<Contact />)

    await user.type(screen.getByLabelText(/student or parent name/i), 'Rohan Verma')
    await user.type(screen.getByLabelText(/whatsapp or phone number/i), '9876543210')
    await user.click(screen.getByRole('button', { name: /send inquiry on whatsapp/i }))

    expect(openSpy).toHaveBeenCalledTimes(1)
    expect(openSpy.mock.calls[0][0]).toContain('https://wa.me/919999302537?text=')
    expect(screen.getByText(/inquiry prepared/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /send another query/i }))
    expect(screen.getByRole('button', { name: /send inquiry on whatsapp/i })).toBeInTheDocument()
  })

  it('animates the WhatsApp button through loading, sent, and back to idle', () => {
    vi.useFakeTimers()
    vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<Contact />)

    fireEvent.change(screen.getByLabelText(/student or parent name/i), { target: { value: 'Rohan Verma' } })
    fireEvent.change(screen.getByLabelText(/whatsapp or phone number/i), { target: { value: '9876543210' } })
    fireEvent.click(screen.getByRole('button', { name: /send inquiry on whatsapp/i }))

    expect(screen.getByRole('button', { name: /sending\.\.\./i })).toBeDisabled()

    act(() => {
      vi.advanceTimersByTime(650)
    })
    expect(screen.getByRole('button', { name: /^sent$/i })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1650)
    })
    expect(screen.getByRole('button', { name: /send inquiry on whatsapp/i })).toBeEnabled()
  })
})
