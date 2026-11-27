import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function SignInPage() {
  const { user, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

  if (loading) return <main className="page-placeholder"><p role="status">Checking your sign-in…</p></main>
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const signedInUser = await signIn(form)
      const destination = signedInUser.role === 'admin'
        ? '/admin'
        : location.state?.from || '/'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="content-page auth-page">
      <section className="page-heading">
        <p className="terminal-label">$ ACCOUNT / SIGN IN</p>
        <h1>Welcome <span>back.</span></h1>
        <p className="page-lede">Sign in to your portfolio account.</p>
        {location.state?.message && <p className="form-success" role="status">{location.state.message}</p>}
      </section>
      <form className="managed-form auth-form" onSubmit={handleSubmit}>
        <label>Email address<input autoComplete="email" name="email" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email} /></label>
        <label>Password<input autoComplete="current-password" name="password" onChange={(event) => setForm({ ...form, password: event.target.value })} required type="password" value={form.password} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="filled-button" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p>New here? <Link to="/signup">Create an account</Link></p>
      </form>
    </main>
  )
}

export default SignInPage
