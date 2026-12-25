// The owner's desk. Everything here asks for ADMIN_KEY; the page itself is empty until the key is typed.
import { eraseAll } from './account.ts'
import { random, same } from './crypto.ts'
import { Fail, json, ownPage, readJson } from './http.ts'
import { spent, take } from './limits.ts'
import { page } from './admin-page.ts'
import { keepMessages, livepix, MEDALS, NOTICE, noticeUrl, supportOpen, type Message } from './support.ts'
import { HOUR, type Ctx } from './types.ts'

async function owner(c: Ctx): Promise<void> {
  const key = c.env.ADMIN_KEY
  if (!key || key.length < 24) throw new Fail(503, 'closed')
  if (await spent(c, 'admin', 20)) throw new Fail(429, 'too_many')
  if (await same(key, (c.req.headers.get('Authorization') ?? '').replace(/^Bearer /, ''))) return
  await take(c, 'admin', 20, HOUR)
  throw new Fail(403, 'wrong_key')
}

export async function desk(): Promise<Response> {
  const nonce = random(16)
  return new Response(page(nonce), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`,
    },
  })
}

const number = (v: unknown) => {
  if (!Number.isSafeInteger(v)) throw new Fail(400, 'bad_field', { field: 'id' })
  return v as number
}

export async function reports(c: Ctx): Promise<Response> {
  await owner(c)
  const before = Number(c.url.searchParams.get('before')) || Number.MAX_SAFE_INTEGER
  const { results } = await c.db.prepare('SELECT * FROM reports WHERE id < ? AND (seen = 0 OR ? = 1) ORDER BY id DESC LIMIT 50').bind(before, c.url.searchParams.get('all') === '1' ? 1 : 0).all()
  return json({ reports: results })
}
export async function mark(c: Ctx): Promise<Response> {
  ownPage(c)
  await owner(c)
  const b = await readJson(c.req, 1000)
  const id = number(b.id)
  if (b.erase === true) await c.db.prepare('DELETE FROM reports WHERE id = ?').bind(id).run()
  else await c.db.prepare('UPDATE reports SET seen = ? WHERE id = ?').bind(b.seen === false ? 0 : 1, id).run()
  return json({ ok: true })
}

export async function donations(c: Ctx): Promise<Response> {
  await owner(c)
  const [d, n] = await Promise.all([
    c.db.prepare('SELECT d.id, d.kind, d.at, d.day, d.amount, d.currency, d.medal, d.removed, a.codename FROM donations d LEFT JOIN accounts a ON a.id = d.account ORDER BY d.at DESC LIMIT 100').all(),
    c.db.prepare("SELECT codename, wall_name AS name FROM accounts WHERE wall = 'name' AND wall_ok = 0 LIMIT 50").all(),
  ])
  return json({ donations: d.results, names: n.results })
}
/** For who asks by letter to have the account erased and cannot sign in. { codename } shows what proves the account is theirs;
 *  { codename, erase: true } erases it. The codename may be on the wall for everybody to read, so it proves nothing. */
export async function accounts(c: Ctx): Promise<Response> {
  ownPage(c)
  await owner(c)
  const b = await readJson(c.req, 1000)
  const a = await c.db.prepare('SELECT id, codename, created, code, (SELECT COUNT(*) FROM donations d WHERE d.account = accounts.id) AS gifts FROM accounts WHERE codename = ? COLLATE NOCASE').bind(String(b.codename).trim()).first<{ id: string; codename: string; created: number; code: string | null; gifts: number }>()
  if (!a) throw new Fail(404, 'no_such_codename')
  if (b.erase === true) {
    await eraseAll(c, a.id)
    return json({ ok: true })
  }
  return json({ codename: a.codename, created: a.created, code: a.code, gifts: a.gifts })
}
/** { id, codename?, medal?, removed? } fixes a donation; { codename, name, ok } answers a name waiting for the wall. */
export async function fix(c: Ctx): Promise<Response> {
  ownPage(c)
  await owner(c)
  const b = await readJson(c.req, 1000)
  const find = async (codename: unknown) => {
    const a = await c.db.prepare('SELECT id FROM accounts WHERE codename = ? COLLATE NOCASE').bind(String(codename)).first<{ id: string }>()
    if (!a) throw new Fail(404, 'no_such_codename')
    return a.id
  }
  if (typeof b.id !== 'string') {
    const id = await find(b.codename)
    // the name is part of the answer: if the person changed it meanwhile, nothing is approved
    const r = await c.db.prepare(b.ok === true ? "UPDATE accounts SET wall_ok = 1 WHERE id = ? AND wall = 'name' AND wall_name = ?" : "UPDATE accounts SET wall = 'anon', wall_name = NULL, wall_ok = 0 WHERE id = ? AND wall_name = ?").bind(id, String(b.name)).run()
    if (!r.meta.changes) throw new Fail(409, 'name_changed')
  } else {
    if (b.medal !== undefined && !MEDALS.includes(String(b.medal))) throw new Fail(400, 'bad_field', { field: 'medal' })
    const account = b.codename === undefined ? undefined : b.codename ? await find(b.codename) : null
    const list = []
    if (account !== undefined) list.push(c.db.prepare('UPDATE donations SET account = ? WHERE id = ?').bind(account, b.id))
    if (b.medal !== undefined) list.push(c.db.prepare('UPDATE donations SET medal = ? WHERE id = ?').bind(String(b.medal), b.id))
    if (typeof b.removed === 'boolean') list.push(c.db.prepare('UPDATE donations SET removed = ? WHERE id = ?').bind(b.removed ? 1 : 0, b.id))
    if (!list.length) throw new Fail(400, 'empty')
    await c.db.batch(list)
  }
  c.memo.delete('board')
  return json({ ok: true })
}

/** LivePix takes the notice address only through its API, so this button does it for the owner. */
export async function connect(c: Ctx): Promise<Response> {
  ownPage(c)
  await owner(c)
  if (!supportOpen(c)) throw new Fail(503, 'closed')
  const b = await readJson(c.req, 200)
  if (b.action === 'fetch') {
    // what a lost notice left behind: the last hundred messages, each one written once
    const list = (await livepix<Message[]>(c, '/v2/messages?limit=100')) ?? []
    return json({ ok: true, ...(await keepMessages(c, list)) })
  }
  const url = await noticeUrl(c)
  const have = (await livepix<{ id: string; url: string }[]>(c, '/v2/webhooks')) ?? []
  for (const w of have) if (w.url !== url && w.url.includes(NOTICE)) await livepix(c, `/v2/webhooks/${encodeURIComponent(w.id)}`, 'DELETE')
  const on = have.some((w) => w.url === url)
  if (!on) await livepix(c, '/v2/webhooks', 'POST', { url })
  return json({ ok: true, already: on })
}
