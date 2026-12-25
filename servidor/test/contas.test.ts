import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { SITE, world } from './help.ts'

const DAY = 86_400_000

test('signing in: PKCE, state, nonce and a closed cookie', async () => {
  const w = world()
  const v = w.visitor()
  const go = await v.raw('GET', '/api/auth/google?age=ok&back=/scp/173')
  const to = new URL(go.headers.get('Location')!)
  assert.equal(to.origin + to.pathname, 'https://accounts.google.com/o/oauth2/v2/auth')
  assert.equal(to.searchParams.get('scope'), 'openid')
  assert.equal(to.searchParams.get('redirect_uri'), `${SITE}/api/auth/google/callback`)
  assert.equal(to.searchParams.get('code_challenge_method'), 'S256')
  w.answers['POST https://oauth2.googleapis.com/token'] = () => Response.json({ id_token: `h.${Buffer.from(JSON.stringify({ iss: 'accounts.google.com', aud: 'client-of-test', sub: '42', email: 'pessoa@example.com', name: 'Nome Real', exp: w.time / 1000 + 60, nonce: to.searchParams.get('nonce') })).toString('base64url')}.s` })
  const back = await v.raw('GET', `/api/auth/google/callback?code=abc&state=${to.searchParams.get('state')}`)
  assert.equal(back.headers.get('Location'), `${SITE}/#/scp/173`)
  const sent = new URLSearchParams(w.calls[0].body)
  assert.equal(createHash('sha256').update(sent.get('code_verifier')!).digest('base64url'), to.searchParams.get('code_challenge'))
  assert.equal(sent.get('client_secret'), 'google-secret-of-test')
  const set = back.headers.getSetCookie().find((c) => c.startsWith('__Host-scpv='))!
  for (const x of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/']) assert.ok(set.includes(x), x)
  assert.ok(!v.jar.has('__Host-scpv-login'))
  const me = await v.ask('GET', '/api/me')
  assert.match(me.body.account.codename, /^[A-Z][a-z]+-\d{4}$/)
  // no real name, no e-mail, no Google number, and the session itself is only kept scrambled
  assert.ok(!/Real|example\.com|"42"/.test(JSON.stringify(me.body)))
  const kept = JSON.stringify([w.db.all('SELECT * FROM accounts'), w.db.all('SELECT * FROM sessions')])
  assert.ok(!/Real|example\.com/.test(kept) && !kept.includes(v.jar.get('__Host-scpv')!))
})

test('the same person comes back to the same account', async () => {
  const w = world()
  const [a, b] = [w.visitor(), w.visitor('203.0.113.8')]
  await a.signIn('1')
  await b.signIn('1')
  assert.equal((await a.ask('GET', '/api/me')).body.account.codename, (await b.ask('GET', '/api/me')).body.account.codename)
  assert.equal(w.db.all('SELECT * FROM accounts').length, 1)
})

test('a trip that did not begin in this browser goes nowhere', async () => {
  const w = world()
  const [evil, victim] = [w.visitor(), w.visitor()]
  const to = new URL((await evil.raw('GET', '/api/auth/google?age=ok')).headers.get('Location')!)
  const link = `/api/auth/google/callback?code=abc&state=${to.searchParams.get('state')}`
  assert.match((await victim.raw('GET', link)).headers.get('Location')!, /login=expired/)
  await victim.raw('GET', '/api/auth/google?age=ok')
  assert.match((await victim.raw('GET', link)).headers.get('Location')!, /login=expired/)
  assert.equal(w.calls.length, 0)
  assert.equal(w.db.all('SELECT * FROM sessions').length, 0)
})

test('an identity that is not for us, is old or was replayed is refused', async () => {
  const w = world()
  for (const bad of [{ aud: 'other' }, { iss: 'https://evil.test' }, { exp: w.time / 1000 - 1 }, { nonce: 'other' }, { sub: '' }, { sub: 5 }]) {
    const v = w.visitor()
    assert.match((await v.signIn('1', bad)).headers.get('Location')!, /login=failed/, JSON.stringify(bad))
    assert.equal((await v.ask('GET', '/api/me')).body.account, null)
  }
  const v = w.visitor()
  const to = new URL((await v.raw('GET', '/api/auth/google?age=ok')).headers.get('Location')!)
  assert.match((await v.raw('GET', `/api/auth/google/callback?error=access_denied&state=${to.searchParams.get('state')}`)).headers.get('Location')!, /login=denied/)
  assert.equal(w.db.all('SELECT * FROM accounts').length, 0)
})

test('no answer about age, no trip; and the way back is only a page of ours', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('GET', '/api/auth/google')).status, 400)
  for (const back of ['https://evil.test', '//evil.test', '/a?b', 'javascript:1']) {
    const to = new URL((await v.raw('GET', `/api/auth/google?age=ok&back=${encodeURIComponent(back)}`)).headers.get('Location')!)
    const l = (await v.raw('GET', `/api/auth/google/callback?error=x&state=${to.searchParams.get('state')}`)).headers.get('Location')!
    assert.equal(new URL(l).origin, SITE)
    assert.ok(!l.includes('evil') || new URL(l).hash === '#//evil.test')
  }
})

