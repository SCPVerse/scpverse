// SCP-1342, drawn: the pictures on the record (cut as vertical lines, like an engraving), the gold disc, the probe
// that is a copy of ours, and the marks its makers write with. Everything here is made in code.
type G = CanvasRenderingContext2D
type P2 = [number, number]
export const NAVY = '#12304a'
const TAU = Math.PI * 2
const rnd = (i: number) => {
  const x = Math.sin(i * 78.233 + 12.9) * 43758.5453
  return x - Math.floor(x)
}

// ------------------------------------------------------------------ their writing
/** A pictorial character. Three of everything, like the hands that made it. Centre 0,0; about 20 across. */
export const glyph = (seed: number): string => {
  const p = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`
  const kind = Math.floor(rnd(seed) * 6)
  const turn = rnd(seed + 0.3) < 0.5 ? 0 : Math.PI
  let d = ''
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * TAU) / 3
    d += [
      `M${p(a, 2)}L${p(a, 10)}`,
      `M${p(a, 9)}L${p(a + 1.05, 5)}`,
      `M${p(a - 0.5, 9)}Q${p(a, 3)} ${p(a + 0.5, 9)}`,
      `M${p(a, 3)}L${p(a, 8)}L${p(a + 0.5, 9.5)}`,
      `M${p(a, 9)}L${p(a + TAU / 3, 9)}`,
      `M${p(a - 0.35, 9.5)}L${p(a, 5)}L${p(a + 0.35, 9.5)}`,
    ][kind]
  }
  const k = Math.floor(rnd(seed + 7) * 4)
  if (k === 0) d += 'M-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'
  if (k === 1) d += `M${p(turn, 12)}L${p(turn, 14)}`
  if (k === 2) d += 'M-11 13H11'
  return d
}
export const glyphRow = (seed: number, n: number, size = 22) => `<svg class="vy-gl" preserveAspectRatio="xMinYMid" viewBox="0 0 ${n * 30} 34" width="${n * size * 1.1}" height="${size * 1.25}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path d="${glyph(seed * 31 + i)}" transform="translate(${15 + i * 30} 17)"/>`).join('')}</svg>`

// ------------------------------------------------------------------ the pictures, in tones of ink. 400 by 300.
/** 0 is paper, 1 is solid ink. */
const ink = (v: number) => {
  const c = Math.round(255 * (1 - v))
  return `rgb(${c} ${c} ${c})`
}
const poly = (g: G, v: number, p: number[]) => {
  g.fillStyle = ink(v)
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.fill()
}
const oval = (g: G, v: number, x: number, y: number, rx: number, ry = rx, r = 0) => {
  g.fillStyle = ink(v)
  g.beginPath()
  g.ellipse(x, y, rx, ry, r, 0, 7)
  g.fill()
}
const line = (g: G, v: number, w: number, p: number[]) => {
  g.strokeStyle = ink(v)
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const wash = (g: G, a: number, b: number, y0 = 0, y1 = 262) => {
  const q = g.createLinearGradient(0, y0, 0, y1)
  q.addColorStop(0, ink(a))
  q.addColorStop(1, ink(b))
  g.fillStyle = q
  g.fillRect(0, y0, 400, y1 - y0)
}

export interface Pose {
  /** three arms: elbow and hand, in hundredths of its height, from the foot */
  arms?: [P2, P2][]
  /** how far the three snouts lean */
  nod?: number
  bend?: number
  line?: boolean
  tone?: number
}
/** One of them: a trunk with three legs, three long arms, and three beaked snouts where we would look for a head. Feet at x, y; h is its height. */
export const being = (g: G, x: number, y: number, h: number, o: Pose = {}) => {
  const u = h / 100
  const t = o.tone ?? 0.78
  const arms = o.arms ?? [[[-19, -50], [-17, -26]], [[19, -50], [17, -26]], [[5, -46], [9, -24]]]
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineCap = g.lineJoin = 'round'
  const [dark, mid, lit] = o.line ? [1, 0, 0] : [Math.min(1, t + 0.14), t, t - 0.32]
  const limb = (p: number[], w: number, v: number) => {
    if (o.line) line(g, 1, w + 2.6, p)
    line(g, o.line ? 0 : v, w, p)
  }
  const hand = ([ex, ey]: P2, [hx, hy]: P2, v: number) => {
    const a = Math.atan2(hy - ey, hx - ex)
    for (const k of [-0.55, 0, 0.55]) line(g, o.line ? 1 : v, 1.5, [hx, hy, hx + Math.cos(a + k) * 6.5, hy + Math.sin(a + k) * 6.5])
  }
  const arm = (i: number, v: number) => {
    const [e, q] = arms[i]
    const s: P2 = [[-7, -64], [7, -64], [1, -61]][i] as P2
    limb([...s, ...e, ...q], 3.6, v)
    hand(e, q, v)
    oval(g, o.line ? 1 : dark, e[0], e[1], 2.3)
  }
  // legs: two at the sides, one towards us
  limb([-5, -40, -13, -20, -15, -2], 5, dark)
  limb([5, -40, 13, -20, 15, -2], 5, dark)
  for (const s of [-1, 1]) poly(g, dark, [s * 11, 0, s * 15, -4, s * 22, 0])
  g.save()
  g.translate(0, -38)
  g.rotate(o.bend ?? 0)
  g.translate(0, 38)
  // two snouts to the sides, then the trunk, then the one that points at us
  const n = o.nod ?? 0
  for (const s of [-1, 1]) {
    limb([s * 4, -70, s * 7, -83 + n * s, s * 15, -91 + n * s * 2], 6, mid)
    poly(g, dark, [s * 13, -95 + n * s * 2, s * 26, -89 + n * s * 2, s * 14, -88.500 + n * s * 2])
    poly(g, dark, [s * 13, -88 + n * s * 2, s * 22, -86 + n * s * 2, s * 12, -85 + n * s * 2])
    if (!o.line) oval(g, 0.05, s * 14.500, -92.500 + n * s * 2, 1.2)
  }
  if (o.line) {
    poly(g, 1, [-10.500, -72.500, 10.500, -72.500, 8.500, -35.500, -8.500, -35.500])
    poly(g, 0, [-9, -71, 9, -71, 7, -37, -7, -37])
  } else {
    const q = g.createLinearGradient(-9, 0, 9, 0)
    q.addColorStop(0, ink(dark))
    q.addColorStop(0.4, ink(lit))
    q.addColorStop(1, ink(dark))
    g.fillStyle = q
    g.beginPath()
    g.moveTo(-9, -70)
    g.quadraticCurveTo(0, -76, 9, -70)
    g.lineTo(7.500, -38)
    g.quadraticCurveTo(0, -34, -7.500, -38)
    g.fill()
    for (let i = 0; i < 4; i++) line(g, dark, 1.1, [-7, -64 + i * 7, 0, -62 + i * 7, 7, -64 + i * 7])
  }
  limb([0, -70, 0, -84], 6.400, o.line ? 0 : mid)
  poly(g, dark, [-3.500, -86, 3.500, -86, 0, -77])
  if (!o.line) oval(g, 0.05, -2.200, -87.500, 1.1), oval(g, 0.05, 2.200, -87.500, 1.1)
  g.restore()
  limb([0, -38, 2, -20, 0, -1], 5.400, o.line ? 0 : mid)
  poly(g, dark, [-4, 1.500, 0, -3, 5, 1.500])
  g.save()
  g.translate(0, -38)
  g.rotate(o.bend ?? 0)
  g.translate(0, 38)
  for (let i = 0; i < 3; i++) arm(i, i === 2 ? (o.line ? 0 : lit + 0.12) : mid)
  g.restore()
  g.restore()
}
/** Every picture says how big things are: a rule with ticks. */
const rule = (g: G, x: number, y: number, len: number, up = false) => {
  for (let i = 0; i <= 6; i++) {
    const k = (len * i) / 6
    const t = i % 3 ? 5 : 10
    if (up) line(g, 0.95, 2.2, [x, y - k, x + t, y - k])
    else line(g, 0.95, 3.4, [x + k, y, x + k, y - t])
  }
  line(g, 0.95, 2.6, up ? [x, y, x, y - len] : [x, y, x + len, y])
}
const signs = (g: G, seed: number) => {
  poly(g, 0.04, [0, 262, 400, 262, 400, 300, 0, 300])
  poly(g, 0.9, [0, 262, 400, 262, 400, 264.500, 0, 264.500])
  g.lineCap = g.lineJoin = 'round'
  for (let i = 0; i < 11; i++) {
    g.save()
    g.translate(30 + i * 34, 283)
    g.scale(1.12, 0.98)
    g.strokeStyle = ink(1)
    g.lineWidth = 2.7
    g.stroke(new Path2D(glyph(seed * 31 + i)))
    g.restore()
  }
}
const tower = (g: G, x: number, y: number, w: number, h: number, v: number) => {
  poly(g, v, [x - w / 2, y, x - w * 0.3, y - h * 0.8, x, y - h, x + w * 0.3, y - h * 0.8, x + w / 2, y])
  poly(g, v + 0.14, [x + w * 0.08, y, x + w * 0.06, y - h * 0.96, x + w * 0.3, y - h * 0.8, x + w / 2, y])
  for (let i = 0; i < h / 17; i++) for (const s of [-0.16, 0.2]) poly(g, 0.02, [x + w * s - 3.4, y - 12 - i * 15, x + w * s, y - 19 - i * 15, x + w * s + 3.4, y - 12 - i * 15])
}
/** The world, with its caps and storms. */
const world = (g: G, x: number, y: number, r: number) => {
  g.save()
  oval(g, 0.5, x, y, r)
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  for (const [a, b, c, d, e] of [[-0.3, -0.18, 0.44, 0.22, 0.2], [0.36, 0.2, 0.4, 0.26, -0.4], [-0.42, 0.44, 0.3, 0.16, 0.3], [0.2, -0.5, 0.26, 0.1, 0.1]]) oval(g, 0.2, x + a * r, y + b * r, c * r, d * r, e)
  // ice, far too much of it
  oval(g, 0.01, x, y - r * 0.98, r * 0.74, r * 0.27)
  oval(g, 0.01, x, y + r * 1.0, r * 0.7, r * 0.25)
  // storms, larger than they should be
  for (const [a, b, q, s] of [[-0.36, 0.1, 0.27, 1], [0.4, -0.18, 0.22, -1], [0.1, 0.55, 0.19, 1]]) for (let k = 0; k < 3; k++) {
    g.strokeStyle = ink(0.02)
    g.lineWidth = r * 0.042
    g.beginPath()
    for (let i = 0; i < 26; i++) {
      const m = (i / 25) * 4 * s + (k * TAU) / 3
      const w = r * q * (0.12 + (i / 25) * 0.9)
      g.lineTo(x + a * r + Math.cos(m) * w, y + b * r + Math.sin(m) * w * 0.7)
    }
    g.stroke()
  }
  const q = g.createLinearGradient(x - r * 0.5, y - r * 0.6, x + r * 0.9, y + r * 0.8)
  q.addColorStop(0.4, 'rgb(0 0 0 / 0)')
  q.addColorStop(1, 'rgb(0 0 0 / 0.85)')
  g.fillStyle = q
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
}
/** Pieces of the station: an ellipse seen from the side, with whole stretches gone. */
const RINGS: [number, number][] = [[0.15, 1.02], [1.2, 1.5], [1.86, 2.72], [2.95, 3.9], [4.2, 4.42], [4.78, 6.02]]
const ring = (g: G, x: number, y: number, rx: number, ry: number, w: number, front: boolean) => {
  for (const [a, b] of RINGS) {
    const n = 14
    const cut: [number, number][] = []
    for (let i = 0; i <= n; i++) {
      const t = a + ((b - a) * i) / n
      if (front === Math.sin(t) > 0) cut.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry])
    }
    if (cut.length < 2) continue
    g.lineCap = 'butt'
    for (const [v, k, dy] of [[0.95, 1, 0], [0.34, 0.62, -0.1], [0.62, 0.2, 0.22]]) line(g, v, w * k, cut.flatMap(([p, q]) => [p, q + w * dy]))
    // the torn ends
    for (const [p, q] of [cut[0], cut[cut.length - 1]]) for (let i = 0; i < 4; i++) line(g, 0.95, 1.7, [p, q + (i - 1.5) * w * 0.24, p + (rnd(p + i) - 0.5) * 22, q + (i - 1.5) * w * 0.3 + (rnd(q + i) - 0.5) * 12])
  }
}
type Pic = (g: G) => void
export type PicId = 'star' | 'player' | 'street' | 'after' | 'ring' | 'grow' | 'field' | 'shop'
export const PICS: Record<PicId, Pic> = {
  // round, so that whoever plays it knows when the speed is right
  star: (g) => {
    wash(g, 0.62, 0.52)
    const [x, y, r] = [200, 104, 84]
    for (let i = 2; i > 0; i--) oval(g, 0.3 + i * 0.09, x, y, r + i * 9)
    oval(g, 0.02, x, y, r)
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.clip()
    const q = g.createRadialGradient(x, y, r * 0.5, x, y, r)
    q.addColorStop(0, 'rgb(0 0 0 / 0)')
    q.addColorStop(1, 'rgb(0 0 0 / 0.17)')
    g.fillStyle = q
    g.fillRect(0, 0, 400, 300)
    for (const [a, b, c] of [[-30, -22, 13], [-14, -28, 6], [26, 30, 16], [44, 22, 7], [12, -46, 6]]) oval(g, 0.34, x + a, y + b, c, c * 0.6), oval(g, 0.72, x + a, y + b, c * 0.5, c * 0.3)
    g.restore()
    // the light of that one star, taken apart
    poly(g, 0.04, [40, 212, 360, 212, 360, 246, 40, 246])
    for (const [p, w, v] of [[52, 5, 0.9], [72, 12, 0.7], [96, 4, 0.95], [118, 20, 0.6], [150, 5, 0.9], [168, 26, 0.72], [204, 5, 0.95], [222, 9, 0.5], [246, 34, 0.8], [290, 5, 0.9], [306, 14, 0.62], [334, 6, 0.95], [346, 6, 0.7]]) poly(g, v, [p, 212, p + w, 212, p + w, 246, p, 246])
    signs(g, 1)
  },
  player: (g) => {
    wash(g, 0.2, 0.08)
    // a vaulted room with three windows
    for (const p of [62, 200, 338]) {
      poly(g, 0.36, [p - 34, 206, p - 34, 74, p, 26, p + 34, 74, p + 34, 206])
      poly(g, 0.02, [p - 27, 206, p - 27, 78, p, 38, p + 27, 78, p + 27, 206])
      line(g, 0.36, 3.6, [p, 38, p, 206])
    }
    poly(g, 0.3, [0, 206, 400, 206, 400, 262, 0, 262])
    poly(g, 0.46, [0, 204, 400, 204, 400, 209, 0, 209])
    oval(g, 0.52, 196, 246, 118, 11)
    // the instrument stands on the floor, three strings and three round chambers
    const [ix, iy] = [262, 244]
    line(g, 0.92, 8, [ix, iy - 20, ix - 18, 42])
    for (const [a, b, r] of [[-15, -30, 20], [14, -30, 20], [-2, -54, 19]]) oval(g, 0.9, ix + a, iy + b, r + 3), oval(g, 0.3, ix + a, iy + b, r), oval(g, 0.62, ix + a + 3, iy + b + 4, r * 0.7), oval(g, 0.95, ix + a, iy + b, r * 0.24)
    line(g, 0.95, 5, [ix, iy - 14, ix, iy + 2])
    for (const k of [-5, 0, 5]) line(g, 0.02, 1.5, [ix + k * 1.300 - 2, iy - 32, ix - 18 + k * 0.7, 46]), line(g, 0.95, 4, [ix - 24 + k * 1.500, 46 + k, ix - 12 + k * 1.500, 41 + k])
    being(g, 168, 246, 196, { arms: [[[-24, -46], [-3, -50]], [[24, -78], [37, -88]], [[12, -42], [38, -34]]], nod: 2, bend: 0.05, tone: 0.8 })
    // the bow, bent like a bow, across the strings
    line(g, 0.95, 5, [150, 156, 186, 137, 240, 132, 292, 141, 322, 158])
    line(g, 0.95, 1.800, [150, 156, 322, 158])
    // somebody is listening
    for (const [p, k] of [[34, 78], [92, 60], [356, 74]]) being(g, p, 262 + k, k * 2.1, { tone: 0.94, nod: p > 200 ? -3 : 3 })
    rule(g, 14, 246, 196, true)
    signs(g, 2)
  },
  // where they live, while it is still a street. In every picture of what they built above it, it is already in ruins
  street: (g) => {
    wash(g, 0.16, 0.02)
    oval(g, 0.02, 292, 44, 24)
    g.strokeStyle = ink(0.4)
    g.lineWidth = 3
    g.beginPath()
    g.arc(292, 44, 25, 0, 7)
    g.stroke()
    for (const [p, w, h, v] of [[24, 62, 150, 0.34], [92, 48, 118, 0.26], [148, 40, 92, 0.2], [234, 38, 86, 0.2], [282, 46, 116, 0.28], [348, 66, 170, 0.36], [392, 50, 120, 0.42]]) tower(g, p, 196, w, h, v)
    poly(g, 0.13, [0, 196, 400, 196, 400, 262, 0, 262])
    // strings of lamps from one side to the other
    for (const [a, b, c, d] of [[34, 88, 340, 74], [80, 118, 292, 110]]) {
      g.strokeStyle = ink(0.8)
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(a, b)
      g.quadraticCurveTo((a + c) / 2, b + 44, c, d)
      g.stroke()
      for (let i = 1; i < 9; i++) {
        const t = i / 9
        const [p, q] = [a + (c - a) * t, (1 - t) * (1 - t) * b + 2 * t * (1 - t) * (b + 44) + t * t * d]
        poly(g, 0.9, [p - 6, q + 2, p + 6, q + 2, p, q + 14])
      }
    }
    // awnings
    for (const [p, w] of [[60, 66], [344, 74]]) poly(g, 0.9, [p - w / 2, 172, p + w / 2, 172, p + w / 2 + 8, 186, p - w / 2 - 8, 186]), poly(g, 0.6, [p - w / 2 + 6, 186, p + w / 2 - 6, 186, p + w / 2 - 6, 222, p - w / 2 + 6, 222])
    const up: Pose['arms'] = [[[-18, -74], [-22, -98]], [[19, -50], [17, -28]], [[7, -46], [12, -26]]]
    for (const [p, y, h, k] of [[120, 210, 54, 0], [158, 208, 48, 1], [206, 206, 46, 0], [246, 209, 52, 0], [286, 212, 56, 1], [92, 224, 72, 0], [182, 226, 76, 0], [230, 230, 78, 1], [310, 230, 80, 0]]) being(g, p, y, h, { tone: 0.5 + h / 260, nod: ((p * 7) % 5) - 2, arms: k ? up : undefined })
    being(g, 134, 254, 128, { tone: 0.86, nod: 2, arms: [[[-20, -50], [-14, -28]], [[19, -52], [30, -40]], [[8, -44], [16, -27]]] })
    being(g, 184, 256, 66, { tone: 0.8, nod: -2, arms: [[[-16, -72], [-26, -92]], [[18, -52], [16, -30]], [[4, -46], [8, -26]]] })
    being(g, 270, 256, 136, { tone: 0.86, nod: -2 })
    rule(g, 14, 254, 128, true)
    signs(g, 3)
  },
  // the same world from outside, afterwards
  after: (g) => {
    wash(g, 0.5, 0.42)
    const [x, y, r] = [148, 146, 92]
    g.lineCap = 'round'
    // lifts from the ground to orbit: one still stands, one hangs, one has fallen across the sky
    line(g, 0.95, 5, [x + 52, y - 70, x + 92, y - 128])
    line(g, 0.95, 4, [x + 88, y - 26, x + 128, y - 38, x + 142, y - 28])
    line(g, 0.95, 4, [x + 156, y - 14, x + 178, y + 12, x + 172, y + 30])
    line(g, 0.95, 4.500, [x + 78, y + 50, x + 122, y + 84, x + 116, y + 108])
    world(g, x, y, r)
    // yards and stations, open to the dark
    const hulk = (p: number, q: number, a: number, k: number) => {
      g.save()
      g.translate(p, q)
      g.rotate(a)
      g.scale(k, k)
      poly(g, 0.95, [-30, -9, 6, -9, 12, -2, 4, 4, 10, 9, -30, 9])
      poly(g, 0.14, [-24, -5, -4, -5, -8, 0, -2, 5, -24, 5])
      for (let i = 0; i < 4; i++) line(g, 0.95, 2, [-22 + i * 9, -9, -26 + i * 9, -22 + (i % 2) * 6])
      line(g, 0.95, 2.4, [12, -2, 26, -8], ), line(g, 0.95, 2.4, [10, 9, 22, 16])
      g.restore()
    }
    hulk(x + 100, y - 112, -0.5, 0.82)
    hulk(x + 158, y - 58, 0.7, 0.64)
    hulk(x + 128, y + 96, 0.3, 0.72)
    for (let i = 0; i < 22; i++) {
      const [p, q, k] = [x + 104 + rnd(i) * 96, y - 104 + rnd(i + 40) * 206, 1.600 + rnd(i + 80) * 3]
      poly(g, 0.95, [p - k, q, p, q - k * 1.4, p + k * 1.3, q + k * 0.5])
    }
    // one of them, in outline only
    poly(g, 0.03, [300, 30, 396, 30, 396, 250, 300, 250])
    being(g, 350, 238, 172, { line: true })
    rule(g, 304, 238, 172, true)
    signs(g, 4)
  },
  // the last one
  ring: (g) => {
    wash(g, 0.6, 0.5)
    const [x, y] = [256, 124]
    ring(g, x, y, 128, 78, 30, false)
    for (let i = 0; i < 20; i++) {
      const a = rnd(i) * TAU
      const d = 0.8 + rnd(i + 30) * 0.5
      const k = 1.500 + rnd(i + 60) * 3.500
      const [p, q] = [x + Math.cos(a) * 128 * d, y + Math.sin(a) * 78 * d]
      poly(g, 0.95, [p - k, q, p, q - k, p + k * 1.4, q + k * 0.6])
    }
    ring(g, x, y, 128, 78, 30, true)
    // small, whole and going there
    g.save()
    g.translate(62, 204)
    g.rotate(-0.4)
    for (const [k, v] of [[0, 0.16], [1, 0.3], [2, 0.4]]) poly(g, v, [-30 - k * 16, -5, -30 - k * 16, 5, -46 - k * 16, 0])
    poly(g, 0.02, [-32, -14, 18, -12, 44, 0, 18, 12, -32, 14])
    poly(g, 0.95, [-28, -10, 16, -8, 36, 0, 16, 8, -28, 10])
    poly(g, 0.2, [-18, -5, 12, -4, 12, 0, -18, 0])
    for (const s of [-1, 1]) poly(g, 0.95, [-24, s * 9, -8, s * 9, -30, s * 26])
    g.restore()
    rule(g, x - 100, 242, 200)
    signs(g, 5)
  },
  // ------------------------------------------------ the other side: nothing happens in these, they only live
  grow: (g) => {
    wash(g, 0.05, 0.12)
    poly(g, 0.36, [0, 236, 400, 236, 400, 262, 0, 262])
    oval(g, 0.6, 50, 240, 26, 5)
    // folded up, then on three feet
    oval(g, 0.88, 50, 220, 17, 21)
    oval(g, 0.42, 46, 214, 10, 13)
    for (const s of [-1, 0, 1]) poly(g, 0.94, [50 + s * 9 - 4, 204, 50 + s * 9 + 4, 204, 50 + s * 14, 190])
    for (const [p, h] of [[118, 74], [206, 132], [316, 204]]) oval(g, 0.6, p, 241, h * 0.24, 5), being(g, p, 242, h, { tone: 0.8, nod: h > 100 ? 1 : -2 })
    rule(g, 14, 242, 204, true)
    signs(g, 6)
  },
  field: (g) => {
    wash(g, 0.03, 0.16, 0, 120)
    oval(g, 0.36, 92, 62, 32)
    oval(g, 0.02, 92, 62, 28)
    poly(g, 0.42, [0, 118, 90, 96, 200, 112, 310, 92, 400, 110, 400, 150, 0, 150])
    poly(g, 0.2, [0, 134, 400, 126, 400, 262, 0, 262])
    // rows of something tall, with three leaves each
    for (let r = 0; r < 4; r++) for (let i = 0; i < 14 - r * 2; i++) {
      const s = 0.55 + r * 0.32
      const [p, y] = [(i + 0.5 + (r % 2) * 0.4) * (400 / (13 - r * 2)), 156 + r * 27]
      if (r > 1 && p > 150 && p < 268) continue
      line(g, 0.85, 2.6 * s, [p, y, p, y - 30 * s])
      for (const a of [-1, 0, 1]) poly(g, 0.62 + r * 0.08, [p - 3 * s, y - 24 * s, p + a * 13 * s, y - (a ? 36 : 46) * s, p + 3 * s, y - 24 * s])
    }
    being(g, 302, 206, 112, { tone: 0.8, bend: 0.3, arms: [[[-10, -44], [6, -22]], [[24, -50], [30, -26]], [[20, -36], [18, -14]]] })
    being(g, 206, 250, 158, { tone: 0.82, nod: 2, arms: [[[-22, -50], [-12, -34]], [[22, -52], [12, -36]], [[-2, -44], [2, -32]]] })
    // the basket
    poly(g, 0.95, [172, 192, 240, 192, 230, 220, 182, 220])
    poly(g, 0.3, [180, 197, 232, 197, 226, 215, 187, 215])
    for (let i = 0; i < 5; i++) poly(g, 0.7, [178 + i * 13, 192, 184 + i * 13, 174 + (i % 2) * 5, 190 + i * 13, 192])
    rule(g, 14, 250, 158, true)
    signs(g, 7)
  },
  shop: (g) => {
    wash(g, 0.34, 0.22)
    for (const p of [70, 200, 330]) poly(g, 0.04, [p - 40, 88, p, 22, p + 40, 88]), line(g, 0.6, 3.600, [p, 24, p, 88])
    poly(g, 0.5, [0, 210, 400, 210, 400, 262, 0, 262])
    // tools on the wall, each one made for three fingers
    for (let i = 0; i < 9; i++) {
      const p = 36 + i * 41
      line(g, 0.9, 4, [p, 104, p, 128 + (i % 3) * 5])
      if (i % 2) for (const s of [-1, 0, 1]) line(g, 0.9, 3, [p, 128 + (i % 3) * 5, p + s * 7, 138 + (i % 3) * 5])
      else oval(g, 0.9, p, 130 + (i % 3) * 5, 7, 5)
    }
    being(g, 86, 246, 172, { tone: 0.82, nod: 2, arms: [[[-20, -46], [-2, -40]], [[22, -58], [36, -46]], [[16, -40], [32, -36]]] })
    being(g, 318, 246, 166, { tone: 0.8, nod: -2, arms: [[[-24, -60], [-38, -50]], [[20, -48], [6, -40]], [[-16, -42], [-34, -38]]] })
    poly(g, 0.95, [112, 180, 292, 180, 298, 190, 106, 190])
    poly(g, 0.7, [122, 190, 134, 190, 130, 250, 122, 250])
    poly(g, 0.7, [270, 190, 282, 190, 282, 250, 274, 250])
    // a wheel with three spokes, half finished
    g.strokeStyle = ink(0.96)
    g.lineWidth = 11
    g.beginPath()
    g.arc(202, 138, 34, -2.5, 2.9)
    g.stroke()
    for (const a of [-1.57, 0.52, 2.62]) line(g, 0.96, 6, [202, 138, 202 + Math.cos(a) * 32, 138 + Math.sin(a) * 32])
    oval(g, 0.96, 202, 138, 9)
    oval(g, 0.05, 202, 138, 3.500)
    rule(g, 14, 246, 172, true)
    signs(g, 8)
  },
}

