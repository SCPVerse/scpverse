// The tape of SCP-1032: the high-speed camera of the cell, which has to be watched every day for hands passing twelve.
// From the article: 26 hands, white text, a lens of at least twenty times, and the ten thousand dollars of October 1993
// that did not save a hot dog place. The gesture: one of the hands is nearly there; find it before it arrives.
import { hush, note } from '../../audio/sound'
import { blade, face, glass, plate, R, spot, type Blade } from '../pages/scp1032-dial'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const KEYS = ['spin', 'tape', 'tape', 'tape', 'ad', 'coffee', 'humor', 'said', 'tape', 'tape', 'minute', 'place', 'tape', 'tape', 'contain', 'hour', 'tape', 'tape', 'tape', 'quiet', 'page', 'tip', 'tape', 'tape', 'tape', 'jabber']
/** Nobody stands near twelve but number 16, which is almost there. */
const DEG = [40, 68, 292, 207, 236, 158, 154, 44, 118, 84, 262, 62, 306, 100, 200, 349, 26, 226, 172, 129, 282, 247, 188, 196, 320, 74]
const made: Partial<Record<string, Blade[]>> = {}
const blades = (L: Shot['L']) => (made[L] ??= KEYS.map((k, i) => blade({ n: i + 1, k, from: 0, to: 1, ...(k === 'tape' ? { tape: true as const } : {}) }, L)))
/** The dial, `r` pixels in radius, and how far number 16 still has to go. */
const clock = (s: Shot, x: number, y: number, r: number, left: number, m = 1) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(r / R, r / R)
  oval(g, '#2f3841', 0, 0, 248)
  oval(g, '#9aa7b0', -5, -6, 240)
  oval(g, '#59656f', 0, 0, 222)
  plate(g)
  const t = s.calm ? 0 : s.t
  face(g, { blades: blades(s.L), deg: DEG.map((d, i) => (i === 15 ? 360 - left : i === 0 ? d + t * 150 : i === 10 ? d + t * 6 : d + t * 0.05)), on: 0, wax: null, lit: [] })
  if (m < 1) oval(g, `rgb(10 10 22 / ${1 - m})`, 0, 0, 250)
  g.restore()
}
/** A round window on the same dial, twenty times nearer. */
const lens = (s: Shot, x: number, y: number, D: number, n: number, at: number, deg: number) => {
  const { g } = s
  const b = blades(s.L)[n - 1]
  const last = b.words.length - 1
  const i = Math.min(last, Math.floor(at))
  const p = mix(spot(b, i, deg), spot(b, Math.min(last, i + 1), deg), at - i)
  const a = ((deg - 90) * Math.PI) / 180
  g.save()
  oval(g, '#5a3d12', x, y, D / 2 + 13)
  oval(g, '#d8a648', x, y, D / 2 + 11)
  g.beginPath()
  g.arc(x, y, D / 2, 0, 7)
  g.clip()
  g.translate(x - D / 2, y - D / 2)
  const d = DEG.slice()
  d[n - 1] = deg
  const flat = (deg % 360) - 90 - (deg % 360 > 180 ? 180 : 0)
  glass(g, { blades: blades(s.L), deg: d, on: n, wax: null, lit: [] }, { D, u: D / 235, x: Math.cos(a) * p, y: Math.sin(a) * p, turn: ((flat - Math.max(-12, Math.min(12, flat))) * Math.PI) / 180, ghost: 0, fresh: 1, ghostText: '', calm: false, off: false })
  g.restore()
}
/** What the camera writes over the picture: only corners and a red dot. */
const frame = (g: G, w: number, h: number) => {
  g.strokeStyle = 'rgb(240 244 248 / 0.7)'
  g.lineWidth = 3
  for (const [x, y, a, b] of [[0.05, 0.07, 1, 1], [0.95, 0.07, -1, 1], [0.05, 0.93, 1, -1], [0.95, 0.93, -1, -1]]) {
    g.beginPath()
    g.moveTo(w * x + a * w * 0.05, h * y)
    g.lineTo(w * x, h * y)
    g.lineTo(w * x, h * y + b * w * 0.05)
    g.stroke()
  }
  oval(g, '#e0402e', w * 0.9, h * 0.125, w * 0.009)
}

