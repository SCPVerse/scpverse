// SCP-2264, the people of the ball. Four flat inks and a black line, like a woodcut: nothing in the city has another colour.
// Every figure stands at (0, 0), is about 28 units tall, and is drawn again at each frame from a few numbers.
export type G = CanvasRenderingContext2D
export const INK = '#15100d'
export const BONE = '#f4ead2'
export const SUN = '#f0bd1e'
export const RED = '#c5281c'
export const TAU = Math.PI * 2
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return v - Math.floor(v)
}

export type Mask = 'volto' | 'half' | 'sun' | 'moon' | 'beak' | 'calm' | 'grim' | 'glad'
export type Hat = 'plume' | 'tri' | 'horns' | 'fan' | 'hood' | 'crown' | 'cap'
export interface Look {
  c: string
  c2: string
  gown: boolean
  mask: Mask
  hat: Hat
  /** diamonds, like a harlequin: only the visitor wears them */
  motley?: boolean
  /** how many arms: some of them have too many */
  arms?: number
  hunch?: boolean
  tall?: number
}
export interface Pose {
  /** -1 to the left, 1 to the right, 0 to us */
  yaw?: number
  look?: number
  /** walking or dancing, in radians */
  step?: number
  stride?: number
  sway?: number
  /** hands, from the shoulder line, right then left */
  hands?: [number, number][]
}

const line = (g: G, w = 0.8, c = INK) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.stroke()
}
const oval = (g: G, x: number, y: number, a: number, b: number, f: string | null, r = 0, w = 0) => {
  g.beginPath()
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r, 0, TAU)
  if (f) (g.fillStyle = f), g.fill()
  if (w) line(g, w)
}

/** The face everybody is given. `look` turns it. */
export function face(g: G, m: Mask, look: number, big = 1) {
  const w = (1 - 0.3 * Math.abs(look)) * 3
  const x = look * 1.3
  g.save()
  g.scale(big, big)
  g.lineJoin = 'round'
  const shape = () => {
    g.beginPath()
    g.moveTo(x - w, -1.6)
    g.bezierCurveTo(x - w, -4.6, x + w, -4.6, x + w, -1.6)
    g.bezierCurveTo(x + w, 1.6, x + w * 0.55, 3.2, x, 3.7)
    g.bezierCurveTo(x - w * 0.55, 3.2, x - w, 1.6, x - w, -1.6)
  }
  const eyes = (tilt = 0, c = INK, up = 0) => {
    for (const s of [-1, 1]) oval(g, x + s * w * 0.46 + look * 0.4, -0.7 + up, w * 0.27, 0.62, c, s * tilt)
  }
  if (m === 'beak') {
    shape()
    g.fillStyle = BONE
    g.fill()
    line(g, 0.5)
    const d = look < 0 ? -1 : 1
    g.beginPath()
    g.moveTo(x + d * 0.2, -1.6)
    g.bezierCurveTo(x + d * 5, -1.9, x + d * 8.4, 1.4, x + d * 9.4, 5.2)
    g.bezierCurveTo(x + d * 6, 2.6, x + d * 3, 2.2, x - d * 0.4, 1.9)
    g.closePath()
    g.fillStyle = BONE
    g.fill()
    line(g, 0.5)
    g.beginPath()
    g.moveTo(x + d * 1.2, 0.5)
    g.quadraticCurveTo(x + d * 5.4, 0.7, x + d * 8.8, 4.3)
    line(g, 0.35)
    oval(g, x + d * 0.4, -1.7, 1.15, 1.15, SUN, 0, 0.4)
    oval(g, x + d * 0.6, -1.7, 0.45, 0.45, INK)
    g.restore()
    return
  }
  if (m === 'sun') {
    g.beginPath()
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU
      const r = i % 2 ? 4.1 : 5.6
      g.lineTo(x + Math.cos(a) * r * (w / 3), -0.4 + Math.sin(a) * r)
    }
    g.closePath()
    g.fillStyle = RED
    g.fill()
    line(g, 0.4)
  }
  shape()
  g.fillStyle = m === 'sun' || m === 'grim' ? SUN : m === 'glad' ? RED : BONE
  g.fill()
  g.save()
  g.clip()
  if (m === 'half') (g.fillStyle = INK), g.fillRect(x - 4, -5, 8, 5.5)
  if (m === 'moon') (g.fillStyle = INK), g.fillRect(x + look * 0.5, -6, 6, 12)
  if (m === 'volto') (g.fillStyle = SUN), g.fillRect(x - 4, -5, 8, 1.8)
  g.restore()
  shape()
  line(g, 0.5)
  if (m === 'half') eyes(0.2, BONE)
  else if (m === 'moon') oval(g, x - w * 0.42, -0.7, w * 0.26, 0.65, INK), oval(g, x + w * 0.48, -0.7, w * 0.26, 0.65, BONE)
  else if (m === 'calm') {
    // the Diligent: eyes down, on the work
    for (const s of [-1, 1]) (g.beginPath(), g.arc(x + s * w * 0.45, -1.1, w * 0.3, 0.2, Math.PI - 0.2), line(g, 0.5))
    g.beginPath()
    g.moveTo(x - 0.8, 1.9)
    g.lineTo(x + 0.8, 1.9)
    line(g, 0.45)
  } else if (m === 'grim') {
    eyes(-0.55)
    g.beginPath()
    g.arc(x, 3, 1.5, Math.PI * 1.12, Math.PI * 1.88)
    line(g, 0.6)
  } else if (m === 'glad') {
    eyes(0.5, INK, -0.3)
    g.beginPath()
    g.moveTo(x - w * 0.66, 0.7)
    g.quadraticCurveTo(x, 4.2, x + w * 0.66, 0.7)
    g.quadraticCurveTo(x, 2.1, x - w * 0.66, 0.7)
    g.fillStyle = BONE
    g.fill()
    line(g, 0.35)
  } else eyes(0.12)
  if (m === 'volto' || m === 'half' || m === 'sun') {
    g.beginPath()
    g.moveTo(x - 0.75, 1.9)
    g.quadraticCurveTo(x - 0.3, 1.5, x, 1.75)
    g.quadraticCurveTo(x + 0.3, 1.5, x + 0.75, 1.9)
    g.quadraticCurveTo(x, 2.7, x - 0.75, 1.9)
    g.fillStyle = m === 'sun' ? INK : RED
    g.fill()
  }
  // one drop, under one eye
  if (m === 'moon') oval(g, x - w * 0.42, 1, 0.32, 0.62, RED)
  g.restore()
}

