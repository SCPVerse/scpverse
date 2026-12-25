import type { Ctx } from './types.ts'

/** An answer that is not the happy one. `code` is for the site to translate; it never carries details. */
export class Fail extends Error {
  status: number
  code: string
  extra: Record<string, unknown>
  constructor(status: number, code: string, extra: Record<string, unknown> = {}) {
    super(code)
    this.status = status
    this.code = code
    this.extra = extra
  }
}

const SAFE = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
}
/** `_headers` does not reach what a Worker answers, so every answer brings its own. */
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SAFE, ...headers } })
export const redirect = (to: string, cookies: string[] = []): Response => {
  const h = new Headers({ Location: to, 'Cache-Control': 'no-store', ...SAFE })
  cookies.forEach((c) => h.append('Set-Cookie', c))
  return new Response(null, { status: 302, headers: h })
}

export type Body = Record<string, unknown>
/** Reads the body with a ceiling. Counts what really arrives: Content-Length is only a promise. */
export async function readJson(req: Request, max: number): Promise<Body> {
  if (!/^application\/json\b/i.test(req.headers.get('Content-Type') ?? '')) throw new Fail(415, 'not_json')
  let out: unknown
  try {
    out = JSON.parse(await readText(req, max))
  } catch (e) {
    throw e instanceof Fail ? e : new Fail(400, 'bad_json')
  }
  if (!out || typeof out !== 'object' || Array.isArray(out)) throw new Fail(400, 'bad_json')
  return out as Body
}
export async function readText(req: Request, max: number): Promise<string> {
  if (Number(req.headers.get('Content-Length') ?? 0) > max) throw new Fail(413, 'too_big')
  if (!req.body) throw new Fail(400, 'empty')
  const reader = req.body.getReader()
  const parts: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) {
      await reader.cancel().catch(() => {})
      throw new Fail(413, 'too_big')
    }
    parts.push(value)
  }
  const all = new Uint8Array(size)
  let at = 0
  for (const p of parts) {
    all.set(p, at)
    at += p.byteLength
  }
  return new TextDecoder().decode(all)
}

/** For anything that changes something with a session: the request has to come from a page of this very site. */
export function ownPage(c: Ctx): void {
  const o = c.req.headers.get('Origin')
  if (o ? o !== c.url.origin : c.req.headers.get('Sec-Fetch-Site') !== 'same-origin') throw new Fail(403, 'other_site')
}
/** For what carries no session: only refuses a browser that says it is on another site. */
export function notElsewhere(c: Ctx): void {
  const o = c.req.headers.get('Origin')
  const s = c.req.headers.get('Sec-Fetch-Site')
  if ((o && o !== 'null' && o !== c.url.origin) || (s && s !== 'same-origin')) throw new Fail(403, 'other_site')
}

export const cookie = (name: string, value: string, seconds: number): string => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`
export function readCookie(req: Request, name: string): string | null {
  for (const p of (req.headers.get('Cookie') ?? '').split(';')) {
    const i = p.indexOf('=')
    if (i > 0 && p.slice(0, i).trim() === name) return p.slice(i + 1).trim()
  }
  return null
}

/** Text from outside: must be a string, within its size, with no control characters or tricks of direction. */
export function text(v: unknown, max: number, field: string): string {
  if (typeof v !== 'string' || v.length > max) throw new Fail(400, 'bad_field', { field })
  return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim()
}
export const textOrNull = (v: unknown, max: number, field: string): string | null => (v === null || v === undefined ? null : text(v, max, field) || null)
