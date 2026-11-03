import { expressjwt } from 'express-jwt'
import jwt from 'jsonwebtoken'
import config from '../../config/config.js'
import User from '../models/user.model.js'

export const requireSignin = expressjwt({
  secret: config.jwtSecret,
  algorithms: ['HS256'],
  getToken(req) {
    if (req.cookies?.t) return req.cookies.t

    const authorization = req.get('authorization')
    return authorization?.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : undefined
  },
})

export function hasAuthorization(req, res, next) {
  if (req.profile && req.auth && String(req.profile._id) === String(req.auth._id)) {
    return next()
  }

  return res.status(403).json({ error: 'You are not authorized to access this user.' })
}

export async function signin(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const user = await User.findOne({ email }).select('+passwordHash +salt')

    if (!user || !(await user.authenticate(req.body?.password || ''))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' })
    }

    const token = jwt.sign({ _id: user.id }, config.jwtSecret, { expiresIn: '1h' })
    res.cookie('t', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.env === 'production',
      maxAge: 60 * 60 * 1000,
      path: '/',
    })

    return res.json({
      token,
      user: { _id: user.id, name: user.name, email: user.email },
    })
  } catch (error) {
    next(error)
  }
}

export function signout(req, res) {
  res.clearCookie('t', {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.env === 'production',
    path: '/',
  })
  res.json({ message: 'Signed out successfully. Any bearer token expires within one hour.' })
}
