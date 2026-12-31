// SCP-184: the floor plan of the inside, in centimetres. x to the right, z towards the hole. Everything here is plain
// arithmetic: which rooms exist after so many minutes, where their walls stand, and where the tip of the cable can go.
// The walls of the shoebox move out to three times the size and the ceiling stays at 11 cm. The new rooms go round and
// come back to the first one.
export type Pt = [number, number]
export type RoomId = 'box' | 'a' | 'b' | 'c' | 'k' | 'd'
export const TALL = 11
export const TIP = 1.7
/** The clock, in minutes since the lid went on. Nothing for an hour; then the walls; then rooms. */
export const HOUR = 60
export const WALLS: Pt = [60, 67]
export const STOPS = [80, 112, 142, 240]
export const LAST = 240
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** How far a thing that happens between two minutes has gone. */
const span = (t: number, a: number, b: number) => lim((t - a) / (b - a), 0, 1)

export interface Door {
  id: string
  /** Middle of the opening on the wall of `room`, and the way out of it. */
  x: number
  z: number
  nx: number
  nz: number
  w: number
  h: number
  room: RoomId
  to: RoomId | null
  from: number
  till: number
}
export const DOORS: Door[] = [
  { id: 'n', x: 0, z: -45, nx: 0, nz: -1, w: 8, h: 9, room: 'box', to: 'a', from: 67, till: 70 },
  { id: 'e', x: 27, z: -100, nx: 1, nz: 0, w: 8, h: 9, room: 'a', to: 'b', from: 80, till: 84 },
  { id: 'fake', x: 66, z: -127, nx: 0, nz: -1, w: 8, h: 9, room: 'b', to: null, from: 88, till: 92 },
  { id: 's', x: 98, z: -73, nx: 0, nz: 1, w: 8, h: 9, room: 'b', to: 'c', from: 96, till: 99 },
  { id: 'k', x: 98, z: -5, nx: 0, nz: 1, w: 7, h: 5.6, room: 'c', to: 'k', from: 122, till: 126 },
  { id: 'j', x: 50, z: 6, nx: 1, nz: 0, w: 7, h: 5.6, room: 'd', to: 'k', from: 126, till: 128 },
  { id: 'w', x: 27, z: -14, nx: 1, nz: 0, w: 8, h: 9, room: 'box', to: 'd', from: 134, till: 140 },
]
/** Between two rooms there are two sheets of cardboard. */
export const GAP = 2
export const openOf = (d: Door, t: number) => span(t, d.from, d.till)

/** The tiny corridor, as a line that turns back on itself. */
export const BENDS: Pt[] = [[98, -3], [98, 14], [122, 14], [122, 36], [76, 36], [76, 6], [52, 6]]
export const KW = 8
export const KH = 6.4
const ribbon = (): Pt[] => {
  const h = KW / 2
  const side = (s: number) => BENDS.map((p, i): Pt => {
    const a = BENDS[i - 1]
    const b = BENDS[i + 1]
    const n = (u: Pt, v: Pt): Pt => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(-(v[1] - u[1]) / l) * h * s, ((v[0] - u[0]) / l) * h * s] }
    const n0 = a ? n(a, p) : [0, 0]
    const n1 = b ? n(p, b) : [0, 0]
    return [p[0] + n0[0] + n1[0], p[1] + n0[1] + n1[1]]
  })
  return [...side(1), ...side(-1).reverse()]
}
export const RIBBON = ribbon()

const rect = (x0: number, x1: number, z0: number, z1: number): Pt[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
const lerp = (a: Pt[], b: Pt[], k: number): Pt[] => a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)])
const soft = (k: number) => 1 - (1 - k) ** 1.6
/** The corners of a room at this minute, or null while there is no such room. */
export function shape(id: RoomId, t: number): Pt[] | null {
  if (id === 'box') return lerp(rect(-9, 9, -15, 15), rect(-27, 27, -45, 45), soft(span(t, ...WALLS)))
  if (id === 'a') return t <= 67 ? null : lerp(rect(-27, 27, -49, -47), rect(-27, 27, -137, -47), soft(span(t, 68, 80)))
  if (id === 'b') return t <= 80 ? null : lerp(rect(29, 31, -127, -73), rect(29, 119, -127, -73), soft(span(t, 82, 96)))
  if (id === 'c') {
    if (t <= 96) return null
    const thin: Pt[] = [[66, -71], [126, -71], [126, -70], [126, -69], [66, -69], [66, -70]]
    const good: Pt[] = [[66, -71], [126, -71], [126, -38], [126, -5], [66, -5], [66, -38]]
    const odd: Pt[] = [[66, -71], [126, -71], [122, -30], [110, -5], [86, -5], [49, -46]]
    return t < 112 ? lerp(thin, good, soft(span(t, 97, 110))) : lerp(good, odd, soft(span(t, 112, 123)))
  }
  if (id === 'k') return t < 122 ? null : RIBBON
  return t < 126 ? null : rect(29, 50, -36, 40)
}
export const ROOMS: RoomId[] = ['box', 'a', 'b', 'c', 'k', 'd']
export const tallOf = (id: RoomId) => (id === 'k' ? KH : TALL)
/** Where the middle of the box went in each copy, and which way it was turned. */
export const HEART: Record<Exclude<RoomId, 'k' | 'd'>, { x: number; z: number; r: number }> = {
  box: { x: 0, z: 0, r: 0 }, a: { x: 0, z: -92, r: 0 }, b: { x: 74, z: -100, r: Math.PI / 2 }, c: { x: 98, z: -38, r: 0 },
}
export const holeZ = (t: number) => mix(15, 45, soft(span(t, ...WALLS)))

