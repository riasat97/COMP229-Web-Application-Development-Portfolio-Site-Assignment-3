import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SignInPage from './SignInPage'
import SignUpPage from './SignUpPage'

const authContext = vi.hoisted(() => ({ useAuth: vi.fn() }))
vi.mock('../auth/AuthContext', () => ({ useAuth: authContext.useAuth }))

function LocationResult() {
  const location = useLocation()
  return <p>Reached {location.pathname}</p>
}

function renderAuthPage(page, routePath, initialEntry) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={page} path={routePath} />
        <Route element={<LocationResult />} path="*" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('account pages', () => {
  beforeEach(() => {
    authContext.useAuth.mockReset()
  })

  it('submits the signup fields and navigates to sign-in after success', async () => {
    const signUp = vi.fn().mockResolvedValue({})
    authContext.useAuth.mockReturnValue({ user: null, loading: false, signUp })

    renderAuthPage(<SignUpPage />, '/signup', '/signup')
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ria Tester' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ria@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'safe-test-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(signUp).toHaveBeenCalledWith({
        name: 'Ria Tester',
        email: 'ria@example.com',
        password: 'safe-test-password',
      })
    })
    expect(await screen.findByText('Reached /signin')).toBeInTheDocument()
  })

  it('shows signup API errors to the user', async () => {
    const signUp = vi.fn().mockRejectedValue(new Error('That email is already registered.'))
    authContext.useAuth.mockReturnValue({ user: null, loading: false, signUp })

    renderAuthPage(<SignUpPage />, '/signup', '/signup')
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ria Tester' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'ria@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'safe-test-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('That email is already registered.')
  })

  it('sends an administrator to the admin dashboard after sign-in', async () => {
    const signIn = vi.fn().mockResolvedValue({ role: 'admin' })
    authContext.useAuth.mockReturnValue({ user: null, loading: false, signIn })

    renderAuthPage(<SignInPage />, '/signin', '/signin')
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'admin@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'safe-test-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: 'safe-test-password',
      })
    })
    expect(await screen.findByText('Reached /admin')).toBeInTheDocument()
  })
})
