// SCP-1057: where the nothing is. There is no picture of an animal in here: a spine that swims, how much room it takes at
// each point, and the ways a dye would go. Everything seen on the page is what these numbers do to something else.
// Metres. x along the tank (0 to 15), y up from the floor (0 to 4), z away from the glass (0 to 9).

export const TANK = { w: 15, h: 4, d: 9 }
export const LONG = 5
/** Joints of the spine, nose first. */
export const N = 24
const SEG = LONG / (N - 1)
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

// ------------------------------------------------------------------ how much room it takes
const AT = [0, 0.02, 0.05, 0.1, 0.16, 0.24, 0.32, 0.4, 0.5, 0.6, 0.68, 0.76, 0.82, 0.88, 0.94, 1]
const UP = [0.03, 0.11, 0.17, 0.25, 0.32, 0.38, 0.4, 0.38, 0.31, 0.22, 0.16, 0.11, 0.08, 0.07, 0.035, 0.01]
const DOWN = [0.05, 0.13, 0.17, 0.22, 0.29, 0.37, 0.4, 0.37, 0.28, 0.18, 0.13, 0.09, 0.07, 0.06, 0.03, 0.01]
const WIDE = [0.06, 0.18, 0.25, 0.31, 0.35, 0.38, 0.38, 0.35, 0.28, 0.2, 0.14, 0.1, 0.08, 0.07, 0.03, 0.01]
const read = (t: number[], s: number) => {
  let i = 1
  while (i < AT.length - 1 && AT[i] < s) i++
  const k = lim((s - AT[i - 1]) / (AT[i] - AT[i - 1]), 0, 1)
  return t[i - 1] + (t[i] - t[i - 1]) * k
}
export const up = (s: number) => read(UP, s)
export const down = (s: number) => read(DOWN, s)
export const wide = (s: number) => read(WIDE, s)

/** A place inside it: how far down the spine (0 to 1), metres up, metres to its side. */
export type Spot = [s: number, y: number, side: number]
/** What sticks out. The room these take is as empty as the rest. */
export const FINS: Spot[][] = [
  [[0.32, 0.34, 0], [0.365, 0.6, 0], [0.4, 0.86, 0], [0.425, 0.88, 0], [0.42, 0.64, 0], [0.432, 0.46, 0], [0.47, 0.28, 0]],
  [[0.69, 0.12, 0], [0.722, 0.27, 0], [0.742, 0.29, 0], [0.745, 0.18, 0], [0.775, 0.08, 0]],
  [[0.69, -0.1, 0], [0.728, -0.26, 0], [0.748, -0.27, 0], [0.75, -0.16, 0], [0.778, -0.07, 0]],
  [[0.85, 0.05, 0], [0.9, 0.24, 0], [0.955, 0.6, 0], [0.99, 0.86, 0], [1.006, 0.86, 0], [0.99, 0.62, 0], [0.965, 0.4, 0], [0.945, 0.12, 0], [0.94, 0, 0], [0.945, -0.2, 0], [0.945, -0.42, 0], [0.93, -0.44, 0], [0.895, -0.24, 0], [0.85, -0.05, 0]],
  ...([-1, 1] as const).flatMap((d): Spot[][] => [
    [[0.21, -0.2, 0.28 * d], [0.265, -0.34, 0.62 * d], [0.33, -0.5, 1.02 * d], [0.348, -0.51, 1.04 * d], [0.335, -0.4, 0.7 * d], [0.315, -0.26, 0.3 * d]],
    [[0.54, -0.18, 0.12 * d], [0.575, -0.32, 0.26 * d], [0.6, -0.38, 0.34 * d], [0.608, -0.34, 0.3 * d], [0.615, -0.14, 0.1 * d]],
  ]),
]

