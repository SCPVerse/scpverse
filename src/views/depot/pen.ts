// Achados e perdidos: the pen of the depot. One-stroke letters (the same alphabet the site already uses for a pencil),
// so what is written on tags, tape and cardboard is the same on every machine and can appear stroke by stroke.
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
  '0': '11|5.5,18 2,14 1.5,7 5,0 8.8,4 9.2,12 5.5,18', '1': '7|1,14 4.4,18;4.4,18 4.4,0', '2': '10|1.4,14 4.6,18 8.4,14 6.4,8.6 1,0;1,0 9,0', '3': '10|1.4,16 5,18 8.2,14.4 5.4,10 3.4,9.8;5.4,10 8.8,6 5.4,0 1,2',
  '4': '10|7,0 7,18;7,18 1,6;1,6 9.2,6', '5': '10|8.6,18 2.4,18;2.4,18 1.8,10.4;1.8,10.4 6,11.4 8.8,6.6 5.4,0 1,1.8', '6': '10|7.8,17.4 3.4,12 1.6,5.4 4.4,0 8.4,3 7.6,8.6 4,9.4 1.8,6', '7': '10|1,18 9,18;9,18 3.8,0;2.6,9 7.8,9',
  '8': '10|5,9.8 1.8,13.6 5,18 8.2,13.8 5,9.8 1.4,5 5,0 8.8,4.8 5,9.8', '9': '10|8.4,12 5,9 1.8,12.6 4.6,18 8.4,14 8,6 5.4,0', '+': '9|4.5,12 4.5,3;0.8,7.5 8.2,7.5', '=': '9|1,9.6 8,9.6;1,5 8,5', '/': '7|1,-1 6,18', '(': '5|4.4,19 1.6,12 1.8,5 4.4,-1.6', ')': '5|0.8,19 3.4,12 3.2,5 0.8,-1.6',
}
const MARK: Record<string, string> = { '\u0301': '4,12.6 6.6,15.6', '\u0300': '2.6,15.6 5.2,12.6', '\u0302': '2.2,12.6 4.8,15.4;4.8,15.4 7.2,12.6', '\u0303': '1.6,13 3.8,14.8 5.8,13.2 8.2,14.8', '\u0327': '4.8,0 5.8,-2.4 3.2,-4.2' }

export type Pt = [number, number]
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
/** Everything written once is kept: a page of text is drawn sixty times a second. */
const lines = new Map<string, { p: Path2D; n: number; at: Pt[][] }>()
function line(t: string, seed: number) {
  const id = `${seed}|${t}`
  const old = lines.get(id)
  if (old) return old
  const at: Pt[][] = []
  let x = 0, i = 0
  for (const c of t) {
    i++
    if (c === ' ') { x += SPACE; continue }
    const g = glyph(c), r = noise(seed + i * 3.1), h = 1 + noise(seed + i * 7.3) * 0.14, tilt = 0.12 + noise(seed + i * 1.7) * 0.08
    for (const s of g.s) at.push(s.map(([a, b]) => [x + a + b * tilt, -b * h + r * 1.3] as Pt))
    x += g.w
  }
  const p = new Path2D()
  for (const s of at) s.forEach(([a, b], k) => (k ? p.lineTo(a, b) : p.moveTo(a, b)))
  const o = { p, n: at.length, at }
  if (lines.size > 400) lines.clear()
  lines.set(id, o)
  return o
}
/** One line of handwriting from (x, y), `k` pixels to a unit. `part` is how much of it is already written (0 to 1). */
export function hand(g: CanvasRenderingContext2D, t: string, x: number, y: number, k: number, o: { ink?: string; w?: number; seed?: number; part?: number; align?: 'left' | 'center' | 'right' } = {}) {
  const l = line(t, o.seed ?? 1), w = measure(t) * k
  g.save()
  g.translate(o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, y)
  g.scale(k, k)
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = o.ink ?? '#22252b'
  g.lineWidth = o.w ?? 1.5
  const part = o.part ?? 1
  if (part >= 1) g.stroke(l.p)
  else if (part > 0) {
    const q = part * l.n
    g.beginPath()
    l.at.forEach((s, i) => { if (i < q) { const m = i + 1 > q ? Math.max(2, Math.ceil((q - i) * s.length)) : s.length; for (let n = 0; n < m; n++) n ? g.lineTo(s[n][0], s[n][1]) : g.moveTo(s[n][0], s[n][1]) } })
    g.stroke()
  }
  g.restore()
}
/** Words into lines no wider than `w` pixels. */
export function wrap(t: string, w: number, k: number): string[] {
  const out: string[] = []
  let cur = ''
  for (const q of t.split(' ')) {
    const n = cur ? `${cur} ${q}` : q
    if (cur && measure(n) * k > w) { out.push(cur); cur = q } else cur = n
  }
  if (cur) out.push(cur)
  return out
}

/** Writing seen from across the room: every word is a wiggle as long as the word. */
export function far(g: CanvasRenderingContext2D, text: string, x: number, y: number, k: number, ink: string, center = false) {
  let X = center ? x - (measure(text) * k) / 2 : x
  g.beginPath()
  for (const w of text.split(' ')) { const W = measure(w) * k, n = Math.max(2, Math.round(W / (7 * k))); g.moveTo(X, y - 3 * k); for (let i = 1; i <= n; i++) g.lineTo(X + (W * i) / n, y - (i % 2 ? 11 : 2) * k); X += W + 7 * k }
  g.strokeStyle = ink; g.lineWidth = 2.2 * k; g.lineJoin = 'round'; g.stroke()
}
