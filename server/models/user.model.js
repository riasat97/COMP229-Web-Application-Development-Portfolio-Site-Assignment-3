import mongoose from 'mongoose'
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)

const userSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    match: [/.+@.+\..+/, 'Please provide a valid email address.'],
    required: true,
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
  passwordHash: { type: String, select: false, required: true },
  salt: { type: String, select: false, required: true },
}, {
  collection: 'users',
  timestamps: { createdAt: 'created', updatedAt: 'updated' },
  toJSON: {
    transform(document, result) {
      delete result.passwordHash
      delete result.salt
      return result
    },
  },
})

userSchema.virtual('password')
  .set(function setPassword(password) {
    this._plainPassword = password
  })

userSchema.pre('validate', async function hashPassword() {
  if (this._plainPassword === undefined) {
    if (this.isNew) {
      this.invalidate('password', 'Password is required.')
    }
    return
  }

  if (typeof this._plainPassword !== 'string' || this._plainPassword.length < 8) {
    this.invalidate('password', 'Password must be at least 8 characters.')
    return
  }

  this.salt = randomBytes(16).toString('hex')
  this.passwordHash = (await scrypt(this._plainPassword, this.salt, 64)).toString('hex')
  this._plainPassword = undefined
})

userSchema.methods.authenticate = async function authenticate(password) {
  if (typeof password !== 'string') return false

  const attemptedHash = await scrypt(password, this.salt, 64)
  const storedHash = Buffer.from(this.passwordHash, 'hex')

  return storedHash.length === attemptedHash.length
    && timingSafeEqual(storedHash, attemptedHash)
}

export default mongoose.model('User', userSchema)
