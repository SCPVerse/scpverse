// SCP-2264, the city: a palace cut out of one block, seen from the side, with a floor on each of its four walls. Down is
// always away from the middle, so the way round it is a ring: whoever walks up a corner has the next wall for a floor.
// Units: the middle is (0, 0), the floors are 88 away, a person is 28 tall.
import { BONE, ease, INK, LORDS, RED, rnd, SUN, TAU, type G } from './scp2264-folk'

export const R = 88
const CR = 40
const HALF = R - CR
export const SEG = HALF * 2
const ARC = (Math.PI / 2) * CR
/** From one side to the next, and all the way round. */
export const Q = SEG + ARC
export const LOOP = Q * 4
export const CLOTH_T = 0
export const DOOR_T = 35
/** Where the first pair of each side dances. */
export const PAIR_T = -17
export const PAL = 27
/** 0 white, 1 yellow, 2 red, 3 black: the side its floor belongs to. */
export const TINT = [BONE, SUN, RED, INK]

export interface Spot { x: number; y: number; a: number }
export const wrap = (s: number) => ((s % LOOP) + LOOP) % LOOP
/** Where a step of the ring is, and which way its down leans (0 at the bottom, a quarter turn for each side). */
export function at(s: number, lift = 0): Spot {
  const w = wrap(s)
  const i = Math.floor(w / Q)
  const t = w - i * Q
  const b = t < SEG ? 0 : (t - SEG) / CR
  const r = CR - lift
  const x = t < SEG ? t - HALF : HALF + Math.sin(b) * r
  const y = t < SEG ? R - lift : HALF + Math.cos(b) * r
  const [c, d] = [[1, 0], [0, -1], [-1, 0], [0, 1]][i]
  return { x: x * c - y * d, y: x * d + y * c, a: i * (Math.PI / 2) + b }
}
/** The step of side `i`, `t` units from its middle. */
export const step = (i: number, t: number) => i * Q + HALF + t
export const sideOf = (s: number) => Math.floor(wrap(s + ARC / 2) / Q) % 4
/** The shortest way from one step to another. */
export const way = (a: number, b: number) => {
  const d = wrap(b - a)
  return d > LOOP / 2 ? d - LOOP : d
}
/** The nearest step of the ring to a point, no more than a side and a half away. */
export function near(x: number, y: number, from: number) {
  let [best, s] = [1e9, from]
  for (let d = -Q * 1.5; d <= Q * 1.5; d += 3) {
    const p = at(from + d)
    const e = Math.hypot(p.x - x, p.y - y)
    if (e < best) (best = e), (s = from + d)
  }
  return s
}

const ring = (g: G, r: number) => {
  const c = CR + r - R
  g.beginPath()
  g.roundRect(-r, -r, r * 2, r * 2, Math.max(0, c))
}
export const well = (g: G) => ring(g, R)
const ln = (g: G, w: number, c = INK) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.stroke()
}
const arch = (g: G, x: number, y: number, w: number, h: number) => {
  g.beginPath()
  g.moveTo(x - w / 2, y)
  g.lineTo(x - w / 2, y - h + w / 2)
  g.arc(x, y - h + w / 2, w / 2, Math.PI, 0)
  g.lineTo(x + w / 2, y)
  g.closePath()
}
/** A spiral of the city's writing. */
export const spiral = (g: G, x: number, y: number, r: number, turns: number, from: number, k = 1, dir = 1) => {
  g.beginPath()
  const n = Math.ceil(turns * 14)
  for (let i = Math.floor(n * (1 - k)); i <= n; i++) {
    const a = from + (i / n) * turns * TAU * dir
    const q = r * Math.pow(i / n, 0.85)
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
  }
}

