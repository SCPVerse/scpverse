import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX } from '../src/progress.ts'
import { world } from './help.ts'

const box = (mine: Record<string, unknown> = {}, extra = {}) => ({ mine: { seen: {}, fav: [], notes: {}, ...mine }, extra })
const FIVE = 5 * 60_000
async function two() {
  const w = world()
  const [a, b] = [w.visitor(), w.visitor('203.0.113.8')]
  await a.signIn('1')
  await b.signIn('1')
  return { w, a, b }
}

test('two devices are joined and nothing is lost', async () => {
  const { w, a, b } = await two()
  assert.equal((await a.ask('GET', '/api/progress')).body.folder, null)
  const thing = { n: 1, name: 'x' }
  const one = await a.ask('PUT', '/api/progress', { rev: null, folder: box({ seen: { '173': { n: 3, at: 100 }, '049': { n: 1, at: 50 } }, fav: ['173'], notes: { 'rec.scp-087.best': 9, 'rec.scp-106.best': 40, '1867.book': [thing], last: 'a' } }, { 'scpverse.173.best': '900' }) })
  assert.equal(one.status, 200)
  assert.equal(one.body.folder, null, 'nothing new for the device that sent it')
  w.time += FIVE
  const r = await b.ask('PUT', '/api/progress', { rev: null, folder: box({ seen: { '173': { n: 1, at: 200 } }, fav: ['999'], notes: { 'rec.scp-087.best': 4, 'rec.scp-106.best': 30, '1867.book': [{ n: 2 }, thing], last: 'b' } }, { 'scpverse.173.best': '1000' }) })
  const f = r.body.folder
  assert.deepEqual(f.mine.seen, { '173': { n: 3, at: 200 }, '049': { n: 1, at: 50 } })
  assert.deepEqual(f.mine.fav.sort(), ['173', '999'])
  assert.equal(f.mine.notes['rec.scp-087.best'], 9)
  assert.equal(f.mine.notes['rec.scp-106.best'], 30, 'here the smaller one wins')
  assert.equal(f.mine.notes['1867.book'].length, 2, 'the same object is not doubled')
  assert.equal(f.mine.notes.last, 'b')
  assert.equal(f.extra['scpverse.173.best'], '1000')
})

test('a device that saw the last version may take things out', async () => {
  const { w, a } = await two()
  const { rev } = (await a.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['173', '999'] }) })).body
  w.time += FIVE
  await a.ask('PUT', '/api/progress', { rev, folder: box({ fav: ['999'] }) })
  assert.deepEqual((await a.ask('GET', '/api/progress')).body.folder.mine.fav, ['999'])
})

test('one write every five minutes, even with two devices or after emptying', async () => {
  const { w, a, b } = await two()
  const one = await a.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['1'] }) })
  const no = await b.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['2'] }) })
  assert.equal(no.status, 429)
  assert.equal(no.headers.get('Retry-After'), '300')
  const gone = await a.ask('DELETE', '/api/progress')
  assert.equal(gone.status, 200)
  assert.equal((await a.ask('GET', '/api/progress')).body.folder, null)
  assert.equal((await a.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['3'] }) })).status, 429)
  w.time += FIVE - 1
  assert.equal((await a.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['3'] }) })).status, 429)
  w.time += 1
  assert.deepEqual((await a.ask('PUT', '/api/progress', { rev: one.body.rev, folder: box({ fav: ['1'] }) })).body, { error: 'emptied' }, 'a device that did not hear of it is told')
  const ok = await a.ask('PUT', '/api/progress', { rev: gone.body.rev, folder: box({ fav: ['3'] }) })
  assert.equal(ok.status, 200)
  w.time += FIVE
  const same = await a.ask('PUT', '/api/progress', { rev: ok.body.rev, folder: box({ fav: ['3'] }) })
  assert.equal(same.body.saved, false, 'the same folder is not written again')
})

test('two writes in the same instant: one stays, the other waits', async () => {
  const { a, b } = await two()
  const r = await Promise.all([a, b].map((v, i) => v.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: [`${i}`] }) })))
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 429])
})

test('what stays in the browser does not stay here', async () => {
  const { w, a } = await two()
  await a.ask('PUT', '/api/progress', { rev: null, folder: box({ notes: { 'contact.draft': { what: 'segredo' }, 'profile.no': { a: 1 }, 'trace.106': 5, gate: 'sound', 'create.list': [1], '3001.said': ['oi'], '079.friend': 'x', '1230.kept': {}, '3000.last': 1, '990.nights': [{ d: 'sonho' }], 'trail.x': 1, 'sync.who': 'Vega-1', ok: 1 } }, { 'scpverse.lang': 'en', other: 'x' }) })
  assert.deepEqual(JSON.parse(w.db.all('SELECT data FROM progress')[0].data as string), box({ notes: { ok: 1 } }))
})

test('odd folders', async () => {
  const { w, a } = await two()
  for (const bad of [null, 5, {}, { mine: { seen: [], fav: [], notes: {} } }, { mine: { seen: {}, fav: {}, notes: {} } }]) assert.equal((await a.ask('PUT', '/api/progress', { rev: null, folder: bad })).status, 400)
  const deep = `{"rev":null,"folder":{"mine":{"seen":{},"fav":[],"notes":{"x":${'['.repeat(90_000)}${']'.repeat(90_000)}}}}}`
  const d = await a.raw('PUT', '/api/progress', { text: deep })
  assert.ok([200, 400].includes(d.status), `deep: ${d.status}`)
  w.time += FIVE
  assert.equal((await a.raw('PUT', '/api/progress', { text: `{"x":"${'y'.repeat(MAX * 2)}"}` })).status, 413)
  const odd = '{"rev":null,"folder":{"mine":{"seen":{"__proto__":{"n":1,"at":1},"a b":{"n":1,"at":1},"1":{"n":-5,"at":99e99},"2":{"n":"x","at":1}},"fav":["ok",5,"<b>"],"notes":{"__proto__":{"polluted":1},"constructor":1}}}}'
  assert.equal((await a.raw('PUT', '/api/progress', { text: odd })).status, 200)
  const m = (await a.ask('GET', '/api/progress')).body.folder.mine
  assert.deepEqual(Object.keys(m.seen), ['1'])
  assert.equal(m.seen['1'].n, 1)
  assert.ok(m.seen['1'].at <= w.time + 86_400_000)
  assert.ok(m.fav.includes('ok') && !m.fav.includes('<b>'))
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
})

test('one account never sees or touches another', async () => {
  const { w, a } = await two()
  const c = w.visitor('203.0.113.99')
  await c.signIn('2')
  const { rev } = (await a.ask('PUT', '/api/progress', { rev: null, folder: box({ fav: ['173'] }) })).body
  await c.ask('PUT', '/api/progress', { rev, folder: box({ fav: ['2'] }) })
  assert.deepEqual((await a.ask('GET', '/api/progress')).body.folder.mine.fav, ['173'])
  assert.deepEqual((await c.ask('GET', '/api/progress')).body.folder.mine.fav, ['2'])
})
