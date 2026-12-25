import assert from 'node:assert/strict'
import { test } from 'node:test'
import { codesIn, newCode } from '../src/names.ts'
import { KEYS, month, paid, stripe, tell, world } from './help.ts'

const admin = { Authorization: `Bearer ${KEYS.ADMIN_KEY}` }
const ONCE = 'checkout.session.completed'
const rows = (w: ReturnType<typeof world>) => w.db.all('SELECT * FROM donations ORDER BY id')
async function person(w: ReturnType<typeof world>, sub = '1') {
  const v = w.visitor()
  await v.signIn(sub)
  return { v, code: (await v.ask('POST', '/api/me/code')).body.code as string, medals: async () => (await v.ask('GET', '/api/me')).body.account.medals.map((m: any) => m.medal) }
}

test('codes survive being typed by a person, and fit in a Stripe link', () => {
  for (let i = 0; i < 300; i++) {
    const c = newCode()
    assert.ok(c.length <= 12 && /^[A-Z]+-[2-9]{2}-[A-Z][2-9]$/.test(c), c)
    assert.match(c, /^[A-Za-z0-9_-]+$/)
    for (const s of [c, c.toLowerCase(), c.replaceAll('-', ' '), c.replaceAll('-', ''), `oi! ${c}, valeu`]) assert.deepEqual(codesIn(s), [c], s)
  }
  assert.deepEqual(codesIn('Véga 27 k4'), ['VEGA-27-K4'])
  assert.deepEqual(codesIn('Olá! Ótimo conteúdo!'), [])
})

test('a payment with the code in the link becomes a medal, once', async () => {
  const w = world()
  const { v, code } = await person(w)
  assert.equal((await v.ask('POST', '/api/me/code')).body.code, code)
  // 23h30 of the 19th in Brasília is already the 20th in London
  w.time = Date.parse('2027-01-20T02:30:00Z')
  assert.deepEqual((await tell(w, ONCE, paid('one', { client_reference_id: code }))).body, { ok: true, repeated: false })
  for (let i = 0; i < 3; i++) assert.equal((await tell(w, ONCE, paid('one', { client_reference_id: code }))).body.repeated, true)
  assert.equal(rows(w).length, 1)
  assert.deepEqual((await v.ask('GET', '/api/me')).body.account.medals, [{ medal: 'lamp', day: '2027-01-19' }])
  assert.equal(w.calls.filter((c) => c.url.includes('stripe')).length, 0, 'nobody is asked anything: the signature is the proof')
  assert.ok(!/Fulano|example\.com/.test(JSON.stringify(w.db.all('SELECT * FROM donations'))), 'neither the name nor the e-mail of who paid is kept')
})

test('two notices at the same instant write one payment', async () => {
  const w = world()
  assert.deepEqual((await Promise.all([1, 2, 3].map(() => tell(w, ONCE, paid('one'))))).map((r) => r.status), [200, 200, 200])
  assert.equal(rows(w).length, 1)
})

test('nobody else can announce a payment', async () => {
  const w = world()
  const bad = async (o: Parameters<typeof stripe>[3], h: Record<string, string | null> = {}) => {
    const s = stripe(w, ONCE, paid('one'), o)
    return (await w.visitor().raw('POST', '/api/stripe', { text: s.text, headers: { ...s.headers, ...h } })).status
  }
  assert.equal(await bad({ secret: 'whsec_of-somebody-else' }), 400)
  assert.equal(await bad({}, { 'Stripe-Signature': null }), 400)
  assert.equal(await bad({}, { 'Stripe-Signature': 't=1,v1=' }), 400)
  assert.equal(await bad({ at: w.time - 6 * 60_000 }), 400, 'an old notice cannot be played again')
  assert.equal(await bad({ at: w.time + 6 * 60_000 }), 400)
  const s = stripe(w, ONCE, paid('one'))
  assert.equal((await w.visitor().raw('POST', '/api/stripe', { text: s.text.replace('1000', '9000'), headers: s.headers })).status, 400, 'one digit changed')
  assert.equal((await w.visitor().raw('POST', '/api/stripe', { text: s.text, headers: { ...s.headers, 'Stripe-Signature': s.headers['Stripe-Signature'].replace('v1=', 'v0=') } })).status, 400, 'only v1 counts')
  assert.equal((await w.visitor().raw('POST', '/api/stripe', { text: 'x'.repeat(600_000), headers: s.headers })).status, 413)
  assert.equal(rows(w).length, 0)
  assert.equal(await bad({ extra: `v1=${'a'.repeat(64)},` }), 200, 'two signatures while the secret is being changed: one is enough')
  assert.equal(rows(w).length, 1)
})

test('only real money that has arrived is written', async () => {
  const w = world()
  const none = async (...a: any[]) => assert.deepEqual((await (tell as any)(w, ...a)).body, { ok: true, ignored: true }, JSON.stringify(a).slice(0, 90))
  await none(ONCE, paid('test'), { live: false })
  await none(ONCE, paid('slow', { payment_status: 'unpaid' }))
  await none(ONCE, paid('free', { amount_total: 0 }))
  await none('checkout.session.expired', paid('gone'))
  await none('customer.created', { id: 'cus_1' })
  await none('invoice.paid', { id: 'in_1', amount_paid: 1000, currency: 'brl', parent: null })
  assert.equal((await tell(w, ONCE, paid('odd', { amount_total: '1000; DROP' }))).status, 400)
  assert.equal((await tell(w, ONCE, paid('odd', { currency: 'reais' }))).status, 400)
  assert.equal(rows(w).length, 0)
  assert.equal((await tell(w, 'checkout.session.async_payment_succeeded', paid('slow'))).status, 200)
  assert.equal(rows(w).length, 1)
})

