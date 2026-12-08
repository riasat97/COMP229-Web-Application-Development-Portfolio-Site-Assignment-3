import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { apiRequest } from '../lib/api'

const fullName = 'Riasat Raihan Noor'

// Content tuples are [title, description, icon name] for the compact service cards.
const serviceHighlights = [
  ['Frontend Development', 'Responsive React interfaces with clear structure and polished interactions.', 'code'],
  ['API Integration', 'Reliable data flows, authentication, validation, and practical backend collaboration.', 'workflow'],
  ['UI/UX Implementation', 'Thoughtful layouts translated into accessible experiences that work across devices.', 'spark'],
  ['Database Design', 'Structured data models and reporting workflows that keep information useful.', 'database'],
  ['Cloud & Deployment', 'Deployment-ready applications with environment and delivery awareness.', 'cloud'],
  ['Quality & Testing', 'Iterative testing, debugging, and documentation for dependable releases.', 'shield'],
]

const techGroups = [
  ['Frontend', 'monitor', 'The visible product layer', ['React.js', 'JavaScript', 'HTML5', 'CSS3', 'Responsive UI']],
  ['APIs & Integrations', 'workflow', 'The communication layer', ['REST APIs', 'Axios', 'Authentication', 'API Testing']],
  ['Backend & Frameworks', 'code', 'The logic and service layer', ['Node.js', 'Express.js', 'Laravel', 'PHP', 'Python']],
  ['Databases', 'database', 'The structured data layer', ['MongoDB', 'MySQL', 'Firebase', 'SQL', 'Data Modelling']],
  ['Cloud & Delivery', 'cloud', 'The release and operations layer', ['Azure', 'GitHub', 'Docker', 'CI/CD', 'Agile']],
]

