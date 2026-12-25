// The tape of SCP-143: the camera on the valley. The grove in flower, the fall, the wind of the day after with nobody in
// the picture, and then one petal, close. Your part is to turn it until it is so thin that it is not there, and to see
// what that does to a blade of grass.
import { hush, note } from '../../audio/sound'
import { fleck, glass, rnd as r } from '../pages/scp143-art'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

/** A cherry tree as this camera sees it: a grey fork under a few round masses. */
const tree = (s: Shot, x: number, y: number, k: number, lean: number, full: number, seed: number) => {
  const { g } = s
  g.save()
  g.transform(1, 0, lean, 1, x, y)
  g.scale(k, k)
  g.lineCap = 'round'
  for (const [c, w, d] of [['#6e6a7c', 9, 0], ['#aaa7b4', 4, 1.5]] as const) {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.moveTo(d, 0); g.lineTo(d, -44); g.moveTo(d, -36); g.quadraticCurveTo(-14, -58, -44, -72); g.moveTo(d, -42); g.quadraticCurveTo(14, -62, 46, -74); g.moveTo(d, -44); g.lineTo(4 + d, -88)
    g.stroke()
  }
  for (const [c, dx, dy, q] of [['#c98ba1', 0, 7, 1], ['#e9adbe', 0, 0, 0.92], ['#fbdfe2', 5, -8, 0.6]] as const) for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.28
    const e = rnd(i + seed * 17)
    oval(g, c, dx + Math.cos(a) * 46 * (0.35 + e * 0.65), dy - 92 + Math.sin(a) * 22 * (0.4 + e * 0.6), (13 + e * 9) * q * mix(0.55, 1, full))
  }
  g.restore()
}
const valley = (s: Shot, wind: number, full: number, ground: number, dusk = 0) => {
  const { g, w, h, t, calm } = s
  const q = g.createLinearGradient(0, 0, 0, h * 0.5)
  q.addColorStop(0, dusk ? '#8d9fb8' : '#a5cbcd')
  q.addColorStop(1, dusk ? '#e9c9c4' : '#f8e8da')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  poly(g, '#8fb5b3', [0, h * 0.4, w * 0.2, h * 0.31, w * 0.42, h * 0.38, w * 0.66, h * 0.29, w, h * 0.37, w, h * 0.6, 0, h * 0.6])
  poly(g, '#7d9f78', [0, h * 0.47, w, h * 0.47, w, h, 0, h])
  poly(g, '#668a68', [0, h * 0.72, w, h * 0.66, w, h, 0, h])
  for (let i = 0; i < 170 * ground; i++) {
    const z = rnd(i * 3)
    oval(g, i % 3 ? '#fbdfe2' : '#e5a2b6', rnd(i * 7) * w, h * mix(0.5, 0.98, z * z), mix(2, 9, z) * (h / 460), mix(1, 3.4, z) * (h / 460))
  }
  for (const [n, y, k, many] of [[0, 0.51, 0.62, 9], [1, 0.6, 1.02, 6], [2, 0.76, 1.8, 4]] as const) for (let i = 0; i < many; i++) {
    const x = (i + 0.5 + (rnd(i + n * 9) - 0.5) * 0.4) / many
    if (n > 0 && Math.abs(x - 0.5) < 0.1 * n) continue
    tree(s, x * w, y * h, (k * h) / 460, wind * (0.24 + (calm ? 0 : Math.sin(t * 3.4 + i + n) * 0.06)), full, i + n * 10)
  }
}
const storm = (s: Shot, n: number, v: number) => {
  const { g, w, h, t, calm } = s
  for (let i = 0; i < n; i++) {
    const z = r(i * 3)
    const x = calm ? r(i * 5) : 1.1 - ((r(i * 5) + t * v * mix(0.12, 0.5, z)) % 1.2)
    fleck(g, x * w, h * mix(0.2, 0.9, r(i * 9)) + (calm ? 0 : Math.sin(t * 2 + i) * h * 0.04), h * mix(0.014, 0.05, z), i + (calm ? 0 : t), calm ? 0.7 : Math.cos(t * 2.6 + i), 0.95)
  }
}

