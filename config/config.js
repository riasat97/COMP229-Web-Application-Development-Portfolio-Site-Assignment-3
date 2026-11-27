import 'dotenv/config'

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  adminName: process.env.ADMIN_NAME,
  adminEmail: process.env.ADMIN_EMAIL?.trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD,
}

export function validateConfig() {
  const missing = []

  if (!config.mongoUri) missing.push('MONGODB_URI')
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    missing.push('JWT_SECRET (at least 32 characters)')
  }
  if (!config.adminName) missing.push('ADMIN_NAME')
  if (!config.adminEmail) missing.push('ADMIN_EMAIL')
  if (!config.adminPassword || config.adminPassword.length < 12) {
    missing.push('ADMIN_PASSWORD (at least 12 characters)')
  }

  if (missing.length > 0) {
    throw new Error(`Missing or invalid environment configuration: ${missing.join(', ')}`)
  }
}

export default config
