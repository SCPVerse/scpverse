// SCP-033: the shape of a sheet of paper, and what still matches in it. Pure geometry, so it can be proved without a screen.
// A sheet is a convex outline. Every tear takes away one side of a line. The line that counts is the straight one between
// the two ends of the tear; how the hand shook on the way (`wob`) and the fibre are only drawn.
export type Pt = [number, number]
/** One border. It belongs to a line, not to two corners: when the neighbours are torn, what is left of it does not change. */
export interface Edge { o: Pt; d: Pt; wob: Float32Array | null; seed: number; torn: boolean }
export interface Sheet { v: Pt[]; e: Edge[] }
/** What a set square, two laths or a piece of string would find. a and b are sides; for a corner, a is the corner itself. */
export type Fault = { k: 'square'; a: number; b: number } | { k: 'along'; a: number; b: number } | { k: 'same'; a: number; b: number }

export const STEP = 6
const RIGHT = 3.5
const ALONG = 4
const SAME = 0.025
export const MAX = 6

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const area = (v: Pt[]) => Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
export const middle = (v: Pt[]): Pt => {
  let x = 0
  let y = 0
  let a = 0
  v.forEach((p, i) => {
    const q = v[(i + 1) % v.length]
    const c = p[0] * q[1] - q[0] * p[1]
    a += c
    x += (p[0] + q[0]) * c
    y += (p[1] + q[1]) * c
  })
  return a ? [x / (3 * a), y / (3 * a)] : v[0]
}
export const box = (v: Pt[]) => {
  const x = v.map((p) => p[0])
  const y = v.map((p) => p[1])
  const l = Math.min(...x)
  const t = Math.min(...y)
  return { l, t, w: Math.max(...x) - l, h: Math.max(...y) - t }
}
export const edge = (a: Pt, b: Pt, seed: number, torn: boolean, wob: Float32Array | null = null): Edge => {
  const n = dist(a, b) || 1
  return { o: [a[0], a[1]], d: [(b[0] - a[0]) / n, (b[1] - a[1]) / n], wob, seed, torn }
}
/** Corners in order (clockwise on the screen), as a sheet. */
export const from = (v: Pt[], torn = false, seed = 1): Sheet => ({ v, e: v.map((p, i) => edge(p, v[(i + 1) % v.length], seed + i * 7, torn)) })
export const inside = (v: Pt[], p: Pt, pad = 0) => v.every((a, i) => {
  const b = v[(i + 1) % v.length]
  return ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (dist(a, b) || 1) >= pad
})
/** How far a point is from a side, and where along it. */
export const toSide = (s: Sheet, i: number, p: Pt) => {
  const a = s.v[i]
  const b = s.v[(i + 1) % s.v.length]
  const n = dist(a, b) || 1
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (n * n)))
  const q: Pt = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
  return { d: dist(p, q), u, q }
}
export const nearSide = (s: Sheet, p: Pt) => s.v.map((_, i) => ({ i, ...toSide(s, i, p) })).sort((a, b) => a.d - b.d)[0]
export const sideMid = (s: Sheet, i: number): Pt => {
  const a = s.v[i]
  const b = s.v[(i + 1) % s.v.length]
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}
export const sideLen = (s: Sheet, i: number) => dist(s.v[i], s.v[(i + 1) % s.v.length])

/** Where the whole line through a and b crosses the outline. */
export function across(v: Pt[], a: Pt, b: Pt): { p: Pt; q: Pt; i: number; j: number } | null {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const hit: { t: number; i: number; p: Pt }[] = []
  v.forEach((m, i) => {
    const n = v[(i + 1) % v.length]
    const ex = n[0] - m[0]
    const ey = n[1] - m[1]
    const k = dx * ey - dy * ex
    if (Math.abs(k) < 1e-6) return
    const t = ((m[0] - a[0]) * ey - (m[1] - a[1]) * ex) / k
    const u = ((m[0] - a[0]) * dy - (m[1] - a[1]) * dx) / k
    if (u < 0 || u >= 1) return
    hit.push({ t, i, p: [a[0] + dx * t, a[1] + dy * t] })
  })
  if (hit.length < 2) return null
  hit.sort((x, y) => x.t - y.t)
  const f = hit[0]
  const l = hit[hit.length - 1]
  return dist(f.p, l.p) < 2 ? null : { p: f.p, q: l.p, i: f.i, j: l.i }
}

