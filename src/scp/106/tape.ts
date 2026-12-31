// The tape of SCP-106: a stain that comes from inside the wall, and the light that sends it back.
import { hush, note } from '../../audio/sound'
import { cell, dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const WALL = [150, 146, 132]
/** Black, wet, with a ring of rust. It grows out of its middle and it drips. `up`: on a ceiling, so nothing runs. */
const stain = (s: Shot, x: number, y: number, r: number, k: number, up = false) => {
  if (k <= 0) return
  const { g } = s
  const blob = (c: string, m: number, n: number) => {
    g.fillStyle = c
    g.beginPath()
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2
      const q = r * k * m * (0.8 + 0.14 * Math.sin(a * 3 + n) + 0.09 * Math.sin(a * 7 + n * 2) + 0.05 * Math.sin(a * 13 + n))
      g.lineTo(x + Math.cos(a) * q * (up ? 1.5 : 1), y + Math.sin(a) * q * (up ? 0.5 : 1.2))
    }
    g.fill()
  }
  blob('rgb(112 64 34 / 0.35)', 1.3, 1)
  blob('rgb(70 40 24 / 0.6)', 1.13, 2)
  blob('#0c0a09', 0.94, 3)
  if (!up)
    for (let i = 0; i < 9; i++) {
      const dx = (rnd(i + 3) - 0.5) * 1.3 * r * k
      const l = r * k * (0.7 + rnd(i + 12) * 1.1)
      g.fillStyle = '#0c0a09'
      g.beginPath()
      g.roundRect(x + dx - r * 0.02, y, r * (0.03 + rnd(i) * 0.05), l, r * 0.04)
      g.fill()
      oval(g, '#0c0a09', x + dx + r * 0.012, y + l, r * 0.05, r * 0.07)
    }
  for (let i = 0; i < 7; i++) {
    // cracks
    const a = rnd(i + 40) * 6.28
    g.strokeStyle = 'rgb(20 16 13 / 0.7)'
    g.lineWidth = r * 0.018
    g.beginPath()
    for (let j = 0; j < 6; j++) g.lineTo(x + Math.cos(a + (rnd(i * 7 + j) - 0.5) * 0.4) * r * k * (0.8 + j * 0.13) * (up ? 1.4 : 1), y + Math.sin(a + (rnd(i * 7 + j) - 0.5) * 0.4) * r * k * (0.8 + j * 0.13) * (up ? 0.55 : 1.1))
    g.stroke()
  }
}
/** A very old man, down to the waist; below that he is still inside. `k`: how far out he is. */
const old = (s: Shot, x: number, y: number, u: number, k: number, flip = 1) => {
  const { g } = s
  g.save()
  g.globalAlpha = Math.min(1, k * 1.6)
  g.translate(x, y)
  g.scale(u * mix(0.82, 1, k), u * mix(0.82, 1, k) * flip)
  const q = g.createLinearGradient(0, -0.6, 0, 0.5)
  q.addColorStop(0, '#3a3329')
  q.addColorStop(0.5, '#1d1914')
  q.addColorStop(1, 'rgb(12 10 9 / 0)')
  g.fillStyle = g.strokeStyle = q
  g.lineCap = g.lineJoin = 'round'
  // narrow, stooped shoulders and a thin neck
  g.beginPath()
  g.moveTo(-0.07, -0.66)
  g.bezierCurveTo(-0.08, -0.5, -0.24, -0.5, -0.3, -0.38)
  g.bezierCurveTo(-0.32, -0.2, -0.2, 0.1, -0.21, 0.5)
  g.lineTo(0.21, 0.5)
  g.bezierCurveTo(0.2, 0.1, 0.32, -0.2, 0.3, -0.38)
  g.bezierCurveTo(0.24, -0.5, 0.08, -0.5, 0.07, -0.66)
  g.fill()
  g.lineWidth = 0.09
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 0.27, -0.36)
    g.quadraticCurveTo(d * 0.39, -0.08, d * 0.31, 0.24)
    g.stroke()
  }
  g.strokeStyle = 'rgb(96 84 66 / 0.35)'
  g.lineWidth = 0.013
  for (let i = 0; i < 5; i++) {
    g.beginPath()
    g.moveTo(-0.17 + i * 0.012, -0.32 + i * 0.075)
    g.quadraticCurveTo(0, -0.38 + i * 0.075, 0.17 - i * 0.012, -0.32 + i * 0.075)
    g.stroke()
  }
  // the head: bald, long, more skull than face
  const f = g.createLinearGradient(-0.13, -0.95, 0.13, -0.55)
  f.addColorStop(0, '#6d6350')
  f.addColorStop(1, '#2a251e')
  g.fillStyle = f
  g.beginPath()
  g.moveTo(-0.14, -0.84)
  g.bezierCurveTo(-0.15, -1.03, 0.15, -1.03, 0.14, -0.84)
  g.bezierCurveTo(0.14, -0.74, 0.1, -0.7, 0.085, -0.6)
  g.bezierCurveTo(0.06, -0.55, -0.06, -0.55, -0.085, -0.6)
  g.bezierCurveTo(-0.1, -0.7, -0.14, -0.74, -0.14, -0.84)
  g.fill()
  for (const d of [-1, 1]) {
    oval(g, '#0e0b09', d * 0.06, -0.81, 0.042, 0.034, d * 0.25)
    oval(g, 'rgb(200 192 170 / 0.8)', d * 0.056, -0.806, 0.006)
    poly(g, 'rgb(14 11 9 / 0.5)', [d * 0.115, -0.74, d * 0.05, -0.7, d * 0.08, -0.61])
  }
  poly(g, 'rgb(14 11 9 / 0.7)', [-0.016, -0.735, 0, -0.775, 0.016, -0.735])
  g.strokeStyle = 'rgb(14 11 9 / 0.85)'
  g.lineWidth = 0.013
  g.beginPath()
  g.moveTo(-0.05, -0.636)
  g.quadraticCurveTo(0, -0.662, 0.052, -0.632)
  g.stroke()
  g.lineWidth = 0.007
  g.beginPath()
  g.moveTo(-0.07, -0.89)
  g.quadraticCurveTo(0, -0.905, 0.07, -0.888)
  g.moveTo(-0.06, -0.92)
  g.quadraticCurveTo(0, -0.935, 0.055, -0.918)
  g.stroke()
  g.restore()
}
const hand = (g: G, x: number, y: number, u: number, k: number, down: boolean) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u * (down ? 1 : -1))
  g.strokeStyle = '#2c2620'
  g.lineCap = 'round'
  g.lineWidth = 0.15
  g.beginPath()
  g.moveTo(0, -0.1)
  g.lineTo(0, 0.55 * k)
  g.stroke()
  g.lineWidth = 0.05
  for (const [a, l] of [[-0.5, 0.3], [-0.2, 0.42], [0.05, 0.45], [0.3, 0.4], [0.85, 0.27]]) {
    g.beginPath()
    g.moveTo(Math.sin(a) * 0.06, 0.55 * k)
    g.quadraticCurveTo(Math.sin(a) * l, (0.55 + l * 0.55) * k, Math.sin(a) * l * 0.8, (0.55 + l) * k)
    g.stroke()
  }
  g.restore()
}
const wall = (s: Shot) => {
  const { g, w, h } = s
  fill(s, rgb(WALL, 0.72))
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgb(${i % 2 ? '255 250 230' : '30 26 20'} / 0.035)`
    g.fillRect(rnd(i) * w, rnd(i + 9) * h, w * (0.05 + rnd(i + 4) * 0.2), h * (0.02 + rnd(i + 6) * 0.1))
  }
  g.fillStyle = rgb(WALL, 0.4)
  g.fillRect(0, h * 0.86, w, h * 0.14)
  g.fillStyle = rgb(WALL, 0.52)
  g.fillRect(0, h * 0.83, w, h * 0.034)
}
/** Where he comes out in the last picture: the ceiling, a little to the right. */
const SPOT: [number, number] = [0.63, 0.15]

export const tape: Reel = {
  id: '106',
  cls: 'Keter',
  route: '/scp/106',
  ink: '#4a3a2c',
  say: [
    [TX('This stain was not on the wall yesterday.', 'Ontem esta mancha não estava na parede.'), TX('It is coming from inside.', 'Ela vem de dentro.')],
    [TX('An old man, rotting, who walks through walls.', 'Um velho apodrecido que atravessa paredes.'), TX('What he touches rusts, rots and cracks.', 'O que ele toca enferruja, apodrece e racha.')],
    [TX('He goes in through a wall...', 'Ele entra por uma parede...'), TX('...and comes out of the ceiling.', '...e sai pelo teto.')],
    [TX('He can stand still for three months.', 'Ele consegue ficar três meses sem se mexer.'), TX('When he seems calm, get ready.', 'Quando ele parecer calmo, se prepare.')],
  ],
  ask: TX('Point the light at where he is coming out', 'Aponte a luz para onde ele está saindo'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      wall(s)
      stain(s, w * 0.5, h * 0.36, h * 0.24, mix(0.12, 1, ease(k)))
      return dark(s, w * 0.5, h * 0.4, w * 0.62, 0.9)
    }
    if (b === 2) {
      cell(s, WALL, 0.85)
      // in through the back wall, out above
      const a = span(k, 0.04, 0.4)
      stain(s, w * 0.44, h * 0.42, h * 0.13, span(k, 0, 0.2))
      if (a < 1) old(s, w * 0.44, h * 0.5, h * 0.32 * (1 - a * 0.12), 1 - a)
      const c = span(k, 0.52, 0.8)
      stain(s, w * 0.56, h * 0.075, h * 0.16, c, true)
      if (k > 0.66) old(s, w * 0.56, h * 0.1, h * 0.32, span(k, 0.66, 1), -1)
      return dark(s, w * 0.5, h * 0.32, w * 0.6, 0.88)
    }
    if (b === 3) {
      // the same picture, week after week; only the light goes, and then he is nearer
      const n = Math.min(4, Math.floor(k * 5))
      const u = [0.2, 0.2, 0.2, 0.2, 0.27][n] // three months alike, then nearer
      cell(s, WALL, 0.72 - n * 0.08)
      stain(s, w * 0.5, h * 0.36, h * 0.17, 1)
      old(s, w * 0.5, h * (n === 4 ? 0.52 : 0.46), h * u * 1.7, 1)
      g.fillStyle = '#e6dfca'
      g.font = `700 ${h * 0.036}px 'Courier Prime', monospace`
      g.textAlign = 'left'
      g.fillText((s.L === 'en' ? 'DAY ' : 'DIA ') + [1, 24, 51, 88, 90][n], w * 0.2, h * 0.11)
      return dark(s, w * 0.5, h * 0.36, w * 0.62, 0.82)
    }
    const [x, y] = [w * SPOT[0], h * SPOT[1]]
    const out = 1 - ease(s.p)
    cell(s, WALL, 1)
    const breath = s.calm ? 0.5 : 0.5 + 0.5 * Math.sin(s.s * 0.8)
    stain(s, x, y - h * 0.06, h * 0.17, 0.85 + breath * 0.12, true)
    hand(g, x - h * 0.05, y - h * 0.03, h * 0.17, out, true)
    hand(g, x + h * 0.07, y - h * 0.04, h * 0.15, out * 0.85, true)
    // black drops on the floor below, for whoever looks down first
    for (let i = 0; i < 5; i++) oval(g, '#0c0a09', x + (rnd(i) - 0.5) * h * 0.12, h * (0.72 + rnd(i + 8) * 0.05), h * (0.008 + rnd(i + 3) * 0.012), h * 0.006)
    const f = s.calm ? 0.6 : (s.s * 0.5) % 1
    oval(g, '#0c0a09', x, mix(y + h * 0.05, h * 0.74, f * f), h * 0.007, h * 0.013)
    const q = ease(s.p * 2)
    const [lx, ly] = [mix(s.hx, SPOT[0], q) * w, mix(s.hy, SPOT[1], q) * h]
    dark(s, lx, ly, h * mix(0.42, 0.62, s.p), 0.965)
    glow(g, lx, ly, h * 0.3, [255, 244, 214], 0.12 + 0.4 * s.p)
  },
  hit: (b) => {
    if (b === 1) return
    note({ f: 44, to: 36, dur: 3, vol: 0.18, attack: 0.5 })
    hush({ f: 240, to: 120, q: 1.4, dur: 2.2, vol: 0.14, attack: 0.6 })
    ;[0.9, 1.9, 3.3].forEach((at) => note({ f: 620, to: 340, dur: 0.09, vol: 0.04, at }))
  },
  work: (p) => hush({ f: 700 - p * 400, q: 2.2, dur: 0.22, vol: 0.13 }),
}
