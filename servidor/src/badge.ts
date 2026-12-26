// What the badge carries besides the codename: the names to choose from, once, and the sector.
// An account from before this had no row here, and that already says everything: nothing to choose, no sector.
import { need, type Account } from './auth.ts'
import { inBeta } from './beta.ts'
import { Fail, json, ownPage, readJson } from './http.ts'
import { take } from './limits.ts'
import { newCodename } from './names.ts'
import { SECTORS } from './sectors.ts'
import { DAY, type Ctx, type Statement } from './types.ts'

interface Row { names: string | null; sector: string | null }
const load = (c: Ctx, id: string) => c.db.prepare('SELECT names, sector FROM badge WHERE account = ?').bind(id).first<Row>()

/** Two more names, different from the one the account already has. */
function others(mine: string): string {
  const all = new Set<string>()
  while (all.size < 2) {
    const n = newCodename()
    if (n !== mine) all.add(n)
  }
  return [...all].join()
}
/** Written together with a new account. If the account was not written after all, neither is this. */
export const firstNames = (c: Ctx, id: string, codename: string): Statement => c.db.prepare('INSERT INTO badge (account, names) SELECT id, ?2 FROM accounts WHERE id = ?1 ON CONFLICT DO NOTHING').bind(id, others(codename))

const offered = (a: Account, r: Row | null): string[] | null => (r?.names ? [a.codename, ...r.names.split(',')] : null)
export async function badgeOf(c: Ctx, a: Account) {
  const r = await load(c, a.id)
  return { beta: inBeta(a.created), names: offered(a, r), sector: r?.sector ?? null }
}

/** One of the three offered names, once. */
export async function pickName(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const b = await readJson(c.req, 200)
  const row = await load(c, a.id)
  const names = offered(a, row)
  if (!names) throw new Fail(409, 'already')
  if (typeof b.codename !== 'string' || !names.includes(b.codename)) throw new Fail(400, 'bad_field', { field: 'codename' })
  // OR IGNORE: the name may have gone to somebody else since it was offered. Two windows at once: only one finds the names there
  const done = await c.db.batch([
    c.db.prepare('UPDATE OR IGNORE accounts SET codename = ?2 WHERE id = ?1 AND EXISTS (SELECT 1 FROM badge WHERE account = ?1 AND names = ?3)').bind(a.id, b.codename, row!.names),
    c.db.prepare('UPDATE badge SET names = NULL WHERE account = ?1 AND names = ?3 AND (SELECT codename FROM accounts WHERE id = ?1) = ?2').bind(a.id, b.codename, row!.names),
  ])
  if (!done[1].meta.changes) {
    // nothing changes here if the other window has already chosen
    const again = await c.db.prepare('UPDATE badge SET names = ?2 WHERE account = ?1 AND names = ?3').bind(a.id, others(a.codename), row!.names).run()
    throw new Fail(409, again.meta.changes ? 'taken' : 'already')
  }
  // the old name may be on the wall
  c.memo.delete('board')
  return json({ codename: b.codename })
}

export async function pickSector(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const { sector } = await readJson(c.req, 200)
  if (sector !== null && !(SECTORS as readonly unknown[]).includes(sector)) throw new Fail(400, 'bad_field', { field: 'sector' })
  const had = (await load(c, a.id))?.sector ?? null
  if (had !== sector) {
    await take(c, 'sector', 6, DAY, a.id)
    await c.db.prepare('INSERT INTO badge (account, sector) VALUES (?1, ?2) ON CONFLICT (account) DO UPDATE SET sector = ?2').bind(a.id, sector as string | null).run()
  }
  return json({ sector })
}
