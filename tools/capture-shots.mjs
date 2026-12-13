import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from '../serve.ts'
import shots from '../shots.json' with { type: 'json' }

// Chrome's debugging pipe carries null-terminated JSON on file descriptors 3 and 4.
function connect(browser) {
  let sequence = 0, buffer = ''
  const pending = new Map()
  browser.stdio[4].setEncoding('utf8').on('data', chunk => {
    const packets = (buffer + chunk).split('\0')
    buffer = packets.pop()
    for (const packet of packets) {
      const { id, result, error } = JSON.parse(packet)
      const call = pending.get(id)
      if (!call) continue
      pending.delete(id)
      if (error) call.reject(Error(error.message))
      else call.resolve(result)
    }
  })
  browser.on('exit', () => {
    for (const call of pending.values()) call.reject(Error('Chrome exited early'))
  })
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++sequence
    pending.set(id, { resolve, reject })
    browser.stdio[3].write(JSON.stringify({ method, id, params, sessionId }) + '\0')
  })
}

async function render(send, url) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const page = (method, params) => send(method, params, sessionId)
  await page('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false })
  await page('Page.navigate', { url })
  for (let i = 0; i < 200; i++) {
    const { result } = await page('Runtime.evaluate', { expression: 'window.__shotReady === true' })
    if (result.value) {
      const { data } = await page('Page.captureScreenshot', { format: 'jpeg', quality: 85, fromSurface: true })
      await send('Target.closeTarget', { targetId })
      return Buffer.from(data, 'base64')
    }
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw Error('Scene failed to paint at ' + url)
}

const server = serve(0)
await once(server, 'listening')
const profile = mkdtempSync(join(tmpdir(), 'fenward-chrome-'))
const browser = spawn(process.argv[2] || 'google-chrome', [
  '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--user-data-dir=' + profile, '--remote-debugging-pipe', ...process.argv.slice(3), 'about:blank'
], { stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'] })
try {
  await once(browser, 'spawn')
  const send = connect(browser)
  const base = 'http://127.0.0.1:' + server.address().port + '/'
  mkdirSync('screenshots', { recursive: true })
  for (const { name, query } of shots) {
    const bytes = await render(send, base + query)
    writeFileSync(join('screenshots', name), bytes)
    console.log(name, query, bytes.length)
  }
  await send('Browser.close')
} finally {
  server.close()
  if (browser.pid && browser.exitCode == null && browser.signalCode == null) {
    const closed = once(browser, 'exit')
    browser.kill()
    await closed
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 })
}