/** Corners too close to each other become one: nobody can put a square on them. */
function clean(s: Sheet, least: number): Sheet {
  let { v, e } = s
  for (;;) {
    if (v.length <= 4) return { v, e }
    let k = -1
    let d = v.length > MAX ? Infinity : least
    v.forEach((p, i) => { const q = dist(p, v[(i + 1) % v.length]); if (q < d) { d = q; k = i } })
    if (k < 0) return { v, e }
    // the short side goes, and its two neighbours run on until they meet
    const n = v.length
    const a = v[(k + n - 1) % n]
    const b = v[k]
    const c = v[(k + 1) % n]
    const f = v[(k + 2) % n]
    const den = (b[0] - a[0]) * (f[1] - c[1]) - (b[1] - a[1]) * (f[0] - c[0])
    let m: Pt = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
    if (Math.abs(den) > 1e-6) {
      const t = ((c[0] - a[0]) * (f[1] - c[1]) - (c[1] - a[1]) * (f[0] - c[0])) / den
      const x: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      if (dist(x, m) < d * 1.5) m = x
    }
    const k2 = (k + 1) % n
    v = v.map((p, i) => (i === k ? m : p)).filter((_, i) => i !== k2)
    e = e.filter((_, i) => i !== k)
    // the sides that were moved are the same paper, on a line that turned a hair
    if (k2 === 0) { v = [m, ...v.slice(0, -1).filter((p) => p !== m)] }
    e = e.map((g, i) => {
      const p = v[i]
      const q = v[(i + 1) % v.length]
      const l = dist(p, q) || 1
      const d2: Pt = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
      return Math.abs(d2[0] - g.d[0]) + Math.abs(d2[1] - g.d[1]) < 1e-4 ? g : { ...g, o: [p[0], p[1]] as Pt, d: d2 }
    })
  }
}

/** Tears along the line from a to b. The bigger part stays. Null when the line takes nothing worth taking. */
export function tear(s: Sheet, a: Pt, b: Pt, wob: Float32Array | null, seed: number): { keep: Sheet; off: Sheet; line: [Pt, Pt] } | null {
  const x = across(s.v, a, b)
  if (!x || x.i === x.j) return null
  const part = (i: number, p: Pt, j: number, q: Pt): Sheet => {
    // from q (on side j) round to p (on side i), then back along the tear
    const v: Pt[] = [q]
    const e: Edge[] = [s.e[j]]
    for (let k = (j + 1) % s.v.length; ; k = (k + 1) % s.v.length) {
      v.push(s.v[k])
      e.push(s.e[k])
      if (k === i) break
    }
    v.push(p)
    e.push({ ...edge(p, q, seed, true), wob: null })
    return { v, e }
  }
  const one = part(x.i, x.p, x.j, x.q)
  const two = part(x.j, x.q, x.i, x.p)
  const [keep, off] = area(one.v) >= area(two.v) ? [one, two] : [two, one]
  if (area(off.v) < area(s.v) * 0.004) return null
  // the hand is drawn along the same line on both parts, each one from its own end
  const n = Math.max(2, Math.ceil(dist(x.p, x.q) / STEP) + 1)
  const w = new Float32Array(n)
  if (wob) for (let i = 0; i < n; i++) w[i] = wob[Math.min(wob.length - 1, Math.round((i / (n - 1)) * (wob.length - 1)))]
  const back = w.slice().reverse().map((k) => -k)
  const last = (q: Sheet, m: Float32Array) => (q.e[q.e.length - 1].wob = m)
  last(one, w)
  last(two, back)
  const least = Math.sqrt(area(keep.v)) * 0.2
  return { keep: clean(keep, least), off, line: [x.p, x.q] }
}

