import { Link } from 'react-router-dom'
import Icon from '../components/Icon'

// Service tuples follow [title, description, icon name].
const services = [
  ['Frontend Development', 'Responsive React interfaces with accessible components, clear state, and polished interactions.', 'code'],
  ['API Integration', 'Reliable REST API integration, validation, authentication flows, and practical data handling.', 'workflow'],
  ['UI/UX Implementation', 'Clean layouts translated from ideas into usable interfaces that work across devices.', 'spark'],
  ['Backend Collaboration', 'Structured collaboration across Node.js, Laravel, Python, .NET Core, and database systems.', 'layers'],
  ['Cloud & Deployment', 'Deployment-ready applications supported by Azure fundamentals, CI/CD, and environment awareness.', 'cloud'],
  ['Quality & Testing', 'Iterative testing, debugging, usability review, and documentation that keeps delivery dependable.', 'shield'],
]

function ServicesPage() {
  return (
    <main className="content-page services-page">
      <section className="page-heading">
        <p className="terminal-label">$ SERVICES</p>
        <h1>Useful systems, <span>thoughtfully built.</span></h1>
        <p className="page-lede">I help turn product ideas into clear, reliable web experiences—from the first interface decisions to the final implementation details.</p>
      </section>
      <section className="services-grid">
        {services.map(([title, description, icon], index) => (
          <article className="service-card" key={title}>
            <Icon name={icon} size={28} />
            <p className="terminal-label">0{index + 1}</p>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
      <section className="services-cta">
        <p className="terminal-label">START WITH A CONVERSATION</p>
        <h2>Have a problem worth solving?</h2>
        <Link className="filled-button" to="/contact">Let&apos;s connect ↗</Link>
      </section>
    </main>
  )
}

export default ServicesPage
