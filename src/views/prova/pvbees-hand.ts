// "Bees": the handwriting. A pencil alphabet of our own, one centre line per stroke, so that a word can be written in
// front of whoever reads it, follow a path, or fall apart. Units: small letters are 10 high, capitals 17.

export type Pt = [number, number]
/** A small, repeatable source of chance: the same page is always written by the same hand. */
export const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646

const RAW: Record<string, string> = {
  a: '9 8,-8 5,-10 2,-8 1,-4 2,-1 4,0 7,-3 8,-9 8,-3 9.4,0',
  b: '8.6 1,-17 1,-8 1,0/1,-6 4,-10 7,-8 8,-4 6,-1 3,0 1,-2',
  c: '7.6 7,-8 5,-10 2,-8 1,-4 2,-1 5,0 7.6,-2',
  d: '9 8,-8 5,-10 2,-8 1,-4 2,-1 4,0 7,-3 8,-8 8,-17 8,-4 9.4,0',
  e: '8 1,-5 5,-5.6 7,-8 5,-10 2,-8 1,-4 2,-1 5,0 8,-2',
  f: '5.8 6.4,-15.6 4.4,-17 2.6,-14 2.6,-6 2.6,0/0,-9.6 5.4,-10',
  g: '9 8,-8 5,-10 2,-8 1,-4 2,-1 5,-1 8,-5 8,-9 8,2 6,6 3,6 1,4',
  h: '8.6 1,-17 1,-8 1,0/1,-6 4,-10 7,-8 7.6,-4 7.6,0',
  i: '3.6 1.6,-10 1.6,-4 2.2,0 3.4,-0.6/1.6,-14.2 1.9,-13.6',
  j: '4 2.8,-10 2.8,2 1.4,6 -1,5/2.8,-14.2 3.1,-13.6',
  k: '7.8 1,-17 1,-8 1,0/7,-10 1.6,-4.6/3.2,-6 7.6,0',
  l: '3.6 1.6,-17 1.6,-9 1.6,-3 2.4,0 3.7,-0.6',
  m: '13 1,-10 1,-5 1,0/1,-6 3.6,-10 6,-8 6.4,-4 6.4,0/6.4,-6 9,-10 11.6,-8 12,-4 12,0',
  n: '8.6 1,-10 1,-5 1,0/1,-6 4,-10 7,-8 7.6,-4 7.6,0',
  o: '8.6 5,-10 2,-8.6 1,-4.6 2.4,-0.8 5,0 7.6,-3 7.4,-7.4 5,-10 3.4,-9.6',
  p: '8.6 1,-10 1,0 1,7/1,-7 4,-10 7,-8 8,-4 6,-1 3,0 1,-2',
  q: '9 8,-8 5,-10 2,-8 1,-4 2,-1 4,0 7,-3 8,-9 8,7 10,5',
  r: '6 1,-10 1,-5 1,0/1,-6 3,-9.4 6,-9.6',
  s: '7 6.4,-8.6 4,-10 1.4,-8 3,-5.6 6,-3.6 5.4,-0.8 3,0 0.4,-1.6',
  t: '5.8 2.6,-15 2.6,-9 2.6,-3 3.6,0 6,-1/0,-10 5.4,-10.4',
  u: '8.8 1,-10 1,-3 3,0 6,-1.6 7.6,-5 7.6,-10 7.6,-3 9,0',
  v: '8 0.6,-10 4,0 4,0 7.6,-10',
  w: '11 0.6,-10 3,0 3,0 5.6,-8 5.6,-8 8,0 8,0 10.6,-10',
  x: '7.6 0.6,-10 7,0/7,-10 0.6,0',
  y: '8 0.6,-10 4,-1/7.6,-10 4,0 2,6 -0.4,6',
  z: '7.6 1,-10 7,-10 7,-10 1,0 1,0 7.6,-0.4',
  A: '11 0.4,0 5.6,-17 5.6,-17 10.8,0/2.4,-6 9,-6.2',
  B: '10 1,-17 1,-8 1,0/1,-17 7,-16 7.4,-11 1.4,-9 8,-8 9,-3 6,0 1,0',
  C: '10 9.6,-14 6,-17 2,-13 1,-7 3,-1 7,0 10,-3',
  D: '11 1,-17 1,-8 1,0/0,-17 6,-16 10,-11 9,-4 5,0 0,0',
  E: '9 8,-17 1,-17 1,-17 1,0 1,0 8.4,0/1,-9 7,-9.2',
  F: '8.4 8,-17 1,-17 1,-17 1,0/1,-9 7,-9.2',
  G: '11 10,-14 6,-17 2,-13 1,-7 3,-1 7,0 10,-3 10,-7 10,-7 6,-7',
  H: '11 1,-17 1,0/10,-17 10,0/1,-9 10,-9.2',
  I: '4 2,-17 2,-8 2,0',
  J: '8 6.4,-17 6.4,-4 4,0 1,-1.6',
  K: '10 1,-17 1,0/9,-17 1.4,-8/3.6,-10 9.6,0',
  L: '8.4 1,-17 1,0 1,0 8,0',
  M: '13 1,0 1.6,-17 1.6,-17 6.6,-5 6.6,-5 11.6,-17 11.6,-17 12.2,0',
  N: '11 1,0 1,-17 1,-17 10,0 10,0 10,-17',
  O: '12 6,-17 2,-14 1,-7 3,-1 7,0 11,-4 11,-12 8,-16.6 5,-17',
  P: '9 1,-17 1,0/1,-17 7,-16 8,-12 6,-8 1,-8',
  Q: '12 6,-17 2,-14 1,-7 3,-1 7,0 11,-4 11,-12 8,-16.6 5,-17/7,-4 12,1.6',
  R: '10 1,-17 1,0/1,-17 7,-16 8,-12 6,-8.6 1.4,-8/4,-8 9.4,0',
  S: '9 8.4,-14 5,-17 1.6,-14 3,-10 7,-7 8,-3 5,0 1,-2',
  T: '10 0,-17 10,-17/5,-17 5,-8 5,0',
  U: '11 1,-17 1,-5 4,0 8,-1.4 10,-6 10,-17',
  V: '11 0.6,-17 5.4,0 5.4,0 10.4,-17',
  W: '15 0.6,-17 4,0 4,0 7.6,-13 7.6,-13 11,0 11,0 14.4,-17',
  X: '10 0.6,-17 9.4,0/9.4,-17 0.6,0',
  Y: '10 0.6,-17 5,-9/9.4,-17 5,-9 5,0',
  Z: '10 1,-17 9.4,-17 9.4,-17 0.6,0 0.6,0 9.6,-0.4',
  0: '9 5,-16 2,-13 1,-7 3,-0.6 6,-0.6 8,-6 7.6,-12 5,-16 4,-16',
  1: '5 0.4,-12.6 3,-16 3,-16 3,0',
  2: '9 1,-13 4,-16 7.4,-13.6 6,-8 0.8,0 0.8,0 8.4,-0.4',
  3: '8.6 1,-14.6 4.4,-16 7,-13 4,-9 4,-9 7.6,-5 5,-0.4 0.8,-1.4',
  4: '9 6.4,0 6.4,-16 6.4,-16 0.6,-5 0.6,-5 8.8,-5.2',
  5: '8.6 7.6,-16 2,-16 2,-16 1.4,-9 1.4,-9 5,-10 7.8,-6 5.4,-0.8 0.8,-1',
  6: '8.6 6.6,-16 2.6,-10 1,-4 3.6,0 7,-2 7.4,-6 4.4,-8.4 1.4,-5.6',
  7: '8.6 0.8,-16 8,-16 8,-16 3,0/2.4,-8.4 6.8,-8.6',
  8: '8.6 4.4,-8.6 1.6,-12 4,-16 7,-13 4.4,-8.6 1,-4 4,0 7.8,-3 4.4,-8.6',
  9: '8.6 7.4,-12 4,-9 1.2,-12 3.6,-16 7.2,-14 7.4,-9 5.6,0',
  '.': '3.6 1.4,-0.9 1.9,-0.3',
  ',': '3.6 1.8,-1 1.7,0.4 0.6,3',
  ':': '3.6 1.4,-7.6 1.9,-7/1.4,-0.9 1.9,-0.3',
  '!': '4 2,-17 2,-10 2,-5/1.8,-0.9 2.2,-0.3',
  '?': '8 0.8,-13.6 3.6,-17 7,-14 5.6,-9.6 3.6,-7.4 3.6,-4.6/3.5,-0.9 3.9,-0.3',
  "'": '2.8 1.4,-17 1.1,-13.4',
  '-': '6 0.8,-5.6 5,-5.9',
}
const strokes = (s: string): Pt[][] => s.split('/').map((k) => k.trim().split(' ').map((p) => p.split(',').map(Number) as Pt))
const ABC: Record<string, { w: number; s: Pt[][] }> = Object.fromEntries(Object.entries(RAW).map(([k, v]) => {
  const i = v.indexOf(' ')
  return [k, { w: Number(v.slice(0, i)), s: strokes(v.slice(i + 1)) }]
}))
const MARK: Record<string, Pt[][]> = {
  '\u0301': [[[-1, 0], [1.8, -3.4]]], '\u0300': [[[-1.8, -3.4], [1, 0]]],
  '\u0302': [[[-2.6, 0], [0, -3.4], [0, -3.4], [2.6, 0]]], '\u0303': [[[-3.2, -0.6], [-1.4, -2.6], [1, -0.8], [3, -2.6]]],
}

