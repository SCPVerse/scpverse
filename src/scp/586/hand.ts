// The handwriting of SCP-586: an alphabet of single pencil strokes, so that a sentence can be written at the pace of a finger.
// Units: the baseline is y = 0, small letters reach -10, tall ones -18. Each letter is its advance and its strokes, in order.
type Glyph = [number, ...string[]]
const G: Record<string, Glyph> = {
  ' ': [6.6],
  '.': [5, 'M1.7 -.5L2 0'],
  ',': [4.6, 'M2 -.4Q2.4 1.6 .8 3.4'],
  a: [11.6, 'M8 -8.4C6.5 -10.6 1 -10.5 1 -4.8C1 .9 6.9 1 8.1 -4L8.4 -9.8C7.8 -5 7.8 -.8 9.8 0'],
  b: [10.6, 'M1.6 -18L1.4 -.4', 'M1.5 -5C2.4 -10.6 9 -10.9 9 -5C9 1.1 2.2 1.2 1.5 -3'],
  c: [9.8, 'M8.4 -8C6.5 -11 1 -10.6 1 -4.8C1 1 6.4 .9 8.6 -1.7'],
  d: [11.6, 'M8 -8.2C6.4 -10.7 1 -10.6 1 -4.8C1 1 7 .9 8.1 -4', 'M8.4 -18C8.1 -10 7.9 -2.4 9.4 0'],
  e: [10.4, 'M1.3 -5C4 -4.8 8.7 -5.3 8.5 -7.6C8.2 -10.7 1.1 -11 1.1 -4.6C1.1 1 6.6 .8 8.9 -1.9'],
  f: [7.8, 'M7.4 -16.4C5.8 -19 3 -18.2 3 -14.4L3 0', 'M.4 -9.8L6.4 -10'],
  g: [11, 'M8 -8.4C6.4 -10.7 1 -10.6 1 -5C1 .5 6.8 .5 8 -4', 'M8.3 -9.9L8.2 2C8.1 7.2 2.6 7.3 1 4.2'],
  h: [10.8, 'M1.6 -18L1.4 0', 'M1.5 -5.4C3 -10.6 8 -11.1 8 -6.2L8.2 0'],
  i: [4.8, 'M1.9 -10L2 0', 'M1.9 -14.4L2 -14'],
  j: [6, 'M3.6 -10L3.6 3C3.5 6.8 1 7 -.4 5.2', 'M3.6 -14.4L3.7 -14'],
  k: [9.8, 'M1.6 -18L1.5 0', 'M7.8 -9.8L1.7 -4.6L8.2 0'],
  l: [5.2, 'M1.8 -18L1.9 -1.6C2 -.2 2.8 0 3.8 -.4'],
  m: [14.2, 'M1.5 -10L1.5 0', 'M1.5 -6C2.6 -10.6 6.5 -11.1 6.5 -6.6L6.5 0', 'M6.5 -6C7.6 -10.6 11.6 -11.1 11.6 -6.6L11.8 0'],
  n: [10.8, 'M1.5 -10L1.5 0', 'M1.5 -5.6C3 -10.7 8 -11.1 8 -6.2L8.2 0'],
  o: [10.8, 'M5.2 -10C-.3 -10 -.3 .1 5 .1C10.4 .1 10.5 -10 4.7 -10'],
  p: [10.8, 'M1.5 -10L1.4 6.6', 'M1.5 -5C2.4 -10.7 9 -10.9 9 -5C9 1.1 2.4 1.2 1.5 -2.6'],
  q: [11, 'M8 -8.4C6.4 -10.7 1 -10.6 1 -4.8C1 1 6.8 .9 8 -4', 'M8.3 -9.9L8.2 6.6'],
  r: [7.8, 'M1.5 -10L1.6 0', 'M1.6 -5.6C2.6 -9.4 4.8 -10.7 7 -9.4'],
  s: [9, 'M7.2 -8.6C5.6 -10.9 1.4 -10.5 1.4 -7.6C1.4 -4.8 7.5 -5.6 7.5 -2.6C7.5 .7 2.4 .9 .8 -1.6'],
  t: [8, 'M3.6 -15.4L3.6 -2.4C3.7 .3 5.8 .5 7 -.8', 'M.6 -10L6.8 -10.2'],
  u: [11.4, 'M1.4 -10L1.4 -4C1.5 1 6.8 .9 8 -4', 'M8.1 -10L8.2 -2C8.3 -.4 9 0 10 -.2'],
  v: [9.6, 'M.8 -10L4.7 0L8.6 -10'],
  w: [13.8, 'M.8 -10L3.8 0L6.7 -8.4L9.6 0L12.8 -10'],
  x: [9.6, 'M1 -10L8.2 0', 'M8.2 -10L.8 0'],
  y: [9.8, 'M1 -10L5 -.6', 'M9 -10L3.7 4C2.8 6.2 1.6 6.6 .4 5.9'],
  z: [9.8, 'M1 -10L8 -10L.9 0L8.4 0'],
  A: [13, 'M.8 0L6.2 -16.8L11.8 0', 'M3 -6L9.8 -6'],
  C: [11.8, 'M10 -14.2C7.6 -18.5 1 -17.6 1 -8.2C1 1.1 7.8 1.3 10.5 -2.4'],
  E: [10.4, 'M9 -16.6L1.7 -16.6L1.5 0L9.2 0', 'M1.6 -8.4L7.8 -8.4'],
  H: [12.6, 'M1.6 -16.6L1.5 0', 'M10.8 -16.6L10.7 0', 'M1.6 -8.6L10.8 -8.6'],
  I: [7.6, 'M.8 -16.6L6 -16.6', 'M3.4 -16.6L3.4 0', 'M.7 0L6.1 0'],
  L: [9.8, 'M1.6 -16.6L1.5 0L8.8 0'],
  O: [15, 'M7.4 -16.8C-1.4 -16.8 -1.4 .2 7 .2C15.8 .2 15.8 -16.8 6.6 -16.8'],
  P: [10.6, 'M1.7 -16.6L1.6 0', 'M1.7 -16.4C11.4 -18.2 11.4 -7.2 1.7 -7.6'],
  S: [11, 'M9 -14.4C7 -18 1.6 -17.2 1.6 -13C1.6 -8.4 9.6 -9.4 9.4 -4.4C9.2 .9 2.6 1.1 .8 -2.6'],
  T: [11.6, 'M.4 -16.6L11.2 -16.6', 'M5.8 -16.6L5.8 0'],
  W: [17.6, 'M.8 -16.6L4.6 0L8.6 -13L12.6 0L16.6 -16.6'],
  Y: [11.2, 'M.8 -16.6L5.6 -8', 'M10.6 -16.6L5.6 -8L5.4 0'],
}
const mark = (of: string, m: string): Glyph => [G[of][0], ...G[of].slice(1).filter((_, i) => !(of === 'i' && i === 1)) as string[], m]
G['á'] = mark('a', 'M4.4 -13L7 -16.2'); G['é'] = mark('e', 'M4 -13L6.6 -16.2'); G['í'] = mark('i', 'M1.6 -13L4 -16.2'); G['ã'] = mark('a', 'M1.8 -13.4C3.6 -16.4 5.2 -11.6 7.6 -14.8')
G['É'] = mark('E', 'M4.4 -19.4L7.2 -22.2')

