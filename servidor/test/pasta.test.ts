// The folder on two devices, with the site's own code on one side and the real server on the other.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { FAV, joinFolders, joinNotes, STAYS, yieldTo, type Folder } from '../src/join.ts'
import { clean, MAX } from '../src/progress.ts'
import { KEYS, SITE, world } from './help.ts'
import { browse, SRC, type Browser } from './site.ts'

const FIVE = 5 * 60_000
const read = (p: string) => readFileSync(new URL(p, SRC), 'utf8').replaceAll('\r\n', '\n')
const notes = (b: Browser) => b.use(() => b.store.getMine().notes) as Record<string, any>
const sync = (b: Browser, anyway = false) => b.use(() => b.online.syncFolder(anyway))
const set = (b: Browser, k: string, v: unknown) => b.use(() => b.store.setNote(k, v))
/** One account open in two browsers that are already in step. */
async function pair() {
  const w = world()
  const [a, b] = [w.visitor(), w.visitor('203.0.113.8')]
  await a.signIn('1')
  await b.signIn('1')
  return { w, a: await browse(a), b: await browse(b), va: a, vb: b }
}

test('the rules of the joining are one file, the same on both sides', () => {
  assert.equal(readFileSync(new URL('../src/join.ts', import.meta.url), 'utf8').replaceAll('\r\n', '\n'), read('data/join.ts'), 'copy site/src/data/join.ts over servidor/src/join.ts')
  assert.ok(!/^import/m.test(read('data/join.ts')))
  // and nobody keeps an older copy of a rule at home
  for (const p of ['data/transfer.ts', 'online.ts']) assert.ok(!/new Set\(\['rec\.|function join(Notes|Folders)?\(|contact\|profile/.test(read(p)), p)
  assert.ok(!/new Set\(\['rec\.|function join/.test(readFileSync(new URL('../src/progress.ts', import.meta.url), 'utf8')))
})

test('a page that promises "it stays in this browser" has its notes left out', () => {
  const promise = /stays in (this|your) browser|only in this browser|(fica|ficam|está escrito[^'"]*)( só)?,? (só )?n(este|o seu) navegador/i
  const files = readdirSync(new URL('views/', SRC), { recursive: true, encoding: 'utf8' }).filter((f) => /(^|[\\/])(scp|pv)\d+[^\\/]*\.ts$/.test(f))
  const found = new Set<string>()
  for (const f of files) if (promise.test(read(`views/${f.replaceAll('\\', '/')}`))) found.add(/(?:scp|pv)(\d+)/.exec(f.split(/[\\/]/).pop()!)![1])
  assert.ok(found.size >= 8, [...found].join())
  for (const n of found) assert.ok(STAYS.test(`${n}.x`), `SCP-${n} promises it and join.ts lets it go: add it to STAYS`)
  assert.ok(STAYS.test('trail.x') && STAYS.test('create.list') && STAYS.test('contact.draft') && STAYS.test('sync.rev'))
})

// ---------------------------------------------------------------- the rules
const f = (n: Record<string, unknown>, fav: string[] = [], seen = {}, extra = {}): Folder => ({ mine: { seen, fav, notes: n }, extra })

test('each kind of note is joined its own way', () => {
  const a = { been: { a: 5, b: 1 }, '914.chess': ['e4', 'e5', 'e4'], '914.found': { x: ['b'] }, 'rec.scp-106.best': 30, 'rec.x': 3, '294.told': ['q'], '294.later': [['r', 1]], 'taste.picks': [0, 1], 'taste.deck': ['m'], '5031.day': 2 }
  const b = { been: { a: 2, b: 9 }, '914.chess': ['d4', 'd5'], '914.found': { x: ['a', 'b'] }, 'rec.scp-106.best': 40, 'rec.x': 7, '294.later': [['q', 2], ['r', 9]], 'taste.picks': [1, 1, 0], 'taste.deck': ['o'], '5031.day': 7 }
  const j = joinNotes(a, b)
  assert.deepEqual(j.been, { a: 5, b: 9 })
  assert.deepEqual(j['914.chess'], ['e4', 'e5', 'e4'], 'a game is never mixed with another')
  assert.deepEqual(j['914.found'], { x: ['a', 'b'] })
  assert.deepEqual([j['rec.scp-106.best'], j['rec.x']], [30, 7])
  assert.deepEqual(j['294.later'], [['r', 1]], 'what was read and thrown away does not come back')
  assert.deepEqual([j['taste.picks'], j['taste.deck']], [[1, 1, 0], ['o']], 'the interview comes whole from one side')
  assert.equal(j['5031.day'], 2)
  assert.equal((yieldTo(f(a), ['5031.day']).mine.notes as any)['5031.day'], undefined)
  assert.deepEqual(joinFolders(yieldTo(f({}, ['1', '2']), [FAV]), f({}, ['1'])).mine.fav, ['1'], 'what the other side took out stays out')
})

test('notes with the names of things every object has', () => {
  const odd = JSON.parse('{"toString":[1],"valueOf":2,"__defineGetter__":[3],"hasOwnProperty":{"a":1},"__proto__":{"bad":1},"been":{"constructor":4,"toString":1}}')
  const j = joinNotes({ been: {} }, odd)
  assert.deepEqual([j.toString, j.valueOf, (j as any).__defineGetter__, j.hasOwnProperty], [[1], 2, [3], { a: 1 }])
  assert.deepEqual(Object.entries(j.been as object), [['constructor', 4], ['toString', 1]])
  assert.equal(({} as any).bad, undefined)
})

test('any two folders: the site and the server give the same, and doing it again changes nothing', async () => {
  let s = 7
  const r = (n: number) => (s = (s * 48271) % 2147483647) % n
  const some = <T>(l: T[]) => l.filter(() => r(3))
  const words = ['a', 'b', 'c', 'd']
  const make = (): Folder => {
    const n: Record<string, unknown> = {}
    const put = (k: string, v: unknown) => { if (r(4)) n[k] = v }
    put('been', Object.fromEntries(some(words).map((w) => [w, r(9)]))); put('914.chess', some(words)); put('914.found', { x: some(words) }); put('914.log', some([1, 1, 2]))
    put('rec.scp-106.best', r(50)); put('rec.scp-087.best', r(50)); put('5031.day', r(9)); put('423.found', some(words)); put('294.told', some(words)); put('294.later', some(words).map((w) => [w, r(3)]))
    put('294.cups', JSON.stringify([['x', '#fff'], ['y', 'url(evil)']])); put('taste.picks', some([0, 1, 1, 0])); put('taste.deck', some(words)); put('taste.order', some(words)); put('daily.log', { [`d${r(3)}`]: r(5) })
    put('mon.tales', { t: { n: r(5) } }); put('mon.cases', some([1, 2, 3]).map((id) => ({ id, route: '#/x', at: [1, 2], when: r(100), label: { en: 'a', 'pt-BR': 'b' } }))); put('shift.told', some(words)); put('pv3008.save', { cp: `d${r(4)}` })
    return clean(f(n, some(['173', '049', '999']), { '173': { n: 1 + r(9), at: r(1000) } }, r(2) ? { 'scpverse.173.best': `${r(5000)}` } : {}), 1e12)
  }
  const plain = (x: unknown) => JSON.parse(JSON.stringify(x))
  for (let i = 0; i < 150; i++) {
    const [me, other] = [make(), make()]
    const server = plain(joinFolders(me, other))
    const b = await browse(null, new Map(Object.entries({ 'scpverse.mine': JSON.stringify(me.mine), ...me.extra })))
    const box = new File([JSON.stringify({ app: 'scpverse', v: 1, at: '', ...other })], 'x.json')
    assert.equal(await b.use(() => b.transfer.loadFile(box)), true)
    assert.deepEqual(plain(b.store.getMine()), server.mine)
    assert.equal(b.disk.get('scpverse.173.best'), server.extra['scpverse.173.best'])
    assert.deepEqual(plain(joinFolders(me, server)), server, 'the answer joined to the folder that was sent is the answer')
    assert.deepEqual(plain(joinFolders(server, other)), server)
    // nothing the server would throw away
    assert.deepEqual(plain(clean(server, 1e12)), server)
  }
})

// ---------------------------------------------------------------- the site and the server together
test('a new device gets everything, and what is only of this browser goes nowhere', async () => {
  const { w, a, b } = await pair()
  a.use(() => { a.store.markSeen('173'); a.store.toggleFav('173'); a.store.setNote('5031.day', 4); a.store.setNote('990.nights', [{ d: 'sonho meu' }]); a.store.setNote('079.friend', 'nome') })
  a.disk.set('scpverse.173.best', '900')
  assert.equal(await sync(a), FIVE)
  assert.ok(!/sonho|079\.friend|sync\./.test(w.db.all('SELECT data FROM progress')[0].data as string))
  assert.equal(await sync(b), FIVE, 'it sees the folder now, although it can only send later')
  assert.deepEqual([notes(b)['5031.day'], b.store.isFav('173'), b.disk.get('scpverse.173.best')], [4, true, '900'])
  assert.equal(notes(b)['990.nights'], undefined)
})

test('an old telephone does not take a chapter back to its start, nor bring back what was taken out', async () => {
  const { w, a, b } = await pair()
  a.use(() => { a.store.setNote('pv3008.save', { cp: 'd1' }); a.store.toggleFav('173') })
  await sync(a)
  w.time += FIVE
  await sync(b)
  // the computer goes on; the telephone only opens a file
  set(a, 'pv3008.save', { cp: 'd4' })
  a.use(() => { a.store.toggleFav('173'); a.store.toggleFav('999') })
  w.time += FIVE
  await sync(a)
  b.use(() => b.store.markSeen('049'))
  w.time += FIVE
  await sync(b)
  for (const x of [a, b]) {
    assert.deepEqual(notes(x)['pv3008.save'], { cp: 'd4' })
    assert.deepEqual(x.store.getMine().fav, ['999'])
    w.time += FIVE
    await sync(a)
  }
  assert.ok(a.store.getMine().seen['049'])
  // both really changed it: there is no right answer, and the one that is sending stays
  set(a, 'pv3008.save', { cp: 'd5' }); set(b, 'pv3008.save', { cp: 'd2' })
  w.time += FIVE
  await sync(a)
  w.time += FIVE
  await sync(b)
  assert.deepEqual(notes(b)['pv3008.save'], { cp: 'd2' })
})

test('a second window that missed the joining does not erase what it brought', async () => {
  const { w, a, b, va } = await pair()
  set(a, '5031.day', 1)
  await sync(a)
  const again = await browse(va, a.disk)
  set(b, '423.found', ['x'])
  w.time += FIVE
  await sync(b)
  set(a, '1437.day', 2)
  w.time += FIVE
  await sync(a)
  assert.deepEqual(notes(a)['423.found'], ['x'])
  // the other window still has the old folder in its hands
  set(again, '1762.round', 3)
  w.time += FIVE
  await sync(again)
  assert.deepEqual([notes(again)['423.found'], notes(again)['1437.day']], [['x'], 2])
  assert.match(w.db.all('SELECT data FROM progress')[0].data as string, /423\.found.*1437\.day|1437\.day.*423\.found/)
})

test('emptied on one device: the other one asks before bringing it back', async () => {
  const { w, a, b } = await pair()
  set(a, '5031.day', 4)
  await sync(a)
  w.time += FIVE
  await sync(b)
  w.time += FIVE
  assert.equal(await a.use(() => a.online.emptyFolder()), true)
  assert.equal(notes(a)['5031.day'], undefined)
  assert.equal(await sync(b), 'emptied')
  set(a, '1437.day', 1)
  await sync(a)
  w.time += FIVE
  assert.equal(await sync(b), 'emptied', 'also after the first one has gone on with a new folder')
  assert.ok(!/5031/.test(w.db.all('SELECT data FROM progress')[0].data as string))
  // "here too"
  const c = await browse(null, new Map(b.disk))
  b.use(() => b.online.emptyHere())
  assert.equal(await sync(b), FIVE)
  assert.deepEqual([notes(b)['5031.day'], notes(b)['1437.day']], [undefined, 1])
  // "keep what is here"
  assert.equal(notes(c)['5031.day'], 4)
  const d = await browse(w.visitor('203.0.113.8'), c.disk)
  assert.equal(await sync(d), 'signed_out')
})

test('"keep what is here" sends the folder of this device and joins it', async () => {
  const { w, a, b } = await pair()
  set(a, '5031.day', 4)
  await sync(a)
  w.time += FIVE
  await sync(b)
  w.time += FIVE
  await a.use(() => a.online.emptyFolder())
  assert.equal(await sync(b, true), FIVE)
  assert.equal(notes(b)['5031.day'], 4)
  w.time += FIVE
  await sync(a)
  assert.equal(notes(a)['5031.day'], 4)
})

test('emptying while the server does not answer still empties it the next time', async () => {
  const { w, a } = await pair()
  set(a, '5031.day', 4)
  await sync(a)
  w.db.down = true
  const was = console.error
  console.error = () => {}
  assert.equal(await a.use(() => a.online.emptyFolder()), false)
  console.error = was
  w.db.down = false
  w.time += FIVE
  assert.equal(await sync(a), FIVE)
  assert.ok(!/5031/.test(w.db.all('SELECT data FROM progress')[0].data as string))
})

test('the folder of one person does not go into the account of the next one at the same computer', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const first = await browse(v)
  const stopped: string[] = []
  set(first, '5031.day', 4)
  first.use(() => first.online.keepInStep('Vega-1111', (y) => stopped.push(y)))
  assert.equal(first.timers.length, 1)
  await first.use(() => first.timers[0].run())
  assert.equal(await first.use(() => first.online.signOut()), true)
  await v.signIn('2')
  const second = await browse(v, first.disk)
  second.use(() => second.online.keepInStep('Nova-2222', (y) => stopped.push(y)))
  assert.deepEqual([stopped, second.timers.length], [['other'], 0])
  assert.equal(w.db.all('SELECT * FROM progress').length, 1)
  second.use(() => second.online.emptyHere('Nova-2222'))
  second.use(() => second.online.keepInStep('Nova-2222', (y) => stopped.push(y)))
  await second.use(() => second.timers[0].run())
  assert.equal(notes(second)['5031.day'], undefined)
  assert.equal(w.db.all('SELECT * FROM progress').length, 2)
})

test('keeping in step: once now, then only after something changes, and it ends with the session', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const b = await browse(v)
  const stopped: string[] = []
  b.use(() => b.online.keepInStep('Vega-1111', (y) => stopped.push(y)))
  await b.use(() => b.timers[0].run())
  assert.equal(b.timers.length, 1, 'its own notes are no reason to send again')
  set(b, '5031.day', 1)
  set(b, '5031.day', 2)
  assert.equal(b.timers.length, 2)
  assert.ok(b.timers[1].ms > 290_000)
  w.db.db.exec('DELETE FROM sessions')
  await b.use(() => b.timers[1].run())
  assert.deepEqual(stopped, ['signed_out'])
  set(b, '5031.day', 3)
  assert.equal(b.timers.length, 2, 'nobody keeps knocking')
})

test('a folder that does not fit says so once, and nothing is lost', async () => {
  const { w, a, b } = await pair()
  set(a, '423.found', Array.from({ length: 700 }, (_, i) => `${i}`.padEnd(180, 'á')))
  assert.equal(await sync(a), 'too_big')
  assert.equal(notes(a)['423.found'].length, 700)
  // each one fits and the two together do not: what was there stays as it was
  set(a, '423.found', Array.from({ length: 700 }, (_, i) => `a${i}`.padEnd(180, 'x')))
  set(b, '423.found', Array.from({ length: 700 }, (_, i) => `b${i}`.padEnd(180, 'x')))
  assert.equal(await sync(a), FIVE)
  const had = w.db.all('SELECT data FROM progress')[0].data as string
  assert.ok(Buffer.byteLength(had) <= MAX)
  w.time += FIVE
  assert.equal(await sync(b), 'too_big')
  assert.equal(w.db.all('SELECT data FROM progress')[0].data, had)
})

test('what is kept is read with the rules of today', async () => {
  const { w, va } = await pair()
  await va.ask('PUT', '/api/progress', { rev: null, folder: { mine: { seen: {}, fav: [], notes: { ok: 1 } }, extra: {} } })
  const put = (data: string) => w.db.db.prepare('UPDATE progress SET data = ?').run(data)
  put(JSON.stringify({ mine: { seen: {}, fav: [], notes: { ok: 1, '990.nights': ['antigo'] } }, extra: {} }))
  assert.deepEqual((await va.ask('GET', '/api/progress')).body.folder.mine.notes, { ok: 1 })
  assert.deepEqual((await va.ask('GET', '/api/me/data')).body.mine.notes, { ok: 1 })
  // a row that broke does not close the door on the person, or on their right to take the data and leave
  put('{"mine":')
  assert.equal((await va.ask('GET', '/api/progress')).body.folder, null)
  assert.equal((await va.ask('GET', '/api/me/data')).status, 200)
  w.time += FIVE
  assert.equal((await va.ask('PUT', '/api/progress', { rev: null, folder: { mine: { seen: {}, fav: ['173'], notes: {} }, extra: {} } })).status, 200)
  assert.equal((await va.ask('DELETE', '/api/me', { confirm: true })).status, 200)
})

test('a hole made on purpose is left out, and the rest comes in', async () => {
  const { va } = await pair()
  const hole = '['.repeat(60_000) + ']'.repeat(60_000)
  assert.equal((await va.raw('PUT', '/api/progress', { text: `{"rev":null,"folder":{"mine":{"seen":{},"fav":[],"notes":{"x":${hole},"ok":1}},"extra":{"scpverse.173.best":"NaN","scpverse.173.clearance":"9"}}}` })).status, 200)
  assert.deepEqual((await va.ask('GET', '/api/progress')).body.folder, { mine: { seen: {}, fav: [], notes: { ok: 1 } }, extra: {} })
})

test('a file saved by the site opens again, and so does the one from the server', async () => {
  const { a, va } = await pair()
  set(a, '5031.day', 4)
  a.use(() => a.store.toggleFav('173'))
  await sync(a)
  const mine = JSON.stringify((await va.ask('GET', '/api/me/data')).body)
  const b = await browse(null)
  assert.equal(await b.use(() => b.transfer.loadFile(new File([mine], 'x'))), true)
  assert.deepEqual([notes(b)['5031.day'], b.store.isFav('173')], [4, true])
  for (const bad of ['', '[]', '{"app":"x"}', '{"app":"scpverse","v":2,"mine":{"seen":{},"fav":[]}}', '{"app":"scpverse","v":1,"mine":{"seen":[],"fav":[]}}']) assert.equal(await b.use(() => b.transfer.loadFile(new File([bad], 'x'))), false, bad)
  assert.equal(notes(b)['5031.day'], 4)
  // the version of a browser is not something a file can give to another
  await b.use(() => b.transfer.loadFile(new File(['{"app":"scpverse","v":1,"mine":{"seen":{},"fav":[],"notes":{"sync.rev":"0.x","sync.who":"Vega-1"}}}'], 'x')))
  assert.equal(notes(b)['sync.rev'], undefined)
})

test('every road of online.ts exists on the server', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const b = await browse(v)
  const o = b.online
  const go = <T>(run: () => T) => b.use(run)
  assert.deepEqual(await go(() => o.status()), { contact: true, turnstile: null, login: true, support: { once: KEYS.SUPPORT_LINK, monthly: KEYS.SUPPORT_LINK_MONTHLY }, beta: true, pair: false })
  assert.match((await go(() => o.me()))!.codename, /^[A-Z]/)
  assert.match((await go(() => o.donationCode()))!, /^[A-Z]+-\d\d-/)
  assert.equal((await go(() => o.setWall('codename', false))).ok, true)
  assert.equal((await go(() => o.vote('prefer.dinner', 'a'))).ok, true)
  assert.equal((await go(() => o.votes('prefer.dinner')))!.mine, 'a')
  assert.equal(await go(() => o.onDuty()), null)
  assert.deepEqual(await go(() => o.wallOfSupport()), { total: 0, doadores: [] })
  assert.equal((await v.raw('GET', SITE + o.myDataUrl())).status, 200)
  assert.equal(await go(() => o.eraseAccount()), true)
  assert.equal(await go(() => o.me()), null)
  await v.signIn('1')
  assert.equal(await go(() => o.signOut(true)), true)
})
