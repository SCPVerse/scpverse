// The tape of SCP-105: an empty room, a clock being wound, and the spot in the air where a photo was once taken.
import { hush, note } from '../../audio/sound'
import { paintMan } from '../pages/scp105-iris'
import { dark, ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
/** Fingertips at 0,0, pointing left; the arm goes off to the right and ends in nothing. */
const hand = (g: G, x: number, y: number, u: number, a = 0, long = 300, turn = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u, u)
  const fade = g.createLinearGradient(long * 0.66, 0, long, 0)
  fade.addColorStop(0, 'rgb(46 106 134 / 1)')
  fade.addColorStop(1, 'rgb(46 106 134 / 0)')
  const skin = g.createLinearGradient(0, -34, 0, 40)
  skin.addColorStop(0, '#f0c39c')
  skin.addColorStop(1, '#c08560')
  g.fillStyle = fade
  g.beginPath()
  g.moveTo(148, -27)
  g.lineTo(long, -44)
  g.lineTo(long, 46)
  g.lineTo(148, 29)
  g.fill()
  g.fillStyle = skin
  g.beginPath()
  g.moveTo(152, -21)
  g.bezierCurveTo(120, -25, 104, -36, 84, -36)
  g.bezierCurveTo(70, -36, 62, -28, 62, -14)
  g.lineTo(66, 18)
  g.bezierCurveTo(84, 34, 122, 24, 152, 23)
  g.fill()
  g.lineCap = g.lineJoin = 'round'
  // three fingers folded, one laid on top, and the thumb under it
  for (const [y0, x1, c] of [[20, 40, '#b97d58'], [10, 32, '#cf966f'], [-4, 24, '#dca67e']] as const) {
    g.strokeStyle = c
    g.lineWidth = 17
    g.beginPath()
    g.moveTo(74, y0)
    g.quadraticCurveTo(x1 - 4, y0 - 6, x1 + 10, y0 + 12)
    g.stroke()
  }
  g.strokeStyle = '#eebf97'
  g.lineWidth = 18
  g.beginPath()
  g.moveTo(82, -24)
  g.quadraticCurveTo(34, -34 - turn * 5, 6, -5 - turn * 6)
  g.stroke()
  g.strokeStyle = '#e2ad84'
  g.beginPath()
  g.moveTo(94, 18)
  g.quadraticCurveTo(46, 28, 7, 10 + turn * 6)
  g.stroke()
  g.fillStyle = '#427f9b'
  g.beginPath()
  g.roundRect(142, -30, 20, 62, 8)
  g.fill()
  g.restore()
}
const clock = (g: G, x: number, y: number, u: number, t: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = '#4a2412'
  g.fillRect(-112, -20, 224, 20)
  g.fillStyle = '#6e3b1f'
  g.beginPath()
  g.moveTo(-96, -20)
  g.lineTo(-96, -120)
  g.arc(0, -120, 96, Math.PI, 0)
  g.lineTo(96, -20)
  g.fill()
  oval(g, '#c79a45', 0, -120, 78)
  oval(g, '#fbf4e2', 0, -120, 70)
  g.strokeStyle = '#2a2320'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    g.lineWidth = i % 3 ? 3 : 6
    g.beginPath()
    g.moveTo(Math.sin(a) * 64, -120 - Math.cos(a) * 64)
    g.lineTo(Math.sin(a) * 54, -120 - Math.cos(a) * 54)
    g.stroke()
  }
  for (const [a, l, w] of [[2.2, 34, 7], [0.9 + t * 0.01, 52, 5]]) {
    g.lineWidth = w
    g.beginPath()
    g.moveTo(0, -120)
    g.lineTo(Math.sin(a) * l, -120 - Math.cos(a) * l)
    g.stroke()
  }
  g.strokeStyle = '#b3401f'
  g.lineWidth = 2.5
  g.beginPath()
  const q = Math.floor(t) * (Math.PI / 30)
  g.moveTo(0, -120)
  g.lineTo(Math.sin(q) * 60, -120 - Math.cos(q) * 60)
  g.stroke()
  g.restore()
}
/** The key, on the side the tape can see. */
const key = (g: G, x: number, y: number, u: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = '#a97f35'
  g.fillRect(-30, -4, 34, 8)
  g.strokeStyle = '#d8ae58'
  g.lineWidth = 7
  for (const s of [-1, 1]) {
    g.beginPath()
    g.ellipse(6, s * 13 * Math.cos(a), 8, Math.abs(12 * Math.cos(a)) + 2, 0, 0, 7)
    g.stroke()
  }
  g.restore()
}
const room = (s: Shot, z = 0) => {
  const { g, w, h } = s
  fill(s, '#dcc69c')
  g.fillStyle = '#d3bb8f'
  for (let i = 0; i < 12; i++) g.fillRect(w * (i / 12 + z * 0.02), 0, w * 0.042, h * 0.72)
  g.fillStyle = '#efe3c8'
  g.fillRect(0, h * 0.56, w, h * 0.22)
  g.fillStyle = '#8a5a34'
  g.fillRect(0, h * 0.55, w, h * 0.016)
  g.fillRect(0, h * 0.77, w, h * 0.02)
  g.fillStyle = '#6f5238'
  g.fillRect(0, h * 0.79, w, h * 0.21)
}
const table = (g: G, h: number, x: number, y: number, r: number) => {
  oval(g, 'rgb(40 24 10 / 0.35)', x, h * 0.95, r * 0.9, h * 0.03)
  poly(g, '#5f3a1e', [x - 13, y, x + 13, y, x + 20, h * 0.94, x - 20, h * 0.94])
  oval(g, '#6b4322', x, y + h * 0.018, r, h * 0.034)
  oval(g, '#9d6a40', x, y, r, h * 0.034)
}
const card = (g: G, x: number, y: number, u: number, a: number, f: (g: G) => void) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u, u)
  g.fillStyle = 'rgb(20 10 4 / 0.35)'
  g.fillRect(-176, -206, 368, 440)
  g.fillStyle = '#fbf6ea'
  g.fillRect(-184, -220, 368, 440)
  g.beginPath()
  g.rect(-160, -196, 320, 320)
  g.clip()
  g.translate(-160, -196)
  f(g)
  g.restore()
}
const SPOT: [number, number] = [0.74, 0.4]

