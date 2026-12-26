// What a person can see, take away and erase.
import { need, signOff, who, type Account } from './auth.ts'
import { badgeOf } from './badge.ts'
import { Fail, json, ownPage, readJson } from './http.ts'
import { take } from './limits.ts'
import { newCode } from './names.ts'
import { kept } from './progress.ts'
import { DAY, HOUR, type Ctx, type Statement } from './types.ts'

const iso = (ms: number) => new Date(ms).toISOString()
interface Gift { day: string; amount: number; currency: string; medal: string; removed: number }
const giftsOf = (c: Ctx, id: string): Statement => c.db.prepare('SELECT day, amount, currency, medal, removed FROM donations WHERE account = ? ORDER BY at DESC').bind(id)
const gifts = async (c: Ctx, id: string) => (await giftsOf(c, id).all<Gift>()).results
/** Every count against abuse that has the number of an account in its name: each `take(c, '…', …, a.id)` of the server. */
export const COUNTED = ['vote', 'wall', 'export', 'drop', 'sector']
const counted = (id: string): string[] => COUNTED.map((k) => `${k}:${id}`)
const marks = COUNTED.map(() => '?').join(', ')
const wallOf = (a: Account) => ({ show: a.wall, value: !!a.wall_value })

export async function me(c: Ctx): Promise<Response> {
  const a = await who(c)
  if (!a) return json({ account: null })
  const [list, badge] = await Promise.all([gifts(c, a.id), badgeOf(c, a)])
  return json({ account: { codename: a.codename, since: iso(a.created), code: a.code, medals: list.filter((g) => !g.removed).map((g) => ({ medal: g.medal, day: g.day })), wall: wallOf(a), ...badge } })
}

/** The code that goes in the support link, and that proves by letter whose account it is. One each, made when first asked. */
export async function code(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  for (let i = 0; i < 8 && !a.code; i++) {
    const next = newCode()
    if (await c.db.prepare('SELECT 1 AS x FROM accounts WHERE code = ?').bind(next).first()) continue
    // OR IGNORE: somebody else may have drawn the same one in this instant
    await c.db.prepare('UPDATE OR IGNORE accounts SET code = ? WHERE id = ? AND code IS NULL').bind(next, a.id).run()
    a.code = (await c.db.prepare('SELECT code FROM accounts WHERE id = ?').bind(a.id).first<{ code: string | null }>())?.code ?? null
  }
  if (!a.code) throw new Fail(503, 'try_later')
  return json({ code: a.code })
}

/** How the plate shows: with nothing (the way it starts) or with the codename. Nothing typed by a person is ever shown to
 *  others on this site: that would bring the duties of a service where people publish. */
export async function wall(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const b = await readJson(c.req, 1000)
  const show = b.show
  if (show !== 'anon' && show !== 'codename') throw new Fail(400, 'bad_field', { field: 'show' })
  await take(c, 'wall', 20, HOUR, a.id)
  await c.db.prepare('UPDATE accounts SET wall = ?, wall_value = ? WHERE id = ?').bind(show, b.value === true ? 1 : 0, a.id).run()
  c.memo.delete('board')
  return json({ wall: { show, value: b.value === true } })
}

