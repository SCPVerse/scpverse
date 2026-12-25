// SCP-2399: what moves in front of the planet. The order from another galaxy, the satellites of the barrier, the drones.
import { lim, mix, type Pt } from './scp2399-jupiter'
type G = CanvasRenderingContext2D
export const MINT = '#d9fff0'
const NUM = "800 {s}px 'Big Shoulders Stencil', sans-serif"
const noiseAt = (i: number) => { const v = Math.sin(i * 78.233 + 11.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1 }

/**
 * The order: one wave, always from the same side of the sky. Before the satellite it is whole. Behind it, `cov` says how
 * broken it is, and what is broken falls apart on the way down. Whoever has the sound off reads the hiss here.
 */
export function wave(g: G, from: Pt, cross: Pt, to: Pt, cov: number, t: number, u: number, thick: number, a: number) {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1])
  const d: Pt = [(to[0] - from[0]) / L, (to[1] - from[1]) / L]
  const n: Pt = [-d[1], d[0]]
  const at = Math.hypot(cross[0] - from[0], cross[1] - from[1])
  const run = t * 62 * u
  const amp = 7.5 * u
  const len = 25 * u
  /** The rhythm of the sentence: long and short bursts, with breaths. */
  const say = (s: number) => { const q = ((s - run) / (len * 9)) % 1; const k = q < 0 ? q + 1 : q; return 0.22 + 0.78 * lim(Math.min(k, 0.72 - k) * 12) }
  const y = (s: number) => Math.sin(((s - run) / len) * Math.PI * 2) * amp * say(s)
  const line = (s0: number, s1: number, step: number, f: (s: number) => number) => {
    g.beginPath()
    for (let s = s0; s <= s1; s += step) { const o = f(s); g.lineTo(from[0] + d[0] * s + n[0] * o, from[1] + d[1] * s + n[1] * o) }
    g.stroke()
  }
  g.save()
  g.lineJoin = g.lineCap = 'round'
  const both = (f: () => void, k = 1) => {
    // a dark edge, or it would be lost over the cream of the planet
    g.strokeStyle = `rgb(58 14 34 / ${0.5 * a * k})`
    g.lineWidth = thick * 3
    f()
    g.strokeStyle = `rgb(150 255 220 / ${0.13 * a * k})`
    g.lineWidth = thick * 4.4
    f()
    g.strokeStyle = `rgb(228 255 246 / ${a * k})`
    g.lineWidth = thick
    f()
  }
  both(() => line(0, at, 3, y))
  if (cov < 0.98) both(() => line(at, L, 3, (s) => y(s) * (1 - cov * 0.4) + noiseAt(Math.floor(s / 5) + Math.floor(t * 7) * 31) * cov * 16 * u * lim((s - at) / 30)), 1 - cov)
  if (cov > 0.02) {
    // in pieces: each keeps falling, none of them in line with the next
    const far = Math.min(L - at, 210 * u)
    for (let i = 0; i < 44; i++) {
      const s = ((i * 47.3 * u + run * 0.8) % far + far) % far
      const k = s / far
      const o = noiseAt(i) * (8 + 46 * k) * u
      const b = (1 - k) * cov * a
      const x = from[0] + d[0] * (at + s) + n[0] * o, yy = from[1] + d[1] * (at + s) + n[1] * o
      const r = noiseAt(i + 9) * 3, z = (3 + 4 * Math.abs(noiseAt(i + 5))) * u
      g.beginPath()
      g.moveTo(x - Math.cos(r) * z, yy - Math.sin(r) * z)
      g.lineTo(x + noiseAt(i + 2) * z, yy + noiseAt(i + 3) * z)
      g.lineTo(x + Math.cos(r) * z, yy + Math.sin(r) * z)
      g.strokeStyle = `rgb(58 14 34 / ${0.55 * b})`
      g.lineWidth = thick * 2.4
      g.stroke()
      g.strokeStyle = `rgb(228 255 246 / ${b})`
      g.lineWidth = thick * 0.8
      g.stroke()
    }
  }
  g.restore()
}

