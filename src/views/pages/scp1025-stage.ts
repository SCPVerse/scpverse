// SCP-1025: the room behind the glass. Four people, one set of movements: every position is a pure function of the
// second (poseAt), and nothing in it knows who is sitting there or what is written on the sheet. That is the point.
// World: 800 × 600, somebody sits at x = 400. Anything that matters stays between 100 and 700, for narrow windows.
import type { Sign } from './scp1025-lines'

type G = CanvasRenderingContext2D
type P2 = [number, number]
export const VW = 800
export const VH = 600
/** Length of one observation, in seconds of ours; the clock on the wall goes round much faster. */
export const LONG = 22.6
/** When each gesture starts and ends. */
export const WHEN: [Exclude<Sign, 'still'>, number, number][] = [['cough', 2.6, 4.7], ['nose', 6.2, 8.4], ['foot', 9.9, 12.8], ['sigh', 14.1, 16.6], ['rub', 17.4, 19.1], ['tall', 20, 22]]
/** What a mark made at this second is about: the hand is always a little late. */
export function signAt(t: number): Sign {
  let s: Sign = 'still'
  for (const [id, a, b] of WHEN) if (t >= a - 0.1 && t <= b + 1.1) s = id
  return s
}
export const factAt = (t: number): Sign => WHEN.find(([, a, b]) => t >= a && t <= b + 0.6)?.[0] ?? 'still'
/** Where the eye goes for each gesture (a keyboard has no finger to point with). */
export const SPOT: Record<Sign, P2> = { cough: [404, 236], nose: [396, 216], foot: [434, 532], sigh: [400, 214], rub: [350, 312], tall: [400, 170], still: [400, 290] }

const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const to = (a: P2, b: P2, k: number): P2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)]
/** In, stay, out. */
const env = (t: number, a: number, b: number, r = 0.42) => ease((t - a) / r) * (1 - ease((t - b + r) / r))

export interface Pose {
  hx: number; hy: number; tilt: number
  /** The spine: how far the shoulders and the head go up. */
  up: number
  sh: number
  eye: number; lx: number; ly: number; mouth: number; brow: number
  R: P2; Lh: P2
  rk: 'rest' | 'fist' | 'point' | 'mug'; lk: 'rest' | 'fist' | 'point' | 'mug'
  foot: number
  /** 0 lying on the table, 1 held open. */
  book: number
}
const REST_R: P2 = [50, 371]
const REST_L: P2 = [-50, 371]
/** The whole film. `calm` keeps every gesture and takes the shaking out of it. */
export function poseAt(t: number, calm = false): Pose {
  const breath = calm ? 0 : Math.sin(t * 1.7)
  const p: Pose = { hx: 0, hy: breath * 0.8, tilt: 0, up: breath * 0.9, sh: 0, eye: 1, lx: 0, ly: 0, mouth: 0, brow: 0, R: [...REST_R], Lh: [...REST_L], rk: 'rest', lk: 'rest', foot: 0, book: 0 }
  // eyes wander a little, and blink
  p.lx = Math.sin(t * 0.7) * 0.35 + Math.sin(t * 0.31 + 1) * 0.3
  const bl = (t + 0.9) % 3.9
  if (bl < 0.16 && t > 0.2 && !calm) p.eye = 0.08

  const c = env(t, 2.6, 4.7)
  if (c) {
    const j = calm ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 3.15) / 0.3)) * Math.PI)) + 0.8 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 3.62) / 0.3)) * Math.PI))
    p.R = to(REST_R, [13, 238 + j * 5], c)
    p.rk = c > 0.3 ? 'fist' : 'rest'
    p.hy += c * 4 + j * 7
    p.sh += c * 3 + j * 7
    p.tilt += c * 0.05
    p.eye = Math.min(p.eye, 1 - ease((t - 3) / 0.15) * (1 - ease((t - 4.05) / 0.2)) * 0.94)
    p.mouth = c * 0.4
    p.brow = c * 0.6
  }
  const n = env(t, 6.2, 8.4)
  if (n) {
    const w = calm ? 0 : Math.sin((t - 6.6) * 11) * ease((t - 6.6) / 0.1) * (1 - ease((t - 7.75) / 0.15))
    p.Lh = to(REST_L, [-17 + w * 3.4, 236 + w * 2], n)
    p.lk = n > 0.3 ? 'point' : 'rest'
    p.tilt -= n * 0.05
    p.lx = mix(p.lx, -0.3, n)
    p.brow = -n * 0.3
  }
  const f = env(t, 9.9, 12.8, 0.25)
  if (f) {
    p.foot = f * (calm ? 0.8 : Math.max(0, Math.sin((t - 9.9) * Math.PI * 4.6)))
    p.lx = mix(p.lx, 0.9, f)
  }
  const s = env(t, 14.1, 16.6, 0.5)
  if (s) {
    const inn = ease((t - 14.1) / 0.8) * (1 - ease((t - 15.05) / 0.9))
    p.up += inn * 7
    p.sh += inn * 7 - s * 2
    p.lx = mix(p.lx, -1, s)
    p.ly = -s * 0.9
    p.tilt -= s * 0.09
    p.hx -= s * 3
    p.mouth = s * (1 - inn) * 0.55
    p.brow = -s
  }
  const r = env(t, 17.4, 19.1, 0.36)
  if (r) {
    p.R = to(REST_R, [-53, 316 + (calm ? 0 : Math.sin((t - 17.4) * 9) * 13)], r)
    p.lx = mix(p.lx, -0.7, r)
    p.ly = r * 0.6
  }
  const u = env(t, 20, 22, 0.5)
  if (u) {
    p.up += u * 17
    p.sh -= u * 4
    p.R = to(p.R, [66, 368], u)
    p.Lh = to(p.Lh, [-66, 368], u)
    p.brow = -u * 0.5
  }
  return p
}
/** Opening the book, reading a page, putting it down. k goes 0 to 1. */
export function readingAt(k: number): Pose {
  const p = poseAt(0.3, true)
  const o = env(k, 0, 1, 0.22)
  p.book = o
  p.R = to(REST_R, [66, 338], o)
  p.Lh = to(REST_L, [-66, 338], o)
  p.hy += o * 9
  p.ly = o
  p.lx = o ? Math.sin(k * 26) * 0.7 * o : 0
  return p
}
/** After it all: the four of them with a cup of coffee. */
export function coffeeAt(t: number, calm = false): Pose {
  const p = poseAt(0.3 + (calm ? 0 : (t * 0.4) % 1.6), calm)
  const sip = calm ? 0 : env(t % 6, 1.2, 3.4, 0.7)
  p.R = to([46, 344], [16, 250], sip)
  p.rk = 'mug'
  p.eye = 1 - sip * 0.6
  p.mouth = -1 + sip * 0.6
  p.hy -= sip * 2
  return p
}