export const reel1032: Reel = {
  id: '1032',
  cls: 'Euclid',
  route: '#/scp/1032',
  ink: '#b9bec6',
  say: [
    [TX('A silver alarm clock with twenty-six hands.', 'Um despertador de prata com vinte e seis ponteiros.'), TX('None of them tells the time. A camera watches them all day.', 'Nenhum mostra as horas. Uma câmera olha para eles o dia todo.')],
    [TX('The lens is twenty times. Each hand has a line written on it.', 'A lente é de vinte vezes. Cada ponteiro tem uma frase escrita.'), TX('It says what will be over when the hand gets to twelve.', 'Ela diz o que vai acabar quando o ponteiro chegar às doze.')],
    [TX('October 1993. A hand says that a hot dog place is going to close.', 'Outubro de 1993. Um ponteiro diz que uma lanchonete de cachorro-quente vai fechar.'), TX('The Foundation pays ten thousand dollars so that it will not.', 'A Fundação paga dez mil dólares para ela não fechar.')],
    [TX('The owner did the place up. He gave it a new name.', 'O dono reformou tudo. E deu outro nome à lanchonete.'), TX('The old one was over at the hour on the clock.', 'A antiga acabou na hora do relógio.')],
  ],
  ask: TX('Find the one about to arrive', 'Ache o que vai chegar agora'),
  way: 'find',
  spot: [0.452, 0.285],
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      fill(s, '#252838')
      glow(g, w * 0.2, h * 0.5, w * 0.6, [255, 200, 120], 0.35)
      clock(s, w * 0.5, h * mix(0.56, 0.54, k), h * mix(0.36, 0.43, ease(k)), 24)
      frame(g, w, h)
    } else if (b === 2) {
      // along hand 12, a piece at a time: the one that spoke of the hot dog place
      fill(s, '#252838')
      clock(s, w * 0.5, h * 0.54, h * 0.62, 24, 0.55)
      const n = blades(s.L)[11].words.length - 1
      lens(s, w * 0.5, h * 0.47, h * 0.66, 12, n * ease(span(k, 0.08, 0.94)), 62)
      frame(g, w, h)
    } else if (b === 3) {
      // the front of the place: the old sign comes down, and at that moment, on the wall, a hand is at the top
      const sky = g.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#f0a35e')
      sky.addColorStop(1, '#f7d9a0')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      const down = ease(span(k, 0.3, 0.52))
      const up = ease(span(k, 0.56, 0.8))
      poly(g, mix(0, 1, up) > 0.5 ? '#3f7a86' : '#b9583c', [w * 0.08, h * 0.2, w * 0.72, h * 0.2, w * 0.72, h * 0.86, w * 0.08, h * 0.86])
      if (up <= 0.5) for (let i = 0; i < 9; i++) poly(g, 'rgb(90 30 16 / 0.3)', [w * (0.1 + rnd(i) * 0.58), h * (0.24 + rnd(i + 9) * 0.56), w * (0.16 + rnd(i) * 0.58), h * (0.24 + rnd(i + 9) * 0.56), w * (0.16 + rnd(i) * 0.58), h * (0.255 + rnd(i + 9) * 0.56), w * (0.1 + rnd(i) * 0.58), h * (0.255 + rnd(i + 9) * 0.56)])
      poly(g, '#ffe6a6', [w * 0.13, h * 0.54, w * 0.5, h * 0.54, w * 0.5, h * 0.74, w * 0.13, h * 0.74])
      poly(g, '#5a2b1c', [w * 0.55, h * 0.5, w * 0.67, h * 0.5, w * 0.67, h * 0.86, w * 0.55, h * 0.86])
      oval(g, '#d8a648', w * 0.57, h * 0.69, w * 0.008)
      // whoever is behind the counter goes on working
      oval(g, '#8d5a3b', w * 0.31, h * 0.61, w * 0.026, h * 0.045)
      poly(g, '#f6efe0', [w * 0.27, h * 0.74, w * 0.285, h * 0.665, w * 0.335, h * 0.665, w * 0.35, h * 0.74])
      poly(g, '#f6efe0', [w * 0.288, h * 0.58, w * 0.332, h * 0.58, w * 0.337, h * 0.535, w * 0.283, h * 0.535])
      for (let i = 0; i < 9; i++) poly(g, (i % 2 ? '#fff6e4' : up > 0.5 ? '#e0a13a' : '#c43c2c'), [w * (0.1 + i * 0.047), h * 0.46, w * (0.147 + i * 0.047), h * 0.46, w * (0.143 + i * 0.05), h * 0.54, w * (0.093 + i * 0.05), h * 0.54])
      poly(g, '#8a7a6a', [0, h * 0.86, w, h * 0.86, w, h, 0, h])
      // the sausage that was the sign
      g.save()
      g.translate(w * 0.36, h * mix(0.33, 1.2, down))
      g.rotate(down * 0.5)
      poly(g, '#fff6e4', [-w * 0.19, -h * 0.085, w * 0.19, -h * 0.085, w * 0.19, h * 0.085, -w * 0.19, h * 0.085])
      oval(g, '#e2ab5c', 0, 0, w * 0.14, h * 0.06)
      oval(g, '#b5402a', 0, -h * 0.008, w * 0.155, h * 0.028)
      g.strokeStyle = '#f3c83c'
      g.lineWidth = h * 0.012
      g.beginPath()
      for (let i = 0; i <= 30; i++) g.lineTo(w * (-0.12 + i * 0.008), -h * 0.01 + Math.sin(i * 0.9) * h * 0.012)
      g.stroke()
      g.restore()
      if (up > 0) {
        // the new one says something else
        g.save()
        g.globalAlpha = up
        poly(g, '#fff6e4', [w * 0.17, h * 0.25, w * 0.55, h * 0.25, w * 0.55, h * 0.42, w * 0.17, h * 0.42])
        poly(g, '#e0a13a', [w * 0.27, h * 0.36, w * 0.33, h * 0.275, w * 0.36, h * 0.32, w * 0.39, h * 0.275, w * 0.45, h * 0.36, w * 0.445, h * 0.39, w * 0.275, h * 0.39])
        for (const X of [0.27, 0.36, 0.45]) oval(g, '#c43c2c', w * X, h * 0.3, w * 0.01)
        g.restore()
      }
      // the clock, miles away from there
      g.save()
      oval(g, 'rgb(20 14 30 / 0.45)', w * 0.838, h * 0.375, h * 0.25)
      clock(s, w * 0.83, h * 0.36, h * 0.2, k < 0.52 ? mix(14, 0.4, span(k, 0, 0.52)) : 360 - (k - 0.52) * 40)
      g.restore()
    } else {
      // yours: twenty-six hands in the dark, and one that is almost there
      const p = ease(s.p)
      fill(s, '#1a1a28')
      const r = h * 0.4
      clock(s, w * 0.5, h * 0.53, r, p >= 1 ? Math.max(0, 360 - Math.max(0, s.s - 0.2) * 9) % 360 : mix(11, 0.5, p))
      const X = mix(s.hx, 0.452, p) * w
      const Y = mix(s.hy, 0.285, p) * h
      dark(s, X, Y, w * mix(0.2, 0.42, p), mix(0.9, 0.62, p))
      if (p > 0.04) lens(s, X, Y, h * mix(0.2, 0.36, p), 16, blades(s.L)[15].words.length - 1 ? ease(span(p, 0.2, 0.9)) : 0, 349 + p * 10)
      return
    }
    dark(s, w * 0.5, h * 0.5, w * 0.98, 0.45)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 7; i++) note({ f: [2300, 3050, 1500][i % 3], dur: 0.03, vol: 0.02, type: 'triangle', at: 0.3 + i * 0.41 })
    if (b === 2) hush({ f: 2600, to: 1400, q: 1.2, dur: 1.4, vol: 0.02, attack: 0.4 })
    if (b === 3) note({ f: 3100, to: 2500, dur: 0.05, vol: 0.05, type: 'triangle', at: 2.4 })
  },
  work: (p) => note({ f: 1500 + p * 1500, dur: 0.03, vol: 0.014, type: 'triangle' }),
}