// ------------------------------------------------ where the tip fits
/** A convex area the middle of the tip may be in: every side already pushed in by its own radius. */
interface Area { room: RoomId; pts: Pt[] }
const slot = (d: Door): Area => {
  const a = Math.max(0.6, d.w / 2 - TIP)
  const [i, o] = [-4, GAP + 4]
  const p = (n: number, s: number): Pt => [d.x + d.nx * n - d.nz * s, d.z + d.nz * n + d.nx * s]
  return { room: d.room, pts: [p(i, -a), p(o, -a), p(o, a), p(i, a)] }
}
const inset = (pts: Pt[], r: number): Pt[] => {
  // shrinks a convex polygon: each corner goes to where the two moved sides meet
  const n = pts.length
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1] }, 0)
  const s = area > 0 ? 1 : -1
  const line = (i: number) => {
    const [a, b] = [pts[i], pts[(i + 1) % n]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = (-(b[1] - a[1]) / l) * s
    const nz = ((b[0] - a[0]) / l) * s
    return { nx, nz, c: nx * a[0] + nz * a[1] + r }
  }
  return pts.map((p, i) => {
    const u = line((i + n - 1) % n)
    const v = line(i)
    const det = u.nx * v.nz - u.nz * v.nx
    if (Math.abs(det) < 1e-4) return [p[0] + u.nx * r, p[1] + u.nz * r]
    return [(u.c * v.nz - v.c * u.nz) / det, (u.nx * v.c - v.nx * u.c) / det]
  })
}
export function areas(t: number): Area[] {
  const out: Area[] = []
  for (const id of ['box', 'a', 'b', 'c', 'd'] as const) {
    const s = shape(id, t)
    if (s && Math.min(...[0, 1].map((k) => Math.max(...s.map((p) => p[k])) - Math.min(...s.map((p) => p[k])))) > TIP * 2 + 1) out.push({ room: id, pts: inset(s, TIP) })
  }
  if (shape('k', t)) {
    const r = KW / 2 - TIP
    for (let i = 1; i < BENDS.length; i++) {
      const [a, b] = [BENDS[i - 1], BENDS[i]]
      out.push({ room: 'k', pts: rect(Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r) })
    }
  }
  for (const d of DOORS) if (d.to && openOf(d, t) === 1) out.push(slot(d))
  return out
}
const closest = (p: Pt, pts: Pt[]): { q: Pt; d: number } => {
  let best: { q: Pt; d: number } = { q: p, d: Infinity }
  let inside = true
  let sign = 0
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]]
    const [ux, uz] = [b[0] - a[0], b[1] - a[1]]
    const c = ux * (p[1] - a[1]) - uz * (p[0] - a[0])
    if (Math.abs(c) > 1e-9) {
      if (!sign) sign = Math.sign(c)
      else if (Math.sign(c) !== sign) inside = false
    }
    const k = lim(((p[0] - a[0]) * ux + (p[1] - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1)
    const q: Pt = [a[0] + ux * k, a[1] + uz * k]
    const d = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (d < best.d) best = { q, d }
  }
  return inside ? { q: p, d: 0 } : best
}
export interface Block { x: number; z: number; r: number; what: string }
/** The nearest place to p where the tip fits, and what it is leaning on. */
export function fit(p: Pt, list: Area[], blocks: Block[]): { p: Pt; wall: boolean; hit: Block | null } {
  let wall = false
  let hit: Block | null = null
  const walls = () => {
    let b = { q: p, d: Infinity }
    for (const a of list) {
      const c = closest(p, a.pts)
      if (c.d < b.d) b = c
      if (!c.d) return
    }
    if (b.d < Infinity) (p = b.q), (wall = true)
  }
  for (let n = 0; n < 4; n++) {
    walls()
    let clean = true
    for (const b of blocks) {
      const d = Math.hypot(p[0] - b.x, p[1] - b.z)
      const r = b.r + TIP
      if (d < r - 1e-3) {
        const [ux, uz] = d > 1e-3 ? [(p[0] - b.x) / d, (p[1] - b.z) / d] : [1, 0]
        p = [b.x + ux * r, b.z + uz * r]
        hit = b
        clean = false
      }
    }
    if (clean) break
  }
  walls()
  return { p, wall, hit }
}
/** A way round the furniture, corner by corner, from one place to another. Straight there when there is none. */
export function route(from: Pt, to: Pt, list: Area[], blocks: Block[]): Pt[] {
  const G = 2.4
  for (const room of [1, 0.2]) {
    const wide = blocks.map((b) => ({ ...b, r: b.r + room }))
    const seen = new Map<string, boolean>()
    const free = (p: Pt) => { const f = fit(p, list, wide).p; return Math.hypot(f[0] - p[0], f[1] - p[1]) < 0.15 }
    const clear = (a: Pt, b: Pt) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8); for (let i = 1; i <= n; i++) if (!free([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n])) return false; return true }
    if (clear(from, to)) return [to]
    const at = (i: number, j: number): Pt => [from[0] + i * G, from[1] + j * G]
    const line: { i: number; j: number; up: number }[] = [{ i: 0, j: 0, up: -1 }]
    seen.set('0,0', true)
    let end = -1
    for (let k = 0; k < line.length && line.length < 2600 && end < 0; k++) {
      const c = line[k]
      const p = at(c.i, c.j)
      if (Math.hypot(p[0] - to[0], p[1] - to[1]) < G * 1.5 && (k === 0 || clear(p, to))) { end = k; break }
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const key = `${c.i + x},${c.j + z}`
        if (seen.has(key)) continue
        const ok = free(at(c.i + x, c.j + z))
        seen.set(key, ok)
        if (ok) line.push({ i: c.i + x, j: c.j + z, up: k })
      }
    }
    if (end < 0) continue
    const way: Pt[] = [to]
    for (let k = end; k > 0; k = line[k].up) way.unshift(at(line[k].i, line[k].j))
    // from each corner, straight to the farthest one in sight
    const out: Pt[] = []
    for (let i = -1; i < way.length - 1;) {
      let j = way.length - 1
      while (j > i + 1 && !clear(i < 0 ? from : way[i], way[j])) j--
      out.push(way[j])
      i = j
    }
    return out
  }
  return [to]
}
/** Which room this point is in. In a doorway it is whichever side is nearer. */
export function roomAt(p: Pt, t: number): RoomId {
  let best: { id: RoomId; d: number } = { id: 'box', d: Infinity }
  for (const id of ROOMS) {
    if (id === 'k') {
      if (!shape('k', t)) continue
      for (let i = 1; i < BENDS.length; i++) {
        const [a, b] = [BENDS[i - 1], BENDS[i]]
        const h = KW / 2
        const c = closest(p, rect(Math.min(a[0], b[0]) - h, Math.max(a[0], b[0]) + h, Math.min(a[1], b[1]) - h, Math.max(a[1], b[1]) + h))
        if (c.d < best.d) best = { id, d: c.d }
      }
      continue
    }
    const s = shape(id, t)
    if (!s) continue
    const c = closest(p, s)
    if (c.d < best.d) best = { id, d: c.d }
  }
  return best.id
}

