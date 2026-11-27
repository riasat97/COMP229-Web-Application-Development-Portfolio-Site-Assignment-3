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

export async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.auth?._id).select('role')
    if (!user) return res.status(401).json({ error: 'The signed-in account no longer exists.' })
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator access is required for this action.' })
    }

    req.currentUser = user
    return next()
  } catch (error) {
    return next(error)
  }
}

export async function hasAuthorization(req, res, next) {
  try {
    if (String(req.profile?._id) !== String(req.auth?._id)) {
      return res.status(403).json({ error: 'You are not authorized to access this user.' })
    }

    const user = await User.findById(req.auth._id).select('role')
    if (!user) return res.status(401).json({ error: 'The signed-in account no longer exists.' })

    req.currentUser = user
    return next()
  } catch (error) {
    return next(error)
  }
}

function publicUser(user) {
  return { _id: user.id, name: user.name, email: user.email, role: user.role }
}

function setSigninCookie(res, token) {
  res.cookie('t', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.env === 'production',
    maxAge: 60 * 60 * 1000,
    path: '/',
  })
}

export async function signup(req, res, next) {
  try {
    const user = new User({
      name: req.body?.name,
      email: req.body?.email,
      password: req.body?.password,
      role: 'user',
    })
    await user.save()

    return res.status(201).json({
      message: 'User registered successfully.',
      user: {
        ...publicUser(user),
        created: user.created,
        updated: user.updated,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function signin(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const user = await User.findOne({ email }).select('+passwordHash +salt')

    if (!user || !(await user.authenticate(req.body?.password || ''))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' })
    }

    const token = jwt.sign({ _id: user.id }, config.jwtSecret, { expiresIn: '1h' })
    setSigninCookie(res, token)
    return res.json({ token, user: publicUser(user) })
  } catch (error) {
    return next(error)
  }
}

export async function currentUser(req, res, next) {
  const authorization = req.get('authorization')
  const token = req.cookies?.t || (
    authorization?.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : undefined
  )

  if (!token) return res.json(null)

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
    const user = await User.findById(payload._id).select('name email role created updated')
    if (!user) return res.json(null)
    return res.json(publicUser(user))
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'The sign-in token is invalid or expired.' })
    }
    return next(error)
  }
}

export function signout(req, res) {
  res.clearCookie('t', {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.env === 'production',
    path: '/',
  })
  return res.json({ message: 'Signed out successfully.' })
}
