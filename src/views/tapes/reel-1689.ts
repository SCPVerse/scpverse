// The tape of SCP-1689: a helmet camera, a tunnel through potatoes, and what turned up in it. From the article: the sack,
// the plywood room, the lumps that become whole potatoes, the dead tree with its even branches and the twisted bicycle.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { bicycle, C, shoots, spud, tree } from '../pages/scp1689-art'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D
const lim2 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** Potatoes are drawn once, small, and stamped. */
let bank: HTMLCanvasElement[] = []
const one = (g: G, n: number, x: number, y: number, s: number, a: number, dim = false) => {
  if (!bank.length) bank = Array.from({ length: 20 }, (_, i) => {
    const c = document.createElement('canvas')
    c.width = c.height = 150
    const q = c.getContext('2d')!
    q.translate(75, 75)
    q.scale(141, 141)
    spud(q, i % 10, i >= 10 ? 1 : 0)
    return c
  })
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.drawImage(bank[(n % 10) + (dim ? 10 : 0)], -s / 2, -s / 2, s, s)
  g.restore()
}
/** A wall of them. `gone` says how far each one has been cleared, 0..1. */
const wall = (s: Shot, size: number, gone: (x: number, y: number, i: number) => number, shift = 0, dim = false) => {
  const { g, w, h } = s
  const st = size * 0.62
  for (let r = -1; r * st < h + size; r++) for (let c = -1; c * st < w + size; c++) {
    const i = Math.abs(r * 61 + c * 17 + (dim ? 7 : 0)) % 900
    const x = (c + (r % 2) / 2 + (rnd(i) - 0.5) * 0.3) * st + (shift % st)
    const y = (r + (rnd(i + 1) - 0.5) * 0.3) * st
    const k = 1 - lim2(gone(x, y, i))
    if (k > 0.03) one(g, i, x, y, size * (0.88 + rnd(i + 2) * 0.24) * k, rnd(i + 3) * 6.28, dim)
  }
}
const lamp = (s: Shot, x: number, y: number, r: number, a = 0.86) => {
  const { g, w, h } = s
  const q = g.createRadialGradient(x, y, r * 0.2, x, y, r)
  q.addColorStop(0, 'rgb(36 18 9 / 0)')
  q.addColorStop(1, `rgb(36 18 9 / ${a})`)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  glow(g, x, y, r * 0.8, [255, 206, 110], 0.22)
}
/** The sack, from the front, tied. */
const sackOf = (s: Shot, x: number, y: number, k: number, stir: number) => {
  const { g, t, calm } = s
  g.save()
  g.translate(x, y)
  g.scale(k * (1 + (calm ? 0 : Math.sin(t * 5) * 0.008 * stir)), k)
  poly(g, 'rgb(40 24 52 / 0.35)', [-0.6, 0.03, 0.6, 0.03, 0.5, 0.09, -0.5, 0.09])
  g.fillStyle = C.jute
  g.beginPath()
  g.moveTo(-0.43, 0.03)
  g.bezierCurveTo(-0.64, -0.05, -0.62, -0.5, -0.4, -0.72)
  g.quadraticCurveTo(-0.16, -0.84, -0.1, -0.93)
  g.lineTo(-0.26, -1.15)
  g.lineTo(0.26, -1.15)
  g.lineTo(0.1, -0.93)
  g.quadraticCurveTo(0.16, -0.84, 0.4, -0.72)
  g.bezierCurveTo(0.62, -0.5, 0.64, -0.05, 0.43, 0.03)
  g.closePath()
  g.fill()
  g.save()
  g.clip()
  g.lineWidth = 0.005
  for (let i = -40; i < 40; i++) {
    g.strokeStyle = i % 2 ? 'rgb(110 70 28 / 0.32)' : 'rgb(255 232 180 / 0.3)'
    g.beginPath()
    g.moveTo(i * 0.03, -1.2)
    g.lineTo(i * 0.03, 0.1)
    g.moveTo(-0.7, i * 0.03)
    g.lineTo(0.7, i * 0.03)
    g.stroke()
  }
  for (let i = 0; i < 14; i++) oval(g, i % 2 ? 'rgb(255 232 180 / 0.2)' : 'rgb(96 58 22 / 0.18)', (rnd(i) - 0.5) * 0.95, -0.06 - rnd(i + 20) * 0.62, 0.1, 0.075, rnd(i) * 3)
  g.restore()
  g.strokeStyle = C.cord
  g.lineWidth = 0.034
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-0.12, -0.93)
  g.lineTo(0.12, -0.93)
  g.moveTo(0, -0.92)
  g.bezierCurveTo(-0.24, -1.04, -0.24, -0.8, 0, -0.91)
  g.bezierCurveTo(0.24, -1.04, 0.24, -0.8, 0, -0.91)
  g.stroke()
  g.restore()
}

