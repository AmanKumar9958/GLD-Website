import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact from './Contact'

describe('Contact', () => {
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

    openSpy.mockRestore()
  })
})
