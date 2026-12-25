import assert from 'node:assert/strict'
import { test } from 'node:test'
import { world } from './help.ts'

test('the total only shows from twenty answers on', async () => {
  const w = world()
  const poll = 'prefer.dinner'
  const people = []
  for (let i = 0; i < 20; i++) {
    const v = w.visitor(`203.0.113.${i}`)
    await v.signIn(`p${i}`)
    people.push(v)
  }
  for (const v of people.slice(0, 19)) {
    const r = await v.ask('POST', '/api/votes', { poll, choice: 'a' })
    assert.deepEqual(r.body, { total: null, counts: null, mine: 'a' })
  }
  // changing one's mind, or insisting, does not make a new answer
  await people[0].ask('POST', '/api/votes', { poll, choice: 'b' })
  await people[0].ask('POST', '/api/votes', { poll, choice: 'b' })
  assert.equal((await people[0].ask('GET', `/api/votes?poll=${poll}`)).body.total, null)
  const r = await people[19].ask('POST', '/api/votes', { poll, choice: 'a' })
  assert.deepEqual(r.body, { total: 20, counts: { a: 19, b: 1 }, mine: 'a' })
  assert.deepEqual((await w.visitor('198.51.100.1').ask('GET', `/api/votes?poll=${poll}`)).body, { total: 20, counts: { a: 19, b: 1 }, mine: null })
  await people[5].ask('DELETE', '/api/me', { confirm: true })
  assert.equal((await people[0].ask('GET', `/api/votes?poll=${poll}`)).body.total, null, 'whoever leaves takes the answer along')
})

test('only questions that exist, and only signed in', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('POST', '/api/votes', { poll: 'prefer.dinner', choice: 'a' })).status, 401)
  await v.signIn('1')
  for (const b of [{ poll: 'x.y', choice: 'a' }, { poll: 'constructor.a', choice: 'a' }, { poll: "prefer.a' OR 1=1", choice: 'a' }, { poll: 'prefer.dinner', choice: 'c' }, { poll: 5 }]) assert.equal((await v.ask('POST', '/api/votes', b)).status, 400)
  let n = 0
  for (let i = 0; i < 130; i++) if ((await v.ask('POST', '/api/votes', { poll: `prefer.k${i}`, choice: 'a' })).status === 200) n++
  assert.equal(n, 120)
})

test('people on duty: a number only from five on, and it goes down', async () => {
  const w = world()
  const see = async (ip: string) => {
    w.time += 61_000
    return (await w.visitor(ip).ask('POST', '/api/presence')).body.active
  }
  for (let i = 1; i <= 4; i++) assert.equal(await see(`203.0.113.${i}`), null)
  assert.equal(await see('203.0.113.4'), null, 'the same place twice is one')
  assert.equal(await see('203.0.113.5'), 5)
  assert.ok(!JSON.stringify(w.db.all('SELECT * FROM presence')).includes('203'))
  w.time += 11 * 60_000
  assert.equal(await see('203.0.113.1'), null)
  await w.app.scheduled(null, w.env)
  assert.equal(w.db.all('SELECT * FROM presence').length, 1)
  assert.equal((await w.visitor().ask('POST', '/api/presence', undefined, { Origin: 'https://evil.test' })).status, 403)
})
