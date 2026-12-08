import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { RequireAdmin } from './RouteAccess'

const authContext = vi.hoisted(() => ({ useAuth: vi.fn() }))
vi.mock('../auth/AuthContext', () => ({ useAuth: authContext.useAuth }))

function LocationResult() {
  const location = useLocation()
  return <p>Reached {location.pathname}</p>
}

function renderAdminRoute(user) {
  authContext.useAuth.mockReturnValue({ user, loading: false })

  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<LocationResult />} path="/" />
        <Route element={<RequireAdmin><p>Admin dashboard</p></RequireAdmin>} path="/admin" />
        <Route element={<LocationResult />} path="/signin" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireAdmin', () => {
  it('redirects signed-in regular users away from Admin', async () => {
    renderAdminRoute({ role: 'user' })

    expect(await screen.findByText('Reached /')).toBeInTheDocument()
    expect(screen.queryByText('Admin dashboard')).not.toBeInTheDocument()
  })

  it('renders the dashboard for administrators', () => {
    renderAdminRoute({ role: 'admin' })

    expect(screen.getByText('Admin dashboard')).toBeInTheDocument()
  })
})