test('a currency with no cents is not worth a hundred times less', async () => {
  const w = world()
  await tell(w, ONCE, paid('yen', { amount_total: 1500, currency: 'jpy' }))
  await tell(w, ONCE, paid('euro', { amount_total: 1500, currency: 'eur' }))
  assert.deepEqual(rows(w).map((r) => [r.currency, r.amount]), [['EUR', 1500], ['JPY', 150_000]])
})

test('money given back takes the medal and the plate away', async () => {
  const w = world()
  const { code, medals, v } = await person(w)
  await tell(w, ONCE, paid('one', { client_reference_id: code }))
  assert.deepEqual(await medals(), ['lamp'])
  await tell(w, 'charge.refunded', { id: 'ch_1', payment_intent: 'pi_one', refunded: false })
  assert.deepEqual(await medals(), ['lamp'], 'a part given back changes nothing')
  await tell(w, 'charge.refunded', { id: 'ch_1', payment_intent: 'pi_one', refunded: true })
  assert.deepEqual(await medals(), [])
  assert.equal((await v.ask('GET', '/api/support')).body.total, 0)
})

test('the wall says nothing the person did not choose', async () => {
  const w = world()
  const { v, code } = await person(w)
  await tell(w, ONCE, paid('one', { client_reference_id: code, amount_total: 2550 }))
  await tell(w, ONCE, paid('two'))
  const board = async () => (await v.ask('GET', '/api/support')).body
  const quiet = { nome: null, valor: null, data: '2027-01-20', medalha: 'lamp' }
  assert.deepEqual(await board(), { total: 2, doadores: [quiet, quiet] })
  const mine = async () => (await board()).doadores.filter((d: any) => d.nome || d.valor)
  assert.deepEqual((await v.ask('POST', '/api/me/wall', { show: 'codename', value: true })).body, { wall: { show: 'codename', value: true } })
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  assert.deepEqual(await mine(), [{ ...quiet, nome: codename, valor: 25.5 }])
  // nothing a person types is shown to others
  assert.equal((await v.ask('POST', '/api/me/wall', { show: 'name', name: 'Zé da Luz' })).status, 400)
  await v.ask('DELETE', '/api/me', { confirm: true })
  assert.deepEqual(await board(), { total: 2, doadores: [quiet, quiet] })
})

test('the first month opens the First Door', async () => {
  const w = world({ SUPPORT_OPENED: '2027-01-05' })
  await tell(w, ONCE, paid('one'))
  w.time += 40 * 86_400_000
  await tell(w, ONCE, paid('two'))
  assert.deepEqual(w.db.all('SELECT medal FROM donations ORDER BY at').map((r) => r.medal), ['door', 'lamp'])
})

test('a subscription finds its owner whichever notice comes first, and the twelfth month is a year', async () => {
  for (const first of ['money', 'code']) {
    const w = world()
    const { code, medals } = await person(w)
    const link = () => tell(w, ONCE, paid('sub', { mode: 'subscription', subscription: 'sub_1', payment_intent: null, client_reference_id: code }))
    if (first === 'code') await link()
    await tell(w, 'invoice.paid', month('sub_1', 'm1'))
    if (first === 'money') await link()
    assert.deepEqual(await medals(), ['watch'], first)
    for (let i = 2; i <= 12; i++) {
      w.time += 1000
      await tell(w, 'invoice.paid', month('sub_1', `m${i}`))
      await tell(w, 'invoice.paid', month('sub_1', `m${i}`))
    }
    assert.deepEqual(await medals(), ['year', ...Array(11).fill('watch')], first)
    await tell(w, 'invoice.paid', month('sub_10', 'x'))
    assert.equal((await medals()).length, 12, 'another subscription that starts the same way')
  }
})

test('a subscription linked by hand once keeps its owner, also in the older shape of the notice', async () => {
  const w = world()
  const { v, medals } = await person(w)
  const { codename } = (await v.ask('GET', '/api/me')).body.account
  await tell(w, 'invoice.paid', month('sub_1', 'm1', { parent: undefined, subscription: 'sub_1' }))
  const id = 's:sub_1:in_m1'
  assert.equal((await v.ask('POST', '/api/admin/donations', { id, codename: 'Ninguem-1' }, admin)).status, 404)
  assert.equal((await v.ask('POST', '/api/admin/donations', { id, codename }, admin)).status, 200)
  await tell(w, 'invoice.paid', month('sub_1', 'm2'))
  assert.deepEqual(await medals(), ['watch', 'watch'])
  await v.ask('POST', '/api/admin/donations', { id, codename: null }, admin)
  await tell(w, 'invoice.paid', month('sub_1', 'm3'))
  assert.equal((await medals()).length, 1, 'taken off by hand: the next months go to nobody')
})

test('the site only learns about links that are real', async () => {
  const open = async (env: object) => (await world(env).visitor().ask('GET', '/api/status')).body.support
  assert.deepEqual(await open({}), { once: KEYS.SUPPORT_LINK, monthly: KEYS.SUPPORT_LINK_MONTHLY })
  assert.deepEqual(await open({ SUPPORT_LINK_MONTHLY: '' }), { once: KEYS.SUPPORT_LINK, monthly: null })
  for (const bad of ['', 'javascript:alert(1)', 'https://buy.stripe.com.evil.test/abcd', 'http://buy.stripe.com/abcd', 'https://buy.stripe.com/a"b']) assert.equal(await open({ SUPPORT_LINK: bad }), null, bad)
  assert.equal(await open({ STRIPE_WEBHOOK_SECRET: undefined }), null)
  assert.equal((await world({ STRIPE_WEBHOOK_SECRET: undefined }).visitor().ask('POST', '/api/stripe', {})).status, 503)
})
