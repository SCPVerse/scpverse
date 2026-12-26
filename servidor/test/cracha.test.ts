// What the badge gained: the mark of the beginning, a name to choose, a sector, and the list of where it is open.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { COUNTED } from '../src/account.ts'
import { inBeta } from '../src/beta.ts'
import { migrations } from './d1.ts'
import { world } from './help.ts'
import { browse } from './site.ts'

const DAY = 86_400_000
const me = async (v: ReturnType<ReturnType<typeof world>['visitor']>) => (await v.ask('GET', '/api/me')).body.account

test('the mark of the beginning goes to who arrived before it ended', () => {
  assert.equal(inBeta(5), true, 'it has not ended yet')
  assert.deepEqual([inBeta(5, 10), inBeta(10, 10), inBeta(11, 10)], [true, false, false])
})

test('three names to choose from, once', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { names, codename, beta, sector } = await me(v)
  assert.deepEqual([beta, sector, names.length, names[0]], [true, null, 3, codename])
  assert.equal(new Set(names).size, 3)
  for (const n of names) assert.match(n, /^[A-Z][a-z]+-\d{4}$/)
  assert.deepEqual((await me(v)).names, names, 'the same ones until the choice is made')
  await v.signIn('1')
  assert.deepEqual((await me(v)).names, names, 'coming back draws nothing new')
  for (const bad of ['Vega-0000', names.join(), 5, null, undefined, `${names[1]} `]) assert.equal((await v.ask('POST', '/api/me/codename', { codename: bad })).status, 400)
  assert.deepEqual((await v.ask('POST', '/api/me/codename', { codename: names[2] })).body, { codename: names[2] })
  const now = await me(v)
  assert.deepEqual([now.codename, now.names], [names[2], null])
  const again = await v.ask('POST', '/api/me/codename', { codename: names[1] })
  assert.deepEqual([again.status, again.body.error], [409, 'already'])
  assert.equal((await me(v)).codename, names[2])
})

test('keeping the name one already has is also a choice', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { names } = await me(v)
  assert.equal((await v.ask('POST', '/api/me/codename', { codename: names[0] })).status, 200)
  const now = await me(v)
  assert.deepEqual([now.codename, now.names], [names[0], null])
})

test('a name somebody took in the meantime: said so, and there are new ones', async () => {
  const w = world()
  const [v, u] = [w.visitor(), w.visitor('203.0.113.8')]
  await v.signIn('1')
  await u.signIn('2')
  const { names } = await me(v)
  w.db.db.prepare('UPDATE accounts SET codename = ? WHERE codename = ?').run(names[1], (await me(u)).codename)
  const r = await v.ask('POST', '/api/me/codename', { codename: names[1] })
  assert.deepEqual([r.status, r.body], [409, { error: 'taken' }])
  const next = (await me(v)).names
  assert.equal(next[0], names[0])
  assert.ok(next.length === 3 && !next.includes(names[1]))
  assert.equal((await v.ask('POST', '/api/me/codename', { codename: next[1] })).status, 200)
})

test('two windows choosing at the same time: one choice counts', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { names } = await me(v)
  const r = await Promise.all([names[1], names[2]].map((codename) => v.ask('POST', '/api/me/codename', { codename })))
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 409])
  assert.equal(r.find((x) => x.status === 409)!.body.error, 'already')
  assert.equal((await me(v)).codename, r.find((x) => x.status === 200)!.body.codename)
})

test('the wall shows the new name at once', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  await v.ask('POST', '/api/me/wall', { show: 'codename' })
  w.db.db.exec("INSERT INTO donations SELECT 'm:aaaaaaaa', 'message', 1, '2027-01-19', 500, 'BRL', 'lamp', id, 0 FROM accounts")
  const { names } = await me(v)
  assert.equal((await v.ask('GET', '/api/support')).body.doadores[0].nome, names[0])
  await v.ask('POST', '/api/me/codename', { codename: names[1] })
  assert.equal((await v.ask('GET', '/api/support')).body.doadores[0].nome, names[1])
})

