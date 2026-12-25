// The second review of 24/12/2026: everything here was tried as somebody who wants to do harm, or on the worst day.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ROUTES } from '../src/app.ts'
import * as entry from '../src/index.ts'
import { newCode } from '../src/names.ts'
import { MOST } from '../src/votes.ts'
import { KEYS, SITE, world } from './help.ts'

const admin = { Authorization: `Bearer ${KEYS.ADMIN_KEY}` }
const quietly = async <T>(run: () => Promise<T>): Promise<T> => {
  const was = console.error
  console.error = () => {}
  try { return await run() } finally { console.error = was }
}
const folder = (notes: Record<string, unknown> = {}) => ({ mine: { seen: {}, fav: [], notes }, extra: {} })

test('the file Cloudflare opens exports only the server', () => {
  assert.deepEqual(Object.keys(entry), ['default'])
  assert.deepEqual(Object.keys(entry.default).sort(), ['fetch', 'scheduled'])
})

test('every door that changes something refuses another site, and every personal one refuses a stranger', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  await v.ask('PUT', '/api/progress', { rev: null, folder: folder({ ok: 1 }) })
  const all = () => JSON.stringify(['accounts', 'sessions', 'progress', 'votes', 'donations', 'reports', 'presence'].map((t) => w.db.all(`SELECT * FROM ${t}`)))
  const before = all()
  // a door made tomorrow enters this test by itself
  for (const [path, ways] of Object.entries(ROUTES)) for (const m of Object.keys(ways)) {
    if (m !== 'GET') for (const h of [{ Origin: 'https://evil.test' }, { Origin: null, 'Sec-Fetch-Site': 'cross-site' }] as Record<string, string | null>[]) {
      const r = await v.ask(m, path, { confirm: true, poll: 'prefer.dinner', choice: 'a', show: 'codename', v: 1, kind: 'bug', what: 'x' }, { ...admin, ...h })
      assert.deepEqual([r.status, r.body.error], [403, 'other_site'], `${m} ${path}`)
    }
    if (/^\/api\/(me\/|progress)/.test(path) || (path === '/api/me' && m !== 'GET')) assert.equal((await w.visitor().ask(m, path, m === 'GET' ? undefined : {})).status, 401, `${m} ${path}`)
    if (/^\/api\/admin\//.test(path)) assert.equal((await v.ask(m, path, m === 'GET' ? undefined : { codename: 'x' })).status, 403, `${m} ${path}`)
  }
  assert.equal(all(), before)
})

test('no answer can be read by another site, or be kept by anybody on the way', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  for (const [path, ways] of Object.entries(ROUTES)) {
    if (!ways.GET || path.includes('/auth/')) continue
    const r = await v.raw('GET', path === '/api/votes' ? `${path}?poll=prefer.a` : path, { headers: { Origin: 'https://evil.test' } })
    assert.equal(r.headers.get('Access-Control-Allow-Origin'), null, path)
    assert.equal(r.headers.get('X-Content-Type-Options'), 'nosniff', path)
    assert.match(r.headers.get('Content-Security-Policy')!, /default-src 'none'.*frame-ancestors 'none'/, path)
    // the wall is the same for everybody
    if (path !== '/api/support') assert.equal(r.headers.get('Cache-Control'), 'no-store', path)
    assert.equal(r.headers.get('Set-Cookie'), null, path)
  }
  assert.ok(!('OPTIONS' in ROUTES['/api/me']))
  assert.equal((await v.raw('OPTIONS', '/api/me')).status, 405)
})

test('the wall never tells what is behind a plate', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('sub-secreto')
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  await v.ask('POST', '/api/me/wall', { show: 'name', name: 'Nome Escolhido', value: false })
  w.db.db.exec("INSERT INTO donations SELECT 'm:numero-da-doacao', 'message', 1, '2027-01-19', 1234, 'BRL', 'lamp', id, 0 FROM accounts")
  const wall = await (await w.visitor().raw('GET', '/api/support')).text()
  for (const x of ['sub-secreto', codename, 'Nome Escolhido', 'numero-da-doacao', '12.34', '1234']) assert.ok(!wall.includes(x), x)
})

