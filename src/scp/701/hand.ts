// SCP-701: the pencil. One-stroke letters drawn here, so the writing is the same on every machine, and so it can follow
// the hand of whoever is playing: the line of the letters goes up and down with the finger that wrote it.
// Units: x height 10, capitals 18, y grows upwards from the line. Strokes split with ; points with spaces.
const F: Record<string, string> = {
  a: '10|8,8 5,10 1.5,7 1.5,2.5 4,0 7,2 8,8;8,10 8,3 9.6,0', b: '9.6|1.5,18 1.5,1;1.5,6 4.5,9.6 8,7.5 8,2.5 4.5,0 1.5,1.5', c: '9|8,8 5,10 1.5,7 1.5,3 4.5,0 8,1.8',
  d: '10|8,8 5,10 1.5,7 1.5,2.5 4,0 7,2 8,6;8.2,18 8,3 9.6,0', e: '9|1.6,5 8,6 7,9.2 4.5,10 1.6,7 1.6,3 4.5,0 8,1.6', f: '7|7,17 4.5,18 3,15 3,0;.5,10 6,10',
  g: '10|8,8 5,10 1.5,7 1.5,3 4,.6 7,2.5 8,8;8,10 8,-3 5,-7 1.5,-5', h: '10|1.5,18 1.5,0;1.5,6 5,10 8,8 8,0', i: '4.6|2,10 2,1.5 3.6,0;2,14 2.3,14.5', j: '5|3,10 3,-4 .3,-6.5;3,14 3.3,14.5',
  k: '9|1.5,18 1.5,0;7.5,10 2,4.5;2,4.5 8,0', l: '4.8|2,18 2,2 4,0', m: '15|1.5,10 1.5,0;1.5,6 4.5,10 7,8 7,0;7,6 10,10 13,8 13,0', n: '10|1.5,10 1.5,0;1.5,6 5,10 8,8 8,0',
  o: '9.6|5,10 1.5,7 1.5,3 4.6,0 8,3 8,7 4.6,10', p: '9.6|1.5,10 1.5,-7;1.5,7 4.5,10 8,7.5 8,2.5 4.5,0 1.5,2', q: '10|8,8 5,10 1.5,7 1.5,2.5 4,0 7,2 8,8;8,10 8,-7 9.8,-5',
  r: '7.4|1.5,10 1.5,0;1.5,5.5 4,9.6 7,9.4', s: '8|7,8.6 4.4,10 1.8,8 4.4,5.2 7,2.8 4.4,0 1.2,1.4', t: '7|3,15 3,2 5,0 6.6,1;.6,10 6.2,10', u: '10|1.5,10 1.5,3 4.2,0 7.5,3 8,10;8,10 8,2.5 9.6,0',
  v: '9|1,10 4.4,0;4.4,0 8,10', w: '13|1,10 3.6,0;3.6,0 6.4,8;6.4,8 9,0;9,0 11.8,10', x: '9|1,10 8,0;8,10 1,0', y: '9|1,10 4.6,1;8,10 3.4,-5 .6,-6.6', z: '9|1,10 7.6,10;7.6,10 1,0;1,0 8,0',
  A: '12.6|1,0 6.5,18;6.5,18 12,0;3,6.5 10,6.5', B: '11|1.5,18 1.5,0;1.5,18 7,17 8,13.5 6,10 1.5,9.6;1.5,9.6 8,8.6 9.6,4.6 7,.6 1.5,0', C: '12|11,15 7,18 2.5,14.5 1.5,8 4,1.5 8,0 11,2.6',
  D: '12|1.5,18 1.5,0;1.5,18 7.5,16.5 10.6,9 7.5,1.5 1.5,0', E: '10|9,18 1.5,18;1.5,18 1.5,0;1.5,0 9,0;1.5,9.4 7.6,9.4', F: '9.6|9,18 1.5,18;1.5,18 1.5,0;1.5,9.4 7.6,9.4',
  G: '13|11,15 7,18 2.5,14.5 1.5,8 4,1.5 8,0 11,3 11,8;11,8 7,8', H: '12|1.5,18 1.5,0;10,18 10,0;1.5,9 10,9', I: '4.6|2.2,18 2.2,0', J: '8|6,18 6,3 3.4,0 .8,2.4', K: '11|1.5,18 1.5,0;9.6,18 1.5,8;1.5,8 10,0',
  L: '9|1.5,18 1.5,0;1.5,0 8.4,0', M: '15|1.5,0 1.5,18;1.5,18 7,5;7,5 13,18;13,18 13,0', N: '12|1.5,0 1.5,18;1.5,18 10,0;10,0 10,18', O: '13|6.6,18 2,14 1.5,7 5.6,0 10.6,4 11,12 6.2,18',
  P: '10.4|1.5,18 1.5,0;1.5,18 8,16.8 9,13 7,9 1.5,8.4', Q: '13|6.6,18 2,14 1.5,7 5.6,0 10.6,4 11,12 6.2,18;7,4 12,-2', R: '11|1.5,18 1.5,0;1.5,18 8,16.8 9,13 7,9.4 1.5,8.8;5,9 10,0',
  S: '10|9,15.4 5.4,18 1.8,14.6 5,9.8 9,5 5,0 1,2.4', T: '11|.6,18 10.6,18;5.6,18 5.6,0', U: '12|1.5,18 1.5,4 5.6,0 10,4 10,18', V: '12|1,18 6,0;6,0 11,18', W: '16|1,18 4.4,0;4.4,0 8,14;8,14 11.6,0;11.6,0 15,18',
  X: '11|1,18 10,0;10,18 1,0', Y: '11|1,18 5.6,9;10,18 5.6,9;5.6,9 5.6,0', Z: '11|1,18 10,18;10,18 1,0;1,0 10,0',
  '.': '4|1.6,0 2.1,.5', ',': '4|2.2,.8 1.2,-2.8', ':': '4|1.8,8 2.2,8.4;1.8,1 2.2,1.4', ';': '4|1.8,8 2.2,8.4;2.2,.8 1.2,-2.8', '!': '4.4|2,18 2,5;2,.4 2.3,.8', '?': '9|1.4,14 4.4,18 8,15 4.6,9 4.4,5.4;4.4,.4 4.7,.8', '-': '7|1,5.6 5.6,5.6', '’': '4|2.4,18 1.6,14.4', "'": '4|2.4,18 1.6,14.4', '“': '6|1.6,18 1.2,15;4.2,18 3.8,15', '”': '6|1.6,18 1.2,15;4.2,18 3.8,15',
}
const MARK: Record<string, string> = { '\u0301': '4,12.6 6.6,15.6', '\u0300': '2.6,15.6 5.2,12.6', '\u0302': '2.2,12.6 4.8,15.4;4.8,15.4 7.2,12.6', '\u0303': '1.6,13 3.8,14.8 5.8,13.2 8.2,14.8', '\u0327': '4.8,0 5.8,-2.4 3.2,-4.2' }

