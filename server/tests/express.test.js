import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-jwt-validation'
const { default: app } = await import('../express.js')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

test('the API root reports that the portfolio service is running', async () => {
  const response = await fetch(`${baseUrl}/`)

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { message: 'Portfolio API is running.' })
})

test('unknown API routes return a JSON 404', async () => {
  const response = await fetch(`${baseUrl}/missing-route`)

  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), { error: 'Route not found: GET /missing-route' })
})

test('malformed JSON receives a client error instead of a server error', async () => {
  const response = await fetch(`${baseUrl}/api/contacts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  })

  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'The request body must be valid JSON.' })
})

test('user-list access is denied without a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/users`)

  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'A valid sign-in token is required.' })
})

test('the current-user endpoint returns null when no session exists', async () => {
  const response = await fetch(`${baseUrl}/auth/me`)

  assert.equal(response.status, 200)
  assert.equal(await response.json(), null)
})

test('portfolio writes require a JWT before role authorization', async () => {
  const response = await fetch(`${baseUrl}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Unauthenticated test',
      firstname: 'Test',
      lastname: 'User',
      email: 'test@example.com',
      description: 'This request must not be stored.',
    }),
  })

  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'A valid sign-in token is required.' })
})