/** A window of the block, its sill at 0, 0. */
function pane(g: G, lit: number) {
  arch(g, 0, 0, 13, 23)
  g.fillStyle = INK
  g.fill()
  arch(g, 0, 0, 10, 21)
  g.fillStyle = lit < 0.42 ? SUN : lit < 0.6 ? RED : INK
  g.fill()
  if (lit < 0.6) {
    // somebody is at it
    const x = (lit - 0.3) * 6
    g.fillStyle = INK
    g.beginPath()
    g.ellipse(x, -9.6, 1.9, 2.5, 0, 0, TAU)
    g.fill()
    g.beginPath()
    g.moveTo(x - 3.6, 0)
    g.quadraticCurveTo(x, -12, x + 3.6, 0)
    g.fill()
  }
  g.beginPath()
  g.moveTo(-9, 1.6)
  g.lineTo(9, 1.6)
  ln(g, 1.1)
  // cut lines, on the side away from the light
  g.beginPath()
  for (let q = 0; q < 4; q++) (g.moveTo(7.6, -3 - q * 3.4), g.lineTo(10.4 - q * 0.4, -5 - q * 3.4))
  ln(g, 0.4)
}

/** Everything in the city that does not move, for one side, with that side below. */
function side(g: G, i: number, ext: number) {
  const c = TINT[i]
  // windows, all the way down the block and round its corners: the same stone goes on
  for (let row = 0; R + 74 + row * 34 < ext * 1.25; row++) {
    const y = R + 78 + row * 34
    const rc = CR + y - R
    const n = Math.round((rc * Math.PI) / 2 / 25)
    for (let j = -2; j < 2 + n; j++) {
      g.save()
      if (j < 2) g.translate(j * 24 + 12, y)
      else {
        const a = ((j - 1.5) / n) * (Math.PI / 2)
        g.translate(HALF + Math.sin(a) * rc, HALF + Math.cos(a) * rc)
        g.rotate(-a)
      }
      pane(g, rnd(i * 97 + row * 31 + j + 9))
      g.restore()
    }
  }
  // the balustrade behind the dancers
  const t0 = -HALF - 6, t1 = HALF + 6
  for (let x = t0; x <= t1; x += 6) {
    g.beginPath()
    g.moveTo(x - 1, R)
    g.bezierCurveTo(x - 2.8, R - 3, x - 0.4, R - 5, x - 1, R - 8)
    g.lineTo(x + 1, R - 8)
    g.bezierCurveTo(x + 0.4, R - 5, x + 2.8, R - 3, x + 1, R)
    g.closePath()
    g.fillStyle = BONE
    g.fill()
    ln(g, 0.5)
  }
  g.fillStyle = i === 3 ? BONE : c === SUN ? RED : c
  g.fillRect(t0 - 3, R - 10.4, t1 - t0 + 6, 2.6)
  g.strokeStyle = INK
  g.lineWidth = 0.6
  g.strokeRect(t0 - 3, R - 10.4, t1 - t0 + 6, 2.6)
  // the door frame
  const x = DOOR_T
  g.fillStyle = i === 3 ? BONE : c
  g.beginPath()
  g.moveTo(x - 12, R)
  g.lineTo(x - 12, R - 36)
  g.lineTo(x - 14, R - 38)
  g.lineTo(x, R - 48)
  g.lineTo(x + 14, R - 38)
  g.lineTo(x + 12, R - 36)
  g.lineTo(x + 12, R)
  g.closePath()
  g.fill()
  ln(g, 0.9)
  g.beginPath()
  g.moveTo(x - 12, R - 36)
  g.lineTo(x + 12, R - 36)
  for (let q = 0; q < 7; q++) (g.moveTo(x + 9.5, R - 3 - q * 4), g.lineTo(x + 11.6, R - 4.8 - q * 4))
  ln(g, 0.45)
  spiral(g, x, R - 40.8, 2.7, 2.2, 0.6 + i)
  ln(g, 0.7)
  // a moon, a star, a moon, along the block
  for (let j = -5; j <= 5; j++) {
    const mx = j * 13
    g.beginPath()
    if (j % 2) {
      for (let q = 0; q < 12; q++) g.lineTo(mx + Math.cos((q / 12) * TAU) * (q % 2 ? 1 : 2.8), R + 42.5 + Math.sin((q / 12) * TAU) * (q % 2 ? 1 : 2.8))
    } else {
      g.arc(mx, R + 42.5, 2.5, 0.75, TAU - 0.75)
      g.quadraticCurveTo(mx - 1.2, R + 42.5, mx + Math.cos(0.75) * 2.5, R + 42.5 + Math.sin(0.75) * 2.5)
    }
    g.fillStyle = INK
    g.fill()
  }
}

