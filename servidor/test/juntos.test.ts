// What visitors do together without ever reading one another: votes on endings, the vigil, slips, sectors.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { KEYS, world } from './help.ts'
import { browse } from './site.ts'

const [SEC, MIN, DAY] = [1000, 60_000, 86_400_000]
type World = ReturnType<typeof world>
const ip = (i: number) => `198.51.${i >> 8}.${i & 255}`
const at = (iso: string) => { const w = world(); w.time = Date.parse(iso); return w }

// ---------------------------------------------------------------- votes
test('endings and other questions take eight answers, by the same rules', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('POST', '/api/votes', { poll: 'end.scp-079', choice: 'a' })).status, 401)
  await v.signIn('1')
  for (const poll of ['end.scp-079', 'ask.first-visit']) {
    for (const c of 'abcdefgh') assert.deepEqual((await v.ask('POST', '/api/votes', { poll, choice: c })).body, { total: null, counts: null, mine: c })
    for (const c of ['i', 'A', '']) assert.equal((await v.ask('POST', '/api/votes', { poll, choice: c })).status, 400)
  }
  assert.equal((await v.ask('POST', '/api/votes', { poll: 'prefer.dinner', choice: 'c' })).status, 400, 'the older kind still takes two')
  assert.equal((await v.ask('GET', '/api/votes?poll=week.4')).status, 400)
  w.db.db.exec("UPDATE vote_totals SET n = 20 WHERE poll = 'end.scp-079' AND choice = 'h'")
  assert.deepEqual((await v.ask('GET', '/api/votes?poll=end.scp-079')).body, { total: 20, counts: { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, h: 20 }, mine: 'h' })
})

// ---------------------------------------------------------------- the vigil
test('the vigil adds up, and one place tells once a minute', async () => {
  const w = world()
  const v = w.visitor()
  assert.deepEqual((await v.ask('GET', '/api/vigil')).body, { seconds: 0, watching: null, gap: null, since: null })
  for (const bad of [0, 61, -5, '30', null, 1e9]) assert.equal((await v.ask('POST', '/api/vigil', { seconds: bad })).status, 400)
  const start = w.time
  assert.deepEqual((await v.ask('POST', '/api/vigil', { seconds: 30 })).body, { seconds: 30, watching: null, gap: null, since: new Date(start - 30 * SEC).toISOString() })
  w.time += 49 * SEC
  assert.equal((await v.ask('POST', '/api/vigil', { seconds: 49 })).status, 429)
  w.time += 2 * SEC
  assert.equal((await v.ask('POST', '/api/vigil', { seconds: 51 })).body.seconds, 81)
  assert.equal((await w.visitor('203.0.113.8').ask('POST', '/api/vigil', { seconds: 60 })).body.seconds, 141)
  assert.equal((await w.visitor('203.0.113.9').ask('GET', '/api/vigil')).body.seconds, 141)
  assert.equal((await v.ask('POST', '/api/vigil', { seconds: 5 }, { Origin: 'https://evil.test' })).status, 403)
  assert.equal(w.db.all('SELECT * FROM vigil').length, 1)
  assert.ok(!JSON.stringify([w.db.all('SELECT * FROM vigil'), w.db.all('SELECT * FROM limits')]).includes('203.0'))
})

test('a gap is told once somebody is back, and only a real one', async () => {
  const w = world()
  const v = w.visitor()
  const say = async (seconds: number) => (await v.ask('POST', '/api/vigil', { seconds })).body
  const iso = (ms: number) => new Date(ms).toISOString()
  const first = (await say(60)).since
  // two minutes and a bit without anybody is no gap
  w.time += 3 * MIN
  assert.deepEqual([(await say(30)).gap, (await say(1)).error], [null, 'too_many'])
  const left = w.time
  w.time += 10 * MIN
  const during = (await v.ask('GET', '/api/vigil')).body
  assert.deepEqual([during.since, during.gap], [null, null], 'nobody is there, and it is not over')
  const back = await say(20)
  assert.deepEqual(back.gap, { from: iso(left), to: iso(w.time - 20 * SEC) })
  assert.equal(back.since, iso(w.time - 20 * SEC))
  assert.notEqual(back.since, first)
  w.time += MIN
  assert.deepEqual((await say(60)).gap, back.gap, 'the last one stays told')
})

