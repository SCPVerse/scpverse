// SCP-2521: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, fill, type Shot, oval, mix, ease, span, poly } from '../../views/tapes/kit'
import { note, hush } from '../../audio/sound'

type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
// ---- 2521: pictograms only
const W = '#ffffff'
const D = '#050b16'
const man = (g: G, x: number, y: number, u: number, c = W, a = 1) => {
  g.globalAlpha = a
  oval(g, c, x, y - u * 0.86, u * 0.13)
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x - u * 0.24, y - u * 0.68, u * 0.48, u * 0.42, u * 0.08)
  g.fill()
  g.fillRect(x - u * 0.14, y - u * 0.3, u * 0.11, u * 0.3)
  g.fillRect(x + u * 0.03, y - u * 0.3, u * 0.11, u * 0.3)
  g.globalAlpha = 1
}
const tall = (s: Shot, x: number, y: number, u: number, rx = 0, ry = 0) => {
  const { g, t } = s
  const q = s.calm ? 0 : t
  g.fillStyle = D
  g.beginPath()
  g.moveTo(x - u * 0.1, y)
  g.quadraticCurveTo(x - u * 0.14, y - u * 0.7, x - u * 0.05, y - u * 0.95)
  g.quadraticCurveTo(x, y - u * 1.04, x + u * 0.05, y - u * 0.95)
  g.quadraticCurveTo(x + u * 0.14, y - u * 0.7, x + u * 0.1, y)
  g.fill()
  g.strokeStyle = D
  g.lineCap = 'round'
  g.lineWidth = u * 0.032
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1
    const o = 0.1 + i * 0.035
    g.beginPath()
    g.moveTo(x + d * u * 0.05, y - u * (0.78 - i * 0.03))
    g.bezierCurveTo(x + d * u * (o + 0.18), y - u * 0.66, x + d * u * (o + 0.05 + Math.sin(q * 1.3 + i) * 0.04), y - u * 0.3, x + d * u * (o + 0.12 + Math.sin(q + i * 2) * 0.05), y)
    g.stroke()
  }
  if (rx) {
    g.lineWidth = u * 0.04
    g.beginPath()
    g.moveTo(x, y - u * 0.76)
    g.quadraticCurveTo((x + rx) / 2, Math.min(ry, y - u * 0.7) - u * 0.2, rx, ry)
    g.stroke()
  }
  for (const e of [-0.02, 0.025]) oval(g, W, x + u * e, y - u * 0.9, u * 0.012)
}
const sheet = (g: G, x: number, y: number, u: number, ink = true) => {
  poly(g, W, [x - u * 0.4, y - u * 0.5, x + u * 0.2, y - u * 0.5, x + u * 0.4, y - u * 0.3, x + u * 0.4, y + u * 0.5, x - u * 0.4, y + u * 0.5])
  if (ink) for (let i = 0; i < 4; i++) line(g, '#0b4da0', u * 0.05, x - u * 0.26, y - u * 0.2 + i * u * 0.17, x + u * (i === 3 ? 0 : 0.26), y - u * 0.2 + i * u * 0.17)
}
export const tape: Reel = {
  id: '2521',
  cls: '●●●',
  route: '/scp/2521',
  ink: '#0b4da0',
  mute: true,
  say: [[], [], [], []],
  ask: TX('', ''),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    const u = h * 0.62
    fill(s, '#0b4da0')
    if (b === 0) return tall(s, w * 0.5, h * mix(1.6, 1.05, ease(k * 1.2)), h * 0.95)
    if (b === 2) {
      // somebody says it
      const come = span(k, 0.3, 0.6)
      const grab = span(k, 0.62, 0.72)
      const drag = span(k, 0.74, 0.95)
      const mx = mix(w * 0.26, w * 1.2, drag)
      man(g, mx, h * 0.92 - drag * h * 0.1, h * 0.5)
      if (k > 0.1 && k < 0.7) {
        g.fillStyle = W
        g.beginPath()
        g.roundRect(w * 0.32, h * 0.12, w * 0.24, h * 0.24, 22)
        g.fill()
        poly(g, W, [w * 0.35, h * 0.34, w * 0.42, h * 0.34, w * 0.33, h * 0.44])
        tall({ ...s, calm: true }, w * 0.44, h * 0.34, h * 0.2)
      }
      return tall(s, w * mix(1.3, 0.8, come) + drag * w * 0.5, h * 0.96, h * 0.86, grab ? mix(w * 0.8, mx, grab) : 0, h * 0.6)
    }
    if (b === 3) {
      // somebody writes it
      const come = span(k, 0.25, 0.5)
      const drag = span(k, 0.6, 0.85)
      man(g, w * 0.2, h * 0.92, h * 0.46, W, 1)
      const px = mix(w * 0.44, w * 1.2, drag)
      sheet(g, px, h * 0.6, h * 0.36)
      return tall(s, w * mix(1.3, 0.8, come) + drag * w * 0.4, h * 0.96, h * 0.86, k > 0.52 ? px : 0, h * 0.6)
    }
    // yours: hold, and a drawing appears; it looks, and leaves
    sheet(g, w * 0.32, h * 0.5, h * 0.62, false)
    g.save()
    g.beginPath()
    g.rect(0, h * (0.8 - s.p * 0.62), w, h)
    g.clip()
    tall({ ...s, calm: true }, w * 0.32, h * 0.76, h * 0.48)
    g.restore()
    tall(s, w * mix(0.76, 1.3, ease((s.p - 0.6) * 2.5)), h * 0.98, u * 1.35)
    if (!s.hold && s.p < 0.1) {
      const y = h * (0.84 + Math.sin(s.s * 4) * 0.012)
      oval(g, '#ffd23e', w * 0.32, y, h * 0.035)
      line(g, '#ffd23e', h * 0.012, w * 0.32 - h * 0.06, y, w * 0.32 - h * 0.06, y)
    }
  },
  hit: (b) => {
    if (b === 2) [0, 1, 2].forEach((i) => note({ f: 520 + i * 60, dur: 0.12, vol: 0.06, type: 'triangle', at: 1 + i * 0.14 }))
    if (b === 3) [0, 1, 2].forEach((i) => hush({ f: 3800, to: 2900, q: 3, dur: 0.12, vol: 0.12, at: 0.6 + i * 0.2 }))
    note({ f: 74, to: 50, dur: 2, vol: 0.14, at: b > 1 ? 2.6 : 0, attack: 0.4 })
  },
  work: () => hush({ f: 3400 + Math.random() * 700, q: 2, dur: 0.08, vol: 0.12 }),
}
