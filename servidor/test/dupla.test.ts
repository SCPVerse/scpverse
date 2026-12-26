// The room where two people watch SCP-173: first the rules alone, then the real object with sockets made of nothing, and at the
// end the local server with the WebSocket that comes with Node, through the same door a browser uses.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { isRoom, newRoom } from '../src/names.ts'
import { EMPTY, LIFE, Room, STEP, TOGETHER, type Mail, type Seat } from '../src/room.ts'
import { SITE, world } from './help.ts'
import { LocalRooms, type End } from './rooms.ts'

const [SEC, MIN, HOUR] = [1000, 60_000, 3_600_000]
const T = 1_800_000_000_000
const look = (on: boolean) => JSON.stringify({ t: 'look', on })
const [BLINK, SOON] = ['{"t":"blink"}', '{"t":"soon"}']
const brief = (mail: Mail[] | null) => mail?.map((m) => `${m.to}:${m.says.t}${'on' in m.says ? `=${m.says.on}` : 'by' in m.says ? `=${m.says.by}` : 'here' in m.says ? `=${m.says.here}` : 'seconds' in m.says ? `=${m.says.seconds}` : ''}`)

/** Two people in, both looking since T. */
function both() {
  const r = new Room(T)
  const [a, b] = [r.join(T)!, r.join(T)!]
  const say = (n: Seat, what: string, now: number) => brief(r.hear(n, n === 1 ? a.key : b.key, what, now))
  say(1, look(true), T)
  say(2, look(true), T)
  return { r, a, b, say }
}

// ---------------------------------------------------------------- the rules
test('two seats, and each one hears who is there', () => {
  const r = new Room(T)
  assert.deepEqual(brief(r.join(T)!.mail), ['1:you', '1:peer=false', '1:time=0'])
  r.hear(1, 1, look(true), T)
  assert.deepEqual(brief(r.join(T)!.mail), ['2:you', '2:peer=true', '2:look=true', '2:time=0', '1:peer=true'])
  assert.equal(r.join(T), null)
  assert.deepEqual(brief(r.leave(1, 1, T)), ['2:peer=false'])
  assert.equal(r.join(T)!.n, 1, 'the free seat is taken again')
  assert.deepEqual(r.leave(1, 1, T), [], 'the goodbye of who was there before takes nobody away')
  assert.deepEqual(r.hear(1, 1, look(true), T), [])
})

test('it walks when nobody looks, one step and then more', () => {
  const { say } = both()
  assert.deepEqual(say(1, look(false), T + 5 * SEC), ['2:look=false'], 'one pair of eyes is enough')
  assert.deepEqual(say(2, look(false), T + 10 * SEC), ['1:look=false', '1:time=10', '2:time=10', '1:moved=1', '2:moved=1'])
  const back = T + 10 * SEC + 2 * STEP + 1
  assert.deepEqual(say(1, look(true), back), ['2:look=true', '1:moved=2', '2:moved=2', '1:time=10', '2:time=10'])
  assert.deepEqual(say(1, look(true), back + 1), [], 'saying the same is nothing')
  say(1, look(false), back + 5 * SEC)
  assert.deepEqual(say(2, look(true), back + HOUR), ['1:look=true', '1:moved=8', '2:moved=8', '1:time=15', '2:time=15'], 'there is an end to how far it goes')
})

test('a blink matters only if the other one is not looking', () => {
  const { say } = both()
  assert.deepEqual(say(1, BLINK, T + SEC), ['2:blink'])
  assert.deepEqual(say(2, BLINK, T + SEC + TOGETHER + 1), ['1:blink'], 'one after the other')
  assert.deepEqual(say(1, BLINK, T + 2 * SEC), ['2:blink', '1:moved=1', '2:moved=1', '1:time=2', '2:time=2'], 'together')
  assert.deepEqual(say(2, BLINK, T + 2 * SEC + 100), ['1:blink'], 'the same moment counts once')
  say(2, look(false), T + 3 * SEC)
  assert.deepEqual(say(1, BLINK, T + 4 * SEC), ['2:blink', '1:moved=1', '2:moved=1', '1:time=4', '2:time=4'])
  assert.deepEqual(say(2, BLINK, T + 5 * SEC), ['1:blink'], 'eyes already closed')
  assert.deepEqual(say(1, SOON, T + 5 * SEC), ['2:soon'])
})

