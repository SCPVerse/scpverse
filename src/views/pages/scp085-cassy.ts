// Cassy, drawn: every frame is a set of brush strokes worked out from a pose. The body turns on itself like a puppet
// with depth (yaw), legs and arms reach with two-bone joints, and the line is redrawn a few times a second, because a
// line that trembles is how this page says "alive". Units: she is 100 tall, feet at 0, up is negative.
export type Pt = [number, number]
export type G2 = CanvasRenderingContext2D
export const INK = '#15110f'
export const PAPER = '#fffefb'

export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
const vn = (x: number) => {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1
}
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))

/** Catmull-Rom through the points. */
export function spline(p: Pt[], n = 5, closed = false): Pt[] {
  const m = p.length
  if (m < 3) return p
  const o: Pt[] = []
  const at = (i: number) => (closed ? p[(i + m) % m] : p[clamp(i, 0, m - 1)])
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let j = 0; j < n; j++) {
      const t = j / n
      const t2 = t * t
      const t3 = t2 * t
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)
      o.push([f(0), f(1)])
    }
  }
  o.push(closed ? o[0] : p[m - 1])
  return o
}
/** A line with the weight of a brush: thin where it starts and ends, fuller on the way down. */
export function ink(g: G2, p: Pt[], w: number, a = 0.2, b = 0.2, c = INK): void {
  const n = p.length
  if (n < 2) return
  const l: Pt[] = []
  const r: Pt[] = []
  for (let i = 0; i < n; i++) {
    const q = p[Math.max(0, i - 1)]
    const z = p[Math.min(n - 1, i + 1)]
    const dx = z[0] - q[0]
    const dy = z[1] - q[1]
    const d = Math.hypot(dx, dy) || 1
    const k = i / (n - 1)
    const t = Math.min(1, a ? (k + 0.02) / a : 1, b ? (1 - k + 0.02) / b : 1)
    const h = w * 0.5 * (0.3 + 0.7 * Math.sqrt(t)) * (0.84 + 0.26 * Math.abs((dx * 0.42 + dy * 0.9) / d))
    l.push([p[i][0] - (dy / d) * h, p[i][1] + (dx / d) * h])
    r.push([p[i][0] + (dy / d) * h, p[i][1] - (dx / d) * h])
  }
  g.fillStyle = c
  g.beginPath()
  l.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])))
  for (let i = n - 1; i >= 0; i--) g.lineTo(r[i][0], r[i][1])
  g.closePath()
  g.fill()
}
const shape = (g: G2, p: Pt[], c: string) => {
  g.fillStyle = c
  g.beginPath()
  p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])))
  g.closePath()
  g.fill()
}

export interface Pose {
  /** Which way the body faces: 0 to us, 1.57 to the right. */
  yaw: number
  /** Shoulders against hips. */
  twist: number
  head: number
  tilt: number
  nod: number
  lean: number
  /** The upper back rounding forward (to the side it faces). */
  bend: number
  shrug: number
  hx: number
  /** Height of the hips over the floor. */
  hh: number
  feet: [Pt, Pt]
  /** Foot angle: positive points the toe down. */
  toe: Pt
  hands: [Pt, Pt]
  /** 0 at rest · 1 closed on something · 2 pointing · 3 open wide · 4 flat palm */
  grip: Pt
  /** Pushes the elbow to the other side, 0 leaves it alone. */
  elbow: Pt
  /** An arm drawn over everything, whatever the depth says. */
  over: [boolean, boolean]
  brow: number
  sad: number
  smile: number
  open: number
  lid: number
  gx: number
  gy: number
  /** The hem lagging behind the hips. */
  lag: number
  tail?: Pt[]
  /** Without the chain of points, how far the ponytail swings. */
  sway: number
}
export const rest = (): Pose => ({ yaw: 0.6, twist: 0, head: 0.6, tilt: 0, nod: 0, lean: 0, bend: 0, shrug: 0, hx: 0, hh: 53.2, feet: [[-3.4, 0], [3.6, 0]], toe: [0, 0], hands: [[-7.6, -51.2], [8.4, -51.4]], grip: [0, 0], elbow: [0, 0], over: [false, false], brow: 0, sad: 0, smile: 0.35, open: 0, lid: 1, gx: 0, gy: 0, lag: 0, sway: 0 })

