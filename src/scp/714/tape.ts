// The tape of SCP-714: a red ball thrown as gently as a ball can be thrown, a hand that sees it and arrives after it, and the
// ring in four pieces. Your part is to hold them near each other. They do the rest.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const JADE = '#2f9e6e'
/** A stretch of the ring, from one angle to another, with its ends flat where it broke. */
const arc = (g: G, r: number, a: number, b: number, fat = 1) => {
  const line = (c: string, w: number, q = r, x = a, y = b) => {
    g.strokeStyle = c
    g.lineWidth = w * fat
    g.beginPath()
    g.arc(0, 0, q, x, y)
    g.stroke()
  }
  // the ends are where it broke, flat and pale
  g.lineCap = 'butt'
  line('#0f5138', r * 0.62)
  if (b - a < 6) line('#a9e6c6', r * 0.52)
  const cut = b - a < 6 ? 0.045 : 0
  line(JADE, r * 0.52, r, a + cut, b - cut)
  line('#56c08d', r * 0.16, r * 1.08, a + cut, b - cut)
  g.lineCap = 'round'
  const m = mix(a, b, 0.5)
  line('#e2ffee', r * 0.07, r * 1.13, m - (b - a) * 0.22, m + (b - a) * 0.1)
}
const cloth = (s: Shot, c = '#85365a', l = '#9b4470') => {
  const { g, w, h } = s
  fill(s, c)
  g.strokeStyle = l
  g.lineWidth = h * 0.01
  for (let i = 0; i < 7; i++) {
    g.beginPath()
    g.moveTo(-10, h * (0.02 + i * 0.17))
    g.bezierCurveTo(w * 0.3, h * (0.08 + i * 0.17), w * 0.6, h * (i * 0.17 - 0.06), w + 10, h * (0.06 + i * 0.17))
    g.stroke()
  }
}
/** An open hand from the side, waiting for a ball. `k` closes it. */
const palm = (s: Shot, x: number, y: number, z: number, k: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(z, z)
  g.lineCap = g.lineJoin = 'round'
  const limb = (c: string, w: number, d: () => void) => ((g.strokeStyle = c), (g.lineWidth = w), g.beginPath(), d(), g.stroke())
  limb('#e4cbae', 46, () => (g.moveTo(-34, 74), g.lineTo(-90, 190)))
  limb('#fff3e2', 50, () => (g.moveTo(-30, 62), g.lineTo(-34, 72)))
  for (let i = 3; i >= 0; i--) {
    const a = mix(-1.2 + i * 0.17, -0.5 + i * 0.16, k)
    const [bx, by] = [4 + i * 7, -6 + i * 10]
    const [mx, my] = [bx + Math.cos(a) * 34, by + Math.sin(a) * 34]
    const b = a - mix(0.25, 1.9, k)
    limb(i % 2 ? '#bd7e57' : '#c98a62', 16, () => (g.moveTo(bx, by), g.lineTo(mx, my), g.lineTo(mx + Math.cos(b) * 27, my + Math.sin(b) * 27)))
    if (i === 0) {
      g.save()
      g.translate(mix(bx, mx, 0.42), mix(by, my, 0.42))
      g.rotate(a)
      limb('#0f5138', 11, () => (g.moveTo(0, -8), g.lineTo(0, 8)))
      limb(JADE, 7.5, () => (g.moveTo(0, -8), g.lineTo(0, 8)))
      g.restore()
    }
  }
  limb('#c98a62', 44, () => (g.moveTo(4, 14), g.lineTo(-26, 50)))
  const t = mix(-1.9, -1.2, k)
  limb('#c98a62', 18, () => (g.moveTo(-18, 14), g.lineTo(-18 + Math.cos(t) * 28, 14 + Math.sin(t) * 28), g.lineTo(-18 + Math.cos(t + 0.5) * 50, 14 + Math.sin(t + 0.5) * 48)))
  g.restore()
}
const ball = (g: G, x: number, y: number, r: number) => (oval(g, '#a5141f', x, y, r), oval(g, '#d8232f', x - r * 0.08, y - r * 0.1, r * 0.88), oval(g, 'rgb(255 255 255 / 0.6)', x - r * 0.36, y - r * 0.4, r * 0.2, r * 0.13, -0.6))

