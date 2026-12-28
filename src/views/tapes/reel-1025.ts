// The tape of SCP-1025: everybody looks at the ceiling. The way he really went out is the door, with his own code.
import { sfx } from '../../audio/samples'
import { hush, note } from '../../audio/sound'
import { CAST, DOOR, chair, emptyTable, poseAt, readingAt, room, seated, standing } from '../pages/scp1025-stage'
import { dark, ease, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
/** The room of the page is drawn in 800 × 600: here it fills the picture, or a piece of it. */
const inRoom = (s: Shot, z: number, cx: number, cy: number, body: (g: G) => void) => {
  const { g, w, h } = s
  const k = (h / 600) * z
  g.save()
  g.beginPath()
  g.rect(0, 0, w, h)
  g.clip()
  g.translate(w / 2 - cx * k, h / 2 - cy * k)
  g.scale(k, k)
  body(g)
  g.restore()
}
const stroke = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** Somebody in a sealed suit, from behind, looking up. */
const suit = (g: G, x: number, y: number, k: number, up: number, point: number, c = '#e8c23a') => {
  const d = '#b28d17'
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.fillStyle = c
  g.beginPath()
  g.moveTo(-92, 700)
  g.lineTo(-96, 260)
  g.quadraticCurveTo(-104, 84, -40, 66)
  g.lineTo(40, 66)
  g.quadraticCurveTo(104, 84, 96, 260)
  g.lineTo(92, 700)
  g.fill()
  // the tank on the back
  g.fillStyle = '#5d6d68'
  g.beginPath()
  g.roundRect(-34, 96, 68, 170, 26)
  g.fill()
  stroke(g, '#2f3b37', 7, [0, 98, 26, 72, 34, 30])
  if (point > 0) {
    stroke(g, d, 44, [86, 122, mix(120, 150, point), mix(190, 60, point), mix(128, 168, point), mix(250, -30, point)])
    stroke(g, c, 35, [86, 122, mix(120, 150, point), mix(190, 60, point), mix(128, 168, point), mix(250, -30, point)])
    oval(g, '#2f3b37', mix(128, 170, point), mix(262, -48, point), 20, 22)
    stroke(g, '#2f3b37', 11, [mix(128, 172, point), mix(262, -54, point), mix(130, 176, point), mix(290, -88, point)])
  }
  g.translate(0, up * -7)
  g.rotate(up * 0.1)
  oval(g, d, 0, 16, 60, 66)
  oval(g, c, -4, 10, 56, 62)
  stroke(g, d, 5, [-38, 58, 0, 68, 38, 58])
  g.restore()
}
const pad = (s: Shot, k: number) => {
  const { g, w, h } = s
  g.save()
  g.translate(w * 0.2, h * 0.3)
  g.rotate(-0.07)
  g.scale(h / 900, h / 900)
  poly(g, '#8a5f38', [-150, -140, 150, -140, 150, 230, -150, 230])
  poly(g, '#f8f4e6', [-134, -118, 134, -118, 134, 214, -134, 214])
  poly(g, '#aab5b0', [-46, -156, 46, -156, 46, -116, -46, -116])
  g.textAlign = 'left'
  g.font = "italic 700 92px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', cursive"
  g.fillStyle = '#1c3fae'
  g.fillText('1', -104, -14)
  if (k > 0.24) stroke(g, '#a8281c', 9, [-112, -20, -40, -76])
  g.fillStyle = '#a8281c'
  if (k > 0.32) g.fillText('4', 6, -14)
  if (k > 0.46) stroke(g, '#a8281c', 9, [0, -20, 84, -76])
  if (k > 0.54) {
    g.font = "italic 700 64px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', cursive"
    const t = s.L === 'en' ? 'A LOT' : 'MUITAS'
    g.fillText(t.slice(0, Math.ceil(span(k, 0.54, 0.68) * t.length)), -112, 110, 224)
  }
  g.restore()
}

export const reel1025: Reel = {
  id: '1025',
  cls: 'Safe',
  route: '/scp/1025',
  ink: '#2e7559',
  say: [
    [TX('One book, about fifteen hundred pages, all of them about illness.', 'Um livro de umas mil e quinhentas páginas, todas sobre doenças.'), TX('Somebody read one. Then came the cough.', 'Alguém leu uma. Depois veio a tosse.')],
    [TX('Only one copy exists. Nobody has found the publisher.', 'Só existe um exemplar. Ninguém achou a editora.'), TX('They say you catch whatever is on the page.', 'Dizem que a gente pega o que está na página.')],
    [TX('In the notes, they kept crossing out the cough count. It ended as “a lot”.', 'Nas anotações, riscaram o número de tosses mais de uma vez. Ficou “muitas”.'), TX('In the exams there was nothing at all.', 'Nos exames não havia nada.')],
    [TX('Then a colleague went missing. He had never opened the book.', 'Aí um colega sumiu. Ele nunca tinha aberto o livro.'), TX('They decided he had grown and climbed into the ceiling.', 'Decidiram que ele cresceu e subiu pelo teto.')],
  ],
  ask: TX('Find the way he went out', 'Ache por onde ele saiu'),
  way: 'find',
  spot: [0.794, 0.48],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      const z = mix(1.9, 1.25, ease(k * 1.5))
      inRoom(s, z, 400, mix(335, 300, ease(k * 1.5)), (c) => {
        room(c, { clock: 9 + k, plain: true })
        seated(c, CAST[0], k < 0.55 ? readingAt(Math.min(1, k / 0.55)) : poseAt(2 + ((k - 0.55) / 0.45) * 2.6, s.calm))
      })
    } else if (b === 2) {
      inRoom(s, 1.2, 330, 300, (c) => {
        room(c, { clock: 9 + k * 3, plain: true })
        const q = 2.4 + ((t * 0.9) % 2.6)
        seated(c, CAST[1], k < 0.75 ? poseAt(q, s.calm) : poseAt(14.4 + (k - 0.75) * 6, s.calm))
      })
      pad(s, k)
    } else if (b === 3) {
      inRoom(s, mix(1, 1.12, ease(k)), 400, mix(300, 275, ease(k)), (c) => {
        room(c, { clock: 12, plain: true })
        chair(c)
        emptyTable(c)
      })
      g.fillStyle = 'rgb(120 52 22 / 0.34)'
      g.fillRect(0, 0, w, h)
      glow(g, w * 0.49, h * 0.05, w * 0.22, [255, 214, 140], 0.5 * span(k, 0.45, 0.6))
      const u = h / 900
      const shiver = s.calm ? 0 : (rnd(Math.floor(t * 10)) - 0.5) * 4 * u
      suit(g, w * 0.24 + shiver, h * 0.6, u * 1.25, span(k, 0.4, 0.55), 0)
      suit(g, w * 0.62, h * 0.63, u * 1.25, span(k, 0.45, 0.6), span(k, 0.5, 0.66), '#dcb52c')
    } else {
      const q = ease(s.p)
      inRoom(s, 1, 400, 300, (c) => {
        room(c, { clock: 12.1, plain: true, door: q * 0.92, key: s.p > 0.05 }, () => {
          if (q < 0.1) return
          c.save()
          c.beginPath()
          c.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h)
          c.clip()
          standing(c, CAST[3], 632, 452, 0.68, 0, { look: -1, mug: true })
          c.restore()
        })
        chair(c)
        emptyTable(c)
      })
      // two people who never thought of the door
      const u = h / 900
      suit(g, w * 0.16, h * 0.68, u * 1.15, 1 - q * 0.8, 0)
      suit(g, w * 0.42, h * 0.71, u * 1.15, 1 - q * 0.8, 1 - q, '#dcb52c')
      // the torch
      const x = s.hx * w
      const y = s.hy * h
      const r = h * mix(0.3, 1.5, q)
      const c = g.createRadialGradient(x, y, r * 0.35, x, y, r)
      c.addColorStop(0, 'rgb(6 20 16 / 0)')
      c.addColorStop(1, `rgb(6 20 16 / ${mix(0.93, 0.12, q)})`)
      g.fillStyle = c
      g.fillRect(0, 0, w, h)
      glow(g, w * 0.794, h * 0.48, h * 0.55, [255, 222, 150], 0.42 * q)
      return
    }
    dark(s, w * 0.5, h * 0.48, w * 0.86, 0.6)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 1150, to: 520, q: 0.9, dur: 0.14, vol: 0.3, at: 4.2 })
    if (b === 2) sfx('caneta', { vol: 0.5 })
    if (b === 3) note({ f: 92, to: 80, dur: 2.6, vol: 0.06, attack: 0.5 })
    if (b === 4) sfx('trinco', { vol: 0.3, pan: 0.6 })
  },
  work: (p) => {
    if (p > 0.97) sfx('copo', { vol: 0.12, pan: 0.6 })
    else hush({ f: 300 + p * 500, q: 2, dur: 0.1, vol: 0.05, pan: 0.5 })
  },
}
