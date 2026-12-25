// Counting abuse without keeping anybody's address. The address is mixed with a key drawn by lot each day and thrown away
// after it: the same visitor has another number tomorrow, and once the key is gone nobody can walk back to the address,
// not even with the site's own secret in hand.
import { hmac, random } from './crypto.ts'
import { Fail } from './http.ts'
import { DAY, type Ctx } from './types.ts'

/** An IPv6 home owns a whole /64, so the first four groups are "one place". */
export function placeOf(ip: string): string {
  const v4 = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(ip)
  if (v4) return v4[1]
  if (!ip.includes(':')) return ip
  const [h, t] = ip.toLowerCase().split('::')
  const head = h ? h.split(':') : []
  const tail = t ? t.split(':') : []
  const all = t === undefined ? head : [...head, ...Array.from({ length: Math.max(0, 8 - head.length - tail.length) }, () => '0'), ...tail]
  return all.slice(0, 4).map((x) => (parseInt(x, 16) || 0).toString(16)).join(':')
}

/** A short secret counts as none, everywhere: a part is either open and working or closed. */
export const secretOk = (c: Ctx): boolean => (c.env.SITE_SECRET?.length ?? 0) >= 24

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10)
async function keyOfDay(c: Ctx): Promise<string> {
  const day = dayOf(c.now())
  const had = c.memo.get('day-key')
  if (had && had.until > c.now()) return had.v as string
  const r = await c.db.batch([
    c.db.prepare('INSERT INTO day_keys (day, key) VALUES (?, ?) ON CONFLICT (day) DO NOTHING').bind(day, random()),
    c.db.prepare('DELETE FROM day_keys WHERE day < ?').bind(day),
    c.db.prepare('SELECT key FROM day_keys WHERE day = ?').bind(day),
  ])
  const v = (r[2].results as { key: string }[])[0].key
  c.memo.set('day-key', { v, until: Date.parse(day) + DAY })
  return v
}

export async function origin(c: Ctx, what: string): Promise<string> {
  if (!secretOk(c)) throw new Fail(503, 'closed')
  return (await hmac(c.env.SITE_SECRET! + (await keyOfDay(c)), `${what}|${placeOf(c.req.headers.get('CF-Connecting-IP') ?? 'local')}`)).slice(0, 32)
}

/** Counts one more for `who` and refuses past `max` in `ms`. Past the limit nothing else is written. */
export async function take(c: Ctx, what: string, max: number, ms: number, who?: string): Promise<void> {
  const key = `${what}:${who ?? (await origin(c, what))}`
  const now = c.now()
  const row = await c.db
    .prepare(
      `INSERT INTO limits (key, n, until) VALUES (?1, 1, ?2)
       ON CONFLICT (key) DO UPDATE SET n = CASE WHEN until <= ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until <= ?3 THEN ?2 ELSE until END
       WHERE n < ?4 OR until <= ?3 RETURNING n`,
    )
    .bind(key, now + ms, now, max)
    .first<{ n: number }>()
  if (!row) throw new Fail(429, 'too_many')
}
export async function spent(c: Ctx, what: string, max: number): Promise<boolean> {
  const row = await c.db.prepare('SELECT n FROM limits WHERE key = ?1 AND until > ?2').bind(`${what}:${await origin(c, what)}`, c.now()).first<{ n: number }>()
  return !!row && row.n >= max
}
