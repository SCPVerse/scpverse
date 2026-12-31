// The tape of SCP-4999: a bed, a chair, and the one who only comes when nobody else is there. The last picture hides him
// again: the curtain has to be closed before he sits down.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const room = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#1c2a33')
  g.fillStyle = '#121b21'
  g.fillRect(0, h * 0.74, w, h * 0.26)
  // the window, and the first grey of the morning in it
  g.fillStyle = '#3c5566'
  g.fillRect(w * 0.32, h * 0.12, w * 0.17, h * 0.3)
  g.fillStyle = '#1c2a33'
  g.fillRect(w * 0.402, h * 0.12, w * 0.007, h * 0.3)
  g.fillRect(w * 0.32, h * 0.265, w * 0.17, h * 0.008)
  glow(g, w * 0.6, h * 0.4, h * 0.62, [240, 190, 120], 0.34)
}
/** The bed from the side, the head on the left, and whoever is in it: a shape under a blanket, a head on a pillow. */
const bed = ({ g, w, h }: Shot, someone = true, c = '#0f171c') => {
  g.fillStyle = c
  g.fillRect(w * 0.2, h * 0.42, w * 0.012, h * 0.4)
  g.fillRect(w * 0.6, h * 0.54, w * 0.012, h * 0.28)
  g.fillRect(w * 0.2, h * 0.66, w * 0.41, h * 0.03)
  g.fillStyle = '#93a3a8'
  g.beginPath()
  g.roundRect(w * 0.212, h * 0.6, w * 0.388, h * 0.065, h * 0.02)
  g.fill()
  g.fillStyle = '#c9d2cf'
  g.beginPath()
  g.roundRect(w * 0.216, h * 0.55, w * 0.1, h * 0.06, h * 0.028)
  g.fill()
  if (!someone) return
  g.fillStyle = '#d8d6cc'
  g.beginPath()
  g.ellipse(w * 0.264, h * 0.526, h * 0.041, h * 0.042, -0.5, 0, 7)
  g.fill()
  oval(g, '#b58f76', w * 0.277, h * 0.532, h * 0.03, h * 0.036, -0.3)
  g.fillStyle = '#6f868f'
  g.beginPath()
  g.moveTo(w * 0.3, h * 0.64)
  g.bezierCurveTo(w * 0.32, h * 0.53, w * 0.4, h * 0.55, w * 0.46, h * 0.565)
  g.bezierCurveTo(w * 0.52, h * 0.58, w * 0.57, h * 0.53, w * 0.594, h * 0.6)
  g.lineTo(w * 0.594, h * 0.645)
  g.lineTo(w * 0.3, h * 0.645)
  g.fill()
}
const chair = (g: G, w: number, h: number) => {
  g.strokeStyle = '#0b1115'
  g.lineCap = 'round'
  g.lineWidth = h * 0.016
  g.beginPath()
  g.moveTo(w * 0.735, h * 0.42)
  g.lineTo(w * 0.722, h * 0.66)
  g.lineTo(w * 0.732, h * 0.84)
  g.moveTo(w * 0.722, h * 0.66)
  g.lineTo(w * 0.635, h * 0.66)
  g.lineTo(w * 0.628, h * 0.84)
  g.stroke()
}
/** Seated, seen from the side, looking at the bed. `reach`: his hand on the blanket. No face: it is another one each time. */
const man = (s: Shot, a: number, reach: number, c = '#080b0e', skin = '#6e5a4e') => {
  const { g, w, h } = s
  g.save()
  g.globalAlpha *= a
  g.fillStyle = g.strokeStyle = c
  g.lineCap = g.lineJoin = 'round'
  // legs
  g.lineWidth = h * 0.062
  g.beginPath()
  g.moveTo(w * 0.7, h * 0.63)
  g.lineTo(w * 0.622, h * 0.635)
  g.lineTo(w * 0.617, h * 0.81)
  g.stroke()
  g.beginPath()
  g.roundRect(w * 0.585, h * 0.805, w * 0.052, h * 0.034, h * 0.014)
  g.fill()
  // jacket
  g.beginPath()
  g.moveTo(w * 0.728, h * 0.66)
  g.bezierCurveTo(w * 0.744, h * 0.52, w * 0.736, h * 0.42, w * 0.706, h * 0.39)
  g.bezierCurveTo(w * 0.682, h * 0.385, w * 0.662, h * 0.42, w * 0.66, h * 0.5)
  g.lineTo(w * 0.664, h * 0.66)
  g.fill()
  // collar, neck and head, a little bowed
  poly(g, '#c9d2cf', [w * 0.683, h * 0.392, w * 0.7, h * 0.374, w * 0.7, h * 0.4, w * 0.683, h * 0.42])
  oval(g, skin, w * 0.688, h * 0.332, h * 0.038, h * 0.047, 0.16)
  g.fillStyle = c
  g.beginPath()
  g.ellipse(w * 0.694, h * 0.313, h * 0.042, h * 0.036, 0.35, 0, 7)
  g.fill()
  // the arm, from his knee to the hand on the blanket
  const [x, y] = [mix(w * 0.632, w * 0.5, reach), mix(h * 0.605, h * 0.565, reach)]
  g.strokeStyle = c
  g.lineWidth = h * 0.044
  g.beginPath()
  g.moveTo(w * 0.698, h * 0.45)
  g.quadraticCurveTo(w * 0.68, h * 0.57, x + w * 0.022, y)
  g.stroke()
  oval(g, skin, x, y, h * 0.024, h * 0.015)
  g.restore()
}
const smoke = (s: Shot, x: number, y: number, a: number) => {
  const { g, h } = s
  g.strokeStyle = `rgb(214 224 226 / ${0.24 * a})`
  g.lineWidth = h * 0.007
  g.lineCap = 'round'
  g.beginPath()
  const t = s.calm ? 1 : s.t
  for (let i = 0; i <= 22; i++) g.lineTo(x + Math.sin(i * 0.42 - t * 0.9) * i * h * 0.0014, y - i * h * 0.0125)
  g.stroke()
}
const cig = (g: G, x: number, y: number, l: number, r: number, lit: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = '#efe9dc'
  g.fillRect(0, -l * 0.055, l, l * 0.11)
  g.fillStyle = '#c58a4d'
  g.fillRect(0, -l * 0.055, l * 0.26, l * 0.11)
  if (lit) oval(g, `rgb(255 122 48 / ${lit})`, l, 0, l * 0.07)
  g.restore()
  if (lit) glow(g, x + Math.cos(r) * l, y + Math.sin(r) * l, l * 0.6, [255, 130, 60], 0.5 * lit)
}
const curtain = (s: Shot, k: number) => {
  const { g, w, h } = s
  const n = 16
  const edge = mix(w * 1.02, w * 0.02, k)
  for (let i = 0; i < n; i++) {
    const a = edge + ((w * 1.02 - edge) * i) / n
    const b = edge + ((w * 1.02 - edge) * (i + 1)) / n
    const q = g.createLinearGradient(a, 0, b, 0)
    q.addColorStop(0, '#8fa29f')
    q.addColorStop(0.45, '#b9c8c2')
    q.addColorStop(1, '#7d918f')
    g.fillStyle = q
    g.fillRect(a, h * 0.05, b - a + 1, h * (0.8 + (i % 2) * 0.006))
  }
  g.fillStyle = '#0b1115'
  g.fillRect(0, h * 0.036, w, h * 0.016)
}

