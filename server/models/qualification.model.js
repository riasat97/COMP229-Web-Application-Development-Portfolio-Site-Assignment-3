import mongoose from 'mongoose'

const qualificationSchema = new mongoose.Schema({
  title: { type: String, trim: true, required: true },
  firstname: { type: String, trim: true, required: true },
  lastname: { type: String, trim: true, required: true },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/.+@.+\..+/, 'Please provide a valid email address.'],
    required: true,
  },
  completion: { type: Date, default: null },
  description: { type: String, trim: true, required: true },
}, {
  collection: 'qualifications',
  timestamps: true,
})

export default mongoose.model('Qualification', qualificationSchema)