function hat(g: G, h: Hat, c: string, c2: string, look: number, sway: number) {
  const back = -look || 0.6
  if (h === 'plume') {
    for (let i = 0; i < 3; i++) {
      const [px, py] = [back * (4.4 + i * 2.4) + sway * 0.6, -9.6 + i * 2.7]
      g.beginPath()
      g.moveTo(look * 0.4, -3.6)
      g.bezierCurveTo(back * 0.6, -8.5 + i, back * 3, -11.5 + i * 2, px, py)
      g.bezierCurveTo(back * 3.4, -8 + i * 2, back * 2.4, -5.6 + i, back * 1.4, -3)
      g.closePath()
      g.fillStyle = i % 2 ? c2 : c
      g.fill()
      line(g, 0.5)
    }
  } else if (h === 'tri') {
    g.beginPath()
    g.moveTo(-5.6, -3)
    g.quadraticCurveTo(-3.6, -4.2, -2.6, -7)
    g.quadraticCurveTo(0, -8, 2.6, -7)
    g.quadraticCurveTo(3.6, -4.2, 5.6, -3)
    g.quadraticCurveTo(0, -5, -5.6, -3)
    g.closePath()
    g.fillStyle = c
    g.fill()
    line(g, 0.6)
    oval(g, look * 1.6, -5.7, 0.7, 0.7, c2, 0, 0.35)
  } else if (h === 'horns') {
    for (const s of [-1, 1]) {
      g.beginPath()
      g.moveTo(s * -0.3, -4.4)
      g.bezierCurveTo(s * 2, -8.6, s * 6.4, -8.6, s * 7 + sway * 0.5, -2.6)
      g.bezierCurveTo(s * 5.4, -5, s * 4, -4.6, s * 2.6, -2)
      g.closePath()
      g.fillStyle = s < 0 ? c : c2
      g.fill()
      line(g, 0.6)
      oval(g, s * 7 + sway * 0.5, -1.9, 0.95, 0.95, SUN, 0, 0.45)
    }
  } else if (h === 'fan') {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.08 + (i / 8) * 0.84)
      g.beginPath()
      g.moveTo(Math.cos(a - 0.12) * 3, -1 + Math.sin(a - 0.12) * 3)
      g.lineTo(Math.cos(a) * 9.4, -1 + Math.sin(a) * 9)
      g.lineTo(Math.cos(a + 0.12) * 3, -1 + Math.sin(a + 0.12) * 3)
      g.closePath()
      g.fillStyle = i % 2 ? c : c2
      g.fill()
      line(g, 0.45)
    }
  } else if (h === 'crown') {
    g.beginPath()
    g.moveTo(-3.4, -3)
    for (let i = 0; i <= 6; i++) g.lineTo(-3.8 + i * 1.27, i % 2 ? -10.5 : -5.4)
    g.lineTo(3.4, -3)
    g.closePath()
    g.fillStyle = c2
    g.fill()
    line(g, 0.5)
  } else if (h === 'cap') {
    g.beginPath()
    g.moveTo(-3.7, -2)
    g.quadraticCurveTo(-3.4, -6.8, 0.5, -6.4)
    g.quadraticCurveTo(3.6, -6.4, 3.7, -2)
    g.closePath()
    g.fillStyle = c
    g.fill()
    line(g, 0.5)
  }
}

