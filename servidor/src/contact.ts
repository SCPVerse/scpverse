// The gatehouse tray. Takes exactly what site/src/views/contact/index.ts sends.
import { Fail, json, notElsewhere, readJson, text, textOrNull } from './http.ts'
import { take } from './limits.ts'
import { DAY, HOUR, type Ctx } from './types.ts'

const KINDS = ['bug', 'idea', 'lore', 'rights']

/** Turnstile: only asked for when the owner has set the key. */
async function human(c: Ctx, token: unknown): Promise<void> {
  const secret = c.env.TURNSTILE_SECRET_KEY
  if (!secret) return
  if (typeof token !== 'string' || !token || token.length > 2048) throw new Fail(403, 'not_human')
  let r: { success?: boolean; hostname?: string }
  try {
    const res = await c.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    })
    r = (await res.json()) as typeof r
  } catch {
    throw new Fail(503, 'try_later')
  }
  // Cloudflare's own test keys always answer "example.com"
  if (!r.success || (r.hostname !== c.url.hostname && !/^[123]x0{10}/.test(secret))) throw new Fail(403, 'not_human')
}

export async function contact(c: Ctx): Promise<Response> {
  notElsewhere(c)
  const b = await readJson(c.req, 16_000)
  if (b.v !== 1 || typeof b.kind !== 'string' || !KINDS.includes(b.kind)) throw new Fail(400, 'bad_field', { field: 'kind' })
  const row = [
    b.kind,
    text(b.where ?? '', 200, 'where'),
    textOrNull(b.path, 200, 'path'),
    text(b.what, 1500, 'what'),
    text(b.want ?? '', 800, 'want'),
    textOrNull(b.device, 200, 'device'),
    textOrNull(b.lang, 5, 'lang'),
  ]
  if (!row[3]) throw new Fail(400, 'bad_field', { field: 'what' })
  await take(c, 'contact', 6, HOUR)
  await human(c, b.turnstile)
  // many addresses at once still cannot fill the tray
  await take(c, 'contact-all', 400, DAY, new Date(c.now()).toISOString().slice(0, 10))
  await c.db.prepare('INSERT INTO reports (at, kind, place, path, what, want, device, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(c.now(), ...row).run()
  return json({ ok: true }, 201)
}