export const tape: Reel = {
  id: '4999',
  cls: 'Keter',
  route: '/scp/4999',
  ink: '#a58f6c',
  say: [
    [TX('He only comes when nobody else is in the room.', 'Ele só vem quando não tem mais ninguém no quarto.'), TX('Nobody has ever heard his voice.', 'Ninguém nunca ouviu a voz dele.')],
    [TX('A dark suit. The rest changes every time.', 'Terno escuro. O resto muda a cada vez.'), TX('He comes in the last twenty minutes of a life.', 'Ele chega nos últimos vinte minutos de uma vida.')],
    [TX('He sits by the bed and offers a cigarette.', 'Senta ao lado da cama e oferece um cigarro.'), TX('Then he rests a hand on yours, and stays.', 'Depois põe a mão sobre a sua, e fica.')],
    [TX('When it is over, the chair is empty.', 'Quando acaba, a cadeira está vazia.'), TX('The other cigarette is still there.', 'O outro cigarro continua ali.')],
  ],
  ask: TX('Hold to close the curtain', 'Segure para fechar a cortina'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      g.save()
      const z = mix(1, 1.12, ease(k))
      g.translate(w * 0.5, h * 0.5)
      g.scale(z, z)
      g.translate(-w * 0.5, -h * 0.5)
      room(s)
      chair(g, w, h)
      bed(s)
      g.restore()
      return dark(s, w * 0.52, h * 0.48, w * 0.6, 0.94)
    }
    if (b === 2) {
      if (k < 0.5) {
        // the pack, held out
        fill(s, '#141d23')
        glow(g, w * 0.5, h * 0.36, h * 0.7, [240, 190, 120], 0.3)
        const y = h * mix(0.72, 0.42, span(k, 0, 0.2))
        g.save()
        g.translate(w * 0.53, y)
        g.rotate(-0.18)
        g.fillStyle = '#080b0e'
        g.beginPath()
        g.roundRect(h * 0.1, h * 0.03, h * 0.75, h * 0.24, h * 0.05)
        g.fill()
        g.fillStyle = '#d5dbd6'
        g.fillRect(h * 0.09, h * 0.045, h * 0.04, h * 0.21)
        for (let i = 0; i < 4; i++) cig(g, -h * (0.17 - i * 0.055), -h * 0.02, h * (i === 1 ? 0.24 : 0.13), -Math.PI / 2, 0)
        g.fillStyle = '#7a2b22'
        g.fillRect(-h * 0.2, -h * 0.05, h * 0.24, h * 0.32)
        g.fillStyle = '#e4dccb'
        g.fillRect(-h * 0.2, h * 0.04, h * 0.24, h * 0.09)
        for (let i = 0; i < 4; i++) oval(g, '#6e5a4e', h * 0.035, h * (0.075 + i * 0.05), h * 0.06, h * 0.024, -0.1)
        g.restore()
        return dark(s, w * 0.5, h * 0.42, w * 0.6, 0.85)
      }
      room(s)
      chair(g, w, h)
      bed(s)
      man(s, 1, span(k, 0.56, 0.76))
      cig(g, w * 0.283, h * 0.545, h * 0.042, 0.1, 1)
      cig(g, w * 0.671, h * 0.347, h * 0.042, Math.PI - 0.2, 1)
      smoke(s, w * 0.315, h * 0.54, 1)
      smoke(s, w * 0.635, h * 0.345, 1)
      return dark(s, w * 0.5, h * 0.48, w * 0.6, 0.86)
    }
    if (b === 3) {
      if (k < 0.5) {
        room(s)
        chair(g, w, h)
        bed(s, false)
        man(s, 1 - span(k, 0.02, 0.16), 1)
        return dark(s, w * 0.55, h * 0.48, w * 0.6, 0.86)
      }
      fill(s, '#141d23')
      glow(g, w * 0.5, h * 0.36, h * 0.7, [240, 190, 120], 0.22)
      oval(g, '#0b1115', w * 0.5, h * 0.47, h * 0.29, h * 0.1)
      oval(g, '#8b9da1', w * 0.5, h * 0.44, h * 0.28, h * 0.1)
      oval(g, '#4a5a60', w * 0.5, h * 0.445, h * 0.225, h * 0.07)
      for (let i = 0; i < 16; i++) oval(g, `rgb(196 196 188 / ${0.25 + rnd(i) * 0.3})`, w * 0.5 + (rnd(i + 5) - 0.5) * h * 0.26, h * 0.45 + (rnd(i + 25) - 0.5) * h * 0.07, h * 0.009, h * 0.005)
      cig(g, w * 0.5 + h * 0.3, h * 0.37, h * 0.29, Math.PI - 0.24, 1 - span(k, 0.78, 1) * 0.7)
      smoke(s, w * 0.5 + h * 0.018, h * 0.43, 1.6)
      return dark(s, w * 0.5, h * 0.42, w * 0.55, 0.85)
    }
    // with the curtain open there is nobody. The shadow is only there once it is closed
    const c = ease(s.p * 1.6)
    room(s)
    chair(g, w, h)
    bed(s)
    curtain(s, c)
    const a = span(s.p, 0.62, 0.92)
    if (c > 0.98) {
      glow(g, w * 0.56, h * 0.42, h * 0.5, [255, 214, 150], 0.3)
      g.save()
      g.globalAlpha = 0.55
      g.fillStyle = '#25343a'
      g.beginPath()
      g.roundRect(w * 0.2, h * 0.58, w * 0.41, h * 0.1, h * 0.03)
      g.fill()
      oval(g, '#25343a', w * 0.268, h * 0.55, h * 0.05)
      g.restore()
      g.save()
      g.globalAlpha = 0.72
      man(s, a, 1, '#25343a', '#25343a')
      g.restore()
      for (const [x, y] of [[0.318, 0.548], [0.64, 0.352]]) {
        glow(g, w * x, h * y, h * 0.045, [255, 120, 50], 0.8 * a)
        oval(g, `rgb(255 150 80 / ${a})`, w * x, h * y, h * 0.007)
      }
    }
    dark(s, w * 0.52, h * 0.46, w * 0.66, 0.84)
  },
  hit: (b) => {
    if (b === 1) return
    note({ f: b === 3 ? 98 : 110, dur: 3, vol: 0.07, attack: 0.6 })
    note({ f: b === 3 ? 147 : 165, dur: 3, vol: 0.04, attack: 0.9, at: 0.4 })
    if (b === 2) hush({ f: 4200, to: 2600, q: 1.2, dur: 0.22, vol: 0.09, at: 3.7 })
  },
  work: () => hush({ f: 1500, to: 900, q: 0.8, dur: 0.18, vol: 0.09 }),
}
