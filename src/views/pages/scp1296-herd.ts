// SCP-1296: what the visitor's browser remembers of it. The order still on the road, and the llamas that already came.
// Small on purpose: the page and the delivery on other pages (scp1296-stray.ts) both read from here.
import { getNote, setNote } from '../../store'

/** The words of the leaflet, in the order the salesman repeats them. */
export const WORDS = ['three', 'big', 'small', 'blue', 'robot', 'alpaca', 'invisible', 'fast', 'used', 'lawyer', 'elegant', 'grumpy'] as const
export type Word = (typeof WORDS)[number]
/** The prices he knows. The numbers are read aloud, so there is a list of them. */
export const PRICES = ['4500', '3300', '1700', '1140', '90', '20802', '356190', '1200'] as const
export type Price = (typeof PRICES)[number]
export interface Order { w: Word[]; p: Price; at: number; /** which face the driver has today */ d: number; /** llamas on board for other people, 2 to 8 */ n: number }
/** One llama in the field: its words, and the number that gives it a coat. */
export interface One { w: Word[]; s: number }

const known = (w: unknown): Word[] => (Array.isArray(w) ? WORDS.filter((k) => w.includes(k)) : [])
export const MAX = 12
/** The shortest ordinary delivery in the file took three minutes. */
export const SOONEST = 3 * 60_000

export function openOrder(): Order | null {
  const o = getNote<Partial<Order>>('1296.order', {})
  if (typeof o.at !== 'number' || !o.at) return null
  return { w: known(o.w), p: PRICES.find((p) => p === o.p) ?? '4500', at: o.at, d: Math.abs(Math.floor(o.d ?? 0)) % 4, n: Math.max(2, Math.min(8, Math.floor(o.n ?? 4))) }
}
/** The car may turn up now. */
export const due = (o = openOrder()) => !!o && Date.now() - o.at >= SOONEST

/** No pattern: three cost less than one, as in the tests. */
export function priceOf(w: Word[]): Price {
  if (w.includes('robot')) return w.includes('three') ? '1200' : '356190'
  if (w.includes('three')) return '3300'
  if (!w.length) return '4500'
  if (w.includes('alpaca')) return '1700'
  return (['1140', '90', '20802', '1700'] as const)[w.reduce((a, k) => a + WORDS.indexOf(k) * 7 + 3, 0) % 4]
}
export function place(w: Word[]): Order {
  const last = getNote<number>('1296.driver', -1)
  const d = (last + 1 + Math.floor(Math.random() * 2)) % 4
  setNote('1296.driver', d)
  const o: Order = { w: known(w), p: priceOf(w), at: Date.now(), d, n: 2 + Math.floor(Math.random() * 7) }
  setNote('1296.order', o)
  return o
}
export const herd = (): One[] => getNote<One[]>('1296.herd', []).filter((o) => o && typeof o === 'object').map((o) => ({ w: known(o.w), s: Number(o.s) || 0 }))
/** Signed: the order is closed and its llamas belong to the field. The oldest one never leaves it. */
export function sign(o: Order): One[] {
  const now = herd()
  const base = Math.floor(Math.random() * 900) + 1
  const own = o.w.filter((k) => k !== 'three')
  const got: One[] = Array.from({ length: o.w.includes('three') ? 3 : 1 }, (_, i) => ({ w: own, s: own.length || i ? base + i * 7 : 0 }))
  const all = [...now, ...got]
  while (all.length > MAX) all.splice(1, 1)
  setNote('1296.herd', all)
  setNote('1296.order', {})
  setNote('rec.scp-1296.best', (getNote<number | null>('rec.scp-1296.best', 0) ?? 0) + got.length)
  return got
}
/** She was signed for on another page, and the visitor followed her: the page opens at the field, once. */
export const following = { on: false }
