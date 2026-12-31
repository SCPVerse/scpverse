// The tape of SCP-073: the day somebody tried to catch him in a mistake. He says the minutes of a meeting by heart while
// another person follows on the paper with a ruler. There is a difference, and it is the paper that is wrong.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const BZ = '#d8b070'
const BZL = '#f7e3b4'
const BZDD = '#5e4422'

const plate = (g: G, c: string, x: number, y: number, w: number, h: number, r = 3, edge = '') => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
  if (edge) (g.strokeStyle = edge), g.stroke()
}
/** A bronze finger pointing down from 0,0. */
const finger = (g: G, x: number, y: number, len: number, w: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.lineWidth = w * 0.1
  let q = 0
  for (const [i, k] of [0.42, 0.32, 0.26].entries()) {
    const ww = w * (1 - i * 0.1)
    plate(g, BZ, -ww / 2, q, ww, len * k, ww * 0.35, BZDD)
    plate(g, BZL, -ww * 0.32, q + 1, ww * 0.26, len * k - 2, ww * 0.12)
    q += len * k
  }
  g.restore()
}
/** His hand seen from the back, coming down into the picture. x, y: the wrist; u: its width. */
const hand = (g: G, x: number, y: number, u: number, a: number, spread = 1) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.lineWidth = u * 0.03
  plate(g, '#96703a', -u * 0.34, -u * 2.4, u * 0.68, u * 2.3, u * 0.1, BZDD)
  plate(g, BZ, -u * 0.28, -u * 2.4, u * 0.5, u * 2.26, u * 0.1)
  plate(g, BZL, -u * 0.2, -u * 2.4, u * 0.13, u * 2.2, u * 0.05)
  for (const [i, p] of [-0.36, -0.12, 0.13, 0.37].entries()) finger(g, u * p, u * 0.74 - Math.abs(p) * u * 0.2, u * [0.86, 0.98, 0.94, 0.76][i], u * 0.225, -p * 0.5 * spread)
  finger(g, u * 0.42, u * 0.2, u * 0.72, u * 0.25, -0.8 * spread)
  g.fillStyle = BZ
  g.strokeStyle = BZDD
  g.beginPath()
  g.moveTo(-u * 0.33, -u * 0.14)
  g.quadraticCurveTo(-u * 0.56, u * 0.3, -u * 0.48, u * 0.76)
  g.quadraticCurveTo(0, u * 0.96, u * 0.5, u * 0.74)
  g.quadraticCurveTo(u * 0.54, u * 0.24, u * 0.33, -u * 0.14)
  g.fill()
  g.stroke()
  g.restore()
}
/** Him across a room, no more than a shape: navy cloth, black hair, two bronze forearms on the table. */
const him = (g: G, x: number, y: number, u: number, talk: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  poly(g, '#223a5a', [-30, 0, -33, -44, -27, -56, -9, -62, 9, -62, 27, -56, 33, -44, 30, 0])
  poly(g, '#172a45', [6, 0, 9, -62, 27, -56, 33, -44, 30, 0])
  g.fillStyle = '#8d5733'
  g.fillRect(-7, -72, 14, 13)
  oval(g, '#b57a4e', -1, -82 + talk, 11.5, 15)
  g.fillStyle = '#15161c'
  g.beginPath()
  g.moveTo(-13, -84 + talk)
  g.quadraticCurveTo(-16, -103 + talk, 1, -103 + talk)
  g.quadraticCurveTo(17, -101 + talk, 13, -74 + talk)
  g.quadraticCurveTo(10, -84 + talk, 7, -91 + talk)
  g.quadraticCurveTo(-3, -88 + talk, -13, -84 + talk)
  g.fill()
  for (const d of [-1, 1]) {
    g.save()
    g.translate(d * 31, -16)
    g.rotate(d * 0.86)
    plate(g, BZ, -4.6, 0, 9.2, 26, 3)
    plate(g, BZL, -3.4, 1, 2.6, 24, 1)
    g.restore()
  }
  g.restore()
}
const room = ({ g, w, h }: Shot, m = 1) => {
  const q = g.createLinearGradient(0, 0, 0, h * 0.7)
  q.addColorStop(0, `rgb(${70 * m} ${92 * m} ${112 * m})`)
  q.addColorStop(1, `rgb(${168 * m} ${190 * m} ${206 * m})`)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 11; i++) {
    g.fillStyle = `rgb(${46 * m} ${66 * m} ${86 * m})`
    g.fillRect(w * (i / 11), 0, w * 0.012, h * 0.62)
  }
  for (let j = 0; j < 4; j++) {
    g.fillStyle = `rgb(${190 * m} ${208 * m} ${220 * m})`
    g.fillRect(0, h * (0.13 + j * 0.15), w, h * 0.012)
    for (let i = 0; i < 22; i++) if (i < 9 || rnd(i + j * 31) > 0.9) {
      const b = rnd(i * 3 + j * 7)
      g.fillStyle = `rgb(${(150 + b * 40) * m} ${(112 + b * 36) * m} ${(74 + b * 30) * m})`
      g.fillRect(w * (i / 22 + 0.004), h * (0.045 + j * 0.15), w * 0.037, h * 0.085)
    }
  }
  const t = g.createLinearGradient(0, h * 0.66, 0, h)
  t.addColorStop(0, '#e8f1f7')
  t.addColorStop(1, '#8398a8')
  g.fillStyle = t
  poly(g, '#e8f1f7', [w * 0.1, h * 0.66, w * 0.9, h * 0.66, w * 1.3, h, -w * 0.3, h])
  g.fillStyle = t
  g.beginPath()
  g.moveTo(w * 0.1, h * 0.665)
  g.lineTo(w * 0.9, h * 0.665)
  g.lineTo(w * 1.3, h)
  g.lineTo(-w * 0.3, h)
  g.fill()
}