/** Claws, for the Wandsman; a white glove for everybody else. */
const hand = (g: G, x: number, y: number, claw: boolean, d: number) => {
  if (!claw) return oval(g, x, y, 1, 1, BONE, 0, 0.4)
  g.beginPath()
  for (const a of [-0.5, 0, 0.5]) (g.moveTo(x, y), g.lineTo(x + d * Math.cos(a) * 2.4, y + Math.sin(a) * 2.4 + 0.6))
  line(g, 0.7)
}

export function guest(g: G, l: Look, p: Pose) {
  const yaw = p.yaw ?? 0
  const look = p.look ?? yaw
  const sway = p.sway ?? 0
  const step = p.step ?? 0
  const stride = p.stride ?? 0
  const bob = stride ? Math.abs(Math.sin(step)) * 0.7 * stride : 0
  const claw = l.mask === 'beak'
  g.save()
  if (l.tall) g.scale(l.tall, l.tall)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const top = l.hunch ? -18.4 : -20.4
  const n = l.arms ?? 2
  const hands = p.hands ?? [[4.6, 8], [-4.6, 8]]
  const arm = (i: number) => {
    const s = i % 2 ? -1 : 1
    const h = hands[i] ?? hands[i % 2].map((v, j) => (j ? v - 5 * Math.floor(i / 2) : v * 1.1)) as [number, number]
    const sx = s * 2.7 + yaw * 0.5
    const sy = top + 1 + Math.floor(i / 2) * 2.4 - bob
    const hx = h[0]
    const hy = top + h[1] - bob
    const ex = (sx + hx) / 2 + s * 1.7
    const ey = (sy + hy) / 2 + 1.9
    g.beginPath()
    g.moveTo(sx, sy)
    g.quadraticCurveTo(ex, ey, hx, hy)
    line(g, 3.3)
    line(g, 2.1, i % 2 ? l.c2 : l.c)
    hand(g, hx, hy, claw, hx >= sx ? 1 : -1)
  }
  if (l.gown) {
    const k = sway * 1.5
    const hem = (s: number) => 8.4 * s + k
    const skirt = () => {
      g.beginPath()
      g.moveTo(-2.1, -13.4 - bob)
      g.bezierCurveTo(-4.6, -11.6, -8 + k * 0.6, -6.6, hem(-1), -0.9)
      for (let i = 0; i < 6; i++) g.quadraticCurveTo(hem(-1 + (i + 0.5) / 3), 0.7 + Math.sin(step + i) * 0.25, hem(-1 + (i + 1) / 3), -0.7)
      g.bezierCurveTo(8 + k * 0.6, -6.6, 4.6, -11.6, 2.1, -13.4 - bob)
      g.closePath()
    }
    for (let i = n - 1; i >= 0; i--) if ((i % 2 ? -1 : 1) * yaw < 0) arm(i)
    skirt()
    g.fillStyle = l.c
    g.fill()
    g.save()
    g.clip()
    g.beginPath()
    g.moveTo(yaw * 1.2 - 0.8, -14)
    g.lineTo(yaw * 5 - 3.2 + k, 1)
    g.lineTo(yaw * 5 + 3.2 + k, 1)
    g.lineTo(yaw * 1.2 + 0.8, -14)
    g.closePath()
    g.fillStyle = l.c2
    g.fill()
    line(g, 0.5)
    // cut lines on the side away from the light
    g.beginPath()
    for (let i = 0; i < 6; i++) (g.moveTo(3.4 + i * 1.1 + k, -1), g.lineTo(2 + i * 0.35 + k * 0.4, -9 + i * 1.1))
    line(g, 0.4, l.c === INK ? BONE : INK)
    g.restore()
    skirt()
    line(g)
  } else {
    // stockings and shoes, then the coat over them
    for (const s of [-1, 1]) {
      const f = Math.sin(step + (s > 0 ? Math.PI : 0)) * 3.4 * stride
      const up = Math.max(0, Math.cos(step + (s > 0 ? Math.PI : 0))) * 1.5 * stride
      const x = s * 1.8 + f * (yaw || 1)
      g.beginPath()
      g.moveTo(s * 1.6, -9 - bob)
      g.lineTo(x, -1 - up)
      line(g, 3)
      line(g, 1.8, l.motley ? (s < 0 ? BONE : INK) : BONE)
      oval(g, x + yaw * 1, -0.7 - up, 1.8, 0.95, INK)
    }
    for (let i = n - 1; i >= 0; i--) if ((i % 2 ? -1 : 1) * yaw < 0) arm(i)
    const coat = () => {
      g.beginPath()
      g.moveTo(-3, top + 0.4 - bob)
      g.bezierCurveTo(-3.6, -14, -4.4, -10, -5.4 + sway, -5.4)
      g.quadraticCurveTo(sway, -3.8 - bob, 5.4 + sway, -5.4)
      g.bezierCurveTo(4.4, -10, 3.6, -14, 3, top + 0.4 - bob)
      g.closePath()
    }
    coat()
    g.fillStyle = l.c
    g.fill()
    g.save()
    g.clip()
    if (l.motley) {
      for (let r = 0; r < 7; r++)
        for (let q = -3; q <= 3; q++) {
          if ((r + q) % 2) continue
          const [cx, cy] = [q * 2.3 + yaw * 1.4 + sway * 0.4, top + 1.5 + r * 2.6 - bob]
          g.beginPath()
          g.moveTo(cx, cy - 2.6)
          g.lineTo(cx + 2.3, cy)
          g.lineTo(cx, cy + 2.6)
          g.lineTo(cx - 2.3, cy)
          g.closePath()
          g.fillStyle = r % 3 === 1 ? l.c2 : INK
          g.fill()
        }
    } else {
      g.fillStyle = l.c2
      g.fillRect(yaw * 2.2 - 1, -21, 2, 18)
      g.beginPath()
      for (let i = 0; i < 5; i++) (g.moveTo(1.6 + i, -5), g.lineTo(1 + i * 0.6, -13 + i))
      line(g, 0.4, l.c === INK ? BONE : INK)
    }
    g.restore()
    coat()
    line(g)
  }
  if (l.gown) {
    g.beginPath()
    g.moveTo(-3, top + 0.6 - bob)
    g.quadraticCurveTo(-1.8, -16, -2.2, -13 - bob)
    g.lineTo(2.2, -13 - bob)
    g.quadraticCurveTo(1.8, -16, 3, top + 0.6 - bob)
    g.closePath()
    g.fillStyle = l.c
    g.fill()
    line(g, 0.7)
    g.beginPath()
    for (let i = 0; i < 3; i++) (g.moveTo(yaw * 1.1 - 1, top + 2.6 + i * 1.7 - bob), g.lineTo(yaw * 1.1 + 1, top + 2.6 + i * 1.7 - bob))
    line(g, 0.4, l.c === INK ? BONE : INK)
  }
  if (l.hunch) {
    // the back stands higher than the head
    g.beginPath()
    g.moveTo(-look * 1, top - 1)
    g.bezierCurveTo(-look * 4, top - 5.5, -look * 8, top - 1, -look * 6.4, top + 8)
    g.lineTo(-look * 5, -5)
    g.lineTo(-look * 1, -6)
    g.closePath()
    g.fillStyle = l.c
    g.fill()
    line(g, 0.8)
    g.beginPath()
    for (let i = 0; i < 4; i++) (g.moveTo(-look * (6.6 - i * 0.4), top + 1 + i * 2.2), g.lineTo(-look * (3.6 - i * 0.4), top - 0.4 + i * 2.4))
    line(g, 0.4, SUN)
  }
  for (let i = n - 1; i >= 0; i--) if ((i % 2 ? -1 : 1) * yaw >= 0) arm(i)
  // ruff and head
  const hy = top - 4 - bob
  g.save()
  g.translate(l.hunch ? look * 2.6 : yaw * 0.4, 0)
  g.beginPath()
  g.ellipse(0, top + 0.2 - bob, 4.1, 1.35, 0, 0, TAU)
  g.fillStyle = l.c === BONE && !l.motley ? SUN : BONE
  g.fill()
  line(g, 0.5)
  g.beginPath()
  for (let i = -3; i <= 3; i++) (g.moveTo(i * 1.1, top - 0.6 - bob), g.lineTo(i * 1.25, top + 1.1 - bob))
  line(g, 0.35)
  g.translate(0, hy)
  if (l.hat === 'fan' || l.hat === 'plume') hat(g, l.hat, l.c, l.c2, look, sway)
  oval(g, -look * 0.5, -0.4, 3.5, 4.2, l.hat === 'hood' || l.hunch ? l.c : INK, 0, 0.6)
  face(g, l.mask, look)
  if (l.hat !== 'fan' && l.hat !== 'plume') hat(g, l.hat, l.c === BONE ? INK : l.c, l.c2, look, sway)
  g.restore()
  g.restore()
}

