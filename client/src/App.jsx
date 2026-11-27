import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AuthProvider } from './auth/AuthContext'
import { RequireAdmin } from './components/RouteAccess'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import AdminPage from './pages/AdminPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import EducationPage from './pages/EducationPage'
import HomePage from './pages/HomePage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectsPage from './pages/ProjectsPage'
import ServicesPage from './pages/ServicesPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'

const navigationItems = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Projects', path: '/projects' },
  { label: 'Education', path: '/education' },
  { label: 'Services', path: '/services' },
  { label: 'Contact', path: '/contact' },
]

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // BrowserRouter does not reset scroll automatically when rendering a different route.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function PortfolioApp() {
  return (
    <div className="site-shell">
      <ScrollToTop />
      <SiteHeader navigationItems={navigationItems} />
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<AboutPage />} path="/about" />
        <Route element={<ProjectsPage />} path="/projects" />
        <Route element={<ProjectDetailPage />} path="/projects/:slug" />
        <Route element={<EducationPage />} path="/education" />
        <Route element={<ServicesPage />} path="/services" />
        <Route element={<ContactPage />} path="/contact" />
        <Route element={<SignInPage />} path="/signin" />
        <Route element={<SignUpPage />} path="/signup" />
        <Route element={<RequireAdmin><AdminPage /></RequireAdmin>} path="/admin" />
      </Routes>
      <SiteFooter />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <PortfolioApp />
    </AuthProvider>
  )
}

export default App
