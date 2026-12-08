import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ContactPage from './ContactPage'

const api = vi.hoisted(() => ({ apiRequest: vi.fn() }))
vi.mock('../lib/api', () => ({ apiRequest: api.apiRequest }))

describe('ContactPage', () => {
  it('submits a public contact message and confirms it was saved', async () => {
    api.apiRequest.mockResolvedValue({})
    vi.spyOn(window, 'setTimeout').mockImplementation(() => 0)

    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>,
    )
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Ria' } })
    fireEvent.change(screen.getByLabelText('Last name'), { target: { value: 'Tester' } })
    fireEvent.change(screen.getByLabelText('Contact number'), { target: { value: '555-0101' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ria@example.com' } })
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Please contact me.' } })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Send message/ }))
      await Promise.resolve()
    })

    expect(api.apiRequest).toHaveBeenCalledWith('/api/contacts/message', {
      method: 'POST',
      body: JSON.stringify({
        firstname: 'Ria',
        lastname: 'Tester',
        email: 'ria@example.com',
        details: {
          phone: '555-0101',
          message: 'Please contact me.',
        },
      }),
    })
    expect(screen.getByRole('status')).toHaveTextContent('Thanks—the message was saved.')
  })
})