/** Everything kept about this person, in one file. */
export async function takeAway(c: Ctx): Promise<Response> {
  const a = await need(c)
  await take(c, 'export', 10, HOUR, a.id)
  // one trip, and everything read in the same instant
  const r = await c.db.batch([
    c.db.prepare('SELECT p.data, p.at, u.at AS used, b.names, b.sector FROM accounts a LEFT JOIN progress p ON p.account = a.id LEFT JOIN last_use u ON u.account = a.id LEFT JOIN badge b ON b.account = a.id WHERE a.id = ?').bind(a.id),
    c.db.prepare('SELECT poll, choice, at FROM votes WHERE account = ?').bind(a.id),
    c.db.prepare('SELECT until FROM sessions WHERE account = ?').bind(a.id),
    c.db.prepare(`SELECT key, n, until FROM limits WHERE key IN (${marks})`).bind(...counted(a.id)),
    giftsOf(c, a.id),
  ])
  const rows = <T>(i: number) => r[i].results as T[]
  const p = rows<{ data: string | null; at: number; used: number | null; names: string | null; sector: string | null }>(0)[0]
  const folder = kept(p?.data, c.now())
  const body = {
    // the same envelope as "Save my folder to a file", so this file also opens in "Open a saved file"
    app: 'scpverse', v: 1, at: iso(c.now()), mine: folder?.mine ?? { seen: {}, fav: [], notes: {} }, extra: folder?.extra ?? {},
    account: { google_account: a.google_key, codename: a.codename, since: iso(a.created), last_sign_in: p?.used ? iso(p.used) : null, donation_code: a.code, wall: wallOf(a), folder_saved: p?.data ? iso(p.at) : null, codenames_offered: p?.names?.split(',') ?? null, sector: p?.sector ?? null },
    votes: rows<{ poll: string; choice: string; at: number }>(1).map((x) => ({ poll: x.poll, choice: x.choice, at: iso(x.at) })),
    donations: rows<Gift>(4).map((g) => ({ day: g.day, value: g.amount / 100, currency: g.currency, medal: g.medal, ...(g.removed ? { off_the_wall: true } : {}) })),
    sessions_until: rows<{ until: number }>(2).map((x) => iso(x.until)),
    // how many times something was asked lately, so nobody asks a thousand times. Each one ends on its own
    counted: rows<{ key: string; n: number; until: number }>(3).map((x) => ({ what: x.key.slice(0, x.key.indexOf(':')), times: x.n, until: iso(x.until) })),
  }
  return json(body, 200, { 'Content-Disposition': 'attachment; filename="scpverse-meus-dados.json"' })
}

export async function erase(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const b = await readJson(c.req, 200)
  if (b.confirm !== true) throw new Fail(400, 'bad_field', { field: 'confirm' })
  await eraseAll(c, a.id)
  return json({ ok: true }, 200, { 'Set-Cookie': signOff })
}
/** Two years without signing in: the account ends by itself (the privacy page says so). A few each hour are enough. */
export const LONG = 730 * DAY
export async function eraseForgotten(c: Ctx): Promise<void> {
  const { results } = await c.db.prepare('SELECT account FROM last_use WHERE at <= ? ORDER BY at LIMIT 5').bind(c.now() - LONG).all<{ account: string }>()
  for (const r of results) await eraseAll(c, r.account)
}
/** The one way an account ends, asked by its owner here or by letter at the desk. */
export async function eraseAll(c: Ctx, id: string): Promise<void> {
  await c.db.batch([
    c.db.prepare('UPDATE vote_totals SET n = n - 1 WHERE EXISTS (SELECT 1 FROM votes v WHERE v.account = ? AND v.poll = vote_totals.poll AND v.choice = vote_totals.choice)').bind(id),
    c.db.prepare('DELETE FROM votes WHERE account = ?').bind(id),
    c.db.prepare('DELETE FROM progress WHERE account = ?').bind(id),
    c.db.prepare('DELETE FROM sessions WHERE account = ?').bind(id),
    // the donation stays in the books with nobody's name on it, and a repeated notice still finds it
    c.db.prepare('UPDATE donations SET account = NULL WHERE account = ?').bind(id),
    c.db.prepare('DELETE FROM badge WHERE account = ?').bind(id),
    c.db.prepare(`DELETE FROM limits WHERE key IN (${marks})`).bind(...counted(id)),
    c.db.prepare('DELETE FROM monthly WHERE account = ?').bind(id),
    c.db.prepare('DELETE FROM last_use WHERE account = ?').bind(id),
    c.db.prepare('DELETE FROM accounts WHERE id = ?').bind(id),
  ])
  c.memo.delete('board')
}
