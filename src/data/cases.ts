// P24: the rules of the case desk, apart from the drawing. One comparison serves the strips and the shelf, so the shelf can
// never cross out the file that is in the envelope.
import type { Lang } from '../i18n'
import { BACK, FIRST, POOL, PT, type Kind } from './cases-pool'
import { dayNumber, hash } from './cases-day'
import { hookOf, ruleOf, TAG, titleOf, type FileRow, type Files } from './files'
import { plain } from './search'

export const STRIPS = 6
export const KINDS: Record<Kind, [string, string]> = {
  p: ['person', 'pessoa'], c: ['creature', 'criatura'], o: ['object', 'objeto'], l: ['place', 'lugar'], i: ['idea or event', 'ideia ou fato'],
}
export const kindOf = (id: string, L: Lang) => KINDS[POOL[id][0]][L === 'en' ? 0 : 1]
export const nameIn = (f: FileRow, L: Lang) => (L === 'pt-BR' && !f.pt && PT[f.id]) || titleOf(f, L)
export const yearOf = (f: FileRow) => Number(f.date.slice(0, 4))
export const themesOf = (f: FileRow) => f.tags.filter((t) => TAG[t])

export const shelf = (d: Files): FileRow[] => Object.keys(POOL).map((id) => d.byId.get(id)!).filter(Boolean).sort((a, b) => Number(a.id) - Number(b.id))
/** Every file comes once before any comes back. */
export function caseOf(all: FileRow[], day: string): FileRow {
  const n = dayNumber(day)
  const round = Math.floor(n / all.length)
  const key = (f: FileRow) => hash(`mesa/${round}/${f.id}`)
  return [...all].sort((a, b) => key(a) - key(b))[n % all.length]
}
export const freeCase = (all: FileRow[], seed: string, not = '') => {
  const l = all.filter((f) => f.id !== not)
  return l[hash(`livre/${seed}`) % l.length]
}

export interface Seen {
  cls: boolean
  /** 1: the file in the envelope has a higher number; -1: lower; 0: this is the one. */
  num: number
  kind: boolean
  /** 1: it was written later; -1: earlier. */
  year: number
  themes: string[]
}
export function compare(g: FileRow, a: FileRow): Seen {
  return { cls: g.cls === a.cls, num: Math.sign(Number(a.id) - Number(g.id)), kind: POOL[g.id][0] === POOL[a.id][0], year: Math.sign(yearOf(a) - yearOf(g)), themes: themesOf(g).filter((t) => a.tags.includes(t)) }
}
/** The shelf goes by the four pencil marks only. What the themes say is left for the visitor to work out. */
const same = (x: Seen, y: Seen) => x.cls === y.cls && x.num === y.num && x.kind === y.kind && x.year === y.year
/** Could this file be the one, after what the strips said? */
export const fits = (f: FileRow, tried: FileRow[], answer: FileRow) => tried.every((g) => same(compare(g, f), compare(g, answer)))

const own = (f: FileRow, L: Lang) => (L === 'en' ? POOL[f.id][1] : POOL[f.id][2])
/** The front of the slip that falls out of the envelope. */
export const hintOf = (f: FileRow, L: Lang) => FIRST[f.id]?.[L === 'en' ? 0 : 1] ?? own(f, L) ?? hookOf(f.id, L)
const SMALL = ['uma', 'with', 'from', 'that', 'this', 'para', 'como', 'your', 'what', 'where', 'many', 'into', 'there', 'mais']
/** Does the sentence have a word of the title in it? */
export const tells = (f: FileRow, s: string) => {
  const t = ` ${plain(s).replace(/[^a-z0-9]+/g, ' ')}`
  return plain(`${f.title} ${f.pt} ${PT[f.id] ?? ''}`).split(/[^a-z]+/).some((w) => w.length > 3 && !SMALL.includes(w) && t.includes(` ${w.replace(/s$/, '')}`))
}
/** The back of it: plainer, never the same sentence twice and never a word of the title. When the plain sentence gives the
 *  title away, the back says how the thing is kept. It may still be blank. */
export const backOf = (f: FileRow, L: Lang) => {
  const b = (FIRST[f.id] && own(f, L)) || hookOf(f.id, L)
  return [b, ruleOf(f.id, L), BACK[f.id]?.[L === 'en' ? 0 : 1]].find((s) => s && s !== hintOf(f, L) && !tells(f, s)) ?? ''
}
/** One line about a file, for the draft on the strip and for the end. Some have no hook. */
export const lineOf = (f: FileRow, L: Lang) => hookOf(f.id, L) || own(f, L) || ''
/** Search by number or by name, in either language, with or without accents. */
export function find(all: FileRow[], q: string): FileRow[] {
  const s = plain(q).replace(/^\s*scp[\s-]*/, '').trim()
  if (!s) return all
  if (/^\d+$/.test(s)) {
    const n = String(Number(s))
    return all.filter((f) => f.id.startsWith(s) || String(Number(f.id)).startsWith(n)).sort((a, b) => Number(Number(b.id) === Number(s)) - Number(Number(a.id) === Number(s)))
  }
  const words = s.split(/\s+/)
  const name = (f: FileRow) => plain(`${f.title} ${f.pt} ${PT[f.id] ?? ''}`)
  return all.filter((f) => words.every((w) => name(f).includes(w))).sort((a, b) => Number(name(b).startsWith(s)) - Number(name(a).startsWith(s)))
}
/** What may be shown to a friend: how each strip did, never which file it was. */
export function result(tried: FileRow[], a: FileRow, L: Lang, head: string): string {
  const arrow = (n: number) => (n > 0 ? '↑' : n < 0 ? '↓' : '●')
  const dot = (b: boolean) => (b ? '●' : '○')
  const col = L === 'en' ? 'class, number, kind, year' : 'classe, número, tipo, ano'
  return [head, ...tried.map((g) => { const c = compare(g, a); return [dot(c.cls), arrow(c.num), dot(c.kind), arrow(c.year)].join(' ') }), `(${col})`, 'https://scpverse.com/daily/'].join('\n')
}