export const reel1689: Reel = {
  id: '1689',
  cls: 'Safe',
  route: '#/scp/1689',
  ink: '#b98a4a',
  say: [
    [TX('The kitchen is allowed to use this sack.', 'A cozinha tem licença para usar este saco.'), TX('It weighs about 45 kilos, however many potatoes come out.', 'Pesa uns 45 quilos, por mais batata que saia.')],
    [TX('Four people went in through the mouth of it.', 'Quatro pessoas entraram pela boca dele.'), TX('It holds 10,000 cubic metres of potato. At least.', 'Cabem 10 mil metros cúbicos de batata. Pelo menos.')],
    [TX('An empty space never stays empty.', 'Espaço vazio não dura.'), TX('A lump, and then one more potato.', 'Um calombo, e depois mais uma batata.')],
    [TX('On the 44th day there was a tree.', 'No dia 44 apareceu uma árvore.'), TX('A week later, something with handlebars.', 'Uma semana depois, uma coisa com guidão.')],
  ],
  ask: TX('Clear the ones in front', 'Tire as da frente'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    const m = Math.min(w, h)
    if (b === 0) {
      fill(s, '#c9b5d2')
      g.fillStyle = '#8d7599'
      g.fillRect(0, h * 0.62, w, h)
      for (let i = 0; i < 3; i++) {
        g.fillStyle = '#4d3b5c'
        g.fillRect(0, h * (0.16 + i * 0.17), w, h * 0.018)
        for (let j = 0; j < 9; j++) if (rnd(i * 9 + j) > 0.3) g.fillStyle = j % 2 ? '#a78cb0' : '#7d6590', g.fillRect(w * (j / 9 + 0.012), h * (0.16 + i * 0.17) - h * (0.05 + rnd(j + i) * 0.08), w * 0.075, h * (0.05 + rnd(j + i) * 0.08))
      }
      glow(g, w * 0.5, h * 0.3, h * 0.8, [255, 238, 200], 0.75)
      sackOf(s, w * 0.5, h * 0.68, m * mix(0.46, 0.54, ease(k)), span(k, 0.5, 0.7))
      const kw = m * 0.2
      g.fillStyle = '#f4e6d2'
      g.fillRect(w * 0.5 - kw * 1.7, h * 0.695, kw * 3.4, m * 0.1)
      g.fillStyle = '#2f2238'
      g.fillRect(w * 0.5 - kw, h * 0.695 + m * 0.015, kw * 2, m * 0.07)
      g.fillStyle = '#ffe9a8'
      g.font = `800 ${Math.round(m * 0.056)}px Archivo, sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('45 kg', w * 0.5, h * 0.695 + m * 0.053)
    } else if (b === 2) {
      // one gap, close to
      const size = m * 0.36
      const [cx, cy] = [w * 0.5, h * 0.44]
      fill(s, C.deep)
      wall(s, size * 0.8, () => 0, 20, true)
      fill2(s, 'rgb(36 18 9 / 0.45)')
      wall(s, size, (x, y) => (Math.hypot(x - cx, (y - cy) * 1.05) < size * 0.95 ? 1 : 0))
      const q = calm ? (k > 0.6 ? 1 : k > 0.25 ? 0.45 : 0) : span(k, 0.12, 0.72)
      const [x, y] = [mix(cx + size * 0.72, cx + size * 0.08, q), mix(cy + size * 0.5, cy + size * 0.04, q)]
      if (q > 0) one(g, 4, x, y, size * mix(0.24, 1.08, q), 0.5), shoots(g, x, y, size * mix(0.5, 1, q), lim2(q * 3), 2)
      lamp(s, cx, cy, m * 0.95)
    } else if (b === 3) {
      // the tunnel goes by, and then it is there
      const go = calm ? (k < 0.45 ? 0 : 1) : span(k, 0.05, 0.42)
      fill(s, C.dark)
      const back = calm ? 0 : -go * w * 0.7
      wall(s, m * 0.2, () => 0, back * 0.4 + 5000, true)
      fill2(s, 'rgb(36 18 9 / 0.35)')
      const bike = span(k, 0.52, 0.72)
      const x0 = mix(w * 1.1, w * 0.5, calm ? (go ? 1 : 0.3) : go) - bike * w * 0.95
      g.fillStyle = C.dirt
      g.fillRect(0, h * 0.72, w, h)
      g.save()
      g.translate(x0, h * 0.74)
      g.scale(m * 0.135, m * 0.135)
      tree(g)
      g.restore()
      g.save()
      g.translate(x0 + w * 0.95, h * 0.74)
      g.scale(m * 0.29, m * 0.29)
      bicycle(g)
      g.restore()
      wall(s, m * 0.2, (_, y) => (y > h * 0.14 && y < h * 0.75 ? 1 : 0), back + 5000)
      lamp(s, w * 0.5, h * 0.5, m * 0.98)
    } else {
      // yours: they come off where the hand goes, and swell back while it rests
      const breathe = calm ? 0 : Math.sin(t * 1.6) * 0.03
      fill(s, C.dark)
      wall(s, m * 0.19, () => 0, 40, true)
      fill2(s, 'rgb(36 18 9 / 0.3)')
      g.save()
      g.translate(w * 0.5, h * 0.72)
      g.scale(m * 0.36, m * 0.36)
      bicycle(g)
      g.restore()
      const [cx, cy] = [w * 0.5, h * 0.5]
      wall(s, m * 0.19, (x, y, i) => {
        const d = Math.hypot((x - cx) / (m * 0.66), (y - cy) / (m * 0.42)) + rnd(i + 5) * 0.22
        const hand = s.hold ? lim2(1.3 - Math.hypot(x - s.hx * w, y - s.hy * h) / (m * 0.13)) : 0
        return Math.max(hand, (s.p * 1.32 - d) * 5 + breathe)
      })
      lamp(s, s.hold ? mix(cx, s.hx * w, 0.4) : cx, s.hold ? mix(cy, s.hy * h, 0.4) : cy, m * 1.02, 0.8)
    }
  },
  hit(b) {
    if (b === 0) hush({ f: 1500, to: 700, q: 0.5, dur: 0.2, vol: 0.05, at: 1.6 })
    if (b === 2) hush({ f: 240, to: 520, q: 2.4, dur: 2.2, vol: 0.06, at: 0.7, attack: 0.6 }), note({ f: 300, to: 160, type: 'triangle', dur: 0.14, vol: 0.06, at: 3 })
    if (b === 3) for (let i = 0; i < 6; i++) note({ f: 128, to: 62, dur: 0.13, vol: 0.09, at: 0.2 + i * 0.3 })
    if (b === 3) sfx('metal', { vol: 0.16, at: 3.4 })
  },
  work: () => note({ f: 118 + Math.random() * 40, to: 60, dur: 0.12, vol: 0.09 }),
}
function fill2(s: Shot, c: string) {
  s.g.fillStyle = c
  s.g.fillRect(0, 0, s.w, s.h)
}
