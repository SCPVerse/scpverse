// SCP-458: from the time a tray stood in front of each tub to a pizza. No chance in it: the same walk makes the same pizza.
import { FOOD, type Food } from './scp458-lines'

export interface Recipe {
  top: { id: Food; k: number }[]
  thick: boolean
  kind: 'one' | 'all' | 'rush'
  seed: number
  /** A topping laid as one neat ring round the edge. */
  ring?: Food
}
export type Times = Partial<Record<Food, number>>

/** The first moment in front of a tub is only passing by. */
export const PASSING = 400
/** Nobody likes olives for ten minutes: the tray was simply left there. */
export const MOST = 5000
export const total = (t: Times) => Object.values(t).reduce((a, b) => a + b, 0)

/** `before`: what the box noticed on other visits, as shares that add up to 1. */
export function bake(t: Times, before: Times = {}): Recipe {
  const all = total(t)
  if (all < 700) return { top: [{ id: 'cheese', k: 1 }], thick: false, kind: 'rush', seed: 3 }
  const old = total(before)
  const share = FOOD.map((id) => ({ id, k: ((t[id] ?? 0) / all) * (old ? 0.72 : 1) + (old ? ((before[id] ?? 0) / old) * 0.28 : 0) })).sort((a, b) => b.k - a.k)
  const even = share[0].k < 0.24 && share.filter((s) => s.k > 0.06).length > 5
  const top = share.filter((s) => s.k > 0.055).slice(0, even ? 8 : 5)
  const sum = top.reduce((a, s) => a + s.k, 0)
  return { top: top.map((s) => ({ id: s.id, k: s.k / sum })), thick: all > 11000, kind: even ? 'all' : 'one', seed: 7 + FOOD.indexOf(top[0].id) * 13 + top.length }
}
/** What stays for the next visit: taste moves slowly. */
export function learn(t: Times, before: Times): Times {
  const all = total(t)
  if (all < 700) return before
  const old = total(before)
  const out: Times = {}
  for (const id of FOOD) {
    const k = ((t[id] ?? 0) / all) * (old ? 0.5 : 1) + (old ? ((before[id] ?? 0) / old) * 0.5 : 0)
    if (k > 0.01) out[id] = Math.round(k * 1000) / 1000
  }
  return out
}
/** Nine of the fourteen tubs, in another order on every visit. The first visit is always the same. */
export function counter(visit: number): Food[] {
  const first: Food[] = ['basil', 'corn', 'onion', 'cheese', 'pineapple', 'olive', 'sausage', 'mushroom', 'chocolate']
  if (!visit) return first
  const rest = [...FOOD]
  const out: Food[] = []
  let s = visit * 7919 + 17
  while (out.length < 9) {
    s = (s * 48271) % 2147483647
    out.push(rest.splice(s % rest.length, 1)[0])
  }
  return out
}
