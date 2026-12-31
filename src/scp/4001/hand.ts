// The hand of Theopoles: letters cut stroke by stroke, thick where the splinter was full and thin where it ran dry, and never
// twice the same. The phrase is always one unit wide. With `near` it is laid flat; in the aisle it goes back in perspective.
type P = [number, number]
const G: Record<string, [number, P[][]]> = {
  M: [84, [[[4, 100], [14, 2]], [[13, 2], [42, 68]], [[42, 68], [71, 0]], [[70, 0], [82, 100]]]],
  A: [72, [[[2, 100], [37, 0]], [[35, 0], [70, 100]], [[15, 66], [58, 62]]]],
  I: [14, [[[7, 0], [7, 100]]]],
  S: [52, [[[48, 11], [28, 0], [8, 14], [12, 38], [38, 56], [48, 78], [30, 100], [2, 91]]]],
  U: [64, [[[4, 0], [6, 60], [18, 92], [34, 100], [50, 90], [60, 58], [62, 0]]]],
  D: [68, [[[8, 0], [8, 100]], [[4, 3], [40, 7], [64, 34], [62, 68], [38, 95], [4, 99]]]],
  O: [76, [[[42, 2], [14, 14], [3, 48], [12, 84], [38, 99], [64, 84], [73, 48], [62, 14], [34, 1]]]],
  N: [72, [[[6, 100], [6, 0]], [[6, 0], [66, 100]], [[66, 100], [66, 0]]]],
  E: [54, [[[6, 0], [6, 100]], [[4, 2], [52, 0]], [[6, 50], [44, 47]], [[4, 99], [52, 96]]]],
  R: [62, [[[6, 0], [6, 100]], [[4, 2], [40, 4], [54, 24], [40, 48], [8, 53]], [[26, 52], [60, 100]]]],
  Y: [68, [[[2, 0], [34, 50]], [[66, 0], [34, 52]], [[34, 50], [33, 100]]]],
}
export const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

/** A soft line through the points, `n` steps for each piece. */
function curve(p: P[], n: number): P[] {
  const out: P[] = [], at = (i: number) => p[Math.min(p.length - 1, Math.max(0, i))]
  for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < n; s++) {
    const t = s / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as P)
  }
  return [...out, p[p.length - 1]]
}

/** How tall the phrase is when it is one unit wide. */
export function tall(text: string): number { return 100 / wide(text) }
const wide = (text: string) => [...text].reduce((w, c) => w + (c === ' ' ? 34 : G[c][0] + 20), -20)

/** One line of days as a path. `to` puts a point (0..1 across, 0..tall down) on the page. */
export function line(text: string, seed: number, to: (x: number, y: number) => P, fine = 5, pen = 11): string {
  const r = rng(seed), all = wide(text), d: string[] = []
  const put = ([x, y]: P) => { const q = to(x / all, y / all); return `${q[0].toFixed(1)} ${q[1].toFixed(1)}` }
  let x = 0
  const slope = (r() - 0.5) * 0.02
  for (const c of text) {
    if (c === ' ') { x += 34; continue }
    const [w, strokes] = G[c], up = (r() - 0.5) * 9, big = 0.93 + r() * 0.13, lean = (r() - 0.5) * 0.09
    for (const s of strokes) {
      let pts = s.map(([a, b]): P => [x + a + (r() - 0.5) * 5 + (50 - b) * lean, 100 - (100 - b) * big + up + (r() - 0.5) * 6 + x * slope])
      if (pts.length === 2) pts = [pts[0], [(pts[0][0] + pts[1][0]) / 2 + (r() - 0.5) * 5, (pts[0][1] + pts[1][1]) / 2 + (r() - 0.5) * 5], pts[1]]
      const m = curve(pts, fine), full = pen * (0.85 + r() * 0.4), L: P[] = [], R: P[] = []
      m.forEach((q, i) => {
        const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (m.length - 1)
        const h = full * (0.58 - 0.34 * t + (r() - 0.5) * 0.1) * (i === 0 ? 0.7 : 1)
        L.push([q[0] - ((b[1] - a[1]) / l) * h, q[1] + ((b[0] - a[0]) / l) * h])
        R.unshift([q[0] + ((b[1] - a[1]) / l) * h, q[1] - ((b[0] - a[0]) / l) * h])
      })
      d.push(`M${[...L, ...R].map(put).join('L')}Z`)
    }
    x += w + 20
  }
  return d.join('')
}

/** A line lying flat, 1000 units wide. */
export function flat(text: string, seed: number, cls = ''): string {
  const h = Math.round(tall(text) * 1000)
  return `<svg class="k-hand ${cls}" viewBox="-14 -14 1028 ${h + 28}" preserveAspectRatio="xMinYMid" aria-hidden="true"><path d="${line(text, seed, (x, y) => [x * 1000, y * 1000])}"/></svg>`
}