test('alone, or before both are ready, it stands still and no time runs', () => {
  const r = new Room(T)
  r.join(T)
  assert.deepEqual(brief(r.hear(1, 1, look(false), T)), [])
  assert.deepEqual(brief(r.hear(1, 1, BLINK, T)), [])
  r.join(T)
  assert.deepEqual(brief(r.hear(1, 1, look(true), T + SEC)), ['2:look=true'])
  assert.deepEqual(brief(r.hear(1, 1, BLINK, T + SEC)), ['2:blink'], 'the other one has not begun')
  assert.deepEqual(brief(r.hear(2, 2, look(true), T + 2 * SEC)), ['1:look=true', '1:time=0', '2:time=0'])
  assert.deepEqual(brief(r.leave(2, 2, T + 9 * SEC)), ['1:peer=false', '1:time=7'])
  r.hear(1, 1, look(false), T + 10 * SEC)
  const b = r.join(T + 60 * SEC)!
  assert.ok(brief(b.mail)!.includes('2:time=7'))
  assert.deepEqual(brief(r.hear(2, b.key, look(true), T + 61 * SEC)), ['1:look=true', '1:time=7', '2:time=7'], 'no steps for the time apart')
})

test('nothing somebody writes reaches the other one', () => {
  const { r, a } = both()
  const mail = r.hear(1, a.key, '{"t":"look","on":false,"text":"oi","name":"<b>"}', T + 1)
  assert.deepEqual(mail, [{ to: 2, says: { t: 'look', on: false } }])
  for (const bad of ['', '{', 'null', '5', '[]', '{"t":"look"}', '{"t":"look","on":"yes"}', '{"t":"moved","by":9}', '{"t":"you","n":1}', '{"t":"chat","text":"oi"}', `{"t":"soon","x":"${'a'.repeat(200)}"}`, new ArrayBuffer(4), null]) assert.deepEqual(r.hear(1, a.key, bad, T + 2), [], String(bad))
})

test('too many messages and the door closes; an ordinary pair of eyes never gets there', () => {
  const { r, a, b } = both()
  let out: Mail[] | null = []
  for (let i = 0; i < 100 && out; i++) out = r.hear(1, a.key, 'x', T + i)
  assert.equal(out, null)
  for (let i = 0; i < 200; i++) assert.ok(r.hear(2, b.key, i % 2 ? BLINK : SOON, T + i * 300))
})

test('two hours at most, and ten minutes empty', () => {
  const r = new Room(T)
  assert.equal(r.ends(), T + EMPTY)
  r.join(T + MIN)
  assert.equal(r.ends(), T + LIFE)
  r.leave(1, 1, T + HOUR)
  assert.equal(r.ends(), T + HOUR + EMPTY)
  r.join(T + HOUR)
  r.leave(1, 2, T + LIFE - MIN)
  assert.equal(r.ends(), T + LIFE)
  assert.deepEqual([r.over(T + LIFE - 1), r.over(T + LIFE)], [false, true])
})

test('put away and taken up again between any two things, the room is the same', () => {
  const play = (nap: boolean) => {
    let r = new Room(T)
    const heard: unknown[] = []
    const step = (f: (r: Room) => Mail[] | null) => { if (nap) r = new Room(structuredClone(r.s)); heard.push(f(r)) }
    step((r) => r.join(T)!.mail)
    step((r) => r.join(T)!.mail)
    for (const [n, what, at] of [[1, look(true), 0], [2, look(true), 10], [1, BLINK, 5000], [2, BLINK, 5300], [1, look(false), 9000], [2, look(false), 9500], [1, look(true), 13_000]] as [Seat, string, number][]) step((r) => r.hear(n, n, what, T + at))
    step((r) => r.leave(2, 2, T + 20_000))
    return heard
  }
  assert.deepEqual(play(true), play(false))
})

test('codes: eight letters that never spell a word', () => {
  const seen = new Set(Array.from({ length: 500 }, newRoom))
  assert.equal(seen.size, 500)
  for (const c of seen) assert.ok(isRoom(c) && /^[^AEIOU]{8}$/.test(c))
  for (const bad of ['', 'CCCCCCC', 'CCCCCCCCC', 'CCCCCCCA', 'cccccccc', 'CCCCCCC1']) assert.equal(isRoom(bad), false)
})