/** The palace in the middle, one front for each side. Nobody comes out of it. */
function front(g: G, i: number) {
  const c = TINT[i]
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(PAL, PAL)
  g.lineTo(-PAL, PAL)
  g.closePath()
  g.fillStyle = BONE
  g.fill()
  ln(g, 0.7)
  arch(g, 0, PAL, 15, 24)
  g.fillStyle = INK
  g.fill()
  arch(g, 0, PAL, 11.5, 21.6)
  g.fillStyle = i === 3 ? INK : i === 1 ? RED : SUN
  g.fill()
  ln(g, 0.5)
  if (!LORDS[i]) {
    // the fourth place is kept, and empty
    g.beginPath()
    g.moveTo(-5.7, PAL - 15.8)
    g.quadraticCurveTo(-1, PAL - 9, 0, PAL - 15)
    g.quadraticCurveTo(1, PAL - 9, 5.7, PAL - 15.8)
    ln(g, 0.6, BONE)
    g.beginPath()
    g.moveTo(-3, PAL)
    g.lineTo(-3, PAL - 9)
    g.lineTo(3, PAL - 9)
    g.lineTo(3, PAL)
    g.moveTo(-3, PAL - 4)
    g.lineTo(3, PAL - 4)
    ln(g, 0.7, BONE)
  }
  for (const s of [-1, 1]) {
    arch(g, s * 15.5, PAL - 2, 6, 10)
    g.fillStyle = INK
    g.fill()
    g.beginPath()
    for (let q = 0; q < 4; q++) (g.moveTo(s * 9.6, PAL - 3 - q * 2.6), g.lineTo(s * 11.6, PAL - 4.4 - q * 2.6))
    ln(g, 0.4)
  }
  // the balcony
  g.fillStyle = i === 3 ? BONE : c
  g.fillRect(-PAL - 2, PAL, PAL * 2 + 4, 3.4)
  g.strokeStyle = INK
  g.lineWidth = 0.7
  g.strokeRect(-PAL - 2, PAL, PAL * 2 + 4, 3.4)
  g.beginPath()
  for (let x = -PAL + 2; x < PAL; x += 4.5) g.moveTo(x + 2, PAL + 3.4), g.arc(x, PAL + 3.4, 2, 0, Math.PI)
  g.fillStyle = BONE
  g.fill()
  ln(g, 0.5)
}

/** Steps from the palace to the corner. Both faces are steps: each belongs to the people of one side. */
export const N = 8
const S0 = 30
export const TREAD = 5.4
export function flight(g: G) {
  g.beginPath()
  g.moveTo(S0, S0)
  for (let j = 0; j < N; j++) (g.lineTo(S0 + (j + 1) * TREAD, S0 + j * TREAD), g.lineTo(S0 + (j + 1) * TREAD, S0 + (j + 1) * TREAD))
  for (let j = N; j > 0; j--) (g.lineTo(S0 + j * TREAD - 6, S0 + j * TREAD + 6), g.lineTo(S0 + (j - 1) * TREAD - 6, S0 + j * TREAD + 6))
  g.lineTo(S0 - 6, S0 + 6)
  g.closePath()
  g.fillStyle = BONE
  g.fill()
  ln(g, 0.9)
  g.beginPath()
  for (let j = 0; j < N; j++) {
    const v = S0 + j * TREAD
    g.moveTo(v + TREAD, v)
    g.lineTo(v + TREAD - 5.6, v + 5.6)
    for (let q = 1; q < 4; q++) (g.moveTo(v + TREAD - q * 1.2, v + 1.4), g.lineTo(v + TREAD - q * 1.2 - 2.6, v + 4))
  }
  ln(g, 0.4)
}
/** A walker on a flight, `q` steps down it. `under` walks on the other face. */
export const onFlight = (q: number, under: boolean) => {
  const j = Math.floor(q)
  const f = q - j
  const a = S0 + (j + f) * TREAD + TREAD / 2
  const b = S0 + (j + ease((f - 0.45) / 0.55)) * TREAD
  return under ? { x: b - 6, y: a + 6 + TREAD / 2 } : { x: a, y: b }
}

