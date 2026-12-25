import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { test } from 'node:test'
import { codesIn, newCode } from '../src/names.ts'
import { KEYS, SITE, world } from './help.ts'

const path = `/api/livepix/aviso/${createHmac('sha256', KEYS.SITE_SECRET).update('livepix').digest('hex').slice(0, 40)}`
const ID = '61021c7bdabe5e001225b65d'
const said = (id = ID, type = 'message', event = 'new', clientId = KEYS.LIVEPIX_CLIENT_ID) => ({ userId: 'u', clientId, event, resource: { id, reference: 'r', type } })
const outside = { Origin: null, 'CF-Connecting-IP': '192.0.2.1' }
const admin = { Authorization: `Bearer ${KEYS.ADMIN_KEY}` }
function setup(env = {}) {
  const w = world(env)
  const v = w.visitor()
  const messages: Record<string, unknown> = {}
  const add = (id: string, message: string, amount = 1000, currency = 'BRL') => (messages[id] = { id, proof: 'p', reference: 'r', username: 'Fulano de Tal', message, amount, fee: 53, coverFees: false, currency, flagged: false, createdAt: '2027-01-19T23:30:00-03:00' })
  w.answers['POST https://oauth.livepix.gg/oauth2/token'] = () => Response.json({ access_token: 'tok', expires_in: 3600 })
  w.answers['GET https://api.livepix.gg/v2/messages/'] = (c) => {
    const m = messages[c.url.split('/').pop()!]
    return m ? Response.json({ data: m }) : Response.json({ message: 'Message not found' }, { status: 404 })
  }
  w.answers['GET https://api.livepix.gg/v2/messages?'] = () => Response.json({ data: Object.values(messages) })
  return { w, v, add, call: (b: unknown, p = path) => w.visitor().ask('POST', p, b, outside) }
}

test('codes survive being typed by a person', () => {
  for (let i = 0; i < 300; i++) {
    const c = newCode()
    assert.ok(c.length <= 12 && /^[A-Z]+-[2-9]{2}-[A-Z][2-9]$/.test(c), c)
    for (const s of [c, c.toLowerCase(), c.replaceAll('-', ' '), c.replaceAll('-', ''), `oi! ${c}, valeu`]) assert.deepEqual(codesIn(s), [c], s)
  }
  assert.deepEqual(codesIn('Véga 27 k4'), ['VEGA-27-K4'])
  assert.deepEqual(codesIn('Olá! Ótimo conteúdo!'), [])
})

test('a donation with the code becomes a medal, once', async () => {
  const { w, v, add, call } = setup()
  await v.signIn('1')
  const { code } = (await v.ask('POST', '/api/me/code')).body
  assert.equal((await v.ask('POST', '/api/me/code')).body.code, code)
  add(ID, `boa! ${code.toLowerCase()}`)
  assert.equal((await call(said())).status, 200)
  for (let i = 0; i < 3; i++) assert.equal((await call(said())).body.repeated, true)
  assert.equal(w.db.all('SELECT * FROM donations').length, 1)
  assert.deepEqual((await v.ask('GET', '/api/me')).body.account.medals, [{ medal: 'lamp', day: '2027-01-19' }])
  assert.equal(w.calls.filter((c) => c.url.includes('oauth2/token')).length, 1)
  assert.equal(w.calls.filter((c) => c.url.includes('/v2/messages/')).length, 1, 'a repeated notice does not even ask')
  assert.match(w.calls.find((c) => c.url.includes('oauth.livepix'))!.body, /scope=messages%3Aread/)
  assert.equal(w.calls.find((c) => c.url.includes('/v2/messages/'))!.headers.get('Authorization'), 'Bearer tok')
})

test('two notices at the same instant write one donation', async () => {
  const { w, add, call } = setup()
  add(ID, '')
  assert.deepEqual((await Promise.all([call(said()), call(said()), call(said())])).map((r) => r.status), [200, 200, 200])
  assert.equal(w.db.all('SELECT * FROM donations').length, 1)
})

test('nobody else can announce a donation', async () => {
  const { w, add, call } = setup()
  add(ID, '')
  assert.equal((await call(said(), `/api/livepix/aviso/${'0'.repeat(40)}`)).status, 404)
  assert.equal((await call(said(ID, 'message', 'new', 'other'))).status, 403)
  assert.equal((await call(said('../../v2/account'))).status, 400)
  assert.equal((await call(said('61021c7bdabe5e0012250000'))).status, 502, 'LivePix does not know it')
  assert.equal((await call({ junk: 'x'.repeat(9000) })).status, 413)
  assert.equal((await w.visitor().ask('GET', path)).status, 200)
  assert.equal((await w.visitor().ask('GET', `/api/livepix/aviso/${'0'.repeat(40)}`)).status, 404)
  assert.equal((await call(said(ID, 'payment'))).body.ignored, true)
  assert.equal(w.db.all('SELECT * FROM donations').length, 0)
})

test('while LivePix is down the notice is not swallowed', async () => {
  const { w, add, call } = setup()
  add(ID, '')
  const ok = w.answers['GET https://api.livepix.gg/v2/messages/']
  w.answers['GET https://api.livepix.gg/v2/messages/'] = () => new Response('', { status: 500 })
  assert.equal((await call(said())).status, 502)
  w.answers['GET https://api.livepix.gg/v2/messages/'] = () => Response.json({ data: { id: ID, amount: '1000; DROP', currency: 'BRL', createdAt: 'x' } })
  assert.equal((await call(said())).status, 502)
  w.answers['GET https://api.livepix.gg/v2/messages/'] = ok
  assert.equal((await call(said())).status, 200)
  assert.equal(w.db.all('SELECT * FROM donations').length, 1)
})