export type Pt = [number, number]
export interface Stroke { p: Pt[]; /** Which word it belongs to. */ w: number }
const parse = (s: string): Pt[][] => s.split(';').map((q) => q.split(' ').map((c) => c.split(',').map(Number) as Pt))
const smooth = (p: Pt[]): Pt[] => {
  if (p.length < 3) return p
  const o: Pt[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
    for (let k = 0; k < 5; k++) {
      const t = k / 5, u = t * t, v = u * t
      o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v)) as Pt)
    }
  }
  o.push(p[p.length - 1])
  return o
}
const glyphs = new Map<string, { w: number; s: Pt[][] }>()
function glyph(c: string) {
  let g = glyphs.get(c)
  if (g) return g
  const [base, ...marks] = [...c.normalize('NFD')]
  const [w, d] = (F[base] ?? F['-']).split('|')
  let s = parse(d)
  if (marks.length) {
    if ((base === 'i' || base === 'j') && !marks.includes('\u0327')) s = s.slice(0, 1)
    const up = base >= 'A' && base <= 'Z' ? 7.6 : 0, dx = (+w - 9.6) / 2
    for (const m of marks) if (MARK[m]) s.push(...parse(MARK[m]).map((q) => q.map(([a, b]) => [a + dx, b + (m === '\u0327' ? 0 : up)] as Pt)))
  }
  g = { w: +w, s: s.map(smooth) }
  glyphs.set(c, g)
  return g
}
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) - 0.5 }
const SPACE = 6.4

