// The tape of SCP-939: a voice you know, somebody who is dead, and a stretch of tape that plays twice.
import { hush, note } from '../../audio/sound'
import { shape } from '../pages/scp939-paper'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const SAY = { en: 'Where is everybody? Open the door!', 'pt-BR': 'Cadê todo mundo? Abre a porta!' }
/** The corridor behind the glass. `m`: the emergency red, `lit`: the ordinary lamps. */
const hall = (s: Shot, m: number, lit = 0) => {
  const { g, w, h } = s
  const c = [mix(120, 176, lit), mix(20, 196, lit), mix(16, 188, lit)]
  const a = mix(m, 1, lit)
  const [x0, x1, y0, y1] = [w * 0.42, w * 0.58, h * 0.36, h * 0.56]
  fill(s, '#080405')
  poly(g, rgb(c, 0.32 * a), [0, 0, w, 0, x1, y0, x0, y0])
  poly(g, rgb(c, 0.5 * a), [0, 0, x0, y0, x0, y1, 0, h])
  poly(g, rgb(c, 0.42 * a), [w, 0, x1, y0, x1, y1, w, h])
  poly(g, rgb(c, 0.62 * a), [0, h, x0, y1, x1, y1, w, h])
  poly(g, rgb(c, 0.2 * a), [x0, y0, x1, y0, x1, y1, x0, y1])
  // doors on both sides
  for (const [d, z] of [[-1, 0.3], [1, 0.42], [-1, 0.66]] as [number, number][]) {
    const f = (q: number, v: number): [number, number] => [w * 0.5 + d * mix(w * 0.5, w * 0.08, q), mix(v < 0 ? 0 : h, v < 0 ? y0 : y1, q)]
    const [a0, a1, b0, b1] = [f(z, -1), f(z + 0.13, -1), f(z, 1), f(z + 0.13, 1)]
    const t = 0.24
    poly(g, rgb(c, 0.2 * a), [a0[0], mix(a0[1], b0[1], t), a1[0], mix(a1[1], b1[1], t), a1[0], b1[1], b0[0], b0[1]])
  }
  for (let i = 0; i < 4; i++) {
    const q = 0.1 + i * 0.24
    const x = w * mix(0.1, 0.018, q)
    const y = mix(0, y0, q)
    poly(g, lit > 0.05 ? rgb([255, 252, 240], 1, 0.2 + lit * 0.8) : rgb(c, 0.55 * a), [w * 0.5 - x, y, w * 0.5 + x, y, w * 0.5 + x * 0.8, y + h * 0.026 * (1 - q), w * 0.5 - x * 0.8, y + h * 0.026 * (1 - q)])
  }
  if (!lit) glow(g, w * 0.5, h * 0.44, h * 0.5, [230, 40, 26], 0.34 * m)
}
/** What it says, on the strip of paper, drawn as far as `k`. */
const paper = (s: Shot, y: number, k: number) => {
  const { g, w, h } = s
  const bars = shape('sato', SAY[s.L])
  const all = [...bars, ...bars]
  const step = (w * 0.62) / all.length
  poly(g, '#eadfc9', [0, h * (y - 0.075), w, h * (y - 0.085), w, h * (y + 0.075), 0, h * (y + 0.085)])
  g.fillStyle = '#3a1512'
  all.slice(0, Math.ceil(all.length * k)).forEach((v, i) => {
    const l = Math.max(2, v * h * 0.12)
    g.fillRect(w * 0.19 + i * step, h * y - l / 2, step * 0.56, l)
  })
}
const fog = (s: Shot, x: number, y: number, r: number, a: number) => {
  for (let i = 0; i < 7; i++) glow(s.g, x + Math.cos(i * 1.9) * r * 0.4, y + Math.sin(i * 2.6) * r * 0.3, r * (0.6 + rnd(i) * 0.5), [236, 190, 178], a * 0.34)
}
/** Three fingers and a thumb, high on the glass. */
const mark = (s: Shot, a: number) => {
  const { g, w, h } = s
  g.save()
  g.globalAlpha = a
  g.translate(w * 0.57, h * 0.25)
  g.rotate(0.12)
  g.strokeStyle = g.fillStyle = 'rgb(38 26 26 / 0.86)'
  g.lineCap = 'round'
  g.lineWidth = h * 0.03
  for (const [r, l] of [[-0.42, 0.2], [-0.04, 0.23], [0.34, 0.19], [-1.5, 0.13]]) {
    g.beginPath()
    g.moveTo(Math.sin(r) * h * 0.04, -Math.cos(r) * h * 0.04)
    g.quadraticCurveTo(Math.sin(r) * h * l * 0.7, -Math.cos(r) * h * l * 0.6, Math.sin(r * 0.86) * h * l, -Math.cos(r * 0.86) * h * l)
    g.stroke()
  }
  oval(g, g.fillStyle as string, 0, 0, h * 0.052, h * 0.06)
  g.restore()
}
/** Tall, long-headed, no eyes. Never closer than the far half of the corridor. */
const it = (s: Shot, x: number, y: number, u: number, a: number) => {
  const { g } = s
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = g.strokeStyle = '#1c0506'
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-0.16, -0.62)
  g.bezierCurveTo(-0.34, -0.5, -0.24, -0.12, -0.17, 0)
  g.lineTo(-0.06, 0)
  g.lineTo(0, -0.26)
  g.lineTo(0.06, 0)
  g.lineTo(0.17, 0)
  g.bezierCurveTo(0.24, -0.12, 0.34, -0.5, 0.16, -0.62)
  g.fill()
  // the long head hangs forward
  g.beginPath()
  g.moveTo(-0.1, -0.6)
  g.bezierCurveTo(-0.16, -0.86, -0.1, -1, 0.02, -1)
  g.bezierCurveTo(0.12, -1, 0.14, -0.84, 0.1, -0.62)
  g.bezierCurveTo(0.08, -0.48, -0.06, -0.46, -0.1, -0.6)
  g.fill()
  g.lineWidth = 0.075
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 0.17, -0.55)
    g.quadraticCurveTo(d * 0.4, -0.42, d * 0.3, -0.12)
    g.stroke()
    for (const f of [-0.3, 0, 0.3]) {
      g.lineWidth = 0.022
      g.beginPath()
      g.moveTo(d * 0.3, -0.12)
      g.lineTo(d * 0.3 + f * 0.16, -0.01)
      g.stroke()
    }
    g.lineWidth = 0.075
  }
  g.globalAlpha = a * 0.7
  for (let i = 0; i < 6; i++) oval(g, '#e0503a', -0.05 + i * 0.02, -0.575 - Math.abs(i - 2.5) * 0.008, 0.005)
  g.restore()
}
/** The first five seconds. They come back, exactly the same, near the end. */
const first = (s: Shot, k: number) => {
  hall(s, 0.62)
  fog(s, s.w * 0.5, s.h * 0.4, s.h * 0.34, span(k, 0.1, 0.5) * 0.8)
  dark(s, s.w * 0.5, s.h * 0.4, s.w * 0.62, 0.9)
  paper(s, 0.64, Math.min(1, k * 1.25))
}
const monitor = (s: Shot, y: number, stop: number) => {
  const { g, w, h, k } = s
  g.strokeStyle = k > stop ? '#ff8a72' : '#bfe6d6'
  g.lineWidth = h * 0.007
  g.lineJoin = 'round'
  g.beginPath()
  const end = Math.min(1, k * 1.5 + 0.35)
  for (let i = 0; i <= 260 * end; i++) {
    const q = i / 260
    const born = (q - 0.35) / 1.5
    const a = (q * 6.2) % 1
    const v = born > stop ? 0 : a > 0.4 && a < 0.44 ? -0.3 : a >= 0.44 && a < 0.49 ? 1 : a >= 0.49 && a < 0.53 ? -0.4 : a > 0.65 && a < 0.8 ? 0.2 : 0
    g.lineTo(w * (0.2 + q * 0.6), h * (y - v * 0.085))
  }
  g.stroke()
}

