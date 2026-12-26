// Where the account is open. Only the day of each sign-in is told, and it comes from the date the session ends:
// nothing about the device was ever written down, so there is nothing else to tell.
import { KEEP, need, SESSION, signOff } from './auth.ts'
import { sha256hex } from './crypto.ts'
import { Fail, json, ownPage, readCookie, readJson } from './http.ts'
import { HOUR, type Ctx } from './types.ts'

/** Enough of the scrambled session to tell ten of them apart. It opens nothing. */
const SHORT = 16
const hashHere = async (c: Ctx) => sha256hex(readCookie(c.req, SESSION) ?? '')
// the day on the calendar of Brasília, three hours behind, as everywhere else on the site
const dayOf = (until: number) => new Date(until - KEEP - 3 * HOUR).toISOString().slice(0, 10)

async function list(c: Ctx, id: string) {
  const here = await hashHere(c)
  const { results } = await c.db.prepare('SELECT hash, until FROM sessions WHERE account = ? AND until > ? ORDER BY until DESC').bind(id, c.now()).all<{ hash: string; until: number }>()
  return results.map((s) => ({ id: s.hash.slice(0, SHORT), day: dayOf(s.until), here: s.hash === here }))
}

export async function sessions(c: Ctx): Promise<Response> {
  return json({ sessions: await list(c, (await need(c)).id) })
}
/** Ends one of them and tells which ones are left. Ending the one in use signs this browser out: `out` says so. */
export async function endSession(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const { id } = await readJson(c.req, 200)
  if (typeof id !== 'string' || !/^[0-9a-f]{16}$/.test(id)) throw new Fail(400, 'bad_field', { field: 'id' })
  const gone = await c.db.prepare(`DELETE FROM sessions WHERE account = ? AND substr(hash, 1, ${SHORT}) = ?`).bind(a.id, id).run()
  if (!gone.meta.changes) throw new Fail(404, 'no_such_session')
  if ((await hashHere(c)).startsWith(id)) return json({ sessions: [], out: true }, 200, { 'Set-Cookie': signOff })
  return json({ sessions: await list(c, a.id), out: false })
}