// ---------------------------------------------------------------- people
export interface Who { skin: string; dark: string; hair: string; cut: 'curly' | 'short' | 'bun' | 'side'; coat: string; coat2: string; wide: number; glasses?: boolean; beard?: boolean; tache?: boolean; lab?: boolean; mirror?: boolean; lips: string }
const J = '#d87a35'
const J2 = '#b35c1f'
export const CAST: Who[] = [
  { skin: '#c88f68', dark: '#a86f4b', hair: '#4b4542', cut: 'curly', coat: J, coat2: J2, wide: 57, lips: '#8f4a3a' },
  { skin: '#7a4a30', dark: '#5d3521', hair: '#1c1615', cut: 'short', coat: J, coat2: J2, wide: 67, beard: true, mirror: true, lips: '#4e281c' },
  { skin: '#ecc6a6', dark: '#cf9f7c', hair: '#dcd8d0', cut: 'bun', coat: J, coat2: J2, wide: 54, glasses: true, lips: '#a85d52' },
  { skin: '#dcab84', dark: '#bb855f', hair: '#6a3d22', cut: 'side', coat: '#f4f3ec', coat2: '#cfd3cc', wide: 63, tache: true, lab: true, mirror: true, lips: '#93503f' },
]
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const poly = (g: G, c: string, ...p: number[]) => {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.fill()
}
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7)
  g.fill()
}
const round = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

