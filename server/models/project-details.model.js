import mongoose from 'mongoose'

const projectDetailsSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
  slug: { type: String, trim: true, lowercase: true, required: true, unique: true },
  category: { type: String, trim: true, default: '' },
  image: { type: String, trim: true, default: '' },
  gallery: { type: [String], default: [] },
  timeline: { type: String, trim: true, default: '' },
  focus: { type: String, trim: true, default: '' },
  status: { type: String, trim: true, default: '' },
  abstract: { type: String, trim: true, default: '' },
  technologies: { type: [String], default: [] },
  liveUrl: { type: String, trim: true, default: '' },
  clientRepo: { type: String, trim: true, default: '' },
  serverRepo: { type: String, trim: true, default: '' },
  extraLinks: { type: [mongoose.Schema.Types.Mixed], default: [] },
  challenge: { type: String, trim: true, default: '' },
  solution: { type: String, trim: true, default: '' },
  features: { type: [String], default: [] },
  highlights: { type: [mongoose.Schema.Types.Mixed], default: [] },
  roles: { type: [mongoose.Schema.Types.Mixed], default: [] },
  security: { type: [mongoose.Schema.Types.Mixed], default: [] },
  quote: { type: String, trim: true, default: '' },
}, {
  collection: 'projectdetails',
  timestamps: true,
})

export default mongoose.model('ProjectDetails', projectDetailsSchema)