// ---------------------------------------------------------------- the object and its door
function place(extra: Record<string, unknown> = {}) {
  const w = world(extra)
  const rooms = new LocalRooms(() => w.time)
  w.env.PAIR = rooms
  const v = w.visitor()
  const knock = (code: string, headers: Record<string, string> = {}) => v.raw('GET', `/api/pair/${code}`, { headers: { Upgrade: 'websocket', Origin: SITE, ...headers } })
  const enter = async (code: string) => {
    const r = await knock(code)
    assert.equal(r.status, 101)
    const end = (r as Response & { webSocket: End }).webSocket
    const p = { end, heard: [] as string[], shut: null as number | null, say: async (t: string) => { end.send(t); await rooms.quiet() }, take: () => p.heard.splice(0).map((t) => JSON.parse(t)) }
    end.onmessage = (t) => p.heard.push(t)
    end.onclose = (c) => { p.shut = c }
    await rooms.quiet()
    return p
  }
  const make = async (): Promise<string> => (await v.ask('POST', '/api/pair')).body.code
  return { w, v, rooms, knock, enter, make }
}

test('without the binding, or without the secrets, the part is closed and says so', async () => {
  const w = world()
  const v = w.visitor()
  assert.equal((await v.ask('GET', '/api/status')).body.pair, false)
  assert.deepEqual([(await v.ask('POST', '/api/pair')).status, (await v.ask('POST', '/api/pair')).body.error], [503, 'closed'])
  assert.equal((await v.raw('GET', '/api/pair/CCCCCCCC', { headers: { Upgrade: 'websocket', Origin: SITE } })).status, 503)
  const p = place({ SITE_SECRET: 'short' })
  assert.equal((await p.v.ask('GET', '/api/status')).body.pair, false)
  assert.equal((await place().v.ask('GET', '/api/status')).body.pair, true)
})

test('who may knock', async () => {
  const { v, knock, make, w } = place()
  const code = await make()
  assert.ok(isRoom(code))
  assert.equal((await knock(code, { Origin: 'https://evil.test' })).status, 403)
  assert.equal((await v.raw('GET', `/api/pair/${code}`, { headers: { Origin: SITE } })).status, 426)
  for (const bad of ['abc', 'CCCCCCCA', '%2e%2e', 'CCCCCCCCC']) assert.equal((await knock(bad)).status, 404, bad)
  assert.equal((await v.ask('POST', `/api/pair/${code}`)).status, 405)
  assert.equal((await v.ask('POST', '/api/pair', undefined, { Origin: 'https://evil.test' })).status, 403)
  for (let i = 1; i < 20; i++) assert.equal((await v.ask('POST', '/api/pair')).status, 200)
  assert.equal((await v.ask('POST', '/api/pair')).status, 429)
  assert.ok(!JSON.stringify(w.db.all('SELECT * FROM limits')).includes(code), 'the code is not written in the database')
})

test('two walk in, a third does not, and a made-up code opens nothing', async () => {
  const { enter, make, rooms } = place()
  const code = await make()
  const a = await enter(code.toLowerCase())
  const b = await enter(code)
  assert.deepEqual([a.take()[0], b.take()[0]], [{ t: 'you', n: 1 }, { t: 'you', n: 2 }])
  assert.equal((await enter(code)).shut, 4009)
  assert.equal((await enter('CCCCCCCC')).shut, 4004)
  assert.equal(rooms.rooms.get('CCCCCCCC')!.kept.size, 0)
  await a.say(look(true))
  assert.deepEqual(b.take(), [{ t: 'look', on: true }])
  a.end.close(1000)
  await rooms.quiet()
  assert.deepEqual(b.take(), [{ t: 'peer', here: false }])
  assert.equal((await enter(code)).take()[0].n, 1)
})

test('it sleeps between any two messages and nothing is lost, with nothing written for a blink', async () => {
  const { w, enter, make, rooms } = place()
  const code = await make()
  const [a, b] = [await enter(code), await enter(code)]
  rooms.sleep()
  await a.say(look(true))
  rooms.sleep()
  await b.say(look(true))
  a.take(); b.take()
  const before = rooms.rooms.get(code)!.writes
  w.time += 30 * SEC
  rooms.sleep()
  await a.say(BLINK)
  rooms.sleep()
  w.time += 200
  await b.say(BLINK)
  assert.deepEqual(a.take(), [{ t: 'blink' }, { t: 'moved', by: 1 }, { t: 'time', seconds: 30 }])
  assert.equal(rooms.rooms.get(code)!.writes, before)
  rooms.sleep()
  b.end.close(1001)
  await rooms.quiet()
  assert.deepEqual(a.take(), [{ t: 'peer', here: false }, { t: 'time', seconds: 30 }], 'a goodbye that wakes the room up')
  assert.doesNotMatch(JSON.stringify([...rooms.rooms.get(code)!.kept.values()]), /203\.0|codename|scpv/)
})

