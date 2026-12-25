// The tape of SCP-650: the trials about how long people look away, one evening at the far end of the Site, and a
// cloakroom where nobody can find it. Your part is to point at the coat stand that is no coat stand.
import { note } from '../../audio/sound'
import { BOO, SKY, statue, STAND, type Pose } from '../pages/scp650-figure'
import { ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from './kit'

const it = (s: Shot, x: number, y: number, k: number, p: Pose, big = 1) => {
  const { g } = s
  oval(g, 'rgb(40 12 28 / 0.34)', x, y, 30 * k, 5 * k)
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  statue(g, p, undefined, big)
  g.restore()
}
const room = (s: Shot, line = 0.7, wall = '#f2a897', low = '#d98478', floor = '#6f2f45') => {
  const { g, w, h } = s
  fill(s, wall)
  g.fillStyle = low
  g.fillRect(0, h * (line - 0.24), w, h)
  g.fillStyle = '#fff1de'
  g.fillRect(0, h * (line - 0.02), w, h * 0.02)
  g.fillStyle = floor
  g.fillRect(0, h * line, w, h)
}
/** Somebody in a white coat, from the front or from behind. No face is needed for this. */
const who = (s: Shot, x: number, y: number, k: number, back: boolean, up = 0) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  oval(g, 'rgb(40 12 28 / 0.3)', 0, 0, 24, 4)
  g.fillStyle = '#2c1524'
  g.fillRect(-12, -64, 10, 64)
  g.fillRect(2, -64, 10, 64)
  g.fillStyle = '#fff7e6'
  g.beginPath()
  g.roundRect(-20, -132, 40, 88, [14, 14, 4, 4])
  g.fill()
  g.strokeStyle = '#fff7e6'
  g.lineWidth = 11
  g.lineCap = 'round'
  g.beginPath()
  for (const q of [-1, 1]) g.moveTo(q * 17, -122), g.lineTo(q * mix(25, 30, up), mix(-92, -142, up)), g.lineTo(q * mix(23, 26, up), mix(-66, -168, up))
  g.stroke()
  g.strokeStyle = '#e4cdbb'
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(0, back ? -76 : -124)
  g.lineTo(0, -46)
  g.stroke()
  oval(g, '#b98263', 0, -148, 12, 14)
  g.fillStyle = '#3a2018'
  g.beginPath()
  if (back) g.ellipse(0, -150, 13, 15, 0, 0, 7)
  else g.ellipse(0, -153, 13, 11, 0, Math.PI, 0)
  g.fill()
  if (!back) oval(g, '#2c1524', -4, -147, 1.5), oval(g, '#2c1524', 4, -147, 1.5), oval(g, '#2c1524', 0, -140, mix(1, 3.4, up), mix(1, 4.4, up))
  g.restore()
}
const coat = (s: Shot, x: number, y: number, k: number, c: string, hat: string | null) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  oval(g, 'rgb(40 12 28 / 0.34)', 0, 0, 26, 4)
  g.strokeStyle = '#2b1a20'
  g.lineCap = 'round'
  g.lineWidth = 6
  g.beginPath()
  g.moveTo(0, -4), g.lineTo(0, -196), g.moveTo(-22, 0), g.lineTo(0, -18), g.lineTo(22, 0), g.moveTo(-24, -186), g.quadraticCurveTo(-12, -166, 0, -168), g.quadraticCurveTo(12, -166, 24, -186)
  g.stroke()
  if (c) {
    poly(g, c, [-9, -172, 9, -172, 25, -152, 30, -62, -30, -62, -25, -152])
    g.strokeStyle = 'rgb(255 255 255 / 0.24)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(0, -166), g.lineTo(0, -64)
    g.stroke()
  }
  if (hat) oval(g, hat, 0, -196, 26, 6), oval(g, hat, 0, -203, 15, 11)
  g.restore()
}
/** The desk of the man it went to see, at the far end of the Site. */
const office = (s: Shot, there: boolean, up: number) => {
  const { g, w, h } = s
  room(s, 0.74, '#3f5f6e', '#365260', '#2b2433')
  glow(g, w * 0.36, h * 0.5, w * 0.5, [255, 214, 140], 0.42)
  g.fillStyle = '#24404d'
  g.fillRect(w * 0.7, h * 0.16, w * 0.2, h * 0.58)
  g.fillStyle = '#4b6f80'
  g.fillRect(w * 0.715, h * 0.19, w * 0.17, h * 0.55)
  if (there) it(s, w * 0.52, h * 0.95, h * 0.0044, BOO, 1.4)
  who(s, w * 0.49, h * 1.02, h * 0.0041, false, up)
  poly(g, '#8a412d', [w * 0.14, h * 0.76, w * 0.88, h * 0.76, w * 0.95, h, w * 0.07, h])
  poly(g, '#a7553a', [w * 0.14, h * 0.76, w * 0.88, h * 0.76, w * 0.89, h * 0.8, w * 0.13, h * 0.8])
  poly(g, '#fff9ea', [w * 0.42, h * 0.83, w * 0.57, h * 0.83, w * 0.59, h * 0.95, w * 0.4, h * 0.95])
  g.fillStyle = '#fff1de'
  g.fillRect(w * 0.235, h * 0.48, w * 0.008, h * 0.32)
  poly(g, '#ffcf6b', [w * 0.2, h * 0.38, w * 0.28, h * 0.38, w * 0.305, h * 0.5, w * 0.175, h * 0.5])
}