export const reel143: Reel = {
  id: '143',
  cls: 'Euclid',
  route: '#/scp/143',
  ink: '#c65f82',
  say: [
    [TX('The loveliest view the Foundation has.', 'A vista mais bonita que a Fundação tem.'), TX('Nobody is allowed to walk in it today.', 'Hoje é proibido passear nela.')],
    [TX('Three hundred cherry trees, grown from saplings that came from Nara in 1905.', 'Trezentas cerejeiras, crescidas de mudas que vieram de Nara em 1905.'), TX('The petals are smooth as glass.', 'As pétalas são lisas como vidro.')],
    [TX('They fall twice a year.', 'Elas caem duas vezes por ano.'), TX('The day after, people go in to collect them.', 'No dia seguinte, entra gente para recolher.')],
    [TX('One of those days, the wind came back.', 'Num desses dias, o vento voltou.'), TX('Three people were in the grove. It blew until night.', 'Três pessoas estavam no bosque. Ventou até a noite.')],
  ],
  ask: TX('Turn the petal until you see its edge', 'Gire a pétala até ver o fio dela'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) valley(s, 0, 1, 0.1)
    else if (b === 1) {
      // held up to the light
      fill(s, '#cfe0dc')
      glow(g, w * 0.6, h * 0.36, h * 0.8, [255, 246, 226], 0.95)
      g.save()
      g.translate(w * 0.5, h * 0.42)
      g.rotate(-0.42 + (calm ? 0 : Math.sin(t * 0.9) * 0.05))
      g.scale(1, calm ? 1 : 0.9 + Math.sin(t * 0.7) * 0.1)
      glass(g, h * 0.56, h * 0.47, { a: 1.05 })
      g.restore()
    } else if (b === 2) {
      // the fall: straight down, all at once, and then the ground is pink
      valley(s, 0.05, mix(1, 0.8, k), mix(0.1, 1, ease(k * 1.2)))
      const n = Math.round(90 * Math.sin(Math.min(1, k * 1.15) * Math.PI))
      for (let i = 0; i < n; i++) { const z = r(i * 3), q = calm ? r(i * 9) : (r(i * 9) + t * mix(0.08, 0.2, z)) % 1; fleck(g, r(i * 5) * w, h * mix(0.24, 0.96, q), h * mix(0.014, 0.045, z), i + q * 4, calm ? 0.8 : Math.cos(t * 2 + i), 0.95) }
    } else if (b === 3) {
      const v = span(k, 0.08, 0.3)
      valley(s, v, 0.75, 1 - v * 0.4, 1)
      if (v > 0.02) storm(s, Math.round(80 * v), 1)
      // three baskets, and nobody beside them
      for (let i = 0; i < 3; i++) {
        const x = w * (0.4 + i * 0.1), y = h * (0.82 + (i % 2) * 0.05), z = h * 0.03
        oval(g, 'rgb(43 32 54 / 0.3)', x, y + z * 0.9, z * 1.5, z * 0.4)
        poly(g, '#a9794f', [x - z * 1.2, y - z * 0.5, x + z * 1.2, y - z * 0.5, x + z * 0.9, y + z, x - z * 0.9, y + z])
        oval(g, '#c9996b', x, y - z * 0.5, z * 1.2, z * 0.4)
        oval(g, '#f4c3cf', x, y - z * 0.5, z * 0.95, z * 0.27)
      }
    } else if (b === 4) {
      fill(s, '#26364a')
      glow(g, w * 0.62, h * 0.3, h * 0.9, [190, 214, 222], 0.55)
      const face = Math.cos(ease(p) * Math.PI * 0.5)
      const cx = w * 0.46, cy = h * 0.5
      // a blade of grass leans over it, and once the edge is there it is in two
      const cut = span(p, 0.9, 1)
      g.lineCap = 'butt'
      g.strokeStyle = '#8fb978'
      g.lineWidth = h * 0.016
      g.beginPath(); g.moveTo(w * 0.56, h * 1.02); g.lineTo(w * 0.56, cy + h * 0.004); g.stroke()
      g.save()
      g.translate(w * 0.56 + cut * h * 0.12, cy + cut * cut * h * 0.3)
      g.rotate(cut * 0.9)
      g.beginPath(); g.moveTo(0, -h * 0.004); g.quadraticCurveTo(0, -h * 0.2, h * 0.07, -h * 0.32); g.stroke()
      g.restore()
      g.save()
      g.translate(cx, cy)
      if (face > 0.035) { g.scale(1, face); g.rotate((1 - p) * -0.5); glass(g, h * 0.62, h * 0.52, { a: 1.1 }) }
      else { g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1.4, h * 0.004); g.beginPath(); g.moveTo(-h * 0.31, 0); g.lineTo(h * 0.31, 0); g.stroke() }
      g.restore()
      if (p > 0.9) glow(g, cx + h * 0.31, cy, h * 0.12, [255, 255, 255], 0.5 * cut)
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.4)
  },
  hit: (b) => {
    const glassy = (n: number, gap: number, v: number, from = 0) => { for (let i = 0; i < n; i++) { const f = 1500 + rnd(i * 7 + b) * 2300; note({ f, dur: 0.7, vol: v, at: from + i * gap * (0.6 + rnd(i) * 0.8), pan: rnd(i * 3) * 1.6 - 0.8, attack: 0.003 }) } }
    if (b === 0) glassy(3, 0.8, 0.02, 0.5)
    if (b === 2) glassy(16, 0.2, 0.022, 0.2)
    if (b === 3) hush({ f: 300, to: 720, q: 0.5, dur: 4, vol: 0.16, attack: 1.4 }), glassy(30, 0.12, 0.035, 0.9)
    if (b === 4) note({ f: 1760, dur: 1.6, vol: 0.03, attack: 0.01 })
  },
  work: (p) => {
    if (Math.random() < 0.12) note({ f: 1300 + p * 2200, dur: 0.4, vol: 0.02, attack: 0.004 })
    if (p >= 0.97 && Math.random() < 0.2) hush({ f: 5200, to: 2600, q: 3, dur: 0.07, vol: 0.1 })
  },
}
