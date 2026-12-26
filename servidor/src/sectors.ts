// What each sector did this month, all its people together. Nobody is written down: only how many times.
import { Fail, json, notElsewhere, readJson } from './http.ts'
import { take } from './limits.ts'
import { FEW } from './presence.ts'
import { DAY, HOUR, MIN, type Ctx } from './types.ts'

export const SECTORS = ['research', 'containment', 'taskforce', 'antimemetics'] as const
const KINDS = ['case', 'shift', 'test', 'vigil']
/** The month on the calendar of Brasília. */
const monthOf = (now: number) => new Date(now - 3 * HOUR).toISOString().slice(0, 7)

async function totals(c: Ctx): Promise<Response> {
  const now = c.now()
  let m = c.memo.get('sectors')
  if (!m || m.until <= now) {
    const month = monthOf(now)
    const { results } = await c.db.prepare('SELECT sector, SUM(n) AS n FROM sector_totals WHERE month = ? GROUP BY sector').bind(month).all<{ sector: string; n: number }>()
    const n = (s: string) => results.find((r) => r.sector === s)?.n ?? 0
    m = { v: { month, totals: Object.fromEntries(SECTORS.map((s) => [s, n(s) >= FEW ? n(s) : null])) }, until: now + MIN }
    c.memo.set('sectors', m)
  }
  return json(m.v)
}
export const getSectors = (c: Ctx): Promise<Response> => totals(c)

export async function addToSector(c: Ctx): Promise<Response> {
  notElsewhere(c)
  const b = await readJson(c.req, 200)
  if (!(SECTORS as readonly unknown[]).includes(b.sector)) throw new Fail(400, 'bad_field', { field: 'sector' })
  if (!KINDS.includes(b.kind as string)) throw new Fail(400, 'bad_field', { field: 'kind' })
  await take(c, 'sectors', 12, DAY)
  await c.db.prepare('INSERT INTO sector_totals (month, sector, kind, n) VALUES (?, ?, ?, 1) ON CONFLICT (month, sector, kind) DO UPDATE SET n = n + 1').bind(monthOf(c.now()), b.sector as string, b.kind as string).run()
  c.memo.delete('sectors')
  return totals(c)
}
