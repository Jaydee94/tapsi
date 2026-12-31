import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { fileURLToPath } from 'node:url'
import sirv from 'sirv'
import { createStore, parseRound } from './stars.ts'

const store = createStore()
const files = sirv(fileURLToPath(new URL('../dist', import.meta.url)), {
  etag: true,
  // Vite hängt an alles unter /assets einen Hash. Der Rest wird immer geprüft, damit Updates sofort ankommen.
  setHeaders: (res, path) =>
    res.setHeader('Cache-Control', path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'),
})

async function readBody(req: IncomingMessage): Promise<string> {
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > 1000) break
  }
  return body
}

async function api(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json').setHeader('Cache-Control', 'no-store')
    return res.end(JSON.stringify(await store.all()))
  }
  if (req.method !== 'POST') return res.writeHead(405).end()
  // Der Content-Type sperrt nebenbei Formulare fremder Webseiten aus.
  if (req.headers['content-type'] !== 'application/json') return res.writeHead(415).end()
  const round = parseRound(await readBody(req))
  if (!round) return res.writeHead(400).end()
  await store.add(round)
  res.writeHead(204).end()
}

const server = createServer((req, res) => {
  const path = req.url?.split('?')[0]
  // Prüft bewusst nicht die Datenbank: Gespielt werden kann auch ohne sie.
  if (path === '/healthz') return res.end('ok')
  if (path === '/api/stars') {
    return api(req, res).catch((e: Error) => {
      console.error('Spielstände:', e.message || e)
      if (!res.headersSent) res.writeHead(503)
      res.end()
    })
  }
  files(req, res, () => void res.writeHead(404).end())
})

const port = Number(process.env.PORT ?? 8080)
server.listen(port, () => console.log(`Tapsi läuft auf Port ${port}`))

process.on('SIGTERM', () => {
  server.close(() => void store.close())
  server.closeIdleConnections()
})