test('how many are watching: from five on, it goes down, and the hourly cleaning does not touch it', async () => {
  const w = world()
  for (let i = 0; i < 4; i++) assert.equal((await w.visitor(ip(i)).ask('POST', '/api/vigil', { seconds: 10 })).body.watching, null)
  w.time += 31 * SEC
  assert.equal((await w.visitor(ip(4)).ask('POST', '/api/vigil', { seconds: 10 })).body.watching, 5)
  w.time += 80 * SEC
  await w.app.scheduled(null, w.env)
  assert.equal((await w.visitor().ask('GET', '/api/vigil')).body.watching, 5)
  w.time += 5 * MIN
  assert.equal((await w.visitor().ask('GET', '/api/vigil')).body.watching, null)
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all("SELECT * FROM limits WHERE key LIKE 'vigil:%'").length, 0)
})

// ---------------------------------------------------------------- slips
test('slips: only numbers go in, and only numbers come out', async () => {
  const w = world()
  const v = w.visitor()
  assert.deepEqual((await v.ask('GET', '/api/slips?room=scp-173')).body, { slips: [] })
  for (const room of ['', 'SCP-173', 'scp_173', 'Cafeteria', "a' OR 1=1", 'x'.repeat(26), '9lives', 'a']) assert.equal((await v.ask('GET', `/api/slips?room=${encodeURIComponent(room)}`)).status, 400, room)
  for (const b of [{ room: 'scp-173', phrase: 60 }, { room: 'scp-173', phrase: -1 }, { room: 'scp-173', phrase: 1.5 }, { room: 'scp-173', phrase: 'oi' }, { room: 5, phrase: 1 }, { room: 'scp-173' }]) assert.equal((await v.ask('POST', '/api/slips', b)).status, 400)
  for (const [i, phrase] of [0, 59, 7, 7].entries()) {
    w.time += SEC
    const r = await v.ask('POST', '/api/slips', { room: 'scp-173', phrase, text: '<b>oi</b>' })
    assert.deepEqual(r.body, { slips: [[0], [59, 0], [7, 59, 0], [7, 7, 59]][i] })
  }
  assert.deepEqual((await v.ask('GET', '/api/slips?room=cafeteria')).body, { slips: [] })
  assert.equal((await v.ask('POST', '/api/slips', { room: 'cafeteria', phrase: 1 })).status, 200)
  assert.equal((await v.ask('POST', '/api/slips', { room: 'cafeteria', phrase: 2 })).status, 429, 'five a day from one place')
  assert.equal((await v.ask('POST', '/api/slips', { room: 'cafeteria', phrase: 2 }, { Origin: 'https://evil.test' })).status, 403)
  assert.deepEqual(Object.keys(w.db.all('SELECT * FROM slips')[0]).sort(), ['at', 'phrase', 'room'], 'nothing about who left it')
})

test('twenty slips in a room, for thirty days, and a thousand a day in all', async () => {
  const w = world()
  for (let i = 0; i < 25; i++) {
    w.time += SEC
    await w.visitor(ip(i)).ask('POST', '/api/slips', { room: 'scp-087', phrase: i })
  }
  assert.deepEqual(w.db.all('SELECT MIN(phrase) AS a, COUNT(*) AS n FROM slips'), [{ a: 5, n: 20 }])
  w.time += 30 * DAY - 3 * SEC
  assert.deepEqual((await w.visitor().ask('GET', '/api/slips?room=scp-087')).body.slips, [24, 23, 22])
  w.time += MIN
  assert.deepEqual((await w.visitor().ask('GET', '/api/slips?room=scp-087')).body.slips, [], 'old ones do not show even before the cleaning')
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT * FROM slips').length, 0)
  w.db.db.prepare('INSERT INTO limits VALUES (?, 999, ?)').run(`slip-all:${new Date(w.time).toISOString().slice(0, 10)}`, w.time + DAY)
  assert.equal((await w.visitor(ip(1)).ask('POST', '/api/slips', { room: 'scp-1', phrase: 1 })).status, 200)
  assert.equal((await w.visitor(ip(2)).ask('POST', '/api/slips', { room: 'scp-2', phrase: 1 })).status, 429)
})