// ------------------------------------------------ places worth going to: doorways, and the bends of the corridor
export interface Node { id: string; room: RoomId; /** Where to stand on this side, then where it leads. */ at: Pt; way: Pt[]; /** Middle of the opening, for the mark. */ mark: Pt; y: number; to: RoomId | null }
export function nodes(room: RoomId, t: number): Node[] {
  const out: Node[] = []
  for (const d of DOORS) {
    if (openOf(d, t) < 1) continue
    const near = d.room === room
    if (!near && d.to !== room) continue
    const s = near ? 1 : -1
    const at = (n: number): Pt => [d.x + d.nx * n, d.z + d.nz * n]
    if (!d.to) out.push({ id: d.id, room, at: at(-6), way: [], mark: at(0), y: d.h / 2, to: null })
    else out.push({ id: d.id + (near ? '' : "'"), room, at: near ? at(-6) : at(GAP + (room === 'k' ? 2 : 6)), way: near ? [at(GAP + (d.to === 'k' ? 3 : 8))] : [at(-8)], mark: at(near ? 0 : GAP), y: d.h / 2, to: near ? d.to : d.room })
    void s
  }
  if (room === 'k' && shape('k', t)) BENDS.slice(1, -1).forEach((b, i) => out.push({ id: `k${i + 1}`, room, at: b, way: [], mark: b, y: 2.6, to: 'k' }))
  return out
}
