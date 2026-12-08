import config from '../../config/config.js'
import User from '../models/user.model.js'

export async function ensureAdminAccount() {
  const user = await User.findOne({ email: config.adminEmail }).select('role')

  if (user) {
    if (user.role !== 'admin') {
      throw new Error('Configured administrator email is already assigned to a non-admin account.')
    }

    console.info('Existing bootstrap administrator retained.')
    return
  }

  const admin = new User({
    name: config.adminName,
    email: config.adminEmail,
    password: config.adminPassword,
    role: 'admin',
  })
  await admin.save()
  console.info('Created bootstrap administrator.')
}