// ------------------------------------------------------------------ cutting them into lines
export interface Cut { /** hairlines: the sound before it becomes a picture */ thin: HTMLCanvasElement; full: HTMLCanvasElement; w: number; h: number }
const SH = 225
/** Every column of the picture becomes one line, thicker where the picture is darker. w, h: device pixels. */
export const cut = (id: PicId, w: number, h: number, cols = 150): Cut => {
  const SW = cols * 2
  const src = document.createElement('canvas')
  src.width = SW
  src.height = SH
  const g = src.getContext('2d', { willReadFrequently: true })!
  g.scale(SW / 400, SH / 300)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 400, 300)
  PICS[id](g)
  const px = g.getImageData(0, 0, SW, SH).data
  const at = (c: number, y: number) => 1 - (px[(y * SW + c * 2) * 4] + px[(y * SW + c * 2 + 1) * 4]) / 510
  const pitch = w / cols
  const make = (lo: number, hi: number, alpha: number) => {
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const k = cv.getContext('2d')!
    k.fillStyle = NAVY
    k.globalAlpha = alpha
    k.beginPath()
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * pitch
      const right: number[] = []
      for (let y = 0; y <= SH; y++) {
        const v = at(c, Math.min(SH - 1, y))
        const half = (pitch / 2) * (lo + (hi - lo) * v)
        const py = (y / SH) * h
        y ? k.lineTo(x - half, py) : k.moveTo(x - half, py)
        right.push(x + half, py)
      }
      for (let i = right.length - 2; i >= 0; i -= 2) k.lineTo(right[i], right[i + 1])
      k.closePath()
    }
    k.fill()
    return cv
  }
  return { thin: make(0.12, 0.6, 0.62), full: make(0.08, 1.06, 1), w, h }
}