function HomePage() {
  const [displayedName, setDisplayedName] = useState('')
  const [typingComplete, setTypingComplete] = useState(false)
  const [projects, setProjects] = useState([])
  const [projectsError, setProjectsError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/projects')
      .then((records) => {
        if (active) {
          setProjects(records.slice(0, 4).map(({ details, ...core }) => ({
            ...details,
            ...core,
            slug: details?.slug || core._id,
            category: details?.category || 'PROJECT',
            image: details?.image || '',
            status: details?.status || '',
          })))
        }
      })
      .catch((requestError) => {
        if (active) setProjectsError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const revealCards = document.querySelectorAll(
      '.home-service-card, .home-project-card, .architecture-node, .architecture-core',
    )

    // Skip the typing sequence and reveal animation when the visitor requests reduced motion.
    if (prefersReducedMotion) {
      setDisplayedName(fullName)
      setTypingComplete(true)
      return undefined
    }

    // Type one character per timer tick, then reveal the role line when the name is complete.
    let characterIndex = 0
    let typingTimer
    const typeNextCharacter = () => {
      characterIndex += 1
      setDisplayedName(fullName.slice(0, characterIndex))

      if (characterIndex < fullName.length) {
        typingTimer = window.setTimeout(typeNextCharacter, 72)
      } else {
        setTypingComplete(true)
      }
    }

    typingTimer = window.setTimeout(typeNextCharacter, 250)

    if (!('IntersectionObserver' in window)) {
      return () => window.clearTimeout(typingTimer)
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.15, rootMargin: '0px 0px -35px 0px' })

    // Stagger nearby cards slightly and unobserve each one after its first reveal.
    revealCards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${(index % 6) * 70}ms`)
      card.classList.add('is-reveal-pending')
      observer.observe(card)
    })

    return () => {
      // Clear timers and observer state when navigating away or remounting in StrictMode.
      window.clearTimeout(typingTimer)
      observer.disconnect()
      revealCards.forEach((card) => {
        card.classList.remove('is-reveal-pending', 'is-revealed')
        card.style.removeProperty('--reveal-delay')
      })
    }
  }, [])

  const firstName = displayedName.slice(0, 7)
  const remainingName = displayedName.slice(7)

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-copy hero-copy-centered">
          <p className="terminal-label">~/portfolio</p>
          <h1 aria-label={fullName}>
            <span className="typed-name" aria-hidden="true">{firstName}</span>
            <span className="typed-name typed-name-accent" aria-hidden="true">{remainingName}</span>
            <span className="typing-caret" aria-hidden="true" />
          </h1>
          <p className={`hero-role${typingComplete ? ' is-visible' : ''}`}>Frontend Developer &amp; Web Application Specialist</p>
          <p className="hero-intro">I build clean, responsive, and accessible web experiences with a focus on thoughtful design, reliable code, and useful digital products.</p>
          <p className="hero-intro">This portfolio showcases my full-stack web development projects, technical skills, and practical experience with React, Node.js, Express, and MongoDB.</p>
          <div className="hero-actions">
            <Link className="outline-button" to="/contact"><Icon name="mail" size={16} /> Contact me</Link>
            <a className="outline-button" href="https://www.linkedin.com/in/riasat-raihan/" rel="noreferrer" target="_blank"><Icon name="linkedin" size={16} /> LinkedIn</a>
            <a className="outline-button" href="https://github.com/riasat97" rel="noreferrer" target="_blank"><Icon name="code" size={16} /> GitHub</a>
          </div>
          <p className="availability"><span className="status-dot" /> Available for opportunities · Toronto, Canada</p>
          <Link className="scroll-cue" to="/about">scroll_down <span aria-hidden="true">↓</span></Link>
        </div>
      </section>

      <section className="home-section home-services">
        <p className="terminal-label">$ services</p>
        <div className="home-section-heading">
          <h2>What I do</h2>
          <p className="section-summary">From frontend interfaces to complete web applications, I create digital work that is clear, considered, and built to last.</p>
        </div>
        <div className="home-service-grid">
          {serviceHighlights.map(([title, description, icon]) => (
            <article className="home-service-card" key={title}>
              <Icon name={icon} size={24} />
              <h3>{title}</h3>
              <p>{description}</p>
              <Link to="/services" aria-label={`Learn more about ${title}`}>→</Link>
            </article>
          ))}
        </div>
        <Link className="home-section-link" to="/services">View all services →</Link>
      </section>

      <section className="home-section home-projects">
        <p className="terminal-label">$ projects</p>
        <div className="home-section-heading">
          <h2>Featured work</h2>
          <p className="section-summary">Selected projects that show how I approach interfaces, data, workflows, and real-world product requirements.</p>
        </div>
        <div className="home-project-grid">
          {projectsError && <p className="form-error" role="alert">{projectsError}</p>}
          {projects.slice(0, 4).map((project) => (
            <article className="home-project-card" key={project.slug}>
              <Link aria-label={`View ${project.title} project details`} className="home-project-image" to={`/projects/${project.slug}`}>
                {project.image && <img src={project.image} alt={`${project.title} project preview`} loading="lazy" />}
              </Link>
              <div>
                <p className="project-card-topline"><span>{project.category}</span><span>{project.status}</span></p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <Link className="home-card-arrow" to={`/projects/${project.slug}`}>View case study →</Link>
              </div>
            </article>
          ))}
        </div>
        <Link className="home-section-link" to="/projects">View all projects →</Link>
      </section>

      <section className="home-section home-about-snapshot">
        <div>
          <p className="terminal-label">$ about</p>
          <h2>Practical development, shaped by real delivery.</h2>
        </div>
        <div>
          <p>I&apos;m a Toronto-based Agile Web Developer with experience across government and commercial environments. I enjoy turning complex requirements into clear interfaces, dependable APIs, and maintainable applications.</p>
          <Link className="outline-button" to="/about">Read about me →</Link>
        </div>
      </section>

      <section className="home-section home-skills">
        <p className="terminal-label">$ skills</p>
        <div className="home-section-heading"><h2>Tech stack</h2><p className="section-summary">A practical toolkit for building, integrating, testing, and shipping web applications.</p></div>
        <div className="home-architecture" aria-label="How my technology skills work together">
          <svg className="architecture-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M18 20 C35 20 37 38 50 50" />
            <path d="M50 20 C50 34 50 37 50 50" />
            <path d="M82 20 C65 20 63 38 50 50" />
            <path d="M18 80 C35 80 37 62 50 50" />
            <path d="M82 80 C65 80 63 62 50 50" />
          </svg>
          {techGroups.map(([group, icon, description, technologies]) => (
            <article className={`home-tech-card architecture-node architecture-${group.toLowerCase().split(' ')[0]}`} key={group}>
              <div className="architecture-node-heading"><Icon name={icon} size={18} /><h3>{group}</h3></div>
              <p>{description}</p>
              <div>{technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
            </article>
          ))}
          <div className="architecture-core">
            <span className="architecture-core-label">Riasat&apos;s workflow</span>
            <strong>Build · connect · ship</strong>
            <p>Interfaces, services, data, and delivery working as one system.</p>
          </div>
        </div>
      </section>

      <section className="home-contact">
        <p className="terminal-label">$ contact</p>
        <h2>Let&apos;s build something <span>useful.</span></h2>
        <p>I&apos;m open to new opportunities, collaborations, and project conversations.</p>
        <Link className="filled-button" to="/contact"><Icon name="mail" size={17} /> Get in touch ↗</Link>
      </section>
    </main>
  )
}

export default HomePage