test('a session ends: by time, by leaving, and never by guessing', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const token = v.jar.get('__Host-scpv')!
  w.time += 31 * DAY
  assert.equal((await v.ask('GET', '/api/me')).body.account, null)
  assert.equal((await v.ask('PUT', '/api/progress', {})).status, 401)
  await v.signIn('1')
  const two = v.jar.get('__Host-scpv')!
  assert.notEqual(two, token)
  assert.equal((await v.ask('POST', '/api/auth/logout')).status, 200)
  v.jar.set('__Host-scpv', two)
  assert.equal((await v.ask('GET', '/api/me')).body.account, null, 'the old cookie is dead on the server too')
  v.jar.set('__Host-scpv', w.db.all('SELECT hash FROM sessions')[0]?.hash as string ?? 'x')
  assert.equal((await v.ask('GET', '/api/me')).body.account, null, 'a leaked table is not a key')
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT * FROM sessions').length, 0)
})

test('ten devices at most', async () => {
  const w = world()
  for (let i = 0; i < 12; i++) {
    w.time += 1000
    await w.visitor(`203.0.113.${i}`).signIn('1')
  }
  assert.equal(w.db.all('SELECT * FROM sessions').length, 10)
})

test('another site cannot act with the session (CSRF)', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const tries: [string, string, unknown][] = [['DELETE', '/api/me', { confirm: true }], ['PUT', '/api/progress', {}], ['DELETE', '/api/progress', undefined], ['POST', '/api/votes', { poll: 'prefer.dinner', choice: 'a' }], ['POST', '/api/me/code', undefined], ['POST', '/api/me/wall', { show: 'codename' }], ['POST', '/api/auth/logout', undefined]]
  for (const [m, p, b] of tries) for (const h of [{ Origin: 'https://evil.test' }, { Origin: 'null' }, { Origin: null }, { Origin: null, 'Sec-Fetch-Site': 'cross-site' }, { Origin: 'http://scpverse.test' }] as Record<string, string | null>[]) assert.equal((await v.ask(m, p, b, h)).status, 403, `${m} ${p} ${JSON.stringify(h)}`)
  assert.ok((await v.ask('GET', '/api/me')).body.account)
})

test('taking everything away, and erasing everything', async () => {
  const w = world()
  const [v, u] = [w.visitor(), w.visitor('203.0.113.9')]
  await v.signIn('1')
  await u.signIn('2')
  for (const x of [v, u]) {
    await x.ask('PUT', '/api/progress', { rev: null, folder: { mine: { seen: { '173': { n: 2, at: 5 } }, fav: ['173'], notes: { 'rec.scp-087.best': 3 } }, extra: {} } })
    await x.ask('POST', '/api/votes', { poll: 'prefer.dinner', choice: 'a' })
  }
  await v.ask('POST', '/api/me/code')
  const id = w.db.all("SELECT id FROM accounts ORDER BY rowid")[0].id as string
  w.db.db.exec(`INSERT INTO donations VALUES ('m:aaaaaaaa', 'message', 1, '2027-01-19', 500, 'BRL', 'lamp', '${id}', 0)`)
  const d = await v.ask('GET', '/api/me/data')
  assert.match(d.headers.get('Content-Disposition')!, /attachment/)
  assert.equal(d.body.app, 'scpverse')
  assert.equal(d.body.mine.fav[0], '173')
  assert.equal(d.body.votes.length, 1)
  assert.deepEqual(d.body.donations, [{ day: '2027-01-19', value: 5, currency: 'BRL', medal: 'lamp' }])
  assert.equal((await v.ask('DELETE', '/api/me', {})).status, 400)
  assert.equal((await v.ask('DELETE', '/api/me', { confirm: true })).status, 200)
  assert.ok(!v.jar.has('__Host-scpv'))
  assert.equal((await v.ask('GET', '/api/me/data')).status, 401)
  for (const t of ['accounts', 'sessions', 'progress', 'votes']) assert.equal(w.db.all(`SELECT * FROM ${t}`).length, 1, t)
  assert.ok(!JSON.stringify(w.db.all('SELECT * FROM limits')).includes(id))
  assert.deepEqual(w.db.all('SELECT account FROM donations'), [{ account: null }])
  assert.deepEqual(w.db.all('SELECT n FROM vote_totals'), [{ n: 1 }])
  assert.ok((await u.ask('GET', '/api/me')).body.account)
})

test('two years without signing in and the account ends by itself', async () => {
  const w = world()
  const gone = w.visitor('203.0.113.1')
  const back = w.visitor('203.0.113.2')
  await gone.signIn('forgotten')
  await back.signIn('comes-back')
  await gone.ask('POST', '/api/votes', { poll: 'prefer.dinner', choice: 'a' })
  w.time += 400 * 86_400_000
  await back.signIn('comes-back')
  w.time += 329 * 86_400_000
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT id FROM accounts').length, 2, 'one day short of two years: everybody is still here')
  w.time += 2 * 86_400_000
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT id FROM accounts').length, 1)
  assert.ok((await back.ask('GET', '/api/me')).body.account === null, 'the session ended long ago')
  for (const t of ['votes', 'progress', 'sessions']) assert.equal(w.db.all(`SELECT * FROM ${t}`).length, 0, t)
  assert.equal(w.db.all('SELECT * FROM last_use').length, 1)
  assert.equal(w.db.all('SELECT n FROM vote_totals')[0].n, 0, 'the answer leaves the count')
})

test('the number Google gives is never written, and still opens the same account', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('112233445566778899001')
  const all = JSON.stringify(w.db.all("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map((t) => w.db.all(`SELECT * FROM ${t.name}`)))
  assert.ok(!all.includes('112233445566778899001'))
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  const other = w.visitor('203.0.113.9')
  await other.signIn('112233445566778899001')
  assert.equal((await other.ask('GET', '/api/me')).body.account.codename, codename)
})