const deg = (r: number) => (r * 180) / Math.PI
/** Everything that still matches, corners first. */
export function faults(s: Sheet): Fault[] {
  const n = s.v.length
  const out: Fault[] = []
  const len = s.v.map((_, i) => sideLen(s, i))
  const dir = s.v.map((p, i) => { const q = s.v[(i + 1) % n]; return Math.atan2(q[1] - p[1], q[0] - p[0]) })
  for (let i = 0; i < n; i++) {
    const h = (i + n - 1) % n
    const t = Math.abs(deg(Math.atan2(Math.sin(dir[i] - dir[h]), Math.cos(dir[i] - dir[h]))))
    if (Math.abs(t - 90) < RIGHT) out.push({ k: 'square', a: i, b: h })
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const t = Math.abs(deg(Math.asin(Math.max(-1, Math.min(1, Math.sin(dir[i] - dir[j]))))))
    if (t < ALONG) out.push({ k: 'along', a: i, b: j })
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(len[i] - len[j]) / Math.max(len[i], len[j]) < SAME) out.push({ k: 'same', a: i, b: j })
  return out
}
export const longest = (s: Sheet) => s.v.map((_, i) => [sideLen(s, i), i]).sort((a, b) => b[0] - a[0])[0][1]

/** A line for a short touch or the keyboard: along side `i`, a finger's width in, leaning by `lean` (radians). */
export function lineBy(s: Sheet, i: number, lean: number, deep: number): [Pt, Pt] {
  const a = s.v[i]
  const b = s.v[(i + 1) % s.v.length]
  const m = sideMid(s, i)
  const d = Math.atan2(b[1] - a[1], b[0] - a[0])
  const n = d + Math.PI / 2
  const half = dist(a, b) / 2
  // it leans round its middle, and never so little that nothing comes off
  const c: Pt = [m[0] + Math.cos(n) * deep, m[1] + Math.sin(n) * deep]
  return [[c[0] - Math.cos(d + lean) * half, c[1] - Math.sin(d + lean) * half], [c[0] + Math.cos(d + lean) * half, c[1] + Math.sin(d + lean) * half]]
}
/** What a hand does when nobody aims: a few ways to pull, and the crookedest one wins. */
export function pull(s: Sheet, i: number, rand = Math.random): [Pt, Pt] {
  const l = Math.sqrt(area(s.v))
  let best: [Pt, Pt] | null = null
  let low = Infinity
  for (let k = 0; k < 5; k++) {
    const lean = (0.12 + rand() * 0.2) * (rand() < 0.5 ? -1 : 1)
    const q = lineBy(s, i, lean, l * (0.05 + rand() * 0.05))
    const t = tear(s, q[0], q[1], null, 1)
    if (!t) continue
    const f = faults(t.keep).length + rand() * 0.6 + (area(t.off.v) / area(s.v)) * 4
    if (f < low) { low = f; best = q }
  }
  return best ?? lineBy(s, i, 0.2, l * 0.07)
}
/** The path of a finger, as distances from the straight line between its two ends. */
export function shake(path: Pt[], a: Pt, b: Pt, most: number): Float32Array {
  const n = dist(a, b) || 1
  const nx = -(b[1] - a[1]) / n
  const ny = (b[0] - a[0]) / n
  const m = Math.max(2, Math.ceil(n / STEP) + 1)
  const w = new Float32Array(m)
  const at = path.map((p) => [((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / n, (p[0] - a[0]) * nx + (p[1] - a[1]) * ny])
  at.sort((x, y) => x[0] - y[0])
  let j = 0
  for (let i = 0; i < m; i++) {
    const t = i * STEP
    while (j < at.length - 1 && at[j + 1][0] < t) j++
    const p = at[j]
    const q = at[Math.min(at.length - 1, j + 1)]
    const k = q && p && q[0] > p[0] ? Math.max(0, Math.min(1, (t - p[0]) / (q[0] - p[0]))) : 0
    w[i] = p ? Math.max(-most, Math.min(most, p[1] + (q[1] - p[1]) * k)) : 0
  }
  return w
}