/** Shoulder, elbow, hand: the elbow always goes outwards. */
function arm(g: G, w: Who, S: P2, H: P2, side: 1 | -1, kind: Pose['rk']) {
  const A = 57
  const B = 56
  const dx = H[0] - S[0]
  const dy = H[1] - S[1]
  const d = Math.min(A + B - 1, Math.max(12, Math.hypot(dx, dy)))
  const a = Math.acos(Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))))
  const base = Math.atan2(dy, dx)
  const e = [base + a, base - a].map((q): P2 => [S[0] + Math.cos(q) * A, S[1] + Math.sin(q) * A]).sort((p, q) => (q[0] - p[0]) * side)[0]
  // a hand at the face keeps its elbow down, in front of the ribs
  const high = ease((328 - H[1]) / 70)
  e[0] = mix(e[0], S[0] + side * 19, high)
  e[1] = mix(e[1], S[1] + 47, high)
  // the cuff stops a little before the hand
  const L = Math.hypot(H[0] - e[0], H[1] - e[1]) || 1
  const cx = H[0] - ((H[0] - e[0]) / L) * 13
  const cy = H[1] - ((H[1] - e[1]) / L) * 13
  line(g, w.coat2, 29, S[0], S[1], e[0], e[1], cx, cy)
  line(g, w.coat, 24, S[0] - side * 1.5, S[1] - 1, e[0] - side * 1.5, e[1] - 1, cx, cy)
  hand(g, w, H, Math.atan2(H[1] - e[1], H[0] - e[0]), side, kind)
}
function hand(g: G, w: Who, [x, y]: P2, a: number, side: 1 | -1, kind: Pose['rk']) {
  g.save()
  g.translate(x, y)
  if (kind === 'rest') {
    // flat on the table, four fingers and a thumb
    oval(g, w.skin, 0, 0, 14, 9)
    for (let i = 0; i < 4; i++) line(g, w.skin, 5.4, -side * 6, -4 + i * 3.4, -side * (19 - Math.abs(i - 1.4) * 2), -3 + i * 3.8)
    line(g, w.skin, 5.6, -side * 2, -6, -side * 11, -10)
    for (let i = 0; i < 3; i++) line(g, w.dark, 1, -side * 9, -1.4 + i * 3.6, -side * 17, -0.8 + i * 3.8)
  } else if (kind === 'mug') {
    round(g, '#fffdf4', -side * 26 - 13, -21, 26, 30, 4)
    oval(g, '#5a3420', -side * 26, -20, 11, 3)
    oval(g, w.skin, -side * 6, -4, 11, 10)
    for (let i = 0; i < 4; i++) line(g, w.skin, 5.2, -side * 6, -10 + i * 5, -side * 19, -11 + i * 5.2)
  } else {
    g.rotate(a)
    oval(g, w.skin, 3, 0, 13, 11.5)
    for (let i = 0; i < 4; i++) line(g, w.dark, 1.3, 9, -7 + i * 4.6, 14, -6.4 + i * 4.3)
    line(g, w.skin, 6, 0, side * -8, 9, side * -9)
    if (kind === 'point') line(g, w.skin, 6, 8, -4 * side, 25, -6 * side)
  }
  g.restore()
}
function head(g: G, w: Who, p: Pose) {
  g.save()
  g.translate(p.hx, 213 + p.hy - p.up)
  g.rotate(p.tilt)
  // hair behind
  g.fillStyle = w.hair
  if (w.cut === 'bun') oval(g, w.hair, 0, -50, 17, 14)
  if (w.cut === 'curly') for (let i = 0; i < 11; i++) oval(g, w.hair, Math.cos(Math.PI * (0.92 + i * 0.116)) * 35, -8 + Math.sin(Math.PI * (0.92 + i * 0.116)) * 33, 15)
  else oval(g, w.hair, 0, -10, 36, 38)
  oval(g, w.dark, -34, 4, 6.5, 10)
  oval(g, w.dark, 34, 4, 6.5, 10)
  // face
  g.beginPath()
  g.moveTo(-33, -14)
  g.bezierCurveTo(-34, 20, -24, 42, 0, 45)
  g.bezierCurveTo(24, 42, 34, 20, 33, -14)
  g.bezierCurveTo(30, -38, -30, -38, -33, -14)
  g.fillStyle = w.skin
  g.fill()
  g.save()
  g.clip()
  g.globalAlpha = 0.5
  poly(g, w.dark, 24, -40, 40, -40, 40, 50, 6, 50, 22, 24)
  g.globalAlpha = 1
  if (w.beard) {
    g.fillStyle = w.hair
    g.beginPath()
    g.moveTo(-36, 6)
    g.quadraticCurveTo(-24, 16, -14, 17)
    g.lineTo(14, 17)
    g.quadraticCurveTo(24, 16, 36, 6)
    g.lineTo(36, 50)
    g.lineTo(-36, 50)
    g.fill()
  }
  g.restore()
  // eyes
  for (const d of [-1, 1]) {
    const x = d * 13.5
    if (p.eye > 0.2) {
      oval(g, '#fffdf6', x, -1, 6.6, 5 * p.eye)
      oval(g, '#251a16', x + p.lx * 2.4, -1 + p.ly * 1.8, 3, Math.min(3, 4.8 * p.eye))
      line(g, w.dark, 1.8, x - 6.6, -4 * p.eye - 1, x, -5.4 * p.eye - 1, x + 6.6, -4 * p.eye - 1)
    } else line(g, '#3b2820', 2.2, x - 6.2, 0, x, 1.8, x + 6.2, 0)
    const by = -13 + p.brow * 2.4
    line(g, w.cut === 'bun' ? '#b9b2a6' : w.hair, 3.6, x - 7.5, by + (d < 0 ? 0 : -p.brow * 2 - 1), x + 7.5, by + (d < 0 ? -p.brow * 2 - 1 : 0))
  }
  if (w.glasses) {
    g.strokeStyle = '#37555c'
    g.lineWidth = 2.4
    for (const d of [-1, 1]) {
      g.beginPath()
      g.roundRect(d * 13.5 - 11, -10, 22, 18, 7)
      g.stroke()
    }
    line(g, '#37555c', 2.4, -2.5, -3, 2.5, -3)
  }
  line(g, w.dark, 2.6, 1, 2, 4, 13, -2.5, 14.5)
  // mouth: closed, open, or a small smile (below zero)
  if (p.mouth > 0.08) oval(g, '#4a1f1a', 0, 26, 7 - p.mouth * 2, 1.4 + p.mouth * 6)
  else {
    g.strokeStyle = w.beard ? '#c98a6c' : w.lips
    g.lineWidth = 2.8
    g.beginPath()
    g.moveTo(-8.5, 25)
    g.quadraticCurveTo(0, 26 - p.mouth * 5, 8.5, 25)
    g.stroke()
  }
  if (w.tache) {
    g.fillStyle = w.hair
    g.beginPath()
    g.moveTo(0, 16)
    g.quadraticCurveTo(-13, 15, -15, 23)
    g.quadraticCurveTo(-6, 21, 0, 21)
    g.quadraticCurveTo(6, 21, 15, 23)
    g.quadraticCurveTo(13, 15, 0, 16)
    g.fill()
  }
  // hair in front
  g.fillStyle = w.hair
  g.beginPath()
  if (w.cut === 'short') {
    g.moveTo(-35, -8)
    g.bezierCurveTo(-38, -50, 38, -50, 35, -8)
    g.bezierCurveTo(30, -26, -30, -26, -35, -8)
  } else if (w.cut === 'bun') {
    g.moveTo(-36, 0)
    g.bezierCurveTo(-40, -52, 40, -52, 36, 0)
    g.bezierCurveTo(30, -24, 14, -30, 0, -30)
    g.bezierCurveTo(-14, -30, -30, -24, -36, 0)
  } else if (w.cut === 'side') {
    g.moveTo(-36, -2)
    g.bezierCurveTo(-42, -52, 40, -58, 36, -2)
    g.bezierCurveTo(32, -18, 26, -24, 18, -27)
    g.bezierCurveTo(-4, -18, -22, -20, -29, -24)
    g.bezierCurveTo(-33, -18, -34, -10, -36, -2)
  }
  g.fill()
  if (w.cut === 'curly') for (let i = 0; i < 7; i++) oval(g, w.hair, -27 + i * 9, -31 - Math.sin((i / 6) * Math.PI) * 6, 9)
  g.restore()
}
function torso(g: G, w: Who, p: Pose, bottom: number) {
  const s = w.wide
  const y = 275 - p.up
  const sy = y - p.sh
  oval(g, w.dark, 0, y - 22, 13, 20)
  round(g, w.dark, -13, y - 34, 26, 34, 6)
  g.fillStyle = w.coat
  g.beginPath()
  g.moveTo(-17, y - 13)
  g.quadraticCurveTo(-s + 6, sy - 6, -s - 2, sy + 18)
  g.lineTo(-s + 10, bottom)
  g.lineTo(s - 10, bottom)
  g.lineTo(s + 2, sy + 18)
  g.quadraticCurveTo(s - 6, sy - 6, 17, y - 13)
  g.fill()
  g.save()
  g.clip()
  g.globalAlpha = 0.45
  poly(g, w.coat2, s * 0.35, y - 20, s + 20, y - 20, s + 20, bottom, s * 0.55, bottom)
  g.globalAlpha = 1
  if (w.lab) {
    poly(g, '#6f98b8', -17, y - 16, 17, y - 16, 21, bottom, -21, bottom)
    poly(g, '#20416b', -5, y - 4, 5, y - 4, 8, y + 70, 0, y + 80, -8, y + 70)
    poly(g, '#fffef8', -18, y - 16, 0, y - 2, -11, y + 12)
    poly(g, '#fffef8', 18, y - 16, 0, y - 2, 11, y + 12)
    line(g, w.coat2, 3, -19, y - 12, -27, y + 34, -20, y + 52, -21, bottom)
    line(g, w.coat2, 3, 19, y - 12, 27, y + 34, 20, y + 52, 21, bottom)
    round(g, '#fffdf4', 29, y + 34, 20, 26, 2)
    round(g, '#2e6b55', 29, y + 34, 20, 7, 2)
    oval(g, '#c89a77', 39, y + 49, 4.5, 5)
  } else {
    poly(g, w.dark, -11, y - 14, 11, y - 14, 0, y + 7)
    line(g, w.coat2, 4, -17, y - 14, 0, y + 8, 17, y - 14)
    line(g, w.coat2, 2.6, 0, y + 8, 0, bottom)
    round(g, '#fff3dc', -s * 0.62, y + 26, 32, 13, 2)
    line(g, '#6b4326', 2, -s * 0.62 + 5, y + 32.5, -s * 0.62 + 27, y + 32.5)
  }
  g.restore()
  return [[s - 8, sy + 11], [-s + 8, sy + 11]] as [P2, P2]
}
const shoe = (g: G, x: number, y: number, side: number) => {
  g.fillStyle = '#2b2a2c'
  g.beginPath()
  g.ellipse(x + side * 3, y, 19, 10.5, 0, Math.PI, 0)
  g.lineTo(x + side * 3 + 19, y + 4)
  g.lineTo(x + side * 3 - 19, y + 4)
  g.fill()
}
const book = (g: G, k: number) => {
  if (k < 0.04) {
    // lying down: the spine towards us
    round(g, '#1f5241', 78, 354, 74, 19, 3)
    round(g, '#efe6cf', 82, 358, 66, 9, 1)
    round(g, '#2e7559', 78, 351, 74, 6, 2)
    line(g, '#e3c266', 2, 92, 370, 138, 370)
    return
  }
  g.save()
  g.translate(mix(112, 0, k), mix(362, 340, k))
  g.scale(mix(0.7, 1, k), mix(0.25, 1, k))
  poly(g, '#1f5241', -67, -40, -3, -34, -3, 38, -67, 32)
  poly(g, '#2e7559', 67, -40, 3, -34, 3, 38, 67, 32)
  poly(g, '#e3c266', -4, -34, 4, -34, 4, 38, -4, 38)
  line(g, '#e3c266', 2.4, 16, -20, 54, -24)
  line(g, '#e3c266', 2.4, 16, -11, 46, -14)
  // a plain round seal: the encyclopedia has no picture on it that we know of
  oval(g, '#e3c266', 35, 9, 10)
  oval(g, '#2e7559', 35, 9, 7)
  g.restore()
}
/** Somebody at the table. */
export function seated(g: G, w: Who, p: Pose) {
  g.save()
  g.translate(400, 0)
  if (w.mirror) g.scale(-1, 1)
  const b = w.lab ? '#4a5160' : w.coat
  const b2 = w.lab ? '#343a47' : w.coat2
  // the shadow, the chair, the legs under the table
  oval(g, 'rgb(20 40 34 / 0.18)', 0, 548, 118, 15)
  line(g, '#5c6a67', 7, -52, 415, -60, 540)
  line(g, '#5c6a67', 7, 52, 415, 60, 540)
  round(g, '#71807c', -w.wide - 1, 262, (w.wide + 1) * 2, 74, 14)
  round(g, '#4d5a57', -60, 408, 120, 13, 6)
  for (const d of [-1, 1]) {
    const f = d > 0 ? p.foot : 0
    const x = d * 30
    line(g, b2, 33, d * 26, 408, x, 432 - f * 5)
    line(g, b2, 29, x, 432 - f * 5, x + d * 3, 516 - f * 7)
    line(g, b, 22, x - 2, 432 - f * 5, x + d * 3 - 2, 512 - f * 7)
    if (f > 0.05) oval(g, 'rgb(20 40 34 / 0.22)', x + d * 6, 543, 22, 4)
    shoe(g, x + d * 3, 534 - f * 12, d)
  }
  const [R, L] = torso(g, w, p, 402)
  head(g, w, p)
  // the table
  line(g, '#7d8f8a', 8, -140, 398, -146, 556)
  line(g, '#7d8f8a', 8, 140, 398, 146, 556)
  poly(g, '#e7ece6', -150, 360, 150, 360, 170, 388, -170, 388)
  poly(g, '#a9b8b2', -170, 388, 170, 388, 170, 399, -170, 399)
  for (const [x] of [p.R, p.Lh]) if (!p.book) oval(g, 'rgb(40 70 60 / 0.16)', x, 379, 22, 5)
  if (!w.lab) book(g, p.book) // he never touched it
  arm(g, w, L, p.Lh, -1, p.lk)
  arm(g, w, R, p.R, 1, p.rk)
  g.restore()
}
/** The same person on their feet, at floor point (x, y). step moves the legs. */
export function standing(g: G, w: Who, x: number, y: number, k: number, step: number, o: { look?: number; reach?: P2; mug?: boolean } = {}) {
  const p = poseAt(0.3, true)
  p.lx = o.look ?? 0
  p.mouth = -0.6
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.translate(0, -596 + Math.abs(Math.sin(step)) * -3)
  const b = w.lab ? '#4a5160' : w.coat
  const b2 = w.lab ? '#343a47' : w.coat2
  oval(g, 'rgb(20 40 34 / 0.2)', 0, 598, 58, 9)
  for (const d of [-1, 1]) {
    const lift = Math.max(0, Math.sin(step) * d) * 15
    line(g, b2, 31, d * 18, 410, d * 20, 488 - lift * 0.6, d * 21, 574 - lift)
    line(g, b, 24, d * 18 - 2, 410, d * 20 - 2, 488 - lift * 0.6, d * 21 - 2, 570 - lift)
    shoe(g, d * 21, 592 - lift, d)
  }
  const [R, L] = torso(g, w, p, w.lab ? 446 : 424)
  arm(g, w, L, [-w.wide - 6, 378], -1, 'fist')
  if (o.mug) arm(g, w, R, [30, 322], 1, 'mug')
  else arm(g, w, R, o.reach ?? [w.wide + 6, 378], 1, o.reach ? 'point' : 'fist')
  head(g, w, p)
  g.restore()
}