export interface Glyph { x: number; y: number; w: number; s: Pt[][]; heavy: boolean }
export interface Word { text: string; g: Glyph[]; x: number; y: number; w: number; cut: boolean; seen: number }
export const plain = (t: string) => t.replace(/~~/g, '').replace(/[{}]/g, '')

/** One letter with its accent, at the origin. */
export function letter(ch: string, r: () => number): { w: number; s: Pt[][] } {
  const [base, mark] = [...ch.normalize('NFD')]
  const a = ABC[base] ?? ABC['-']
  const tilt = (r() - 0.5) * 0.09, big = 0.95 + r() * 0.1, dy = (r() - 0.5) * 1.1
  let s = a.s
  if (mark) {
    const mid = a.w / 2, up = base === base.toLowerCase() ? -12.6 : -19
    if (mark === '\u0327') s = [...s, [[mid, 0], [mid + 0.6, 2], [mid + 1.6, 3.6], [mid - 1.6, 4.6]]]
    else if (MARK[mark]) s = [...(base === 'i' ? s.slice(0, 1) : s), ...MARK[mark].map((k) => k.map(([x, y]) => [x + (base === 'i' ? 1.8 : mid), y + up] as Pt))]
  }
  return { w: a.w * big, s: s.map((k) => k.map(([x, y]) => [x * big - y * (0.1 + tilt) + (r() - 0.5) * 0.45, y * big + dy + (r() - 0.5) * 0.45] as Pt)) }
}

