import { useEffect, useState } from 'react'
import Icon from '../components/Icon'
import { apiRequest } from '../lib/api'

function EducationPage() {
  const [qualifications, setQualifications] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    apiRequest('/api/qualifications')
      .then((records) => {
        if (active) {
          setQualifications(records.map(({ title, description, details }) => ({
            date: details?.dateLabel || 'QUALIFICATION',
            title,
            institution: details?.institution || '',
            detail: description,
            icon: details?.icon || 'code',
          })))
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="content-page education-page">
      <section className="page-heading">
        <p className="terminal-label">$ EDUCATION</p>
        <h1>Learning that <span>shapes the work.</span></h1>
        <p className="page-lede">A combination of formal software engineering education and practical professional training that supports reliable, human-centred digital products.</p>
      </section>

      <section className="education-layout">
        <div className="education-timeline">
          {error && <p className="form-error" role="alert">{error}</p>}
          {loading && <p className="page-lede" role="status">Loading qualifications…</p>}
          {!loading && !error && qualifications.length === 0 && <p className="page-lede">No qualifications are available yet. Configure MongoDB and run the portfolio seed command.</p>}
          {qualifications.map((qualification) => (
            <article className="education-card" key={qualification.title}>
              <div className="education-card-topline"><span>{qualification.date}</span><Icon name={qualification.icon} size={22} /></div>
              <h2>{qualification.title}</h2>
              <p className="education-institution">{qualification.institution}</p>
              <p>{qualification.detail}</p>
            </article>
          ))}
        </div>
        <aside className="education-summary">
          <p className="panel-label"><Icon name="spark" size={16} /> CONTINUOUS DEVELOPMENT</p>
          <h2>Curious by default. Practical in delivery.</h2>
          <p>I keep expanding my toolkit through hands-on projects, technical documentation, collaboration, and iterative testing. Each project turns a new concept into something useful and measurable.</p>
          <div className="education-stats">
            <div><strong>10+</strong><span>Core technologies</span></div>
            <div><strong>3</strong><span>Professional roles</span></div>
            <div><strong>6+</strong><span>Highlighted projects</span></div>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default EducationPage