// ---------------------------------------------------------------- sectors
test('sectors: a number from five on, twelve a day from one place, and each month starts again', async () => {
  const w = at('2027-01-31T12:00:00Z')
  const v = w.visitor()
  const empty = { research: null, containment: null, taskforce: null, antimemetics: null }
  assert.deepEqual((await v.ask('GET', '/api/sectors')).body, { month: '2027-01', totals: empty })
  for (const b of [{ sector: 'x', kind: 'case' }, { sector: 'research', kind: 'x' }, { sector: 'research' }, {}]) assert.equal((await v.ask('POST', '/api/sectors', b)).status, 400)
  for (const kind of ['case', 'shift', 'test', 'vigil']) assert.deepEqual((await v.ask('POST', '/api/sectors', { sector: 'research', kind })).body.totals, empty)
  assert.deepEqual((await v.ask('POST', '/api/sectors', { sector: 'research', kind: 'case' })).body.totals, { ...empty, research: 5 })
  for (let i = 0; i < 7; i++) assert.equal((await v.ask('POST', '/api/sectors', { sector: 'taskforce', kind: 'shift' })).status, 200)
  assert.equal((await v.ask('POST', '/api/sectors', { sector: 'taskforce', kind: 'shift' })).status, 429)
  assert.equal((await v.ask('POST', '/api/sectors', { sector: 'taskforce', kind: 'shift' }, { Origin: 'https://evil.test' })).status, 403)
  // midnight in Brasília, not in London
  w.time = Date.parse('2027-02-01T02:59:00Z')
  assert.equal((await v.ask('GET', '/api/sectors')).body.totals.taskforce, 7)
  w.time = Date.parse('2027-02-01T03:00:01Z')
  assert.deepEqual((await v.ask('GET', '/api/sectors')).body, { month: '2027-02', totals: empty })
})

// ---------------------------------------------------------------- the desk, the cost and the site
test('the desk counts, and tells nobody apart', async () => {
  const w = world()
  const [v, u] = [w.visitor(), w.visitor('203.0.113.8')]
  await v.signIn('1')
  w.time += 8 * DAY
  await u.signIn('2')
  await v.signIn('1')
  await v.ask('POST', '/api/votes', { poll: 'end.scp-079', choice: 'a' })
  await v.ask('POST', '/api/votes', { poll: 'prefer.dinner', choice: 'a' })
  await v.ask('POST', '/api/slips', { room: 'scp-173', phrase: 1 })
  await v.ask('POST', '/api/contact', { v: 1, kind: 'bug', what: 'x' })
  const r = await v.ask('GET', '/api/admin/numbers', undefined, { Authorization: `Bearer ${KEYS.ADMIN_KEY}` })
  assert.deepEqual(r.body, { accounts: 2, newAccounts: 1, votes: 2, reports: 1, slips: 1 })
  assert.equal((await v.ask('GET', '/api/admin/numbers')).status, 403)
})

test('the new doors are cheap: few trips, and what is public is remembered', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { names } = (await v.ask('GET', '/api/me')).body.account
  const tries: [string, string, unknown?][] = [['POST', '/api/me/codename', { codename: names[1] }], ['POST', '/api/me/sector', { sector: 'research' }], ['GET', '/api/me/sessions'], ['POST', '/api/vigil', { seconds: 30 }], ['POST', '/api/slips', { room: 'scp-173', phrase: 1 }], ['POST', '/api/sectors', { sector: 'research', kind: 'case' }], ['GET', '/api/me/data']]
  for (const [m, p, b] of tries) {
    w.db.trips = 0
    assert.equal((await v.ask(m, p, b)).status, 200, p)
    assert.ok(w.db.trips <= 6, `${m} ${p}: ${w.db.trips}`)
  }
  const guest = w.visitor('203.0.113.8')
  for (const p of ['/api/vigil', '/api/sectors']) {
    await guest.ask('GET', p)
    w.db.trips = 0
    await guest.ask('GET', p)
    assert.equal(w.db.trips, 0, p)
  }
})

test('every road of online-more.ts exists on the server', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const b = await browse(v)
  const o = b.more
  assert.equal((await b.use(() => o.vigil()))!.seconds, 0)
  assert.equal(((await b.use(() => o.keepVigil(300))) as any).data.seconds, 60)
  assert.deepEqual(await b.use(() => o.leaveSlip('scp-173', 4)), { ok: true, data: { slips: [4] } })
  assert.deepEqual(await b.use(() => o.slips('scp-173')), [4])
  assert.equal((await b.use(() => o.addToSector('research', 'case'))).ok, true)
  assert.equal((await b.use(() => o.sectors()))!.month, '2027-01')
  assert.deepEqual(await b.use(() => o.openPair()), { ok: false, error: 'closed', seconds: undefined })
  const off = await browse(null)
  assert.equal(await off.use(() => off.more.vigil()), null)
})
