import { useEffect, useState } from 'react'
import Icon from './Icon'

function ThemeToggle() {
  // Initialize from storage so the selected theme survives a page reload.
  const [isLight, setIsLight] = useState(() => localStorage.getItem('portfolio-theme') === 'light')

  useEffect(() => {
    // CSS reads this root attribute; storage keeps the choice for the next visit.
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark'
    localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark')
  }, [isLight])

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      onClick={() => setIsLight((current) => !current)}
    >
      <Icon name={isLight ? 'moon' : 'sun'} size={17} />
    </button>
  )
}

export default ThemeToggle