/** The dancers: four pairs of clothes for each side, then whoever strolls. */
export const WEAR: Look[][] = [
  [
    { c: BONE, c2: RED, gown: true, mask: 'volto', hat: 'plume' },
    { c: INK, c2: BONE, gown: false, mask: 'half', hat: 'tri' },
    { c: RED, c2: BONE, gown: true, mask: 'moon', hat: 'fan' },
    { c: BONE, c2: INK, gown: false, mask: 'sun', hat: 'cap' },
  ],
  [
    { c: INK, c2: SUN, gown: true, mask: 'sun', hat: 'plume' },
    { c: BONE, c2: RED, gown: false, mask: 'volto', hat: 'tri', arms: 4 },
    { c: BONE, c2: INK, gown: true, mask: 'half', hat: 'fan' },
    { c: RED, c2: SUN, gown: false, mask: 'moon', hat: 'cap' },
  ],
  [
    { c: RED, c2: INK, gown: true, mask: 'half', hat: 'fan' },
    { c: BONE, c2: RED, gown: false, mask: 'sun', hat: 'cap' },
    { c: INK, c2: RED, gown: true, mask: 'volto', hat: 'plume', arms: 3 },
    { c: RED, c2: BONE, gown: false, mask: 'volto', hat: 'tri' },
  ],
  [
    { c: INK, c2: BONE, gown: true, mask: 'moon', hat: 'hood' },
    { c: INK, c2: BONE, gown: false, mask: 'half', hat: 'tri' },
  ],
]
export const LORDS: (Look | null)[] = [
  { c: BONE, c2: INK, gown: true, mask: 'calm', hat: 'crown' },
  { c: SUN, c2: INK, gown: true, mask: 'grim', hat: 'crown' },
  { c: RED, c2: INK, gown: true, mask: 'glad', hat: 'crown' },
  null,
]
export const WAND: Look = { c: INK, c2: SUN, gown: true, mask: 'beak', hat: 'hood', hunch: true }
/** What the city puts on the visitor; the mask is kept from one visit to the next. */
export const GIVEN: Mask[] = ['volto', 'half', 'sun', 'moon']
export const me = (m: number): Look => ({ c: BONE, c2: RED, gown: false, mask: GIVEN[m % 4], hat: 'horns', motley: true })