test('the day the free quota is over, who comes back from Google sees the site and not a line of code', async () => {
  const w = world()
  const v = w.visitor()
  const prepare = w.db.prepare.bind(w.db)
  w.db.prepare = (sql) => {
    if (/accounts|sessions/.test(sql)) throw new Error('D1_ERROR: quota')
    return prepare(sql)
  }
  const r = await quietly(() => v.signIn('1'))
  assert.deepEqual([r.status, r.headers.get('Location')], [302, `${SITE}/?login=failed#/mine`])
  assert.ok(!v.jar.has('__Host-scpv'))
})

test('signing in again leaves no session behind, and a lost telephone can be shut out', async () => {
  const w = world()
  const [a, phone, other] = [w.visitor(), w.visitor('203.0.113.8'), w.visitor('203.0.113.9')]
  await a.signIn('1')
  await a.signIn('1')
  assert.equal(w.db.all('SELECT * FROM sessions').length, 1)
  await phone.signIn('1')
  await other.signIn('2')
  assert.equal((await a.ask('POST', '/api/auth/logout-all', undefined, { Origin: 'https://evil.test' })).status, 403)
  assert.equal((await a.ask('POST', '/api/auth/logout-all')).status, 200)
  assert.equal((await phone.ask('GET', '/api/me')).body.account, null)
  assert.equal(a.jar.size, 0)
  assert.ok((await other.ask('GET', '/api/me')).body.account)
})

test('a cookie made by hand opens nothing', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  for (const x of ['', 'null', "' OR 1=1 --", 'x'.repeat(5000), '__proto__', '%00']) {
    const e = w.visitor()
    e.jar.set('__Host-scpv', x)
    assert.equal((await e.ask('GET', '/api/me')).body.account, null)
    assert.equal((await e.ask('GET', '/api/me/data')).status, 401)
  }
})

test('one account cannot fill the table of votes', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  let ok = 0
  for (let i = 0; i < MOST + 20; i++) {
    if (i % 100 === 0) w.time += 61 * 60_000
    if ((await v.ask('POST', '/api/votes', { poll: `prefer.k${i}`, choice: 'a' })).status === 200) ok++
  }
  assert.equal(ok, MOST)
  w.time += 61 * 60_000
  assert.equal((await v.ask('POST', '/api/votes', { poll: 'prefer.k0', choice: 'b' })).status, 200, 'an old answer can still change')
  // room for every question of the site
  const site = ['../../site/src/data/prefer.ts', '../../src/data/prefer.ts'].flatMap((p) => { try { return [readFileSync(new URL(p, import.meta.url), 'utf8')] } catch { return [] } })[0]
  const keys = [...site.matchAll(/^ {2}q\('([^']+)'/gm)].map((m) => m[1])
  assert.ok(keys.length > 20 && keys.length < MOST / 2, `${keys.length}`)
  for (const k of keys) assert.match(k, /^[a-z0-9-]{1,40}$/)
})

test('a hundred lost donations come back in a handful of trips to the database', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const code = (await v.ask('POST', '/api/me/code')).body.code
  const list = Array.from({ length: 100 }, (_, i) => ({ id: `61021c7bdabe5e00122${String(i).padStart(5, '0')}`, message: i === 7 ? `${newCode()} ${code}` : `${newCode()} ${newCode()} ${newCode()}`, amount: 500, currency: 'BRL', createdAt: '2027-01-19T10:00:00Z' }))
  w.answers['POST https://oauth.livepix.gg/oauth2/token'] = () => Response.json({ access_token: 'tok', expires_in: 3600 })
  w.answers['GET https://api.livepix.gg/v2/messages?'] = () => Response.json({ data: list })
  w.db.trips = 0
  assert.deepEqual((await v.ask('POST', '/api/admin/livepix', { action: 'fetch' }, admin)).body, { ok: true, added: 100, odd: 0 })
  assert.ok(w.db.trips < 15, `${w.db.trips}`)
  assert.deepEqual((await v.ask('GET', '/api/me')).body.account.medals.length, 1)
  assert.deepEqual((await v.ask('POST', '/api/admin/livepix', { action: 'fetch' }, admin)).body, { ok: true, added: 0, odd: 0 })
})

