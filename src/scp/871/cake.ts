// SCP-871: the rules, taken from the file, with nothing drawn. A cake is cut from the middle to the rim, so a piece
// weighs what its angle says and the tenth of the file is an exact number.
import { getNote, setNote } from '../../store'
import { yuleNow } from '../../data/yule'

export const HOUR = 3_600_000
/** The file says "approximately 24 hours". */
export const DAY = 24 * HOUR
/** Leave more than this and there is another one tomorrow. */
export const TENTH = 0.1
/** Ours: nobody who stayed away is punished with more tables than this. */
export const TABLES = 4
/** One replacement in twenty comes out very different. */
export const BIG = 0.05
export const CELLS = 237
export const FULL = Math.PI * 2

export type Kind = 'layer' | 'ring' | 'torte' | 'tall'
export type Part = 'top' | 'fill' | 'sponge' | 'coat' | 'edge' | 'drip' | 'kind'
export interface Recipe {
  kind: Kind
  /** vanilla, chocolate, carrot, red, white */
  sponge: number
  /** strawberry, chocolate, caramel, cream, blueberry */
  fill: number
  /** cream, chocolate, pink, caramel, coconut */
  coat: number
  /** cherry, strawberry, blueberry, orange, shavings, sprinkles */
  top: number
  /** rosettes, pearls, waves */
  edge: number
  /** a glaze running down the side: 0 none, 1 chocolate, 2 caramel, 3 red */
  drip: number
}
/** a0 to a1 in radians, and how much of it was eaten from the tip, 0 to 1. `at`: the platter, or somebody's plate. */
export interface Piece { id: number; a0: number; a1: number; e: number; at: 'dish' | 0 | 1 | 2 }
export const wide = (p: Piece) => p.a1 - p.a0
export const mass = (p: Piece) => (wide(p) / FULL) * (1 - p.e)
export const weigh = (l: Piece[]) => l.reduce((s, p) => s + mass(p), 0)

const roll = (seed: number, i: number) => {
  let h = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i + 1, 0xc2b2ae35)) >>> 0
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}
const FIRST: Recipe = { kind: 'layer', sponge: 0, fill: 0, coat: 0, top: 0, edge: 0, drip: 0 }
const MANY: Record<Exclude<Part, 'kind'>, number> = { sponge: 5, fill: 5, coat: 5, top: 6, edge: 3, drip: 4 }
const KINDS: Kind[] = ['layer', 'ring', 'tall', 'torte']
/** Another value of the same thing, never the one it had. */
const other = (now: number, n: number, r: number) => (now + 1 + Math.floor(r * (n - 1))) % n
/** From one day to the next: one small thing, or, one time in twenty, another cake altogether. */
function next(c: Recipe, seed: number, gen: number): { c: Recipe; part: Part } {
  const r = (k: number) => roll(seed, gen * 16 + k)
  if (r(0) < BIG) {
    return { c: { kind: KINDS[other(KINDS.indexOf(c.kind), 4, r(1))], sponge: other(c.sponge, 5, r(2)), fill: other(c.fill, 5, r(3)), coat: other(c.coat, 5, r(4)), top: other(c.top, 6, r(5)), edge: Math.floor(r(6) * 3), drip: Math.floor(r(7) * 4) }, part: 'kind' }
  }
  // what is on the outside changes more often: it is what people notice
  const list: Exclude<Part, 'kind'>[] = c.kind === 'ring' ? ['top', 'drip', 'coat', 'sponge', 'top'] : ['top', 'coat', 'drip', 'edge', 'fill', 'sponge', 'top']
  const part = list[Math.floor(r(1) * list.length)]
  return { c: { ...c, [part]: other(c[part], MANY[part], r(2)) }, part }
}
/** The cake of day `gen`, and what makes it different from the one before. */
export function recipe(seed: number, gen: number): { c: Recipe; part: Part | null } {
  let c = FIRST
  let part: Part | null = null
  // the cake next door is not our first one
  for (let i = 1; i <= gen; i++) ({ c, part } = next(c, seed, i))
  return { c, part }
}
/** Some other cake of the 237. */
export function stranger(seed: number): Recipe {
  const r = (n: number, k: number) => Math.floor(roll(seed, 900 + k) * n)
  return { kind: KINDS[r(4, 0)], sponge: r(5, 1), fill: r(5, 2), coat: r(5, 3), top: r(6, 4), edge: r(3, 5), drip: r(4, 6) }
}

