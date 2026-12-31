// SCP-999: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, cell, oval, mix, ease, span, rnd, poly } from '../../views/tapes/kit'
import { note } from '../../audio/sound'

const jelly = (g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, look = 0, shut = false) => {
  g.fillStyle = '#f28a1d'
  g.beginPath()
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const q = 1 + Math.sin(a * 3 + t * 2.4) * 0.035 + Math.sin(a * 5 - t * 3) * 0.02
    g.lineTo(x + Math.cos(a) * r * 1.18 * q, y + Math.sin(a) * r * q * (Math.sin(a) > 0 ? 0.62 : 1))
  }
  g.fill()
  oval(g, 'rgb(255 214 140 / 0.75)', x - r * 0.42, y - r * 0.58, r * 0.2, r * 0.1, -0.6)
  for (const e of [-0.26, 0.3]) oval(g, '#3a1a05', x + r * (e + look * 0.1), y - r * 0.28, r * 0.07, r * (shut ? 0.015 : 0.11))
  g.strokeStyle = '#3a1a05'
  g.lineWidth = r * 0.04
  g.lineCap = 'round'
  g.beginPath()
  g.arc(x + r * (0.02 + look * 0.1), y - r * 0.12, r * 0.2, 0.3, Math.PI - 0.3)
  g.stroke()
}
export const tape: Reel = {
  id: '999',
  cls: 'Safe',
  route: '/scp/999',
  ink: '#e07a10',
  say: [
    [TX('Most tapes on this shelf end badly.', 'Quase toda fita desta estante acaba mal.'), TX('Not this one.', 'Esta não.')],
    [TX('Orange slime. It weighs about 54 kilos.', 'Gosma laranja. Pesa uns 54 quilos.'), TX('It likes people. All of them.', 'Gosta de gente. De todo mundo.')],
    [TX('It is given toys. It builds with them.', 'Ganha brinquedos. Constrói com eles.'), TX('Then it knocks everything down, delighted.', 'Depois derruba tudo, feliz da vida.')],
    [TX('Someone sat on the floor and stopped talking.', 'Alguém sentou no chão e parou de falar.'), TX('It noticed first.', 'Quem percebeu primeiro foi ele.')],
  ],
  ask: TX('Rub its belly', 'Faça cócegas nele'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k } = s
    const t = s.calm ? 0 : s.t
    const wall = b === 3 ? [92, 118, 132] : [250, 214, 150]
    cell(s, wall, 1)
    if (b === 0) {
      const y = Math.abs(Math.sin(t * 2.2)) * 0.12
      return jelly(g, w * mix(-0.3, 0.5, ease(k * 1.4)), h * (0.68 - y), h * 0.26, t)
    }
    if (b === 2) {
      const fall = span(k, 0.68, 0.86)
      const cols = ['#d23c2a', '#2f6fb0', '#2f9a5f', '#f4f0e0', '#d23c2a', '#2f6fb0']
      const n = Math.min(6, Math.floor(k * 10))
      for (let i = 0; i < n; i++) {
        g.save()
        g.translate(w * (0.66 + fall * (rnd(i) - 0.3) * 0.5), h * mix(0.76 - i * 0.085, 0.8 + rnd(i + 5) * 0.1, fall))
        g.rotate(fall * (rnd(i + 2) - 0.5) * 5)
        g.fillStyle = cols[i]
        g.fillRect(-h * 0.05, -h * 0.042, h * 0.1, h * 0.084)
        g.restore()
      }
      return jelly(g, w * (0.36 + fall * 0.08), h * (0.76 - Math.sin(fall * 3.14) * 0.15), h * 0.21, t, 1)
    }
    if (b === 3) {
      const near = span(k, 0.35, 0.85)
      const x = w * 0.66
      jelly(g, w * mix(0.12, 0.6, near), h * 0.8, h * mix(0.15, 0.24, near), t, 1, near > 0.95)
      oval(g, '#1c2630', x, h * 0.48, h * 0.065, h * 0.075)
      poly(g, '#1c2630', [x - h * 0.1, h * 0.56, x + h * 0.09, h * 0.55, x + h * 0.13, h * 0.8, x + h * 0.02, h * 0.86, x - h * 0.13, h * 0.84])
      poly(g, '#26323e', [x - h * 0.1, h * 0.84, x - h * 0.2, h * 0.64, x - h * 0.13, h * 0.62, x + h * 0.02, h * 0.84])
      if (near > 0.5) {
        g.globalAlpha = near
        jelly(g, x - h * 0.1, h * 0.92, h * 0.15, t, 0, true)
        g.globalAlpha = 1
      }
      return
    }
    const j = s.p * 6
    jelly(g, w * (0.5 + (s.hold ? (s.hx - 0.5) * 0.06 : 0)), h * 0.62, h * (0.33 + Math.sin(t * 9) * 0.008 * j), t * (1 + j * 0.3), (s.hx - 0.5) * 3, s.hold && s.p > 0.3)
  },
  hit: (b) => [0, 4, 7].forEach((n, i) => note({ f: 262 * 2 ** ((n + (b === 3 ? -5 : 0)) / 12), dur: 0.5, vol: 0.06, at: i * 0.12, type: 'triangle' })),
  work: (p) => note({ f: 420 + p * 420 + Math.random() * 60, to: 620 + p * 420, dur: 0.12, vol: 0.07 }),
}