const sheet = (px: number, ext: number): [HTMLCanvasElement, G] => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = Math.ceil(ext * 2 * px)
  const g = cv.getContext('2d')!
  g.setTransform(px, 0, 0, px, cv.width / 2, cv.height / 2)
  g.lineJoin = 'round'
  return [cv, g]
}
const four = (g: G, f: (i: number) => void) => {
  for (let i = 0; i < 4; i++) {
    g.save()
    g.rotate((-i * Math.PI) / 2)
    f(i)
    g.restore()
  }
}
/** How far the sheet of the middle goes. */
export const MID = 78
/** The palace and its stairs, which hang in the middle, behind everybody. */
export function middle(px: number): HTMLCanvasElement {
  const [cv, g] = sheet(px, MID)
  four(g, () => flight(g))
  four(g, (i) => front(g, i))
  // one star with a hole in it
  g.beginPath()
  for (let i = 0; i < 16; i++) g.lineTo(Math.cos((i / 16) * TAU) * (i % 2 ? 3.6 : 9), Math.sin((i / 16) * TAU) * (i % 2 ? 3.6 : 9))
  g.closePath()
  g.fillStyle = INK
  g.fill()
  g.beginPath()
  g.arc(0, 0, 2, 0, TAU)
  g.fillStyle = SUN
  g.fill()
  return cv
}
/** The block and its floors, on one sheet that turns as a whole. */
export function carve(px: number, ext: number): HTMLCanvasElement {
  const [cv, g] = sheet(px, ext)
  g.fillStyle = BONE
  g.beginPath()
  g.rect(-ext, -ext, ext * 2, ext * 2)
  g.roundRect(-R, -R, R * 2, R * 2, CR)
  g.fill('evenodd')
  four(g, (i) => side(g, i, ext))
  // the floor goes round without a seam: two rows of tiles, and steps in the corners
  ring(g, R + 5)
  ln(g, 10, BONE)
  four(g, (i) => {
    const c = TINT[i]
    for (let row = 0; row < 2; row++)
      for (let j = 0; j < 16; j++) {
        g.fillStyle = (j + row) % 2 ? INK : c === INK ? BONE : c
        g.fillRect(-HALF + j * 6, R + row * 5, 6, 5)
      }
    g.beginPath()
    for (let j = 0; j <= 13; j++) {
      const a = (j / 13) * (Math.PI / 2)
      g.moveTo(HALF + Math.sin(a) * CR, HALF + Math.cos(a) * CR)
      g.lineTo(HALF + Math.sin(a) * (CR + 10), HALF + Math.cos(a) * (CR + 10))
    }
    ln(g, 0.7)
    g.beginPath()
    for (let j = 0; j < 39; j++) {
      if (j % 3 === 2) continue
      const a = ((j + 0.6) / 39) * (Math.PI / 2)
      g.moveTo(HALF + Math.sin(a) * (CR + 5), HALF + Math.cos(a) * (CR + 5))
      g.lineTo(HALF + Math.sin(a) * (CR + 9.4), HALF + Math.cos(a) * (CR + 9.4))
    }
    ln(g, 0.35)
  })
  for (const [r, w] of [[R, 1.1], [R + 10, 1.1], [R + 12.6, 0.5], [R + 48, 0.5], [R + 50, 1], [R + 84, 0.5], [R + 86, 1], [R + 118, 0.5], [R + 120, 1]] as const) {
    ring(g, r)
    ln(g, w)
  }
  return cv
}