/** One cut from the middle to the rim. Null when the knife went into a cut that was already there. */
export function split(list: Piece[], a: number, id: () => number): Piece[] | null {
  const near = 0.075
  for (const p of list) {
    if (p.at !== 'dish') continue
    const t = p.a0 + ((((a - p.a0) % FULL) + FULL) % FULL)
    if (t >= p.a1) continue
    return open(list, p, t, near, id)
  }
  return null
}
/** A cake nobody has touched has a negative id: its first cut makes no piece, it only opens it. */
function open(list: Piece[], p: Piece, t: number, near: number, id: () => number): Piece[] | null {
  const rest = list.filter((q) => q !== p)
  if (p.id < 0) return [...rest, { ...p, id: id(), a0: t, a1: t + FULL }]
  if (t - p.a0 < near || p.a1 - t < near) return null
  return [...rest, { ...p, id: id(), a1: t }, { ...p, id: id(), a0: t }]
}

let nth = 0
export const newId = () => ++nth
export const uncut = (): Piece => ({ id: -newId(), a0: 0, a1: FULL, e: 0, at: 'dish' })

/** What each of them still wants today, in parts of a cake, and the most they take in one go. */
export const WANT = [0.34, 0.375, 0.12]
export const GUARD = 0.5
export const EIGHTH = 0.125
export const THIN = 0.062

// ------------------------------------------------ from one day to the next
export interface Cake { gen: number; p: Piece[] }
export interface Save {
  v: 1
  seed: number
  /** The last cake that has appeared in this cell. */
  gen: number
  cell: number
  /** here: there is cake on the table · done: eaten to the last crumb · left: somebody closed the door on it */
  st: 'here' | 'done' | 'left'
  /** When the cake on the table appeared. */
  came: number
  /** When the last one was finished. */
  over: number
  cakes: Cake[]
  want: number[]
  guard: boolean
  bins: number
  /** How many were finished in this cell by this visitor. */
  eaten: number
  touched: boolean
}
const KEY = '871.cell'
export const nowMs = () => yuleNow().getTime()
export const save = (s: Save) => setNote(KEY, s)
const fresh = (): Save => {
  const seed = Math.floor(Math.random() * 1e9)
  return { v: 1, seed, gen: 0, cell: 1 + Math.floor(roll(seed, 5) * CELLS), st: 'here', came: nowMs(), over: 0, cakes: [{ gen: 0, p: [uncut()] }], want: [...WANT], guard: false, bins: 0, eaten: 0, touched: false }
}
export type News = 'first' | 'same' | 'next' | 'away' | 'more' | 'many'
/** What the door opens on. `news` says what the crew has to tell. */
export function wake(): { s: Save; news: News } {
  const old = getNote<Partial<Save>>(KEY, {})
  if (old.v !== 1 || !Array.isArray(old.cakes)) {
    const s = fresh()
    save(s)
    return { s, news: 'first' }
  }
  const s: Save = { ...fresh(), ...old } as Save
  // ids start again with the page
  s.cakes = s.cakes.map((c) => ({ gen: c.gen, p: c.p.map((p) => ({ ...p, id: p.id < 0 ? -newId() : newId() })) }))
  const now = nowMs()
  // a clock that went backwards
  if (s.came > now + HOUR) s.came = now
  if (s.over > now + HOUR) s.over = now
  const day = (from: number) => Math.floor((now - from) / DAY)
  const table = (gen: number): Cake => ({ gen, p: [uncut()] })
  const seat = () => Object.assign(s, { st: 'here', want: [...WANT], guard: false, bins: 0, touched: false })
  if (s.st === 'done' || (s.st === 'here' && !s.touched)) {
    const from = s.st === 'done' ? s.over : s.came
    const k = day(from)
    if (k < 1) return { s, news: 'same' }
    s.gen += k
    s.came = from + k * DAY
    s.cakes = [table(s.gen)]
    seat()
    save(s)
    return { s, news: k > 1 ? 'away' : 'next' }
  }
  const k = day(s.came)
  if (k < 1) return { s, news: 'same' }
  // the same rule as at the door: a tenth or less counts as eaten
  const rest = s.cakes.map((c) => ({ ...c, p: c.p.map((p) => ({ ...p, at: 'dish' as const })) })).filter((c) => weigh(c.p) > TENTH)
  s.gen += k
  s.came += k * DAY
  if (!rest.length) {
    s.cakes = [table(s.gen)]
    seat()
    save(s)
    return { s, news: k > 1 ? 'away' : 'next' }
  }
  // each one that was left brings another, every day, and stays
  const all = rest.length * 2 ** Math.min(k, 12)
  s.cakes = [...rest, ...Array.from({ length: Math.min(TABLES, all) - rest.length }, (_, i) => table(s.gen + i * 3))].slice(0, TABLES)
  seat()
  save(s)
  return { s, news: all > TABLES ? 'many' : 'more' }
}