const THIGH = 25
const SHIN = 23.6
const ANKLE = 3.4
const UP = 15.2
const FORE = 14
export const LEG = THIGH + SHIN
/** The joint between two bones; s picks the side, and values in between flatten it as if it pointed at us. */
const joint = (ax: number, ay: number, bx: number, by: number, l1: number, l2: number, s: number): Pt => {
  const D = Math.hypot(bx - ax, by - ay) || 0.001
  const d = Math.min(D, (l1 + l2) * 0.9995)
  const ux = (bx - ax) / D
  const uy = (by - ay) / D
  const a = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * s
  return [ax + ux * a - uy * h, ay + uy * a + ux * h]
}
const reach = (ax: number, ay: number, b: Pt, l: number): Pt => {
  const d = Math.hypot(b[0] - ax, b[1] - ay)
  return d <= l ? b : [ax + ((b[0] - ax) * l) / d, ay + ((b[1] - ay) * l) / d]
}
const up = (p: Pt, a: number, d: number): Pt => [p[0] + Math.sin(a) * d, p[1] - Math.cos(a) * d]
const girth = (front: number, side: number, yaw: number) => Math.hypot(front * Math.cos(yaw), side * Math.sin(yaw))

export interface Bones { pel: Pt; waist: Pt; chest: Pt; neck: Pt; head: Pt; a2: number; hip: [Pt, Pt]; knee: [Pt, Pt]; ankle: [Pt, Pt]; sh: [Pt, Pt]; elb: [Pt, Pt]; wrist: [Pt, Pt]; band: Pt; bandZ: number }
/** Where everything is. The page asks this too: hands that hold, a head that leans on something. */
export function bones(P: Pose): Bones {
  const c = Math.cos(P.yaw)
  const s = Math.sin(P.yaw)
  const pel: Pt = [P.hx, -P.hh]
  const f = s >= 0 ? 1 : -1
  const a1 = P.lean
  const a2 = P.lean + P.bend * f * Math.min(1, Math.abs(s) * 1.3)
  const waist = up(pel, a1, 9.5)
  const chest = up(waist, (a1 + a2) / 2, 17.6)
  const neck = up(chest, a2, 3)
  const head = up(neck, a2 * 0.75 + P.tilt * 0.6, 9.4 - Math.abs(P.nod) * 0.5)
  head[0] += Math.sin(P.head) * (1.1 + P.nod * 1.6)
  head[1] += P.nod * 1.2
  const cs = Math.cos(P.yaw + P.twist)
  const hip = [-1, 1].map((l) => [pel[0] + l * 3.1 * c, pel[1] + 1.6] as Pt) as [Pt, Pt]
  const ankle = P.feet.map((q, i) => reach(hip[i][0], hip[i][1], [q[0], q[1] - ANKLE], LEG * 0.9995)) as [Pt, Pt]
  const ks = -f * smooth(Math.abs(s) * 1.7)
  const knee = hip.map((h, i) => joint(h[0], h[1], ankle[i][0], ankle[i][1], THIGH, SHIN, ks)) as [Pt, Pt]
  const sh = [-1, 1].map((l) => {
    const q: Pt = [l * 6.9 * cs, 0.6 - P.shrug * 3.4]
    return [chest[0] + q[0] * Math.cos(a2) - q[1] * Math.sin(a2), chest[1] + q[0] * Math.sin(a2) + q[1] * Math.cos(a2)] as Pt
  }) as [Pt, Pt]
  const wrist = P.hands.map((h, i) => reach(sh[i][0], sh[i][1], h, (UP + FORE) * 0.998)) as [Pt, Pt]
  const elb = sh.map((h, i) => joint(h[0], h[1], wrist[i][0], wrist[i][1], UP, FORE, P.elbow[i] || clamp(2.4 * s - (i ? 1 : -1) * 0.95 * c, -1, 1))) as [Pt, Pt]
  const ht = a2 * 0.55 + P.tilt
  const b: Pt = [2.4 * Math.cos(P.head) - 7.2 * Math.sin(P.head), -5]
  const band: Pt = [head[0] + b[0] * Math.cos(ht) - b[1] * Math.sin(ht), head[1] + b[0] * Math.sin(ht) + b[1] * Math.cos(ht)]
  return { pel, waist, chest, neck, head, a2, hip, knee, ankle, sh, elb, wrist, band, bandZ: -Math.cos(P.head) }
}

