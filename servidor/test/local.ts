// The whole thing on this computer: the built site, the real server over an empty database in memory, and a pretend Google
// that lets you in as whoever you type. Nothing leaves the machine.   node test/local.ts [port]   then http://localhost:<port>
// The room for two of SCP-173 works between two windows of this computer. Four addresses exist only here:
//   /pretend-google                         whoever you type comes in (the site leads there by itself)
//   /pretend-later?min=10   ?days=7         moves the server's clock, for what only happens after a while
//   /pretend-votes?poll=end.scp-079&n=25    fills a question, to see its total
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from '../src/app.ts'
import { newCodename } from '../src/names.ts'
import type { Env } from '../src/types.ts'
import { LocalD1 } from './d1.ts'
import { KEYS } from './help.ts'
import { LocalRooms, type End } from './rooms.ts'
import { carryOver } from './ws.ts'

const port = Number(process.argv[2] ?? 5390)
const dist = ['../../site/dist', '../../dist'].map((p) => fileURLToPath(new URL(p, import.meta.url))).find((p) => existsSync(p))!
/** Moved by /pretend-later. */
let later = 0
const now = () => Date.now() + later
const db = new LocalD1()
const rooms = new LocalRooms(now)
setInterval(() => void rooms.ring(), 1000)
const env = { DB: db, PAIR: rooms, ...KEYS, ...Object.fromEntries((process.env.OFF ?? '').split(',').filter(Boolean).map((k) => [k, undefined])) } as Env
const seen = new Map<string, { nonce: string; who: string }>()
const jwt = (o: unknown) => `x.${Buffer.from(JSON.stringify(o)).toString('base64url')}.x`
const app = createApp({
  now,
  fetch: async (url, init) => {
    if (!String(url).startsWith('https://oauth2.googleapis.com/token')) throw new TypeError(`local: nobody answers for ${url}`)
    const trip = seen.get(new URLSearchParams(String(init?.body)).get('code')!)
    if (!trip) return new Response('{}', { status: 400 })
    return Response.json({ id_token: jwt({ iss: 'https://accounts.google.com', aud: env.GOOGLE_CLIENT_ID, sub: trip.who, nonce: trip.nonce, exp: now() / 1000 + 600 }) })
  },
})
/** People who never existed, and their answers. Most of them choose the same thing, so there is a result to see. */
function fill(q: URLSearchParams): string {
  const n = Math.min(2000, Math.max(1, Number(q.get('n') ?? 25) || 25))
  const poll = q.get('poll')
  if (!poll) return 'poll?'
  const all = poll.startsWith('prefer.') ? ['a', 'b'] : ['a', 'b', 'c', 'd']
  const liked = all[Math.floor(Math.random() * all.length)]
  for (let i = 0; i < n; i++) {
    const [id, choice] = [`pretend-${crypto.randomUUID()}`, i % 5 < 2 ? liked : all[Math.floor(Math.random() * all.length)]]
    if (!db.db.prepare('INSERT INTO accounts (id, google_key, codename, created) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').run(id, id, newCodename(), now()).changes) { i--; continue }
    db.db.prepare('INSERT INTO votes (account, poll, choice, at) VALUES (?, ?, ?, ?)').run(id, poll, choice, now())
    db.db.prepare('INSERT INTO vote_totals (poll, choice, n) VALUES (?, ?, 1) ON CONFLICT (poll, choice) DO UPDATE SET n = n + 1').run(poll, choice)
  }
  // the server remembers its last answer for a minute: this one is over
  later += 61_000
  return `${n} votes in ${poll}`
}
const TYPE: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' }

const server = createServer(async (req, res) => {
  const url = new URL(req.url!, `http://localhost:${port}`)
  if (url.pathname === '/pretend-google') {
    const who = url.searchParams.get('who')
    const back = url.searchParams.get('redirect_uri')!
    if (!who) {
      res.writeHead(200, { 'Content-Type': TYPE['.html'] })
      return void res.end(`<h1>Pretend Google</h1><form>${[...url.searchParams].map(([k, v]) => `<input type="hidden" name="${k}" value="${v.replace(/[&"<]/g, '')}">`).join('')}<input name="who" value="person-1"><button>Enter</button></form><a href="${back}?error=access_denied&state=${url.searchParams.get('state')}">Give up</a>`)
    }
    const code = crypto.randomUUID()
    seen.set(code, { nonce: url.searchParams.get('nonce')!, who })
    res.writeHead(302, { Location: `${back}?code=${code}&state=${url.searchParams.get('state')}` })
    return void res.end()
  }
  if (url.pathname === '/pretend-later') {
    later += Number(url.searchParams.get('min')) * 60_000 + Number(url.searchParams.get('days')) * 86_400_000
    return void res.end('ok')
  }
  if (url.pathname === '/pretend-votes') return void res.end(fill(url.searchParams))
  if (url.pathname.startsWith('/api/')) {
    const body: Buffer[] = []
    for await (const b of req) body.push(b as Buffer)
    const headers = new Headers(req.headers as Record<string, string>)
    if (!headers.has('CF-Connecting-IP')) headers.set('CF-Connecting-IP', '203.0.113.7')
    const r = await app.fetch(new Request(url, { method: req.method, headers, body: body.length ? Buffer.concat(body) : undefined }), env)
    const to = r.headers.get('Location')?.replace('https://accounts.google.com/o/oauth2/v2/auth', '/pretend-google')
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(to ? { location: to } : {}), 'set-cookie': r.headers.getSetCookie() })
    return void res.end(Buffer.from(await r.arrayBuffer()))
  }
  let file = join(dist, normalize(decodeURIComponent(url.pathname)))
  if (file.startsWith(dist) && existsSync(file) && statSync(file).isDirectory()) file = existsSync(`${file}.html`) || !existsSync(join(file, 'index.html')) ? file.replace(/[\\/]$/, '') + '.html' : join(file, 'index.html')
  if (!existsSync(file) && existsSync(`${file}.html`)) file += '.html'
  // a page without a file of its own opens by the front door, as on the real server; a lost file does not
  if (!existsSync(file) && !extname(url.pathname)) file = join(dist, 'index.html')
  const ok = file.startsWith(dist) && existsSync(file)
  res.writeHead(ok ? 200 : 404, { 'Content-Type': TYPE[extname(ok ? file : '.html')] ?? 'application/octet-stream' })
  res.end(ok ? readFileSync(file) : 'Not found')
})
server.on('upgrade', async (req, socket) => {
  const headers = new Headers(req.headers as Record<string, string>)
  if (!headers.has('CF-Connecting-IP')) headers.set('CF-Connecting-IP', '203.0.113.7')
  const r = await app.fetch(new Request(new URL(req.url!, `http://${req.headers.host}`), { headers }), env)
  const end = (r as Response & { webSocket?: End }).webSocket
  if (end) return carryOver(socket, req.headers['sec-websocket-key'] ?? '', end)
  const body = await r.text()
  socket.end(`HTTP/1.1 ${r.status} No\r\nContent-Type: application/json\r\nContent-Length: ${Buffer.byteLength(body)}\r\nConnection: close\r\n\r\n${body}`)
})
server.listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