test('no ordinary request talks to the database more than a few times', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const tries: [string, string, unknown?][] = [['GET', '/api/me'], ['GET', '/api/me/data'], ['PUT', '/api/progress', { rev: null, folder: folder({ a: 1 }) }], ['GET', '/api/progress'], ['DELETE', '/api/progress'], ['POST', '/api/votes', { poll: 'prefer.a', choice: 'a' }], ['GET', '/api/support'], ['POST', '/api/presence'], ['POST', '/api/me/code'], ['DELETE', '/api/me', { confirm: true }]]
  for (const [m, p, b] of tries) {
    w.db.trips = 0
    assert.equal((await v.ask(m, p, b)).status, 200, p)
    assert.ok(w.db.trips <= 6, `${m} ${p}: ${w.db.trips}`)
  }
})

test('an account erased by letter: the desk shows the proof first, and then everything goes', async () => {
  const w = world()
  const [v, u] = [w.visitor(), w.visitor('203.0.113.9')]
  await v.signIn('1')
  await u.signIn('2')
  for (const x of [v, u]) {
    await x.ask('PUT', '/api/progress', { rev: null, folder: folder({ a: 1 }) })
    await x.ask('POST', '/api/votes', { poll: 'prefer.a', choice: 'a' })
  }
  const code = (await v.ask('POST', '/api/me/code')).body.code
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  const ask = (b: unknown, h: Record<string, string> = admin) => v.ask('POST', '/api/admin/accounts', b, h)
  assert.equal((await ask({ codename }, {})).status, 403)
  const found = (await ask({ codename: ` ${codename.toLowerCase()} ` })).body
  assert.deepEqual(found, { codename, created: w.time, code, gifts: 0 })
  assert.equal(w.db.all('SELECT * FROM accounts').length, 2, 'looking erases nothing')
  assert.equal((await ask({ codename: "x' OR '1'='1", erase: true })).status, 404)
  assert.equal((await ask({ erase: true })).status, 404)
  assert.equal((await ask({ codename, erase: true })).status, 200)
  for (const t of ['accounts', 'sessions', 'progress', 'votes']) assert.equal(w.db.all(`SELECT * FROM ${t}`).length, 1, t)
  assert.deepEqual(w.db.all('SELECT n FROM vote_totals'), [{ n: 1 }])
  assert.equal((await v.ask('GET', '/api/me')).body.account, null)
  assert.ok((await u.ask('GET', '/api/me')).body.account)
})

test('erasing takes away every row that has the number of the account, in whatever table there is', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  await v.ask('PUT', '/api/progress', { rev: null, folder: folder({ a: 1 }) })
  await v.ask('DELETE', '/api/progress')
  await v.ask('POST', '/api/votes', { poll: 'prefer.a', choice: 'a' })
  await v.ask('POST', '/api/me/code')
  await v.ask('POST', '/api/me/wall', { show: 'codename' })
  await v.ask('GET', '/api/me/data')
  const id = w.db.all('SELECT id FROM accounts')[0].id as string
  w.db.db.exec(`INSERT INTO donations VALUES ('m:aaaaaaaa', 'message', 1, '2027-01-19', 500, 'BRL', 'lamp', '${id}', 0)`)
  const where = () => w.db.all("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map((t) => t.name as string).filter((t) => JSON.stringify(w.db.all(`SELECT * FROM ${t}`)).includes(id))
  assert.deepEqual(where().sort(), ['accounts', 'donations', 'limits', 'progress', 'sessions', 'votes'])
  await v.ask('DELETE', '/api/me', { confirm: true })
  assert.deepEqual(where(), [])
})

test('the hourly cleaning keeps what is alive and throws the rest away', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  await v.ask('POST', '/api/contact', { v: 1, kind: 'bug', what: 'velho' })
  await v.ask('POST', '/api/presence')
  w.time += 364 * 86_400_000
  await v.ask('POST', '/api/contact', { v: 1, kind: 'bug', what: 'novo' })
  await w.app.scheduled(null, w.env)
  assert.deepEqual([w.db.all('SELECT * FROM sessions').length, w.db.all('SELECT * FROM presence').length, w.db.all('SELECT * FROM reports').length, w.db.all('SELECT * FROM limits').length], [0, 0, 2, 2])
  w.time += 2 * 86_400_000
  await w.app.scheduled(null, w.env)
  assert.deepEqual(w.db.all('SELECT what FROM reports'), [{ what: 'novo' }])
  assert.equal(w.db.all('SELECT * FROM accounts').length, 1)
})
