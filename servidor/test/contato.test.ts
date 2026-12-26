import assert from 'node:assert/strict'
import { test } from 'node:test'
import { placeOf } from '../src/limits.ts'
import { SITE, world } from './help.ts'

/** The very object contact.ts builds. */
const sheet = (o: Record<string, unknown> = {}) => ({ v: 1, kind: 'bug', where: 'Portaria', path: '#/contact', what: 'O botão some.', want: '', device: 'Chrome 140, Windows, janela 1440×900', lang: 'pt-BR', ...o })
const admin = { Authorization: 'Bearer test-admin-key-test-admin-key' }

test('a sheet goes in and the owner reads it', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('POST', '/api/contact', sheet())).status, 201)
  // the site sends nulls when the boxes are unticked
  assert.equal((await v.ask('POST', '/api/contact', sheet({ path: null, device: null, lang: null, where: '' }))).status, 201)
  const r = await v.ask('GET', '/api/admin/reports', undefined, admin)
  assert.equal(r.body.reports.length, 2)
  assert.equal(r.body.reports[1].what, 'O botão some.')
  assert.equal(r.body.reports[1].path, '#/contact')
  await v.ask('POST', '/api/admin/reports', { id: r.body.reports[0].id }, admin)
  assert.equal((await v.ask('GET', '/api/admin/reports', undefined, admin)).body.reports.length, 1)
  assert.equal((await v.ask('GET', '/api/admin/reports?all=1', undefined, admin)).body.reports.length, 2)
  await v.ask('POST', '/api/admin/reports', { id: r.body.reports[0].id, erase: true }, admin)
  assert.equal(w.db.all('SELECT * FROM reports').length, 1)
})

test('SQL, markup and tricks of direction are only text', async () => {
  const w = world()
  const evil = `'); DROP TABLE reports; -- <img src=x onerror=alert(1)>`
  assert.equal((await w.visitor().ask('POST', '/api/contact', sheet({ what: evil, where: 'a\u202eb\u0000c' }))).status, 201)
  const [row] = w.db.all('SELECT * FROM reports')
  assert.equal(row.what, evil)
  assert.equal(row.place, 'abc')
})

test('what is not a sheet is refused', async () => {
  const w = world()
  const v = w.visitor()
  for (const bad of [sheet({ kind: 'spam' }), sheet({ what: '   ' }), sheet({ what: 'x'.repeat(1501) }), sheet({ want: 5 }), sheet({ v: 2 }), sheet({ path: { a: 1 } }), [], 'x']) assert.equal((await v.ask('POST', '/api/contact', bad)).status, 400)
  assert.equal((await v.raw('POST', '/api/contact', { text: '{"v":1' })).status, 400)
  assert.equal((await v.raw('POST', '/api/contact', { text: 'a=1', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })).status, 415)
  assert.equal((await v.ask('POST', '/api/contact', sheet(), { Origin: 'https://evil.test' })).status, 403)
  assert.equal((await v.ask('GET', '/api/contact')).status, 405)
  assert.equal(w.db.all('SELECT * FROM reports').length, 0)
})

test('a huge body is dropped while it arrives, whatever it claims to be', async () => {
  const w = world()
  let sent = 0
  const stream = new ReadableStream({ pull(k) { sent++; if (sent > 10_000) k.close(); else k.enqueue(new Uint8Array(4096).fill(120)) } })
  assert.equal((await w.visitor().raw('POST', '/api/contact', { stream })).status, 413)
  assert.ok(sent < 20, `stopped after ${sent} pieces`)
})

test('six an hour from one place, and the address is never written', async () => {
  const w = world()
  const v = w.visitor('2001:db8:1:2:aaaa::1')
  for (let i = 0; i < 6; i++) assert.equal((await v.ask('POST', '/api/contact', sheet())).status, 201)
  assert.equal((await v.ask('POST', '/api/contact', sheet())).status, 429)
  assert.equal((await w.visitor('2001:db8:1:2:bbbb::9').ask('POST', '/api/contact', sheet())).status, 429, 'same home, another IPv6')
  assert.equal((await w.visitor('2001:db8:1:3::9').ask('POST', '/api/contact', sheet())).status, 201)
  const all = JSON.stringify([w.db.all('SELECT * FROM limits'), w.db.all('SELECT * FROM reports')])
  assert.ok(!all.includes('2001') && !all.includes('db8'))
  w.time += 61 * 60_000
  assert.equal((await v.ask('POST', '/api/contact', sheet())).status, 201)
})

test('many places at once still cannot fill the tray', async () => {
  const w = world()
  let ok = 0
  for (let i = 0; i < 420; i++) if ((await w.visitor(`198.51.${i >> 8}.${i & 255}`).ask('POST', '/api/contact', sheet())).status === 201) ok++
  assert.equal(ok, 400)
})

test('places', () => {
  assert.equal(placeOf('203.0.113.9'), '203.0.113.9')
  assert.equal(placeOf('::ffff:203.0.113.9'), '203.0.113.9')
  assert.equal(placeOf('2001:0DB8::1'), '2001:db8:0:0')
  assert.equal(placeOf('2001:db8:1:2:3:4:5:6'), '2001:db8:1:2')
  assert.equal(placeOf('::1'), '0:0:0:0')
})

