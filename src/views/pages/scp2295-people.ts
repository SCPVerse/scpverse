// SCP-2295: the four people who sleep on this ward, embroidered on the curtain with their ages.
// Each one has something wrong, shown as stitches of a duller thread that can be pulled out.
import { cross, patchFrom, STITCH, stitchText, stitchWidth, type Fab, type G2, type Patch, type Pt } from './scp2295-art'

export type Ill = 'heart' | 'lungs' | 'skin' | 'head'
type Cell = [col: number, row: number]
type Ink = [string, string]
export interface Person { ill: Ill; age: number; skin: Ink; hair: Ink; gown: Ink; style: number }
/** From left to right on the cloth. The bear always goes to the youngest of the ones who need it. */
export const PEOPLE: Person[] = [
  { ill: 'heart', age: 50, skin: ['#e9b48c', '#b97d58'], hair: ['#e4e6ee', '#a9adc0'], gown: ['#8fd0c4', '#4f8f8b'], style: 0 },
  { ill: 'lungs', age: 38, skin: ['#a9683f', '#75411f'], hair: ['#2b2430', '#15111a'], gown: ['#f2d58a', '#b8964b'], style: 1 },
  { ill: 'skin', age: 24, skin: ['#f3c8a2', '#c48f66'], hair: ['#c4562f', '#84331a'], gown: ['#f0a9b4', '#b3667a'], style: 2 },
  { ill: 'head', age: 18, skin: ['#c98757', '#8d5631'], hair: ['#4a2f22', '#291812'], gown: ['#a9b9f2', '#6675bd'], style: 3 },
]
export const COLS = 17
export const ROWS = 44
export const who = (ill: Ill) => PEOPLE.findIndex((p) => p.ill === ill)

const inHead = (c: number, r: number) => ((c - 8) / 4.7) ** 2 + ((r - 5) / 5.2) ** 2 <= 1
const hairy = (s: number, c: number, r: number) => {
  if (s === 0) return inHead(c, r) && (r < 2 || (r < 5 && (c < 5 || c > 11)))
  if (s === 1) return inHead(c, r) && (r < 3 || (r > 7 && Math.abs(c - 8) > 1) || r > 8)
  if (s === 2) return (inHead(c, r) && (r < 3 || (r < 4 && c < 8))) || ((c === 3 || c === 13) && r > 2 && r < 13) || ((c === 4 || c === 12) && r > 3 && r < 13 && (r > 8 || !inHead(c, r) || c === 4 || c === 12))
  return ((c - 8) / 6) ** 2 + ((r - 2.4) / 4) ** 2 <= 1 && (r < 3 || Math.abs(c - 8) > 3.5)
}
const colour = (p: Person, c: number, r: number): Ink | null => {
  if (hairy(p.style, c, r)) return p.hair
  if (inHead(c, r)) return p.skin
  if (r === 11 && c > 6 && c < 10) return p.skin
  if (r > 11 && r < 29 && Math.abs(c - 8) <= (r === 12 ? 4 : 4.6 + (r > 24 ? 0.6 : 0))) return p.gown
  if (r > 12 && r < 26 && (Math.abs(c - 8) === 6 || Math.abs(c - 8) === 7)) return r < 18 ? p.gown : p.skin
  if (r > 28 && r < 41 && Math.abs(c - 8) > 0.5 && Math.abs(c - 8) < 4) return p.skin
  if (r > 40 && r < 43 && Math.abs(c - 8) > 0.5 && Math.abs(c - 8) < 5) return ['#fff3de', '#cdb596']
  return null
}
const HEART = ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000']
/** The stitches that are wrong. For the lungs, one list for each side. */
const ILL: Record<Ill, Cell[][]> = {
  heart: [HEART.flatMap((q, r) => [...q].flatMap((v, c) => (v === '1' ? [[c + 5, r + 14] as Cell] : [])))],
  lungs: [-1, 1].map((d) => Array.from({ length: 11 }, (_, r) => r).flatMap((r) => [1, 2, 3, 4].filter((k) => k <= (r < 2 ? 2 : r < 4 ? 3 : 4) && !(r > 8 && k < 2)).map((k) => [8 + d * k, r + 13] as Cell))),
  // its right side, so on our left: the stomach and the leg under it
  skin: [Array.from({ length: 21 }, (_, r) => r + 18).flatMap((r) => (r < 29 ? [4, 5, 6, 7, 8, 9].filter((c) => c < 9 || r < 25) : [5, 6, 7]).map((c) => [c, r] as Cell))],
  head: [Array.from({ length: 4 }, (_, r) => r).flatMap((r) => [5, 6, 7, 8, 9, 10, 11].filter((c) => hairy(3, c, r)).map((c) => [c, r] as Cell))],
}
const DULL: Record<Ill, Ink> = { heart: ['#8d5f73', '#5e3b4e'], lungs: ['#6b6470', '#443f4b'], skin: ['#8b5a3c', '#5d3823'], head: ['#8b8893', '#5f5c69'] }
/** The edge of each piece of cloth, in stitches. */
const EDGE: Record<Ill, Pt[][]> = {
  heart: [[[6, 13.6], [8.5, 14.8], [11, 13.6], [12.6, 15.4], [12.2, 18], [8.5, 21.6], [4.8, 18], [4.4, 15.4]]],
  lungs: [[[7.9, 12.6], [6, 12.8], [3.8, 16.5], [3.5, 24.4], [6.4, 24], [8, 21.5]], [[9.1, 12.6], [11, 12.8], [13.2, 16.5], [13.5, 24.4], [10.6, 24], [9, 21.5]]],
  skin: [[[3.6, 17.4], [10.4, 17.4], [10.2, 25.2], [8.9, 29], [8.4, 39.6], [4.6, 39.6], [4.7, 29]], [[4.3, 19.4], [8.6, 19], [8.8, 24.6], [7.9, 28.6], [7.7, 36.4], [5.3, 36.4], [5.2, 28.6]]],
  head: [[]],
}
/** Where each loose thread leaves the cloth, in stitches. The heart and the lungs share one. */
export const LOOSE: Record<'heart' | 'skin' | 'head', Pt> = { heart: [5.4, 19.4], skin: [5.2, 38.6], head: [11.4, 2.6] }