/**
 * Lays a sentence out in lines. ~~crossed out~~ and {pressed hard} are the only two marks. A box is kept for every word:
 * that is what the opening has to pass over.
 */
export function lay(text: string, x: number, y: number, width: number, size = 1, seed = 7): Word[] {
  const r = seeded(seed * 7919 + text.length)
  const out: Word[] = []
  let cx = 0, cy = 0, cut = false, heavy = false
  for (const raw of text.split(' ')) {
    const word: Word = { text: '', g: [], x: 0, y: 0, w: 0, cut, seen: 0 }
    let at = 0
    for (let i = 0; i < raw.length; i++) {
      if (raw.startsWith('~~', i)) { cut = !cut; if (cut) word.cut = true; i++; continue }
      if (raw[i] === '{' || raw[i] === '}') { heavy = raw[i] === '{'; continue }
      const l = letter(raw[i], r)
      word.g.push({ x: at, y: 0, w: l.w * size, s: l.s.map((k) => k.map(([a, b]) => [a * size, b * size] as Pt)), heavy })
      word.text += raw[i]
      at += (l.w + 1.25 + r() * 0.4) * size
    }
    if (cx && cx + at > width) { cx = 0; cy += 27 * size }
    Object.assign(word, { x: x + cx, y: y + cy + (r() - 0.5) * 1.6, w: at })
    out.push(word)
    cx += at + 6.4 * size
  }
  return out
}

/** A soft line through every point (Catmull-Rom), added to the path being drawn. `upTo` 0..1 stops it half way. */
export function line(c: CanvasRenderingContext2D, p: Pt[], dx = 0, dy = 0, upTo = 1): void {
  if (upTo <= 0) return
  const n = upTo >= 1 ? p.length - 1 : Math.max(1, Math.ceil((p.length - 1) * upTo))
  c.moveTo(p[0][0] + dx, p[0][1] + dy)
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]
    // a point given twice is a sharp corner
    if (b[0] === d[0] && b[1] === d[1]) continue
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6 + dx, b[1] + (d[1] - a[1]) / 6 + dy, d[0] - (e[0] - b[0]) / 6 + dx, d[1] - (e[1] - b[1]) / 6 + dy, d[0] + dx, d[1] + dy)
  }
}
export interface Ink { color?: string; width?: number; alpha?: number }
export const LEAD = '#2e2b33'
export function write(c: CanvasRenderingContext2D, words: Word[], ink: Ink = {}, upTo = 1): void {
  const all = words.reduce((n, w) => n + w.g.length, 0)
  let left = upTo * all
  c.save()
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = ink.color ?? LEAD
  for (const heavy of [false, true]) {
    c.globalAlpha = (ink.alpha ?? 1) * (heavy ? 1 : 0.9)
    c.lineWidth = (ink.width ?? 1.75) * (heavy ? 1.75 : 1)
    c.beginPath()
    left = upTo * all
    for (const w of words) for (const g of w.g) {
      const k = Math.min(1, left)
      left -= 1
      if (k <= 0) break
      if (g.heavy === heavy) for (const s of g.s) line(c, s, w.x + g.x, w.y + g.y, k)
    }
    c.stroke()
  }
  c.globalAlpha = ink.alpha ?? 1
  c.lineWidth = ink.width ?? 1.75
  c.beginPath()
  if (upTo >= 1) for (const w of words) if (w.cut) line(c, [[w.x - 3, w.y - 4], [w.x + w.w * 0.4, w.y - 6.4], [w.x + w.w + 4, w.y - 4.6]])
  c.stroke()
  c.restore()
}
export const centre = (w: Word): Pt => [w.x + w.w / 2, w.y - 6]