/** The minutes. The word in brackets was said by him and is not on the paper. */
const TEXT = {
  en: ['The meeting began at nine.', 'M. Sayeg asked for more time.', 'The vote was seven in favour,', 'two [against], one asleep.', 'It ended before lunch.'],
  'pt-BR': ['A reunião começou às nove.', 'M. Sayeg pediu mais prazo.', 'Votação: sete a favor,', 'dois [contra], um dormindo.', 'Acabou antes do almoço.'],
}
const sheet = (s: Shot, o: { ruler?: number; reveal?: number; size: number; x: number; y: number }) => {
  const { g, h, L } = s
  g.fillStyle = 'rgb(18 37 58 / .3)'
  g.fillRect(o.x + 9, o.y + 12, o.size * 1.18, o.size)
  const q = g.createLinearGradient(o.x, o.y, o.x + o.size, o.y + o.size)
  q.addColorStop(0, '#fff8e6')
  q.addColorStop(1, '#efe0bd')
  g.fillStyle = q
  g.fillRect(o.x, o.y, o.size * 1.18, o.size)
  const f = o.size * 0.058
  g.textBaseline = 'alphabetic'
  TEXT[L].forEach((ln, i) => {
    let px = o.x + o.size * 0.09
    const py = o.y + o.size * (0.2 + i * 0.165)
    g.strokeStyle = 'rgb(84 128 170 / .3)'
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(o.x + o.size * 0.06, py + f * 0.36)
    g.lineTo(o.x + o.size * 1.12, py + f * 0.36)
    g.stroke()
    for (const [k, part] of ln.split(/[[\]]/).entries()) {
      g.font = `${k === 1 ? '700' : '500'} ${f}px 'Courier Prime', monospace`
      const ww = g.measureText(part).width
      if (k === 1) {
        // rubbed out: the paper is thin there, and the letters are only a dent
        const r = o.reveal ?? 0
        g.fillStyle = `rgb(255 253 246 / ${0.95 - r * 0.4})`
        g.beginPath()
        g.ellipse(px + ww / 2, py - f * 0.28, ww * 0.6, f * 0.7, -0.03, 0, 7)
        g.fill()
        g.strokeStyle = 'rgb(160 134 90 / .4)'
        for (let n = 0; n < 9; n++) {
          g.beginPath()
          g.moveTo(px + ww * rnd(n) - 5, py - f * rnd(n + 9))
          g.lineTo(px + ww * rnd(n) + 7, py - f * rnd(n + 9) - 3)
          g.stroke()
        }
        g.fillStyle = `rgb(28 42 88 / ${0.05 + r * 0.95})`
      } else g.fillStyle = '#2b2214'
      g.fillText(part, px, py)
      px += ww
    }
  })
  if (o.ruler !== undefined) {
    const y = o.y + o.size * (0.225 + o.ruler * 0.165) + h * 0.006
    plate(g, 'rgb(210 228 240 / .88)', o.x - o.size * 0.1, y, o.size * 1.36, o.size * 0.085, 2, '#7f9aae')
    g.strokeStyle = '#3f566a'
    g.lineWidth = 1.4
    for (let i = 0; i < 40; i++) {
      g.beginPath()
      g.moveTo(o.x - o.size * 0.06 + i * o.size * 0.033, y)
      g.lineTo(o.x - o.size * 0.06 + i * o.size * 0.033, y + o.size * (i % 5 ? 0.02 : 0.038))
      g.stroke()
    }
  }
}
/** The middle of the rubbed-out word, in the last picture. */
const SPOT: [number, number] = [0.335, 0.6]
export const tape: Reel = {
  id: '073',
  cls: 'Euclid',
  route: '/scp/073',
  ink: '#c3d0de',
  say: [
    [TX('Paper dies in his hands.', 'O papel morre na mão dele.'), TX('The words do not.', 'As palavras, não.')],
    [TX('Arms, legs and spine of bronze. He calls himself Cain.', 'Braços, pernas e coluna de bronze. Diz se chamar Caim.'), TX('He keeps a copy of everything the Foundation knows.', 'Guarda uma cópia de tudo o que a Fundação sabe.')],
    [TX('He is saying the minutes of a meeting. Somebody follows with a ruler.', 'Ele recita a ata de uma reunião. Alguém acompanha com a régua.'), TX('Forty pages, and no mistake so far.', 'Quarenta páginas, e nenhum erro até agora.')],
    [TX('Then he says one word that is not there.', 'Então ele diz uma palavra que não está ali.'), TX('He says it again, politely. It was there last year.', 'Repete, com educação. No ano passado estava.')],
  ],
  ask: TX('Find the word he said that is missing on the paper', 'Ache a palavra que ele disse e não está no papel'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    const sway = s.calm ? 0 : Math.sin(t * 1.3)
    if (b === 0) {
      // a sheet, his fingers on the top of it, and what the sheet does
      fill(s, '#24405c')
      glow(g, w * 0.5, h * 0.3, h * 0.9, [190, 214, 232], 0.6)
      const p = span(k, 0.3, 0.98)
      const [x0, y0, sw, sh] = [w * 0.5 - h * 0.3, h * 0.36, h * 0.6, h * 0.5]
      const c = 26
      for (let j = 0; j < c; j++) for (let i = 0; i < c; i++) {
        const d = Math.hypot((i + 0.5) / c - 0.5, (j + 0.5) / c) * 0.82 + rnd(i * 31 + j) * 0.16
        const a = p * 1.5 - d
        const [x, y] = [x0 + (i / c) * sw, y0 + (j / c) * sh]
        if (a < 0.24) {
          const q = Math.max(0, a / 0.24)
          const line = j % 4 === 2 && i > 2 && i < c - 3 - ((j * 7) % 6)
          g.fillStyle = line && q < 0.5 ? '#4a4c68' : `rgb(${mix(252, 92, q)} ${mix(243, 58, q)} ${mix(218, 28, q)})`
          g.fillRect(x, y, sw / c + 1, sh / c + 1)
        } else if (rnd(i * 7 + j * 3) > 0.55) {
          const f = (a - 0.24) * 1.4
          const yy = y + f * f * h * 0.9 + f * h * 0.1
          if (yy < h * 0.95) {
            g.fillStyle = ['#b59465', '#a5835a', '#c4a677'][(i + j) % 3]
            g.fillRect(x + Math.sin(f * 6 + i) * 6, yy, 3.4, 2.8)
          }
        }
      }
      oval(g, '#a5835a', w * 0.5, h * 0.97, h * 0.34 * p, h * 0.045 * p)
      hand(g, w * 0.5, h * 0.12, h * 0.19, sway * 0.01)
    } else if (b === 2) {
      room(s)
      him(g, w * 0.7, h * 0.7, h * 0.0056, s.calm ? 0 : Math.sin(t * 9) * 0.5)
      sheet(s, { size: h * 0.54, x: w * 0.14, y: h * 0.2, ruler: Math.min(2, Math.floor(k * 4.2)) })
    } else if (b === 3) {
      room(s, 0.86)
      const near = ease(k * 1.5)
      him(g, w * mix(0.7, 0.76, near), h * 0.7, h * 0.0058, k > 0.55 && !s.calm ? Math.sin(t * 9) * 0.5 : 0)
      sheet(s, { size: h * mix(0.54, 0.66, near), x: w * mix(0.14, 0.13, near), y: h * mix(0.2, 0.1, near), ruler: 3, reveal: 0 })
    } else {
      // the paper is the visitor's
      room(s, 0.8)
      him(g, w * 0.8, h * 0.7, h * 0.0056, s.calm ? 0 : Math.sin(t * 2) * 0.3)
      const near = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * (w / h), s.hy - SPOT[1]) / 0.3)
      sheet(s, { size: h * 0.74, x: w * 0.135, y: h * 0.1, reveal: Math.max(near * 0.3, s.p) })
      // a lamp held flat to the sheet finds the dent the pen left
      glow(g, w * s.hx, h * s.hy, h * 0.24, [255, 236, 190], 0.34)
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.48, w * 0.92, 0.34)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 12; i++) hush({ f: 5000 - i * 200, to: 1800, q: 0.9, dur: 0.12, vol: 0.05, at: 1.5 + i * 0.18 })
    if (b === 0 || b === 2) note({ f: 1864, dur: 0.5, vol: 0.05, at: 0.3 }), note({ f: 2793, dur: 0.3, vol: 0.025, at: 0.3 })
    if (b === 2) for (let i = 0; i < 3; i++) hush({ f: 2600, to: 1500, q: 0.8, dur: 0.22, vol: 0.06, at: 1.2 + i * 1.6 })
    if (b === 3) note({ f: 1864, dur: 0.5, vol: 0.05, at: 2 }), hush({ f: 1900, to: 1200, q: 0.8, dur: 0.3, vol: 0.05, at: 0.5 })
  },
  work: () => hush({ f: 2400, q: 0.7, dur: 0.08, vol: 0.03 }),
}