test('the wall says nothing the person did not choose', async () => {
  const { w, v, add, call } = setup()
  await v.signIn('1')
  const { code } = (await v.ask('POST', '/api/me/code')).body
  add(ID, code, 2550)
  add('61021c7bdabe5e001225b600', 'sem código')
  await call(said())
  await call(said('61021c7bdabe5e001225b600'))
  const board = async () => (await v.ask('GET', '/api/support')).body
  const quiet = { nome: null, valor: null, data: '2027-01-19', medalha: 'lamp' }
  assert.deepEqual(await board(), { total: 2, doadores: [quiet, quiet] })
  assert.ok(!JSON.stringify(w.db.all('SELECT * FROM donations')).includes('Fulano'), 'the payer name is not even kept')
  const mine = async () => (await board()).doadores.filter((d: any) => d.nome || d.valor)
  await v.ask('POST', '/api/me/wall', { show: 'codename', value: true })
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  assert.deepEqual(await mine(), [{ ...quiet, nome: codename, valor: 25.5 }])
  // a name typed by the person waits for the owner
  await v.ask('POST', '/api/me/wall', { show: 'name', name: '  Zé   da Luz ' })
  assert.deepEqual(await mine(), [])
  const wait = (await v.ask('GET', '/api/admin/donations', undefined, admin)).body.names
  assert.deepEqual(wait, [{ codename, name: 'Zé da Luz' }])
  await v.ask('POST', '/api/me/wall', { show: 'name', name: 'Outro' })
  assert.equal((await v.ask('POST', '/api/admin/donations', { codename, name: 'Zé da Luz', ok: true }, admin)).status, 409, 'approved one name, another was there')
  assert.equal((await v.ask('POST', '/api/admin/donations', { codename, name: 'Outro', ok: true }, admin)).status, 200)
  assert.equal((await mine())[0].nome, 'Outro')
  await v.ask('POST', '/api/me/wall', { show: 'name', name: 'Palavrão' })
  assert.deepEqual(await mine(), [], 'a new name waits again')
  assert.equal((await v.ask('POST', '/api/me/wall', { show: 'name', name: 'x'.repeat(29) })).status, 400)
  await v.ask('DELETE', '/api/me', { confirm: true })
  assert.deepEqual(await board(), { total: 2, doadores: [quiet, quiet] })
})

test('first month, subscriptions and twelve months', async () => {
  const { w, v, add, call } = setup({ SUPPORT_OPENED: '2027-01-05' })
  add(ID, '')
  await call(said())
  assert.equal(w.db.all('SELECT medal FROM donations')[0].medal, 'door')
  const S = '61021c7bdabe5e001225b700'
  let months = 1
  w.answers['GET https://api.livepix.gg/v2/subscriptions/'] = () => Response.json({ data: { id: S, subscriber: 'fulano', months, currency: 'BRL', amount: 1000, recurrence: 'monthly', status: 'active', updatedAt: new Date(w.time).toISOString() } })
  await call(said(S, 'subscription'))
  await call(said(S, 'subscription'))
  await v.signIn('1')
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  assert.equal((await v.ask('POST', '/api/admin/donations', { id: `s:${S}:1`, codename: 'Ninguem-1' }, admin)).status, 404)
  assert.equal((await v.ask('POST', '/api/admin/donations', { id: `s:${S}:1`, codename }, admin)).status, 200)
  w.time += 365 * 86_400_000
  months = 12
  await call(said(S, 'subscription'))
  await v.signIn('1')
  assert.deepEqual((await v.ask('GET', '/api/me')).body.account.medals.map((m: any) => m.medal), ['year', 'watch'], 'linked by hand once, the next months follow')
  assert.equal((await call(said(S, 'subscription', 'cancelled'))).body.ignored, true)
  await v.ask('POST', '/api/admin/donations', { id: `s:${S}:1`, removed: true }, admin)
  assert.equal((await v.ask('GET', '/api/support')).body.total, 2)
})

test('the owner turns the notice on, and fetches what was lost', async () => {
  const { w, v, add } = setup()
  const hooks = [{ id: 'old', url: `https://old.test/api/livepix/aviso/${'1'.repeat(40)}` }, { id: 'other', url: 'https://other.test/x' }]
  w.answers['GET https://api.livepix.gg/v2/webhooks'] = () => Response.json({ data: hooks })
  w.answers['DELETE https://api.livepix.gg/v2/webhooks/old'] = () => new Response(null, { status: 204 })
  w.answers['POST https://api.livepix.gg/v2/webhooks'] = (c) => (hooks.push({ id: 'new', ...JSON.parse(c.body) }), Response.json({ data: { id: 'new' } }, { status: 201 }))
  assert.equal((await v.ask('POST', '/api/admin/livepix', { action: 'connect' })).status, 403)
  assert.deepEqual((await v.ask('POST', '/api/admin/livepix', { action: 'connect' }, admin)).body, { ok: true, already: false })
  assert.equal(hooks[2].url, SITE + path)
  assert.deepEqual(w.calls.filter((c) => c.method === 'DELETE').map((c) => c.url), ['https://api.livepix.gg/v2/webhooks/old'])
  assert.equal((await v.ask('POST', '/api/admin/livepix', { action: 'connect' }, admin)).body.already, true)
  add(ID, '')
  add('61021c7bdabe5e001225b600', '')
  assert.equal((await v.ask('POST', '/api/admin/livepix', { action: 'fetch' }, admin)).body.added, 2)
  assert.equal((await v.ask('POST', '/api/admin/livepix', { action: 'fetch' }, admin)).body.added, 0)
})
