import { Link, NavLink } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

function SiteHeader({ navigationItems }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Riasat Raihan Noor home">
        <span className="brand-mark">&lt;riasat /&gt;</span>
      </Link>
      <div className="header-center">
        <nav aria-label="Main navigation">
          {/* Match the Home route exactly so it is not active on every page. */}
          {navigationItems.map((item) => (
            <NavLink
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              end={item.path === '/'}
              key={item.path}
              to={item.path}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="header-actions">
        <ThemeToggle />
        <Link className="header-cta" to="/contact">Book a call</Link>
      </div>
    </header>
  )
}

export default SiteHeader
