import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAdmin } from './components/RouteAccess'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'

const AdminPage = lazy(() => import('./pages/AdminPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const EducationPage = lazy(() => import('./pages/EducationPage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ServicesPage = lazy(() => import('./pages/ServicesPage'))
const SignInPage = lazy(() => import('./pages/SignInPage'))
const SignUpPage = lazy(() => import('./pages/SignUpPage'))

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
      <Suspense fallback={<main className="page-placeholder" role="status">Loading page…</main>}>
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
      </Suspense>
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