/** One pencil stroke of a sentence, already at its place. */
export interface Pen { d: string; tx: number; ty: number; r: number; k: number; /** letter it belongs to */ at: number }
export interface Hand { pens: Pen[]; /** where each letter begins, in units, and the end of the last one */ x: number[]; w: number }
/** The same letter never comes out quite the same twice, but a sentence always comes out the same. */
export function hand(text: string): Hand {
  const pens: Pen[] = [], x: number[] = []
  let w = 0
  ;[...text].forEach((c, i) => {
    const g = G[c] ?? G['.']
    if (import.meta.env.DEV && !G[c]) console.error(`SCP-586: no letter drawn for ${c}`)
    const j = Math.sin((i + 1) * 12.9898 + c.charCodeAt(0) * 78.233) * 43758.5453
    const a = j - Math.floor(j), b = (a * 7.31) % 1
    x.push(w)
    for (const d of g.slice(1) as string[]) pens.push({ d, tx: w, ty: (b - 0.5) * 1.1, r: (a - 0.5) * 5, k: 0.96 + b * 0.08, at: i })
    w += g[0] as number
  })
  x.push(w)
  return { pens, x, w }
}
const n = (v: number) => Math.round(v * 100) / 100
export const penAt = (p: Pen) => `translate(${n(p.tx)} ${n(p.ty)}) rotate(${n(p.r)}) scale(${n(p.k)})`
/** Words by hand as a drawing of their own, for headings. The words themselves go beside it, for whoever hears the page. */
export function written(text: string, cls = ''): string {
  const h = hand(text)
  return `<svg class="hw ${cls}" viewBox="-2 -23 ${n(h.w + 4)} 31" style="--w:${n((h.w + 4) / 31)}" aria-hidden="true" focusable="false">${h.pens.map((p) => `<path d="${p.d}" transform="${penAt(p)}"/>`).join('')}</svg>`
}
