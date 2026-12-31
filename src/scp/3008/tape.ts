// SCP-3008: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, fill, rgb, mix, poly, rnd, dark, span, ease, glow, oval } from '../../views/tapes/kit'
import { hush, note } from '../../audio/sound'

type G = CanvasRenderingContext2D
const boom = () => note({ f: 60, to: 34, dur: 1.6, vol: 0.18, attack: 0.03 })
const COL = [[226, 96, 74], [85, 113, 58], [47, 74, 120], [244, 239, 230], [217, 154, 43], [138, 74, 107]]
/** One aisle in perspective. `lit` is how many rows of lights still work, `seed` is the furniture. */
const aisle = (s: Shot, seed: number, z: number, lit: number, m = 1) => {
  const { g, w, h } = s
  fill(s, rgb([28, 18, 42], 1))
  const cx = w * 0.5
  const cy = h * 0.42
  const at = (d: number) => 1 / d
  const L = (d: number) => (d - z < lit ? 1 : 0.14) * m
  for (let i = 15; i >= 1; i--) {
    const d = i + 1 - (z % 1) - 0.45
    if (d <= 0.2) continue
    const id = i + Math.floor(z)
    const a = at(d)
    const b = at(d + 1)
    const l = L(d + z) * mix(1, 0.62, Math.min(1, d / 14))
    const X = (k: number, q: number) => cx + k * w * 0.62 * q
    const F = (q: number) => cy + h * 0.62 * q
    const R = (q: number) => cy - h * 0.52 * q
    poly(g, rgb(id % 2 ? [214, 205, 226] : [201, 191, 215], l), [X(-1, a), F(a), X(1, a), F(a), X(1, b), F(b), X(-1, b), F(b)])
    poly(g, rgb([84, 74, 100], l), [X(-1, a), R(a), X(1, a), R(a), X(1, b), R(b), X(-1, b), R(b)])
    poly(g, rgb([255, 250, 228], l > 0.2 ? 1 : 0.12), [X(-0.3, a * 0.96), R(a * 0.96), X(0.3, a * 0.96), R(a * 0.96), X(0.3, b * 1.1), R(b * 1.1), X(-0.3, b * 1.1), R(b * 1.1)])
    for (const k of [-1, 1]) {
      const c = COL[Math.floor(rnd(id * 7 + k * 3 + seed) * 6)]
      const tall = 0.35 + rnd(id * 3 + k + seed) * 0.95
      const y = (q: number) => F(q) - h * 0.62 * q * tall
      const e = b + (a - b) * 0.16
      poly(g, rgb(c, l * 0.72), [X(k * 0.62, a), y(a), X(k * 0.62, e), y(e), X(k * 0.62, e), F(e), X(k * 0.62, a), F(a)])
      poly(g, rgb(c, l), [X(k * 0.62, a), y(a), X(k * 1.6, a), y(a), X(k * 1.6, a), F(a), X(k * 0.62, a), F(a)])
      if (tall > 0.8) for (let r = 1; r < 4; r++) {
        g.fillStyle = rgb([50, 34, 66], l * 0.8)
        const yy = y(a) + ((F(a) - y(a)) * r) / 4
        g.fillRect(Math.min(X(k * 0.66, a), X(k * 1.6, a)), yy, Math.abs(X(k * 1.6, a) - X(k * 0.66, a)), Math.max(1, h * 0.012 * a))
      }
    }
  }
}
const staff = (g: G, x: number, y: number, u: number, m: number, sway = 0) => {
  const skin = rgb([206, 190, 176], m)
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = rgb([38, 44, 52], m)
  g.lineWidth = u * 0.075
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(x + d * u * 0.045, y - u * 0.46)
    g.lineTo(x + d * u * 0.06 + sway * u * 0.05 * d, y)
    g.stroke()
  }
  poly(g, rgb([63, 107, 82], m), [x - u * 0.13, y - u * 0.8, x + u * 0.13, y - u * 0.8, x + u * 0.09, y - u * 0.42, x - u * 0.09, y - u * 0.42])
  g.strokeStyle = skin
  g.lineWidth = u * 0.04
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(x + d * u * 0.13, y - u * 0.77)
    g.lineTo(x + d * u * 0.2, y - u * 0.46)
    g.lineTo(x + d * u * (0.17 + sway * 0.03), y - u * 0.1)
    g.stroke()
  }
  oval(g, skin, x, y - u * 0.91, u * 0.058, u * 0.1)
}
export const tape: Reel = {
  id: '3008',
  cls: 'Euclid',
  route: '/scp/3008',
  ink: '#3b2a55',
  say: [
    [TX('Someone went in to buy a shelf.', 'Alguém entrou para comprar uma estante.'), TX('The back wall never comes.', 'A parede do fundo não chega nunca.')],
    [TX('On the outside, a common shop.', 'Por fora, uma loja comum.'), TX('Inside, nobody has found the end.', 'Por dentro, ninguém achou o fim.')],
    [TX('This aisle. And this aisle, a second later.', 'Este corredor. E ele de novo, um segundo depois.'), TX('Do not look away from the way out.', 'Não tire os olhos da saída.')],
    [TX('At ten at night the lights go off.', 'Às dez da noite as luzes apagam.'), TX('“The store is now closed. Please exit the building.”', '“A loja está fechada. Por favor, saia do prédio.”')],
  ],
  ask: TX('Find the door with the light', 'Ache a porta com a luz'),
  way: 'find',
  spot: [0.72, 0.42],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) return aisle(s, 3, s.calm ? 1 : t * 1.3, 99)
    if (b === 2) {
      const n = Math.floor(k * 5)
      aisle(s, 11 + n * 13, 1.2, 99, (k * 5) % 1 < 0.05 && !s.calm ? 0.35 : 1)
      return dark(s, w * 0.5, h * 0.45, w * 0.8, 0.6)
    }
    if (b === 3) {
      const z = s.calm ? 2 : 2 + t * 0.1
      const lit = k < 0.12 ? 99 : Math.max(0, mix(13, 0, span(k, 0.12, 0.42)))
      aisle(s, 5, z, lit, 1)
      if (k > 0.5) {
        const a = ease((k - 0.5) * 2)
        glow(g, w * 0.5, h * 0.55, w * 0.3, [220, 206, 240], 0.22)
        for (const [i, [px, z2]] of [[0.5, 0.5], [0.34, 0.36], [0.67, 0.32]].entries()) staff(g, w * px, h * mix(0.62, 0.78, a) + z2 * h * 0.3 * a, h * z2 * mix(0.9, 1.5, a), 0.5 - i * 0.09, s.calm ? 0 : Math.sin(t * 2.4 + i))
      }
      return
    }
    // a torch in the dark, and one door that is not like the others
    aisle(s, 21, 2.4, 99, 0.9)
    const dx = w * 0.72
    const dy = h * 0.42
    g.fillStyle = '#fffef0'
    g.fillRect(dx - h * 0.05, dy - h * 0.09, h * 0.1, h * 0.18)
    const x = s.hx * w
    const y = s.hy * h
    const r = h * mix(0.3, 1.4, ease(s.p))
    const q = g.createRadialGradient(x, y, 0, x, y, r)
    q.addColorStop(0, 'rgb(14 8 24 / 0)')
    q.addColorStop(0.55, 'rgb(14 8 24 / 0.35)')
    q.addColorStop(1, 'rgb(14 8 24 / 0.97)')
    g.fillStyle = q
    g.fillRect(0, 0, w, h)
    glow(g, dx, dy, h * (0.1 + s.p * 0.5), [255, 252, 224], 0.14 + s.p * 0.7)
  },
  hit: (b) => {
    if (b === 3) {
      for (let i = 0; i < 9; i++) hush({ f: 380, to: 90, dur: 0.16, vol: 0.4 - i * 0.03, at: 0.9 + i * 0.27 })
      ;[196, 185, 196, 165].forEach((f, i) => note({ f, dur: 0.26, vol: 0.05, at: 4.6 + i * 0.3, type: 'sawtooth', attack: 0.04 }))
    } else if (b === 2) for (let i = 0; i < 5; i++) hush({ f: 1700, q: 2, dur: 0.06, vol: 0.2, at: i * 1.6 })
    else boom()
  },
}