export const reel105: Reel = {
  id: '105',
  cls: 'Safe',
  route: '#/scp/105',
  ink: '#2e6a86',
  say: [
    [TX('Nobody has gone into this room today.', 'Ninguém entrou nesta sala hoje.'), TX('Somebody is winding the clock.', 'Alguém está dando corda no relógio.')],
    [TX('Her name is Iris. In her hand, a photo from one camera is the place itself, now.', 'O nome dela é Iris. Na mão dela, a foto de uma certa câmera é o próprio lugar, agora.'), TX('For anybody else it is an ordinary photo.', 'Para qualquer outra pessoa, é uma foto comum.')],
    [TX('She reaches what you would reach from where the photo was taken.', 'Ela alcança o que você alcançaria de onde a foto foi tirada.'), TX('Not one step more.', 'Nem um passo a mais.')],
    [TX('They made her a spy. One day a different photo came.', 'Fizeram dela uma espiã. Um dia chegou uma foto diferente.'), TX('She turned it face down.', 'Ela virou a foto para baixo.')],
  ],
  ask: TX('Find where the photo was taken', 'Ache de onde a foto foi tirada'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      room(s)
      const z = 1 + (s.calm ? 0.1 : k * 0.18)
      g.save()
      g.translate(w * 0.5, h * 0.55)
      g.scale(z, z)
      g.translate(-w * 0.5, -h * 0.55)
      table(g, h, w * 0.4, h * 0.66, w * 0.22)
      const come = span(k, 0.34, 0.5)
      const wind = k > 0.52 ? Math.sin((k - 0.52) * 46) : 0
      key(g, w * 0.4 + 128, h * 0.655 - 112, 1.15, k > 0.52 ? (k - 0.52) * 23 : 0.3)
      clock(g, w * 0.4, h * 0.655, 1.12, k > 0.86 ? t : 3)
      if (come) hand(g, w * 0.4 + mix(300, 140, come), h * 0.655 - 112, 1.05, -0.1, mix(160, 330, come), wind)
      g.restore()
    } else if (b === 2) {
      // from the side: the spot, the arm, and a vase that stays where it is
      room(s, 1)
      table(g, h, w * 0.2, h * 0.64, w * 0.13)
      g.fillStyle = '#2e6a86'
      g.beginPath()
      g.moveTo(w * 0.17, h * 0.635)
      g.quadraticCurveTo(w * 0.13, h * 0.53, w * 0.185, h * 0.47)
      g.lineTo(w * 0.215, h * 0.47)
      g.quadraticCurveTo(w * 0.27, h * 0.53, w * 0.23, h * 0.635)
      g.fill()
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = '#4d7d4a'
        g.lineWidth = 6
        g.beginPath()
        g.moveTo(w * 0.2, h * 0.47)
        g.quadraticCurveTo(w * (0.18 + i * 0.02), h * 0.38, w * (0.15 + i * 0.05), h * (0.33 - (i % 2) * 0.03))
        g.stroke()
        oval(g, '#e2703c', w * (0.15 + i * 0.05), h * (0.32 - (i % 2) * 0.03), 19)
      }
      const at = span(k, 0.5, 0.62) // the second try is one step nearer, and still short
      const x = w * mix(0.93, 0.8, at)
      const out = k < 0.5 ? span(k, 0.1, 0.28) - span(k, 0.42, 0.5) : span(k, 0.62, 0.76)
      const l = 330 * out
      const shake = s.calm ? 0 : Math.sin(t * 13) * 3 * (out > 0.98 ? 1 : 0)
      if (out > 0.02) hand(g, x - l * 1.05 + shake, h * 0.47, 1.05, 0.03, l + 20)
      g.strokeStyle = '#fffaf0'
      g.lineWidth = 9
      g.beginPath()
      g.ellipse(x, h * 0.47, 22, 96, 0, 0, 7)
      g.stroke()
    } else if (b === 3) {
      fill(s, '#9d6a40')
      g.fillStyle = 'rgb(70 38 14 / 0.25)'
      for (let i = 0; i < 9; i++) g.fillRect(0, h * (0.05 + i * 0.115), w, 3)
      const turn = span(k, 0.6, 0.72)
      const c = Math.cos(turn * Math.PI)
      g.save()
      g.translate(w * 0.5, h * 0.47)
      g.scale(Math.max(0.03, Math.abs(c)), 1)
      if (c > 0) card(g, 0, 0, 1.3, -0.05, (q) => {
        q.scale(320 / q.canvas.width, 320 / q.canvas.width)
        paintMan(q, k > 0.3 ? t : 0)
      })
      else {
        g.rotate(0.05)
        g.fillStyle = '#26231f'
        g.fillRect(-239, -286, 478, 572)
        g.fillStyle = '#39352f'
        g.fillRect(-214, -260, 428, 420)
      }
      g.restore()
      // her hand on it, flat, until the end
      const hold = span(k, 0.5, 0.62)
      if (hold) hand(g, w * mix(1.02, 0.6, hold), h * 0.58, 1.5, 0.12, 460)
    } else {
      room(s)
      const q = ease(s.p)
      table(g, h, w * 0.36, h * 0.66, w * 0.2)
      const wind = s.calm ? 0 : Math.sin(t * 5)
      key(g, w * 0.36 + 128, h * 0.655 - 112, 1.15, s.calm ? 0.3 : t * 2.4)
      clock(g, w * 0.36, h * 0.655, 1.12, t)
      const [sx, sy] = [SPOT[0] * w, SPOT[1] * h]
      const [tx, ty] = [w * 0.36 + 142, h * 0.655 - 112]
      const far = Math.hypot(sx - tx, sy - ty) / 1.05
      hand(g, tx, ty, 1.05, Math.atan2(sy - ty, sx - tx), far, wind)
      // the paper you hold: white anywhere else, and right only in one place
      const [x, y] = [mix(s.hx * w, sx, q * 0.8), mix(s.hy * h, sy, q * 0.8)]
      g.save()
      g.translate(x, y)
      g.rotate(mix(0.12, 0, q))
      g.lineWidth = 20
      g.strokeStyle = '#fffaf0'
      g.shadowColor = 'rgb(30 16 6 / 0.5)'
      g.shadowBlur = 16
      g.strokeRect(-78, -88, 156, 156)
      g.fillStyle = '#fffaf0'
      g.fillRect(-88, 66, 176, 44)
      g.shadowBlur = 0
      g.fillStyle = `rgb(228 236 234 / ${0.86 * (1 - q)})`
      g.fillRect(-68, -78, 136, 136)
      g.restore()
      glow(g, sx, sy, w * 0.3, [255, 236, 190], 0.5 * q)
    }
    dark(s, w * 0.5, h * 0.46, w * 0.86, 0.6)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 16; i++) hush({ f: 2500 + (i % 2) * 500, q: 7, dur: 0.03, vol: 0.1, at: 3.4 + i * 0.13 + Math.floor(i / 5) * 0.3 })
    if (b === 2) hush({ f: 240, to: 700, q: 0.8, dur: 0.5, vol: 0.08, at: 0.8, attack: 0.15 })
    if (b === 3) note({ f: 110, to: 78, dur: 0.24, vol: 0.12, at: 4.6 })
  },
  work: (p) => hush({ f: 2400 + p * 700, q: 7, dur: 0.03, vol: 0.13 }),
}
