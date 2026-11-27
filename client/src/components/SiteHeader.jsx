import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import ThemeToggle from './ThemeToggle'

function SiteHeader({ navigationItems }) {
  const { user, signOut, authError } = useAuth()
  const [signOutError, setSignOutError] = useState('')

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
    } catch (error) {
      setSignOutError(error.message)
    }
  }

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
        {user?.role === 'admin' && <Link className="header-cta" to="/admin">Admin</Link>}
        {user
          ? <button className="header-cta header-button" type="button" onClick={handleSignOut}>Sign out</button>
          : <Link className="header-cta" to="/signin">Sign in</Link>}
        <Link className="header-cta header-booking" to="/contact">Book a call</Link>
      </div>
      {(signOutError || authError) && (
        <p className="form-error header-error" role="alert">{signOutError || authError}</p>
      )}
    </header>
  )
}

export default SiteHeader
