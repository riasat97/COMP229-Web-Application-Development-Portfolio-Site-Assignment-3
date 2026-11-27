import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function RequireSignIn({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main className="page-placeholder"><p role="status">Checking your sign-in…</p></main>
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />
  return children
}

export function RequireAdmin({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <main className="page-placeholder"><p role="status">Checking your access…</p></main>
  if (!user) return <Navigate to="/signin" replace state={{ from: '/admin' }} />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
