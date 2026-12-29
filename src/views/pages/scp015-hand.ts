// SCP-015: the visitor’s own hand, bare or with the wrench, the hand inside the glass, and what comes out of a burst pipe.
import { INK, lim, mix, seed, type G, type Pt } from './scp015-pipes'

const SKIN = '#b9784f'
const SKIN2 = '#d39a6d'
const LINE = '#4a2415'
export const SLEEVE = '#e2674a'
type F = [number, number, number, number, number]
const OPEN: F[] = [[-18, -22, -27, -66, 15], [-4.5, -26, -7, -80, 15.500], [10, -24, 14, -73, 14.5], [23, -16, 33, -53, 12.5]]
const shape = (g: G, c: string, more: number, thumb: number, wrist = true) => {
  g.strokeStyle = c
  g.fillStyle = c
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (const [a, b, d, e, w] of OPEN) (g.beginPath(), g.moveTo(a, b + 12), g.lineTo(d, e), (g.lineWidth = w + more), g.stroke())
  g.beginPath(); g.moveTo(-14, 22); g.quadraticCurveTo(-34, 8, -47 - thumb, -17); g.lineWidth = 16 + more; g.stroke()
  g.beginPath(); g.moveTo(-21, -20); g.quadraticCurveTo(2, -31, 25, -14); g.quadraticCurveTo(31, 12, 19, 34); g.quadraticCurveTo(0, 42, -17, 34); g.quadraticCurveTo(-29, 8, -21, -20)
  g.closePath(); g.lineWidth = more + 4; g.stroke(); g.fill()
  if (wrist) (g.beginPath(), g.moveTo(1, 26), g.lineTo(2, 62), (g.lineWidth = 34 + more), g.stroke())
}
/** The arm comes from outside the picture; the wrist is where the hand says. */
function arm(g: G, x: number, y: number, k: number, from: Pt) {
  const [wx, wy] = [x, y + 58 * k]
  const an = Math.atan2(from[1] - wy, from[0] - wx)
  const l = Math.hypot(from[0] - wx, from[1] - wy) + 40
  g.save()
  g.translate(wx, wy)
  g.rotate(an)
  const [a, b] = [25 * k, 50 * k]
  for (const [c, o] of [[INK, 3], [SLEEVE, 0]] as const) (g.fillStyle = c), g.beginPath(), g.moveTo(-2 - o, -a - o), g.lineTo(l, -b - o), g.lineTo(l, b + o), g.lineTo(-2 - o, a + o), g.closePath(), g.fill()
  g.fillStyle = '#b9462f'
  g.beginPath(); g.moveTo(14 * k, a * 0.3); g.lineTo(l, b * 0.3); g.lineTo(l, b); g.lineTo(14 * k, a * 1.06); g.fill()
  g.fillStyle = INK; g.beginPath(); g.roundRect(-9 * k, -a - 5 * k, 21 * k, a * 2 + 10 * k, 5 * k); g.fill()
  g.fillStyle = '#fbf0d6'; g.beginPath(); g.roundRect(-6 * k, -a - 2 * k, 15 * k, a * 2 + 4 * k, 3 * k); g.fill()
  g.restore()
}
/** `down`: 0 near the pipe, 1 flat on it. */
export function hand(g: G, x: number, y: number, k: number, from: Pt, down: number) {
  const z = k * mix(1.1, 1, down)
  if (down < 1) {
    g.save(); g.globalAlpha = 0.22 * (1 - down); g.translate(x + 16 * k, y + 22 * k); g.scale(z, z); shape(g, '#0e211d', 4, 0); g.restore()
  }
  arm(g, x, y, z, from)
  g.save()
  g.translate(x, y)
  g.scale(z, z)
  shape(g, LINE, 6, down * 3)
  shape(g, SKIN, 0, down * 3)
  g.save(); g.translate(-2.5, -2); g.scale(0.97, 0.98)
  g.strokeStyle = SKIN2; g.lineCap = 'round'
  for (const [a, b, d, e, w] of OPEN) (g.beginPath(), g.moveTo(a, b + 6), g.lineTo(d, e), (g.lineWidth = w * 0.5), g.stroke())
  g.beginPath(); g.moveTo(-10, 2); g.lineTo(-6, 20); g.lineWidth = 19; g.stroke()
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(-45 - down * 3, -16); g.lineWidth = 8; g.stroke()
  g.restore()
  g.strokeStyle = 'rgb(74 36 21 / 0.55)'; g.lineWidth = 2
  for (const [a, b, d, e, w] of OPEN) {
    const m: Pt = [mix(a, d, 0.5), mix(b, e, 0.5)]
    g.beginPath(); g.moveTo(m[0] - w * 0.26, m[1] - 1.5); g.lineTo(m[0] + w * 0.26, m[1] + 0.5); g.moveTo(m[0] - w * 0.24, m[1] + 3); g.lineTo(m[0] + w * 0.24, m[1] + 4.5); g.stroke()
  }
  g.fillStyle = '#f0cdb0'
  for (const [a, b, d, e, w] of OPEN) (g.save(), g.translate(d, e), g.rotate(Math.atan2(e - b, d - a) + Math.PI / 2), g.beginPath(), g.roundRect(-w * 0.28, -w * 0.38, w * 0.56, w * 0.62, 3), g.fill(), g.restore())
  g.restore()
}
/** With the eyes shut the hand is only its own warmth: a thin line, so that what it feels shows through. */
export function warm(g: G, x: number, y: number, k: number, al = 1) {
  g.save()
  g.globalAlpha = al
  g.translate(x, y)
  g.scale(k, k)
  g.lineCap = 'round'
  g.strokeStyle = 'rgb(255 214 170 / 0.95)'
  g.lineWidth = 2.6 / k
  const c = new Path2D()
  for (const [a, b, d, e, w] of OPEN) {
    const an = Math.atan2(e - b, d - a)
    const [nx, ny] = [-Math.sin(an) * w * 0.5, Math.cos(an) * w * 0.5]
    c.moveTo(a - nx, b - ny); c.lineTo(d - nx, e - ny); c.arc(d, e, w / 2, an - Math.PI / 2, an + Math.PI / 2); c.lineTo(a + nx, b + ny)
  }
  c.moveTo(-26, -14); c.quadraticCurveTo(-34, -10, -43, -24); c.quadraticCurveTo(-53, -29, -56, -17); c.quadraticCurveTo(-44, 10, -19, 32)
  c.moveTo(30, -12); c.quadraticCurveTo(32, 12, 20, 34)
  g.stroke(c)
  g.restore()
}
/** The palm on the other side of the glass. It fades in from the fog, and its line is never sharp. */
export function other(g: G, x: number, y: number, k: number, al: number, wave = 0) {
  if (al <= 0) return
  g.save()
  g.translate(x, y)
  g.rotate(wave)
  g.scale(k, k)
  // an arm, going back into the fog
  g.globalAlpha = al
  const f = g.createLinearGradient(0, 20, 14, 122)
  f.addColorStop(0, 'rgb(240 211 189 / 0.6)'); f.addColorStop(1, 'rgb(240 211 189 / 0)')
  g.fillStyle = f
  g.beginPath(); g.moveTo(-17, 24); g.lineTo(-14, 124); g.lineTo(34, 124); g.lineTo(21, 24); g.fill()
  for (const [c, more, a] of [['#7fb3a8', 26, 0.2], ['#5e948b', 14, 0.24], ['#f0d3bd', 3, 0.75], ['#fbeadb', -3, 0.7]] as const) (g.globalAlpha = al * a), shape(g, c, more, 0, false)
  // where the skin is pressed flat
  g.globalAlpha = al * 0.55
  g.fillStyle = '#e8a68e'
  for (const [, , d, e, w] of OPEN) (g.beginPath(), g.ellipse(d, e + 3, w * 0.36, w * 0.5, 0, 0, 7), g.fill())
  g.beginPath(); g.ellipse(-10, 18, 11, 14, 0.3, 0, 7); g.fill()
  g.beginPath(); g.ellipse(17, 17, 8, 14, -0.2, 0, 7); g.fill()
  g.restore()
}
/** A plain old wrench, jaw up. The hand holds it at 0, 0. */
export function wrench(g: G, x: number, y: number, k: number, turn = 0) {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.scale(k, k)
  const p = new Path2D('M-9 62Q-11 74 0 75Q11 74 9 62L7 -52Q24 -58 27 -78L24 -99L9 -92V-76L-3 -70L-12 -80L-10 -100Q-31 -94 -29 -74Q-26 -57 -7 -52z')
  g.lineJoin = 'round'
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke(p)
  g.fillStyle = '#8f9da0'; g.fill(p)
  g.fillStyle = '#d3dcda'; g.fill(new Path2D('M-5 58L-3 -56Q-22 -60 -24 -78Q-24 -88 -15 -93L-17 -78L-4 -64L2 -56L1 58z'))
  g.fillStyle = INK; g.fill(new Path2D('M0 60a3.500 3.500 0 1 0 0.100 0z'))
  g.restore()
}
/** The hand shut round it. */
export function fist(g: G, x: number, y: number, k: number, from: Pt, turn: number) {
  arm(g, x, y, k, from)
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.lineCap = 'round'
  const seg = (c: string, more: number) => {
    g.strokeStyle = c; g.fillStyle = c
    g.beginPath(); g.moveTo(2, 30); g.lineTo(2, 62); g.lineWidth = 34 + more; g.stroke()
    g.beginPath(); g.roundRect(-20 - more / 2, -24 - more / 2, 46 + more, 58 + more, 18); g.fill()
  }
  seg(LINE, 6); seg(SKIN, 0)
  g.restore()
  wrench(g, x, y - 4 * k, k, turn)
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.lineCap = 'round'
  for (const [c, more] of [[LINE, 6], [SKIN, 0], [SKIN2, -8]] as const) {
    g.strokeStyle = c
    for (let i = 0; i < 4; i++) (g.beginPath(), g.moveTo(-14 + i * 0.6, -19 + i * 14), g.lineTo(17 - i * 1.6, -17 + i * 14), (g.lineWidth = 14 + more - i * 0.6), g.stroke())
    g.beginPath(); g.moveTo(-23, 16); g.quadraticCurveTo(-29, -8, -10, -34); g.lineWidth = 14.5 + more; g.stroke()
  }
  g.restore()
}
/** Nair’s gloved hand, coming along the rope from outside the picture to pull it. */
export function grip(g: G, x: number, y: number, k: number) {
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const r = (a: number, b: number, w: number, h: number, c: string, q: number) => ((g.fillStyle = c), (g.strokeStyle = INK), (g.lineWidth = 4), g.beginPath(), g.roundRect(a, b, w, h, q), g.stroke(), g.fill())
  r(-900, -23, 880, 46, '#2f7d6d', 10)
  r(-30, -27, 20, 54, '#52a08e', 6)
  r(-14, -29, 46, 56, '#e3b322', 17)
  for (let i = 0; i < 4; i++) r(-10 + i * 11, -34, 11, 30, '#f0c43c', 5)
  r(-6, 2, 36, 17, '#f0c43c', 8)
  g.restore()
}
/** The box for the tools, by the way in. */
export function box(g: G, x: number, y: number, k: number, full: boolean) {
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  const r = (a: number, b: number, w: number, h: number, c: string, q = 0) => ((g.fillStyle = c), g.beginPath(), g.roundRect(a, b, w, h, q), g.fill())
  g.fillStyle = 'rgb(23 58 51 / 0.35)'; g.beginPath(); g.ellipse(4, 42, 92, 13, 0, 0, 7); g.fill()
  r(-83, -28, 166, 72, INK, 7)
  r(-79, -24, 158, 24, '#0e211d', 4)
  g.save(); g.beginPath(); g.rect(-79, -110, 158, 112); g.clip()
  for (const [a, b, c, z] of [[-58, 10, '#c98f55', -0.3], [-38, 4, RED2, 0.24]] as const) (g.save(), g.translate(a, b), g.rotate(z), r(-7, -44, 14, 60, INK, 6), r(-4.5, -41, 9, 56, c, 5), g.restore())
  if (full) wrench(g, 24, 8, 0.72, 0.62)
  g.restore()
  r(-79, -2, 158, 42, '#2f7d6d', 4); r(-79, -2, 158, 12, '#52a08e', 3)
  r(-14, -8, 28, 18, INK, 4); r(-10, -5, 20, 12, '#fbf0d6', 2)
  g.restore()
}
const RED2 = '#d8452f'

