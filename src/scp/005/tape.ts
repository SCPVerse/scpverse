// The tape of SCP-005: two volunteers and one clock. The key lies still for the first and stands up for the second.
// Your part is to look over a wardrobe until you find what is not only an ornament.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const BR = '#c8912f', BD = '#7a5214', BH = '#f3d68e', INK = '#2b2a26'
const SPOT: [number, number] = [0.68, 0.36]

/** The key, bow at x, y; `a` in radians from straight up; `z` its length. */
const key = (g: G, x: number, y: number, z: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(z / 100, z / 100)
  for (const [c, d] of [[BD, 0], [BR, 1.6]] as const) {
    g.fillStyle = c
    g.fillRect(-4.5 + d / 2, -100 + d, 9 - d, 84)
    g.fillRect(3, -95 + d, 21 - d, 9 - d)
    g.fillRect(3, -82 + d, 21 - d, 12 - d)
    g.strokeStyle = c
    g.lineWidth = 8.5 - d * 1.9
    for (const [q, w] of [[0, -12], [-13, 6], [13, 6]]) g.beginPath(), g.arc(q, w, 12.5, 0, 7), g.stroke()
  }
  g.fillStyle = BH
  g.fillRect(-2.2, -95, 1.8, 72)
  oval(g, BH, 0, 0, 3)
  g.restore()
}
const paper = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#e9bda6')
  g.strokeStyle = '#dda68e'
  g.lineWidth = h * 0.005
  const d = h * 0.13
  for (let j = 0; j < 9; j++) for (let i = -1; i < w / d + 1; i++) for (const q of [0.5, 0.32]) g.beginPath(), g.arc((i + (j % 2 ? 0.5 : 0)) * d, j * d, d * q, Math.PI, 0), g.stroke()
}
const board = (s: Shot, y: number) => {
  const { g, w, h } = s
  g.fillStyle = '#2b5d50'
  g.fillRect(0, y, w, h)
  g.fillStyle = '#4b8472'
  g.fillRect(0, y, w, h * 0.012)
  g.fillStyle = '#244f44'
  for (let i = 0; i < 4; i++) g.fillRect(w * (0.02 + i * 0.25), y + h * 0.05, w * 0.21, h)
}
/** The clock on its box. `t` turns the hands, `o` slides the drawer. */
const clock = (g: G, x: number, y: number, z: number, t: number, o: number) => {
  const r = (a: number, b: number, c: number, d: number, f: string) => { g.fillStyle = f; g.fillRect(a, b, c, d) }
  g.save()
  g.translate(x, y)
  g.scale(z, z)
  r(-90, -72, 180, 72, '#56281a')
  r(-88, -74, 176, 68, '#7d3f26')
  r(-72, -62, 144, 44, '#24100a')
  if (o > 0.02) poly(g, '#f7ecd8', [-48, -36, -44, -36 - 44 * o, 46, -34 - 44 * o, 52, -36])
  r(-72, -62 + o * 24, 144, 44, '#9c5535')
  oval(g, BR, 0, -40 + o * 24, 9)
  g.fillStyle = '#7d3f26'
  g.beginPath()
  g.moveTo(-82, -74)
  g.bezierCurveTo(-76, -114, -64, -130, -60, -138)
  g.bezierCurveTo(-88, -240, -80, -286, 0, -290)
  g.bezierCurveTo(80, -286, 88, -240, 60, -138)
  g.bezierCurveTo(64, -130, 76, -114, 82, -74)
  g.fill()
  poly(g, '#2b140c', [-10, -158, 10, -158, 26, -86, -26, -86])
  oval(g, BR, 0, -212, 57)
  oval(g, '#f7ecd8', 0, -212, 50)
  g.strokeStyle = INK
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = i % 3 ? 2.5 : 5; g.beginPath(); g.moveTo(Math.sin(a) * 40, -212 - Math.cos(a) * 40); g.lineTo(Math.sin(a) * 45, -212 - Math.cos(a) * 45); g.stroke() }
  for (const [a, l, q] of [[t / 12 + 4.3, 26, 7], [t + 2.1, 38, 4]]) g.lineWidth = q, g.beginPath(), g.moveTo(0, -212), g.lineTo(Math.sin(a) * l, -212 - Math.cos(a) * l), g.stroke()
  g.restore()
}
/** A flat hand and sleeve coming from below. */
const hand = (g: G, x: number, y: number, z: number, c: string, skin: string) => {
  g.save()
  g.translate(x, y)
  g.scale(z, z)
  poly(g, c, [-34, 60, 34, 60, 60, 400, -50, 400])
  poly(g, '#f7ecd8', [-36, 48, 36, 48, 38, 66, -38, 66])
  g.fillStyle = skin
  g.beginPath()
  g.roundRect(-28, -22, 56, 76, 22)
  g.fill()
  for (let i = 0; i < 4; i++) g.beginPath(), g.roundRect(-28 + i * 14.4, -44 + Math.abs(i - 1.5) * 5, 13, 50, 6.5), g.fill()
  g.restore()
}