test('an account from before these tables keeps its name, and everything works for it', async () => {
  const w = world()
  // the database as it is in production today, with somebody in it
  w.db.db.exec('DROP TABLE badge; DROP TABLE vigil; DROP TABLE slips; DROP TABLE sector_totals')
  w.db.db.exec("INSERT INTO accounts (id, google_key, codename, created) VALUES ('old', 'k', 'Vega-4172', 1)")
  for (const sql of migrations()) w.db.db.exec(sql)
  const v = w.visitor()
  await v.signIn('new')
  w.db.db.exec("UPDATE sessions SET account = 'old'")
  const a = await me(v)
  assert.deepEqual([a.codename, a.names, a.sector, a.beta], ['Vega-4172', null, null, true])
  assert.equal((await v.ask('POST', '/api/me/codename', { codename: 'Vega-4172' })).status, 409)
  assert.equal((await v.ask('POST', '/api/me/sector', { sector: 'research' })).status, 200)
  assert.deepEqual([(await me(v)).sector, (await me(v)).names], ['research', null])
  assert.equal((await v.ask('GET', '/api/me/data')).status, 200)
  assert.equal((await v.ask('DELETE', '/api/me', { confirm: true })).status, 200)
})

test('a sector: four of them, or none, and six changes a day', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  for (const bad of ['d-class', '', 5, undefined, ['research'], '__proto__']) assert.equal((await v.ask('POST', '/api/me/sector', { sector: bad })).status, 400)
  const { names } = await me(v)
  for (const s of ['research', 'containment', 'taskforce', 'antimemetics', null, 'research']) assert.deepEqual((await v.ask('POST', '/api/me/sector', { sector: s })).body, { sector: s })
  assert.equal((await v.ask('POST', '/api/me/sector', { sector: null })).status, 429)
  assert.equal((await v.ask('POST', '/api/me/sector', { sector: 'research' })).status, 200, 'saying the same is no change')
  assert.deepEqual([(await me(v)).sector, (await me(v)).names], ['research', names], 'the names wait')
  w.time += DAY + 1
  assert.equal((await v.ask('POST', '/api/me/sector', { sector: null })).status, 200)
  assert.equal((await me(v)).sector, null)
})

test('where the account is open: the day of each sign-in, and one can be ended', async () => {
  const w = world()
  w.time = Date.parse('2027-01-20T02:00:00Z')
  const [a, b, other] = [w.visitor(), w.visitor('203.0.113.8'), w.visitor('203.0.113.9')]
  await a.signIn('1')
  w.time += 3 * DAY
  await b.signIn('1')
  await other.signIn('2')
  const { sessions } = (await b.ask('GET', '/api/me/sessions')).body
  assert.deepEqual(sessions.map((s: any) => [s.day, s.here]), [['2027-01-22', true], ['2027-01-19', false]], 'two in the morning in London is still yesterday in Brasília')
  assert.ok(!JSON.stringify(w.db.all('SELECT hash FROM sessions')).includes(`"${sessions[0].id}"`), 'only a piece of what is written')
  // the piece opens nothing, and nobody ends what is not theirs
  const thief = w.visitor()
  thief.jar.set('__Host-scpv', sessions[0].id)
  assert.equal((await thief.ask('GET', '/api/me')).body.account, null)
  assert.equal((await other.ask('POST', '/api/me/sessions', { id: sessions[1].id })).status, 404)
  for (const bad of ['%', '', 5, undefined, 'x'.repeat(16)]) assert.equal((await b.ask('POST', '/api/me/sessions', { id: bad })).status, 400)
  const r = await b.ask('POST', '/api/me/sessions', { id: sessions[1].id })
  assert.deepEqual(r.body, { sessions: [sessions[0]], out: false })
  assert.equal((await me(a)), null)
  assert.ok(await me(b))
  const own = await b.ask('POST', '/api/me/sessions', { id: sessions[0].id })
  assert.deepEqual(own.body, { sessions: [], out: true })
  assert.ok(!b.jar.has('__Host-scpv'))
  assert.equal(await me(b), null)
  assert.ok(await me(other))
})

