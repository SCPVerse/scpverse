// Support for the project, through payment links made in the Stripe panel. Stripe tells us when one is paid and signs what it
// says, so the signature is the proof and no key that moves money lives here. The person's code travels inside the link.
// What Stripe sends has the payer's name and e-mail in it: neither is kept.
import { hmac, same } from './crypto.ts'
import { Fail, json, readText } from './http.ts'
import { secretOk } from './limits.ts'
import { codesIn } from './names.ts'
import { SLIP_LIFE } from './slips.ts'
import { DAY, HOUR, MIN, type Ctx, type Statement } from './types.ts'

export const MEDALS = ['lamp', 'door', 'watch', 'year']
const link = (v?: string): string | null => (v && /^https:\/\/(buy|donate)\.stripe\.com\/[\w/]{4,80}$/.test(v) ? v : null)
/** Where people can support, or null while it is closed. The links are public; the secret only checks what Stripe says. */
export function supportOpen(c: Ctx): { once: string; monthly: string | null } | null {
  const once = link(c.env.SUPPORT_LINK)
  return once && c.env.STRIPE_WEBHOOK_SECRET && secretOk(c) ? { once, monthly: link(c.env.SUPPORT_LINK_MONTHLY) } : null
}

/** docs.stripe.com/webhooks: HMAC of "time.body", any of the v1 entries may match (there are two while a secret is being
 *  changed), and a notice older than five minutes is refused, so an old one cannot be played again. */
async function signed(c: Ctx, body: string): Promise<boolean> {
  const parts = (c.req.headers.get('Stripe-Signature') ?? '').split(',').slice(0, 20).map((p) => p.trim().split('='))
  const t = parts.find(([k]) => k === 't')?.[1] ?? ''
  if (!/^\d{10}$/.test(t) || Math.abs(c.now() / 1000 - Number(t)) > 300) return false
  const right = await hmac(c.env.STRIPE_WEBHOOK_SECRET!, `${t}.${body}`)
  let ok = false
  for (const [k, v] of parts) if (k === 'v1' && v && (await same(v, right))) ok = true
  return ok
}

/** Money comes in the smallest unit, and these have no cents (docs.stripe.com/currencies). Everything is kept in hundredths. */
const WHOLE = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'])
type Thing = Record<string, any>
const ID = /^[a-z]{2,8}_[A-Za-z0-9_]{1,120}$/
const idOf = (v: unknown): string | null => {
  const s = typeof v === 'string' ? v : (v as Thing | null)?.id
  return typeof s === 'string' && ID.test(s) ? s : null
}

/** How one payment is written, with its owner, in one go. The same number twice changes nothing. */
function row(c: Ctx, id: string, kind: string, when: number, amount: unknown, cur: unknown, medal: string | null, owner: [string, string]): Statement {
  const currency = String(cur).toUpperCase()
  if (!Number.isSafeInteger(amount) || (amount as number) <= 0 || !Number.isFinite(when) || !/^[A-Z]{3}$/.test(currency)) throw new Fail(400, 'bad_field', { field: 'amount' })
  const first = Date.parse(c.env.SUPPORT_OPENED ?? '')
  const early = Number.isFinite(first) && when >= first && when < first + 31 * DAY
  // the day is the one on the calendar of who keeps the books (Brasília, three hours behind)
  const day = new Date(when - 3 * HOUR).toISOString().slice(0, 10)
  // the account is looked up while writing: whoever has just erased theirs leaves the payment with nobody
  return c.db.prepare(`INSERT INTO donations (id, kind, at, day, amount, currency, medal, account) VALUES (?, ?, ?, ?, ?, ?, ?, (${owner[0]})) ON CONFLICT (id) DO NOTHING`).bind(id, kind, when, day, (amount as number) * (WHOLE.has(currency) ? 100 : 1), currency, medal ?? (early ? 'door' : 'lamp'), owner[1])
}

/** Everything of one subscription: `s:sub_1:in_7`. */
export const monthsOf = (id: string): string | null => /^s:([^:]+):/.exec(id)?.[1] ?? null
const range = (sub: string): [string, string] => [`s:${sub}:`, `s:${sub};`]
/** From now on the months of this subscription belong to whoever `find` finds, and so do those already written with nobody. */
export const follow = (c: Ctx, sub: string, find: string, value: string): Statement[] => [
  c.db.prepare(`INSERT INTO monthly (id, account) SELECT ?1, a.id FROM accounts a WHERE a.${find} = ?2 ON CONFLICT (id) DO UPDATE SET account = excluded.account`).bind(sub, value),
  c.db.prepare('UPDATE donations SET account = (SELECT account FROM monthly WHERE id = ?1) WHERE id >= ?2 AND id < ?3 AND account IS NULL').bind(sub, ...range(sub)),
]

