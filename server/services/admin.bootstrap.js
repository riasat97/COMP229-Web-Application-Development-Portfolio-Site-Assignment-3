import config from '../../config/config.js'
import User from '../models/user.model.js'

export async function ensureAdminAccount() {
  const user = await User.findOne({ email: config.adminEmail }).select('+passwordHash +salt')

  if (!user) {
    const admin = new User({
      name: config.adminName,
      email: config.adminEmail,
      password: config.adminPassword,
      role: 'admin',
    })
    await admin.save()
    console.info(`Bootstrap administrator is ready: ${config.adminEmail}`)
    return
  }

  user.name = config.adminName
  user.role = 'admin'
  user.password = config.adminPassword
  await user.save()
  console.info(`Bootstrap administrator is ready: ${config.adminEmail}`)
}
