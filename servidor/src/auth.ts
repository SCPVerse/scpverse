// Signing in with Google, on the server: authorization code + PKCE (S256) + state + nonce. Of the account number
// Google gives us (`sub`) only a scrambled form is kept. No e-mail, no name, no Google token is ever stored.
import { firstNames } from './badge.ts'
import { b64url, fromB64url, hmac, random, same, sha256, sha256hex } from './crypto.ts'
import { cookie, Fail, json, ownPage, readCookie, redirect } from './http.ts'
import { secretOk, take } from './limits.ts'
import { newCodename } from './names.ts'
import { DAY, HOUR, type Ctx } from './types.ts'

export const SESSION = '__Host-scpv'
const TRIP = '__Host-scpv-login'
export const KEEP = 30 * DAY
const forget = (name: string) => cookie(name, '', 0)
export const loginOpen = (c: Ctx): boolean => !!(c.env.GOOGLE_CLIENT_ID && c.env.GOOGLE_CLIENT_SECRET && secretOk(c))
const landing = (c: Ctx, back: string, how?: string) => `${c.url.origin}${back}${how ? `?login=${how}` : ''}`
/** A page of ours. Anything else goes to the folder. */
const pageOf = (s: string | null | undefined): string => (s && s.length < 62 && /^\/([\w-]+(\/[\w-]+)*)?$/.test(s) ? s : '/mine')
const callback = (c: Ctx) => `${c.url.origin}/api/auth/google/callback`

export interface Account { id: string; google_key: string; codename: string; created: number; code: string | null; wall: string; wall_value: number }

export async function begin(c: Ctx): Promise<Response> {
  if (!loginOpen(c)) throw new Fail(503, 'closed')
  // the page asks first; without the answer there is no account (18, as the privacy page says)
  if (c.url.searchParams.get('age') !== 'ok') throw new Fail(400, 'age')
  // a link on another site cannot answer for the person: they land on our page, where the question is
  if (/^(cross|same)-site$/.test(c.req.headers.get('Sec-Fetch-Site') ?? '')) return redirect(landing(c, '/mine'))
  const back = pageOf(c.url.searchParams.get('back'))
  const [state, verifier, nonce] = [random(), random(48), random(16)]
  const to = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  to.search = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID!,
    redirect_uri: callback(c),
    response_type: 'code',
    scope: c.env.GOOGLE_SCOPE || 'openid',
    state,
    nonce,
    code_challenge: b64url(await sha256(verifier)),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString()
  // the trip is tied to this browser: a link prepared by somebody else has no matching cookie
  return redirect(to.href, [cookie(TRIP, [state, verifier, nonce, back].join('.'), 600)])
}

interface Claims { iss?: string; aud?: string; sub?: string; exp?: number; nonce?: string }
/** The ID token comes straight from Google over HTTPS, so its signature needs no second check (Google's own rule). Its contents do. */
function claimsOf(token: unknown): Claims {
  try {
    return JSON.parse(new TextDecoder().decode(fromB64url(String(token).split('.')[1]))) as Claims
  } catch {
    return {}
  }
}

