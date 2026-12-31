// The tape of SCP-049: a question, a goat that got up again, and four healthy people of whom one, he says, is ill.
// Nobody but him can see the Pestilence, so a lens finds nothing: the only sign of it is where he is looking.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const INK = '#1c1220'
const HIDE = [74, 67, 92]
const BONE = [250, 236, 203]

/** Everything here is an old print: lines of ink that close in as the light goes. */
const wall = (s: Shot, x: number, y: number, m = 1) => {
  const { g, h } = s
  fill(s, rgb([226, 172, 92], m))
  glow(g, x, y, h * 0.62, [255, 226, 150], 0.75 * m)
  g.strokeStyle = INK
  for (let i = 3; i < 46; i++) {
    const r = i * h * 0.027
    g.lineWidth = Math.min(h * 0.02, h * 0.0011 * i * (1.5 - m * 0.55))
    g.beginPath()
    for (let j = 0; j < 44; j++) {
      const a = (j / 44) * Math.PI * 2
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.96 + Math.sin(a * 3 + i * 0.3) * h * 0.004)
    }
    g.closePath()
    g.stroke()
  }
}
/** Fills a shape, and rules it with bent lines. */
const cut = (g: G, shape: Path2D, c: string, box: [number, number, number, number], step: number, bend: number, ink = 'rgb(20 12 24 / 0.6)', thick = 0.36) => {
  g.fillStyle = c
  g.fill(shape)
  g.save()
  g.clip(shape)
  g.strokeStyle = ink
  g.lineWidth = step * thick
  g.beginPath()
  for (let y = box[1] - Math.abs(bend); y < box[3] + Math.abs(bend); y += step) {
    g.moveTo(box[0], y)
    g.quadraticCurveTo((box[0] + box[2]) / 2, y + bend, box[2], y)
  }
  g.stroke()
  g.restore()
  g.strokeStyle = INK
  g.stroke(shape)
}
/**
 * The doctor from the front, u tall from the chin of the hood to its top. `look` is where he turns, -1 to 1, and `low`
 * how far down his eyes go. The mask has no edge: it comes out of the face.
 */
