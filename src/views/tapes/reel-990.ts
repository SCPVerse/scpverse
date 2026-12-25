// The tape of SCP-990: the same man in every dream, what he says will happen, and the clock that never lets him finish.
import { hush, note } from '../../audio/sound'
import { alarm, chair, defs, him } from '../pages/scp990-art'
import { pic } from './reel-5000'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

type Pal = [string, string, string, string] // paper, ink, accent, ground
const PAL: Pal[] = [['#f6e8c6', '#10182f', '#efa53c', '#3c5c91'], ['#e7f2e2', '#0b2c3c', '#ff7048', '#5fb3a9'], ['#f8e3cf', '#241244', '#ff5a36', '#8b78d6'], ['#f6e8c6', '#1c1408', '#d9432a', '#d9a93c']]
const paint = (s: string, [p, i, a, b]: Pal) => s.replace(/var\(--p\)/g, p).replace(/var\(--i\)/g, i).replace(/var\(--a\)/g, a).replace(/var\(--b\)/g, b)
const HIM = PAL.map((c) => pic(() => paint(`<svg viewBox="-232 -372 322 380">${defs}${him()}</svg>`, c), 322, 380, 2))
const CHAIR = pic(() => paint(`<svg viewBox="-82 -282 176 290">${defs}${chair}</svg>`, PAL[0]), 176, 290, 2)
const BELL = PAL.map((c) => pic(() => paint(`<svg viewBox="-62 -76 124 140">${alarm}</svg>`, c), 124, 140, 3))
/** The foot of his chair at x, y; `k` is his size. */
const sits = (g: CanvasRenderingContext2D, c: number, x: number, y: number, k: number) => HIM[c](g, x - 232 * k, y - 372 * k, 322 * k)

const dots = (g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number, step = 15) => {
  g.fillStyle = c
  for (let j = 0; j * step < h; j++) for (let i = 0; i * step < w; i++) g.fillRect(x + i * step + (j % 2) * (step / 2), y + j * step, 3, 3)
}
/** Three dreams. Only he is the same. */
const dream = (s: Shot, n: number) => {
  const { g, w, h, t } = s
  const [p, i, a, b] = PAL[n]
  const m = s.calm ? 0 : t
  fill(s, b)
  dots(g, 'rgb(0 0 0 / 0.1)', 0, 0, w, h * 0.8)
  if (n === 0) {
    if (s.b === 0) oval(g, p, w * 0.2, h * 0.2, 58)
    for (let q = 0; q < 6; q++) poly(g, '#2a4573', [q * 190 - 40, h * 0.8, q * 190 + 60, h * (0.46 + rnd(q) * 0.14), q * 190 + 170, h * 0.8])
  } else if (n === 1) {
    for (let j = 0; j < 4; j++) {
      g.fillStyle = `rgb(231 242 226 / ${0.1 + j * 0.05})`
      g.beginPath()
      g.moveTo(0, h)
      for (let x = 0; x <= w; x += 20) g.lineTo(x, h * (0.12 + j * 0.13) + Math.sin(x / 60 + j * 2 + m * 0.6) * 12)
      g.lineTo(w, h)
      g.fill()
    }
    for (let q = 0; q < 5; q++) {
      const x = ((rnd(q) + m * 0.02) % 1.2) * w
      const y = h * (0.16 + rnd(q + 4) * 0.4)
      oval(g, q % 2 ? a : p, x, y, 28, 13)
      poly(g, q % 2 ? a : p, [x - 22, y, x - 46, y - 14, x - 46, y + 14])
    }
  } else {
    for (let q = 0; q < 5; q++) {
      const z = 1 - q * 0.19
      g.fillStyle = q % 2 ? a : b
      g.strokeStyle = i
      g.lineWidth = 9
      g.beginPath()
      g.roundRect(w * 0.5 - 400 * z, h * 0.42 - 300 * z, 800 * z, 720 * z, 60 * z)
      g.fill()
      g.stroke()
    }
  }
  g.fillStyle = i
  g.fillRect(0, h * 0.8, w, h * 0.2)
}
/** Dominoes that end in a town. One is taken away in time. */
const domino = (g: CanvasRenderingContext2D, x: number, y: number, lean: number, c: string) => {
  g.save()
  g.translate(x + 11, y)
  g.rotate(lean)
  g.fillStyle = c
  g.fillRect(-22, -104, 22, 104)
  g.restore()
}
const SAY = { en: ['Tomorrow, count the doors', 'before you open one.'], 'pt-BR': ['Amanhã, conte as portas', 'antes de abrir uma.'] }