export const reel939: Reel = {
  id: '939',
  cls: 'Keter',
  route: '#/scp/939',
  ink: '#b8574a',
  say: [
    [TX('It is the voice of somebody you know.', 'É a voz de alguém que você conhece.'), TX('That person died in March.', 'Essa pessoa morreu em março.')],
    [TX('They hunt in a pack. No eyes, no brain, no heart.', 'Caçam em matilha. Não têm olhos, nem cérebro, nem coração.'), TX('They call with the voices of earlier victims.', 'Chamam com a voz de vítimas anteriores.')],
    [TX('Two monitors on one wrist. Both have stopped.', 'Dois monitores no mesmo pulso. Os dois pararam.'), TX('The voice is still asking to come in.', 'A voz continua pedindo para entrar.')],
    [TX('Their breath has no smell. Whoever breathes it keeps no memory of this.', 'O bafo não tem cheiro. Quem respira não guarda o que aconteceu.'), TX('It is the voice of somebody you know.', 'É a voz de alguém que você conhece.')],
  ],
  ask: TX('Hold the light on', 'Segure a luz acesa'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) return first(s, k)
    if (b === 2) {
      fill(s, '#241718')
      g.fillStyle = '#b9ab9c'
      g.beginPath()
      g.roundRect(w * 0.15, h * 0.05, w * 0.7, h * 0.48, h * 0.04)
      g.fill()
      g.fillStyle = '#141011'
      g.fillRect(w * 0.175, h * 0.09, w * 0.65, h * 0.4)
      monitor(s, 0.23, 0.2)
      monitor(s, 0.4, 0.3)
      if (k > 0.46) paper(s, 0.65, span(k, 0.46, 0.98) * 0.5 + (k - 0.46) * 0.5)
      return dark(s, w * 0.5, h * 0.4, w * 0.8, 0.6)
    }
    if (b === 3) {
      if (k > 0.5) {
        first(s, (k - 0.5) * 2 * 0.62)
        g.fillStyle = `rgb(236 196 184 / ${1 - span(k, 0.5, 0.62)})`
        return void g.fillRect(0, 0, w, h)
      }
      hall(s, 0.6)
      for (let i = 0; i < 5; i++) fog(s, w * (0.2 + i * 0.15), h * (0.7 - k * 0.6 + rnd(i) * 0.2), h * (0.3 + k * 0.7), k * 1.7)
      g.fillStyle = `rgb(236 196 184 / ${span(k, 0.2, 0.5)})`
      return void g.fillRect(0, 0, w, h)
    }
    // the lamps only stay on while they are held, and it steps back into what is left of the dark
    const lit = ease(s.p * 1.15)
    hall(s, 0.7, lit)
    const u = h * mix(0.42, 0.16, ease(s.p))
    const sway = s.calm ? 0 : Math.sin(s.s * 0.9) * w * 0.006
    it(s, w * 0.5 + sway + ease(s.p) * w * 0.02, mix(h * 0.7, h * 0.57, ease(s.p)), u, 1 - span(s.p, 0.55, 0.85))
    mark(s, span(s.p, 0.6, 0.95))
    dark(s, w * 0.5, h * 0.44, w * mix(0.55, 0.95, lit), mix(0.92, 0.35, lit))
  },
  hit: (b) => {
    if (b === 1) return
    note({ f: 49, dur: 2.2, vol: 0.14, attack: 0.3 })
    if (b === 2) [1.8, 2.7].forEach((at) => note({ f: 880, dur: 0.6, vol: 0.03, at }))
    ;[0.4, 0.62, 0.86, 1.3, 1.5].forEach((at, i) => note({ f: 150 + (i % 3) * 26, to: 130, dur: 0.14, vol: 0.05, at, type: 'triangle', attack: 0.02 }))
  },
  work: () => hush({ f: 118, q: 9, dur: 0.24, vol: 0.12 }),
}