// ---------------------------------------------------------------- the room
export interface RoomOpt {
  /** Hours on the wall, as a number. */
  clock: number
  /** Yesterday's height in chalk. */
  chalk?: string
  /** How far the door is open, 0 to 1. */
  door?: number
  key?: boolean
  /** 0 dark, 1 lit. */
  light?: number
  /** Coffee time: the light is the colour of late afternoon. */
  warm?: number
  plain?: boolean
}
export const DOOR = { x: 577, y: 128, w: 116, h: 320 }
export function room(g: G, o: RoomOpt, between?: () => void) {
  // walls, tiles, floor, ceiling
  g.fillStyle = '#d3e6d8'
  g.fillRect(-400, 0, 1600, 450)
  g.fillStyle = '#a9cfbb'
  g.fillRect(-400, 268, 1600, 182)
  g.strokeStyle = '#93bda7'
  g.lineWidth = 1.5
  g.beginPath()
  for (let y = 304; y < 450; y += 36) {
    g.moveTo(-400, y)
    g.lineTo(1200, y)
  }
  for (let x = -376; x < 1200; x += 48) {
    g.moveTo(x, 268)
    g.lineTo(x, 450)
  }
  g.stroke()
  g.fillStyle = '#5f9a80'
  g.fillRect(-400, 262, 1600, 7)
  g.fillStyle = '#c9c4b1'
  g.fillRect(-400, 450, 1600, 160)
  g.strokeStyle = '#b1ab97'
  g.lineWidth = 2
  g.beginPath()
  for (let i = -12; i < 13; i++) {
    g.moveTo(400 + i * 92, 450)
    g.lineTo(400 + i * 170, 610)
  }
  for (const y of [478, 520, 580]) {
    g.moveTo(-400, y)
    g.lineTo(1200, y)
  }
  g.stroke()
  g.fillStyle = '#7ea692'
  g.fillRect(-400, 440, 1600, 11)
  poly(g, '#bcd3c5', -400, 0, 1200, 0, 1200, 62, -400, 62)
  g.fillStyle = '#9dbbab'
  g.fillRect(-400, 60, 1600, 4)
  // the grating somebody will blame
  poly(g, '#6e8a7e', 334, 16, 452, 16, 444, 50, 342, 50)
  for (let i = 0; i < 6; i++) line(g, '#33473f', 5, 348 + i * 18 - (i - 2.5) * 0.4, 21, 350 + i * 17.4, 45)
  poly(g, '#fbfff2', 500, 20, 676, 20, 660, 44, 490, 44)
  // the painted ruler
  round(g, '#f7f5e6', 208, 98, 34, 350, 2)
  g.strokeStyle = '#3b5a4e'
  g.lineWidth = 2
  g.beginPath()
  for (let i = 0; i < 24; i++) {
    g.moveTo(242, 440 - i * 14)
    g.lineTo(242 - (i % 5 === 0 ? 18 : 9), 440 - i * 14)
  }
  g.stroke()
  if (!o.plain) {
    g.fillStyle = '#3b5a4e'
    g.font = '700 13px Archivo, sans-serif'
    g.textAlign = 'left'
    for (let i = 5; i < 24; i += 5) g.fillText(String(i * 10), 209, 436 - i * 14)
  }
  if (o.chalk) {
    g.save()
    g.strokeStyle = '#fffef6'
    g.lineWidth = 5
    g.setLineDash([15, 3, 26, 4])
    g.beginPath()
    g.moveTo(206, 163)
    g.lineTo(476, 160)
    g.stroke()
    g.setLineDash([])
    g.fillStyle = '#29634f'
    g.font = "italic 700 19px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', cursive"
    g.textAlign = 'left'
    g.fillText(o.chalk, 250, 152)
    g.restore()
  }
  // the clock
  const cx = 526
  const cy = 118
  oval(g, '#2f4d42', cx, cy, 29)
  oval(g, '#fffdf2', cx, cy, 24.5)
  for (let i = 0; i < 12; i++) oval(g, '#2f4d42', cx + Math.sin((i * Math.PI) / 6) * 20, cy - Math.cos((i * Math.PI) / 6) * 20, i % 3 ? 1.1 : 2)
  const hh = (o.clock / 12) * Math.PI * 2
  const mm = (o.clock % 1) * Math.PI * 2
  line(g, '#1d2f28', 4, cx, cy, cx + Math.sin(hh) * 11, cy - Math.cos(hh) * 11)
  line(g, '#1d2f28', 2.6, cx, cy, cx + Math.sin(mm) * 18, cy - Math.cos(mm) * 18)
  // the door and its keypad
  const d = o.door ?? 0
  const D = DOOR
  g.fillStyle = '#3f6456'
  g.fillRect(D.x - 9, D.y - 9, D.w + 18, D.h + 11)
  if (d > 0.01) {
    g.fillStyle = '#ffe3a3'
    g.fillRect(D.x, D.y, D.w, D.h)
    g.fillStyle = '#e8bf73'
    g.fillRect(D.x, D.y + D.h - 34, D.w, 34)
    between?.()
  }
  const lw = D.w * (1 - d * 0.8)
  const ox = D.x + D.w - lw
  poly(g, d > 0.01 ? '#5d8a78' : '#6b9a87', ox, D.y + d * -5, D.x + D.w, D.y, D.x + D.w, D.y + D.h, ox, D.y + D.h + d * 9)
  if (d < 0.5) {
    round(g, '#cfe6dc', ox + lw * 0.3, D.y + 40, lw * 0.4, 84, 3)
    round(g, '#e9d9a0', ox + 9, D.y + 172, 17 * (1 - d), 8, 4)
  }
  round(g, '#31463e', 538, 286, 22, 34, 3)
  for (let i = 0; i < 9; i++) round(g, '#c8d6ce', 541.5 + (i % 3) * 5.6, 299 + Math.floor(i / 3) * 6, 3.8, 4, 0.6)
  round(g, o.key ? '#8ff0a0' : '#7a5a3a', 542, 290, 14, 5, 1)
  if (!d) between?.()
}
/** Light over everything in the room. */
export function veil(g: G, light: number, warm: number) {
  if (warm > 0) {
    g.fillStyle = `rgb(255 196 104 / ${0.17 * warm})`
    g.fillRect(-400, 0, 1600, 610)
  }
  if (light < 1) {
    g.fillStyle = `rgb(12 42 35 / ${0.86 * (1 - light)})`
    g.fillRect(-400, 0, 1600, 610)
  }
}
/** The way out, k 0 to 1: up, along the wall, his own code, the door. */
export function leaving(g: G, w: Who, k: number, o: RoomOpt) {
  const up = ease(k / 0.12)
  const walk = ease((k - 0.12) / 0.32)
  const type = k > 0.46 && k < 0.6
  const open = ease((k - 0.6) / 0.09) * (1 - ease((k - 0.88) / 0.1))
  const out = ease((k - 0.68) / 0.18)
  const at = (): void => {
    if (k > 0.875) return
    const x = mix(mix(400, 486, walk), 634, out)
    const y = mix(mix(560, 522, walk), 454, out)
    const s = mix(mix(1, 0.9, walk), 0.68, out)
    const steps = walk > 0 && walk < 1 ? k * 95 : out > 0 && out < 1 ? k * 95 : 0
    g.save()
    if (out > 0.55) {
      g.beginPath()
      g.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h + 8)
      g.clip()
    }
    standing(g, w, x, mix(y + 36, y, up), s, steps, { look: 0.9, reach: type ? [68, 348] : undefined })
    g.restore()
  }
  const behind = out > 0.55
  room(g, { ...o, door: open, key: k > 0.55 }, behind ? at : undefined)
  // the chair and the table stay
  chair(g)
  if (!behind) at()
  emptyTable(g)
}
export function emptyTable(g: G) {
  g.save()
  g.translate(400, 0)
  line(g, '#7d8f8a', 8, -140, 398, -146, 556)
  line(g, '#7d8f8a', 8, 140, 398, 146, 556)
  poly(g, '#e7ece6', -150, 360, 150, 360, 170, 388, -170, 388)
  poly(g, '#a9b8b2', -170, 388, 170, 388, 170, 399, -170, 399)
  g.restore()
}
export function chair(g: G) {
  g.save()
  g.translate(400, 0)
  oval(g, 'rgb(20 40 34 / 0.18)', 0, 548, 80, 12)
  round(g, '#71807c', -60, 262, 120, 74, 14)
  line(g, '#5c6a67', 7, -50, 330, -50, 410)
  line(g, '#5c6a67', 7, 50, 330, 50, 410)
  line(g, '#5c6a67', 7, -52, 415, -60, 540)
  line(g, '#5c6a67', 7, 52, 415, 60, 540)
  round(g, '#4d5a57', -60, 408, 120, 13, 6)
  g.restore()
}

