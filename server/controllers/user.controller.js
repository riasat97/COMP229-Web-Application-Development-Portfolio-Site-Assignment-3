import User from '../models/user.model.js'

async function create(req, res, next) {
  try {
    const user = new User({
      name: req.body?.name,
      email: req.body?.email,
      password: req.body?.password,
    })
    await user.save()

    res.status(201).json({
      message: 'User registered successfully.',
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        created: user.created,
        updated: user.updated,
      },
    })
  } catch (error) {
    next(error)
  }
}

async function list(req, res, next) {
  try {
    const users = await User.find().select('name email created updated')
    res.json(users)
  } catch (error) {
    next(error)
  }
}

async function userById(req, res, next, id) {
  try {
    const user = await User.findById(id).select('+passwordHash +salt')
    if (!user) return res.status(404).json({ error: 'User not found.' })

    req.profile = user
    next()
  } catch (error) {
    next(error)
  }
}

function read(req, res) {
  res.json(req.profile)
}

async function update(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {}
    if (name !== undefined) req.profile.name = name
    if (email !== undefined) req.profile.email = email
    if (password !== undefined) req.profile.password = password

    await req.profile.save()
    res.json(req.profile)
  } catch (error) {
    next(error)
  }
}

async function remove(req, res, next) {
  try {
    await req.profile.deleteOne()
    res.json({ message: 'User deleted successfully.', id: req.profile.id })
  } catch (error) {
    next(error)
  }
}

async function removeAll(req, res, next) {
  if (req.get('x-confirm-delete-all') !== 'true') {
    return res.status(400).json({
      error: 'Set the x-confirm-delete-all header to true to confirm this operation.',
    })
  }

  try {
    const signedInUser = await User.exists({ _id: req.auth?._id })
    if (!signedInUser) {
      return res.status(401).json({ error: 'The signed-in user no longer exists.' })
    }

    const result = await User.deleteMany({})
    res.json({ message: 'Users deleted successfully.', deletedCount: result.deletedCount })
  } catch (error) {
    next(error)
  }
}

export default { create, list, userById, read, update, remove, removeAll }