export async function notice(c: Ctx): Promise<Response> {
  if (!c.env.STRIPE_WEBHOOK_SECRET) throw new Fail(503, 'closed')
  // the signature covers the body exactly as it came, so it is checked before anybody reads it
  const raw = await readText(c.req, 512_000)
  if (!(await signed(c, raw))) throw new Fail(400, 'bad_signature')
  let e: Thing
  try {
    e = JSON.parse(raw)
  } catch {
    throw new Fail(400, 'bad_json')
  }
  const o: Thing = e?.data?.object ?? {}
  const pass = () => json({ ok: true, ignored: true })
  if (e.livemode !== true) return pass()
  const when = Number(e.created) * 1000
  const done = async (list: Statement[]) => {
    const r = await c.db.batch(list)
    c.memo.delete('board')
    return json({ ok: true, repeated: !r[0].meta.changes })
  }
  const code = codesIn(typeof o.client_reference_id === 'string' ? o.client_reference_id.slice(0, 200) : '')[0] ?? ''

  if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') {
    if (o.mode === 'subscription') {
      // the money of each month arrives by invoice.paid, before or after this; here only comes whose it is
      const sub = idOf(o.subscription)
      return sub && code ? done(follow(c, sub, 'code', code)) : pass()
    }
    // a way of paying that takes days first says "completed" and only later "succeeded"
    if (o.mode !== 'payment' || o.payment_status !== 'paid' || !o.amount_total) return pass()
    const id = idOf(o.payment_intent) ?? idOf(o.id)
    if (!id) throw new Fail(400, 'bad_field', { field: 'id' })
    return done([row(c, `p:${id}`, 'once', when, o.amount_total, o.currency, null, ['SELECT id FROM accounts WHERE code = ?', code])])
  }
  if (e.type === 'invoice.paid') {
    const sub = idOf(o.parent?.subscription_details?.subscription ?? o.subscription)
    const id = idOf(o.id)
    if (!sub || !id || !o.amount_paid) return pass()
    const n = await c.db.prepare('SELECT COUNT(*) AS n FROM donations WHERE id >= ? AND id < ? AND id <> ?').bind(...range(sub), `s:${sub}:${id}`).first<{ n: number }>()
    return done([row(c, `s:${sub}:${id}`, 'monthly', when, o.amount_paid, o.currency, (n?.n ?? 0) >= 11 ? 'year' : 'watch', ['SELECT account FROM monthly WHERE id = ?', sub])])
  }
  // money given back leaves the wall and the medals
  if (e.type === 'charge.refunded' && o.refunded === true && idOf(o.payment_intent)) return done([c.db.prepare('UPDATE donations SET removed = 1 WHERE id = ?').bind(`p:${idOf(o.payment_intent)}`)])
  return pass()
}

interface Plate { day: string; amount: number; currency: string; medal: string; wall: string | null; wall_value: number | null; codename: string | null }
/** The public wall, in the shape of `Doador` in site/src/data/support.ts. Nobody's name shows unless that person chose it. */
export async function board(c: Ctx): Promise<Response> {
  let b = c.memo.get('board')
  if (!b || b.until <= c.now()) {
    const [list, n] = await Promise.all([
      c.db.prepare('SELECT d.day, d.amount, d.currency, d.medal, a.wall, a.wall_value, a.codename FROM donations d LEFT JOIN accounts a ON a.id = d.account WHERE d.removed = 0 ORDER BY d.at DESC LIMIT 300').all<Plate>(),
      c.db.prepare('SELECT COUNT(*) AS n FROM donations WHERE removed = 0').first<{ n: number }>(),
    ])
    const doadores = list.results.map((p) => ({
      nome: p.wall === 'codename' ? p.codename : null,
      valor: p.wall_value && p.currency === 'BRL' ? p.amount / 100 : null,
      data: p.day,
      medalha: p.medal,
    }))
    b = { v: { total: n?.n ?? 0, doadores }, until: c.now() + MIN }
    c.memo.set('board', b)
  }
  return json(b.v, 200, { 'Cache-Control': 'public, max-age=60' })
}

/** Kept here so index.ts can purge: how long things live. */
export const purge = async (c: Ctx): Promise<void> => {
  const now = c.now()
  await c.db.batch([
    // two minutes of grace: the vigil counts by these rows who was watching a moment ago (vigil.ts)
    c.db.prepare('DELETE FROM limits WHERE until <= ?').bind(now - 2 * MIN),
    c.db.prepare('DELETE FROM presence WHERE until <= ?').bind(now),
    c.db.prepare('DELETE FROM sessions WHERE until <= ?').bind(now),
    c.db.prepare('DELETE FROM day_keys WHERE day < ?').bind(new Date(now).toISOString().slice(0, 10)),
    // a report lives for a year (the privacy page says so)
    c.db.prepare('DELETE FROM reports WHERE at <= ?').bind(now - 365 * 24 * HOUR),
    c.db.prepare('DELETE FROM slips WHERE at <= ?').bind(now - SLIP_LIFE),
  ])
}