export interface Sat { n: number; a: number; to: number; lo: number; hi: number; alive: number; power: number; held: number; other: number; lead: number; way: number }
/** `an`: which way is up for it. `reach`: how wide it jams. */
export function satellite(g: G, p: Pt, an: number, s: Sat, u: number, reach: number, cov: number, t: number, calm: boolean) {
  const { alive, power } = s
  g.save()
  g.translate(p[0], p[1])
  g.rotate(an)
  if (alive > 0.02) {
    // how far its noise goes: that much of the line it can stop
    const r = reach * (0.55 + 0.45 * power)
    const q = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r)
    q.addColorStop(0, `rgb(217 255 240 / ${(0.12 + cov * 0.16) * power * alive})`)
    q.addColorStop(0.86, `rgb(217 255 240 / ${(0.07 + cov * 0.1) * power * alive})`)
    q.addColorStop(1, 'rgb(217 255 240 / 0)')
    g.fillStyle = q
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.fill()
    g.fillStyle = MINT
    const slow = calm ? 0 : t * 0.5
    for (let i = 0; i < 46; i++) {
      const w = i * 2.4 + (i % 2 ? slow : -slow) * (0.6 + (i % 5) * 0.2), z = r * (0.3 + 0.66 * Math.abs(noiseAt(i)))
      g.globalAlpha = (0.2 + cov * 0.6) * power * alive * (0.4 + 0.6 * Math.abs(noiseAt(i + 3)))
      g.fillRect(Math.cos(w) * z - 1, Math.sin(w) * z - 1, 2 * Math.max(0.8, u), 2 * Math.max(0.8, u))
    }
    g.globalAlpha = 1
  }
  for (const [k, c, w] of [[s.held, '#fff6e2', 0], [s.other, '#ffc35c', 7 * u]] as const) if (k > 0.02) {
    g.strokeStyle = c
    g.globalAlpha = k
    g.lineWidth = 2.4
    g.beginPath()
    g.arc(0, 0, reach + 5 * u + w, 0, 7)
    g.stroke()
    g.globalAlpha = 1
  }
  if (s.lead > 0.02) {
    // it only runs along the orbit
    const o = calm ? 0 : Math.sin(t * 2.6) * 4 * u
    g.globalAlpha = s.lead
    g.strokeStyle = '#fff6e2'
    g.lineWidth = 3.4 * Math.max(0.8, u)
    g.lineCap = g.lineJoin = 'round'
    for (const k of [s.way]) {
      const x = k * (reach + 14 * u + o)
      g.beginPath()
      g.moveTo(x, -9 * u)
      g.lineTo(x + k * 9 * u, 0)
      g.lineTo(x, 9 * u)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  if (alive > 0.02 || s.n !== 45) {
    g.globalAlpha = s.n === 45 ? alive : 1
    g.scale(u, u)
    const dim = power < 0.5 ? 0.55 : 1
    const c = (r: number, q: number, b: number) => `rgb(${r * dim} ${q * dim} ${b * dim})`
    for (const k of [-1, 1]) {
      g.fillStyle = c(120, 92, 74)
      g.fillRect(k * 13 - 2, -2, 8, 4)
      g.fillStyle = c(58, 44, 78)
      g.fillRect(k > 0 ? 18 : -46, -11, 28, 22)
      g.fillStyle = c(104, 84, 132)
      for (let i = 0; i < 3; i++) g.fillRect((k > 0 ? 19.5 : -44.5) + i * 9, -9.5, 7, 19)
    }
    g.fillStyle = c(250, 240, 218)
    g.beginPath()
    g.roundRect(-14, -16, 28, 32, 3)
    g.fill()
    g.fillStyle = c(214, 190, 156)
    g.fillRect(6, -16, 8, 32)
    // the dish looks away from the planet
    g.fillStyle = c(255, 250, 236)
    g.beginPath()
    g.ellipse(0, -21, 13, 5, 0, 0, 7)
    g.fill()
    g.fillStyle = c(190, 160, 130)
    g.beginPath()
    g.ellipse(0, -22, 9.5, 3, 0, 0, 7)
    g.fill()
    g.fillStyle = power > 0.5 ? '#2f1722' : '#d8bfa0'
    g.font = NUM.replace('{s}', '19')
    g.textAlign = 'center'
    g.fillText(String(s.n), -1, 7)
  }
  g.restore()
}

/** The place where 45 was. */
export function gap(g: G, p: Pt, an: number, u: number, a: number) {
  g.save()
  g.translate(p[0], p[1])
  g.rotate(an)
  g.globalAlpha = a
  g.strokeStyle = '#ffd9a8'
  g.lineWidth = 1.6
  g.setLineDash([5, 5])
  g.strokeRect(-15 * u, -17 * u, 30 * u, 34 * u)
  g.setLineDash([])
  g.fillStyle = '#ffd9a8'
  g.font = NUM.replace('{s}', String(Math.max(15, 20 * u)))
  g.textAlign = 'center'
  g.fillText('45', 0, 7 * u)
  g.lineWidth = 2.4
  g.beginPath()
  g.moveTo(-13 * u, 8 * u)
  g.lineTo(13 * u, -9 * u)
  g.stroke()
  g.restore()
}

export interface Drone { from: Pt; bend: number; k: number; v: number; load: 0 | 1 | 2; seed: number; face: number; stop: number }
export function drone(g: G, p: Pt, an: number, z: number, d: Drone, t: number, a: number) {
  g.save()
  g.translate(p[0], p[1])
  g.scale(z, z)
  g.globalAlpha = a
  g.rotate(an)
  g.lineCap = 'round'
  // eight arms, trailing
  for (let i = 0; i < 8; i++) {
    const o = (i - 3.5) * 2.5
    const w = Math.sin(t * 2.2 * (1 - d.stop) + i * 0.9 + d.seed) * 4
    g.strokeStyle = i % 2 ? '#3a1f2c' : '#63394a'
    g.lineWidth = 2.1
    g.beginPath()
    g.moveTo(-3, o * 0.55)
    g.bezierCurveTo(-11, o * 1.2, -17, o * 1.5 + w, mix(-27, -20, d.stop) - (i % 3) * 3, o * 1.7 + w * 1.4)
    g.stroke()
  }
  if (d.load) {
    g.strokeStyle = '#8b6a58'
    g.fillStyle = '#c2a084'
    g.lineWidth = 2.4
    if (d.load === 2) {
      // part of an antenna
      g.beginPath()
      g.moveTo(-42, -13)
      g.quadraticCurveTo(-27, 0, -42, 13)
      g.closePath()
      g.fill()
      g.beginPath()
      g.moveTo(-34, 0)
      g.lineTo(-49, 0)
      g.moveTo(-26, -5)
      g.lineTo(-22, -9)
      g.stroke()
    } else {
      g.beginPath()
      g.moveTo(-36, -6)
      g.lineTo(-24, -8)
      g.lineTo(-22, 5)
      g.lineTo(-31, 8)
      g.closePath()
      g.fill()
    }
  }
  g.fillStyle = '#341a27'
  g.beginPath()
  g.ellipse(2, 0, 10, 7.6, 0, 0, 7)
  g.fill()
  g.strokeStyle = 'rgb(255 205 160 / 0.8)'
  g.lineWidth = 1.3
  g.beginPath()
  g.ellipse(2, 0, 10, 7.6, 0, -2.7, -0.5)
  g.stroke()
  g.fillStyle = d.stop > 0.5 ? '#fff1c4' : '#ffae4a'
  g.beginPath()
  g.arc(7, 0, 2.3 + d.stop, 0, 7)
  g.fill()
  g.restore()
}