/** Both edges of a limb around a bent centre line. */
const tube = (p: Pt[], w: (k: number) => number): [Pt[], Pt[]] => {
  const l: Pt[] = []
  const r: Pt[] = []
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)]
    const b = p[Math.min(p.length - 1, i + 1)]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const h = w(i / (p.length - 1))
    l.push([q[0] + ((b[1] - a[1]) / d) * h, q[1] - ((b[0] - a[0]) / d) * h])
    r.push([q[0] - ((b[1] - a[1]) / d) * h, q[1] + ((b[0] - a[0]) / d) * h])
  })
  return [l, r]
}
/** From a to c by way of the joint b, without a corner. */
const bent = (a: Pt, b: Pt, c: Pt, soft = 0.3): Pt[] => {
  const o: Pt[] = []
  const p: Pt = [mix(b[0], a[0], soft), mix(b[1], a[1], soft)]
  const q: Pt = [mix(b[0], c[0], soft), mix(b[1], c[1], soft)]
  for (let i = 0; i < 5; i++) o.push([mix(a[0], p[0], i / 5), mix(a[1], p[1], i / 5)])
  for (let i = 0; i < 6; i++) {
    const t = i / 6
    const u = 1 - t
    o.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]])
  }
  for (let i = 0; i <= 5; i++) o.push([mix(q[0], c[0], i / 5), mix(q[1], c[1], i / 5)])
  return o
}
const key = (ks: [number, number][]) => (k: number) => {
  for (let i = 1; i < ks.length; i++) if (k <= ks[i][0]) return mix(ks[i - 1][1], ks[i][1], smooth((k - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])))
  return ks[ks.length - 1][1]
}
const LEG_W = key([[0, 4.3], [0.3, 3.6], [0.5, 2.35], [0.66, 2.7], [0.95, 1.35], [1, 1.35]])
const ARM_W = key([[0, 2.15], [0.2, 2], [0.5, 1.5], [0.64, 1.6], [1, 1.05]])
const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const x = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (q: Pt[]) => {
    const h: Pt[] = []
    for (const v of q) {
      while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop()
      h.push(v)
    }
    h.pop()
    return h
  }
  return [...half(p), ...half(p.reverse())]
}
/** The dress around the hull: soft over the hips, and a hem that waves between its corners. */
const cloth = (p: Pt[], sharp: Set<Pt>, ph: number): Pt[] => {
  const n = p.length
  const o: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n]
    const b = p[i]
    const c = p[(i + 1) % n]
    if (sharp.has(b)) {
      o.push(b)
      if (sharp.has(c)) {
        const d = Math.hypot(c[0] - b[0], c[1] - b[1])
        const k = Math.max(2, Math.round(d / 2.2))
        const nx = (c[1] - b[1]) / (d || 1)
        const ny = -(c[0] - b[0]) / (d || 1)
        for (let j = 1; j < k; j++) {
          const t = j / k
          const w = Math.sin(t * Math.PI * Math.max(1, Math.round(d / 6)) + ph) * 0.6 * Math.sin(t * Math.PI) + Math.sin(t * Math.PI) * d * 0.028
          o.push([mix(b[0], c[0], t) + nx * w, mix(b[1], c[1], t) + ny * w])
        }
      }
    } else {
      const q = (v: Pt, t: number): Pt => [mix(b[0], v[0], t), mix(b[1], v[1], t)]
      const [u, v] = [q(a, 0.4), q(c, 0.4)]
      for (let j = 0; j <= 4; j++) {
        const t = j / 4
        const e = 1 - t
        o.push([e * e * u[0] + 2 * e * t * b[0] + t * t * v[0], e * e * u[1] + 2 * e * t * b[1] + t * t * v[1]])
      }
    }
  }
  return o
}

// the outline of a head from the front and from the side, point by point, so that it can be anything in between
const FRONT: Pt[] = [[0, -7.5], [4.7, -5.9], [6.6, -1.2], [6.35, 2], [5.1, 5], [1.7, 8.1], [-1.7, 8.1], [-5.1, 5], [-6.6, -1], [-4.7, -5.9]]
const SIDE: Pt[] = [[-0.4, -7.5], [4.6, -5.9], [6.3, -1.4], [7.5, 2.2], [6.1, 4.4], [4.9, 7.7], [1.2, 7], [-2.4, 4], [-7, -1], [-5.2, -6]]
const hairline = (a: number) => {
  const d = Math.abs(a) * 57.3
  return d < 30 ? -3.9 - (a * 57.3 > 0 ? 0.5 : 0) : d < 72 ? mix(-3.9, 0.2, smooth((d - 30) / 42)) : d < 84 ? mix(0.2, 2.2, (d - 72) / 12) : d < 100 ? mix(2.2, -1.4, smooth((d - 84) / 16)) : mix(-1.4, 5.8, smooth((d - 100) / 34))
}

