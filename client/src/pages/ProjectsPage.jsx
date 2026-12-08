import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../lib/api'

function toProject(record) {
  const { details, ...core } = record

  return {
    ...details,
    ...core,
    slug: details?.slug || core._id,
    category: details?.category || 'PROJECT',
    image: details?.image || '',
    technologies: details?.technologies || [],
  }
}

function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    apiRequest('/api/projects')
      .then((records) => {
        if (active) setProjects(records.map(toProject))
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
    <main className="content-page projects-page">
      <section className="projects-heading">
        <p className="terminal-label">$ PROJECTS</p>
        <h1>Selected <span>work</span></h1>
        <p>Real products, platforms, and experiments built across frontend, API, and data-driven application work.</p>
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && !error && projects.length === 0 && (
        <p className="page-lede">No projects are available yet. Configure MongoDB and run the portfolio seed command.</p>
      )}

      <section aria-busy={loading} className="projects-grid" aria-label="Selected projects">
        {loading && (
          <>
            <p className="projects-loading-status" role="status">Loading projects…</p>
            <article aria-hidden="true" className="project-card project-card-skeleton">
              <div className="project-image-link" />
              <div className="project-card-content">
                <div className="project-card-topline">
                  <span className="project-skeleton-line project-skeleton-category" />
                  <span className="project-skeleton-line project-skeleton-number" />
                </div>
                <div className="project-skeleton-line project-skeleton-title" />
                <div className="project-skeleton-line project-skeleton-description" />
                <div className="project-card-footer">
                  <span className="project-skeleton-line project-skeleton-footer" />
                </div>
              </div>
            </article>
          </>
        )}
        {projects.map((project, index) => (
          <article className={`project-card project-card-${index + 1}`} key={project._id}>
            <Link aria-label={`View ${project.title} project details`} className="project-image-link" to={`/projects/${project.slug}`}>
              {project.image && <img src={project.image} alt={`${project.title} project preview`} />}
            </Link>
            <div className="project-card-content">
              <div className="project-card-topline">
                <span>{project.category}</span>
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h2><Link to={`/projects/${project.slug}`}>{project.title}</Link></h2>
              <p>{project.description}</p>
              <div className="project-card-footer">
                <div className="project-tags">
                  {project.technologies.slice(0, 3).map((technology) => <span key={technology}>{technology}</span>)}
                </div>
                <Link className="project-arrow" to={`/projects/${project.slug}`} aria-label={`View ${project.title}`}>↗</Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export default ProjectsPage