export const reel990: Reel = {
  id: '990',
  cls: 'Keter',
  route: '#/scp/990',
  ink: '#5a78c0',
  say: [
    [TX('You have seen this man before.', 'Você já viu este homem.'), TX('Never awake.', 'Nunca acordado.')],
    [TX('He turns up in the dreams of people who work here.', 'Ele aparece nos sonhos de quem trabalha aqui.'), TX('A Cold War suit, and a different name when you ask.', 'Terno da época da Guerra Fria, e um nome diferente quando alguém pergunta.')],
    [TX('He tells you what comes next. Report it.', 'Ele conta o que vem depois. Avise alguém.'), TX('One time they did, and a war never happened.', 'Uma vez avisaram, e uma guerra não aconteceu.')],
    [TX('He says he is not the one to fear.', 'Ele diz que não é dele que se deve ter medo.'), TX('The one to fear has not been born yet.', 'Quem dá medo ainda não nasceu.')],
  ],
  ask: TX('Hold the clock still, so he can finish', 'Segure o relógio para ele terminar a frase'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      const n = Math.max(0, Math.min(2, Math.floor(k * 3)))
      dream(s, n)
      // each dream slides in like a flat of scenery; he does not move
      const f = k * 3 - n
      if (n && f < 0.14) {
        g.save()
        g.beginPath()
        g.rect(ease(f / 0.14) * w, 0, w, h)
        g.clip()
        dream(s, n - 1)
        g.restore()
      }
      return sits(g, n, w * 0.62, h * 0.9, 1.5)
    }
    if (b === 2) {
      const [p, i, a, bb] = PAL[3]
      fill(s, bb)
      dots(g, 'rgb(0 0 0 / 0.1)', 0, 0, w, h * 0.76)
      const y = h * 0.8
      // the town at the end of the row
      for (let q = 0; q < 5; q++) {
        const H = 90 + rnd(q + 2) * 110
        g.fillStyle = i
        g.fillRect(84 + q * 44, y - H, 38, H)
        g.fillStyle = p
        for (let r = 0; r < H / 30 - 1; r++) g.fillRect(94 + q * 44 + (r % 2) * 12, y - H + 14 + r * 30, 9, 13)
      }
      g.fillStyle = i
      g.fillRect(0, y, w, h)
      const N = 7
      const gone = 4
      const take = span(k, 0.415, 0.53)
      for (let q = 0; q < N; q++) {
        const x = 560 - q * 42
        if (q === gone) {
          g.save()
          g.globalAlpha = 1 - span(k, 0.78, 0.9)
          domino(g, x, y - take * 260, 0, a)
          g.restore()
          continue
        }
        const f = q < gone ? span(k, 0.16 + q * 0.085, 0.27 + q * 0.085) : 0
        domino(g, x, y, -(q === gone - 1 ? 1.35 : 0.98) * f, p)
      }
      return sits(g, 3, w * 0.8, y + 4, 1)
    }
    if (b === 3) {
      const [p, i] = PAL[0]
      fill(s, i)
      const m = span(k, 0.46, 0.66)
      // the light leaves him and stops on a chair with nobody in it
      const x = mix(w * 0.38, w * 0.74, m)
      const y = h * 0.84
      g.fillStyle = 'rgb(246 232 198 / 0.12)'
      poly(g, g.fillStyle as string, [x - 40, 0, x + 40, 0, x + 210, y, x - 210, y])
      g.fillStyle = '#3c5c91'
      g.beginPath()
      g.ellipse(x, y, 214, 40, 0, 0, 7)
      g.fill()
      g.fillStyle = p
      g.globalAlpha = 0.5
      g.beginPath()
      g.ellipse(x, y, 180, 32, 0, 0, 7)
      g.fill()
      g.globalAlpha = 1 - m * 0.86
      sits(g, 0, w * 0.42, y + 6, 1.3)
      g.globalAlpha = 0.12 + m * 0.88
      CHAIR(g, w * 0.74 - 82, y - 276, 176)
      g.globalAlpha = 1
      return
    }
    dream(s, 0)
    sits(g, 0, w * 0.76, h * 0.86, 1.05)
    const done = s.p >= 1
    // what he is saying, as far as he got
    const ls = SAY[s.L]
    const all = ls.join('').length
    let left = Math.round(all * Math.min(1, s.p * 1.35))
    g.fillStyle = PAL[0][0]
    g.font = "700 50px 'Archivo', sans-serif"
    g.textAlign = 'left'
    ls.forEach((l, q) => {
      const n = Math.min(l.length, Math.max(0, left))
      left -= l.length
      g.fillText(l.slice(0, n), w * 0.5 - 330, h * 0.13 + q * 62)
    })
    const ring = !s.hold && !done
    const j = ring && !s.calm ? Math.sin(t * 44) * 7 : 0
    const x = w * 0.3
    const y = h * 0.62
    if (ring) {
      g.strokeStyle = PAL[0][0]
      g.lineWidth = 7
      g.lineCap = 'round'
      for (const side of [-1, 1]) for (let q = 0; q < 3; q++) {
        g.beginPath()
        g.arc(x, y, 168 + q * 26, (side < 0 ? Math.PI : 0) - 0.34, (side < 0 ? Math.PI : 0) + 0.34)
        g.stroke()
      }
    } else glow(g, x, y, 220, [246, 232, 198], 0.2)
    BELL[0](g, x - 124 + j, y - 152, 248)
    if (!ring && !done) {
      // a palm on the bells
      g.fillStyle = PAL[0][0]
      g.strokeStyle = PAL[0][1]
      g.lineWidth = 6
      g.beginPath()
      g.roundRect(x - 92, y - 178, 184, 54, 27)
      g.fill()
      g.stroke()
      for (let q = 1; q < 4; q++) {
        g.beginPath()
        g.moveTo(x - 92 + q * 46, y - 172)
        g.lineTo(x - 92 + q * 46, y - 142)
        g.stroke()
      }
    }
  },
  hit: (b) => {
    if (b === 0) [0, 1, 2].forEach((i) => note({ f: [220, 247, 208][i], dur: 1.6, vol: 0.04, type: 'triangle', at: i * 2 }))
    if (b === 2) for (let i = 0; i < 4; i++) hush({ f: 1700, q: 3, dur: 0.05, vol: 0.12, at: 2.1 + i * 0.77 })
    if (b === 3) hush({ f: 400, q: 1, dur: 0.3, vol: 0.1, at: 3.8 })
    if (b === 4) for (let i = 0; i < 14; i++) note({ f: i % 2 ? 1180 : 990, dur: 0.05, vol: 0.03, at: i * 0.07 })
  },
  work: () => hush({ f: 1900, q: 5, dur: 0.02, vol: 0.05 }),
}