// ------------------------------------------------------------------ the swimming
export interface Swim {
  /** The spine, nose first, with the bend of the tail in it. Three numbers a joint. */
  p: Float32Array
  yaw: number
  v: number
  /** Set by the page: where it is going, how fast, and how tight it may turn. */
  to: [number, number, number]
  want: number
  tight: number
  /** 0..1: swimming on the spot against the current of the pump. */
  hold: number
  step(dt: number): void
  /** Puts it somewhere at once, straight behind its nose. */
  put(x: number, y: number, z: number, yaw: number): void
}
export function makeSwim(): Swim {
  const q = new Float32Array(N * 3)
  let phase = 0
  let w = 0
  const o: Swim = {
    p: new Float32Array(N * 3), yaw: 0, v: 1, to: [7, 1.6, 4], want: 1, tight: 1.5, hold: 0,
    put(x, y, z, yaw) {
      o.yaw = yaw
      for (let i = 0; i < N; i++) {
        q[i * 3] = x - Math.cos(yaw) * SEG * i
        q[i * 3 + 1] = y
        q[i * 3 + 2] = z - Math.sin(yaw) * SEG * i
      }
      bend()
    },
    step(dt) {
      const [tx, ty, tz] = o.to
      o.v += (o.want - o.v) * Math.min(1, dt * 1.6)
      if (o.hold > 0.5) {
        // it stays where it was asked to, and only the tail works
        const k = Math.min(1, dt * 1.1)
        let d = Math.PI - o.yaw
        d = Math.atan2(Math.sin(d), Math.cos(d))
        o.yaw += d * k
        for (let i = 0; i < N; i++) {
          const c = tx + SEG * i
          q[i * 3] += (c - q[i * 3]) * k
          q[i * 3 + 1] += (ty - q[i * 3 + 1]) * k
          q[i * 3 + 2] += (tz - q[i * 3 + 2]) * k
        }
        phase += dt * 3
        return bend()
      }
      let d = Math.atan2(tz - q[2], tx - q[0]) - o.yaw
      d = Math.atan2(Math.sin(d), Math.cos(d))
      const most = o.v / o.tight
      w += (lim(d * 1.7, -most, most) - w) * Math.min(1, dt * 3.2)
      o.yaw += w * dt
      q[0] = lim(q[0] + Math.cos(o.yaw) * o.v * dt, 0.35, TANK.w - 0.35)
      q[2] = lim(q[2] + Math.sin(o.yaw) * o.v * dt, 0.9, TANK.d - 0.7)
      const vy = lim((ty - q[1]) * 0.7, -0.5, 0.5) * Math.min(1.4, o.v)
      q[1] = lim(q[1] + vy * dt, 0.52, 3.5)
      for (let i = 1; i < N; i++) {
        const a = i * 3
        let x = q[a] - q[a - 3], y = q[a + 1] - q[a - 2], z = q[a + 2] - q[a - 1]
        const l = Math.hypot(x, y, z) || 1
        x = (x / l) * SEG
        y = (y / l) * SEG
        z = (z / l) * SEG
        q[a] = q[a - 3] + x
        q[a + 1] = q[a - 2] + y
        q[a + 2] = lim(q[a - 1] + z, 0.8, TANK.d - 0.5)
      }
      phase += dt * (2 + o.v * 1.9)
      bend()
    },
  }
  /** The wave that runs down to the tail. */
  function bend() {
    for (let i = 0; i < N; i++) {
      const a = i * 3
      const s = i / (N - 1)
      const b = Math.max(3, Math.min(a, (N - 2) * 3))
      const x = q[b - 3] - q[b + 3], z = q[b - 1] - q[b + 5]
      const l = Math.hypot(x, z) || 1
      const amp = (0.025 + s * s * 0.34) * (o.hold > 0.5 ? 0.45 : Math.min(1.15, 0.55 + o.v * 0.35))
      const k = Math.sin(phase - s * 5.6) * amp
      o.p[a] = q[a] - (z / l) * k
      o.p[a + 1] = q[a + 1]
      o.p[a + 2] = q[a + 2] + (x / l) * k
    }
  }
  o.put(3, 1.6, 4, 0)
  return o
}

/** A place inside it, in the tank. */
export function inside(p: Float32Array, s: number, y: number, side: number, out: number[] | Float32Array): void {
  const f = lim(s, 0, 1) * (N - 1)
  const i = Math.min(N - 2, Math.floor(f))
  const k = f - i
  const a = i * 3
  const past = s > 1 ? (s - 1) * LONG : 0
  const x = p[a] - p[a + 3], z = p[a + 2] - p[a + 5]
  const l = Math.hypot(x, z) || 1
  out[0] = p[a] + (p[a + 3] - p[a]) * k - (z / l) * side - (x / l) * past
  out[1] = p[a + 1] + (p[a + 4] - p[a + 1]) * k + y
  out[2] = p[a + 2] + (p[a + 5] - p[a + 2]) * k + (x / l) * side - (z / l) * past
}

