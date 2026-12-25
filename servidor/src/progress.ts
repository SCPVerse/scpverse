// The visitor's folder, kept for a second device. The rules of the joining are in join.ts, the same file the site has.
import { random } from './crypto.ts'
import { Fail, json, ownPage, readJson } from './http.ts'
import { need } from './auth.ts'
import { EXTRA, ID, isMap, joinFolders, STAYS, yieldTo, type Folder, type Mine } from './join.ts'
import { take } from './limits.ts'
import { DAY, HOUR, MIN, type Ctx } from './types.ts'

export const EVERY = 5 * MIN
/** The largest folder kept, in bytes. What is given back can always be sent again: the request may be a little larger. */
export const MAX = 200_000
const ROOM = 40_000
/** Deeper than any folder of ours. Without a floor, a hole made on purpose breaks whoever reads it back. */
const DEEP = 24
// a key called __proto__ must be a word like any other, or not come in at all
const ODD = new Set(['__proto__', 'constructor', 'prototype'])
const bytes = (s: string): number => new TextEncoder().encode(s).byteLength
const tooDeep = (v: unknown, left = DEEP): boolean => typeof v === 'object' && v !== null && (left === 0 || Object.values(v).some((x) => tooDeep(x, left - 1)))

/** Keeps only what has the right shape. */
export function clean(raw: unknown, now: number): Folder {
  const m = isMap(raw) && isMap(raw.mine) ? raw.mine : null
  if (!m || !isMap(m.seen) || !Array.isArray(m.fav) || !isMap(m.notes)) throw new Fail(400, 'bad_folder')
  const seen: Mine['seen'] = {}
  for (const [id, s] of Object.entries(m.seen)) {
    if (ODD.has(id) || !ID.test(id) || !isMap(s) || !Number.isFinite(s.n) || !Number.isFinite(s.at)) continue
    seen[id] = { n: Math.min(1e6, Math.max(1, Math.round(s.n as number))), at: Math.min(now + DAY, Math.max(0, Math.round(s.at as number))) }
  }
  const fav = [...new Set(m.fav.filter((x): x is string => typeof x === 'string' && ID.test(x)))]
  const notes: Mine['notes'] = {}
  for (const [k, v] of Object.entries(m.notes)) if (!ODD.has(k) && /^[\w.:-]{1,64}$/.test(k) && !STAYS.test(k) && !tooDeep(v)) notes[k] = v
  const extra: Folder['extra'] = {}
  const e = isMap(raw) && isMap(raw.extra) ? raw.extra : {}
  for (const k of Object.keys(EXTRA)) if (typeof e[k] === 'string' && EXTRA[k].test(e[k] as string)) extra[k] = e[k] as string
  return { mine: { seen, fav, notes }, extra }
}
/** What is kept, read with today's rules: a note that a page has since promised to leave in the browser goes no further, and
 *  a row that cannot be read is an empty one, instead of a door that never opens again. */
export function kept(data: string | null | undefined, now: number): Folder | null {
  if (!data) return null
  try {
    return clean(JSON.parse(data), now)
  } catch {
    return null
  }
}

interface Row { data: string | null; rev: string; at: number }
const load = (c: Ctx, id: string) => c.db.prepare('SELECT data, rev, at FROM progress WHERE account = ?').bind(id).first<Row>()
const show = (r: Row | null, folder: Folder | null) => ({ rev: r?.rev ?? null, at: r?.at ?? null, folder })
/** A version is "how many times the folder was emptied", a dot and a draw. */
const emptied = (rev: unknown): number => (typeof rev === 'string' && /^\d{1,9}\./.test(rev) ? parseInt(rev, 10) : NaN)

export async function getProgress(c: Ctx): Promise<Response> {
  const r = await load(c, (await need(c)).id)
  return json(show(r, kept(r?.data, c.now())))
}

/**
 * Body: { rev, same, anyway, folder: { mine, extra } }. `rev` is the last version this device has seen.
 * Same version as here: nobody else wrote since, so what arrives is the truth (and a file taken out of the
 * favourites stays out). Another version: the two are joined and the answer brings the result. In what this device has not
 * touched since (`same`) the newer copy here is right, so an old telephone does not take a chapter back to its start.
 * A version from before the folder was emptied: 'emptied', and nothing is written until the person says `anyway`.
 */
export async function putProgress(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const now = c.now()
  const had = await load(c, a.id)
  const wait = (at: number) => new Fail(429, 'wait', { seconds: Math.ceil((at + EVERY - now) / 1000) })
  if (had && had.at + EVERY > now) throw wait(had.at)
  const b = await readJson(c.req, MAX + ROOM)
  const anyway = b.anyway === true
  if (had && !anyway && emptied(b.rev) < emptied(had.rev)) throw new Fail(409, 'emptied')
  const here = kept(had?.data, now)
  const joined = !!here && had!.rev !== b.rev
  let folder = clean(b.folder, now)
  if (joined) {
    const same = !anyway && Array.isArray(b.same) ? b.same.filter((k): k is string => typeof k === 'string') : []
    folder = joinFolders(yieldTo(folder, same), here)
  }
  const data = JSON.stringify(folder)
  if (bytes(data) > MAX) throw new Fail(413, 'too_big')
  if (had && data === had.data) return json({ ...show(had, folder), saved: false })
  const row: Row = { data, rev: `${(had && emptied(had.rev)) || 0}.${random(9)}`, at: now }
  const done = had
    ? await c.db.prepare('UPDATE progress SET data = ?, rev = ?, at = ? WHERE account = ? AND rev = ?').bind(data, row.rev, now, a.id, had.rev).run()
    : await c.db.prepare('INSERT INTO progress (account, data, rev, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(a.id, data, row.rev, now).run()
  // two devices in the same instant: the second one comes back in five minutes and joins
  if (!done.meta.changes) throw wait(now)
  return json({ ...show(row, joined ? folder : null), saved: true })
}

/** Empties the copy kept here. The row stays: emptying is not a way around the five minutes, and the other devices have to
 *  find out that it happened, or the first one to open the site would bring everything back. */
export async function dropProgress(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  await take(c, 'drop', 6, HOUR, a.id)
  const had = await load(c, a.id)
  const rev = `${((had && emptied(had.rev)) || 0) + 1}.${random(9)}`
  // a device whose first folder never arrived has to hear it too, so there is a row even then
  await c.db.prepare('INSERT INTO progress (account, data, rev, at) VALUES (?1, NULL, ?2, 0) ON CONFLICT (account) DO UPDATE SET data = NULL, rev = ?2').bind(a.id, rev).run()
  return json({ rev, ok: true })
}
