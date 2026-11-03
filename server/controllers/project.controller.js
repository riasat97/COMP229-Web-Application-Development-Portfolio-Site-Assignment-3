import mongoose from 'mongoose'
import Project from '../models/project.model.js'
import ProjectDetails from '../models/project-details.model.js'
import createCrudController from './crud.controller.js'

const detailFields = [
  'slug',
  'category',
  'image',
  'gallery',
  'timeline',
  'focus',
  'status',
  'abstract',
  'technologies',
  'liveUrl',
  'clientRepo',
  'serverRepo',
  'extraLinks',
  'challenge',
  'solution',
  'features',
  'highlights',
  'roles',
  'security',
  'quote',
]

const crud = createCrudController({
  Model: Project,
  fields: ['title', 'firstname', 'lastname', 'email', 'completion', 'description'],
  relatedModel: ProjectDetails,
  relatedField: 'project',
  detailFields,
})

async function readBySlug(req, res, next) {
  try {
    const details = await ProjectDetails.findOne({ slug: req.params.slug }).lean()
    if (!details && !mongoose.isValidObjectId(req.params.slug)) {
      return res.status(404).json({ error: 'Project not found.' })
    }

    const projectId = details?.project || req.params.slug
    const project = await Project.findById(projectId).lean()
    if (!project) return res.status(404).json({ error: 'Project not found.' })

    const relatedDetails = details || await ProjectDetails.findOne({ project: project._id }).lean()
    res.json({ ...project, details: relatedDetails })
  } catch (error) {
    next(error)
  }
}

export default { ...crud, readBySlug }
