import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function SignUpPage() {
  const { user, loading, signUp } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  if (loading) return <main className="page-placeholder"><p role="status">Checking your sign-in…</p></main>
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await signUp(form)
      navigate('/signin', {
        replace: true,
        state: { message: 'Account created. Sign in to continue.' },
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="content-page auth-page">
      <section className="page-heading">
        <p className="terminal-label">$ ACCOUNT / SIGN UP</p>
        <h1>Create an <span>account.</span></h1>
        <p className="page-lede">Registered accounts can view portfolio records. New accounts do not receive administrator access.</p>
      </section>
      <form className="managed-form auth-form" onSubmit={handleSubmit}>
        <label>Name<input autoComplete="name" maxLength="100" name="name" onChange={(event) => setForm({ ...form, name: event.target.value })} required value={form.name} /></label>
        <label>Email address<input autoComplete="email" name="email" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email} /></label>
        <label>Password<input autoComplete="new-password" minLength="8" name="password" onChange={(event) => setForm({ ...form, password: event.target.value })} required type="password" value={form.password} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="filled-button" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p>Already registered? <Link to="/signin">Sign in</Link></p>
      </form>
    </main>
  )
}

export default SignUpPage
