import mongoose from 'mongoose'
import config, { validateConfig } from './config/config.js'
import {
  Contact,
  ContactDetails,
  Project,
  ProjectDetails,
  Qualification,
  QualificationDetails,
  User,
} from './server/models/index.js'
import { ensureAdminAccount } from './server/services/admin.bootstrap.js'

const models = [
  Contact,
  ContactDetails,
  Project,
  ProjectDetails,
  Qualification,
  QualificationDetails,
  User,
]

async function ensureCollections() {
  const database = mongoose.connection.db
  const existing = new Set(
    (await database.listCollections({}, { nameOnly: true }).toArray()).map(({ name }) => name),
  )

  for (const model of models) {
    if (!existing.has(model.collection.collectionName)) {
      await database.createCollection(model.collection.collectionName)
    }
  }

  await Promise.all(models.map((model) => model.init()))
}

async function startServer() {
  validateConfig()
  const { default: app } = await import('./server/express.js')
  await mongoose.connect(config.mongoUri, { dbName: 'Portfolio' })
  await ensureCollections()
  await ensureAdminAccount()
  console.info('Connected to MongoDB database Portfolio.')

  const server = app.listen(config.port, () => {
    console.info(`Portfolio API listening on http://localhost:${config.port}`)
  })

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      server.close(async () => {
        await mongoose.disconnect()
        process.exit(0)
      })
    })
  }
}

startServer().catch(async (error) => {
  console.error('Unable to start the Portfolio API:', error.message)
  await mongoose.disconnect()
  process.exitCode = 1
})
