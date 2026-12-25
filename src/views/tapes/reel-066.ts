// The tape of SCP-066: seventeen minutes of a kitten, sped up, until it comes undone into wool. Your part is to hold the
// end of the strand while it does.
import { sfx } from '../../audio/samples'
import { hush, note } from '../../audio/sound'
import * as A from '../pages/scp066-art'
import { STRANDS } from '../pages/scp066-lines'
import { dark, ease, fill, glow, mix, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

let yarn: HTMLCanvasElement | null = null
let yarnR = 0
/** The ball, drawn once for each size. */
const wool = (g: G, x: number, y: number, r: number, turn = 0, a = 1) => {
  const R = Math.min(260, Math.max(20, Math.round(r / 20) * 20 + 20))
  if (!yarn || yarnR < R) {
    yarnR = R
    yarn = A.sheet(R * 2.8, R * 2.8)
    const q = yarn.getContext('2d')!
    q.translate(R * 1.4, R * 1.4)
    A.ball(q, R, A.still())
  }
  g.save()
  g.globalAlpha *= a
  g.translate(x, y)
  g.rotate(turn)
  g.drawImage(yarn, -r * 1.4, -r * 1.4, r * 2.8, r * 2.8)
  g.restore()
}
let wood: HTMLCanvasElement | null = null
const table = (s: Shot) => {
  const [w, h] = [Math.ceil(s.w), Math.ceil(s.h)]
  if (!wood || wood.width !== w || wood.height !== h) {
    wood = A.sheet(w, h)
    A.table(wood.getContext('2d')!, w, h, w < 700)
  }
  s.g.drawImage(wood, 0, 0, s.w, s.h)
}
const cat = (g: G, x: number, y: number, k: number, t: number, o: Partial<A.Cat> = {}) => {
  A.shade(g, x, y + 2, 66 * k, 13 * k, 0.4)
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  A.kitten(g, { hx: 0, hy: 0, blink: 0, tail: Math.sin(t * 2), paw: 0, px: 0, py: 0, stretch: 0, happy: 0, breath: Math.sin(t * 2), ...o })
  g.restore()
}
const nap = (g: G, x: number, y: number, k: number, t: number, a = 1) => {
  A.shade(g, x, y, 78 * k, 14 * k, 0.4 * a)
  g.save()
  g.globalAlpha *= a
  g.translate(x, y)
  g.scale(k, k)
  A.curled(g, Math.sin(t * 1.5))
  g.restore()
}

export const reel066: Reel = {
  id: '066',
  cls: 'Euclid',
  route: '#/scp/066',
  ink: '#7a4aa0',
  say: [
    [TX('A kilogram of wool and ribbon.', 'Um quilo de lã e fitas.'), TX('Seven loose ends, seven notes.', 'Sete pontas soltas, sete notas.')],
    [TX('Play six, and it did something kind.', 'Com seis notas, ele fazia uma coisa boa.'), TX('Now it is kept in a box that it wears out.', 'Hoje fica numa caixa que ele mesmo desgasta.')],
    [TX('That day it was a kitten, for seventeen minutes.', 'Naquele dia, virou um gatinho por dezessete minutos.'), TX('The tape has all seventeen, sped up.', 'A fita tem os dezessete, acelerados.')],
    [TX('In April they came back with scissors.', 'Em abril, voltaram com uma tesoura.'), TX('It rolled one metre away.', 'Ele rolou um metro para longe.')],
  ],
  ask: TX('Hold the end of the strand.', 'Segure a ponta do fio.'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    const t = s.calm ? 0 : s.t
    const u = h / 400
    if (b === 0) {
      table(s)
      const y = h * 0.4
      const r = h * 0.25
      A.shade(g, w * 0.5, y + r * 0.95, r * 1.2, r * 0.3, 0.45)
      for (let i = 0; i < 7; i++) {
        // plucked one after the other
        const f = span(k, 0.3 + i * 0.08, 0.33 + i * 0.08) * (1 - span(k, 0.36 + i * 0.08, 0.52 + i * 0.08))
        const x = w * 0.5 + (i - 3) * Math.min(w * 0.1, h * 0.17)
        const y1 = h * 0.84 + Math.sin(i * 2.4) * 12 * u + f * 14 * u
        const wob = Math.sin(t * (18 + i * 4)) * f * 9 * u
        const q = STRANDS[i]
        const p = A.through([[w * 0.5 + (i - 3) * r * 0.2, y + r * 0.6], [w * 0.5 + (i - 3) * r * 0.5, y + r * 1.02], [mix(w * 0.5, x, 0.75) + wob, h * 0.75], [x, y1]], 10)
        const th = (15 - i * 1.4) * u
        A.wool(g, p, th, q.c, q.d, q.l)
        A.fray(g, x, y1, 0, th, q.c, q.d, q.l)
      }
      wool(g, w * 0.5, y, r, Math.sin(t * 0.9) * 0.03)
    } else if (b === 2) {
      // one frame in many: it plays, washes, sleeps
      table(s)
      const n = Math.floor(k * 22)
      const z = 1.5 * u
      const [x, y] = [w * (0.3 + rnd(n + 4) * 0.42), h * (0.78 + rnd(n + 9) * 0.08)]
      wool(g, w * 0.86, h * 0.24, h * 0.001, 0, 0)
      if (n < 15) cat(g, x, y, z, n * 1.3, { hx: rnd(n) * 2 - 1, hy: rnd(n + 30) - 0.5, paw: n % 4 === 1 ? 1 : 0, px: 70, py: -120, happy: n % 5 === 3 ? 1 : 0, stretch: n % 6 === 2 ? 0.7 : 0 })
      else nap(g, w * 0.5, h * 0.8, z * 1.2, t)
      // the clock on the same table
      g.save()
      g.translate(w * 0.86, h * 0.24)
      A.clock(g, h * 0.095, 17 * (1 - k))
      g.restore()
    } else if (b === 3) {
      table(s)
      const go = span(k, 0.42, 0.72)
      const r = h * 0.19
      const x = mix(w * 0.46, w * 0.2, go)
      A.shade(g, x, h * 0.5 + r * 0.95, r * 1.15, r * 0.28, 0.45)
      wool(g, x, h * 0.5 - Math.sin(go * Math.PI) * r * 0.3, r, -go * 4.4)
      g.save()
      const come = span(k, 0.08, 0.4)
      g.translate(mix(w * 1.1, w * 0.86, come), h * 0.62)
      g.rotate(-1.42)
      A.shade(g, 0, -h * 0.2, h * 0.1, h * 0.24, 0.2)
      A.scissors(g, h * 0.5, 0.75 - go * 0.55)
      g.restore()
    } else {
      // yours: the kitten sleeps, and as the strand is held it comes undone
      table(s)
      const p = ease(s.p)
      const [cx, cy] = [w * 0.42, h * 0.6]
      const [hx, hy] = [s.hold ? s.hx * w : w * 0.8, s.hold ? s.hy * h : h * 0.63]
      wool(g, mix(cx, w * 0.42, p), cy - h * 0.14, h * 0.19 * p + 1, p * 5, p)
      if (p < 0.98) nap(g, cx, cy, 1.75 * u * (1 - p * 0.55), t, 1 - ease(p * 1.15))
      const l: A.Pt[] = []
      for (let i = 0; i <= 30; i++) {
        const q = i / 30
        // loops of loose wool on the way to the hand
        const a = q * Math.PI * 8 + t * 0.6
        const loop = Math.sin(q * Math.PI) * h * 0.075 * Math.sin(p * Math.PI)
        l.push([mix(cx + h * 0.16, hx, q) + Math.cos(a) * loop, mix(cy - h * 0.06, hy, q) + Math.sin(a) * loop + Math.sin(q * Math.PI) * h * 0.06 * (1 - (s.hold ? 0.8 : 0))])
      }
      A.wool(g, A.through(l, 4), 9 * u, '#d79e2b', '#8f6312', '#f2c766')
      A.fray(g, hx, hy, s.hold ? 0.3 : -0.9, 10 * u, '#d79e2b', '#8f6312', '#f2c766')
      if (p >= 1) glow(g, cx, cy - h * 0.14, h * 0.4, [255, 236, 190], 0.25)
    }
    void fill
    dark(s, w * 0.5, h * 0.48, w * 0.95, b === 3 ? 0.7 : 0.5)
  },
  hit: (b) => {
    if (b === 0) [262, 294, 330, 349, 392, 440, 494].forEach((f, i) => note({ f, type: 'triangle', dur: 0.7, vol: 0.09, at: 1.6 + i * 0.42, attack: 0.01 }))
    if (b === 2) for (let i = 0; i < 8; i++) hush({ f: 1500, q: 4, dur: 0.03, vol: 0.05, at: i * 0.5 })
    if (b === 3) {
      sfx('tesoura', { vol: 0.2, at: 0.6 })
      hush({ f: 260, to: 180, dur: 0.8, vol: 0.09, at: 3, attack: 0.1 })
      note({ f: 620, to: 940, type: 'triangle', dur: 0.16, vol: 0.04, at: 4.6, attack: 0.04 })
    }
  },
  work: (p) => note({ f: [262, 294, 330, 349, 392, 440, 494][Math.min(6, Math.floor(p * 7))], type: 'triangle', dur: 0.4, vol: 0.05, attack: 0.01 }),
}