// ------------------------------------------------------------------ the ways of the dye
export interface Way { pts: Spot[]; /** when the colour enters and when it is full, 0..1 of the whole */ a: number; b: number; w: number }
/** Throat, stomach, the coil sharks have for a gut, and then blood that nobody has. Always the same: it is always him. */
export const WAYS: Way[] = (() => {
  let seed = 1057
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const out: Way[] = []
  const add = (pts: Spot[], a: number, b: number, w: number) => void out.push({ pts, a, b, w })
  const curve = (p: Spot[], n = 5): Spot[] => {
    const r: Spot[] = []
    for (let i = 0; i < p.length - 1; i++) {
      const [p0, p1, p2, p3] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
      for (let k = 0; k < n; k++) {
        const t = k / n
        r.push([0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)) as Spot)
      }
    }
    return [...r, p[p.length - 1]]
  }
  // down the throat, round the bend, and back up
  add(curve([[0.045, -0.06, 0], [0.1, -0.08, 0], [0.17, -0.02, 0], [0.25, 0, 0], [0.31, -0.02, 0]]), 0, 0.16, 5)
  add(curve([[0.3, -0.02, 0], [0.35, -0.03, 0], [0.4, -0.09, 0], [0.437, -0.18, 0], [0.41, -0.255, 0], [0.37, -0.23, 0], [0.36, -0.17, 0]]), 0.14, 0.32, 15)
  add(curve([[0.36, -0.17, 0], [0.39, -0.16, 0], [0.425, -0.13, 0], [0.46, -0.1, 0], [0.49, -0.1, 0]]), 0.32, 0.38, 4)
  const coil: Spot[] = []
  for (let i = 0; i <= 44; i++) {
    const k = i / 44
    coil.push([0.488 + k * 0.105, -0.085 + Math.sin(i * 1.25) * (0.115 - k * 0.055), Math.cos(i * 1.25) * 0.09])
  }
  add(coil, 0.38, 0.48, 3)
  add(curve([[0.593, -0.08, 0], [0.61, -0.1, 0], [0.628, -0.15, 0]]), 0.48, 0.5, 3)
  // a heart, and the loops of the gills
  add(curve([[0.215, -0.22, 0], [0.205, -0.17, 0.04], [0.19, -0.2, 0], [0.198, -0.25, -0.03], [0.215, -0.22, 0]]), 0.4, 0.46, 6)
  add(curve([[0.36, -0.2, 0], [0.3, -0.26, 0], [0.25, -0.25, 0], [0.215, -0.22, 0]]), 0.34, 0.41, 2.6)
  add([[0.19, -0.2, 0], [0.13, -0.17, 0]], 0.46, 0.49, 3)
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) {
    const s = 0.135 + i * 0.016
    add(curve([[s - 0.004, -0.18, 0.03 * d], [s + 0.012, -0.12, 0.27 * d], [s + 0.016, 0.02, 0.3 * d], [s + 0.012, 0.12, 0.08 * d]], 4), 0.47 + i * 0.008, 0.53 + i * 0.008, 1.7)
  }
  // along the back, to the end of the tail
  add(curve([[0.13, 0.12, 0], [0.25, 0.12, 0], [0.45, 0.1, 0], [0.65, 0.05, 0], [0.85, 0.01, 0], [0.92, 0.12, 0], [0.955, 0.38, 0], [0.99, 0.74, 0]], 7), 0.5, 0.84, 3.6)
  add(curve([[0.22, -0.18, 0], [0.3, -0.05, 0.05], [0.45, 0.02, 0.05], [0.65, 0, 0.03], [0.85, -0.03, 0], [0.92, -0.2, 0], [0.938, -0.36, 0]], 7), 0.54, 0.86, 2.4)
  const when = (s: number) => 0.52 + Math.abs(s - 0.16) * 0.42
  /** A thin one that splits. */
  const twig = (s: number, y: number, side: number, ds: number, dy: number, dl: number, len: number, w: number, a: number, deep: number) => {
    const pts: Spot[] = [[s, y, side]]
    for (let i = 0; i < 4; i++) {
      s += ds * len * 0.25
      y += dy * len * 0.25
      side += dl * len * 0.25
      dl -= Math.sign(side) * 0.22
      ds += (rnd() - 0.42) * 0.09
      const k = s > 0.86 ? 1 : y > 0 ? y / up(s) : -y / down(s)
      if (k > 0.94) break
      const far = wide(s) * Math.sqrt(Math.max(0, 1 - k * k)) * 0.95
      side = lim(side, -far, far)
      pts.push([s, y, side])
    }
    if (pts.length < 2) return
    const b = a + 0.05 + len * 0.06
    add(pts, a, b, w)
    if (deep > 0) for (const t of [-1, 1]) {
      const from = pts[Math.min(pts.length - 1, t < 0 ? 2 : 3)]
      twig(from[0], from[1], from[2], ds + t * 0.13 + (rnd() - 0.5) * 0.06, dy * (0.75 + rnd() * 0.3), dl + t * 0.25, len * 0.62, w * 0.66, b - 0.01, deep - 1)
    }
  }
  for (let i = 0; i < 31; i++) {
    const s = 0.12 + i * 0.0245
    const deep = i % 2 ? 1 : 2
    const h = up(s), g = down(s)
    for (const d of [-1, 1]) {
      twig(s, 0.1 * (1 - s), 0.03 * d, 0.07, 0.95, 0.5 * d, h * 0.8, 1.7, when(s), deep - (d > 0 ? 0 : 1))
      if (s < 0.8) twig(s, -0.01, 0.05 * d, 0.07, -0.95, 0.62 * d, g * 0.95, 1.6, when(s) + 0.02, deep - (d > 0 ? 0 : 1))
    }
  }
  // the head: they go round two places and leave them empty
  for (const d of [-1, 1]) {
    const e: Spot[] = []
    for (let i = 0; i <= 9; i++) e.push([0.068 + Math.cos(i * 0.7) * 0.0095, 0.045 + Math.sin(i * 0.7) * 0.046, 0.27 * d])
    add([[0.13, 0.12, 0.05 * d], [0.1, 0.11, 0.2 * d], e[0]], 0.52, 0.56, 1.8)
    add(e, 0.56, 0.6, 1.8)
    add(curve([[0.1, 0.13, 0.12 * d], [0.06, 0.13, 0.14 * d], [0.028, 0.07, 0.1 * d], [0.012, 0.01, 0.04 * d]], 3), 0.55, 0.62, 1.5)
    add(curve([[0.13, -0.17, 0.05 * d], [0.1, -0.15, 0.24 * d], [0.06, -0.11, 0.2 * d], [0.03, -0.09, 0.08 * d]], 3), 0.5, 0.58, 1.7)
    for (let i = 0; i < 6; i++) add([[0.045 + i * 0.013, 0.135 + i * 0.012, 0.13 * d], [0.036 + i * 0.012, 0.1 + i * 0.006, 0.19 * d], [0.03 + i * 0.013, 0.02, 0.17 * d + i * 0.012 * d]], 0.57 + i * 0.004, 0.64, 0.9)
  }
  // into everything that sticks out
  const rays = (root: Spot, tips: Spot[], a: number) => tips.forEach((t, i) => {
    const m: Spot = [root[0] + (t[0] - root[0]) * 0.45 + (rnd() - 0.5) * 0.008, root[1] + (t[1] - root[1]) * 0.5, root[2] + (t[2] - root[2]) * 0.5]
    add(curve([root, m, t], 3), a + i * 0.012, a + 0.1 + i * 0.012, 1.7)
    for (const k of [-1, 1]) add([m, [m[0] + (t[0] - root[0]) * 0.22 + k * 0.012, m[1] + (t[1] - root[1]) * 0.24, m[2] + (t[2] - root[2]) * 0.26]], a + 0.07, a + 0.13, 0.9)
  })
  rays([0.37, 0.32, 0], [[0.41, 0.84, 0], [0.392, 0.72, 0], [0.375, 0.6, 0], [0.415, 0.68, 0], [0.42, 0.55, 0], [0.44, 0.4, 0]], 0.64)
  rays([0.715, 0.1, 0], [[0.738, 0.27, 0], [0.742, 0.18, 0], [0.76, 0.12, 0]], 0.76)
  rays([0.715, -0.09, 0], [[0.744, -0.25, 0], [0.747, -0.17, 0]], 0.77)
  for (const d of [-1, 1]) {
    rays([0.225, -0.2, 0.22 * d], [[0.34, -0.5, 1.0 * d], [0.31, -0.42, 0.84 * d], [0.33, -0.41, 0.72 * d], [0.29, -0.36, 0.66 * d], [0.32, -0.32, 0.46 * d]], 0.6)
    rays([0.56, -0.16, 0.08 * d], [[0.602, -0.36, 0.32 * d], [0.59, -0.33, 0.25 * d], [0.608, -0.24, 0.18 * d]], 0.72)
  }
  // the tail, up and down
  for (let i = 0; i < 8; i++) {
    const s = 0.9 + i * 0.011
    const y = 0.06 + i * 0.09
    add([[s, y, 0], [s + 0.01, y + 0.05, 0], [Math.min(0.998, s + 0.03), y + 0.09, 0]], 0.8 + i * 0.016, 0.88 + i * 0.016, 1.3)
    if (i < 5) add([[0.9 + i * 0.008, -0.12 - i * 0.055, 0], [0.915 + i * 0.006, -0.11 - i * 0.055, 0], [0.94, -0.1 - i * 0.065, 0]], 0.82 + i * 0.014, 0.9 + i * 0.014, 1.3)
  }
  return out
})()
/** Where the outline is measured, nose to tail. */
export const AT_STATIONS = [0, 0.012, 0.03, 0.06, 0.1, 0.15, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.94]