// ------------------------------------------------------------------ the record
/** What turns with it: the label, the writing, the dents and the salt. */
export const discFace = (size: number): HTMLCanvasElement => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const g = cv.getContext('2d')!
  g.scale(size / 600, size / 600)
  g.translate(300, 300)
  const ringOf = (r: number, c: string, w: number) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.stroke()
  }
  // uneven bands: every picture has a stretch of groove
  for (const r of [276, 239, 202, 165, 134]) ringOf(r, 'rgb(94 56 6 / 0.55)', 3), ringOf(r + 2, 'rgb(255 244 200 / 0.5)', 1)
  // etched by hand between the last groove and the label, as on the one we sent
  g.fillStyle = 'rgb(84 48 4 / 0.8)'
  g.font = '600 13px Archivo, sans-serif'
  const words = 'to the makers of music  ·  all worlds, all times  ·  '
  for (let i = 0; i < words.length; i++) {
    g.save()
    g.rotate((i / words.length) * TAU)
    g.fillText(words[i], 0, -108)
    g.restore()
  }
  const q = g.createRadialGradient(-20, -30, 10, 0, 0, 98)
  q.addColorStop(0, '#fff1c0')
  q.addColorStop(1, '#d9a63a')
  g.fillStyle = q
  g.beginPath()
  g.arc(0, 0, 97, 0, 7)
  g.fill()
  ringOf(97, '#7d4e0b', 2.5)
  ringOf(88, 'rgb(125 78 11 / 0.6)', 1.2)
  // their own line of signs, round the label
  g.lineCap = g.lineJoin = 'round'
  for (let i = 0; i < 15; i++) {
    g.save()
    g.rotate((i / 15) * TAU)
    g.translate(0, -70)
    g.scale(0.92, 0.92)
    g.strokeStyle = '#6b4208'
    g.lineWidth = 2.2
    g.stroke(new Path2D(glyph(400 + i)))
    g.restore()
  }
  ringOf(50, 'rgb(125 78 11 / 0.7)', 1.5)
  g.fillStyle = '#12222e'
  g.beginPath()
  g.arc(0, 0, 9, 0, 7)
  g.fill()
  ringOf(11, '#8b5a12', 3)
  // what the sea did to it
  for (let i = 0; i < 46; i++) {
    const a = rnd(i) * TAU
    const r = 116 + rnd(i + 50) * 168
    g.fillStyle = i % 3 ? 'rgb(242 247 240 / 0.5)' : 'rgb(74 110 92 / 0.42)'
    g.beginPath()
    g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 1.500 + rnd(i + 9) * 4.500, 1 + rnd(i + 19) * 2.600, a, 0, 7)
    g.fill()
  }
  g.strokeStyle = 'rgb(255 250 226 / 0.75)'
  for (const [a, r, b, s] of [[0.6, 150, 1.1, 268], [2.5, 130, 2.32, 220], [4.1, 190, 4.4, 284], [5.3, 140, 5.36, 206]]) {
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    g.lineTo(Math.cos(b) * s, Math.sin(b) * s)
    g.stroke()
  }
  // the pencil mark somebody at the bench made on the edge
  g.fillStyle = '#12304a'
  g.beginPath()
  g.moveTo(0, -286)
  g.lineTo(-7, -298)
  g.lineTo(7, -298)
  g.fill()
  return cv
}
/** What does not turn: the metal, its grooves and the light lying on them. */
export const discMetal = (size: number): HTMLCanvasElement => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const g = cv.getContext('2d')!
  g.scale(size / 600, size / 600)
  const q = g.createConicGradient(-0.62, 300, 300)
  const c = ['#fff4c9', '#e9b645', '#b9791b', '#8f5a10', '#c98d28', '#f4cf6d', '#fff0bd', '#dca436', '#a96c16', '#8b560f', '#cf952e', '#f1c75f', '#fff4c9']
  c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v))
  g.fillStyle = q
  g.beginPath()
  g.arc(300, 300, 299, 0, 7)
  g.fill()
  for (let r = 104; r < 297; r += 1.9) {
    g.strokeStyle = `rgb(${r % 3 < 1.500 ? '84 50 6' : '255 246 208'} / ${0.1 + rnd(r) * 0.16})`
    g.lineWidth = 0.9
    g.beginPath()
    g.arc(300, 300, r, 0, 7)
    g.stroke()
  }
  g.strokeStyle = '#f9e3a0'
  g.lineWidth = 2.4
  g.beginPath()
  g.arc(300, 300, 297.500, 0, 7)
  g.stroke()
  return cv
}

