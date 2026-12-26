// One vote per account and per question. The total only shows from twenty answers on: before that it would be
// telling what one or two people think, and an empty room looks sad.
import { need, who } from './auth.ts'
import { Fail, json, ownPage, readJson } from './http.ts'
import { take } from './limits.ts'
import { HOUR, type Ctx } from './types.ts'

export const ENOUGH = 20
/** Far more questions than the site has. A name made up by hand is also counted, so there has to be an end to them. */
export const MOST = 500
const EIGHT = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
/** The kinds of question that exist, and the answers each one takes. `prefer.<key>` comes from site/src/data/prefer.ts,
 *  `end.scp-079` is how somebody's visit to that page ended, and `ask.<key>` is any other question of the site. */
const POLLS: Record<string, string[]> = { prefer: ['a', 'b'], end: EIGHT, ask: EIGHT }
const answers = (poll: string): string[] => {
  const m = /^([a-z]+)\.[a-z0-9-]{1,40}$/.exec(poll)
  const l = m && Object.hasOwn(POLLS, m[1]) ? POLLS[m[1]] : null
  if (!l) throw new Fail(400, 'no_such_poll')
  return l
}

async function count(c: Ctx, poll: string) {
  const { results } = await c.db.prepare('SELECT choice, n FROM vote_totals WHERE poll = ?').bind(poll).all<{ choice: string; n: number }>()
  const total = results.reduce((s, r) => s + r.n, 0)
  if (total < ENOUGH) return { total: null, counts: null }
  return { total, counts: Object.fromEntries(answers(poll).map((k) => [k, results.find((r) => r.choice === k)?.n ?? 0])) }
}

export async function getVotes(c: Ctx): Promise<Response> {
  const poll = c.url.searchParams.get('poll') ?? ''
  answers(poll)
  const a = await who(c)
  const mine = a ? await c.db.prepare('SELECT choice FROM votes WHERE account = ? AND poll = ?').bind(a.id, poll).first<{ choice: string }>() : null
  return json({ ...(await count(c, poll)), mine: mine?.choice ?? null })
}

export async function vote(c: Ctx): Promise<Response> {
  ownPage(c)
  const a = await need(c)
  const b = await readJson(c.req, 1000)
  const poll = typeof b.poll === 'string' ? b.poll : ''
  const choice = typeof b.choice === 'string' ? b.choice : ''
  if (!answers(poll).includes(choice)) throw new Fail(400, 'bad_field', { field: 'choice' })
  await take(c, 'vote', 120, HOUR, a.id)
  const others = await c.db.prepare('SELECT COUNT(*) AS n FROM votes WHERE account = ? AND poll <> ?').bind(a.id, poll).first<{ n: number }>()
  if ((others?.n ?? 0) >= MOST) throw new Fail(429, 'too_many')
  // in one transaction: take the old answer out of the count, write the new one, count it
  await c.db.batch([
    c.db.prepare('UPDATE vote_totals SET n = n - 1 WHERE poll = ?1 AND choice = (SELECT choice FROM votes WHERE account = ?2 AND poll = ?1)').bind(poll, a.id),
    c.db.prepare('INSERT INTO votes (account, poll, choice, at) VALUES (?, ?, ?, ?) ON CONFLICT (account, poll) DO UPDATE SET choice = excluded.choice, at = excluded.at').bind(a.id, poll, choice, c.now()),
    c.db.prepare('INSERT INTO vote_totals (poll, choice, n) VALUES (?, ?, 1) ON CONFLICT (poll, choice) DO UPDATE SET n = n + 1').bind(poll, choice),
  ])
  return json({ ...(await count(c, poll)), mine: choice })
}