export async function finish(c: Ctx): Promise<Response> {
  if (!loginOpen(c)) throw new Fail(503, 'closed')
  const q = c.url.searchParams
  const [state, verifier, nonce, rawBack] = (readCookie(c.req, TRIP) ?? '').split('.')
  const back = pageOf(rawBack)
  const out = (how: string) => redirect(landing(c, back, how), [forget(TRIP)])
  if (!state || !verifier || !nonce || !(await same(state, q.get('state') ?? ''))) return redirect(landing(c, '/mine', 'expired'), [forget(TRIP)])
  if (q.get('error')) return out(q.get('error') === 'access_denied' ? 'denied' : 'failed')
  const code = q.get('code')
  if (!code || code.length > 2048) return out('failed')
  try {
    await take(c, 'login', 30, HOUR)
  } catch {
    return out('failed')
  }
  let claims: Claims
  try {
    const res = await c.fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: c.env.GOOGLE_CLIENT_ID!, client_secret: c.env.GOOGLE_CLIENT_SECRET!, redirect_uri: callback(c), grant_type: 'authorization_code', code_verifier: verifier }).toString(),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return out('failed')
    claims = claimsOf(((await res.json()) as { id_token?: string }).id_token)
  } catch {
    return out('failed')
  }
  const good =
    (claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com') &&
    claims.aud === c.env.GOOGLE_CLIENT_ID &&
    typeof claims.exp === 'number' && claims.exp * 1000 > c.now() &&
    claims.nonce === nonce &&
    typeof claims.sub === 'string' && claims.sub.length > 0 && claims.sub.length <= 255
  if (!good) return out('failed')
  const token = random()
  try {
    const id = await accountFor(c, claims.sub!)
    // whoever signs in again in this browser leaves no forgotten session behind
    const old = readCookie(c.req, SESSION)
    await c.db.batch([
      c.db.prepare('DELETE FROM sessions WHERE hash = ?').bind(old ? await sha256hex(old) : ''),
      c.db.prepare('INSERT INTO sessions (hash, account, until) VALUES (?, ?, ?)').bind(await sha256hex(token), id, c.now() + KEEP),
      // a session lasts thirty days, so signing in is the only use worth writing down
      c.db.prepare('INSERT INTO last_use (account, at) VALUES (?1, ?2) ON CONFLICT (account) DO UPDATE SET at = ?2').bind(id, c.now()),
      // ten devices are plenty: the oldest one leaves
      c.db.prepare('DELETE FROM sessions WHERE account = ?1 AND hash NOT IN (SELECT hash FROM sessions WHERE account = ?1 ORDER BY until DESC LIMIT 10)').bind(id),
    ])
  } catch (e) {
    // this answer is a page in front of a person: the quota of the day being over must not show them a line of code
    console.error('api', 'login', e instanceof Error ? e.message : 'unknown')
    return out('failed')
  }
  return redirect(landing(c, back), [forget(TRIP), cookie(SESSION, token, KEEP / 1000)])
}

/** The number itself can lead to a person's public Google page, so what is written is its HMAC with the site's secret. Because of
 *  this SITE_SECRET is never changed: with another one nobody would find their account again. */
async function accountFor(c: Ctx, sub: string): Promise<string> {
  const key = await hmac(c.env.SITE_SECRET!, `google|${sub}`)
  for (let i = 0; i < 8; i++) {
    const had = await c.db.prepare('SELECT id FROM accounts WHERE google_key = ?').bind(key).first<{ id: string }>()
    if (had) return had.id
    // two windows at once, or a codename already taken: nothing is written and we look again
    const [id, codename] = [random(12), newCodename()]
    await c.db.batch([
      c.db.prepare('INSERT INTO accounts (id, google_key, codename, created) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(id, key, codename, c.now()),
      firstNames(c, id, codename),
    ])
  }
  throw new Fail(503, 'try_later')
}

export async function who(c: Ctx): Promise<Account | null> {
  const token = readCookie(c.req, SESSION)
  if (!token || token.length > 100) return null
  return c.db.prepare('SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account WHERE s.hash = ? AND s.until > ?').bind(await sha256hex(token), c.now()).first<Account>()
}
export async function need(c: Ctx): Promise<Account> {
  const a = await who(c)
  if (!a) throw new Fail(401, 'signed_out')
  return a
}

export async function logout(c: Ctx): Promise<Response> {
  ownPage(c)
  const token = readCookie(c.req, SESSION)
  if (token) await c.db.prepare('DELETE FROM sessions WHERE hash = ?').bind(await sha256hex(token)).run()
  return json({ ok: true }, 200, { 'Set-Cookie': forget(SESSION) })
}
/** The telephone that was lost, the computer at school: every session of the account ends, this one too. */
export async function logoutAll(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  await c.db.prepare('DELETE FROM sessions WHERE account = ?').bind(a.id).run()
  return json({ ok: true }, 200, { 'Set-Cookie': forget(SESSION) })
}
export const signOff = forget(SESSION)
