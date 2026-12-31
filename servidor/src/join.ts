// How two copies of the visitor's folder become one. No import and no browser in here, on purpose: this file exists twice,
// letter for letter the same, in site/src/data/join.ts and in servidor/src/join.ts, because the two are put together by
// different programs. Change one, copy it over the other; `npm test` in servidor/ refuses them when they differ.

export interface Mine { seen: Record<string, { n: number; at: number }>; fav: string[]; notes: Record<string, unknown> }
export interface Folder { mine: Mine; extra: Record<string, string> }
/** The number of a file, as a key. */
export const ID = /^[\w-]{1,20}$/
/** What only makes sense on this device, and the pages that tell the visitor "it stays in this browser" (the numbers).
 *  To send one of them to the account, change what that page says first. */
export const STAYS = /^((sync|contact|profile|trace|trail|tale|create|055|073|079|085|093|990|1171|1230|1342|3000|3001)\.|gate(\.|$)|first\.(name|bye|said)$|shift\.|look$|cc$|files\.q$|support\.order$|5000\.why$|dispatch\.night$)/
/** What lives outside the folder's own key, and the only shape each one may have. */
export const EXTRA: Record<string, RegExp> = { 'scpverse.173.best': /^\d{1,12}(\.\d{1,6})?$/, 'scpverse.173.clearance': /^2$/ }

/** Records where the smaller number wins (a time, a count of clues). */
const LOW = new Set(['rec.scp-106.best'])
export const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

type Notes = Record<string, unknown>
const text = JSON.stringify
// a note called "toString" is a word like any other
const has = (o: object, k: string): boolean => Object.hasOwn(o, k)
const obj = (v: unknown): Notes => (isMap(v) ? v : {})
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
/** Two lists as one set, compared by content. */
const union = (a: unknown[], b: unknown[]): unknown[] => [...new Map([...a, ...b].map((x) => [text(x), x])).values()]

/** Lists where the order or a repeat says something (a chess game, the log of a machine): never mixed. One of the two stays. */
const WHOLE = new Set(['049.last', '1370.name', '330.row', '914.chess', '914.log', '939.mine', 'cameras.last', 'shift.told', 'walk.said', 'profile.by', 'profile.heard', 'profile.old', 'mon.last', '3740.name', '3740.wall'])
/** Counters that only go up: the one further on. */
const HIGH = new Set(['profile.turn'])
/** Records with an entry for each thing: every entry of both sides, and what to do when both have the same one. The other
 *  records are the state of one page, whole only with its own parts, and there this browser wins. */
