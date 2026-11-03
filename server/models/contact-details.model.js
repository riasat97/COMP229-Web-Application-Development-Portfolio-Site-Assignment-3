import mongoose from 'mongoose'

const contactDetailsSchema = new mongoose.Schema({
  contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true, unique: true },
  phone: { type: String, trim: true, default: '' },
  message: { type: String, trim: true, default: '' },
}, {
  collection: 'contactdetails',
  timestamps: true,
})

export default mongoose.model('ContactDetails', contactDetailsSchema)
