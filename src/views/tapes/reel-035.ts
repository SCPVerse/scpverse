// The tape of SCP-035: hours of interview with one voice on them, and a face that changes in every picture at once, this one
// included. Your part is to look at something else while it is looking at you.
import { hush, note } from '../../audio/sound'
import { part, PARTS } from '../pages/scp035-art'
import { dark, ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from './kit'

const SHELL = 'M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C-46 110 -84 44 -86 -18C-88 -76 -56 -112 0 -112z'
const HALF = 'M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C22 70 30 -40 0 -112z'
const RUN = 'M-44 -14q5 40 1 84q-3 20 -8 0q-2 -44 1 -84zM-27 -16q4 24 2 48q-3 14 -6 0q0 -24 0 -48zM38 -14q5 56 0 112q-4 22 -9 0q1 -56 2 -112zM-14 78q5 30 1 62q-4 18 -9 0q0 -34 2 -62z'
const INK = '#141f1d'
/** `k`: comedy 0, tragedy 1. */
const mask = ({ g }: Shot, x: number, y: number, u: number, k: number, a = 1, line = false) => {
  g.save()
  g.globalAlpha *= a
  g.translate(x, y)
  g.scale(u, u)
  g.lineCap = 'round'
  g.fillStyle = '#f7f5ee'
  g.fill(new Path2D(SHELL))
  if (!line) (g.fillStyle = '#cbd0cc'), g.fill(new Path2D(HALF)), (g.fillStyle = INK), g.fill(new Path2D(RUN))
  else (g.strokeStyle = INK), (g.lineWidth = 6), g.stroke(new Path2D(SHELL))
  for (const p of PARTS) {
    const d = new Path2D(part(p, k))
    if (p === 'el' || p === 'er' || p === 'mo') (g.fillStyle = INK), g.fill(d)
    else if (!line || p[0] === 'b') (g.strokeStyle = line ? INK : '#98a19d'), (g.lineWidth = 6), g.stroke(d)
  }
  g.restore()
}
const wall = (s: Shot, l = 1) => {
  const { g, w, h } = s
  const c = (r: number, q: number, b: number) => `rgb(${Math.round(r * l)} ${Math.round(q * l)} ${Math.round(b * l)})`
  fill(s, c(188, 198, 194))
  g.strokeStyle = c(139, 152, 149)
  g.lineWidth = h * 0.008
  g.beginPath()
  for (let i = 1; i < 6; i++) g.moveTo((w * i) / 6, 0), g.lineTo((w * i) / 6, h)
  for (let i = 1; i < 4; i++) g.moveTo(0, (h * i) / 4), g.lineTo(w, (h * i) / 4)
  g.stroke()
}
/** The dial of the recorder. `v` 0 is silence. */
const dial = ({ g }: Shot, x: number, y: number, u: number, v: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = '#2f4346'
  g.fillRect(-62, -48, 124, 92)
  g.fillStyle = '#fbf7e6'
  g.fillRect(-52, -38, 104, 72)
  g.strokeStyle = '#2f4346'
  g.lineWidth = 3
  g.beginPath()
  g.arc(0, 32, 56, Math.PI * 1.22, Math.PI * 1.78)
  g.stroke()
  g.save()
  g.beginPath()
  g.rect(-52, -38, 104, 72)
  g.clip()
  const r = mix(-0.78, 0.7, v)
  g.strokeStyle = '#c0341d'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(0, 32)
  g.lineTo(Math.sin(r) * 60, 32 - Math.cos(r) * 60)
  g.stroke()
  g.restore()
  oval(g, '#2f4346', 0, 34, 7)
  g.restore()
}
/** Somebody seen from behind, sitting still. */
const back = ({ g }: Shot, x: number, y: number, u: number, c: string) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = c
  oval(g, c, 0, -96, 25, 30)
  g.fillRect(-10, -74, 20, 22)
  g.beginPath()
  g.moveTo(-64, 40)
  g.quadraticCurveTo(-64, -50, -12, -58)
  g.lineTo(12, -58)
  g.quadraticCurveTo(64, -50, 64, 40)
  g.fill()
  g.restore()
}