export interface Place { x: number; y: number; u: number }
export const spotOf = (p: Place, [c, r]: Pt): Pt => [p.x + c * p.u, p.y + r * p.u]
export const patchesFor = (ill: Ill, p: Place): Patch[] => EDGE[ill].filter((e) => e.length).map((e) => patchFrom(e.map((q) => spotOf(p, q)), p.u / 9))

const sick = new Set<string>()
for (const p of PEOPLE) ILL[p.ill].flat().forEach(([c, r]) => sick.add(`${p.ill}${c},${r}`))
/** Everything that never changes: the figure and its age. */
export function drawPerson(g: G2, p: Person, at: Place) {
  const { x, y, u } = at
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (sick.has(`${p.ill}${c},${r}`)) continue
    const k = colour(p, c, r)
    if (k) cross(g, x + c * u, y + r * u, u, ...k)
  }
  const v = u * 0.92
  const t = String(p.age)
  stitchText(g, t, x + (COLS * u - stitchWidth(t, v)) / 2, y + (ROWS + 1) * u, v, '#fff3de', '#cdb596')
}
/** The stitches of the ill part. `gone` is how much was pulled out; `sewn` is the cloth they were made again from. */
export function drawIll(g: G2, p: Person, at: Place, gone: number, sewn?: Fab[], alpha = 1) {
  const { x, y, u } = at
  const parts = ILL[p.ill]
  const all = parts.flat()
  g.save()
  g.globalAlpha *= alpha
  parts.forEach((cells, k) => cells.forEach(([c, r], i) => {
    if (sewn) {
      // skin is two cloths, one over the other: both show
      const f = p.ill === 'skin' ? sewn[(c + r) % 4 < 2 ? 0 : 1] ?? sewn[0] : sewn[k] ?? sewn[0]
      return cross(g, x + c * u, y + r * u, u, ...STITCH[f])
    }
    const n = parts.length > 1 ? (r - 13) * 8 + c : i
    const out = 1 - (parts.length > 1 ? n / 90 : n / all.length) <= gone
    if (p.ill === 'head') return cross(g, x + c * u, y + r * u, u, ...(out ? DULL.head : p.hair))
    // scorched thread is never all one brown
    const burnt: Ink = (c * 7 + r * 5) % 4 === 0 ? ['#a87350', '#6f4730'] : (c * 3 + r * 7) % 5 === 0 ? ['#5e3a2a', '#3d241a'] : DULL.skin
    if (!out) return cross(g, x + c * u, y + r * u, u, ...(p.ill === 'skin' ? burnt : DULL[p.ill]))
    // four needle holes where a stitch was
    g.fillStyle = 'rgb(14 16 58 / 0.5)'
    g.fillRect(x + (c + 0.1) * u, y + (r + 0.1) * u, u * 0.2, u * 0.2)
    g.fillRect(x + (c + 0.7) * u, y + (r + 0.7) * u, u * 0.2, u * 0.2)
  }))
  g.restore()
}
/** Eyes and mouth: one stitch each, so that they can close. */
export function drawFace(g: G2, at: Place, mood: 'awake' | 'asleep' | 'well') {
  const { x, y, u } = at
  g.save()
  g.lineCap = 'round'
  g.strokeStyle = '#2a1722'
  g.lineWidth = Math.max(1.6, u * 0.34)
  const line = (d: Pt[]) => {
    g.beginPath()
    d.forEach(([c, r], i) => (i ? g.lineTo(x + c * u, y + r * u) : g.moveTo(x + c * u, y + r * u)))
    g.stroke()
  }
  for (const c of [6.4, 10.6]) mood === 'asleep' ? line([[c - 0.7, 5.6], [c, 6], [c + 0.7, 5.6]]) : line([[c, 5.1], [c, 5.9]])
  mood === 'well' ? line([[7.2, 7.7], [8.5, 8.5], [9.8, 7.7]]) : line([[7.7, 8.1], [9.3, 8.1]])
  g.restore()
}