// ------------------------------------------------------------------ the probe. 560 by 430, floor at 418.
const seg = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
/** A lattice boom between two points. */
const boom = (x0: number, y0: number, x1: number, y1: number, w: number, n: number) => {
  const a = Math.atan2(y1 - y0, x1 - x0)
  const [nx, ny] = [-Math.sin(a) * w, Math.cos(a) * w]
  const at = (t: number, s: number) => `${(x0 + (x1 - x0) * t + nx * s).toFixed(1)} ${(y0 + (y1 - y0) * t + ny * s).toFixed(1)}`
  let d = `M${at(0, 0.5)}L${at(1, 0.5)}M${at(0, -0.5)}L${at(1, -0.5)}M`
  for (let i = 0; i <= n; i++) d += `${i ? 'L' : ''}${at(i / n, i % 2 ? 0.5 : -0.5)}`
  return `<path d="${d}" fill="none" stroke="#b9c4c6" stroke-width="2.4" stroke-linejoin="round"/>`
}
export const probe = `
<ellipse cx="280" cy="416" rx="236" ry="11" fill="#061622" opacity=".55"/>
<g stroke="#3b5a6b" stroke-width="7" stroke-linecap="round"><path d="M206 414L250 306M370 414L326 306M288 416V320M222 374H354"/></g>
${boom(424, 402, 548, 396, 11, 12)}<path d="M418 412V396M540 412V390" stroke="#3b5a6b" stroke-width="6"/>
<g><rect x="30" y="372" width="112" height="28" rx="3" fill="#6d7b80"/><path d="M36 372v28M60 372v28M66 372v28M92 372v28M98 372v28M124 372v28M130 372v28" stroke="#33454f" stroke-width="3"/><path d="M30 377H142" stroke="#c4cfd0" stroke-width="3"/><path d="M44 400v14M128 400v14" stroke="#3b5a6b" stroke-width="6"/></g>
<g><path d="M196 252L366 252L380 306L354 326L212 326L184 306z" fill="#8c9a9d"/><path d="M196 252H232L224 326H212L184 306z" fill="#56676e"/><path d="M330 252H366L380 306L354 326H342z" fill="#b9c4c4"/><path d="M232 252H330L342 326H224z" fill="#9eabac"/>
${seg(4, (i) => `<path d="M${240 + i * 5} ${266 + i * 7}H${276 - i * 1}" stroke="#4a5b63" stroke-width="3"/>`)}
<circle cx="306" cy="290" r="25" fill="#4b5c64"/><circle cx="306" cy="290" r="25" fill="none" stroke="#e8c46a" stroke-width="3"/>${seg(6, (i) => `<circle cx="${(306 + Math.cos(i * 1.047) * 19).toFixed(1)}" cy="${(290 + Math.sin(i * 1.047) * 19).toFixed(1)}" r="2.200" fill="#e8c46a"/>`)}<circle cx="306" cy="290" r="4" fill="#22323b"/>
<path d="M190 300L374 300" stroke="#e5ecea" stroke-width="2" opacity=".5"/></g>
${boom(376, 286, 476, 232, 13, 8)}
<g transform="translate(486 222) rotate(-24)"><rect x="-26" y="-22" width="44" height="38" rx="3" fill="#c9d2d0"/><rect x="-26" y="4" width="44" height="12" fill="#7f8d92"/><circle cx="22" cy="-10" r="13" fill="#5d6d74"/><circle cx="22" cy="-10" r="9.500" fill="#0a1a25"/><circle cx="22" cy="12" r="8" fill="#5d6d74"/><circle cx="22" cy="12" r="5" fill="#0a1a25"/><path d="M-14 -22v-15h20v15" fill="#e2e8e4"/></g>
<g><path d="M190 270L112 196L98 122" fill="none" stroke="#c3cccb" stroke-width="3.400"/><path d="M190 274L96 252L34 268L12 252" fill="none" stroke="#c3cccb" stroke-width="3.400"/></g>
<g transform="translate(272 158) rotate(-13)">
<path d="M-60 40L-28 98M60 46L34 98M0 60V100" stroke="#5d6d74" stroke-width="6"/>
<ellipse cx="0" cy="8" rx="170" ry="116" fill="#7c8a8f"/><ellipse cx="0" cy="0" rx="170" ry="114" fill="#e9ebe0"/>
<path d="M-166 24Q-96 116 34 112Q-60 86 -118 14Q-152 -30 -140 -64Q-184 -30 -166 24z" fill="#aab4b1"/>
<path d="M-58 -84Q30 -100 104 -62Q142 -36 144 6Q108 -52 -58 -84z" fill="#fffef5"/>
<ellipse cx="0" cy="0" rx="170" ry="114" fill="none" stroke="#c5ccc7" stroke-width="4"/>
<ellipse cx="4" cy="8" rx="46" ry="31" fill="#cfd5ce"/>
<path d="M-106 -58L-6 -46M112 -58L6 -46M4 92L0 -46" stroke="#6d7b80" stroke-width="4.500" stroke-linecap="round"/>
<ellipse cx="0" cy="-48" rx="33" ry="20" fill="#8b989b"/><ellipse cx="0" cy="-53" rx="33" ry="20" fill="#dbe0d8"/>
<path d="M-150 -20Q-120 -66 -84 -76L-96 -52Q-128 -34 -134 0z" fill="#6b5a49" opacity=".5"/><path d="M60 74Q104 58 132 22L118 60Q94 88 66 90z" fill="#6b5a49" opacity=".42"/><path d="M-30 66q14-8 30 4M70 -30q14 8 10 22M-104 26q20 4 22 22" stroke="#fbfdf6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
</g>`

