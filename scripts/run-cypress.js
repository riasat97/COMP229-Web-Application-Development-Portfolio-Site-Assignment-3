import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { access, mkdtemp, readFile, rm } from 'node:fs/promises'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { stripVTControlCharacters } from 'node:util'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const mongod = process.env.E2E_MONGOD || (process.platform === 'win32'
  ? 'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe'
  : 'mongod')
const open = process.argv.includes('--open')
const processes = []
let tempDir
let stopping = false

async function unusedPort() {
  const server = net.createServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const port = server.address().port
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  return port
}

function start(command, args, env, label, captureOutput = false) {
  const child = spawn(command, args, {
    cwd: root,
    env,
    stdio: captureOutput ? ['inherit', 'pipe', 'inherit'] : 'inherit',
    windowsHide: true,
  })
  child.readyOutput = ''
  if (captureOutput) {
    child.stdout.on('data', (chunk) => {
      child.readyOutput += chunk.toString()
      process.stdout.write(chunk)
    })
  }
  child.on('error', (error) => {
    child.startError = error
    console.error(`${label} failed to start: ${error.message}`)
  })
  processes.push(child)
  return child
}

async function waitFor(label, child, check) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (child.startError) throw child.startError
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`${label} exited before becoming ready.`)
    }
    if (await check()) return
    await delay(500)
  }
  throw new Error(`${label} did not become ready within 60 seconds.`)
}

async function portIsOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect(port, '127.0.0.1')
    socket.once('connect', () => { socket.destroy(); resolve(true) })
    socket.once('error', () => resolve(false))
    socket.setTimeout(500, () => { socket.destroy(); resolve(false) })
  })
}

async function mongoIsReady(logPath, port) {
  try {
    const log = await readFile(logPath, 'utf8')
    return log.includes('"msg":"Waiting for connections"') && await portIsOpen(port)
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
}

async function isReady(url, expectedText) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1000) })
    return response.ok && (await response.text()).includes(expectedText)
  } catch {
    return false
  }
}

async function cleanup() {
  if (stopping) return
  stopping = true
  for (const child of processes.reverse()) {
    if (child.exitCode === null && child.signalCode === null && child.pid) {
      child.kill()
      await Promise.race([
        new Promise((resolve) => child.once('exit', resolve)),
        delay(5000),
      ])
      if (child.exitCode === null && child.signalCode === null) {
        throw new Error(`Process ${child.pid} did not stop; the temporary database was not removed.`)
      }
    }
  }
  if (tempDir) await rm(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    cleanup().then(() => process.exit(1)).catch((error) => {
      console.error(`Cleanup failed: ${error.message}`)
      process.exit(1)
    })
  })
}

try {
  if (path.isAbsolute(mongod)) await access(mongod)
  tempDir = await mkdtemp(path.join(os.tmpdir(), 'portfolio-cypress-'))
  const ports = new Set()
  while (ports.size < 3) ports.add(await unusedPort())
  const [mongoPort, apiPort, clientPort] = ports
  const apiOrigin = `http://127.0.0.1:${apiPort}`
  const clientOrigin = `http://127.0.0.1:${clientPort}`
  const env = {
    ...process.env,
    NODE_ENV: 'development',
    PORT: String(apiPort),
    MONGODB_URI: `mongodb://127.0.0.1:${mongoPort}/Portfolio`,
    JWT_SECRET: randomBytes(32).toString('hex'),
    ADMIN_NAME: 'Cypress Test Administrator',
    ADMIN_EMAIL: 'admin@cypress.example.com',
    ADMIN_PASSWORD: randomBytes(24).toString('hex'),
    DOTENV_CONFIG_PATH: path.join(tempDir, 'no-dotenv-file'),
    E2E_API_ORIGIN: apiOrigin,
    CYPRESS_BASE_URL: clientOrigin,
  }
  env.E2E_ADMIN_PASSWORD = env.ADMIN_PASSWORD

  const mongoLog = path.join(tempDir, 'mongod.log')
  const database = start(mongod, [
    '--bind_ip', '127.0.0.1', '--port', String(mongoPort), '--dbpath', tempDir,
    '--logpath', mongoLog, '--wiredTigerCacheSizeGB', '0.25',
  ], env, 'Temporary MongoDB')
  await waitFor('Temporary MongoDB', database, () => mongoIsReady(mongoLog, mongoPort))

  const api = start(process.execPath, ['server.js'], env, 'Test API', true)
  await waitFor('Test API', api, () => (
    api.readyOutput.includes(`Portfolio API listening on http://localhost:${apiPort}`)
      ? isReady(`${apiOrigin}/`, 'Portfolio API is running.')
      : false
  ))
  const client = start(process.execPath, [
    path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'),
    '--config', path.join(root, 'client', 'vite.config.js'),
    '--host', '127.0.0.1', '--port', String(clientPort), '--strictPort', path.join(root, 'client'),
  ], env, 'Test client', true)
  await waitFor('Test client', client, () => (
    stripVTControlCharacters(client.readyOutput).includes(clientOrigin)
      ? isReady(clientOrigin, '<div id="app">')
      : false
  ))
  console.log(`Isolated test API ready at ${apiOrigin}; client ready at ${clientOrigin}.`)

  const cypress = start(process.execPath, [
    path.join(root, 'node_modules', 'cypress', 'bin', 'cypress'),
    open ? 'open' : 'run',
    '--e2e',
    '--config', `baseUrl=${clientOrigin}`,
  ], env, 'Cypress')
  const code = await new Promise((resolve, reject) => {
    cypress.once('error', reject)
    cypress.once('exit', (exitCode, signal) => resolve(signal ? 1 : exitCode))
  })
  if (code !== 0) process.exitCode = code || 1
} catch (error) {
  console.error(`Cypress test run failed: ${error.message}`)
  process.exitCode = 1
} finally {
  try {
    await cleanup()
  } catch (error) {
    console.error(`Could not remove the isolated test database: ${error.message}`)
    process.exitCode = 1
  }
}