export const tape: Reel = {
  id: '005',
  cls: 'Safe',
  route: '/scp/005',
  ink: '#c8912f',
  say: [
    [TX('One key. Nearly every lock there is.', 'Uma chave. Quase todas as fechaduras que existem.')],
    [TX('Made to look like thousands of others, about 1920.', 'Igual a milhares de outras, de mais ou menos 1920.'), TX('It opens locks with no hole, too.', 'Abre até fechadura sem buraco.')],
    [TX('This volunteer says: a clock.', 'Este voluntário diz: um relógio.'), TX('The key stays where it is.', 'A chave fica onde está.')],
    [TX('This one pulls the drawer, and sees the hands jump.', 'Esta puxa a gaveta e vê os ponteiros pularem.'), TX('The key was already on its way.', 'A chave já estava a caminho.')],
  ],
  ask: TX('Find the lock', 'Ache a fechadura'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      // on red velvet, turning over by itself
      fill(s, '#571a28')
      glow(g, w * 0.5, h * 0.46, w * 0.5, [160, 60, 80], 0.6)
      const a = calm ? -0.9 : mix(-1.9, -0.6, ease(k * 1.2))
      g.globalAlpha = 0.3
      key(g, w * 0.4 + h * 0.02, h * 0.72 + h * 0.03, h * 0.62, a + 1.5)
      g.globalAlpha = 1
      key(g, w * 0.4, h * 0.72, h * 0.62, a + 1.5)
    } else if (b === 2 || b === 3) {
      paper(s)
      board(s, h * 0.72)
      const two = b === 3
      const tug = two ? Math.sin(span(k, 0.1, 0.34) * Math.PI) : 0
      const op = two ? span(k, 0.74, 0.86) : 0
      clock(g, w * 0.44, h * 0.73, h * 0.0021, 0.8 * tug + span(k, 0.6, 0.76) * (two ? 14.7 : 0), 0.24 * tug + op)
      // tray
      oval(g, BD, w * 0.76, h * 0.9, w * 0.13, h * 0.055)
      oval(g, '#7a2a3a', w * 0.76, h * 0.892, w * 0.12, h * 0.045)
      if (!two) {
        const x = mix(1.1, 0.44, span(k, 0.08, 0.4)), back = span(k, 0.72, 0.95)
        const at = calm ? 0.44 : mix(x, 1.1, back)
        key(g, w * at, h * 0.3 + h * 0.34, h * 0.34, 0)
        hand(g, w * at, h * 0.68, h * 0.0021, '#34535e', '#c98a63')
      } else {
        const up = span(k, 0.28, 0.4), go = span(k, 0.44, 0.58)
        const [x, y] = [mix(w * 0.8, w * 0.44, go), mix(h * 0.89, h * 0.285 + h * 0.3, go)]
        const gone = span(k, 0.58, 0.63)
        if (gone < 1) key(g, x, mix(y, h * 0.285, gone), h * 0.3 * (1 - gone * 0.8), mix(mix(-1.57, -0.62, up), 0, go))
        else {
          g.save()
          g.translate(w * 0.44, h * 0.285)
          g.rotate(span(k, 0.63, 0.74) * 1.57)
          g.fillStyle = BD
          g.fillRect(-h * 0.014, -h * 0.06, h * 0.028, h * 0.12)
          g.fillStyle = BR
          g.fillRect(-h * 0.009, -h * 0.056, h * 0.018, h * 0.112)
          g.restore()
        }
        if (k < 0.44) hand(g, w * 0.44, h * (0.7 + 0.03 * tug) + h * 0.6 * span(k, 0.36, 0.44), h * 0.0019, '#a8432c', '#8a5638')
      }
    } else {
      // a wardrobe with carved flowers: one of them is round over a flared stem
      paper(s)
      g.fillStyle = '#56281a'
      g.fillRect(w * 0.12, h * 0.05, w * 0.76, h)
      g.fillStyle = '#7d3f26'
      g.fillRect(w * 0.14, h * 0.08, w * 0.355, h)
      g.fillRect(w * 0.505, h * 0.08, w * 0.355, h)
      if (p > 0.6) (g.fillStyle = `rgb(255 238 190 / ${span(p, 0.6, 1)})`), g.fillRect(w * 0.494, h * 0.08, w * 0.012 + w * 0.03 * span(p, 0.8, 1), h)
      const petals = (x: number, y: number, r: number, n: number) => {
        g.strokeStyle = '#9c5535'
        g.lineWidth = h * 0.014
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x + r * 0.7, y + r * 2.4, x, y + r * 4)
        g.stroke()
        for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; oval(g, i % 2 ? '#9c5535' : '#b06a45', x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.46, r * 0.3, a) }
        oval(g, '#56281a', x, y, r * 0.5)
      }
      petals(w * 0.24, h * 0.3, h * 0.085, 8)
      petals(w * 0.39, h * 0.47, h * 0.07, 6)
      petals(w * 0.28, h * 0.72, h * 0.075, 7)
      petals(w * 0.6, h * 0.66, h * 0.07, 6)
      petals(w * 0.78, h * 0.6, h * 0.08, 8)
      const [x, y] = [w * SPOT[0], h * SPOT[1]], r = h * 0.075
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; oval(g, i % 2 ? '#9c5535' : '#b06a45', x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.4, r * 0.28, a) }
      const see = `rgb(${mix(86, 16, p)} ${mix(40, 8, p)} ${mix(26, 5, p)})`
      poly(g, see, [x - r * 0.42, y + r * 0.3, x + r * 0.42, y + r * 0.3, x + r * 0.75, y + r * 2.5, x - r * 0.75, y + r * 2.5])
      oval(g, see, x, y, r * 0.7)
      // the key in your hand leans to where it wants to go
      const kx = w * 0.46, ky = h * 0.93
      const want = Math.atan2(x - kx, ky - y)
      const idle = calm ? -1.1 : -1.1 + Math.sin(t * 1.6) * 0.05
      key(g, kx, ky, h * 0.34, mix(idle, want, ease(p)))
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.45)
  },
  hit: (b) => {
    if (b === 0) sfx('chave', { vol: 0.5 })
    if (b === 2) sfx('metal', { vol: 0.2, rate: 0.7, at: 1.6 })
    if (b === 3) sfx('gaveta', { vol: 0.4, at: 0.6 }), note({ f: 620, to: 930, dur: 0.5, vol: 0.05, at: 1.5, attack: 0.05 }), sfx('trinco', { vol: 0.6, at: 3.2 })
    if (b === 4) hush({ f: 700, to: 300, dur: 0.4, vol: 0.04 })
  },
  work: (p) => {
    if (Math.random() < 0.05) note({ f: 520 + p * 420, to: 560 + p * 460, type: 'sine', dur: 0.14, vol: 0.02, attack: 0.02 })
  },
}
