// The tape of SCP-662: a bell with no clapper, and the man nobody sees arrive.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const SILVER = ['#f3f7f8', '#aebdc3', '#5d6d74']
const bellPath = (g: G, x: number, y: number, u: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u, u)
}
/** A small hand bell. Its mouth is empty. y is the top of the handle. */
const bell = (g: G, x: number, y: number, u: number, a = 0, dull = 0) => {
  bellPath(g, x, y, u, a)
  const q = g.createLinearGradient(-60, 0, 60, 0)
  q.addColorStop(0, dull ? '#5b5548' : SILVER[1])
  q.addColorStop(0.3, dull ? '#7d7564' : SILVER[0])
  q.addColorStop(1, dull ? '#2f2b24' : SILVER[2])
  g.fillStyle = q
  g.beginPath()
  g.moveTo(-11, 6)
  g.bezierCurveTo(-14, -14, 14, -14, 11, 6)
  g.lineTo(17, 74)
  g.lineTo(-17, 74)
  g.fill()
  g.fillRect(-22, 72, 44, 11)
  g.beginPath()
  g.moveTo(-21, 83)
  g.bezierCurveTo(-28, 128, -48, 136, -66, 176)
  g.lineTo(66, 176)
  g.bezierCurveTo(48, 136, 28, 128, 21, 83)
  g.fill()
  g.beginPath()
  g.ellipse(0, 176, 68, 13, 0, 0, 7)
  g.fill()
  g.fillStyle = '#14181a'
  g.beginPath()
  g.ellipse(0, 178, 56, 8, 0, 0, 7)
  g.fill()
  g.restore()
}
const caseRed = (s: Shot, open: number) => {
  const { g, w, h } = s
  poly(g, '#3f0712', [w * 0.24, h * 0.2, w * 0.76, h * 0.2, w * 0.72, h * 0.6, w * 0.28, h * 0.6])
  const q = g.createRadialGradient(w * 0.5, h * 0.36, 20, w * 0.5, h * 0.4, w * 0.3)
  q.addColorStop(0, rgb([190, 28, 58], open))
  q.addColorStop(1, rgb([92, 8, 28], open))
  g.fillStyle = q
  g.fillRect(w * 0.27, h * 0.23, w * 0.46, h * 0.38)
  g.strokeStyle = 'rgb(50 2 14 / 0.6)'
  g.lineWidth = 9
  for (let i = -2; i < 3; i++) {
    g.beginPath()
    g.moveTo(w * (0.5 + i * 0.09), h * 0.23)
    g.quadraticCurveTo(w * (0.5 + i * 0.075), h * 0.42, w * (0.5 + i * 0.1), h * 0.6)
    g.stroke()
  }
  poly(g, '#7d0f28', [w * 0.22, h * 0.58, w * 0.78, h * 0.58, w * 0.8, h * 0.82, w * 0.2, h * 0.82])
  poly(g, '#c9d4d8', [w * 0.475, h * 0.63, w * 0.525, h * 0.63, w * 0.525, h * 0.69, w * 0.475, h * 0.69])
}
/** Mr. Deeds, from the top of his head at y. u is his height. */
const deeds = (g: G, x: number, y: number, u: number, bow = 0, m = 1) => {
  g.save()
  g.translate(x, y + u)
  g.scale(u / 400, u / 400)
  const ink = (c: number[]) => rgb(c, m)
  poly(g, ink([92, 100, 108]), [-34, -178, 34, -178, 30, -8, 4, -8, 0, -150, -4, -8, -30, -8])
  oval(g, ink([18, 20, 26]), -20, -4, 24, 8)
  oval(g, ink([18, 20, 26]), 20, -4, 24, 8)
  g.translate(0, -180)
  g.rotate(bow * 0.5)
  g.fillStyle = ink([26, 30, 40])
  g.beginPath()
  g.moveTo(-40, -136)
  g.quadraticCurveTo(0, -156, 40, -136)
  g.quadraticCurveTo(64, -120, 58, 0)
  g.lineTo(44, 78)
  g.lineTo(22, 6)
  g.lineTo(-22, 6)
  g.lineTo(-44, 78)
  g.lineTo(-58, 0)
  g.quadraticCurveTo(-64, -120, -40, -136)
  g.fill()
  poly(g, ink([240, 236, 224]), [-17, -142, 17, -142, 4, -40, -4, -40])
  poly(g, ink([198, 184, 158]), [-12, -62, 12, -62, 15, 4, -15, 4])
  poly(g, ink([12, 14, 20]), [-15, -141, 0, -134, 15, -141, 15, -125, 0, -132, -15, -125])
  oval(g, ink([232, 190, 160]), 0, -178, 27, 33)
  g.fillStyle = ink([176, 182, 190])
  g.beginPath()
  g.arc(0, -184, 30, Math.PI * 0.98, Math.PI * 2.02)
  g.quadraticCurveTo(12, -198, -6, -199)
  g.quadraticCurveTo(-24, -198, -30, -182)
  g.fill()
  for (const d of [-1, 1]) {
    oval(g, ink([40, 30, 34]), d * 10, -180, 2.6, 3.4)
    poly(g, ink([150, 154, 160]), [d * 4, -188, d * 16, -189, d * 16, -186, d * 4, -185])
  }
  g.strokeStyle = ink([130, 80, 66])
  g.lineWidth = 2.6
  g.beginPath()
  g.moveTo(-8, -163)
  g.quadraticCurveTo(0, -159, 8, -163)
  g.stroke()
  g.restore()
}
const room = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#b9c8c2')
  g.fillStyle = '#7f968f'
  g.fillRect(0, h * 0.66, w, h)
  poly(g, '#5d746e', [w * 0.22, h * 0.14, w * 0.38, h * 0.14, w * 0.38, h * 0.68, w * 0.22, h * 0.68])
  for (let i = 0; i < 3; i++) poly(g, i % 2 ? '#d7c49c' : '#c9b48a', [w * (0.62 + i * 0.09), h * (0.2 + (i % 2) * 0.02), w * (0.71 + i * 0.09), h * (0.22 - (i % 2) * 0.02), w * (0.71 + i * 0.09), h * (0.74 - (i % 2) * 0.02), w * (0.62 + i * 0.09), h * (0.72 + (i % 2) * 0.02)])
}
export const tape: Reel = {
  id: '662',
  cls: 'Safe',
  route: '/scp/662',
  ink: '#5f7f86',
  say: [
    [TX('There is nothing inside this bell to strike it.', 'Este sino não tem badalo.'), TX('It rings anyway, and somebody comes.', 'Toca mesmo assim, e alguém vem.')],
    [TX('Silver, four centimetres tall. The one who comes is called Mr. Deeds.', 'Prata, quatro centímetros de altura. Quem vem se chama sr. Deeds.'), TX('Nobody has ever seen him arrive.', 'Ninguém nunca viu ele chegar.')],
    [TX('They filmed the only place where he could appear.', 'Filmaram o único lugar em que ele podia aparecer.'), TX('The cameras went dark for three minutes. The tea was already served.', 'As câmeras apagaram por três minutos. O chá já estava servido.')],
    [TX('A shopkeeper once took him for a robber. He was taken to a morgue.', 'Uma vez, o dono de uma loja achou que ele era ladrão. Foi parar num necrotério.'), TX('Nobody was watching the sheet. By the next ring, he was well.', 'Ninguém ficou olhando o lençol. No toque seguinte, ele estava bem.')],
  ],
  ask: TX('Rub the silver until it shines', 'Esfregue a prata até brilhar'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#1c070c')
      caseRed(s, 1)
      const up = span(k, 0.4, 0.62)
      const sw = k > 0.62 ? Math.sin((k - 0.62) * 60) * 0.32 * (1 - span(k, 0.9, 1)) : 0
      bell(g, w * 0.5, h * mix(0.3, 0.12, up), 1.35, sw)
      // the sound comes from somewhere else
      if (k > 0.66) for (let i = 0; i < 3; i++) {
        const q = ((k - 0.66) * 4 + i * 0.33) % 1
        g.strokeStyle = `rgb(255 240 214 / ${0.6 * (1 - q)})`
        g.lineWidth = 5
        g.beginPath()
        g.arc(w * 1.02, h * 0.3, w * 0.4 * q, 0, 7)
        g.stroke()
      }
    } else if (b === 2) {
      room(s)
      const gone = k > 0.5 && k < 0.6
      if (k >= 0.6) {
        deeds(g, w * 0.5, h * 0.2, h * 0.56, 0.18 * span(k, 0.66, 0.74) * (1 - span(k, 0.8, 0.9)))
        poly(g, '#8a5a34', [w * 0.53, h * 0.62, w * 0.72, h * 0.62, w * 0.71, h * 0.645, w * 0.54, h * 0.645])
        poly(g, '#6b4326', [w * 0.61, h * 0.645, w * 0.64, h * 0.645, w * 0.64, h * 0.82, w * 0.61, h * 0.82])
        oval(g, '#fffaf0', w * 0.6, h * 0.6, 34, 22)
        poly(g, '#fffaf0', [w * 0.62, h * 0.585, w * 0.655, h * 0.565, w * 0.65, h * 0.585, w * 0.625, h * 0.61])
        oval(g, '#fffaf0', w * 0.68, h * 0.607, 17, 11)
        g.strokeStyle = 'rgb(255 255 255 / 0.65)'
        g.lineWidth = 3
        for (let i = 0; i < 2; i++) {
          g.beginPath()
          g.moveTo(w * 0.68 + i * 9, h * 0.585)
          g.quadraticCurveTo(w * 0.68 + i * 9 + Math.sin(t * 3 + i) * 9, h * 0.55, w * 0.68 + i * 9, h * 0.52)
          g.stroke()
        }
      }
      if (gone) fill(s, '#050606')
      // the viewfinder
      g.strokeStyle = 'rgb(255 255 255 / 0.85)'
      g.lineWidth = 4
      for (const [x, y, a, c] of [[0.15, 0.09, 1, 1], [0.85, 0.09, -1, 1], [0.15, 0.86, 1, -1], [0.85, 0.86, -1, -1]]) {
        g.beginPath()
        g.moveTo(w * x + a * 52, h * y)
        g.lineTo(w * x, h * y)
        g.lineTo(w * x, h * y + c * 52)
        g.stroke()
      }
      if (Math.floor(t * 2) % 2 || s.calm) oval(g, '#e2283f', w * 0.19, h * 0.15, 11)
    } else if (b === 3) {
      fill(s, '#1d2a33')
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        g.fillStyle = '#31434e'
        g.fillRect(w * (0.08 + i * 0.215), h * (0.06 + j * 0.2), w * 0.2, h * 0.18)
        g.fillStyle = '#8fa1a9'
        g.fillRect(w * (0.155 + i * 0.215), h * (0.17 + j * 0.2), w * 0.05, h * 0.012)
      }
      poly(g, '#93a5ad', [w * 0.12, h * 0.6, w * 0.88, h * 0.6, w * 0.92, h * 0.67, w * 0.08, h * 0.67])
      g.fillStyle = '#5a6b74'
      for (const x of [0.18, 0.8]) g.fillRect(w * x, h * 0.67, w * 0.02, h * 0.3)
      // the sheet, with somebody under it, and then with nobody
      const f = 1 - span(k, 0.55, 0.68)
      g.fillStyle = '#e9eef0'
      g.beginPath()
      g.moveTo(w * 0.15, h * 0.615)
      g.bezierCurveTo(w * 0.2, h * (0.6 - 0.12 * f), w * 0.26, h * (0.6 - 0.12 * f), w * 0.31, h * (0.6 - 0.05 * f))
      g.bezierCurveTo(w * 0.42, h * (0.6 - 0.13 * f), w * 0.55, h * (0.6 - 0.09 * f), w * 0.7, h * (0.6 - 0.05 * f))
      g.bezierCurveTo(w * 0.76, h * (0.6 - 0.12 * f), w * 0.8, h * (0.6 - 0.1 * f), w * 0.85, h * 0.615)
      g.lineTo(w * 0.86, h * 0.72)
      for (let i = 0; i < 9; i++) g.quadraticCurveTo(w * (0.82 - i * 0.08), h * (0.69 + (i % 2) * 0.04), w * (0.78 - i * 0.08), h * 0.715)
      g.fill()
      const lamp = 0.5 + 0.35 * (s.calm ? 1 : rnd(Math.floor(t * 9)) > 0.1 ? 1 : 0.4)
      glow(g, w * 0.5, h * 0.2, w * 0.5, [214, 236, 240], 0.3 * lamp)
      // and beyond the door
      if (k > 0.74) {
        const a = span(k, 0.74, 0.86)
        g.save()
        g.globalAlpha = a
        poly(g, '#ffd9a0', [w * 0.57, h * 0.02, w * 0.85, h * 0.02, w * 0.85, h * 0.8, w * 0.57, h * 0.8])
        deeds(g, w * 0.71, h * 0.13, h * 0.62, 0.12 * span(k, 0.88, 0.96))
        g.restore()
      }
    } else {
      const q = ease(s.p)
      const c = g.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.45, w * 0.66)
      c.addColorStop(0, '#a3142e')
      c.addColorStop(1, '#2e0610')
      g.fillStyle = c
      g.fillRect(0, 0, w, h)
      bell(g, w * 0.5, -h * 0.52, 5, 0, 1)
      g.save()
      g.globalAlpha = q
      bell(g, w * 0.5, -h * 0.52, 5, 0, 0)
      // whole, combed, and right behind you
      g.beginPath()
      g.moveTo(w * 0.42, h * 0.1)
      g.bezierCurveTo(w * 0.36, h * 0.36, w * 0.3, h * 0.5, w * 0.2, h * 0.7)
      g.lineTo(w * 0.8, h * 0.7)
      g.bezierCurveTo(w * 0.7, h * 0.5, w * 0.64, h * 0.36, w * 0.58, h * 0.1)
      g.clip()
      g.globalAlpha = span(s.p, 0.3, 0.95) * 0.85
      deeds(g, w * 0.5, h * 0.17, h * 0.78, 0, 0.92)
      g.restore()
      // the words are inside, where the clapper should be
      g.save()
      g.globalAlpha = span(s.p, 0.05, 0.5)
      g.fillStyle = '#dfe9ec'
      g.font = `italic 600 ${h * 0.056}px Georgia, serif`
      g.textAlign = 'center'
      g.fillText('Forever Mine – S.J.W.', w * 0.5, h * 0.735)
      g.restore()
      // what the cloth took off
      g.fillStyle = '#e9e2d0'
      g.save()
      g.translate(s.hx * w, s.hy * h)
      g.rotate(-0.2 + s.hx * 0.4)
      g.beginPath()
      g.roundRect(-74, -52, 148, 104, 26)
      g.fill()
      g.fillStyle = `rgb(58 50 38 / ${0.15 + q * 0.5})`
      g.beginPath()
      g.ellipse(-6, 6, 46, 28, 0.2, 0, 7)
      g.fill()
      g.restore()
    }
    dark(s, w * 0.5, h * 0.45, w * 0.85, 0.7)
  },
  hit: (b) => {
    if (b === 0 || b === 3) for (const [m, v] of [[1, 0.06], [2.76, 0.03], [5.4, 0.015]]) note({ f: 1396 * m, dur: 2, vol: v, at: b ? 6 : 3.9, pan: 0.8, attack: 0.002 })
    if (b === 2) hush({ f: 1800, q: 4, dur: 0.06, vol: 0.12, at: 4.5 })
  },
  work: () => hush({ f: 3200, q: 1.2, dur: 0.1, vol: 0.07 }),
}
