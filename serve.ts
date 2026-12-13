import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export function serve(port = 8080) {
  return createServer(async (req, res) => {
    const path = new URL(req.url!, 'http://localhost').pathname
    const file = path === '/' ? '/index.html' : path
    try {
      if (!/^\/(index\.html|src\/[a-z-]+\.js)$/.test(file)) throw Error()
      const bytes = await readFile(join(import.meta.dirname, 'game', file))
      res.writeHead(200, { 'Content-Type': file.endsWith('.js') ? 'text/javascript' : 'text/html' })
      res.end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(port, '127.0.0.1')
}

if (process.argv[1] === import.meta.filename) {
  const server = serve(Number(process.argv[2] || 8080))
  server.on('listening', () => console.log('Fenward at http://127.0.0.1:' + server.address().port))
}
