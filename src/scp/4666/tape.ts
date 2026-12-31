// SCP-4666: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, rnd, poly, glow, oval, dark, fill, span, mix } from '../../views/tapes/kit'
import { note } from '../../audio/sound'

const boom = () => note({ f: 62, to: 34, dur: 1.4, vol: 0.2, attack: 0.02 })
const old = (g: CanvasRenderingContext2D, x: number, y: number, u: number, c: string) => {
  oval(g, c, x + u * 0.02, y - u * 0.94, u * 0.045, u * 0.065, 0.15)
  g.strokeStyle = c
  g.lineCap = 'round'
  const l = (q: number, ...p: number[]) => {
    g.lineWidth = u * q
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(x + p[i] * u, y + p[i + 1] * u)
    g.stroke()
  }
  l(0.1, 0, -0.8, -0.01, -0.52)
  l(0.04, -0.06, -0.8, -0.12, -0.56, -0.1, -0.3)
  l(0.04, 0.06, -0.8, 0.13, -0.58, 0.1, -0.32)
  l(0.05, -0.03, -0.5, -0.05, -0.24, -0.04, 0)
  l(0.05, 0.02, -0.5, 0.05, -0.24, 0.05, 0)
}
const farm = (s: Shot, lit = true, x = 0) => {
  const { g, w, h, t } = s
  const sky = g.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#070c18')
  sky.addColorStop(1, '#1d2b45')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) {
    const tx = ((i / 60) * 1.4 - 0.2) * w + x * 0.4
    const th = h * (0.12 + rnd(i) * 0.17)
    poly(g, '#050a10', [tx - th * 0.22, h * 0.6, tx, h * 0.6 - th, tx + th * 0.22, h * 0.6])
  }
  g.fillStyle = '#8fa3bf'
  g.fillRect(0, h * 0.585, w, h * 0.5)
  const q = g.createLinearGradient(0, h * 0.58, 0, h)
  q.addColorStop(0, 'rgb(20 32 56 / 0.7)')
  q.addColorStop(1, 'rgb(20 32 56 / 0)')
  g.fillStyle = q
  g.fillRect(0, h * 0.58, w, h * 0.42)
  const hx = w * 0.2 + x
  poly(g, '#10151d', [hx - h * 0.2, h * 0.72, hx - h * 0.2, h * 0.5, hx, h * 0.36, hx + h * 0.2, h * 0.5, hx + h * 0.2, h * 0.72])
  poly(g, '#c9d5e6', [hx - h * 0.23, h * 0.515, hx, h * 0.345, hx + h * 0.23, h * 0.515, hx + h * 0.2, h * 0.5, hx, h * 0.375, hx - h * 0.2, h * 0.5])
  if (lit) {
    glow(g, hx + h * 0.04, h * 0.58, h * 0.24, [255, 180, 80], 0.4)
    g.fillStyle = '#ffc766'
    g.fillRect(hx, h * 0.55, h * 0.08, h * 0.08)
  }
  g.fillStyle = 'rgb(235 242 255 / 0.85)'
  for (let i = 0; i < 90; i++) {
    const y = (rnd(i) + (s.calm ? 0 : t * (0.05 + rnd(i + 7) * 0.07))) % 1
    const r = 1 + rnd(i + 5) * 2
    g.fillRect(((rnd(i + 30) + (s.calm ? 0 : t * 0.01)) % 1) * w, y * h, r, r)
  }
}
export const tape: Reel = {
  id: '4666',
  cls: 'Keter',
  route: '/scp/4666',
  ink: '#1f4a7a',
  say: [
    [TX('Snow. A house far from the others.', 'Neve. Uma casa longe das outras.'), TX('A child says there is a man by the trees.', 'Uma criança diz que tem um homem perto das árvores.')],
    [TX('Twelve nights a year, from 21 December.', 'Doze noites por ano, a partir de 21 de dezembro.'), TX('Always north of the 40th parallel.', 'Sempre ao norte do paralelo 40.')],
    [TX('For seven nights, he only watches.', 'Por sete noites, ele só observa.'), TX('He is closer in every photograph.', 'Está mais perto em cada foto.')],
    [TX('From the eighth night, steps on the roof.', 'A partir da oitava, passos no telhado.'), TX('On the twelfth, he comes in.', 'Na décima segunda, ele entra.')],
  ],
  ask: TX('Find him with the light', 'Ache ele com a luz'),
  way: 'find',
  spot: [0.71, 0.6],
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      farm(s)
      if (k > 0.55) old(g, w * 0.82, h * 0.62, h * 0.13, '#0a0f16')
      return dark(s, w * 0.45, h * 0.6, w * 0.85, 0.75)
    }
    if (b === 2) {
      const n = Math.min(6, Math.floor(k * 7))
      farm({ ...s, t: n * 3 }, n < 4)
      const u = h * [0.1, 0.14, 0.2, 0.29, 0.42, 0.62, 1.1][n]
      old(g, w * [0.86, 0.74, 0.8, 0.62, 0.7, 0.56, 0.6][n], h * [0.61, 0.62, 0.65, 0.7, 0.78, 0.92, 1.35][n], u, '#070a0f')
      dark(s, w * 0.55, h * 0.55, w * 0.7, 0.8)
      if ((k * 7) % 1 < 0.05) fill(s, s.calm ? '#101826' : '#dfe8f5')
      return
    }
    if (b === 3) {
      fill(s, '#0b0a0c')
      const on = span(k, 0.55, 0.6)
      g.fillStyle = '#1d2b45'
      g.fillRect(w * 0.3, h * 0.14, w * 0.4, h * 0.6)
      if (k > 0.62) {
        const y = h * mix(0.9, 0.52, span(k, 0.62, 0.95))
        oval(g, '#05070b', w * 0.52, y, h * 0.12, h * 0.17, 0.12)
        poly(g, '#05070b', [w * 0.5 - h * 0.26, y + h * 0.3, w * 0.5, y + h * 0.12, w * 0.5 + h * 0.28, y + h * 0.3, w * 0.5 + h * 0.28, h, w * 0.5 - h * 0.26, h])
      }
      g.fillStyle = '#0b0a0c'
      g.fillRect(w * 0.3, h * 0.74, w * 0.4, h * 0.3)
      g.fillStyle = '#2c2520'
      g.fillRect(w * 0.49, h * 0.14, w * 0.02, h * 0.6)
      g.fillRect(w * 0.3, h * 0.42, w * 0.4, h * 0.02)
      g.fillRect(w * 0.27, h * 0.73, w * 0.46, h * 0.035)
      // dust falls from the ceiling with each step
      const n = Math.floor(k * 8)
      const f = (k * 8) % 1
      if (on < 1) for (let i = 0; i < 26; i++) oval(g, `rgb(180 170 150 / ${0.7 * (1 - f)})`, w * (0.14 + n * 0.12 + (rnd(i + n) - 0.5) * 0.12), h * (f * f * (0.5 + rnd(i) * 0.6)), 1.6)
      return dark(s, w * 0.5, h * 0.45, w * 0.6, 0.7)
    }
    farm(s, false)
    old(g, w * 0.71, h * 0.72, h * 0.26, '#0a0d13')
    dark(s, w * s.hx, h * s.hy, h * 0.34, 0.985)
    glow(g, w * s.hx, h * s.hy, h * 0.3, [255, 236, 190], 0.16)
  },
  hit: (b) => {
    boom()
    if (b === 3) for (let i = 0; i < 4; i++) note({ f: 70, to: 40, dur: 0.22, vol: 0.24, at: 0.5 + i * 1.05 })
  },
}
