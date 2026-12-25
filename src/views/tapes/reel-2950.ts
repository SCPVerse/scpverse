// The tape of SCP-2950. It says what the file says, and lets one book slip. Your part is to rub out a drawing until
// only a chair is left on the page.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { frame, paint, sketch, still, type Look } from '../pages/scp2950-forms'
import { dark, ease, fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

const INK = '#23201a'
const look = (o: Partial<Look>): Look => ({ ...still(), ...o })
/** A flat drawing: x across, y up, cx/cy where the feet are, u pixels per metre. */
const flat = (cx: number, cy: number, u: number) => (x: number, y: number, z: number) => [cx + (x + z * 0.12) * u, cy - (y - z * 0.1) * u, u]
const sheet = (s: Shot, x: number, y: number, r: number, u: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = 'rgb(20 14 6 / 0.28)'
  g.fillRect(-120 * u + 5, -158 * u + 8, 240 * u, 316 * u)
  g.fillStyle = '#f7f0dc'
  g.fillRect(-120 * u, -158 * u, 240 * u, 316 * u)
  g.fillStyle = INK
  g.font = `700 ${26 * u}px "Sofia Sans", sans-serif`
  g.textAlign = 'left'
  g.fillText('SCP-2950', -98 * u, -118 * u)
  sketch(g, still(), flat(0, 26 * u, 138 * u), INK)
  g.fillStyle = 'rgb(35 32 26 / 0.45)'
  for (let i = 0; i < 6; i++) g.fillRect(-98 * u, (54 + i * 15) * u, (i === 5 ? 90 : 196) * u, 5 * u)
  g.restore()
}
/** The green book, open. The right page holds the drawing. */
const book = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#5f573f')
  for (let i = 0; i < 9; i++) poly(g, i % 2 ? '#5a523b' : '#645c43', [0, (h * i) / 9, w, (h * i) / 9 + 6, w, (h * (i + 1)) / 9 + 6, 0, (h * (i + 1)) / 9])
  poly(g, 'rgb(20 14 6 / 0.35)', [w * 0.055, h * 0.1, w * 0.965, h * 0.1, w * 0.975, h * 0.92, w * 0.045, h * 0.92])
  poly(g, '#0d6b4c', [w * 0.05, h * 0.075, w * 0.95, h * 0.075, w * 0.96, h * 0.895, w * 0.04, h * 0.895])
  const q = g.createLinearGradient(w * 0.07, 0, w * 0.93, 0)
  q.addColorStop(0, '#efe3c4')
  q.addColorStop(0.27, '#e9dbb8')
  q.addColorStop(0.31, '#b5a276')
  q.addColorStop(0.36, '#efe3c4')
  q.addColorStop(1, '#f5ebd0')
  poly(g, '#efe3c4', [w * 0.07, h * 0.1, w * 0.93, h * 0.1, w * 0.935, h * 0.87, w * 0.065, h * 0.87])
  g.fillStyle = q
  g.fillRect(w * 0.068, h * 0.1, w * 0.864, h * 0.77)
  g.fillStyle = 'rgb(35 32 26 / 0.3)'
  for (let i = 0; i < 15; i++) g.fillRect(w * 0.095, h * (0.15 + i * 0.045), w * (i % 5 === 4 ? 0.1 : 0.18), h * 0.008)
}
export const reel2950: Reel = {
  id: '2950',
  cls: 'Safe',
  route: '#/scp/2950',
  ink: '#8a7a55',
  say: [
    [TX('It is a chair.', 'É uma cadeira.'), TX('As long as everybody agrees, it stays one.', 'Enquanto todo mundo concordar, continua sendo.')],
    [TX('It folds. It is made of metal. It is very comfortable.', 'Dobra. É de metal. É muito confortável.'), TX('After an hour, nobody can talk you into getting up.', 'Depois de uma hora, ninguém convence você a levantar.')],
    [TX('Nobody tests it any more. The priority is very low.', 'Ninguém faz mais testes com ela. A prioridade é muito baixa.'), TX('The file still goes round to a great many people.', 'A ficha, mesmo assim, passa pela mão de muita gente.')],
    [TX('Once there was a book that described something else.', 'Uma vez apareceu um livro que descrevia outra coisa.'), TX('Everyone who read it believed it. That was enough.', 'Quem leu acreditou. Foi o que bastou.')],
  ],
  ask: TX('Rub the drawing out until only a chair is left', 'Apague o desenho até sobrar só uma cadeira'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      // for a moment the shadow has an idea of its own
      const lamp = mix(0.5, -0.62, ease(k))
      paint(g, frame(w, h), look({ lamp, t, sb: 'dog', sk: span(k, 0.6, 0.78) * (1 - span(k, 0.88, 0.97)) }))
    } else if (b === 2) {
      fill(s, '#7d7760')
      for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#776f58' : '#827b64', [(w * i) / 6, 0, (w * (i + 1)) / 6, 0, (w * (i + 1)) / 6, h, (w * i) / 6, h])
      for (let i = 0; i < 16; i++) {
        const q = s.calm ? (k * 17 > i ? 1 : 0) : ease(k * 15 - i * 0.86)
        if (q <= 0) continue
        const x = w * (0.16 + rnd(i) * 0.7)
        const y = h * (0.24 + rnd(i + 30) * 0.5)
        g.globalAlpha = Math.min(1, q * 3)
        sheet(s, x, mix(y - h * 0.5, y, q), (rnd(i + 9) - 0.5) * 0.9 * q, mix(1.2, 0.82, q))
        g.globalAlpha = 1
      }
    } else if (b === 3) {
      book(s)
      const q = span(k, 0.34, 1)
      sketch(g, look({ a: 'book', b: 'book', t: s.calm ? 0 : t * 0.7, grow: q * 0.9, legs: Math.min(1, q * 1.6) }), flat(w * 0.65, h * 0.72, h * mix(0.56, 0.4, q)), INK)
    } else {
      book(s)
      const q = 1 - s.p
      sketch(g, look({ a: 'book', b: 'book', t: s.calm ? 0 : t * 0.7, grow: 0.9 * ease(q), legs: q }), flat(w * 0.65, h * 0.72, h * mix(0.56, 0.4, ease(q))), INK)
      // what the rubber leaves behind
      g.fillStyle = 'rgb(90 60 50 / 0.5)'
      for (let i = 0; i < s.p * 46; i++) {
        const a = rnd(i) * 6.3
        const r = Math.sqrt(rnd(i + 7)) * w * 0.27
        oval(g, 'rgb(110 72 60 / 0.55)', w * 0.65 + Math.cos(a) * r, h * 0.5 + Math.sin(a) * r * 0.8, 5, 2, a)
      }
      if (s.p < 1) {
        g.save()
        g.translate(s.hx * w, s.hy * h)
        g.rotate(-0.35)
        poly(g, 'rgb(20 14 6 / 0.3)', [-44, -18, 54, -18, 54, 32, -44, 32])
        poly(g, '#d98a7c', [-50, -26, 8, -26, 8, 24, -50, 24])
        poly(g, '#5f7f9a', [8, -26, 50, -26, 50, 24, 8, 24])
        g.restore()
      }
    }
    dark(s, w * 0.5, h * 0.47, w * 0.9, 0.55)
  },
  hit: (b) => {
    if (b === 0) sfx('cadeira', { vol: 0.3 })
    if (b === 2) for (let i = 0; i < 6; i++) sfx('papel', { vol: 0.2, at: i * 1.1, pan: (i % 3) * 0.4 - 0.4 })
    if (b === 3) {
      sfx('livro', { vol: 0.35 })
      note({ f: 46, to: 41, dur: 5, vol: 0.07, at: 2.6, attack: 1.8 })
    }
  },
  work: () => hush({ f: 1500, to: 1100, q: 0.9, dur: 0.1, vol: 0.09 }),
}
