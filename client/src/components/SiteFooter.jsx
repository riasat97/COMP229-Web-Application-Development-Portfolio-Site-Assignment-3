import { Link } from 'react-router-dom'
import Icon from './Icon'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand" to="/">&lt;riasat /&gt;</Link>
          <p>Building practical digital experiences with clean architecture and reliable implementation.</p>
        </div>
        <div className="footer-links">
          <p className="panel-label">QUICK LINKS</p>
          <div><Link to="/about">About</Link><Link to="/projects">Projects</Link></div>
          <div><Link to="/services">Services</Link><Link to="/contact">Contact</Link></div>
          <div><Link to="/education">Education</Link><a href="mailto:riasatraihan97@gmail.com">Email</a></div>
        </div>
        <div className="footer-connect">
          <p className="panel-label">CONNECT</p>
          <div className="footer-socials">
            <a className="social-icon" aria-label="GitHub" href="https://github.com/riasat97" target="_blank" rel="noreferrer"><Icon name="code" size={18} /></a>
            <a className="social-icon" aria-label="LinkedIn" href="https://www.linkedin.com/in/riasat-raihan/" target="_blank" rel="noreferrer"><Icon name="linkedin" size={18} /></a>
            <a className="social-icon" aria-label="Email" href="mailto:riasatraihan97@gmail.com"><Icon name="mail" size={18} /></a>
          </div>
          <a href="mailto:riasatraihan97@gmail.com">riasatraihan97@gmail.com</a>
        </div>
      </div>
      <div className="footer-bottom">© 2026 Riasat Raihan Noor · Built with React <Icon name="layers" size={15} /></div>
    </footer>
  )
}

export default SiteFooter
