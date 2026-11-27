import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { apiRequest } from '../lib/api'

function ContactPage() {
  const navigate = useNavigate()
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    message: '',
  })

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await apiRequest('/api/contacts/message', {
        method: 'POST',
        body: JSON.stringify({
          firstname: form.firstName,
          lastname: form.lastName,
          email: form.email,
          details: {
            phone: form.phone,
            message: form.message,
          },
        }),
      })
      setSubmitted(true)
      window.setTimeout(() => navigate('/'), 900)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="content-page contact-page">
      <section className="page-heading">
        <p className="terminal-label">$ CONTACT</p>
        <h1>Let&apos;s build something <span>useful.</span></h1>
        <p className="page-lede">Tell me what you are working on, what is getting in the way, or what you would like to explore next.</p>
      </section>
      <section className="contact-layout">
        <aside className="contact-card">
          <p className="panel-label"><Icon name="mail" size={16} /> CONTACT DETAILS</p>
          <h2>Open to thoughtful conversations.</h2>
          <p>For project ideas, collaboration, or professional opportunities, email me directly or use the short form.</p>
          <a className="contact-detail" href="mailto:riasatraihan97@gmail.com"><Icon name="mail" size={18} /> riasatraihan97@gmail.com</a>
          <a className="contact-detail" href="https://www.linkedin.com/in/riasat-raihan/" target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} /> LinkedIn profile</a>
          <Link className="outline-button" to="/about">View my background ↗</Link>
        </aside>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label>First name<input name="firstName" onChange={(event) => setForm({ ...form, firstName: event.target.value })} required value={form.firstName} /></label>
          <label>Last name<input name="lastName" onChange={(event) => setForm({ ...form, lastName: event.target.value })} required value={form.lastName} /></label>
          <label>Contact number<input name="phone" onChange={(event) => setForm({ ...form, phone: event.target.value })} required type="tel" value={form.phone} /></label>
          <label>Email address<input name="email" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email} /></label>
          <label className="contact-message">Message<textarea name="message" onChange={(event) => setForm({ ...form, message: event.target.value })} required rows="6" value={form.message} /></label>
          <button className="filled-button" type="submit" disabled={submitting || submitted}><Icon name="mail" size={17} /> {submitting ? 'Sending…' : submitted ? 'Message sent' : 'Send message ↗'}</button>
          {error && <p className="form-error" role="alert">{error}</p>}
          {submitted && <p className="form-success" role="status">Thanks—the message was saved. Returning you to the Home page.</p>}
        </form>
      </section>
    </main>
  )
}

export default ContactPage
