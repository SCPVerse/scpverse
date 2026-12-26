// The shared vigil over SCP-173: how long it has been watched, by everybody together. One row for the whole world.
// About each person there is only the usual count against abuse, which forgets the address with the day.
import { Fail, json, notElsewhere, readJson } from './http.ts'
import { take } from './limits.ts'
import { FEW } from './presence.ts'
import { MIN, type Ctx } from './types.ts'

/** Longer than this without anybody looking is a gap. */
export const GAP = 3 * MIN
/** A page tells once a minute; the count opens again ten seconds before that. */
const EACH = 50_000
/** Whoever told in the last two minutes is still watching. */
const STILL = 2 * MIN
interface Row { seconds: number; since: number; last: number; gap_from: number | null; gap_to: number | null }
const iso = (ms: number) => new Date(ms).toISOString()

async function watching(c: Ctx): Promise<number> {
  const now = c.now()
  let m = c.memo.get('vigil-watching')
  if (!m || m.until <= now) {
    // the count against abuse already knows who told something lately: no second list is kept
    const r = await c.db.prepare("SELECT COUNT(*) AS n FROM limits WHERE key >= 'vigil:' AND key < 'vigil;' AND until > ?").bind(now + EACH - STILL).first<{ n: number }>()
    m = { v: r?.n ?? 0, until: now + MIN / 2 }
    c.memo.set('vigil-watching', m)
  }
  return m.v as number
}
async function show(c: Ctx, r: Row | null): Promise<Response> {
  const n = await watching(c)
  return json({
    seconds: r?.seconds ?? 0,
    watching: n >= FEW ? n : null,
    gap: r?.gap_from && r.gap_to ? { from: iso(r.gap_from), to: iso(r.gap_to) } : null,
    // since when nobody has let it out of sight; null while nobody is there
    since: r && c.now() - r.last <= GAP ? iso(r.since) : null,
  })
}

export async function getVigil(c: Ctx): Promise<Response> {
  let m = c.memo.get('vigil')
  if (!m || m.until <= c.now()) {
    m = { v: await c.db.prepare('SELECT * FROM vigil WHERE id = 1').first<Row>(), until: c.now() + MIN / 2 }
    c.memo.set('vigil', m)
  }
  return show(c, m.v as Row | null)
}

export async function keepVigil(c: Ctx): Promise<Response> {
  notElsewhere(c)
  const { seconds } = await readJson(c.req, 200)
  if (typeof seconds !== 'number' || !(seconds >= 1 && seconds <= 60)) throw new Fail(400, 'bad_field', { field: 'seconds' })
  await take(c, 'vigil', 1, EACH)
  const [s, now] = [Math.round(seconds), c.now()]
  // the look began `s` seconds ago. If the one before it ended long before that, there was a gap, and it has just ended
  const row = await c.db
    .prepare(
      `INSERT INTO vigil (id, seconds, since, last) VALUES (1, ?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET
       seconds = seconds + ?1,
       gap_from = CASE WHEN ?2 - last > ?4 THEN last ELSE gap_from END,
       gap_to = CASE WHEN ?2 - last > ?4 THEN ?2 ELSE gap_to END,
       since = CASE WHEN ?2 - last > ?4 THEN ?2 ELSE since END,
       last = MAX(last, ?3) RETURNING *`,
    )
    .bind(s, now - s * 1000, now, GAP)
    .first<Row>()
  c.memo.set('vigil', { v: row, until: now + MIN / 2 })
  return show(c, row)
}
