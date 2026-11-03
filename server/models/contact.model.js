import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema({
  firstname: { type: String, trim: true, required: true },
  lastname: { type: String, trim: true, required: true },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/.+@.+\..+/, 'Please provide a valid email address.'],
    required: true,
  },
}, {
  collection: 'contacts',
  timestamps: { createdAt: 'created', updatedAt: 'updated' },
})

export default mongoose.model('Contact', contactSchema)