type Rule = (mine: unknown, theirs: unknown) => unknown
const most: Rule = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.max(a, b) : (a ?? b))
const EACH: Record<string, Rule> = {
  been: most, 'prefer.seen': most, 'walk.gates': most, '294.once': most, 'profile.no': most, 'profile.shown': most,
  '914.found': (a, b) => union(arr(a), arr(b)).sort(), '087.trips': (a) => a, 'daily.log': (a) => a, 'daily.strips': (a, b) => (arr(a).length ? a : b),
  // the one who got further in that story
  'mon.tales': (a, b) => (Number(obj(b).n) > (Number(obj(a).n) || 0) ? b : a),
  '093.kept': (a, b) => (Array.isArray(a) && Array.isArray(b) ? union(a, b) : a),
}
const pair = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n))
/** Lists of things with a name of their own: one of each, never two versions side by side. */
const NAMED: Record<string, (mine: unknown[], theirs: unknown[]) => unknown[]> = {
  // the latest decision about each file; its address becomes a link, so it has to be one of ours
  'mon.cases': (a, b) => {
    const by = new Map<unknown, Notes>()
    for (const c of [...a, ...b]) {
      if (!isMap(c) || typeof c.route !== 'string') continue
      c.route = c.route.replace(/^#/, '')
      if (!/^\/(?![/\\])/.test(c.route as string) || !pair(c.at) || !Number.isFinite(c.when) || typeof obj(c.label).en !== 'string' || typeof obj(c.label)['pt-BR'] !== 'string') continue
      const had = by.get(c.id)
      if (!had || (c.when as number) > (had.when as number)) by.set(c.id, c)
    }
    return [...by.values()].sort((x, y) => (x.when as number) - (y.when as number)).slice(-9)
  },
  // a page of the notebook for each night; what came true on one side came true
  '990.nights': (a, b) => {
    const by = new Map<unknown, Notes>()
    for (const n of [...a, ...b]) {
      if (!isMap(n) || typeof n.d !== 'string' || !isMap(n.base) || !isMap(n.base.seen) || !isMap(n.base.been)) continue
      const had = by.get(n.d)
      if (!had) by.set(n.d, n)
      else if (!had.came && n.came && n.fate === had.fate) by.set(n.d, { ...had, came: n.came })
    }
    return [...by.values()].sort((x, y) => (String(x.d) < String(y.d) ? -1 : 1)).slice(-40)
  },
  '294.later': (a, b) => [...new Map([...b, ...a].filter(Array.isArray).map((x) => [x[0], x])).values()],
  // the visitor's own files. The same number with other words in it is work nobody may lose: it gets a number of its own
  'create.list': (a, b) => {
    const out = a.filter((x) => isMap(x) && typeof x.n === 'number') as Notes[]
    const rest = (x: Notes) => text({ ...x, n: 0 })
    for (const x of b) {
      if (!isMap(x) || typeof x.n !== 'number') continue
      const had = out.find((o) => o.n === x.n)
      if (!had) out.push(x)
      // a file of the first version, already rewritten here in the second, is the same one
      else if (!(had.old && x.v !== 2) && !out.some((o) => rest(o) === rest(x))) {
        let n = x.n
        while (out.some((o) => o.n === n)) n = n >= 9999 ? 1000 : n + 1
        out.push({ ...x, n })
      }
    }
    return out
  },
}
/** The interview is one thing in three notes: seven answers, the seven pairs they answer and the taste they gave. */
const answers = (n: Notes) => {
  const p = arr(n['taste.picks'])
  return p.length <= 7 && p.every((x) => x === 0 || x === 1) ? p.length : 0
}
/** Colours are drawn into the page as they are. */
const cups = (v: unknown): string => {
  try {
    return text(arr(JSON.parse(String(v))).filter((c) => Array.isArray(c) && typeof c[0] === 'string' && /^[#\w(),.%\s-]{1,60}$/.test(String(c[1]))))
  } catch {
    return '[]'
  }
}

/** Joins the notes. Where the two disagree and there is no rule, `me` wins. Doing it twice changes nothing. */
export function joinNotes(me: Notes, other: Notes): Notes {
  const out: Notes = {}
  for (const k of new Set([...Object.keys(other), ...Object.keys(me)])) {
    if (k === '__proto__') continue
    // which version this browser has seen is only true of this browser
    if (k.startsWith('sync.')) {
      if (has(me, k)) out[k] = me[k]
      continue
    }
    const v = has(me, k) ? me[k] : undefined
    const o = has(other, k) ? other[k] : undefined
    if (has(NAMED, k)) out[k] = NAMED[k](arr(v), arr(o))
    else if (WHOLE.has(k)) out[k] = arr(v).length ? v : arr(o)
    else if (has(EACH, k)) out[k] = Object.fromEntries([...new Set([...Object.keys(obj(o)), ...Object.keys(obj(v))])].map((i) => [i, has(obj(v), i) ? (has(obj(o), i) ? EACH[k](obj(v)[i], obj(o)[i]) : obj(v)[i]) : obj(o)[i]]))
    else if (v === undefined) out[k] = k === '294.cups' ? cups(o) : o
    else if (Array.isArray(v) && Array.isArray(o)) out[k] = union(v, o)
    else if (k.startsWith('rec.') && typeof v === 'number' && typeof o === 'number') out[k] = LOW.has(k) ? Math.min(v, o) : Math.max(v, o)
    else if (HIGH.has(k)) out[k] = most(v, o)
    else out[k] = v
  }
  const from = answers(other) > answers(me) ? other : me
  for (const k of ['taste.picks', 'taste.deck', 'taste.order']) {
    const v = from[k] ?? (k === 'taste.order' ? me[k] ?? other[k] : undefined)
    if (v === undefined) delete out[k]
    else out[k] = v
  }
  // read and thrown away on one side: it does not come back on the wall
  if (Array.isArray(out['294.told'])) out['294.later'] = arr(out['294.later']).filter((x) => !(out['294.told'] as unknown[]).includes((x as unknown[])[0]))
  // what was on the table of the other side goes to the shelf, if there is something else on this one
  const now = other['create.now']
  const here = me['create.now']
  if (isMap(now) && isMap(here) && now.n !== here.n && arr(now.ops).length && !arr(out['create.list']).some((x) => (x as Notes).n === now.n)) out['create.list'] = [...arr(out['create.list']), now]
  return out
}
/** What opened when, kept files and the 173 record. `me` is the side that wins where there is no rule. */
export function joinFolders(me: Folder, other: Folder): Folder {
  const seen: Mine['seen'] = { ...me.mine.seen }
  for (const [id, s] of Object.entries(other.mine.seen)) {
    if (!ID.test(id) || id === '__proto__' || typeof s?.n !== 'number' || typeof s.at !== 'number') continue
    const had = has(seen, id) ? seen[id] : null
    seen[id] = { n: Math.max(s.n, had?.n ?? 0), at: Math.max(s.at, had?.at ?? 0) }
  }
  const fav = [...new Set([...me.mine.fav, ...other.mine.fav.filter((x) => typeof x === 'string' && ID.test(x))])]
  const extra: Folder['extra'] = {}
  for (const k of Object.keys(EXTRA)) {
    const [v, o] = [me.extra, other.extra].map((e) => (typeof e[k] === 'string' && EXTRA[k].test(e[k]) ? e[k] : null))
    const best = v && o && k.endsWith('.best') && Number(o) > Number(v) ? o : (v ?? o)
    if (best) extra[k] = best
  }
  return { mine: { seen, fav, notes: joinNotes(me.mine.notes, other.mine.notes) }, extra }
}
/** What this side has not touched since the two were last equal (`same`: names of notes, and FAV for the kept files) is no
 *  opinion of its own: there the other side is right, also about what it took out. */
export const FAV = '*fav'
export function yieldTo(me: Folder, same: Iterable<string>): Folder {
  const notes = { ...me.mine.notes }
  let fav = me.mine.fav
  for (const k of same) {
    if (k === FAV) fav = []
    else if (!k.startsWith('sync.')) delete notes[k]
  }
  return { ...me, mine: { ...me.mine, fav, notes } }
}