/** Yellow, with black stars that match no constellation; and the sea, level for whoever is looking. */
export function sky(g: G, w: number, h: number, sea: number, u: number, t: number) {
  g.fillStyle = SUN
  g.fillRect(0, 0, w, h)
  g.fillStyle = INK
  const n = Math.round(Math.min(46, (w * h) / 16000 + 14))
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i) * 1.1 + t * 0.0016 * (0.5 + rnd(i + 40))) % 1.1) * w - 0.05 * w
    const y = rnd(i + 80) * sea * 0.96
    const r = u * (0.7 + rnd(i + 120) * rnd(i + 121) * 3.4)
    const p = 4 + Math.floor(rnd(i + 160) * 4)
    const a0 = rnd(i + 200) * 3 + t * 0.02
    g.beginPath()
    for (let j = 0; j < p * 2; j++) {
      const a = a0 + (j / (p * 2)) * TAU
      const q = j % 2 ? r * 0.3 : r * (0.8 + rnd(i * 9 + j) * 0.6)
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
    }
    g.fill()
  }
  // thick, slow, black
  g.beginPath()
  g.moveTo(0, h)
  for (let x = 0; x <= w + 24; x += 24) g.lineTo(x, sea + Math.sin(x * 0.006 + t * 0.32) * u * 1.1 + Math.sin(x * 0.017 - t * 0.2) * u * 0.5)
  g.lineTo(w + 24, h)
  g.closePath()
  g.fill()
  g.lineCap = 'round'
  for (let i = 0; i < 16; i++) {
    const x = ((rnd(i + 300) + t * 0.004) % 1) * w
    const y = sea + u * (3.4 + rnd(i + 330) * 24)
    const l = u * (5 + rnd(i + 360) * 16)
    g.beginPath()
    g.moveTo(x - l, y)
    g.quadraticCurveTo(x, y + Math.sin(t * 0.4 + i) * u * 1.4, x + l, y)
    g.strokeStyle = i % 4 ? BONE : SUN
    g.lineWidth = u * 0.35
    g.stroke()
  }
}

/** The leaf of a door of the city, open by `k`: behind it, the only blue there is, the tower. */
export function leaf(g: G, i: number, k: number, lock: boolean) {
  const x = DOOR_T
  arch(g, x, R, 17, 33)
  g.fillStyle = INK
  g.fill()
  g.save()
  arch(g, x, R, 15, 32)
  g.clip()
  if (k > 0) {
    // other light, from another place
    g.fillStyle = lock ? INK : '#7fa3b8'
    g.fillRect(x - 9, R - 34, 18, 34)
    if (!lock) {
      g.fillStyle = '#3d5a6c'
      g.fillRect(x - 9, R - 6, 18, 6)
      g.strokeStyle = '#55768a'
      g.lineWidth = 0.6
      g.beginPath()
      for (let r = 0; r < 6; r++) {
        g.moveTo(x - 9, R - 6 - r * 5)
        g.lineTo(x + 9, R - 6 - r * 5)
        for (let q = 0; q < 3; q++) (g.moveTo(x - 7 + q * 7 + (r % 2) * 3, R - 6 - r * 5), g.lineTo(x - 7 + q * 7 + (r % 2) * 3, R - 11 - r * 5))
      }
      g.stroke()
      g.fillStyle = '#e8f3f7'
      g.beginPath()
      g.arc(x + 3, R - 22, 2.2, 0, TAU)
      g.fill()
    }
  }
  const w = 16 * (1 - k * 0.86)
  g.fillStyle = i === 3 ? BONE : i === 2 ? INK : RED
  g.fillRect(x - 8, R - 34, w, 34)
  g.strokeStyle = i === 2 ? BONE : INK
  g.lineWidth = 0.6
  g.beginPath()
  for (const q of [0.22, 0.78]) g.rect(x - 8 + w * (q - 0.16), R - 14, w * 0.32, 11), g.rect(x - 8 + w * (q - 0.16), R - 28, w * 0.32, 11)
  g.stroke()
  g.beginPath()
  g.arc(x - 8 + w * 0.88, R - 15.6, 0.9, 0, TAU)
  g.fillStyle = SUN
  g.fill()
  g.restore()
  if (!k && !lock) {
    // it shows under the door before it opens
    g.fillStyle = '#7fa3b8'
    g.fillRect(x - 7.4, R - 1.1, 14.8, 1.1)
  }
}