export const reel035: Reel = {
  id: '035',
  cls: 'Keter',
  route: '#/scp/035',
  ink: '#8a2444',
  say: [
    [TX('In this film, the mask was not smiling.', 'Neste filme, a máscara não sorria.'), TX('Now it is, and so are the pictures of it.', 'Agora sorri, e os retratos dela também.')],
    [TX('A porcelain mask that people long to put on.', 'Uma máscara de porcelana que dá vontade de pôr no rosto.'), TX('Whoever does stops being the one who talks.', 'Quem põe deixa de ser quem fala.')],
    [TX('A long interview.', 'Uma entrevista longa.'), TX('The tape has one voice on it: “Yes. Of course. Yes.”', 'Na fita há uma voz só: “Sim. Claro. Sim.”')],
    [TX('Some of the staff tried to get it out.', 'Alguns funcionários tentaram tirá-la de lá.'), TX('The mask had talked them into it.', 'A máscara tinha convencido cada um deles.')],
  ],
  ask: TX('Look at something else', 'Olhe para outra coisa'),
  way: 'find',
  spot: [0.8, 0.4],
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const breath = calm ? 0 : Math.sin(t * 1.4) * 0.008
    if (b === 0) {
      wall(s, 0.86)
      glow(g, w * 0.5, h * 0.44, h * 0.62, [255, 246, 214], 0.5)
      const f = 1 - span(k, 0.34, 0.52)
      mask(s, w * 0.5, h * 0.46, h * (0.0031 + breath * 0.004), f)
      // the photograph and the sketch beside it, in the same moment
      for (const [x, y, u, r] of [[0.17, 0.36, 0.00115, -0.05], [0.83, 0.4, 0.00105, 0.06]]) {
        g.save()
        g.translate(w * x, h * y)
        g.rotate(r)
        g.fillStyle = r < 0 ? '#ffffff' : '#f5edd6'
        g.fillRect(-h * 0.14, -h * 0.17, h * 0.28, h * 0.35)
        mask(s, 0, -h * 0.01, h * u, f, 1, true)
        g.restore()
      }
    } else if (b === 2) {
      wall(s, 0.6)
      glow(g, w * 0.5, h * 0.36, h * 0.5, [255, 246, 214], 0.36)
      mask(s, w * 0.5, h * 0.35, h * 0.00215, 0)
      back(s, w * 0.5, h * 1.02, h * mix(0.0028, 0.0033, ease(k)), '#1d2a2c')
      // three words in three hours
      const say = [0.5, 0.66, 0.84].some((q) => k > q && k < q + 0.055)
      dial(s, w * 0.83, h * 0.42, h * 0.0021, say ? (calm ? 0.6 : 0.52 + Math.sin(t * 17) * 0.16) : 0)
    } else if (b === 3) {
      // a corridor, and people walking down it with one thought
      fill(s, '#2a3a3b')
      poly(g, '#3d5052', [0, 0, w * 0.36, h * 0.2, w * 0.36, h * 0.66, 0, h])
      poly(g, '#34474a', [w, 0, w * 0.64, h * 0.2, w * 0.64, h * 0.66, w, h])
      poly(g, '#51666a', [w * 0.36, h * 0.66, w * 0.64, h * 0.66, w, h, 0, h])
      g.fillStyle = '#1b292b'
      g.fillRect(w * 0.36, h * 0.2, w * 0.28, h * 0.46)
      const open = span(k, 0.5, 0.95)
      glow(g, w * 0.5, h * 0.44, h * 0.42, [255, 232, 196], open * 0.8)
      if (open) {
        g.save()
        g.beginPath()
        g.rect(w * (0.5 - 0.14 * open), h * 0.2, w * 0.28 * open, h * 0.46)
        g.clip()
        g.fillStyle = '#f3dcc0'
        g.fillRect(0, 0, w, h)
        mask(s, w * 0.5, h * 0.42, h * 0.00145, 0)
        g.restore()
      }
      for (let i = 0; i < 4; i++) {
        const q = Math.min(0.92, k * 0.75 + i * 0.09)
        const x = mix([0.2, 0.78, 0.36, 0.64][i], [0.43, 0.57, 0.47, 0.53][i], q)
        const bob = calm ? 0 : Math.sin(t * 4 + i * 1.7) * h * 0.005
        back(s, w * x, h * mix(1.06, 0.66, q) + bob, h * mix(0.0034, 0.0011, q), ['#0f1b1d', '#152426', '#122022', '#182a2c'][i])
      }
    } else {
      // it stays in front. The needle is over there, lying still
      const away = ease(p)
      wall(s, 0.5)
      glow(g, w * mix(0.38, 0.8, away), h * 0.41, h * 0.5, [255, 246, 214], 0.55)
      mask(s, w * mix(0.38, 0.18, away), h * 0.44, h * mix(0.0033, 0.0019, away) * (1 + breath), away, 1 - away * 0.72)
      dial(s, w * 0.8, h * 0.4, h * mix(0.0013, 0.0029, away), 0)
    }
    dark(s, w * 0.5, h * 0.5, w * 0.86, b === 4 ? 0.62 : 0.5)
  },
  hit: (b) => {
    const breathe = (n: number) => { for (let i = 0; i < n; i++) hush({ f: 3300 + (i % 3) * 600, to: 2400, q: 1.6, dur: 0.24, vol: 0.03, at: i * 0.3, pan: i % 2 ? 0.5 : -0.5, attack: 0.09 }) }
    if (b === 0) breathe(4)
    if (b === 2) breathe(9), [3.9, 5.1, 6.5].forEach((at) => note({ f: 190, to: 150, type: 'triangle', dur: 0.16, vol: 0.05, at, attack: 0.02 }))
    if (b === 3) for (let i = 0; i < 8; i++) hush({ f: 180, q: 1.2, dur: 0.09, vol: 0.09, at: i * 0.46, pan: i % 2 ? 0.2 : -0.2 })
    if (b === 4) breathe(5)
  },
  work: (p) => {
    if (Math.random() < 0.05 * (1 - p)) hush({ f: 3300, to: 2400, q: 1.6, dur: 0.24, vol: 0.02, attack: 0.09 })
  },
}