/** What the engraved plate on the sleeve shows: the needle, the turn, the lines that make a circle, the map. 160 by 96 each. */
export const PLATE = [
  `<circle cx="66" cy="50" r="38"/><circle cx="66" cy="50" r="13"/><circle cx="66" cy="50" r="2.500"/><circle cx="66" cy="50" r="28" stroke-dasharray="2 5"/><path d="M134 10L96 25L88 24M134 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M88 18V33"/>`,
  `<circle cx="80" cy="50" r="32"/><circle cx="80" cy="50" r="2.500"/><path d="M80 50V18M37 62A45 45 0 1 1 112 82M112 82l1-13M112 82l-13-1" stroke-width="3.400"/>`,
  `<path d="M12 50l5-16 5 30 5-38 5 44 5-30 5 20 5-10M58 50h14M72 50l-6-5M72 50l-6 5"/>${seg(13, (i) => `<path d="M${88 + i * 5} 16V84" stroke-width="1" opacity=".55"/>`)}${seg(11, (i) => `<path d="M${93 + i * 5} ${(50 - Math.sqrt(Math.max(0, 784 - (i * 5 - 25) ** 2))).toFixed(1)}V${(50 + Math.sqrt(Math.max(0, 784 - (i * 5 - 25) ** 2))).toFixed(1)}" stroke-width="3"/>`)}`,
  `${seg(14, (i) => { const a = i * 0.449 + 0.2; const r = 18 + rnd(i + 3) * 30; return `<path d="M80 50L${(80 + Math.cos(a) * r * 1.5).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}"/>` })}<path d="M80 50L148 24" stroke-width="3.400"/><circle cx="148" cy="24" r="7"/><circle cx="148" cy="24" r="2"/>`,
].map((d) => `<svg viewBox="0 0 160 96" aria-hidden="true">${d}</svg>`)