/** Something comes out of `n` pipes towards whoever is looking. k: 0..1 of the burst. It stops at once at the end. */
export function jet(g: G, W: number, H: number, from: Pt[], t: number, k: number, c: [string, string, string], calm: boolean) {
  const open = lim(k * 5)
  const D = Math.hypot(W, H)
  const now = calm ? 0.4 : t
  g.save()
  g.globalAlpha = open * 0.72
  g.fillStyle = c[0]
  g.fillRect(0, 0, W, H)
  g.lineCap = 'round'
  from.forEach(([x, y], n) => {
    const rnd = seed(41 + n * 977)
    // thick ropes of it, wider the nearer they come
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283 + rnd() * 0.5
      const far = D * (0.2 + rnd() * 0.5) * open * (0.9 + 0.1 * Math.sin(now * 9 + i * 2.3))
      const wide = (16 + rnd() * 44) * (D / 1500 + 0.25)
      const [ex, ey] = [x + Math.cos(a) * far, y + Math.sin(a) * far + far * 0.22]
      const [nx, ny] = [-Math.sin(a), Math.cos(a)]
      const bend = (rnd() - 0.5) * far * 0.5
      const [mx, my] = [mix(x, ex, 0.6) + nx * bend, mix(y, ey, 0.5) + ny * bend]
      g.globalAlpha = open * (i % 3 ? 0.5 : 0.78)
      g.fillStyle = i % 3 === 2 ? c[1] : i % 3 ? mixed(c) : c[0]
      g.beginPath()
      g.moveTo(x - nx * 7, y - ny * 7)
      g.quadraticCurveTo(mx - nx * wide * 0.5, my - ny * wide * 0.5, ex - nx * wide, ey - ny * wide)
      g.arc(ex, ey, wide, a - Math.PI / 2, a + Math.PI / 2)
      g.quadraticCurveTo(mx + nx * wide * 0.5, my + ny * wide * 0.5, x + nx * 7, y + ny * 7)
      g.fill()
    }
    for (let i = 0; i < 60; i++) {
      const a = rnd() * 6.283
      const v = 0.7 + rnd() * 0.8
      const p = calm ? rnd() : (rnd() + now * v) % 1
      const q = p * p * D * 0.75
      const z = 2 + p * p * 26 * rnd()
      g.globalAlpha = open * (0.35 + p * 0.55)
      g.fillStyle = i % 3 ? c[1] : c[2]
      g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q + q * 0.2, z * 1.5, z, a, 0, 7); g.fill()
    }
    g.globalAlpha = open
    g.fillStyle = c[1]; g.beginPath(); g.ellipse(x, y, 30, 27, 0, 0, 7); g.fill()
    g.fillStyle = c[2]; g.beginPath(); g.ellipse(x - 3, y - 3, 13, 11, 0, 0, 7); g.fill()
  })
  g.restore()
}
const mixed = (c: [string, string, string]) => (c[0] === '#17101d' ? '#2c2138' : '#4fa9ac')
/** What is left on the visor afterwards, running down. */
export function drops(g: G, W: number, H: number, k: number, c: [string, string, string]) {
  const rnd = seed(733)
  g.save()
  for (let i = 0; i < 30; i++) {
    const [x, y, z, v] = [rnd() * W, rnd() * H * 0.9, 5 + rnd() * 16, rnd()]
    const q = y + k * k * (60 + v * 260)
    g.globalAlpha = (1 - k) * 0.72
    g.fillStyle = c[0]
    g.beginPath(); g.moveTo(x - z * 0.4, q - k * z * 5); g.quadraticCurveTo(x - z, q + z * 0.3, x, q + z); g.quadraticCurveTo(x + z, q + z * 0.3, x + z * 0.4, q - k * z * 5); g.fill()
    g.fillStyle = c[2]
    g.beginPath(); g.ellipse(x - z * 0.3, q, z * 0.18, z * 0.3, 0, 0, 7); g.fill()
  }
  g.restore()
}
