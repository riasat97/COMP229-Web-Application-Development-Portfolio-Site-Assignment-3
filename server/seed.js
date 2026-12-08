import mongoose from 'mongoose'
import config, { validateConfig } from '../config/config.js'
import { projects } from '../client/src/data/projects.js'
import { qualifications } from '../client/src/data/qualifications.js'
import Project from './models/project.model.js'
import ProjectDetails from './models/project-details.model.js'
import Qualification from './models/qualification.model.js'
import QualificationDetails from './models/qualification-details.model.js'

const owner = {
  firstname: 'Riasat',
  lastname: 'Noor',
  email: 'riasatraihan97@gmail.com',
}

async function seedPortfolio() {
  if (config.env === 'production') {
    throw new Error('Refusing to seed portfolio records in production.')
  }

  validateConfig()
  await mongoose.connect(config.mongoUri, { dbName: 'Portfolio' })

  for (const project of projects) {
    const { slug, title, description, ...details } = project
    const core = await Project.findOneAndUpdate(
      { title },
      { $set: { ...owner, title, description, completion: null } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )

    await ProjectDetails.findOneAndUpdate(
      { project: core._id },
      { $set: { ...details, slug, project: core._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )
  }

  for (const qualification of qualifications) {
    const { date, title, detail, institution, icon } = qualification
    const core = await Qualification.findOneAndUpdate(
      { title },
      { $set: { ...owner, title, description: detail, completion: null } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )

    await QualificationDetails.findOneAndUpdate(
      { qualification: core._id },
      { $set: { dateLabel: date, institution, icon, qualification: core._id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )
  }

  console.info(`Seeded ${projects.length} projects and ${qualifications.length} qualifications.`)
}

seedPortfolio()
  .catch((error) => {
    console.error('Unable to seed portfolio data:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
