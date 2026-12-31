// SCP-055: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, fill, cell, span, dark, mix, poly, type Shot, rnd, ease, glow } from '../../views/tapes/kit'
import { note, hush } from '../../audio/sound'

const holes = (s: Shot, x: number, y: number, u: number, a: number) => {
  // the thing on the plinth: whatever was on this part of the tape, it is not there now
  const { g, t } = s
  const f = s.calm ? 0 : Math.floor(t * 8)
  for (let i = 0; i < 90; i++) {
    const q = rnd(i + f * 13)
    g.fillStyle = q > 0.5 ? `rgb(236 238 236 / ${a})` : `rgb(${120 + q * 200} ${130 + q * 190} ${130 + q * 190} / ${a})`
    g.fillRect(x + (rnd(i * 3 + f) - 0.5) * u * 1.2, y - rnd(i * 7 + f) * u, u * (0.1 + rnd(i) * 0.3), u * 0.035)
  }
}
export const tape: Reel = {
  id: '055',
  cls: 'Keter',
  route: '/scp/055',
  ink: '#8a9097',
  say: [
    [TX('You have watched this tape before.', 'Você já viu esta fita.'), TX('You do not remember it.', 'Você não se lembra.')],
    [TX('There is an object in a room.', 'Existe um objeto numa sala.'), TX('What it is slips out of your head.', 'O que ele é escapa da sua cabeça.')],
    [TX('Here it is. Look at it carefully.', 'Aqui está ele. Olhe com atenção.'), TX('What did you just see?', 'O que você acabou de ver?')],
    [TX('Somebody had an idea: write what it is not.', 'Alguém teve uma ideia: anotar o que ele não é.'), TX('It is not round. That one stays.', 'Não é redondo. Essa fica.')],
  ],
  ask: TX('Hold to keep looking', 'Segure para continuar olhando'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const c = [206, 212, 208]
    if (b === 0) {
      fill(s, '#dfe3e0')
      cell(s, c, 1, k * 0.4)
      g.fillStyle = `rgb(238 240 238 / ${span(k, 0.3, 1) * 0.86})`
      g.fillRect(0, 0, w, h)
      return dark(s, w * 0.5, h * 0.5, w * 0.95, 0.6)
    }
    if (b === 3) {
      fill(s, '#ffe45c')
      g.strokeStyle = '#c9b13c'
      g.lineWidth = 3
      g.beginPath()
      for (let i = 1; i < 12; i++) {
        g.moveTo(0, i * h * 0.09)
        g.lineTo(w, i * h * 0.09)
      }
      g.stroke()
      g.fillStyle = '#e0675c'
      g.fillRect(w * 0.13, 0, 4, h)
      g.strokeStyle = '#1c2f7d'
      g.lineWidth = h * 0.016
      g.lineCap = g.lineJoin = 'round'
      // a circle, and a stroke through it
      g.beginPath()
      g.arc(w * 0.5, h * 0.4, h * 0.2, -1.4, -1.4 + 6.5 * span(k, 0.12, 0.45))
      g.stroke()
      const q = span(k, 0.5, 0.62)
      if (q > 0) {
        g.strokeStyle = '#c22f1d'
        g.lineWidth = h * 0.026
        g.beginPath()
        g.moveTo(w * 0.36, h * 0.6)
        g.lineTo(w * mix(0.36, 0.65, q), h * mix(0.6, 0.18, q))
        g.stroke()
      }
      return dark(s, w * 0.5, h * 0.42, w * 0.9, 0.5)
    }
    cell(s, c, 0.92, b === 4 ? s.p * 0.6 : k * 0.15)
    const u = h * (b === 4 ? 0.36 + s.p * 0.4 : 0.34)
    poly(g, '#8a918d', [w * 0.4, h * 0.72, w * 0.6, h * 0.72, w * 0.62, h * 0.9, w * 0.38, h * 0.9])
    poly(g, '#b4bab6', [w * 0.4, h * 0.72, w * 0.43, h * 0.67, w * 0.57, h * 0.67, w * 0.6, h * 0.72])
    holes(s, w * 0.48, h * 0.7, u, 1)
    if (b === 2) {
      // the picture itself lets go of it
      g.fillStyle = `rgb(238 240 238 / ${span(k, 0.35, 0.6)})`
      g.fillRect(0, 0, w, h)
      if (k > 0.9) {
        g.globalAlpha = (k - 0.9) * 6
        cell(s, c, 0.92, 0)
        g.globalAlpha = 1
      }
    } else {
      g.fillStyle = `rgb(238 240 238 / ${ease(s.p)})`
      g.fillRect(0, 0, w, h)
    }
    if (!s.calm) glow(g, w * 0.5, h * 0.5, h * 0.5, [255, 255, 255], 0.1 + Math.sin(t) * 0.03)
    dark(s, w * 0.5, h * 0.5, w * 0.8, 0.7)
  },
  hit: () => note({ f: 311, to: 306, dur: 2.4, vol: 0.05, attack: 0.5 }),
  work: () => hush({ f: 5200, to: 2600, dur: 0.14, vol: 0.06 }),
}