test('a telephone that vanished gives its seat to whoever knocks, and one that still answers keeps it', async () => {
  const { w, enter, make } = place()
  const code = await make()
  const [a, b] = [await enter(code), await enter(code)]
  a.take(); b.take()
  for (let i = 0; i < 5; i++) {
    w.time += 25 * SEC
    a.end.send('ping')
  }
  assert.deepEqual(a.heard.splice(0), Array(5).fill('pong'))
  const c = await enter(code)
  assert.equal(b.shut, 4008)
  assert.deepEqual(c.take()[0], { t: 'you', n: 2 })
  assert.deepEqual(a.take(), [{ t: 'peer', here: false }, { t: 'peer', here: true }])
  assert.equal((await enter(code)).shut, 4009)
})

test('noise puts one out, and the other one is told', async () => {
  const { enter, make } = place()
  const code = await make()
  const [a, b] = [await enter(code), await enter(code)]
  b.take()
  for (let i = 0; i < 70 && a.shut === null; i++) await a.say('x')
  assert.equal(a.shut, 4029)
  assert.deepEqual(b.take(), [{ t: 'peer', here: false }])
})

test('the room ends by itself and leaves nothing', async () => {
  const { w, enter, make, rooms } = place()
  // nobody ever came
  const lone = await make()
  w.time += EMPTY
  await rooms.ring()
  assert.deepEqual([rooms.rooms.get(lone)!.kept.size, rooms.rooms.get(lone)!.alarm], [0, null])
  assert.equal((await enter(lone)).shut, 4004)
  // everybody left
  const code = await make()
  const a = await enter(code)
  w.time += 30 * MIN
  await rooms.ring()
  a.end.close(1000)
  await rooms.quiet()
  w.time += 9 * MIN
  await rooms.ring()
  const back = await enter(code)
  assert.equal(back.shut, null, 'within ten minutes it is still there')
  // two hours
  rooms.sleep()
  w.time += LIFE
  await rooms.ring()
  assert.equal(back.shut, 4000)
  assert.equal(rooms.rooms.get(code)!.kept.size, 0)
  assert.equal((await enter(code)).shut, 4004)
  // the alarm is late, and somebody speaks first
  const late = await make()
  const c = await enter(late)
  w.time += LIFE
  await c.say(look(true))
  assert.equal(c.shut, 4000)
})

// ---------------------------------------------------------------- through a real socket
test('the local server: two windows meet, and another site stays out', { timeout: 20_000, skip: existsSync(new URL('../../site/dist/index.html', import.meta.url)) ? false : 'the site is not built' }, async () => {
  const port = 5400 + (process.pid % 500)
  const base = `http://localhost:${port}`
  const server = spawn(process.execPath, [fileURLToPath(new URL('local.ts', import.meta.url)), String(port)], { stdio: ['ignore', 'pipe', 'ignore'] })
  try {
    await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', no) })
    const { code } = (await (await fetch(`${base}/api/pair`, { method: 'POST', headers: { Origin: base } })).json()) as { code: string }
    const open = (origin: string, at = code) => {
      const heard: any[] = []
      const ws = new WebSocket(`ws://localhost:${port}/api/pair/${at}`, { headers: { Origin: origin } } as any)
      let wake = () => {}
      const p = { ws, heard, shut: 0, until: async (f: () => boolean) => { while (!f()) await new Promise<void>((ok) => { wake = ok }) } }
      ws.onmessage = (e) => { heard.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data as string)); wake() }
      ws.onclose = (e) => { p.shut = e.code; wake() }
      ws.onerror = () => {}
      return p
    }
    const a = open(base)
    await a.until(() => a.heard.length >= 1)
    const b = open(base)
    await a.until(() => a.heard.some((m) => m.here === true))
    const late = open(base)
    await late.until(() => late.shut > 0)
    const evil = open('https://evil.test')
    await evil.until(() => evil.shut > 0)
    assert.deepEqual([late.shut, evil.shut], [4009, 1006])
    b.ws.send('ping')
    b.ws.send(look(true))
    await a.until(() => a.heard.some((m) => m.t === 'look'))
    await b.until(() => b.heard.includes('pong'))
    b.ws.close(1000)
    await a.until(() => a.heard.some((m, i) => i > 2 && m.here === false))
    a.ws.close(1000)
  } finally {
    server.kill()
  }
})