export const measure = (t: string) => [...t].reduce((w, c) => w + (c === ' ' ? SPACE : glyph(c).w), 0)
export interface Written { strokes: Stroke[]; words: { x: number; w: number; t: string }[]; w: number }
/** The letters of a line, k pixels to a unit, from (x, y) on the line. `wob` is how far the hand strayed, start to end. */
export function write(t: string, x: number, y: number, k: number, seed: number, wob: number[] = []): Written {
  const total = measure(t) * k, strokes: Stroke[] = [], words: Written['words'] = []
  // a short word leaves the hand no room to wander
  const amp = Math.min(1, 0.2 + total / 220)
  const off = (q: number) => { if (!wob.length) return 0; const f = Math.max(0, Math.min(0.9999, q / total)) * (wob.length - 1), i = Math.floor(f); return (wob[i] + ((wob[i + 1] ?? wob[i]) - wob[i]) * (f - i)) * amp }
  let at = 0, w = 0, from = 0, i = 0, word = ''
  const close = () => { if (word) words.push({ x: x + from, w: at - from, t: word }) }
  for (const c of t) {
    i++
    if (c === ' ') { close(); at += SPACE * k; w++; from = at; word = ''; continue }
    word += c
    const g = glyph(c), r = noise(seed + i * 3.1), h = 1 + noise(seed + i * 7.3) * 0.16, tilt = 0.13 + noise(seed + i * 1.7) * 0.08
    for (const s of g.s) strokes.push({ w, p: s.map(([a, b]) => { const px = at + (a + b * tilt) * k; return [x + px, y - b * h * k + r * 1.4 * k + off(px)] }) })
    at += g.w * k
  }
  close()
  return { strokes, words, w: total }
}

export interface Look { /** 0 the torch is held above the book, 1 it lies beside it. */ rake: number; /** Where the light comes from, when it lies. */ lamp: Pt; /** The hand brings light from above to a spot. */ hand?: { x: number; y: number; r: number } | null; soft?: number }
/** Graphite: grey from above. With the light skimming the page it shines, more where the stroke crosses the light. */
export function graphite(g: CanvasRenderingContext2D, strokes: Pt[][], o: Look & { w?: number; upTo?: number; ghost?: boolean; seed?: number; hot?: number }) {
  const w = o.w ?? 1.7, r = o.rake
  g.lineCap = g.lineJoin = 'round'
  if (r < 0.02) {
    g.strokeStyle = o.ghost ? 'rgba(118,50,18,.9)' : `rgba(58,60,72,${0.82 * (o.soft ?? 1)})`
    g.lineWidth = o.ghost ? Math.max(1.4, w) : w
    g.beginPath()
    for (const s of strokes) trail(g, s, o.upTo)
    g.stroke()
    if (o.ghost) return
    g.strokeStyle = `rgba(40,42,54,${0.24 * (o.soft ?? 1)})`
    g.lineWidth = w * 1.9
    g.stroke()
    return
  }
  let i = 0
  for (const s of strokes) for (let k = 1; k < s.length; k++) {
    const [ax, ay] = s[k - 1], [bx, by] = s[k]
    if (o.upTo !== undefined && bx > o.upTo) break
    const lx = ax - o.lamp[0], ly = ay - o.lamp[1], ll = Math.hypot(lx, ly) || 1, dx = bx - ax, dy = by - ay, dl = Math.hypot(dx, dy) || 1
    const cross = Math.abs(dx * ly - dy * lx) / (ll * dl)
    let shine = 0.42 + 0.58 * cross ** 1.4
    shine *= 0.8 + 0.2 * Math.sin((ax + ay * 0.7) * 0.05 + o.lamp[1] * 0.03 + ++i * 0.01)
    if (o.hand) { const q = Math.hypot(ax - o.hand.x, ay - o.hand.y) / o.hand.r; if (q < 1) shine *= 0.14 + 0.86 * q ** 3 }
    shine *= (o.soft ?? 1) * (1 + (o.hot ?? 0))
    const a = Math.min(1, shine) * r + 0.7 * (1 - r)
    const c = (hi: number, lo: number) => Math.round(lo + (hi - lo) * r)
    g.strokeStyle = `rgba(${c(236, 58)},${c(241, 60)},${c(255, 72)},${a.toFixed(3)})`
    g.lineWidth = w * (1 + 0.35 * r)
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke()
    if (r > 0.5 && shine > 0.6 && k % 2) { g.strokeStyle = `rgba(190,210,255,${(0.16 * shine).toFixed(3)})`; g.lineWidth = w * 4.6; g.stroke() }
  }
}
function trail(g: CanvasRenderingContext2D, s: Pt[], upTo?: number) {
  let on = false
  for (const [a, b] of s) { if (upTo !== undefined && a > upTo) break; if (on) g.lineTo(a, b); else { g.moveTo(a, b); on = true } }
}