/** Goes through every door that writes something with the number of the account in it. */
async function everything(w: ReturnType<typeof world>, v: ReturnType<ReturnType<typeof world>['visitor']>) {
  await v.ask('PUT', '/api/progress', { rev: null, folder: { mine: { seen: {}, fav: [], notes: { a: 1 } }, extra: {} } })
  await v.ask('DELETE', '/api/progress')
  await v.ask('POST', '/api/votes', { poll: 'end.scp-079', choice: 'h' })
  await v.ask('POST', '/api/me/code')
  await v.ask('POST', '/api/me/wall', { show: 'codename' })
  await v.ask('POST', '/api/me/sector', { sector: 'taskforce' })
  return (await v.ask('GET', '/api/me/data')).body
}

test('the file with everything kept has everything that is kept', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { names } = await me(v)
  const d = await everything(w, v)
  assert.deepEqual([d.account.sector, d.account.codenames_offered], ['taskforce', names.slice(1)])
  assert.deepEqual(d.votes.map((x: any) => x.poll), ['end.scp-079'])
  assert.deepEqual(d.counted.map((x: any) => x.what).sort(), [...COUNTED].sort(), 'the counts against abuse too')
  assert.ok(!JSON.stringify(d).includes(w.db.all('SELECT id FROM accounts')[0].id as string))
  // a table or a column made tomorrow with the account in it has to be thought of: this list is changed by hand, together with takeAway and eraseAll
  const tables = w.db.all("SELECT name FROM sqlite_master WHERE type = 'table'").map((t) => t.name as string).filter((t) => w.db.all(`PRAGMA table_info(${t})`).some((c) => c.name === 'account'))
  assert.deepEqual(tables.sort(), ['badge', 'donations', 'last_use', 'monthly', 'progress', 'sessions', 'votes'])
})

test('erasing leaves no row and no count with the number of the account', async () => {
  const w = world()
  const [v, u] = [w.visitor(), w.visitor('203.0.113.9')]
  await v.signIn('1')
  await u.signIn('2')
  await everything(w, u)
  await everything(w, v)
  const id = w.db.all('SELECT id FROM accounts ORDER BY rowid')[0].id as string
  const where = () => w.db.all("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map((t) => t.name as string).filter((t) => JSON.stringify(w.db.all(`SELECT * FROM ${t}`)).includes(id))
  assert.deepEqual(where().sort(), ['accounts', 'badge', 'last_use', 'limits', 'progress', 'sessions', 'votes'])
  assert.equal((await v.ask('DELETE', '/api/me', { confirm: true })).status, 200)
  assert.deepEqual(where(), [])
  for (const t of ['badge', 'votes']) assert.equal(w.db.all(`SELECT * FROM ${t}`).length, 1, t)
  assert.deepEqual(w.db.all('SELECT n FROM vote_totals'), [{ n: 1 }], 'the answers leave the counts')
})

test('every count tied to an account is in the list that is taken away and erased', () => {
  const dir = new URL('../src/', import.meta.url)
  const found = readdirSync(dir).flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').matchAll(/take\(c, '([\w-]+)', [^()]*, a\.id\)/g)].map((m) => m[1]))
  assert.deepEqual([...new Set(found)].sort(), [...COUNTED].sort())
})

test('the site: choosing a name does not make the folder look like somebody else’s', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const b = await browse(v)
  const a = (await b.use(() => b.online.me()))!
  const stops: string[] = []
  b.use(() => b.online.keepInStep(a.codename, (why) => stops.push(why)))()
  await b.use(() => b.online.syncFolder())
  assert.equal((await b.use(() => b.more.pickCodename('Vega-0000'))).ok, false)
  assert.deepEqual(await b.use(() => b.more.pickCodename(a.names![1])), { ok: true, data: { codename: a.names![1] } })
  b.use(() => b.online.keepInStep(a.names![1], (why) => stops.push(why)))()
  assert.deepEqual(stops, [])
  assert.deepEqual(await b.use(() => b.more.setSector('research')), { ok: true, data: { sector: 'research' } })
  const list = (await b.use(() => b.more.signIns()))!
  assert.deepEqual([list.length, list[0].here], [1, true])
  assert.deepEqual(b.more.moreOf(await b.use(() => b.online.status())), { beta: true, pair: false })
  assert.deepEqual(b.more.moreOf(null), { beta: false, pair: false })
  assert.deepEqual(await b.use(() => b.more.endSignIn(list[0].id)), { ok: true, data: { sessions: [], out: true } })
})