/** Whoever shares the booth with you, seen in the glass. 0 shirt, 1 mask, 2 hood and goggles, 3 the whole suit. */
let ghost: HTMLCanvasElement | null = null
export function colleague(out: G, x: number, y: number, k: number, wear: number, talk: number, away: boolean) {
  // drawn whole somewhere else first, so that a reflection is one thin layer and not five
  ghost ??= Object.assign(document.createElement('canvas'), { width: 520, height: 640 })
  const g = ghost.getContext('2d')!
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, 520, 640)
  g.setTransform(2, 0, 0, 2, 260, 190)
  g.save()
  g.rotate(talk * 0.03)
  const D = '#17453a'
  const M = '#2f6d5c'
  const Li = '#cfe9dc'
  // shoulders
  g.fillStyle = wear >= 3 ? '#3f7d6b' : D
  g.beginPath()
  g.moveTo(-112, 210)
  g.quadraticCurveTo(-112, 92, -34, 78)
  g.lineTo(34, 78)
  g.quadraticCurveTo(112, 92, 112, 210)
  g.fill()
  if (wear < 3 && !away) {
    poly(g, Li, -22, 80, 0, 112, 22, 80, 14, 74, -14, 74)
    poly(g, M, -6, 108, 6, 108, 10, 190, 0, 206, -10, 190)
  }
  if (wear >= 2) {
    oval(g, '#3f7d6b', 0, 10, 60, 72)
    if (wear >= 3) round(g, '#3f7d6b', -52, 56, 104, 40, 16)
  } else {
    oval(g, D, 0, 6, 46, 58)
    oval(g, D, -46, 10, 9, 15)
    oval(g, D, 46, 10, 9, 15)
  }
  if (away) {
    // his back: he is busy with the door of the booth
    if (wear < 2) oval(g, '#0f342b', 0, -8, 45, 44)
    else line(g, M, 4, -30, 58, 0, 66, 30, 58)
  } else if (wear >= 3) {
    round(g, Li, -40, -26, 80, 62, 22)
    oval(g, M, 0, 6, 30, 28)
    line(g, '#ffffff', 4, -28, -10, -14, -18)
  } else {
    oval(g, M, 0, 10, 37, 47)
    if (wear < 2) {
      g.fillStyle = D
      g.beginPath()
      g.moveTo(-40, -8)
      g.quadraticCurveTo(-36, -52, 0, -50)
      g.quadraticCurveTo(40, -52, 40, -8)
      g.quadraticCurveTo(20, -26, -40, -8)
      g.fill()
    }
  }
  const blink = wear >= 3 ? D : Li
  if (away) line(g, M, 3, -24, 74, 0, 80, 24, 74)
  else if (wear === 2) {
    round(g, Li, -33, -12, 66, 25, 11)
    oval(g, D, -14, 0, 4.5)
    oval(g, D, 14, 0, 4.5)
  } else for (const d of [-1, 1]) {
    oval(g, blink, d * 14, 2, 5, 4)
    line(g, blink, 3, d * 8, -13 - talk * 3, d * 21, -9 - talk * 3)
  }
  if (away) void 0
  else if (wear >= 1 && wear < 3) {
    poly(g, Li, -30, 18, 0, 12, 30, 18, 25, 46, 0, 58, -25, 46)
    line(g, M, 2.4, -22, 28, 22, 28)
    line(g, M, 2.4, -20, 38, 20, 38)
    line(g, Li, 3, -30, 20, -45, 8)
    line(g, Li, 3, 30, 20, 45, 8)
  } else if (!wear) oval(g, D, 0, 38, 10, 2 + talk * 6)
  else line(g, D, 5, -10, 24, 0, 24 + talk * 3, 10, 24)
  g.restore()
  out.save()
  out.globalAlpha = 0.6
  out.drawImage(ghost, x - 130 * k, y - 95 * k, 260 * k, 320 * k)
  out.restore()
}