export const reel650: Reel = {
  id: '650',
  cls: 'Euclid',
  route: '#/scp/650',
  ink: '#a3253f',
  say: [
    [TX('While you look at it, it looks at the sky.', 'Enquanto você olha, ela olha para o céu.')],
    [TX('A black statue with no face and no hands.', 'Uma estátua preta, sem rosto e sem mãos.'), TX('It moves only when nobody is looking.', 'Só se mexe quando ninguém está olhando.')],
    [TX('They tried looking away for longer, and for less.', 'Tentaram desviar o olho por mais tempo e por menos tempo.'), TX('It could have attacked. It only made them jump.', 'Ela podia ter atacado. Só deu susto.')],
    [TX('One day it crossed the whole Site.', 'Um dia ela atravessou o Sítio inteiro.'), TX('The doctor was in his office, with his back to it.', 'O doutor estava no escritório, de costas para ela.')],
  ],
  ask: TX('It is in the cloakroom. Which one?', 'Ela está entre os cabides. Qual é?'),
  way: 'find',
  spot: [0.635, 0.5],
  draw(s) {
    const { g, w, h, b, k, p } = s
    if (b === 0) {
      room(s)
      glow(g, w * 0.78, h * 0.3, w * 0.4, [255, 240, 196], 0.6)
      oval(g, '#f1b04e', w * 0.5, h * 0.86, w * 0.27, h * 0.08)
      oval(g, '#ffd37a', w * 0.5, h * 0.86, w * 0.24, h * 0.066)
      it(s, w * 0.5, h * 0.87, h * mix(0.0034, 0.0037, k), SKY)
    } else if (b === 2) {
      // the same trial three times. Each cut happens behind the back of somebody
      const n = Math.min(2, Math.floor(k * 3))
      const q = k * 3 - n
      room(s)
      glow(g, w * 0.2, h * 0.3, w * 0.4, [255, 240, 196], 0.5)
      const there = q > 0.52
      if (!there) it(s, w * 0.74, h * 0.84, h * 0.0031, SKY)
      else it(s, w * 0.41, h * 0.88, h * 0.0036, BOO, 1.4)
      who(s, w * 0.36, h * 0.93, h * 0.0034, q < 0.28, n === 2 ? 0 : ease((q - 0.78) * 6) * (1 - n * 0.6))
      // a card on the floor of the picture says how long
      g.fillStyle = '#fff7e6'
      g.fillRect(w * 0.05, h * 0.1, w * 0.2, h * 0.13)
      g.fillStyle = '#2c1524'
      g.font = `800 ${Math.round(h * 0.085)}px 'Sofia Sans', sans-serif`
      g.textAlign = 'center'
      g.fillText(['1 s', '10 s', '60 s'][n], w * 0.15, h * 0.195)
    } else if (b === 3) {
      if (k < 0.34) {
        // where it should be: the rug, and nobody on it
        room(s)
        oval(g, '#f1b04e', w * 0.5, h * 0.86, w * 0.27, h * 0.08)
        oval(g, '#ffd37a', w * 0.5, h * 0.86, w * 0.24, h * 0.066)
      } else office(s, k > 0.5, ease((k - 0.8) * 7))
    } else {
      room(s, 0.8, '#e0a77f', '#c98a63', '#5a2c3c')
      glow(g, w * 0.5, h * 0.04, w * 0.6, [255, 240, 196], 0.55)
      const y = h * 0.9
      const z = h * 0.0034
      coat(s, w * 0.1, y, z, '#23506b', '#1a2c3a')
      coat(s, w * 0.28, y, z, '#a3253f', null)
      coat(s, w * 0.455, y, z, '#1f7a6c', '#143f38')
      coat(s, w * 0.83, y, z, '#e8743f', null)
      // it is the only one with legs. Found, it stays exactly as it is: somebody is looking
      it(s, w * 0.635, y, z, { ...STAND, al: [-152, -170], ar: [152, 170], ll: [-5, -2], lr: [5, 2] })
      {
        const u = z
        const x = w * 0.635
        const c = span(p, 0.15, 0.95)
        g.globalAlpha = 1 - c
        poly(g, '#7a5a9a', [x - 9 * u, y - 140 * u, x + 9 * u, y - 140 * u, x + 24 * u, y - 122 * u, x + 29 * u, y - 44 * u, x - 29 * u, y - 44 * u, x - 24 * u, y - 122 * u])
        oval(g, '#3f2c55', x, y - 178 * u, 27 * u, 6 * u)
        oval(g, '#3f2c55', x, y - 186 * u, 15 * u, 11 * u)
        g.globalAlpha = 1
      }
    }
  },
  hit: (b) => {
    if (b === 2) for (let i = 0; i < 3; i++) note({ f: 392 + i * 90, type: 'triangle', dur: 0.14, vol: 0.026, at: 0.6 + i * 1.6, attack: 0.02 })
    if (b === 3) note({ f: 330, to: 294, type: 'triangle', dur: 0.4, vol: 0.026, at: 1.6, attack: 0.05 })
  },
  work: (p) => {
    if (Math.random() < 0.05) note({ f: 392 + p * 260, type: 'triangle', dur: 0.08, vol: 0.016, attack: 0.02 })
  },
}