test('Turnstile only when it is set', async () => {
  const w = world({ TURNSTILE_SECRET_KEY: 'real-secret', TURNSTILE_SITE_KEY: 'site-key' })
  const v = w.visitor()
  assert.equal((await v.ask('GET', '/api/status')).body.turnstile, 'site-key')
  assert.equal((await v.ask('POST', '/api/contact', sheet())).status, 403)
  let says: unknown = { success: true, hostname: 'scpverse.test' }
  w.answers['POST https://challenges.cloudflare.com/turnstile/v0/siteverify'] = () => Response.json(says)
  assert.equal((await v.ask('POST', '/api/contact', sheet({ turnstile: 't' }))).status, 201)
  assert.deepEqual(JSON.parse(w.calls[0].body), { secret: 'real-secret', response: 't' })
  says = { success: true, hostname: 'evil.test' }
  assert.equal((await v.ask('POST', '/api/contact', sheet({ turnstile: 't' }))).status, 403)
  says = { success: false, 'error-codes': ['timeout-or-duplicate'] }
  assert.equal((await v.ask('POST', '/api/contact', sheet({ turnstile: 't' }))).status, 403)
  w.answers['POST https://challenges.cloudflare.com/turnstile/v0/siteverify'] = () => { throw new Error('down') }
  assert.equal((await v.ask('POST', '/api/contact', sheet({ turnstile: 't' }))).status, 503)
})

test('the desk needs the key, and guessing is counted', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('GET', '/api/admin/reports')).status, 403)
  for (let i = 0; i < 19; i++) assert.equal((await v.ask('GET', '/api/admin/reports', undefined, { Authorization: `Bearer ${i}` })).status, 403)
  assert.equal((await v.ask('GET', '/api/admin/reports', undefined, admin)).status, 429)
  assert.equal((await w.visitor('203.0.113.8').ask('GET', '/api/admin/reports', undefined, admin)).status, 200)
  assert.equal((await w.visitor('203.0.113.8').ask('POST', '/api/admin/reports', { id: 1 }, { ...admin, Origin: 'https://evil.test' })).status, 403)
  assert.equal((await world({ ADMIN_KEY: 'curta' }).visitor().ask('GET', '/api/admin/reports', undefined, { Authorization: 'Bearer curta' })).status, 503)
})

test('the desk page is closed to scripts that are not its own, and its script is whole', async () => {
  const r = await world().visitor().raw('GET', '/api/admin')
  const html = await r.text()
  const nonce = /script-src 'nonce-([^']+)'/.exec(r.headers.get('Content-Security-Policy')!)![1]
  assert.ok(html.includes(`<script nonce="${nonce}">`))
  assert.ok(!/innerHTML|insertAdjacent|onclick="/.test(html))
  new Function(/<script[^>]*>([\s\S]*)<\/script>/.exec(html)![1])
})

test('odd addresses', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('GET', '/api/nothing')).status, 404)
  assert.equal((await v.ask('GET', '/api/constructor')).status, 404)
  assert.equal((await v.raw('GET', '/lost', { headers: { Accept: 'text/html' } })).headers.get('Location'), '/')
  assert.equal((await v.raw('GET', '/lost.png')).status, 404)
  const s = await v.raw('GET', '/api/status')
  assert.equal(s.headers.get('Access-Control-Allow-Origin'), null)
  assert.equal(s.headers.get('X-Content-Type-Options'), 'nosniff')
  const bare = world({ SITE_SECRET: undefined, GOOGLE_CLIENT_ID: undefined, STRIPE_WEBHOOK_SECRET: undefined })
  assert.deepEqual((await bare.visitor().ask('GET', '/api/status')).body, { contact: false, turnstile: null, login: false, support: null, beta: true, pair: false })
  assert.equal((await bare.visitor().ask('POST', '/api/contact', sheet())).status, 503)
  assert.equal(SITE.startsWith('https'), true)
})

test('when the database refuses, the answer says nothing about it', async () => {
  const w = world()
  w.db.down = true
  const was = console.error
  const said: string[] = []
  console.error = (...a) => said.push(a.join(' '))
  const r = await w.visitor().ask('POST', '/api/contact', sheet({ what: 'segredo' }))
  console.error = was
  assert.equal(r.status, 500)
  assert.deepEqual(r.body, { error: 'broken' })
  assert.ok(!said.join().includes('segredo'))
})

test('the key that scrambles the addresses is thrown away with its day', async () => {
  const w = world()
  const v = w.visitor()
  const seen = () => w.db.all("SELECT key FROM limits WHERE key LIKE 'contact:%'").map((r) => r.key as string)
  await v.ask('POST', '/api/contact', sheet())
  const [day] = w.db.all('SELECT * FROM day_keys')
  assert.ok((day.key as string).length >= 40)
  w.restart()
  await v.ask('POST', '/api/contact', sheet())
  assert.equal(seen().length, 1, 'another copy of the server, the same number that day')
  w.time += 86_400_000
  await v.ask('POST', '/api/contact', sheet())
  assert.equal(seen().length, 2, 'another number the day after')
  const left = w.db.all('SELECT * FROM day_keys')
  assert.equal(left.length, 1)
  assert.notEqual(left[0].key, day.key)
  w.time += 3 * 86_400_000
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT * FROM day_keys').length, 0, 'nobody came: the hourly cleaning does it')
})
