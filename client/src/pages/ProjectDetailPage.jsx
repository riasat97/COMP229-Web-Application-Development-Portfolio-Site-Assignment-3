import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { apiRequest } from '../lib/api'

function toProject(record) {
  const { details, ...core } = record

  return {
    ...details,
    ...core,
    slug: details?.slug || core._id,
    gallery: details?.gallery || [],
    technologies: details?.technologies || [],
    features: details?.features || [],
    highlights: details?.highlights || [],
    roles: details?.roles || [],
    security: details?.security || [],
    extraLinks: details?.extraLinks || [],
    focus: details?.focus || '',
  }
}

function ProjectGallery({ project }) {
  const [activeImage, setActiveImage] = useState(0)
  const images = project.gallery.length > 0
    ? project.gallery
    : project.image
      ? [project.image]
      : []

  useEffect(() => {
    // Warm the remaining screenshots while the first slide is visible.
    images.forEach((image) => {
      const preloadedImage = new Image()
      preloadedImage.src = image
    })
  }, [images])

  function moveImage(direction) {
    if (images.length < 2) return
    // Modulo arithmetic wraps the slider at either end of the gallery.
    setActiveImage((current) => (current + direction + images.length) % images.length)
  }

  return (
    <section className="project-gallery" aria-label={`${project.title} screenshots`}>
      <div className="project-gallery-stage">
        {images.length > 0 ? (
          <>
            {images.length > 1 && <button className="gallery-control gallery-control-left" onClick={() => moveImage(-1)} aria-label="Previous screenshot">←</button>}
            <img
              src={images[activeImage]}
              alt={`${project.title} screen ${activeImage + 1}`}
              fetchPriority="high"
              decoding="async"
            />
            {images.length > 1 && <button className="gallery-control gallery-control-right" onClick={() => moveImage(1)} aria-label="Next screenshot">→</button>}
          </>
        ) : <p className="page-lede">No screenshots are available for this project.</p>}
      </div>
      <div className="project-gallery-caption">
        <span>Screen {String(activeImage + 1).padStart(2, '0')}</span>
        <div className="gallery-dots">
          {images.map((image, index) => (
            <button
              className={index === activeImage ? 'gallery-dot active' : 'gallery-dot'}
              key={image}
              onClick={() => setActiveImage(index)}
              aria-label={`Show screen ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectMetadata({ project }) {
  return (
    <aside className="project-metadata">
      <h2><Icon name="layers" size={20} /> Project Metadata</h2>
      <div className="metadata-item"><span>Timeline</span><strong>{project.timeline || '—'}</strong></div>
      <div className="metadata-item"><span>Focus</span><strong>{project.focus || '—'}</strong></div>
      <div className="metadata-item"><span>Technologies</span><strong>{project.technologies.slice(0, 5).join(' • ') || '—'}</strong></div>
      <div className="metadata-item"><span>Status</span><strong className="metadata-status">{project.status || '—'}</strong></div>
      {project.liveUrl && <a className="filled-button metadata-live-link" href={project.liveUrl} rel="noreferrer" target="_blank"><Icon name="arrowUp" size={16} /> View Live Site</a>}
    </aside>
  )
}

function ProjectDetailPage() {
  const { slug } = useParams()
  const [project, setProject] = useState(null)
  const [projects, setProjects] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    Promise.all([
      apiRequest(`/api/projects/slug/${encodeURIComponent(slug)}`),
      apiRequest('/api/projects'),
    ])
      .then(([record, records]) => {
        if (active) {
          setProject(toProject(record))
          setProjects(records.map(toProject))
        }
      })
      .catch((requestError) => {
        if (active) {
          setProject(null)
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return <main className="page-placeholder"><p className="eyebrow">Loading project</p></main>
  }

  if (error || !project) {
    return (
      <main className="page-placeholder">
        <p className="eyebrow">{error ? 'Project unavailable' : 'Project not found'}</p>
        <h1>{error || 'That project does not exist.'}</h1>
        <Link className="outline-button" to="/projects">Back to projects</Link>
      </main>
    )
  }

  const projectIndex = projects.findIndex((item) => item.slug === project.slug)
  const previousProject = projects.length > 1
    ? projects[(projectIndex - 1 + projects.length) % projects.length]
    : null
  const nextProject = projects.length > 1
    ? projects[(projectIndex + 1) % projects.length]
    : null
  const featureIcons = ['database', 'wand', 'map', 'workflow', 'chart', 'monitor']

  return (
    <main className="project-case-study">
      <Link className="back-link" to="/projects">← &nbsp;Back to projects</Link>

      <section className="case-study-intro">
        <div className="case-study-intro-main">
          <p className="terminal-label">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="case-study-lede">{project.description}</p>
          <div className="case-study-abstract">
            <p className="panel-label">ABSTRACT</p>
            <p>{project.abstract}</p>
            <div className="case-study-focus-tags">
              {project.focus.split(' • ').filter(Boolean).map((focus) => <span key={focus}>{focus}</span>)}
            </div>
          </div>
        </div>
        <ProjectMetadata project={project} />
      </section>

      <ProjectGallery project={project} />

      <section className="case-study-two-column">
        <article className="case-study-text-card">
          <h2><Icon name="workflow" /> The Challenge</h2>
          <p>{project.challenge}</p>
        </article>
        <article className="case-study-text-card">
          <h2><Icon name="layers" /> The Solution</h2>
          <p>{project.solution}</p>
        </article>
      </section>

      <section className="case-study-section">
        <div className="case-study-section-heading">
          <p className="terminal-label">CORE FUNCTIONALITY</p>
          <h2><Icon name="workflow" /> What the system makes possible.</h2>
        </div>
        <div className="case-study-features">
          {project.features.map((feature, index) => (
            <article key={feature}>
              <span><Icon name={featureIcons[index % featureIcons.length]} size={18} /> Feature {String(index + 1).padStart(2, '0')}</span>
              <p>{feature}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="case-study-highlights">
        {project.highlights.map((highlight, index) => (
          <article key={highlight.label}>
            <Icon name={['layers', 'workflow', 'shield', 'chart'][index % 4]} size={24} />
            <span>{highlight.label}</span>
            <strong>{highlight.value}</strong>
          </article>
        ))}
      </section>

      <section className="case-study-panel">
        <div className="case-study-section-heading">
          <p className="terminal-label">USER ROLES &amp; ACCESS</p>
          <h2><Icon name="shield" /> Clear responsibilities for every participant.</h2>
        </div>
        <div className="case-study-role-grid">
          {project.roles.map((role) => (
            <article key={role.label}><strong>{role.label}</strong><p>{role.value}</p></article>
          ))}
        </div>
      </section>

      <section className="case-study-panel">
        <div className="case-study-section-heading">
          <p className="terminal-label">TECHNOLOGIES USED</p>
          <h2><Icon name="code" /> Tools selected for the work.</h2>
        </div>
        <div className="case-study-tech-list">
          {project.technologies.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        {project.extraLinks?.length > 0 && (
          <div className="project-extra-links">
            {project.extraLinks.map((link) => <a key={link.label} href={link.url} rel="noreferrer" target="_blank">{link.label} ↗</a>)}
          </div>
        )}
      </section>

      <section className="case-study-panel security-panel">
        <div className="case-study-section-heading">
          <p className="terminal-label">SECURITY &amp; RELIABILITY</p>
          <h2><Icon name="lock" /> Responsible application foundations.</h2>
        </div>
        <div className="case-study-role-grid">
          {project.security.map((item) => (
            <article key={item.label}><strong>{item.label}</strong><p>{item.value}</p></article>
          ))}
        </div>
      </section>

      <blockquote className="case-study-quote">
        <p>&ldquo;{project.quote}&rdquo;</p>
        <cite>✦ &nbsp; Engineering perspective from the project</cite>
      </blockquote>

      {previousProject && nextProject && (
        <nav className="case-study-navigation" aria-label="Project navigation">
          <Link to={`/projects/${previousProject.slug}`}><span>Previous project</span><strong>{previousProject.title}</strong></Link>
          <Link to={`/projects/${nextProject.slug}`}><span>Next project</span><strong>{nextProject.title}</strong></Link>
        </nav>
      )}

      <section className="case-study-cta">
        <p className="terminal-label">READY TO BUILD?</p>
        <h2>Have a project that needs a thoughtful technical approach?</h2>
        <p>Let&apos;s discuss how I can help turn your idea into a reliable digital experience.</p>
        <div><Link className="filled-button" to="/contact">Start a Project ↗</Link><Link className="outline-button" to="/projects">View All Work</Link></div>
      </section>
    </main>
  )
}

export default ProjectDetailPage