// ---------------------------------------------------------------- marks on the glass
export interface Mark { pts: P2[]; /** Second of the recording. */ t: number }
/** A ring around the place somebody tapped, as a hand would draw it. */
export function ring([x, y]: P2, seed: number): P2[] {
  const o: P2[] = []
  const r = 33 + (seed % 5) * 2.4
  for (let i = 0; i <= 30; i++) {
    const a = -1.9 + (i / 30) * 6.9 + seed
    const q = r * (1 + Math.sin(a * 2 + seed) * 0.06 + (i / 30) * 0.12)
    o.push([x + Math.cos(a) * q * 1.12, y + Math.sin(a) * q * 0.94])
  }
  return o
}
/** Blue grease pencil: waxy, with gaps where the glass was too smooth. */
export function wax(g: G, pts: P2[], k = 1, alpha = 1) {
  const n = Math.max(2, Math.ceil(pts.length * k))
  const run = () => {
    g.beginPath()
    for (let i = 0; i < Math.min(n, pts.length); i++) {
      const [x, y] = pts[i]
      if (i && i < pts.length - 1) g.quadraticCurveTo(x, y, (x + pts[i + 1][0]) / 2, (y + pts[i + 1][1]) / 2)
      else g.lineTo(x, y)
    }
    g.stroke()
  }
  g.save()
  g.lineCap = g.lineJoin = 'round'
  g.globalAlpha = 0.9 * alpha
  g.strokeStyle = '#1e46c9'
  g.lineWidth = 7
  run()
  g.globalAlpha = 0.3 * alpha
  g.strokeStyle = '#a9bbf7'
  g.lineWidth = 2.4
  g.setLineDash([17, 5, 31, 3, 9, 11])
  run()
  g.restore()
}