const doctor = ({ g }: Shot, x: number, y: number, u: number, look = 0, low = 0) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineJoin = g.lineCap = 'round'
  let q: Path2D
  g.lineWidth = 0.02
  // the robe
  q = new Path2D()
  q.moveTo(-0.34, 0.42)
  q.bezierCurveTo(-0.95, 0.5, -1.1, 0.8, -1.16, 2.6)
  q.lineTo(1.16, 2.6)
  q.bezierCurveTo(1.1, 0.8, 0.95, 0.5, 0.34, 0.42)
  q.closePath()
  cut(g, q, rgb(HIDE, 0.62), [-1.2, 0.3, 1.2, 2.6], 0.045, -0.24)
  // the hood
  q = new Path2D()
  q.moveTo(-0.4, 0.5)
  q.bezierCurveTo(-0.56, -0.1, -0.4, -0.58, look * 0.05, -0.62)
  q.bezierCurveTo(0.4, -0.58, 0.56, -0.1, 0.4, 0.5)
  q.bezierCurveTo(0.2, 0.66, -0.2, 0.66, -0.4, 0.5)
  cut(g, q, rgb(HIDE, 0.72), [-0.6, -0.7, 0.6, 0.7], 0.04, -0.2)
  const d = look * 0.1
  oval(g, '#140c18', d * 0.7, 0.02, 0.3, 0.4)
  // the face and the beak, one piece
  const tip: [number, number] = [d * 3.6, 0.82 + low * 0.06]
  q = new Path2D()
  q.moveTo(d - 0.23, -0.08)
  q.bezierCurveTo(d - 0.22, -0.36, d + 0.22, -0.36, d + 0.23, -0.08)
  q.bezierCurveTo(d + 0.24, 0.1, d + 0.15, 0.18, d * 1.5 + 0.1, 0.28)
  q.quadraticCurveTo(d * 2.6 + 0.07, 0.56, ...tip)
  q.quadraticCurveTo(d * 2.2 - 0.09, 0.56, d * 1.3 - 0.1, 0.28)
  q.bezierCurveTo(d - 0.15, 0.18, d - 0.24, 0.1, d - 0.23, -0.08)
  cut(g, q, rgb(BONE), [-0.4, -0.4, 0.5, 0.9], 0.034, 0.07, 'rgb(84 42 30 / 0.5)', 0.24)
  g.lineWidth = 0.012
  g.beginPath()
  g.moveTo(d * 1.2, 0.02)
  g.quadraticCurveTo(d * 2, 0.4, tip[0] - d * 0.2, tip[1] - 0.05)
  g.stroke()
  for (const k of [-1, 1]) {
    const ex = d + k * 0.115
    oval(g, INK, ex, -0.06, 0.092)
    oval(g, '#e0a02c', ex, -0.06, 0.075)
    oval(g, '#ffe08a', ex + look * 0.03, -0.06 + low * 0.026, 0.05)
    oval(g, INK, ex + look * 0.036, -0.06 + low * 0.032, 0.029)
    oval(g, '#fffbe8', ex - 0.03, -0.095, 0.011)
    oval(g, INK, d * 1.6 + k * 0.035, 0.27, 0.009, 0.02)
  }
  g.restore()
}
/** His hand from the wrist, palm down, `open` 0 to 1. Four fingers and a thumb, and no seam: it is hide, not a glove. */
const hand = (g: G, x: number, y: number, u: number, turn: number, open: number, arm = 5) => {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.scale(u, u)
  g.lineCap = g.lineJoin = 'round'
  const seg = (w: number, c: string, p: number[]) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.stroke()
  }
  const fingers = [[-0.15, 0.36, -0.12], [-0.05, 0.43, -0.03], [0.06, 0.41, 0.05], [0.15, 0.31, 0.14]].map(([a, l, t]) => {
    const n = l * mix(0.55, 1, open)
    return [a, 0.36, a + t * 0.4 * open, 0.36 + n * 0.5, a + t * open, 0.36 + n]
  })
  const thumb = [-0.15, 0.16, mix(-0.24, -0.32, open), 0.32, mix(-0.16, -0.36, open), mix(0.42, 0.5, open)]
  for (const [grow, c] of [[0.035, INK], [0, rgb(HIDE, 1.05)]] as [number, string][]) {
    seg(0.24 + grow, c, [0, -0.9, 0, 0.02])
    seg(0.12 + grow, c, thumb)
    fingers.forEach((f) => seg(0.092 + grow, c, f))
    seg(0.3 + grow, c, [-0.03, 0.13, 0.03, 0.27])
  }
  // the sleeve, which is the same hide
  g.lineWidth = 0.035
  const q = new Path2D()
  q.moveTo(-0.24, -0.38)
  q.quadraticCurveTo(0, -0.3, 0.24, -0.38)
  q.lineTo(0.36, -arm)
  q.lineTo(-0.36, -arm)
  q.closePath()
  cut(g, q, rgb(HIDE, 0.66), [-0.5, -arm, 0.5, -0.3], 0.085, 0.1)
  g.strokeStyle = 'rgb(20 12 24 / 0.55)'
  g.lineWidth = 0.013
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const v = -0.32 + i * 0.066
    const q = v < 0.02 ? 0.1 : 0.15
    g.moveTo(-q, v)
    g.quadraticCurveTo(0, v + 0.045, q, v)
  }
  for (const f of fingers) for (const k of [0.35, 0.62, 0.85]) {
    const [a, b] = [mix(f[0], f[4], k), mix(f[1], f[5], k)]
    g.moveTo(a - 0.04, b)
    g.quadraticCurveTo(a, b + 0.022, a + 0.04, b)
  }
  g.stroke()
  g.restore()
}
/** Somebody who works here, from the chest up, in good health. */
const LOOKS = [
  { skin: [226, 172, 134], hair: [58, 36, 30], coat: [92, 128, 122], long: true },
  { skin: [138, 88, 62], hair: [30, 22, 28], coat: [222, 120, 60], long: false },
  { skin: [240, 198, 160], hair: [176, 92, 40], coat: [96, 110, 150], long: true },
  { skin: [234, 186, 148], hair: [196, 188, 178], coat: [246, 238, 220], long: false },
]
const HAMM = 3
const person = (s: Shot, x: number, y: number, u: number, i: number) => {
  const { g } = s
  const p = LOOKS[i]
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineJoin = g.lineCap = 'round'
  let q: Path2D
  g.lineWidth = 0.035
  if (p.long) {
    q = new Path2D()
    q.ellipse(0, 0.06, 0.43, 0.55, 0, 0, 7)
    cut(g, q, rgb(p.hair), [-0.5, -0.6, 0.5, 0.7], 0.06, -0.1)
  }
  q = new Path2D()
  q.moveTo(-0.16, 0.5)
  q.bezierCurveTo(-0.7, 0.6, -0.78, 0.9, -0.8, 2.4)
  q.lineTo(0.8, 2.4)
  q.bezierCurveTo(0.78, 0.9, 0.7, 0.6, 0.16, 0.5)
  q.closePath()
  cut(g, q, rgb(p.coat), [-0.8, 0.4, 0.8, 2.4], 0.07, 0.16, 'rgb(28 18 32 / 0.4)', 0.24)
  poly(g, rgb(p.skin, 0.86), [-0.13, 0.3, 0.13, 0.3, 0.17, 0.56, 0, 0.74, -0.17, 0.56])
  if (i === HAMM) {
    // a doctor's coat, a tie, a badge
    poly(g, '#5a2a24', [-0.05, 0.66, 0.05, 0.66, 0.07, 1.3, 0, 1.42, -0.07, 1.3])
    g.beginPath()
    g.moveTo(-0.2, 0.52)
    g.lineTo(-0.03, 1.2)
    g.moveTo(0.2, 0.52)
    g.lineTo(0.03, 1.2)
    g.stroke()
    poly(g, '#fdfbf0', [0.3, 0.98, 0.55, 0.98, 0.55, 1.18, 0.3, 1.18])
    poly(g, '#8f2a1b', [0.3, 0.98, 0.55, 0.98, 0.55, 1.03, 0.3, 1.03])
  }
  g.beginPath()
  g.moveTo(-0.32, -0.1)
  g.bezierCurveTo(-0.33, -0.56, 0.33, -0.56, 0.32, -0.1)
  g.bezierCurveTo(0.32, 0.24, 0.16, 0.46, 0, 0.46)
  g.bezierCurveTo(-0.16, 0.46, -0.32, 0.24, -0.32, -0.1)
  g.fillStyle = rgb(p.skin)
  g.fill()
  g.stroke()
  // good colour in the cheeks, a quiet mouth
  for (const k of [-1, 1]) glow(g, k * 0.19, 0.12, 0.13, [226, 84, 62], 0.42)
  q = new Path2D()
  q.moveTo(-0.36, -0.02)
  q.bezierCurveTo(-0.42, -0.62, 0.42, -0.62, 0.36, -0.02)
  q.bezierCurveTo(0.28, -0.24, 0.1, -0.3, i % 2 ? -0.06 : 0.12, -0.3)
  q.bezierCurveTo(-0.14, -0.3, -0.28, -0.24, -0.36, -0.02)
  cut(g, q, rgb(p.hair), [-0.45, -0.6, 0.45, 0.05], 0.05, -0.14)
  const shut = !s.calm && (s.t + s.s + i * 1.7) % 4.6 < 0.14
  g.lineWidth = 0.028
  for (const k of [-1, 1]) {
    if (shut) {
      g.beginPath()
      g.moveTo(k * 0.13 - 0.05, 0.0)
      g.lineTo(k * 0.13 + 0.05, 0.0)
      g.stroke()
    } else {
      oval(g, '#fffdf4', k * 0.13, -0.005, 0.062, 0.042)
      oval(g, INK, k * 0.13, -0.005, 0.03, 0.034)
    }
    g.beginPath()
    g.moveTo(k * 0.13 - 0.065, -0.1)
    g.quadraticCurveTo(k * 0.13, -0.135, k * 0.13 + 0.065, -0.1)
    g.stroke()
    if (i === HAMM) {
      g.beginPath()
      g.arc(k * 0.13, 0, 0.095, 0, 7)
      g.stroke()
    }
  }
  g.beginPath()
  g.moveTo(0.01, 0.03)
  g.quadraticCurveTo(0.05, 0.13, -0.015, 0.14)
  g.moveTo(-0.1, 0.25)
  g.quadraticCurveTo(0, 0.31, 0.1, 0.25)
  g.stroke()
  g.restore()
}
/** The goat, u from hoof to back. `up`: 0 lying on the slab, 1 standing. Its eye has nothing in it. */
const goat = ({ g }: Shot, x: number, y: number, u: number, up: number, nod = 0) => {
  g.save()
  g.translate(x, y - u * mix(0.24, 0.62, up))
  g.scale(u, u)
  g.lineCap = g.lineJoin = 'round'
  let q: Path2D
  const coat = rgb([222, 208, 182])
  const legs = [[-0.4, 0.05], [-0.27, -0.03], [0.24, 0.04], [0.37, -0.04]]
  for (const [grow, c] of [[0.035, INK], [0, rgb([206, 190, 164])]] as [number, string][]) for (const [lx, j] of legs) {
    g.strokeStyle = c
    g.lineWidth = 0.075 + grow
    g.beginPath()
    g.moveTo(lx, 0.1)
    g.lineTo(lx + mix(0.2, j, up), mix(0.17, 0.34, up))
    g.lineTo(lx + mix(0.04, 0, up), mix(0.2, 0.6, up))
    g.stroke()
  }
  g.lineWidth = 0.022
  g.strokeStyle = INK
  q = new Path2D()
  q.moveTo(-0.5, -0.1)
  q.bezierCurveTo(-0.4, -0.27, 0.3, -0.24, 0.44, -0.16)
  q.bezierCurveTo(0.56, 0.0, 0.44, 0.2, 0.3, 0.2)
  q.bezierCurveTo(0.1, 0.27, -0.3, 0.27, -0.42, 0.18)
  q.bezierCurveTo(-0.54, 0.12, -0.56, 0.0, -0.5, -0.1)
  cut(g, q, coat, [-0.6, -0.3, 0.6, 0.3], 0.036, 0.09, 'rgb(84 52 34 / 0.5)', 0.26)
  // stitches: straight, close and very neat
  g.lineWidth = 0.013
  g.beginPath()
  g.moveTo(-0.24, 0.04)
  g.quadraticCurveTo(0, 0.1, 0.26, 0.02)
  for (let i = 0; i < 10; i++) {
    const a = -0.22 + i * 0.05
    const b = 0.045 + Math.sin((i / 9) * Math.PI) * 0.024 - i * 0.002
    g.moveTo(a, b - 0.028)
    g.lineTo(a + 0.008, b + 0.028)
  }
  g.stroke()
  g.beginPath()
  g.moveTo(-0.5, -0.08)
  g.quadraticCurveTo(-0.6, -0.16, -0.57, -0.24)
  g.lineWidth = 0.06
  g.stroke()
  // neck and head
  g.translate(0.44, -0.08)
  g.rotate(mix(0.95, 0, up) + nod)
  g.lineWidth = 0.022
  q = new Path2D()
  q.moveTo(-0.14, 0.14)
  q.lineTo(-0.1, -0.12)
  q.lineTo(0.06, -0.4)
  q.lineTo(0.2, -0.3)
  q.lineTo(0.08, 0.1)
  q.closePath()
  cut(g, q, coat, [-0.2, -0.4, 0.25, 0.2], 0.036, 0.05, 'rgb(84 52 34 / 0.5)', 0.26)
  g.lineWidth = 0.045
  g.strokeStyle = '#4a3a34'
  for (const k of [0, 0.06]) {
    g.beginPath()
    g.moveTo(0.08 + k, -0.45)
    g.quadraticCurveTo(-0.02 + k, -0.66, -0.17 + k, -0.64)
    g.stroke()
  }
  g.strokeStyle = INK
  g.lineWidth = 0.022
  g.beginPath()
  g.moveTo(0.02, -0.42)
  g.bezierCurveTo(0.08, -0.52, 0.2, -0.5, 0.26, -0.42)
  g.lineTo(0.43, -0.26)
  g.bezierCurveTo(0.46, -0.18, 0.4, -0.14, 0.34, -0.17)
  g.lineTo(0.16, -0.24)
  g.bezierCurveTo(0.06, -0.26, 0, -0.34, 0.02, -0.42)
  g.fillStyle = coat
  g.fill()
  g.stroke()
  poly(g, rgb([206, 190, 164]), [0.04, -0.4, -0.12, -0.36, -0.15, -0.28, 0.03, -0.32])
  poly(g, coat, [0.3, -0.18, 0.36, -0.17, 0.3, -0.02])
  g.beginPath()
  g.moveTo(0.35, -0.18)
  g.lineTo(0.43, -0.215)
  g.stroke()
  oval(g, INK, 0.2, -0.385, 0.036)
  oval(g, '#efeade', 0.2, -0.385, 0.027)
  g.restore()
}
/** Slab, hand pump and copper pipe. `n`: turns of the pump, `run`: how far the dark humour has gone. */
const slab = (s: Shot, n: number, run: number, up: number) => {
  const { g, w, h } = s
  g.fillStyle = '#7f918e'
  g.fillRect(w * 0.2, h * 0.66, w * 0.64, h * 0.05)
  g.fillStyle = '#4d5f60'
  g.fillRect(w * 0.2, h * 0.71, w * 0.64, h * 0.022)
  for (const x of [0.25, 0.77]) g.fillRect(w * x, h * 0.73, w * 0.022, h * 0.27)
  const px = w * 0.27
  const push = Math.sin(n * Math.PI * 2) * 0.5 + 0.5
  // the pipe, and what goes through it
  const at = (k: number): [number, number] => {
    const [a, b, c, d] = [[px, h * 0.5], [w * 0.31, h * 0.22], [w * 0.47, h * 0.2], [w * 0.5, h * mix(0.54, 0.42, up)]]
    const q = 1 - k
    return [0, 1].map((i) => q * q * q * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * c[i] + k * k * k * d[i]) as [number, number]
  }
  for (const [m, c, to] of [[0.024, INK, 1], [0.016, '#c8743a', 1], [0.007, '#24101c', run]] as [number, string, number][]) {
    if (to <= 0) continue
    g.strokeStyle = c
    g.lineWidth = h * m
    g.lineCap = 'round'
    g.beginPath()
    for (let i = 0; i <= 30; i++) g.lineTo(...at((i / 30) * to))
    g.stroke()
  }
  g.fillStyle = INK
  g.fillRect(px - h * 0.052, h * 0.47, h * 0.104, h * 0.195)
  g.fillStyle = '#d9a23a'
  g.fillRect(px - h * 0.043, h * 0.479, h * 0.086, h * 0.177)
  g.fillStyle = 'rgb(28 18 32 / 0.5)'
  for (let i = 0; i < 6; i++) g.fillRect(px + h * (0.008 + i * 0.006), h * 0.479, h * 0.003, h * 0.177)
  const top = h * mix(0.3, 0.41, push)
  g.fillStyle = INK
  g.fillRect(px - h * 0.009, top, h * 0.018, h * 0.48 - top)
  g.fillRect(px - h * 0.075, top - h * 0.013, h * 0.15, h * 0.026)
  return [px, top] as [number, number]
}
const sheetOver = ({ g, w, h }: Shot, k: number) => {
  // the linen slides off when it gets up
  const y = h * mix(0, 0.5, k)
  g.lineWidth = h * 0.005
  g.strokeStyle = INK
  const q = new Path2D()
  q.moveTo(w * 0.4, h * 0.715 + y)
  q.bezierCurveTo(w * 0.4, h * 0.46 + y, w * 0.49, h * 0.485 + y, w * 0.56, h * 0.49 + y)
  q.bezierCurveTo(w * 0.65, h * 0.49 + y, w * 0.7, h * 0.52 + y, w * 0.715, h * 0.735 + y)
  q.quadraticCurveTo(w * 0.56, h * 0.77 + y, w * 0.4, h * 0.715 + y)
  cut(g, q, rgb([242, 232, 208]), [w * 0.39, h * 0.4 + y, w * 0.73, h * 0.8 + y], h * 0.018, h * 0.05, 'rgb(60 40 40 / 0.4)', 0.22)
}

