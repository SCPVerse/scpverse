// Slips of paper left in a room. A slip is a number: the phrases are the site's own, so nothing a visitor types
// is ever shown to another. Who left it is not written anywhere.
import { Fail, json, notElsewhere, readJson } from './http.ts'
import { take } from './limits.ts'
import { DAY, type Ctx } from './types.ts'

const ROOM = /^(scp-\d{1,5}|[a-z][a-z0-9-]{1,24})$/
const PHRASES = 60
const SHOWN = 3
const KEPT = 20
export const SLIP_LIFE = 30 * DAY
const roomOf = (v: unknown): string => {
  if (typeof v !== 'string' || !ROOM.test(v)) throw new Fail(400, 'bad_field', { field: 'room' })
  return v
}

async function newest(c: Ctx, room: string): Promise<Response> {
  const { results } = await c.db.prepare(`SELECT phrase FROM slips WHERE room = ? AND at > ? ORDER BY at DESC LIMIT ${SHOWN}`).bind(room, c.now() - SLIP_LIFE).all<{ phrase: number }>()
  return json({ slips: results.map((r) => r.phrase) })
}
// three rows by the key of the table: cheaper than remembering every room somebody asks about
export const getSlips = async (c: Ctx): Promise<Response> => newest(c, roomOf(c.url.searchParams.get('room')))

export async function leaveSlip(c: Ctx): Promise<Response> {
  notElsewhere(c)
  const b = await readJson(c.req, 200)
  const room = roomOf(b.room)
  if (!Number.isInteger(b.phrase) || (b.phrase as number) < 0 || (b.phrase as number) >= PHRASES) throw new Fail(400, 'bad_field', { field: 'phrase' })
  await take(c, 'slip', 5, DAY)
  // a room's name can be made up, so many addresses at once must not fill the table either
  await take(c, 'slip-all', 1000, DAY, new Date(c.now()).toISOString().slice(0, 10))
  await c.db.batch([
    // two in the same millisecond: the second one is the one that stays
    c.db.prepare('INSERT INTO slips (room, at, phrase) VALUES (?, ?, ?) ON CONFLICT (room, at) DO UPDATE SET phrase = excluded.phrase').bind(room, c.now(), b.phrase as number),
    c.db.prepare(`DELETE FROM slips WHERE room = ?1 AND at <= (SELECT at FROM slips WHERE room = ?1 ORDER BY at DESC LIMIT 1 OFFSET ${KEPT})`).bind(room),
  ])
  return newest(c, room)
}
