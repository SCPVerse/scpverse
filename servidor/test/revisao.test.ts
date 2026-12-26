// What the security review of 24/12/2026 found. Each one failed before its repair.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { KEYS, paid, SITE, tell, world } from './help.ts'

const admin = { Authorization: `Bearer ${KEYS.ADMIN_KEY}` }
/** Just enough of a page to run the desk's own script. */
async function openDesk(w: ReturnType<typeof world>) {
  const v = w.visitor()
  const html = await (await v.raw('GET', '/api/admin')).text()
  const code = /<script[^>]*>([\s\S]*)<\/script>/.exec(html)![1]
  const made = () => {
    const e: any = { textContent: '', value: '', hidden: false, dataset: {}, kids: [], append: (...k: unknown[]) => void e.kids.push(...k), replaceChildren: () => void (e.kids = []), setAttribute() {}, remove() {} }
    return e
  }
  const at = new Map<string, any>()
  const $ = (s: string) => at.get(s) ?? (at.set(s, made()), at.get(s))
  $('#in').hidden = true
  $('#k').value = KEYS.ADMIN_KEY
  const go = (path: string, init: RequestInit = {}) => v.raw(init.method ?? 'GET', path, { text: init.body as string | undefined, headers: init.headers as Record<string, string> })
  new Function('document', 'fetch', 'confirm', code)({ querySelector: $, querySelectorAll: () => [], createElement: made }, go, () => true)
  await $('#f').onsubmit({ preventDefault() {} })
  const words = (e: any): string => [e.textContent, ...e.kids.map(words)].join(' ')
  return { open: !$('#in').hidden, money: words($('#d')) }
}

test('a payment in a currency the browser does not know does not lock the owner out of the desk', async () => {
  const w = world()
  assert.equal((await tell(w, 'checkout.session.completed', paid('one', { currency: 'zzz' }))).status, 200)
  const d = await openDesk(w)
  assert.equal(d.open, true)
  assert.match(d.money, /10,00/)
})

test('an account erased while its payment arrives leaves the payment with nobody', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  const { code } = (await v.ask('POST', '/api/me/code')).body
  const prepare = w.db.prepare.bind(w.db)
  w.db.prepare = (sql) => {
    if (sql.startsWith('INSERT INTO donations')) w.db.db.exec('DELETE FROM accounts')
    return prepare(sql)
  }
  assert.equal((await tell(w, 'checkout.session.completed', paid('one', { client_reference_id: code }))).status, 200)
  assert.deepEqual(w.db.all('SELECT account FROM donations'), [{ account: null }])
})

test('a short SITE_SECRET opens no door, and the status says so', async () => {
  const v = world({ SITE_SECRET: 'curta' }).visitor()
  assert.deepEqual((await v.ask('GET', '/api/status')).body, { contact: false, turnstile: null, login: false, support: null, beta: true, pair: false })
  assert.equal((await v.ask('GET', '/api/auth/google?age=ok')).status, 503)
})

test('nothing is answered without encryption, except on the machine of who develops', async () => {
  const v = world().visitor()
  const r = await v.raw('GET', 'http://scpverse.test/api/admin?a=1')
  assert.deepEqual([r.status, r.headers.get('Location')], [308, `${SITE}/api/admin?a=1`])
  const p = await v.ask('POST', 'http://scpverse.test/api/admin/reports', { id: 1 }, { ...admin, Origin: 'http://scpverse.test' })
  assert.deepEqual([p.status, p.body.error], [403, 'insecure'])
  for (const h of ['localhost:8787', '127.0.0.1:8787']) assert.equal((await v.raw('GET', `http://${h}/api/status`)).status, 200, h)
})

test('a link on another site does not answer the question about age', async () => {
  const v = world().visitor()
  for (const s of ['cross-site', 'same-site']) {
    const r = await v.raw('GET', '/api/auth/google?age=ok', { headers: { 'Sec-Fetch-Site': s } })
    assert.deepEqual([r.headers.get('Location'), r.headers.getSetCookie()], [`${SITE}/#/mine`, []], s)
  }
  assert.match((await v.raw('GET', '/api/auth/google?age=ok', { headers: { 'Sec-Fetch-Site': 'same-origin' } })).headers.get('Location')!, /^https:\/\/accounts\.google\.com\//)
})

test('the file with everything kept has the donations taken off the wall too', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  w.db.db.exec("INSERT INTO donations SELECT 'm:aaaaaaaa', 'message', 1, '2027-01-19', 500, 'BRL', 'lamp', id, 1 FROM accounts")
  assert.deepEqual((await v.ask('GET', '/api/me')).body.account.medals, [])
  assert.deepEqual((await v.ask('GET', '/api/me/data')).body.donations, [{ day: '2027-01-19', value: 5, currency: 'BRL', medal: 'lamp', off_the_wall: true }])
})

test('the theory left in the armour of 5000 is not kept here', async () => {
  const w = world()
  const v = w.visitor()
  await v.signIn('1')
  await v.ask('PUT', '/api/progress', { rev: null, folder: { mine: { seen: {}, fav: [], notes: { '5000.why': 'segredo', '5031.end': 1 } }, extra: {} } })
  assert.deepEqual(JSON.parse(w.db.all('SELECT data FROM progress')[0].data as string).mine.notes, { '5031.end': 1 })
})

test('git refuses every file wrangler reads secrets from', () => {
  const lines = readFileSync(new URL('../.gitignore', import.meta.url), 'utf8').split(/\r?\n/)
  for (const l of ['.dev.vars*', '.env*']) assert.ok(lines.includes(l), l)
})