export const tape: Reel = {
  id: '714',
  cls: 'Safe',
  route: '/scp/714',
  ink: JADE,
  say: [
    [TX('It fits.', 'Serviu.'), TX('It fits everybody.', 'Serve em todo mundo.')],
    [TX('A ring of green jade. Minutes later, you want a chair.', 'Um anel de jade verde. Minutos depois, você quer uma cadeira.'), TX('You only wake when a colleague takes it off.', 'Você só acorda quando um colega tira o anel.')],
    [TX('The researcher was told the ball was coming.', 'Avisaram a pesquisadora que a bola vinha.'), TX('She saw it. Her hand got there later.', 'Ela viu. A mão chegou depois.')],
    [TX('Then it was broken, and it stopped working.', 'Depois foi quebrado, e parou de agir.'), TX('They left the pieces on the same cloth.', 'Os pedaços ficaram no mesmo pano.')],
  ],
  ask: TX('Hold the pieces near each other', 'Segure os pedaços perto uns dos outros'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const z = h / 340
    if (b === 0) {
      // it closes on a finger, by itself
      fill(s, '#ee9474')
      g.fillStyle = '#e07d5e'
      g.fillRect(0, h * 0.72, w, h * 0.28)
      const q = ease((k - 0.25) * 2.4)
      const [x, y] = [w * 0.52, h * 0.5]
      const rx = h * mix(0.29, 0.168, q)
      const half = (front: boolean) => {
        for (const [c, l] of [['#0f5138', 0.12], [front ? JADE : '#1f7d55', 0.096]] as const) {
          g.strokeStyle = c
          g.lineWidth = h * l
          g.beginPath()
          g.ellipse(x, y, rx, rx * 0.3, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2)
          g.stroke()
        }
      }
      half(false)
      g.fillStyle = '#a5653f'
      g.beginPath()
      g.roundRect(x - h * 0.155, h * 0.09, h * 0.31, h * 1.1, h * 0.15)
      g.fill()
      g.fillStyle = '#c98a62'
      g.beginPath()
      g.roundRect(x - h * 0.155, h * 0.09, h * 0.255, h * 1.1, h * 0.13)
      g.fill()
      g.fillStyle = '#edc3a3'
      g.beginPath()
      g.roundRect(x - h * 0.085, h * 0.115, h * 0.15, h * 0.19, [h * 0.075, h * 0.075, h * 0.05, h * 0.05])
      g.fill()
      half(true)
      g.lineCap = 'round'
      g.strokeStyle = '#e2ffee'
      g.lineWidth = h * 0.02
      g.beginPath()
      g.ellipse(x, y - h * 0.024, rx, rx * 0.3, 0, 1.9, 2.5)
      g.stroke()
      if (q >= 1 && !calm) glow(g, x, y, h * 0.5, [190, 242, 210], 0.3 * (1 - span(k, 0.68, 0.95)))
    } else if (b === 2) {
      // as slow as a ball goes; the hand is slower
      fill(s, '#f9dfc9')
      g.fillStyle = '#85365a'
      g.fillRect(0, h * 0.7, w, h * 0.3)
      g.fillStyle = '#fff3dc'
      g.fillRect(0, h * 0.68, w, h * 0.025)
      const q = lin(k, 0.12, 0.74)
      const [hx, hy] = [w * 0.63, h * mix(0.6, 0.43, span(k, 0.5, 0.86))]
      const bx = mix(w * -0.08, w * 1.1, q)
      const by = h * (0.62 - Math.sin(q * Math.PI) * 0.4)
      if (!calm) for (let i = 1; i < 6; i++) {
        const u = Math.max(0, q - i * 0.05)
        oval(g, `rgb(216 35 47 / ${0.2 - i * 0.03})`, mix(w * -0.08, w * 1.1, u), h * (0.62 - Math.sin(u * Math.PI) * 0.4), h * 0.06)
      }
      ball(g, bx, by, h * 0.07)
      palm(s, hx, hy, z * 1.15, span(k, 0.76, 0.95))
      oval(g, 'rgb(12 47 37 / 0.9)', w * 0.5, h * -0.62, w, h * mix(0.6, 0.78, span(k, 0.3, 1)))
    } else {
      cloth(s)
      const [x, y] = [w * 0.5, h * 0.39]
      const r = h * 0.175
      glow(g, x, y, h * 0.85, [255, 214, 190], 0.3)
      // 0 in one piece, 1 in four
      const apart = b === 3 ? ease((k - 0.1) * 5) : 1 - ease(p * 1.15)
      const nudge = b === 3 ? 1 - ease((k - 0.6) * 2.4) * 0.16 : 1
      for (let i = 0; i < 4; i++) {
        const m = i * 1.571 + 0.5
        const own = lag(apart, i, b === 4) * nudge
        const d = own * h * (0.1 + rnd(i + 3) * 0.05)
        const run = b === 4 ? Math.sin(Math.min(1, p * 1.15) * Math.PI) : 0
        g.save()
        g.translate(x + Math.cos(m) * d * 1.75, y + Math.sin(m) * d)
        g.rotate(own * (rnd(i + 11) - 0.5) * 1.5)
        const wide = mix(0.8, 0.66, own)
        g.save()
        g.translate(h * 0.012, h * 0.022)
        g.strokeStyle = 'rgb(40 8 24 / 0.4)'
        g.lineWidth = r * 0.6
        g.lineCap = 'butt'
        g.beginPath()
        g.arc(0, 0, r, m - wide, m + wide)
        g.stroke()
        g.restore()
        arc(g, r, m - wide, m + wide, 1 + run * 0.07 * (calm ? 0 : Math.sin(t * 4 + i * 2)))
        g.restore()
        // each sends a drop ahead of itself
        if (run > 0.05 && own > 0.04) {
          const a = m + 0.785
          const f = lin(p, 0.05, 0.7)
          oval(g, JADE, x + Math.cos(a) * (r + d * 0.7) * mix(1.3, 1, f), y + Math.sin(a) * (r + d * 0.4), h * 0.022 * run, h * 0.016 * run, a)
        }
      }
      if (apart <= 0.001) {
        g.save()
        g.translate(x, y)
        arc(g, r, 0, Math.PI * 2)
        g.lineWidth = r * 0.08
        g.strokeStyle = '#e2ffee'
        g.beginPath()
        g.arc(0, 0, r * 1.13, 3.7, 4.5)
        g.stroke()
        g.restore()
        glow(g, x, y, h * 0.6, [190, 242, 210], 0.22)
      }
      if (b === 3 && k < 0.1) poly(g, `rgb(255 243 220 / ${0.5 * (1 - k * 10)})`, [0, 0, w, 0, w, h, 0, h])
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.45)
  },
  hit: (b) => {
    if (b === 0) note({ f: 1760, to: 1500, type: 'triangle', dur: 0.8, vol: 0.05, at: 0.7, attack: 0.004 })
    if (b === 2) hush({ f: 500, to: 900, q: 0.8, dur: 1.6, vol: 0.04, attack: 0.6 })
    if (b === 3) for (let i = 0; i < 4; i++) note({ f: 1500 + i * 260, type: 'triangle', dur: 0.4, vol: 0.05, at: 0.3 + i * 0.07, attack: 0.003 })
    if (b === 4) note({ f: 220, to: 260, type: 'sine', dur: 1.4, vol: 0.04, attack: 0.4 })
  },
  work: (p) => {
    if (Math.random() < 0.05) note({ f: 420 + p * 900, to: 520 + p * 1000, type: 'sine', dur: 0.22, vol: 0.02, attack: 0.05 })
  },
}
function lin(k: number, a: number, b: number) {
  return Math.min(1, Math.max(0, (k - a) / (b - a)))
}
/** They do not all move at once. */
function lag(k: number, i: number, yours: boolean) {
  return yours ? ease(Math.min(1, k * (1 + i * 0.22))) : k
}
