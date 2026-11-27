import assert from 'node:assert/strict'
import test from 'node:test'
import User from '../models/user.model.js'
import Contact from '../models/contact.model.js'
import Project from '../models/project.model.js'
import Qualification from '../models/qualification.model.js'

test('required assignment models expose their core fields and collections', () => {
  assert.equal(Contact.collection.collectionName, 'contacts')
  assert.equal(Project.collection.collectionName, 'projects')
  assert.equal(Qualification.collection.collectionName, 'qualifications')
  assert.equal(User.collection.collectionName, 'users')

  for (const field of ['firstname', 'lastname', 'email']) {
    assert.ok(Contact.schema.path(field))
  }
  for (const Model of [Project, Qualification]) {
    for (const field of ['title', 'firstname', 'lastname', 'email', 'completion', 'description']) {
      assert.ok(Model.schema.path(field))
    }
  }
})

test('user passwords are salted and hashed before validation completes', async () => {
  const user = new User({
    name: 'Test Student',
    email: 'student@example.com',
    password: 'valid-test-password',
  })

  await user.validate()

  assert.notEqual(user.passwordHash, 'valid-test-password')
  assert.ok(user.salt)
  assert.equal(await user.authenticate('valid-test-password'), true)
  assert.equal(await user.authenticate('incorrect-password'), false)
  assert.equal(Object.hasOwn(user.toJSON(), 'passwordHash'), false)
  assert.equal(Object.hasOwn(user.toJSON(), 'salt'), false)
  assert.equal(user.role, 'user')
})

test('only the supported account roles are valid', async () => {
  const user = new User({
    name: 'Role Test',
    email: 'role@example.com',
    password: 'valid-test-password',
    role: 'superuser',
  })

  await assert.rejects(user.validate(), /`superuser` is not a valid enum value for path `role`/)
})

test('user passwords shorter than eight characters are rejected', async () => {
  const user = new User({
    name: 'Test Student',
    email: 'student@example.com',
    password: 'short',
  })

  await assert.rejects(user.validate(), /Password must be at least 8 characters/)
})