/** Where Hamm's face is in the last picture. */
const SPOT: [number, number] = [0.69, 0.62]
const ROW = [0.31, 0.437, 0.563, SPOT[0]]
const crowd = (s: Shot, reach: number) => {
  const { w, h, g } = s
  const sway = s.calm ? 0 : Math.sin(s.s * 0.7) * 0.03
  // his arm comes round behind Hamm, and the hand stops short of the shoulder
  const [ex, ey] = [w * mix(0.82, 0.89, reach), h * mix(0.5, 0.42, reach)]
  for (const [a, c] of (reach > 0 ? [[h * 0.132, INK], [h * 0.122, rgb(HIDE, 0.66)]] : []) as [number, string][]) {
    g.strokeStyle = c
    g.lineWidth = a
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(w * 0.68, h * 0.39)
    g.lineTo(ex, ey)
    g.stroke()
  }
  doctor(s, w * 0.5, h * 0.2, h * 0.3, 0.86 + sway, 1)
  ROW.forEach((x, i) => person(s, w * x, h * (SPOT[1] + (i % 2 ? 0 : 0.018)), h * 0.165, i))
  if (reach <= 0) return
  const [x, y] = [w * mix(0.92, 0.84, reach), h * mix(0.8, 0.6, reach)]
  const u = h * 0.19
  hand(g, x, y, u, Math.atan2(ex - x, y - ey), reach, Math.hypot(ex - x, y - ey) / u)
}

