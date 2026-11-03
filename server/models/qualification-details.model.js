import mongoose from 'mongoose'

const qualificationDetailsSchema = new mongoose.Schema({
  qualification: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Qualification',
    required: true,
    unique: true,
  },
  dateLabel: { type: String, trim: true, default: '' },
  institution: { type: String, trim: true, default: '' },
  icon: { type: String, trim: true, default: 'code' },
}, {
  collection: 'qualificationdetails',
  timestamps: true,
})

export default mongoose.model('QualificationDetails', qualificationDetailsSchema)
