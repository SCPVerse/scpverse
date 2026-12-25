// The tape of SCP-038: an apple held to the bark, the ingot that came out cut, and what a tree does with a hand.
// Your part is to hold a hand against the trunk. It is wearing a glove, and the tree copies what it is given.
import { hush, note } from '../../audio/sound'
import { apple, glove, seeded, type Kind, draw as thing } from '../pages/scp038-art'
import { dark, ease, fill, glow, mix, oval, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
/** The trunk so near that it is a wall of plates. `x` is where its edge stands. */
const bark = (s: Shot, x: number, l = 1) => {
  const { g, w, h } = s
  const rnd = seeded(238)
  const c = (a: number[]) => `rgb(${a.map((v) => Math.round(v * l)).join(' ')})`
  g.save()
  g.beginPath()
  g.moveTo(-10, -10)
  for (let i = 0; i <= 60; i++) g.lineTo(x + (Math.sin(i * 0.34) + Math.sin(i * 0.81) * 0.5) * w * 0.009, (h * i) / 60)
  g.lineTo(-10, h + 10)
  g.closePath()
  g.fillStyle = c([111, 68, 55])
  g.fill()
  g.clip()
  for (let i = 0; i < 90; i++) {
    const px = rnd() * x
    const py = rnd() * h * 1.1 - h * 0.1
    const q = h * (0.1 + rnd() * 0.2)
    g.strokeStyle = c(rnd() < 0.6 ? [62, 32, 27] : [150, 98, 76])
    g.lineWidth = h * (0.008 + rnd() * 0.01)
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(px, py)
    g.quadraticCurveTo(px + h * 0.02, py + q / 2, px - h * 0.006, py + q)
    g.stroke()
  }
  const e = g.createLinearGradient(x - w * 0.16, 0, x, 0)
  e.addColorStop(0, 'rgb(40 14 20 / 0)')
  e.addColorStop(1, 'rgb(40 14 20 / 0.55)')
  g.fillStyle = e
  g.fillRect(0, 0, x + 20, h)
  g.restore()
}
const room = (s: Shot, l = 1) => {
  fill(s, `rgb(${Math.round(243 * l)} ${Math.round(185 * l)} ${Math.round(170 * l)})`)
  glow(s.g, s.w * 0.66, 0, s.w * 0.6, [255, 244, 236], 0.6 * l)
}
/** Something growing from a twig: green first, then itself from the twig down. */
const bud = (s: Shot, x: number, y: number, z: number, k: number, hang: number, what: (g: G) => void, x0: number) => {
  const { g } = s
  const q = ease(Math.min(1, k * 1.6))
  g.strokeStyle = '#54302a'
  g.lineWidth = z * 5
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(x0, y + z * 6)
  g.quadraticCurveTo(mix(x0, mix(x0, x, q), 0.62), y - z * 26 * q, mix(x0, x, q), y)
  g.stroke()
  if (k <= 0) return
  const m = 0.08 + 0.92 * ease(k)
  g.save()
  g.translate(mix(x0, x, q), y)
  g.scale(z * m, z * m)
  g.translate(0, hang)
  what(g)
  g.restore()
}
const at = (g: G, x: number, y: number, z: number, f: (g: G) => void, r = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(z, z)
  f(g)
  g.restore()
}
/** An ingot of steel. `to`: how much of it came. */
const ingot = (g: G, to = 1) => {
  g.save()
  g.beginPath()
  if (to < 1) {
    g.moveTo(-90, -40)
    const rnd = seeded(9)
    for (let i = 0; i <= 8; i++) g.lineTo(-80 + 160 * to + rnd() * 8, -40 + i * 10)
    g.lineTo(-90, 40)
  } else g.rect(-90, -40, 180, 80)
  g.clip()
  g.fillStyle = '#7f8c92'
  g.beginPath()
  g.moveTo(-80, 26)
  g.lineTo(-68, -24)
  g.lineTo(68, -24)
  g.lineTo(80, 26)
  g.fill()
  g.fillStyle = '#c3ced2'
  g.fillRect(-68, -24, 136, 10)
  g.fillStyle = '#a3b0b5'
  g.fillRect(-58, -6, 116, 20)
  if (to < 1) for (let i = 0; i < 9; i++) (g.fillStyle = ['#6d4335', '#4f2e26', '#8a5b46'][i % 3]), g.fillRect(-80 + 160 * to - 12 - (i % 3) * 4, -26 + i * 6, 26, 5)
  g.restore()
}

export const reel038: Reel = {
  id: '038',
  cls: 'Safe',
  route: '#/scp/038',
  ink: '#e0526b',
  say: [
    [TX('An apple tree, on an abandoned farm.', 'Uma macieira, numa fazenda abandonada.'), TX('Somebody left an apple against the trunk.', 'Uma pessoa deixou uma maçã encostada no tronco.')],
    [TX('Whatever touches the bark grows again.', 'O que encosta na casca nasce de novo.'), TX('It takes a few minutes.', 'Leva alguns minutos.')],
    [TX('They tried a steel ingot, too heavy for it.', 'Tentaram com um lingote de aço, pesado demais para ela.'), TX('The copy stopped at 90.9 kg. The end of it was bark.', 'A cópia parou em 90,9 kg. A ponta era casca.')],
    [TX('Two daisies. One of them is a copy.', 'Duas margaridas. Uma delas é cópia.'), TX('Copied animals and people last about as long.', 'Bicho e gente copiados duram mais ou menos isso.')],
  ],
  ask: TX('Hold your hand against the bark', 'Encoste a mão na casca'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const sway = calm ? 0 : Math.sin(t * 1.4) * 0.03
    const z = h / 260
    if (b === 0) {
      room(s)
      const x = w * 0.42
      const come = ease(k * 3)
      // the first apple leans there, the second one comes
      at(g, mix(w * 0.8, x + 26 * z * 1.5, come), h * 0.72, z * 1.7, (q) => apple(q))
      bark(s, x)
      if (k > 0.36) bud(s, x + w * 0.2, h * 0.3, z * 1.7, span(k, 0.36, 0.86), 19, (q) => apple(q, k < 0.72 ? '#7aa64a' : '#c9302c'), x - 6)
    } else if (b === 2) {
      room(s, 0.86)
      const x = w * 0.3
      bark(s, x, 0.9)
      const m = ease(k * 1.7)
      g.save()
      g.beginPath()
      g.rect(x - 10, 0, w * 0.7 * Math.min(1, m), h)
      g.clip()
      at(g, x + 80 * z * 1.05 - 6, h * 0.24, z * 1.05, (q) => ingot(q, 0.5))
      g.restore()
      if (k > 0.5) {
        // beside the whole one, on the floor
        g.globalAlpha = span(k, 0.5, 0.62)
        oval(g, 'rgb(60 18 34 / 0.35)', w * 0.64, h * 0.685, 96 * z, 7 * z)
        at(g, w * 0.64, h * 0.57, z * 1.05, (q) => ingot(q))
        g.globalAlpha = 1
      }
    } else if (b === 3) {
      room(s, mix(1, 0.8, k))
      g.fillStyle = '#6a2f42'
      g.fillRect(0, h * 0.82, w, h)
      const age = calm ? (k > 0.5 ? 1 : 0) : ease((k - 0.12) * 1.25)
      for (const [i, a] of [[0, age * 0.1], [1, age]]) {
        oval(g, 'rgb(40 12 24 / 0.4)', w * (0.36 + i * 0.28), h * 0.835, 46 * z, 6 * z)
        at(g, w * (0.36 + i * 0.28), h * 0.83 - 52 * z * 1.35, z * 1.35, (q) => thing(q, 'daisy' as Kind, a), 0)
      }
      g.fillStyle = '#33141f'
      g.font = `800 ${Math.round(h * 0.075)}px 'Sofia Sans', sans-serif`
      g.textAlign = 'center'
      g.fillText(`${s.L === 'en' ? 'day' : 'dia'} ${1 + Math.round(age * 13)}`, w * 0.5, h * 0.2)
    } else {
      room(s)
      const x = w * 0.36
      const near = ease(Math.min(1, p * 5 + (s.hold ? 0.4 : 0)))
      bark(s, x)
      const hx = mix(w * 0.62, x + 6 * z, near)
      at(g, hx, h * 0.62, z * 1.5, (q) => glove(q, { sleeve: true }), -0.5 + sway * (1 - near))
      if (p > 0.12) bud(s, x + w * 0.4, h * 0.14, z * 1.25, (p - 0.12) / 0.88, 56, (q) => thing(q, 'glove'), x - 4)
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.42)
  },
  hit: (b) => {
    const wood = (from: number, n = 8) => { for (let i = 0; i < n; i++) hush({ f: 240 + i * 44, to: 300 + i * 60, q: 9, dur: 0.16, vol: 0.04, at: from + i * 0.21 }) }
    if (b === 0) note({ f: 150, to: 90, dur: 0.12, vol: 0.05, at: 1.1 }), wood(1.6)
    if (b === 2) wood(0.1), hush({ f: 1900, to: 300, q: 0.8, dur: 0.14, vol: 0.09, at: 2.1 })
    if (b === 3) for (let i = 0; i < 6; i++) note({ f: 700 + i * 60, to: 1000, dur: 0.05, vol: 0.012, at: 3 + i * 0.22 })
    if (b === 4) hush({ f: 520, to: 260, q: 1.2, dur: 0.12, vol: 0.04 })
  },
  work: (p) => {
    if (Math.random() < 0.08) hush({ f: 240 + p * 500, to: 320 + p * 600, q: 9, dur: 0.16, vol: 0.035 })
  },
}
