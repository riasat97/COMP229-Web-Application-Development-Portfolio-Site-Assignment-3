import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '../config/config.js'
import authRoutes from './routes/auth.routes.js'
import contactRoutes from './routes/contact.routes.js'
import projectRoutes from './routes/project.routes.js'
import qualificationRoutes from './routes/qualification.routes.js'
import userRoutes from './routes/user.routes.js'

const app = express()
const clientBuildDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../client/dist',
)
const clientIndexPath = path.join(clientBuildDirectory, 'index.html')

if (config.env === 'production') {
  if (!existsSync(clientIndexPath)) {
    throw new Error('Production client build is missing; run npm run build before starting the server.')
  }
  app.set('trust proxy', 1)
}

app.disable('x-powered-by')
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
}))
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))
app.use(cookieParser())

const reportHealth = (req, res) => {
  res.json({ message: 'Portfolio API is running.' })
}

app.get('/api/health', reportHealth)
if (config.env !== 'production') app.get('/', reportHealth)

app.use(contactRoutes)
app.use(projectRoutes)
app.use(qualificationRoutes)
app.use(userRoutes)
app.use(authRoutes)

if (config.env === 'production') {
  app.use(express.static(clientBuildDirectory))
  app.get('/{*path}', (req, res, next) => {
    const isApiRequest = req.path === '/api'
      || req.path.startsWith('/api/')
      || req.path === '/auth'
      || req.path.startsWith('/auth/')

    if (isApiRequest || path.extname(req.path) || !req.accepts('html')) return next()

    return res.sendFile(clientIndexPath, (error) => {
      if (error) next(error)
    })
  })
}

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` })
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'A valid sign-in token is required.' })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'A supplied identifier or field has an invalid format.' })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body must be valid JSON.' })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request body exceeds the allowed size.' })
  }

  if (error.code === 11000) {
    return res.status(409).json({ error: 'A record with that unique value already exists.' })
  }

  if (config.env === 'production') {
    console.error('API request failed:', error.name || 'Error')
  } else {
    console.error('API request failed:', error)
  }
  return res.status(500).json({ error: 'An unexpected server error occurred.' })
})

export default app
