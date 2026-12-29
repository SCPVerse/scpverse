// P23: the web behind the cork board. The strings come from public/data/links.json (tools/build-links.py), where each one
// has a reason that was checked. The same web on every screen, so the shortest way promised is always there to be walked.
import type { Lang } from '../i18n'
import { hash } from './cases-day'

export type Kind = 'made' | 'met' | 'test' | 'cite' | 'person' | 'group' | 'team' | 'theme' | 'weak'
export interface Link { to: string; kind: Kind; why: [string, string] }
export interface Web { ids: string[]; near: Map<string, Link[]>; names: Record<string, [string, string]> }
export type Level = 'short' | 'mid' | 'long'
export interface Deal { a: string; b: string; par: number }

export const KIND: Record<Kind, [string, string]> = {
  made: ['One came from the other', 'Uma saiu da outra'], met: ['They met', 'Já se encontraram'], test: ['Test log', 'Registro de teste'], cite: ['A mention', 'Uma fala da outra'],
  person: ['Same person', 'Mesma pessoa'], group: ['Same group', 'Mesmo grupo'], team: ['Same task force', 'Mesma força-tarefa'],
  theme: ['Same subject', 'Mesmo assunto'], weak: ['Thin string', 'Fio fraco'],
}
export const whyOf = (l: Link, L: Lang) => l.why[L === 'en' ? 0 : 1]
export const kindOf = (l: Link, L: Lang) => KIND[l.kind][L === 'en' ? 0 : 1]

type Raw = { kinds: Kind[]; edges: [string, string, number, string, string][]; names: Record<string, [string, string]> }
let once: Promise<Web> | null = null
export function loadWeb(): Promise<Web> {
  once ??= fetch(`${import.meta.env.BASE_URL}data/links.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<Raw>
    })
    .then((d) => {
      const near = new Map<string, Link[]>()
      const put = (from: string, l: Link) => near.get(from)?.push(l) ?? near.set(from, [l])
      for (const [a, b, k, en, pt] of d.edges) {
        put(a, { to: b, kind: d.kinds[k], why: [en, pt] })
        put(b, { to: a, kind: d.kinds[k], why: [en, pt] })
      }
      // no order that means anything, but always the same one
      for (const [id, l] of near) l.sort((x, y) => hash(id + x.to) - hash(id + y.to))
      return { ids: [...near.keys()].sort((a, b) => Number(a) - Number(b)), near, names: d.names }
    })
    .catch((e) => {
      once = null
      throw e
    })
  return once
}

/** How many strings each file is from `goal`. */
export function far(web: Web, goal: string): Map<string, number> {
  const d = new Map([[goal, 0]])
  const q = [goal]
  for (const v of q) for (const l of web.near.get(v) ?? []) if (!d.has(l.to)) d.set(l.to, d.get(v)! + 1), q.push(l.to)
  return d
}
export const linkOf = (web: Web, a: string, b: string) => web.near.get(a)?.find((l) => l.to === b)
/** One of the shortest ways: among equals, the one with the fewest thin strings. */
export function way(web: Web, a: string, b: string): string[] {
  const d = far(web, b)
  const cost = new Map([[b, 0]])
  const next = new Map<string, string>()
  // `far` meets the files in order of distance, so every step ahead is already priced
  for (const [v, k] of d) {
    if (v === b) continue
    let low = Infinity
    for (const l of web.near.get(v)!) {
      if (d.get(l.to) !== k - 1) continue
      const c = cost.get(l.to)! + (l.kind === 'weak' ? 1 : 0)
      if (c < low) low = c, next.set(v, l.to)
    }
    cost.set(v, low)
  }
  const out = [a]
  for (let v = a; v !== b; out.push(v)) v = next.get(v)!
  return out
}
const isThin = (web: Web, w: string[]) => w.some((x, i) => i > 0 && linkOf(web, w[i - 1], x)?.kind === 'weak')
const SPAN: Record<Level, [number, number]> = { short: [2, 2], mid: [3, 3], long: [4, 5] }
/** Two files to join. `known` is the list of files people know best; the way between them may go through any other. */
export function deal(web: Web, known: string[], seed: string, level: Level): Deal {
  const [lo, hi] = SPAN[level]
  const l = known.filter((id) => (web.near.get(id)?.length ?? 0) > 1)
  for (let n = 0; ; n++) {
    const a = l[hash(`${seed}/a${n}`) % l.length]
    const d = far(web, a)
    const ends = l.filter((id) => d.get(id)! >= lo && d.get(id)! <= hi)
    if (!ends.length) continue
    const b = ends[hash(`${seed}/b${n}`) % ends.length]
    // a thin string may be pulled, but nobody has to
    if (n < 200 && isThin(web, way(web, a, b))) continue
    return { a, b, par: d.get(b)! }
  }
}
