// The way into a room for two: making one and walking in. What happens inside is in room.ts, and pair-room.ts holds it.
import { Fail, json, notElsewhere, ownPage } from './http.ts'
import { secretOk, take } from './limits.ts'
import { isRoom, newRoom } from './names.ts'
import { HOUR, type Ctx } from './types.ts'

export const pairOpen = (c: Ctx): boolean => !!c.env.PAIR && secretOk(c)
/** The room is asked by a request of ours: the visitor's address and cookies stop here. */
const ask = (c: Ctx, code: string, what: 'open' | 'join'): Promise<Response> => {
  const rooms = c.env.PAIR!
  return rooms.get(rooms.idFromName(code)).fetch(new Request(`https://room.invalid/${what}`, { headers: what === 'join' ? { Upgrade: 'websocket' } : {} }))
}

export async function openPair(c: Ctx): Promise<Response> {
  notElsewhere(c)
  if (!pairOpen(c)) throw new Fail(503, 'closed')
  await take(c, 'pair', 20, HOUR)
  for (let i = 0; i < 4; i++) {
    const code = newRoom()
    if ((await ask(c, code, 'open')).ok) return json({ code })
  }
  throw new Fail(503, 'try_later')
}

/** A browser always says which page opens a WebSocket, and does not stop another site from trying: we do. A room that does
 *  not exist or is full is told by the number the socket closes with, because a page cannot read any other answer. */
export async function enterPair(c: Ctx, code: string): Promise<Response> {
  ownPage(c)
  if ((c.req.headers.get('Upgrade') ?? '').toLowerCase() !== 'websocket') return json({ error: 'upgrade' }, 426, { Upgrade: 'websocket' })
  if (!pairOpen(c)) throw new Fail(503, 'closed')
  const name = code.toUpperCase()
  if (!isRoom(name)) throw new Fail(404, 'no_such_room')
  await take(c, 'pair-in', 60, HOUR)
  return ask(c, name, 'join')
}