export const tape: Reel = {
  id: '049',
  cls: 'Euclid',
  route: '/scp/049',
  ink: '#a08cc8',
  say: [
    [TX('“Are you feeling well?”', '“Você está se sentindo bem?”'), TX('If he thinks you are not, do not let him touch you.', 'Se ele achar que não, não deixe ele encostar em você.')],
    [TX('It looks like a robe and gloves. It is his own hide.', 'Parece manto e luva. É o couro dele.'), TX('The mask grew out of the bones of his face.', 'A máscara cresceu dos ossos do rosto.')],
    [TX('A dead goat, and several days of surgery.', 'Uma cabra morta e vários dias de cirurgia.'), TX('It got up. He calls that a cure.', 'Ela se levantou. Ele chama isso de cura.')],
    [TX('In April 2017 he saw the Pestilence in Doctor Hamm.', 'Em abril de 2017 ele viu a Pestilência no doutor Hamm.'), TX('Nobody else saw anything. Hamm seemed healthy.', 'Mais ninguém viu nada. Hamm parecia bem de saúde.')],
  ],
  ask: TX('Follow his eyes: who does he think is ill?', 'Siga o olhar dele: quem ele acha que está doente?'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    const breath = s.calm ? 0 : Math.sin(t * 1.5) * h * 0.004
    if (b === 0) {
      wall(s, w * 0.72, h * 0.3, 0.8)
      doctor(s, w * 0.5, h * mix(0.36, 0.4, ease(k)) + breath, h * mix(0.42, 0.52, ease(k)), 0, 0)
      const a = span(k, 0.5, 0.95)
      if (a > 0) hand(g, w * 0.68, h * mix(1.45, 0.98, a), h * 0.42, Math.PI - 0.2, a)
      return dark(s, w * 0.52, h * 0.42, w * 0.62, 0.82)
    }
    if (b === 2) {
      wall(s, w * 0.58, h * 0.3, 0.9)
      const up = span(k, 0.54, 0.72)
      const stop = Math.min(k, 0.5)
      const at = slab(s, s.calm ? 0.2 : stop * 9, span(k, 0.04, 0.44), up)
      const jerk = up >= 1 && !s.calm ? (Math.floor(t * 1.6) % 3 === 0 ? 0.13 : 0) : 0
      goat(s, w * 0.56, h * 0.665, h * mix(0.37, 0.4, up), up, jerk)
      sheetOver(s, span(k, 0.46, 0.64))
      if (k < 0.62) hand(g, at[0], at[1] - h * 0.06 - span(k, 0.5, 0.62) * h * 0.4, h * 0.17, 0, 0.05)
      return dark(s, w * 0.55, h * 0.46, w * 0.62, 0.8)
    }
    if (b === 3) {
      const near = k > 0.5
      wall(s, w * 0.78, h * 0.26, near ? 0.95 : 0.85)
      if (!near) {
        const q = ease(k * 2)
        doctor(s, w * 0.33, h * 0.34 + breath, h * 0.34, mix(0.1, 0.95, span(k, 0.06, 0.24)), mix(0, 0.7, q))
        person(s, w * 0.7, h * 0.52, h * 0.24, HAMM)
        dark(s, w * 0.52, h * 0.44, w * 0.6, 0.78)
        g.fillStyle = '#fbf0d2'
        g.font = `700 ${h * 0.04}px 'Courier Prime', monospace`
        g.textAlign = 'center'
        g.fillText('16.04.2017', w * 0.5, h * 0.075)
        g.textAlign = 'start'
        return
      }
      const q = span(k, 0.5, 1)
      person(s, w * 0.5, h * 0.4, h * mix(0.46, 0.5, q), HAMM)
      // only the shadow of the beak crosses him
      g.save()
      g.globalAlpha = 0.5
      g.translate(w * mix(-0.35, 0.06, q), 0)
      g.fillStyle = INK
      g.beginPath()
      g.moveTo(-w * 0.4, 0)
      g.lineTo(w * 0.08, 0)
      g.bezierCurveTo(w * 0.2, h * 0.1, w * 0.18, h * 0.26, w * 0.42, h * 0.62)
      g.bezierCurveTo(w * 0.2, h * 0.52, w * 0.12, h * 0.5, w * 0.08, h * 0.56)
      g.bezierCurveTo(w * 0.16, h * 0.7, w * 0.2, h * 0.9, w * 0.2, h)
      g.lineTo(-w * 0.4, h)
      g.fill()
      g.restore()
      return dark(s, w * 0.55, h * 0.42, w * 0.62, 0.7)
    }
    // yours: a lens. Under it everybody has good colour, and he keeps staring at one of them
    const reach = ease(span(s.p, 0.15, 1))
    wall(s, w * 0.5, h * 0.22, 0.85)
    crowd(s, reach)
    const q = g.createLinearGradient(0, h * 0.34, 0, h * 0.56)
    q.addColorStop(0, 'rgb(20 12 24 / 0)')
    q.addColorStop(1, 'rgb(20 12 24 / 0.55)')
    g.fillStyle = q
    g.fillRect(0, 0, w, h)
    const [x, y, r] = [s.hx * w, s.hy * h, h * 0.135]
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.clip()
    g.translate(x, y)
    g.scale(1.5, 1.5)
    g.translate(-x, -y)
    wall(s, w * 0.5, h * 0.22, 1)
    crowd(s, reach)
    g.restore()
    glow(g, x, y, r, [255, 240, 196], 0.16)
    g.strokeStyle = INK
    g.lineWidth = h * 0.026
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.moveTo(x + r * 0.76, y + r * 0.76)
    g.lineTo(x + r * 1.5, y + r * 1.5)
    g.stroke()
    g.strokeStyle = '#d9a23a'
    g.lineWidth = h * 0.014
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.stroke()
  },
  hit: (b) => {
    if (b === 1) return
    if (b === 2) {
      // the pump: a wheeze and a knock for each stroke, and then hooves on steel
      for (let i = 0; i < 4; i++) {
        hush({ f: 320, to: 760, q: 1.6, dur: 0.5, vol: 0.14, at: 0.25 + i * 1.05, attack: 0.12 })
        note({ f: 150, to: 96, type: 'triangle', dur: 0.1, vol: 0.1, at: 0.8 + i * 1.05 })
      }
      ;[5.6, 5.85, 6.4, 6.6].forEach((at, i) => note({ f: 520 + (i % 2) * 70, to: 380, type: 'triangle', dur: 0.08, vol: 0.07, at }))
      return
    }
    // a low viol, and air drawn through the beak
    note({ f: 73.4, dur: 3.2, vol: 0.13, attack: 0.5 })
    note({ f: 110, dur: 3, vol: 0.05, attack: 0.8 })
    ;[0.5, 2.1].forEach((at, i) => hush({ f: i ? 260 : 320, to: i ? 620 : 240, q: 0.8, dur: 1.2, vol: 0.16, at, attack: 0.45 }))
  },
  work: (p) => {
    note({ f: 146.8 + p * 73, type: 'triangle', dur: 0.5, vol: 0.05, attack: 0.02 })
    hush({ f: 300 + rnd(p * 9) * 60, to: 420, q: 0.8, dur: 0.3, vol: 0.07, attack: 0.1 })
  },
}
