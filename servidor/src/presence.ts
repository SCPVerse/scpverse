// Who is on duty now. One place (one address) counts as one person, so the number can be too low but not inflated by
// a visitor with many tabs. Under five people the answer is "not enough to say".
import { json, notElsewhere } from './http.ts'
import { origin } from './limits.ts'
import { MIN, type Ctx } from './types.ts'

export const FEW = 5
const STAY = 10 * MIN

export async function presence(c: Ctx): Promise<Response> {
  notElsewhere(c)
  const now = c.now()
  // renewed only when it is more than four minutes old: writes are the scarce thing on the free plan
  await c.db.prepare('INSERT INTO presence (who, until) VALUES (?1, ?2) ON CONFLICT (who) DO UPDATE SET until = ?2 WHERE until < ?3').bind(await origin(c, 'presence'), now + STAY, now + STAY - 4 * MIN).run()
  let n = c.memo.get('presence')
  if (!n || n.until <= now) {
    const row = await c.db.prepare('SELECT COUNT(*) AS n FROM presence WHERE until > ?').bind(now).first<{ n: number }>()
    n = { v: row?.n ?? 0, until: now + MIN }
    c.memo.set('presence', n)
  }
  return json({ active: (n.v as number) >= FEW ? n.v : null })
}
