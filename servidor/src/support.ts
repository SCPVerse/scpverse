// Donations. LivePix calls us with only a number and no signature, so its call proves nothing: we ask LivePix itself
// what that number is, write it down once, and answer 200 only after it is written. No payer name or message is kept.
import { hmac, same } from './crypto.ts'
import { Fail, json, readJson } from './http.ts'
import { secretOk } from './limits.ts'
import { codesIn } from './names.ts'
import { DAY, HOUR, MIN, type Ctx, type Statement } from './types.ts'

const API = 'https://api.livepix.gg'
export const MEDALS = ['lamp', 'door', 'watch', 'year']
export const supportOpen = (c: Ctx): boolean => !!(c.env.LIVEPIX_CLIENT_ID && c.env.LIVEPIX_CLIENT_SECRET && secretOk(c))
export const NOTICE = '/api/livepix/aviso/'
/** The address LivePix calls has a part nobody can guess, made from the secret. */
export const noticeUrl = async (c: Ctx): Promise<string> => `${c.url.origin}${NOTICE}${(await hmac(c.env.SITE_SECRET!, 'livepix')).slice(0, 40)}`

/** One token serves until it is about to expire: LivePix suspends accounts that ask for too many. */
async function token(c: Ctx): Promise<string> {
  const had = c.memo.get('livepix')
  if (had && had.until > c.now()) return had.v as string
  const res = await c.fetch('https://oauth.livepix.gg/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: c.env.LIVEPIX_CLIENT_ID!, client_secret: c.env.LIVEPIX_CLIENT_SECRET!, scope: 'messages:read subscriptions:read webhooks' }).toString(),
    signal: AbortSignal.timeout(8000),
  })
  const t = res.ok ? ((await res.json()) as { access_token?: string; expires_in?: number }) : {}
  if (!t.access_token) throw new Fail(502, 'livepix')
  c.memo.set('livepix', { v: t.access_token, until: c.now() + Math.max(60, (t.expires_in ?? 3600) - 120) * 1000 })
  return t.access_token
}
export async function livepix<T>(c: Ctx, path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await c.fetch(API + path, {
      method,
      headers: { Authorization: `Bearer ${await token(c)}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new Fail(502, 'livepix')
  }
  if (res.status === 401) c.memo.delete('livepix')
  if (!res.ok) throw new Fail(502, 'livepix', { livepix: res.status })
  if (res.status === 204) return undefined as T
  return ((await res.json()) as { data: T }).data
}

export interface Message { id: string; message?: string; amount: number; currency: string; createdAt: string }
interface Sub { id: string; months: number; amount: number; currency: string; updatedAt: string }

/** How one donation is written, with its owner, in one go. The same number twice changes nothing. */
function row(c: Ctx, id: string, kind: string, at: string, amount: number, currency: string, medal: string | null, account: string | null): Statement {
  const when = Date.parse(at)
  if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isFinite(when) || !/^[A-Z0-9]{2,10}$/.test(currency)) throw new Fail(502, 'livepix')
  const day = /^\d{4}-\d\d-\d\d/.exec(at)?.[0] ?? new Date(when).toISOString().slice(0, 10)
  const first = Date.parse(c.env.SUPPORT_OPENED ?? '')
  const early = Number.isFinite(first) && when >= first && when < first + 31 * DAY
  // the account is looked up again while writing: whoever has just erased theirs leaves the donation with nobody
  return c.db.prepare('INSERT INTO donations (id, kind, at, day, amount, currency, medal, account) VALUES (?, ?, ?, ?, ?, ?, ?, (SELECT id FROM accounts WHERE id = ?)) ON CONFLICT (id) DO NOTHING').bind(id, kind, when, day, amount, currency, medal ?? (early ? 'door' : 'lamp'), account)
}
/** Up to a hundred messages at once. The free plan counts how many times one request talks to the database, so the number of
 *  questions does not grow with the number of donations. One that cannot be read does not hold back the others. */
export async function keepMessages(c: Ctx, list: Message[]): Promise<{ added: number; odd: number }> {
  const good = list.slice(0, 100).filter((m) => typeof m?.id === 'string' && /^[\w-]{8,64}$/.test(m.id))
  const wanted = good.map((m) => codesIn(typeof m.message === 'string' ? m.message.slice(0, 500) : ''))
  const all = [...new Set(wanted.flat())]
  const owners = new Map<string, string>()
  for (let i = 0; i < all.length; i += 90) {
    const some = all.slice(i, i + 90)
    const { results } = await c.db.prepare(`SELECT id, code FROM accounts WHERE code IN (${some.map(() => '?').join(', ')})`).bind(...some).all<{ id: string; code: string }>()
    results.forEach((a) => owners.set(a.code, a.id))
  }
  const rows: Statement[] = []
  good.forEach((m, i) => {
    try {
      rows.push(row(c, `m:${m.id}`, 'message', m.createdAt, m.amount, m.currency, null, wanted[i].map((k) => owners.get(k)).find(Boolean) ?? null))
    } catch (e) {
      if (!(e instanceof Fail)) throw e
    }
  })
  const done = rows.length ? await c.db.batch(rows) : []
  c.memo.delete('board')
  return { added: done.filter((r) => r.meta.changes > 0).length, odd: list.length - rows.length }
}

export async function notice(c: Ctx, key: string): Promise<Response> {
  if (!supportOpen(c)) throw new Fail(503, 'closed')
  if (!(await same(`${c.url.origin}${NOTICE}${key}`, await noticeUrl(c)))) throw new Fail(404, 'not_found')
  // LivePix may look at the address before accepting it
  if (c.req.method === 'GET') return json({ ok: true })
  const b = await readJson(c.req, 8000, true)
  const r = (b.resource ?? {}) as { id?: unknown; type?: unknown }
  if (b.clientId !== c.env.LIVEPIX_CLIENT_ID) throw new Fail(403, 'other_client')
  // "payment" repeats what "message" already says, and a cancelled subscription takes nobody's medal away
  if (b.event !== 'new' || (r.type !== 'message' && r.type !== 'subscription')) return json({ ok: true, ignored: true })
  if (typeof r.id !== 'string' || !/^[\w-]{8,64}$/.test(r.id)) throw new Fail(400, 'bad_field', { field: 'id' })
  if (r.type === 'message') {
    if (await c.db.prepare('SELECT 1 AS x FROM donations WHERE id = ?').bind(`m:${r.id}`).first()) return json({ ok: true, repeated: true })
    const m = await livepix<Message>(c, `/v2/messages/${r.id}`)
    if (m?.id !== r.id) throw new Fail(502, 'livepix')
    const { added, odd } = await keepMessages(c, [m])
    // not written: LivePix has to hear that it did not work, and call again
    if (odd) throw new Fail(502, 'livepix')
    return json({ ok: true, repeated: !added })
  }
  // a renewal arrives with the same number: the month tells one payment from the next. There is no message, so no code:
  // the owner links these by hand, and once linked the next months follow
  const s = await livepix<Sub>(c, `/v2/subscriptions/${r.id}`)
  if (s?.id !== r.id || !Number.isSafeInteger(s.months)) throw new Fail(502, 'livepix')
  const last = await c.db.prepare('SELECT account FROM donations WHERE id >= ? AND id < ? AND account IS NOT NULL ORDER BY at DESC LIMIT 1').bind(`s:${r.id}:`, `s:${r.id};`).first<{ account: string }>()
  const { meta } = await row(c, `s:${r.id}:${s.months}`, 'subscription', s.updatedAt, s.amount, s.currency, s.months >= 12 ? 'year' : 'watch', last?.account ?? null).run()
  c.memo.delete('board')
  return json({ ok: true, repeated: !meta.changes })
}

interface Plate { day: string; amount: number; currency: string; medal: string; wall: string | null; wall_name: string | null; wall_ok: number | null; wall_value: number | null; codename: string | null }
/** The public wall, in the shape of `Doador` in site/src/data/support.ts. Nobody's name shows unless that person chose it. */
export async function board(c: Ctx): Promise<Response> {
  let b = c.memo.get('board')
  if (!b || b.until <= c.now()) {
    const [list, n] = await Promise.all([
      c.db.prepare('SELECT d.day, d.amount, d.currency, d.medal, a.wall, a.wall_name, a.wall_ok, a.wall_value, a.codename FROM donations d LEFT JOIN accounts a ON a.id = d.account WHERE d.removed = 0 ORDER BY d.at DESC LIMIT 300').all<Plate>(),
      c.db.prepare('SELECT COUNT(*) AS n FROM donations WHERE removed = 0').first<{ n: number }>(),
    ])
    const doadores = list.results.map((p) => ({
      nome: p.wall === 'codename' ? p.codename : p.wall === 'name' && p.wall_ok ? p.wall_name : null,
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
    c.db.prepare('DELETE FROM limits WHERE until <= ?').bind(now),
    c.db.prepare('DELETE FROM presence WHERE until <= ?').bind(now),
    c.db.prepare('DELETE FROM sessions WHERE until <= ?').bind(now),
    // a report lives for a year (privacidade.md says so)
    c.db.prepare('DELETE FROM reports WHERE at <= ?').bind(now - 365 * 24 * HOUR),
  ])
}
