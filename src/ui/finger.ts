// One-stroke letters drawn by a finger, and a small reader of what the visitor writes.
// The reader compares point clouds with these same letters; it runs here, nothing is sent anywhere.
export type Pt = [number, number]
export type Stroke = Pt[]
const O = '301001051636454130'
const P = '003041423303'
const G: Record<string, string> = {
  A: '062046 1434', B: '0006 0030413303 033344453606', C: '4130100105163645', D: '0006 002042442606', E: '40000646 0333', F: '400006 0333', G: '41301001051636454323', H: '0006 4046 0343', I: '2026', J: '4045361605', K: '0006 400346', L: '000646', M: '0600234046', N: '06004640', O, P: `0006 ${P}`, Q: `${O} 3446`, R: `0006 ${P} 2346`, S: '413010010213334445361605', T: '0040 2026', U: '000516364540', V: '002640', W: '0016233640', X: '0046 4006', Y: '002340 2326', Z: '00400646',
  0: O, 1: '112026', 2: '011030410646', 3: '004022443606', 4: '300444 3036', 5: '40000232443606', 6: '300105163645341304', 7: '004016', 8: '3010013345361605134130', 9: '413010011333414536',
  '.': '2526', ',': '2517', '?': '0110304122 2324 2526', '!': '2024 2526', "'": '2021', '-': '1333', ':': '2223 2526',
}
const ACC: Record<string, Stroke> = { '\u0301': [[1.6, -1], [2.8, -2]], '\u0300': [[2.6, -1], [1.4, -2]], '\u0302': [[1, -1], [2, -2], [3, -1]], '\u0303': [[0.6, -1.1], [1.4, -1.8], [2.6, -1.1], [3.4, -1.8]], '\u0327': [[2, 6], [2.4, 7], [1.5, 7.5]] }
const cut = (s: string): Stroke[] => s.split(' ').map((q) => Array.from({ length: Math.floor(q.length / 2) }, (_, i) => [Number(q[i * 2]), Number(q[i * 2 + 1])] as Pt))
export const glyph = (c: string): Stroke[] => {
  const [b, ...m] = c.normalize('NFD')
  const g = G[b.toUpperCase()]
  return g ? [...cut(g), ...m.map((a) => ACC[a]).filter(Boolean)] : []
}
/** Corners into curves: a finger does not turn at right angles. */
export const round = (s: Stroke, n = 5): Stroke => {
  if (s.length < 3) return s
  const o: Stroke = [s[0]]
  const to = (v: Pt, w: Pt): Pt => [v[0] + (w[0] - v[0]) * 0.36, v[1] + (w[1] - v[1]) * 0.36]
  for (let i = 1; i < s.length - 1; i++) {
    const a = to(s[i], s[i - 1])
    const b = to(s[i], s[i + 1])
    for (let k = 0; k <= n; k++) {
      const t = k / n
      const u = 1 - t
      o.push([u * u * a[0] + 2 * u * t * s[i][0] + t * t * b[0], u * u * a[1] + 2 * u * t * s[i][1] + t * t * b[1]])
    }
  }
  o.push(s[s.length - 1])
  return o
}
/** A sentence as strokes, wrapped to `w` pixels, letters `h` tall. Returns the strokes and the height used. */
export function write(text: string, x: number, y: number, w: number, h: number): { strokes: Stroke[]; h: number } {
  const u = h / 6
  const step = u * 5.3
  const per = Math.max(4, Math.floor(w / step))
  const lines: string[] = []
  let cur = ''
  for (const word of text.normalize('NFC').split(' ')) {
    if (cur && cur.length + 1 + word.length > per) {
      lines.push(cur)
      cur = word
    } else cur = cur ? `${cur} ${word}` : word
  }
  if (cur) lines.push(cur)
  const strokes: Stroke[] = []
  lines.forEach((l, j) =>
    [...l].forEach((c, i) => {
      const jx = Math.sin(i * 7.3 + j * 3) * u * 0.3
      const jy = Math.cos(i * 4.1 + j * 5) * u * 0.4
      const lean = Math.sin(i * 2.7) * 0.05
      for (const s of glyph(c)) strokes.push(round(s).map(([a, b]) => [x + i * step + a * u + jx - b * u * lean, y + j * h * 1.62 + b * u + jy]))
    }),
  )
  return { strokes, h: lines.length * h * 1.62 }
}

// ---- reading
const M = 28
const cloud = (ss: Stroke[]): Pt[] => {
  const len = ss.reduce((n, s) => n + s.reduce((m, p, i) => m + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0) || 1
  const o: Pt[] = []
  const gap = len / (M - 1)
  let left = 0
  for (const s of ss) {
    for (let i = 1; i < s.length; i++) {
      const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])
      let at = left
      while (at <= d && o.length < M) {
        const k = d ? at / d : 0
        o.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * k, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * k])
        at += gap
      }
      left = at - d
    }
  }
  const lastS = ss[ss.length - 1]
  while (o.length < M) o.push(lastS[lastS.length - 1])
  const xs = o.map((p) => p[0])
  const ys = o.map((p) => p[1])
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1
  const mx = (Math.max(...xs) + Math.min(...xs)) / 2
  const my = (Math.max(...ys) + Math.min(...ys)) / 2
  return o.map((p) => [(p[0] - mx) / size, (p[1] - my) / size])
}
const near = (a: Pt[], b: Pt[]) => a.reduce((n, p) => n + Math.min(...b.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))), 0) / a.length
const dist = (a: Pt[], b: Pt[]) => (near(a, b) + near(b, a)) / 2
const memo = new Map<string, Pt[]>()
const model = (c: string) => {
  let m = memo.get(c)
  if (!m) memo.set(c, (m = cloud(cut(G[c]).map((s) => round(s)))))
  return m
}
/** Strokes that share a column belong to the same letter. */
const letters = (ss: Stroke[]): Stroke[][] => {
  const box = ss.map((s) => ({ s, a: Math.min(...s.map((p) => p[0])), b: Math.max(...s.map((p) => p[0])) })).sort((p, q) => p.a - q.a)
  const out: { s: Stroke[]; a: number; b: number }[] = []
  for (const q of box) {
    const l = out[out.length - 1]
    const over = l ? Math.min(l.b, q.b) - Math.max(l.a, q.a) : -1
    if (l && over > -0.12 * Math.max(12, Math.min(l.b - l.a, q.b - q.a))) {
      l.s.push(q.s)
      l.b = Math.max(l.b, q.b)
    } else out.push({ s: [q.s], a: q.a, b: q.b })
  }
  return out.map((l) => l.s)
}
/** The word of the list that the strokes look like, or null. */
export function read(ss: Stroke[], words: string[]): string | null {
  const use = ss.filter((s) => s.length > 1)
  if (!use.length) return null
  const ls = letters(use).map(cloud)
  let best: string | null = null
  let low = 0.105
  for (const w of words) {
    if (w.length !== ls.length) continue
    const d = [...w].reduce((n, c, i) => n + dist(ls[i], model(c)), 0) / w.length
    if (d < low) {
      low = d
      best = w
    }
  }
  return best
}
/** One closed loop, a drawing rather than a letter. */
export const loop = (ss: Stroke[]) => {
  if (!ss.length) return false
  const s = ss.reduce((a, b) => (b.length > a.length ? b : a))
  const xs = s.map((p) => p[0])
  const size = Math.max(...xs) - Math.min(...xs)
  return size > 120 && Math.hypot(s[0][0] - s[s.length - 1][0], s[0][1] - s[s.length - 1][1]) < size * 0.3
}
