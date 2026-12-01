const { app, BrowserWindow, dialog, session } = require('electron')
const { spawn } = require('node:child_process')
const { mkdirSync } = require('node:fs')
const { join, resolve } = require('node:path')
const { createServer } = require('node:net')
const { setTimeout: delay } = require('node:timers/promises')

let window
let splash
let server
let origin
let quitting = false

function availablePort() {
  return new Promise((resolvePort, reject) => {
    const socket = createServer()
    socket.once('error', reject)
    socket.listen(0, '127.0.0.1', () => {
      const { port } = socket.address()
      socket.close((error) => error ? reject(error) : resolvePort(port))
    })
  })
}

async function start() {
  splash = new BrowserWindow({
    width: 720,
    height: 420,
    center: true,
    frame: false,
    resizable: false,
    backgroundColor: '#080f2a',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, autoplayPolicy: 'no-user-gesture-required' },
  })
  splash.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  splash.webContents.on('will-navigate', (event) => event.preventDefault())
  splash.on('closed', () => {
    if (!window?.isVisible()) app.quit()
  })
  await splash.loadFile(join(__dirname, 'splash.html'))
  const intro = delay(2400)

  window = new BrowserWindow({
    title: 'Sketchloop',
    width: 1120,
    height: 760,
    minWidth: 620,
    minHeight: 440,
    show: false,
    backgroundColor: '#080f2a',
    autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  const isLocal = (url) => Boolean(origin && url && new URL(url).origin === origin)
  function guardNavigation(event) {
    if (!isLocal(event.url)) event.preventDefault()
  }
  window.webContents.on('will-navigate', guardNavigation)
  window.webContents.on('will-redirect', guardNavigation)
  session.defaultSession.setPermissionCheckHandler((contents, permission, requestingOrigin, details) =>
    contents === window.webContents && permission === 'media' && details.mediaType === 'audio' && isLocal(requestingOrigin))
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    callback(contents === window.webContents && permission === 'media' && details.mediaTypes?.length === 1
      && details.mediaTypes[0] === 'audio' && isLocal(details.requestingUrl))
  })

  const root = process.env.SKETCHLOOP_RUNTIME_DIR || resolve(process.resourcesPath, '..', '..')
  const state = process.platform === 'win32'
    ? join(process.env.LOCALAPPDATA || app.getPath('appData'), 'Sketchloop')
    : join(process.env.XDG_DATA_HOME || join(app.getPath('home'), '.local', 'share'), 'sketchloop')
  mkdirSync(state, { recursive: true })
  const port = await availablePort()
  if (quitting) return
  server = spawn(join(root, process.platform === 'win32' ? 'node.exe' : 'node'), [
    `--env-file-if-exists=${join(state, '.env')}`,
    join(root, 'server.js'),
  ], {
    cwd: root,
    env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: String(port), DB_PATH: process.env.DB_PATH || join(state, 'lessons.sqlite') },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  server.stderr.resume()
  origin = await new Promise((accept, reject) => {
    let output = ''
    const timeout = setTimeout(() => reject(new Error('The local tutor took too long to start.')), 20_000)
    function finish(error, url) {
      clearTimeout(timeout)
      if (error) reject(error)
      else accept(url)
    }
    server.once('error', finish)
    server.once('exit', (code) => finish(new Error(`The local tutor stopped (code ${code}).`)))
    server.stdout.on('data', (chunk) => {
      output = (output + chunk).slice(-4096)
      if (output.includes(`:${port}`) && output.includes('Ready in')) finish(null, `http://127.0.0.1:${port}`)
    })
  })
  await intro
  if (quitting || window.isDestroyed()) return
  await window.loadURL(origin)
  if (quitting || window.isDestroyed()) return
  window.show()
  if (!splash.isDestroyed()) splash.close()
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const active = window?.isVisible() ? window : splash
    if (!active || active.isDestroyed()) return
    if (active.isMinimized()) active.restore()
    active.focus()
  })
  app.on('before-quit', () => {
    quitting = true
    server?.kill()
  })
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(start).catch((error) => {
    if (!quitting) dialog.showErrorBox('Could not open Sketchloop', error.message)
    app.quit()
  })
}