export interface DrawOpt { seed?: number; boil?: number; line?: number; paper?: string; ink?: string }
/** Draws her at the origin of `g`. */
export function drawCassy(g: G2, P: Pose, o: DrawOpt = {}): Bones {
  const B = bones(P)
  const seed = o.seed ?? 0
  const amp = o.boil ?? 0.2
  const W = o.line ?? 1
  const C = o.ink ?? INK
  const F = o.paper ?? PAPER
  let id = 0
  const wob = (p: Pt[], k = 1): Pt[] => {
    id++
    if (!amp) return p
    return p.map(([x, y], i) => [x + vn(i * 0.3 + seed * 7.71 + id * 31.3) * amp * k, y + vn(i * 0.3 + seed * 5.13 + id * 47.7 + 9) * amp * k])
  }
  const line = (p: Pt[], w = 1, a = 0.2, b = 0.2, k = 1) => ink(g, wob(p, k), W * w, a, b, C)
  const s = Math.sin(P.yaw)
  const c = Math.cos(P.yaw)
  const f = s >= 0 ? 1 : -1
  const ts = P.yaw + P.twist
  g.save()
  g.lineJoin = g.lineCap = 'round'

  // ---- the ponytail
  const tail = () => {
    const pts = P.tail ?? Array.from({ length: 8 }, (_, i): Pt => {
      const a = -P.sway * (0.4 + i * 0.09) - Math.sin(P.head) * 0.16 * (1 - i / 9)
      return [B.band[0] + Math.sin(a) * i * 4.1 + (i ? -f * 1.6 * Math.min(1, Math.abs(Math.sin(P.head)) * 1.5) + 2.6 * Math.max(0, Math.cos(P.head)) * Math.min(1, i / 2) : 0), B.band[1] + Math.cos(a) * i * 4.1 - Math.min(i, 2) * 1.2]
    })
    const mid = spline(pts, 4)
    const [l, r] = tube(mid, key([[0, 1], [0.14, 2.7], [0.45, 3.3], [0.78, 2.1], [1, 0.12]]))
    shape(g, wob([...l, ...r.reverse()], 1.2), C)
    // light on the hair, and hairs that do not obey
    ink(g, wob(mid.slice(4, 19).map(([x, y]) => [x + 0.8, y])), W * 0.6, 0.5, 0.5, F)
    ink(g, wob(mid.slice(7, 22).map(([x, y]) => [x - 1.1, y])), W * 0.4, 0.5, 0.5, F)
    const e = mid[mid.length - 1]
    const q = mid[Math.floor(mid.length * 0.66)]
    line([q, [mix(q[0], e[0], 0.6) - 3 * f, mix(q[1], e[1], 0.6)], [e[0] - 3.4 * f, e[1] - 1]], 0.55, 0, 0.6)
  }

  // ---- legs and shoes
  const leg = (i: 0 | 1) => {
    const mid = bent(B.hip[i], B.knee[i], B.ankle[i])
    const [l, r] = tube(mid, LEG_W)
    shape(g, [...l, ...[...r].reverse()], F)
    line(l.slice(7), 1, 0, 0.1)
    line(r.slice(7), 1, 0, 0.1)
    const fx = f * Math.max(0.34, Math.abs(s))
    const a = (P.toe[i] ?? 0) * f
    const [ax, ay] = B.ankle[i]
    const at = (x: number, y: number): Pt => [ax + x * Math.cos(a) - y * Math.sin(a), ay + x * Math.sin(a) + y * Math.cos(a)]
    const sole = wob(spline([at(-2.1 * fx - 0.5 * f * (1 - Math.abs(s)), 0.4), at(-2.3 * fx, 3), at(2.6 * fx, ANKLE), at(6.6 * fx, ANKLE), at(7.3 * fx, 2.2), at(4.8 * fx, 0.9), at(3.1 * fx, 1.5), at(0.8 * fx, 1.7)], 3, true), 0.7)
    shape(g, sole, C)
    if (Math.abs(s) < 0.5) shape(g, spline([at(-1.5, 1.8), at(-1.7, 3.2), at(1.7, 3.2), at(1.5, 1.8)], 3, true), C)
    line([at(-1.2 * fx, 0.2), at(1.7 * fx, 0.5)], 0.7, 0, 0)
  }

  // ---- the dress: whatever the legs do, the cloth goes round both
  const dress = () => {
    const pw = girth(5.7, 5, P.yaw)
    const ww = girth(4.5, 3.6, P.yaw)
    const nx = Math.cos(P.lean)
    const ny = Math.sin(P.lean)
    const wl: Pt = [B.waist[0] - ww * nx, B.waist[1] - ww * ny]
    const wr: Pt = [B.waist[0] + ww * nx, B.waist[1] + ww * ny]
    const pts: Pt[] = [wl, wr, [B.pel[0] - pw, B.pel[1] + 1], [B.pel[0] + pw, B.pel[1] + 1]]
    const hem: Pt[] = []
    const sharp = new Set<Pt>()
    B.knee.forEach((k, i) => {
      const h = B.hip[i]
      const d = Math.hypot(k[0] - h[0], k[1] - h[1]) || 1
      const ux = (k[0] - h[0]) / d
      const uy = (k[1] - h[1]) / d
      const flat = Math.abs(ux)
      const l = i ? 1 : -1
      const e: Pt = [h[0] + (k[0] - h[0]) * 1.03 + P.lag * uy, h[1] + (k[1] - h[1]) * 1.03 - Math.abs(P.lag) * 0.12]
      const top = 6.3 + (l * c > 0 ? 3.4 * Math.abs(c) : 0) * uy
      const bot = 6.3 + (l * c < 0 ? 3.4 * Math.abs(c) : 0) * uy
      // seen from the side of the thigh: over it the cloth lies close, under it hangs
      const a: Pt = [e[0] + uy * top, e[1] - ux * (ux > 0 ? 3.4 : top * 0.8)]
      const b: Pt = [e[0] - uy * bot, e[1] + ux * (ux > 0 ? bot * 0.8 : 3.4)]
      const m: Pt = [e[0] + ux * 1.7, e[1] + flat * 6 + 1.3 - flat * uy * 2]
      pts.push(a, b, m)
      hem.push(a, b)
      sharp.add(a).add(b).add(m)
    })
    const body = wob(cloth(hull(pts), sharp, P.lag * 0.4 + B.knee[0][0] * 0.12), 1.2)
    shape(g, body, F)
    ink(g, [...body, body[0], body[1]], W, 0, 0, C)
    // folds run from the waist to the hem
    const hm = hem.sort((a, b) => a[0] - b[0])
    const hl = hm[0]
    const hr = hm[3]
    ;[0.26, 0.52, 0.76].forEach((k, i) => {
      const a: Pt = [mix(wl[0], wr[0], k), mix(wl[1], wr[1], k)]
      const e: Pt = [mix(hl[0], hr[0], k), mix(hl[1], hr[1], k)]
      const from = [0.5, 0.36, 0.56][i]
      line([0, 0.33, 0.66, 1].map((t): Pt => {
        const q = mix(from, 0.93, t)
        return [mix(a[0], e[0], q) + Math.sin(t * 3) * 0.8 * f, mix(a[1], e[1], q)]
      }), 0.62, 0.7, 0.1)
    })
    // the bodice
    const sw = girth(7, 3.2, ts)
    const cw = girth(5.9, 4.5, ts)
    const nw = girth(2.1, 1.9, ts)
    const X = (p: Pt, x: number, y: number): Pt => [p[0] + x * Math.cos(B.a2) - y * Math.sin(B.a2), p[1] + x * Math.sin(B.a2) + y * Math.cos(B.a2)]
    const z = Math.sin(ts)
    const up = -P.shrug * 3.4
    const sl = X(B.chest, -sw, 0.8 + up)
    const sr = X(B.chest, sw, 0.8 + up)
    const pl = X(B.chest, -cw + z * 0.7, 7)
    const pr = X(B.chest, cw + z * 0.7, 7)
    const nl = X(B.chest, -nw, -2.4)
    const nr = X(B.chest, nw, -2.4)
    shape(g, [nl, X(B.chest, -nw - 0.6, -0.8), sl, X(B.chest, -sw + 0.4, 4), ...spline([pl, [mix(pl[0], wl[0], 0.6), mix(pl[1], wl[1], 0.6)], wl], 3), ...spline([wr, [mix(pr[0], wr[0], 0.6), mix(pr[1], wr[1], 0.6)], pr], 3), X(B.chest, sw - 0.4, 4), sr, X(B.chest, nw + 0.6, -0.8), nr], F)
    line(spline([nl, X(B.chest, -nw - 0.5, -1), sl], 4), 0.85, 0.1, 0.3)
    line(spline([nr, X(B.chest, nw + 0.5, -1), sr], 4), 0.85, 0.1, 0.3)
    line(spline([X(B.chest, -sw + 0.9, 4.4), pl, [mix(pl[0], wl[0], 0.55) + 0.3, mix(pl[1], wl[1], 0.55)], wl], 4), 1, 0.2, 0)
    line(spline([X(B.chest, sw - 0.9, 4.4), pr, [mix(pr[0], wr[0], 0.55) - 0.3, mix(pr[1], wr[1], 0.55)], wr], 4), 1, 0.2, 0)
    if (Math.cos(ts) > -0.2) {
      // neckline and straps
      const m = z * 2.6
      const e = 4.4 * Math.max(0.42, Math.cos(ts))
      line(spline([X(B.chest, m - e, 0.6 + up * 0.7), X(B.chest, m - e * 0.8, 4), X(B.chest, m, 5.4), X(B.chest, m + e * 0.8, 4), X(B.chest, m + e, 0.6 + up * 0.7)], 4), 0.75, 0.15, 0.15)
    }
    line(spline([[wl[0], wl[1] - 0.2], [B.waist[0] + s * 0.8, B.waist[1] + 1.1], [wr[0], wr[1] - 0.2]], 4), 0.9, 0, 0)
    line(spline([[wl[0] - 0.4, wl[1] + 2], [B.waist[0] + s * 0.8, B.waist[1] + 3.4], [wr[0] + 0.4, wr[1] + 2]], 4), 0.7, 0, 0)
  }

  // ---- arms
  const hand = (i: 0 | 1) => {
    const w = B.wrist[i]
    const e = B.elb[i]
    const a = Math.atan2(w[1] - e[1], w[0] - e[0])
    const at = (x: number, y: number): Pt => [w[0] + (x * Math.cos(a) - y * Math.sin(a)) * 1.2, w[1] + (x * Math.sin(a) + y * Math.cos(a)) * 1.2]
    const n = Math.round(P.grip[i])
    // thumb towards the front of the body
    const th = (Math.cos(a) * f > -0.2 ? -1 : 1) * f * (Math.sin(a) < -0.7 ? -1 : 1) * (Math.abs(s) < 0.35 ? (i ? 1 : -1) : 1)
    if (n === 3) {
      const tips: [number, number][] = [[-1.15 * th, 2.7], [-0.42 * th, 4.3], [-0.12 * th, 4.8], [0.18 * th, 4.5], [0.52 * th, 3.7]]
      const o: Pt[] = [at(-0.2, -1.1 * th)]
      tips.forEach(([q, l], j) => {
        const v = (r: number, d: number): Pt => at(1.9 + Math.cos(q + d) * r - (j ? 0 : 0.8), Math.sin(q + d) * r)
        o.push(v(1.7, -0.2 * th), v(l, -0.1 * th), v(l + 0.2, 0), v(l, 0.1 * th), v(1.7, 0.2 * th))
      })
      o.push(at(-0.2, 1.1 * th))
      const p = wob(o, 0.5)
      shape(g, p, F)
      ink(g, [...p], W * 0.68, 0, 0, C)
      return
    }
    const l = n === 1 ? 3.1 : n === 2 ? 2.9 : n === 4 ? 5 : 4.5
    const curl = n === 0 ? 0.7 * f : 0
    const p = wob(spline([at(-0.3, -1.05), at(1.6, -1.75), at(l - 0.6, -1.4 + curl), at(l, curl * 1.4), at(l - 0.7, 1.35 + curl), at(1.6, 1.65), at(-0.3, 1.05)], 4), 0.6)
    shape(g, p, F)
    ink(g, p, W * 0.78, 0, 0, C)
    if (n === 2) {
      const q = wob([at(2, 0.9 * th), at(6, 0.55 * th), at(6.5, 0), at(6, -0.45 * th), at(2, -0.6 * th)], 0.4)
      shape(g, q, F)
      ink(g, q, W * 0.7, 0, 0, C)
    }
    line([at(1.1, 1.1 * th), at(2.3, 1.9 * th), at(3.4, 1.4 * th)], 0.62, 0, 0.2, 0.5)
    if (n === 1) line([at(2.2, -0.7 * th), at(3, -0.2 * th)], 0.5, 0, 0, 0.4)
    else if (n !== 2) line([at(l - 1.9, 0.1 + curl * 0.6), at(l - 0.5, 0.1 + curl)], 0.45, 0.4, 0, 0.4)
  }
  const arm = (i: 0 | 1) => {
    const mid = bent(B.sh[i], B.elb[i], B.wrist[i], 0.26)
    const [l, r] = tube(mid, ARM_W)
    const a = Math.atan2(mid[1][1] - mid[0][1], mid[1][0] - mid[0][0])
    const cap = [0.5, 0.25, 0, -0.25, -0.5].map((k): Pt => [B.sh[i][0] - Math.cos(a + k * Math.PI) * 2.15, B.sh[i][1] - Math.sin(a + k * Math.PI) * 2.15])
    shape(g, [...cap, ...l, ...[...r].reverse()], F)
    // the outline opens where the arm meets the body
    const mx = B.chest[0]
    const my = B.chest[1] + 4
    const far = (p: Pt[]) => Math.hypot(p[1][0] - mx, p[1][1] - my)
    const [out, inn] = far(l) > far(r) ? [l, r] : [r, l]
    const [c0, c4] = [cap[0], cap[4]]
    const near0 = Math.hypot(c0[0] - out[0][0], c0[1] - out[0][1]) < Math.hypot(c4[0] - out[0][0], c4[1] - out[0][1])
    line([...(near0 ? [cap[2], cap[1]] : [cap[2], cap[3]]), ...out], 1, 0.06, 0)
    line(inn.slice(4), 1, 0.3, 0)
    hand(i)
  }

  // ---- the head
  const face = () => {
    const h = P.head
    const sh = Math.sin(h)
    const ch = Math.cos(h)
    const d = sh >= 0 ? 1 : -1
    const k = Math.abs(sh)
    // the neck, under the chin
    const nk = bent(up(B.chest, B.a2, -1.4), up(B.neck, B.a2, 1.5), [B.head[0] - sh * 1.6, B.head[1] + 4.4])
    const [nl, nr] = tube(nk, () => 1.95)
    shape(g, [...nl, ...[...nr].reverse()], F)
    line(nl.slice(2), 0.9, 0.2, 0)
    line(nr.slice(2), 0.9, 0.2, 0)
    g.save()
    g.translate(B.head[0], B.head[1])
    g.rotate(B.a2 * 0.55 + P.tilt)
    const back = ch < -0.15
    const skull = spline(FRONT.map((q, i): Pt => [mix(q[0] * d, SIDE[i][0] * d, k), mix(q[1], SIDE[i][1], k)]), 5, true)
    const sk = wob(skull, 0.6)
    shape(g, sk, F)
    ink(g, sk, W * 0.95, 0, 0, C)
    const nod = P.nod * 2.1
    const on = (l: number, z: number): [number, number] => [l * ch + z * sh, z * ch - l * sh]
    if (!back) {
      // eyes, brows
      for (const l of [-1, 1]) {
        const [x, z] = on(l * 2.75, 5.5)
        if (z < 0.9) continue
        const q = Math.min(1, z / 5.2)
        const y = 0.7 + nod
        const e = P.lid
        const gx = P.gx * 0.55
        const gy = P.gy * 0.4
        if (e > 0.22) {
          g.fillStyle = C
          g.beginPath()
          g.ellipse(x + gx, y + gy, 0.95 * q + 0.12, 1.6 * Math.min(1.15, e), 0, 0, 7)
          g.fill()
          g.fillStyle = F
          g.beginPath()
          g.arc(x + gx + 0.32 * q, y + gy - 0.6 * e, 0.36, 0, 7)
          g.fill()
          line([[x - 1.6 * q, y - 0.9 * e], [x - 0.2 * q, y - 1.85 * e], [x + 1.6 * q, y - 0.9 * e]].map((v) => v as Pt), 0.72, 0.3, 0.3, 0.5)
        } else {
          // shut: smiling eyes curve up, tired ones down
          const m = P.smile > 0.5 ? -1 : 1
          line(spline([[x - 1.6 * q, y + 0.2], [x, y + 0.2 + 0.9 * m], [x + 1.6 * q, y + 0.2]], 4), 0.78, 0.2, 0.2, 0.5)
        }
        const by = -2.3 + nod - P.brow * 1.3
        line(spline([[x - 1.7 * q, by + (l < 0 ? 0.35 : -P.sad * 1.2)], [x, by - 0.5], [x + 1.7 * q, by + (l > 0 ? 0.35 : -P.sad * 1.2)]], 4), 0.66, 0.35, 0.35, 0.5)
      }
      // nose
      const [nx, nz] = on(0.2 * d, 6.6)
      if (nz > 1.4) line([[nx - 0.1 * d, 1.9 + nod], [nx + 0.7 * d, 3 + nod], [nx - 0.3 * d, 3.2 + nod]], 0.55, 0.4, 0.2, 0.4)
      // mouth
      const w = 2.1 + Math.max(0, P.smile) * 0.6
      const [m1, z1] = on(-w, 5.5)
      const [m2, z2] = on(w, 5.5)
      const a = z1 < 0.4 ? on(0, 6)[0] : m1
      const b = z2 < 0.4 ? on(0, 6)[0] : m2
      const my = 5.1 + nod
      const cu = P.smile * 1.15
      if (P.open > 0.12) {
        const p = spline([[a, my - cu * 0.5], [(a + b) / 2, my - 0.1], [b, my - cu * 0.5], [(a + b) / 2 + (b - a) * 0.2, my + P.open * 2.4], [(a + b) / 2 - (b - a) * 0.2, my + P.open * 2.4]], 4, true)
        shape(g, wob(p, 0.4), C)
      } else line(spline([[a, my - cu * 0.55], [(a + b) / 2, my + cu * 0.5], [b, my - cu * 0.55]], 4), 0.75, 0.3, 0.3, 0.4)
    }
    // hair, combed back to the band
    const edge: Pt[] = []
    for (let i = 0; i <= 26; i++) {
      const q = -Math.PI / 2 + (i / 26) * Math.PI
      let a = q - h
      while (a > Math.PI) a -= Math.PI * 2
      while (a < -Math.PI) a += Math.PI * 2
      edge.push([Math.sin(q) * 6.95, hairline(a) + nod * 0.35 * Math.cos(q)])
    }
    const top = Array.from({ length: 15 }, (_, i): Pt => {
      const a = (i / 14) * Math.PI
      return [Math.cos(a) * 7.3, -Math.sin(a) * 8.9 - 0.2]
    })
    shape(g, wob([...edge, ...top], 0.8), C)
    const bx = 2.4 * ch - 7.2 * sh
    if (ch > -0.6) for (const l of [-0.5, 0.35]) {
      const [x, z] = on(Math.sin(l) * 6, 5.4)
      if (z > 0) ink(g, wob(spline([[x, -5], [mix(x, bx, 0.4), -7], [mix(x, bx, 0.8), -6]], 5), 0.6), W * 0.5, 0.5, 0.6, F)
    }
    // two locks that never stay in place
    if (!back) for (const l of [-1, 1]) {
      const [lx, lz] = on(l * 5.5, 3.1)
      if (lz < -0.6) continue
      const o = l * (0.35 + 0.65 * Math.abs(ch))
      const q = spline([[lx - o * 0.9, -4.6], [lx + o * 0.9, -1.6], [lx + o * 0.7, 2.2], [lx - o * 0.5, l === d ? 5.4 : 6.6]], 5)
      shape(g, wob([...q, ...q.map(([x, y], i): Pt => [x - o * 1.5 * Math.sin(Math.PI * (0.62 - (i / q.length) * 0.62)), y]).reverse()], 0.6), C)
    }
    // the ear on this side
    const [ex, ez] = on(-6.1 * d, -0.6)
    if (ez > 0.6 && k > 0.3) {
      const p = wob(spline([[ex + 0.2, -0.7], [ex - 1.2 * d, -0.9], [ex - 1.3 * d, 1], [ex - 0.2 * d, 2.1], [ex + 0.7 * d, 0.6]], 4, true), 0.4)
      shape(g, p, F)
      ink(g, p, W * 0.66, 0, 0, C)
    }
    g.restore()
  }
  const knot = () => {
    // the band that ties it
    const [x, y] = B.band
    g.fillStyle = F
    g.beginPath()
    g.ellipse(x, y, 1.5, 1.9, 0.2, 0, 7)
    g.fill()
    line(spline([[x - 1.3, y - 1.6], [x + 1.4, y - 0.8], [x + 1.2, y + 1.4], [x - 1.4, y + 1.2]], 3, true), 0.6, 0, 0, 0.4)
  }

  // ---- back to front
  const zArm = (i: 0 | 1) => -(i ? 1 : -1) * Math.sin(ts)
  const far = ([0, 1] as const).filter((i) => zArm(i) < -0.32 && !P.over[i])
  const near = ([0, 1] as const).filter((i) => !far.includes(i))
  if (B.bandZ < 0) tail(), knot()
  far.forEach(arm)
  const legs: (0 | 1)[] = s >= 0 ? [1, 0] : [0, 1]
  legs.forEach(leg)
  dress()
  near.filter((i) => !P.over[i] && B.wrist[i][1] > B.chest[1] - 2).forEach(arm)
  face()
  if (B.bandZ >= 0) tail(), knot()
  near.filter((i) => P.over[i] || B.wrist[i][1] <= B.chest[1] - 2).forEach(arm)
  g.restore()
  return B
}
