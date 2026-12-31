// SCP-682's body as clay. One seed per visit: it is the same animal from test to test, and each test
// leaves its own part on it, so that the parts pile up. Pure numbers: this file runs inside the worker.
import { ball, carve, limb, tube, type Prim, type Skin, type V3 } from '../../ui/sdf'

export const HIDE = 0
export const FLESH = 1
export const BONE = 2
export const TOOTH = 3
export const EYE = 4
export const PLATE = 5
export const GILL = 6
export const MIRROR = 7
export const WING = 8
export const SAC = 9
export const EMBER = 10
export const ENAMEL = 11
export const METAL = 12
export const QUILL = 13
export const DARK = 14
export const HELIUM = 15
export const STRAW = 16
export const CHAR = 17

export interface Spec {
  seed: number
  /** What each test left on it, by the id of the test. */
  parts: string[]
  /** 1 on a computer, coarser on a phone. */
  fine: number
}
const { sin, cos, PI, max, min, abs, floor, hypot } = Math

const unit = (a: V3): V3 => {
  const l = hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Hard, thin things (teeth, claws, glass, skin of a wing) are built point by point and set into the clay. */
function hard() {
  const pos: number[] = []
  const idx: number[] = []
  const m: number[] = []
  const mx: number[] = []
  const w: number[] = []
  const v = (q: V3, mat: number, wt = 0, e = 0) => {
    pos.push(...q)
    m.push(mat)
    w.push(wt)
    mx.push(e)
    return m.length - 1
  }
  return {
    pos, idx, m, mx, w,
    cone(a: V3, b: V3, ra: number, rb: number, mat: number, wt = 0, n = 8) {
      const d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
      const u = unit(cross(d, abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
      const t = cross(d, u)
      const base = m.length
      for (const [c, r, bow] of [[0, ra, 0], [0.5, ra * 0.62 + rb * 0.38, 0.05], [1, rb, 0]])
        for (let i = 0; i < n; i++) {
          const q = (i / n) * PI * 2
          const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
          v([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * c + (u[k] * cos(q) + t[k] * sin(q)) * r + (k === 0 ? bow * l : 0)) as V3, mat, wt)
        }
      const top = v(b, mat, wt)
      for (let i = 0; i < n; i++) {
        const i2 = (i + 1) % n
        for (const o of [0, n]) idx.push(base + o + i, base + o + i2, base + o + n + i, base + o + i2, base + o + n + i2, base + o + n + i)
        idx.push(base + 2 * n + i, base + 2 * n + i2, top)
      }
    },
    /** An eyeball looking along `n`; `mx` tells the shader how far a point is from the slit. */
    eye(c: V3, n: V3, r: number, wt: number) {
      const f = unit(n)
      const side = unit(cross([0, 1, 0], f))
      const upv = cross(f, side)
      const base = m.length
      const A = 10
      const B = 18
      for (let i = 0; i <= A; i++)
        for (let k = 0; k <= B; k++) {
          const th = (i / A) * PI * 0.62
          const ph = (k / B) * PI * 2
          const lx = sin(th) * cos(ph)
          const ly = sin(th) * sin(ph)
          const lz = cos(th)
          v([0, 1, 2].map((q) => c[q] + (side[q] * lx + upv[q] * ly + f[q] * lz) * r) as V3, EYE, wt, abs(lx) + max(0, abs(ly) - 0.35) * 0.6)
        }
      for (let i = 0; i < A; i++)
        for (let k = 0; k < B; k++) {
          const a = base + i * (B + 1) + k
          idx.push(a, a + B + 1, a + 1, a + 1, a + B + 1, a + B + 2)
        }
    },
    /** A low shield lying on the skin. */
    shield(c: V3, n: V3, rx: number, ry: number, dome: number, mat: number, sides: number, turn: number) {
      const f = unit(n)
      const a = unit(cross([0, 0.2, 1], f))
      const b = cross(f, a)
      const mid = v([c[0] + f[0] * dome, c[1] + f[1] * dome, c[2] + f[2] * dome], mat)
      const base = m.length
      for (const [q, h] of [[0.72, 0.62], [1, -0.5]])
        for (let i = 0; i < sides; i++) {
          const t = (i / sides) * PI * 2 + turn
          v([0, 1, 2].map((k) => c[k] + (a[k] * cos(t) * rx + b[k] * sin(t) * ry) * q + f[k] * dome * h) as V3, mat)
        }
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides
        idx.push(mid, base + i, base + j, base + i, base + sides + i, base + j, base + j, base + sides + i, base + sides + j)
      }
    },
    /** Skin stretched from a point to the line between two finger tips. */
    web(o: V3, a: V3, b: V3, sag: number) {
      const base = m.length
      const N = 9
      for (let i = 0; i <= N; i++)
        for (let k = 0; k <= N; k++) {
          const t = i / N
          const f = k / N
          const cut = 1 - sin(f * PI) * 0.2
          v([0, 1, 2].map((q) => o[q] + (a[q] + (b[q] - a[q]) * f - o[q]) * t * cut - (q === 1 ? sin(f * PI) * sin(t * PI) * sag : 0)) as V3, WING)
        }
      for (let i = 0; i < N; i++)
        for (let k = 0; k < N; k++) {
          const q = base + i * (N + 1) + k
          idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2)
        }
    },
  }
}

export function body(o: Spec): Skin {
  let s = (o.seed * 7919 + 13) % 2147483647
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const j = (v: number) => (rnd() - 0.5) * 2 * v
  const has = (k: string) => o.parts.includes(k)
  const p: Prim[] = []
  const X = hard()
  // ---- spine
  const hump = 0.05 + rnd() * 0.16
  const spine: V3[] = [
    [-3.1, -0.42 + j(0.15), 0.5 + j(0.25)], [-2.5, -0.34 + j(0.08), 0.16 + j(0.1)], [-1.75, -0.14, -0.06 + j(0.06)], [-1.05, 0.06 + hump * 0.4, 0], [-0.35, 0.13 + hump, 0], [0.4, 0.17 + hump, 0], [0.98, 0.26, 0], [1.4, 0.42, 0],
  ]
  const girth = 1 + j(0.08)
  p.push(...tube(spine, [0.05, 0.15, 0.27, 0.43 * girth, 0.52 * girth, 0.54 * girth, 0.4, 0.31], 0.2, HIDE))
  p.push(ball([0.62, 0.02, 0], [0.42, 0.46, 0.48], 0.2, HIDE), ball([-0.95, -0.02, 0], [0.42, 0.4, 0.43], 0.2, HIDE), ball([-0.2, -0.16, 0], [0.7, 0.4, 0.4], 0.2, HIDE))
  // ---- skull
  const L = 0.95 + rnd() * 0.22 // length of the snout
  const tip: V3 = [1.5 + L, 0.38 + j(0.04), 0]
  p.push(ball([1.55, 0.54, 0], [0.31, 0.235, 0.27], 0.12, HIDE), limb([1.6, 0.52, 0], tip, 0.215, 0.105, 0.1, HIDE), ball([tip[0] - 0.02, tip[1] + 0.02, 0], [0.13, 0.095, 0.135], 0.06, HIDE))
  for (const d of [-1, 1]) {
    p.push(limb([1.42, 0.7, d * 0.12], [1.86, 0.665, d * 0.145], 0.07, 0.035, 0.05, HIDE)) // brow
    p.push(ball([1.6, 0.45, d * 0.22], [0.2, 0.13, 0.08], 0.06, HIDE)) // cheek
    p.push(limb([2.0, 0.55, d * 0.1], [tip[0] - 0.12, tip[1] + 0.09, d * 0.07], 0.03, 0.025, 0.04, HIDE))
  }
  // lower jaw, hinged at the back of the skull; w = 1 lets the shader open it
  const jaw = { w: 1 }
  const jt: V3 = [tip[0] - 0.14, tip[1] - 0.46, 0]
  p.push(limb([1.48, 0.28, 0], [1.9, 0.09, 0], 0.17, 0.125, 0.09, HIDE, jaw), limb([1.9, 0.09, 0], jt, 0.125, 0.075, 0.06, HIDE, jaw))
  p.push(limb([1.62, 0.32, 0], [2.0, 0.215, 0], 0.09, 0.07, 0.05, FLESH, jaw), limb([2.0, 0.215, 0], [jt[0] - 0.12, jt[1] + 0.16 + j(0.03), j(0.05)], 0.065, 0.035, 0.03, FLESH, jaw))
  // the mouth is hollow
  p.push(limb([1.55, 0.36, 0], [tip[0] + 0.05, tip[1] - 0.16, 0], 0.075, 0.09, 0.05, FLESH, { cut: true }))
  // teeth: too many, and no two alike
  const teeth = (n: number, off = 0) => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.3 + rnd() * 0.4) / n
      for (const d of [-1, 1]) {
        if (rnd() < 0.08) continue
        const x = 1.72 + (tip[0] - 1.72) * t
        const w = 0.175 + (0.09 - 0.175) * t - off
        const h = 0.09 + rnd() * 0.11 + (i % 4 === 0 ? 0.05 : 0)
        const y = 0.52 + (tip[1] - 0.52) * ((x - 1.6) / (tip[0] - 1.6)) - 0.12 + (1 - t) * -0.03
        X.cone([x, y + 0.05, d * w], [x + 0.02 + j(0.02), y - h, d * (w + 0.012)], 0.03, 0.003, TOOTH)
        const y2 = 0.3 + (jt[1] - 0.3) * ((x - 1.55) / (jt[0] - 1.55))
        if (x < jt[0]) X.cone([x + 0.05, y2 + 0.05, d * w * 0.8], [x + 0.06, y2 + 0.12 + h * 0.85, d * w * 0.86], 0.027, 0.003, TOOTH, 1)
      }
    }
    for (const z of [-0.05, 0.05]) X.cone([tip[0] + 0.07, tip[1] - 0.03, z], [tip[0] + 0.1, tip[1] - 0.25 - rnd() * 0.06, z], 0.032, 0.003, TOOTH)
  }
  teeth(9)
  // eyes
  const eye = (c: V3, r: number, w = 0) => {
    const d = Math.sign(c[2] || 1)
    p.push(ball(c, [r * 1.75, r * 1.45, r * 1.35], 0.06, HIDE, { w }), ball([c[0] + r * 0.2, c[1], c[2] + d * r * 0.9], [r * 1.12, r * 0.78, r * 0.9], 0.02, DARK, { cut: true, w }))
    X.eye([c[0] + r * 0.12, c[1], c[2] + d * r * 0.12], [0.45, 0.05, d], r * 1.12, w)
  }
  for (const d of [-1, 1]) eye([1.79, 0.6, d * 0.158], 0.062)
  for (const d of [-1, 1]) p.push(ball([tip[0] + 0.06, tip[1] + 0.085, d * 0.055], [0.035, 0.022, 0.025], 0.02, DARK, { cut: true }))
  // ---- legs. Two or three pairs; the front near one is what you see first
  const leg = (x: number, d: number, sz: number, fwd: number, m = HIDE) => {
    const z = d * 0.4
    const hip: V3 = [x, -0.02, z * 0.8]
    const kn: V3 = [x - 0.2 * fwd + j(0.08), -0.32 + j(0.07), d * (0.82 + rnd() * 0.12) * sz]
    const an: V3 = [x + 0.24 * fwd + j(0.1), -0.92, d * (0.8 + rnd() * 0.12) * sz]
    p.push(limb(hip, kn, 0.23 * sz, 0.15 * sz, 0.14, m), limb(kn, an, 0.145 * sz, 0.085 * sz, 0.08, m))
    p.push(ball([an[0] + 0.08, an[1] - 0.05, an[2]], [0.16 * sz, 0.075 * sz, 0.12 * sz], 0.06, m))
    for (let i = -1; i < 3; i++) {
      const a = i * 0.36 - 0.16
      const b: V3 = [an[0] + 0.12 + cos(a) * 0.22 * sz, an[1] - 0.07, an[2] + sin(a) * 0.24 * sz]
      p.push(limb([an[0] + 0.05, an[1] - 0.05, an[2]], b, 0.056 * sz, 0.042 * sz, 0.03, m), limb(b, b, 0.03, 0.03, 0.02, m))
      X.cone(b, [b[0] + cos(a) * 0.17, b[1] - 0.05, b[2] + sin(a) * 0.13], 0.036 * sz, 0.003, BONE)
    }
  }
  for (const d of [-1, 1]) {
    leg(0.78 + j(0.06), d, 1.08, 1)
    leg(-1.05 + j(0.06), d, 1.02, 1)
  }
  // ---- what the acid is always eating: open flanks with the ribs showing
  const wound = (cx: number, cy: number, rx: number, d: number) => {
    p.push(ball([cx, cy, d * 0.52], [rx, 0.25, 0.23], 0.05, FLESH, { cut: true }))
    const n = floor(rx / 0.085)
    for (let i = 0; i <= n; i++) {
      const x = cx - rx * 0.86 + (i / n) * rx * 1.72
      const q = 1 - ((x - cx) / rx) ** 2
      p.push(...tube([[x - 0.05, cy + 0.27 * q + 0.03, d * 0.4], [x, cy + 0.06, d * 0.515], [x + 0.05, cy - 0.25 * q, d * 0.4]], [0.028, 0.034, 0.024], 0.02, BONE))
    }
  }
  wound(-0.22 + j(0.25), 0.2 + hump * 0.5, 0.4 + rnd() * 0.16, 1)
  if (rnd() < 0.6) wound(-0.1 + j(0.4), 0.16, 0.3, -1)
  for (let i = 0; i < 5; i++) p.push(ball([-1.4 + rnd() * 2.4, 0.2 + rnd() * 0.42, 0.24 + rnd() * 0.22], [0.09 + rnd() * 0.12, 0.05 + rnd() * 0.08, 0.1], 0.04, FLESH, { cut: true }))
  // bone through the cheek
  p.push(limb([1.44, 0.36, 0.29], [1.72, 0.29, 0.255], 0.024, 0.018, 0.012, BONE))
  // ---- along the back
  const back = (x: number): number => {
    const i = max(0, spine.findIndex((q) => q[0] > x) - 1)
    const a = spine[i]
    const b = spine[i + 1]
    const t = (x - a[0]) / (b[0] - a[0])
    const r = [0.05, 0.15, 0.27, 0.43, 0.52, 0.54, 0.4, 0.31]
    return a[1] + (b[1] - a[1]) * t + (r[i] + (r[i + 1] - r[i]) * t) * (i > 2 ? girth : 1)
  }
  const on = (x: number, a: number, fn: (c: V3, n: V3) => void) => {
    const r = 0.5 - max(0, -0.9 - x) * 0.24 - max(0, x - 0.8) * 0.3
    const y0 = back(x) - r
    for (const d of rnd() < 0.72 ? [1] : [1, -1]) fn([x, y0 + cos(a) * r * 1.03, d * sin(a) * r * 1.08], [0, cos(a), d * sin(a)])
  }
  const spikes = 9 + floor(rnd() * 5)
  for (let i = 0; i < spikes; i++) {
    const x = -2.3 + (i / spikes) * 3.6 + j(0.05)
    const h = (0.14 + rnd() * 0.2) * (1 - abs(x + 0.1) * 0.22)
    p.push(limb([x, back(x) - 0.05, j(0.05)], [x - 0.12 - rnd() * 0.08, back(x) + h, j(0.05)], 0.058, 0.006, 0.05, i % 3 ? HIDE : BONE))
  }

  const k1 = 3 + rnd() * 2
  const ph = rnd() * 6

  // ---- what the tests left behind. Each part draws its own numbers, so the rest of the animal stays put
  const part = (id: string, fn: () => void) => {
    if (!has(id)) return
    s = ((o.seed + 31) * (id.length * 97 + id.charCodeAt(0) * 13 + id.charCodeAt(id.length - 1))) % 2147483646 + 1
    fn()
  }
  // liquid nitrogen: a furnace behind the ribs, and chimneys for it
  part('nitro', () => {
    p.push(ball([0.72, 0.02, 0.36], [0.29, 0.29, 0.21], 0.05, EMBER))
    for (let i = 0; i < 5; i++) p.push(...tube([[0.5 + i * 0.105, 0.3, 0.42], [0.51 + i * 0.105, 0.04, 0.6], [0.53 + i * 0.1, -0.24, 0.43]], [0.026, 0.034, 0.024], 0.015, BONE))
    for (const x of [0.16, 0.42]) p.push(...tube([[x, back(x) - 0.1, 0.12], [x - 0.05, back(x) + 0.2, 0.16], [x - 0.12, back(x) + 0.36, 0.16]], [0.1, 0.07, 0.085], 0.05, HIDE), ball([x - 0.135, back(x) + 0.41, 0.16], [0.055, 0.06, 0.055], 0.01, EMBER, { cut: true }))
  })
  // heat: what is left of the helium shell, pale plates standing on the shoulders and the hip
  part('heat', () => {
    for (let i = 0; i < 15; i++) {
      const x = -1.75 + (i / 15) * 2.75 + j(0.08)
      const a = i % 3 === 0 ? 0.15 : 0.45 + rnd() * 0.5
      on(x, a, (c, n) => {
        const l = 0.2 + rnd() * 0.2
        X.cone([c[0], c[1] - 0.05, c[2] - n[2] * 0.05], [c[0] - l * 0.45, c[1] + n[1] * l, c[2] + n[2] * l], 0.1 + rnd() * 0.05, 0.012, HELIUM, 0, 5)
      })
    }
  })
  // water: gills down the neck, a throat that stretches, pores along the flank
  part('water', () => {
    p.push(ball([1.2, 0.06, 0], [0.33, 0.27, 0.27], 0.07, SAC))
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) p.push(...tube([[0.96 + i * 0.085, 0.5, d * 0.31], [0.93 + i * 0.085, 0.27, d * (0.46 + (i % 2) * 0.03)], [0.98 + i * 0.085, 0.06, d * 0.36]], [0.022, 0.034, 0.018], 0.012, GILL))
    for (let i = 0; i < 9; i++) on(-1.5 + i * 0.27, 0.95 + (i % 2) * 0.2, (c, n) => p.push(ball(c, [0.06, 0.055, 0.06], 0.03, HIDE), ball([c[0], c[1] + n[1] * 0.045, c[2] + n[2] * 0.045], [0.03, 0.03, 0.03], 0.01, DARK, { cut: true })))
  })
  // no air: bags of its own gas on the back
  part('vacuum', () => {
    for (let i = 0; i < 15; i++) {
      const x = -1.75 + rnd() * 2.5
      const a = j(0.9)
      const r = 0.09 + rnd() * 0.12
      p.push(ball([x, back(x) - 0.5 + cos(a) * 0.53, sin(a) * 0.5], [r, r * 1.1, r], 0.03, SAC))
    }
  })
  // one peanut: the cheeks never went down
  part('peanut', () => {
    for (const d of [-1, 1]) p.push(ball([1.62, 0.33, d * 0.27], [0.2, 0.17, 0.14], 0.05, HIDE), ball([1.42, 0.24, d * 0.25], [0.13, 0.12, 0.11], 0.05, HIDE))
    for (let i = 0; i < 9; i++) on(-1.3 + rnd() * 2.3, 0.4 + rnd() * 0.9, (c) => p.push(ball(c, [0.1 + rnd() * 0.06, 0.08 + rnd() * 0.04, 0.09], 0.05, FLESH)))
  })
  // a broom: the tail sweeps, and one eye has a thick lid
  part('broom', () => {
    const e = spine[2]
    p.push(...tube([[e[0] - 0.1, e[1] + 0.1, e[2]], [e[0] - 0.34, e[1] + 0.52, e[2] + 0.1], [e[0] - 0.22, e[1] + 0.92, e[2] + 0.18], [e[0] + 0.02, e[1] + 1.12, e[2] + 0.22]], [0.2, 0.13, 0.1, 0.09], 0.06, HIDE), ball([e[0] + 0.06, e[1] + 1.15, e[2] + 0.23], [0.12, 0.1, 0.12], 0.02, BONE))
    for (let i = 0; i < 70; i++) {
      const a = rnd() * PI * 2
      const r = rnd() * 0.09
      const c: V3 = [e[0] + 0.08 + sin(a) * r * 0.5, e[1] + 1.18 + cos(a) * r * 0.6, e[2] + 0.23 + sin(a) * r]
      X.cone(c, [c[0] + 0.3 + rnd() * 0.12, c[1] + 0.2 + cos(a) * r * 2.4, c[2] + sin(a) * r * 2.4], 0.024, 0.01, STRAW, 0, 5)
    }
    for (const d of [-1, 1]) p.push(limb([1.68, 0.71, d * 0.17], [1.92, 0.685, d * 0.18], 0.045, 0.03, 0.02, PLATE))
  })
  // SCP-173: eyes everywhere, each under a clear cap set in a ring of enamel
  part('statue', () => {
    for (const [x, a, r] of [[-1.45, 0.75, 0.07], [-1.02, 0.35, 0.09], [-0.62, 1.05, 0.075], [-0.5, 0.5, 0.06], [0.1, 0.75, 0.1], [0.36, 1.2, 0.07], [0.62, 0.6, 0.075], [0.92, 1.0, 0.065]] as const) {
      const y0 = back(x) - 0.5
      const c: V3 = [x, y0 + cos(a) * 0.51, sin(a) * 0.54]
      const t: V3 = [0.25, cos(a) * 0.55, sin(a) + 0.4]
      p.push(ball([c[0], c[1], c[2] - r * 0.3], [r * 1.9, r * 1.7, r * 1.2], 0.05, HIDE))
      X.eye([c[0], c[1], c[2] + r * 0.25], t, r * 1.25, 0)
      const f = unit(t)
      const u = unit(cross([0, 1, 0], f))
      const v = cross(f, u)
      for (let i = 0; i < 12; i++) {
        const q = (i / 12) * PI * 2
        const q2 = ((i + 1.2) / 12) * PI * 2
        const at = (g: number): V3 => [0, 1, 2].map((k) => [c[0], c[1], c[2] + r * 0.25][k] + (u[k] * cos(g) + v[k] * sin(g)) * r * 1.35 + f[k] * r * 0.15) as V3
        X.cone(at(q), at(q2), r * 0.24, r * 0.22, ENAMEL, 0, 5)
      }
    }
  })
  // SCP-3008: assembled without the manual. A leg on the back, and pegs that belong nowhere
  part('shop', () => {
    const x = -0.72
    const y = back(x)
    p.push(ball([x, y - 0.02, 0.1], [0.24, 0.15, 0.22], 0.08, HIDE), limb([x, y - 0.05, 0.1], [x - 0.24, y + 0.44, 0.22], 0.17, 0.115, 0.05, HIDE), limb([x - 0.24, y + 0.44, 0.22], [x + 0.16, y + 0.82, 0.3], 0.11, 0.075, 0.05, HIDE), ball([x + 0.2, y + 0.87, 0.3], [0.14, 0.075, 0.12], 0.05, HIDE))
    for (let i = -1; i < 3; i++) {
      const a = i * 0.4 - 0.1
      const b: V3 = [x + 0.24 + cos(a) * 0.2, y + 0.95 + i * 0.02, 0.3 + sin(a) * 0.2]
      p.push(limb([x + 0.18, y + 0.87, 0.3], b, 0.05, 0.036, 0.03, HIDE))
      X.cone(b, [b[0] + cos(a) * 0.12, b[1] + 0.08, b[2] + sin(a) * 0.1], 0.032, 0.003, BONE)
    }
    for (const [px, a] of [[-1.2, 0.8], [-0.1, 0.35], [0.45, 0.9], [0.85, 0.45]] as const) {
      const c: V3 = [px, back(px) - 0.5 + cos(a) * 0.5, sin(a) * 0.52]
      X.cone([c[0], c[1] - cos(a) * 0.05, c[2] - sin(a) * 0.05], [c[0], c[1] + cos(a) * 0.17, c[2] + sin(a) * 0.17], 0.05, 0.046, STRAW, 0, 8)
    }
  })
  // the Sun: the wings burned on the way down, the fingers stayed
  part('sun', () => {
    for (const d of [-1, 1]) {
      const root: V3 = [0.25, 0.55, d * 0.3]
      const el: V3 = [-0.02, 1.12, d * 0.6]
      p.push(limb(root, el, 0.09, 0.06, 0.06, HIDE))
      for (const t of [[0.42, 1.52, d * 0.86], [-0.42, 1.62, d * 0.92], [-1.05, 1.36, d * 0.86], [-1.3, 0.92, d * 0.72]] as V3[]) {
        X.cone(el, t, 0.055, 0.014, CHAR)
        X.web(el, [el[0] + (t[0] - el[0]) * 0.55, el[1] + (t[1] - el[1]) * 0.55, el[2] + (t[2] - el[2]) * 0.55], [el[0] + (t[0] - el[0]) * 0.3 - 0.1, el[1] + (t[1] - el[1]) * 0.3 - 0.12, el[2]], 0.04)
      }
    }
  })

  const wide = 1.1
  const skin = carve({
    prims: p,
    min: [-3.25, -1.12, -wide],
    max: [2.85, has('sun') || has('shop') ? 1.72 : 1.36, wide],
    cell: 0.036 / o.fine,
    bump: (x, y, z) => {
      const head = min(1, max(0, (1.55 - x) * 2))
      return (sin(x * k1 + y * 3.1 + ph) * sin(y * 5.3 + z * 4.1) * 0.03 + sin(x * 11 + z * 7) * sin(y * 13 - x * 4) * 0.011) * (0.25 + head * 0.75)
    },
  })
  // set the hard parts in
  const n0 = skin.ma.length
  const cat = (a: Float32Array, b: number[]) => {
    const o2 = new Float32Array(a.length + b.length)
    o2.set(a)
    o2.set(b, a.length)
    return o2
  }
  const idx = new Uint32Array(skin.idx.length + X.idx.length)
  idx.set(skin.idx)
  for (let i = 0; i < X.idx.length; i++) idx[skin.idx.length + i] = X.idx[i] + n0
  return { pos: cat(skin.pos, X.pos), idx, ma: cat(skin.ma, X.m), mb: cat(skin.mb, X.m), mx: cat(skin.mx, X.mx), w: cat(skin.w, X.w) }
}
