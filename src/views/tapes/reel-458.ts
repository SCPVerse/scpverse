// The tape of SCP-458: the camera over table three, on a Friday. From the article: plain cardboard, any human hand, the
// pizza that person likes best whether they know it or not, a second favourite because the first would not fit, no end to it.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { drawBox, steam, type Pose } from '../pages/scp458-box'
import { pizza } from '../pages/scp458-food'
import type { Recipe } from '../pages/scp458-taste'
import { fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

const P = (id: Recipe['top'][0]['id'], more: Recipe['top'] = [], o: Partial<Recipe> = {}): Recipe => ({ top: [{ id, k: 1 }, ...more], thick: false, kind: 'one', seed: 5 + id.length * 3, ...o })
const MENU: Recipe[] = [P('pineapple'), P('cheese', [], { thick: true }), P('tomato', [{ id: 'basil', k: 0.8 }], { ring: 'corn' }), P('olive', [{ id: 'onion', k: 0.5 }]), P('chocolate')]
const SKINS = [['#f0c3a0', '#d79a76', '#3e5566'], ['#744528', '#58311b', '#f6f4ec'], ['#d59a6c', '#b27547', '#dba43a'], ['#b06f47', '#8e5232', '#c93f2d'], ['#e2b08a', '#bb8259', '#5d6f8a']]
/** Table three from the ceiling. */
const table = (s: Shot) => {
  fill(s, '#35794a')
  const { g, w, h } = s
  for (let i = 0; i < 120; i++) oval(g, i % 2 ? 'rgb(255 255 255 / 0.09)' : 'rgb(10 40 20 / 0.14)', rnd(i) * w, rnd(i + 60) * h, 1.5 + rnd(i + 9) * 3)
  g.fillStyle = '#dfe8e2'; g.fillRect(0, h * 0.035, w, h * 0.012); g.fillStyle = '#f1e4c8'; g.fillRect(0, 0, w, h * 0.035)
}
const box = (s: Shot, o: Partial<Pose>) => {
  const side = Math.min(s.h * 0.52, s.w * 0.62)
  drawBox(s.g, { x: s.w / 2, y: s.h * 0.56, s: side, pitch: 1.12, yaw: 0, lid: 0, warm: 0, t: s.t, calm: s.calm, ...o })
  return side
}
/** Two hands on the sides of the box, from the edge of the picture. `k`: how close. from: 1 below, -1 above. */
const hands = (s: Shot, n: number, k: number, from = 1) => {
  const { g, w, h } = s
  const side = Math.min(h * 0.52, w * 0.62)
  const [skin, dark, cloth] = SKINS[n % 5]
  const u = side / 420
  for (const q of [-1, 1]) {
    const x = w / 2 + q * mix(side * 0.95, side * 0.5, k)
    const y = h * 0.56 + from * mix(h * 0.5, side * 0.12, k)
    const ex = w / 2 + q * side * 0.72
    const ey = from > 0 ? h * 1.15 : -h * 0.15
    const wx = mix(x, ex, 0.3)
    const wy = mix(y, ey, 0.3)
    g.lineCap = 'round'
    g.strokeStyle = dark; g.lineWidth = 62 * u; g.beginPath(); g.moveTo(x + q * 16 * u, y + 5 * u); g.lineTo(ex, ey); g.stroke()
    g.strokeStyle = skin; g.lineWidth = 52 * u; g.beginPath(); g.moveTo(x + q * 16 * u, y); g.lineTo(ex, ey); g.stroke()
    g.strokeStyle = cloth; g.lineWidth = 84 * u; g.beginPath(); g.moveTo(wx + q * 20 * u, wy + from * 20 * u); g.lineTo(ex + q * 14 * u, ey); g.stroke()
    oval(g, dark, x + q * 12 * u, y + 4 * u, 42 * u, 46 * u); oval(g, skin, x + q * 12 * u, y, 38 * u, 42 * u)
    for (let i = 0; i < 4; i++) { oval(g, dark, x - q * 20 * u, y + (i - 1.5) * 21 * u + 3 * u, 30 * u, 11 * u); oval(g, skin, x - q * 20 * u, y + (i - 1.5) * 21 * u, 29 * u, 10 * u) }
  }
}

export const reel458: Reel = {
  id: '458',
  cls: 'Safe',
  route: '#/scp/458',
  ink: '#c8452e',
  say: [
    [TX('Nobody ordered this pizza.', 'Ninguém pediu esta pizza.'), TX('It’s somebody’s favourite anyway.', 'Mesmo assim, é a preferida de alguém.')],
    [TX('One cardboard box, in the canteen of Site-17.', 'Uma caixa de papelão, na copa do Site-17.'), TX('Hands go on it, and there is a pizza inside.', 'Alguém segura, e já tem uma pizza dentro.')],
    [TX('Every pair of hands gets a different one.', 'Cada par de mãos ganha uma diferente.'), TX('Some people are surprised by theirs.', 'Tem gente que se espanta com a sua.')],
    [TX('A doctor likes deep-dish best. He got his second choice.', 'Um doutor gosta mesmo é de pizza funda. Saiu a segunda da lista.'), TX('He thinks his favourite does not fit in the box.', 'Ele acha que a preferida não cabe na caixa.')],
  ],
  ask: TX('Hold the box', 'Segure a caixa'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    table(s)
    if (b === 0) {
      const o = span(k, 0.3, 0.62)
      const side = box(s, { lid: o, warm: 1, pizza: pizza(MENU[0]) })
      if (o > 0.3) steam(g, w / 2, h * 0.5, side * 0.7, side * 0.7, t, o, calm)
    } else if (b === 1) box(s, { lid: 1 })
    else if (b === 2) {
      // from hand to hand: shut, held, open, and the next one
      const n = Math.min(3, Math.floor(k * 4))
      const q = k * 4 - n
      const o = span(q, 0.34, 0.56) * (1 - span(q, 0.88, 1))
      const side = box(s, { lid: o, warm: span(q, 0.2, 0.3), pizza: pizza(MENU[(n + 1) % 5]), yaw: calm ? 0 : (1 - span(q, 0, 0.18)) * 0.35 * (n % 2 ? 1 : -1) })
      hands(s, n + 1, span(q, 0.02, 0.2) * (1 - span(q, 0.92, 1)))
      if (o > 0.5) steam(g, w / 2, h * 0.5, side * 0.7, side * 0.6, t, o, calm)
    } else if (b === 3) {
      const o = span(k, 0.2, 0.42)
      box(s, { lid: o, warm: 1, pizza: pizza(P('pineapple', [{ id: 'olive', k: 0.8 }, { id: 'anchovy', k: 0.8 }, { id: 'onion', k: 0.7 }], { seed: 31 })) })
      hands(s, 4, 1)
      // what he wanted, drawn on a napkin beside it: taller than the box
      const a = span(k, 0.55, 0.72)
      if (a > 0) {
        // a narrow screen only shows the square in the middle
        const z = h * 0.115
        g.save(); g.globalAlpha = a; g.translate(w * 0.5 + Math.min(w, h) * 0.5 - z * 1.3, h * 0.2); g.rotate(0.08)
        poly(g, '#fffdf4', [-z * 1.1, -z * 0.8, z * 1.1, -z * 0.8, z * 1.1, z * 0.9, -z * 1.1, z * 0.9])
        g.strokeStyle = '#27406b'; g.lineWidth = Math.max(2, z * 0.05); g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-z * 0.7, -z * 0.35); g.lineTo(-z * 0.55, z * 0.5); g.lineTo(z * 0.55, z * 0.5); g.lineTo(z * 0.7, -z * 0.35); g.ellipse(0, -z * 0.35, z * 0.7, z * 0.16, 0, 0, 6.3); g.moveTo(z * 0.86, -z * 0.4); g.lineTo(z * 0.86, z * 0.5); g.stroke()
        g.restore()
      }
    } else {
      // yours: it answers the moment it is held, and warms up while it stays in the hand
      const held = s.hold ? 1 : Math.min(1, s.p * 3)
      const done = span(s.p, 0.86, 1)
      const side = box(s, { lid: done, warm: s.p, pizza: pizza(MENU[2]), y: h * 0.56 + (calm ? 0 : Math.sin(s.p * 26) * h * 0.004 * (1 - done)) })
      hands(s, 3, mix(0.55, 1, held))
      steam(g, w / 2, h * 0.5, side * 0.7, side * mix(0.3, 0.7, s.p), t, s.p, calm)
    }
  },
  hit(b) {
    if (b === 0) sfx('papel-grande', { vol: 0.4, at: 1.1 })
    if (b === 2) for (let i = 0; i < 4; i++) note({ f: [147, 73, 110, 98][i], to: [90, 46, 68, 60][i], type: 'triangle', dur: 0.22, vol: 0.09, at: 0.5 + i * 1.6, attack: 0.005 })
    if (b === 3) sfx('papel-grande', { vol: 0.35, at: 1.2 })
    if (b === 4) note({ f: 98, to: 60, type: 'triangle', dur: 0.25, vol: 0.1, attack: 0.005 })
  },
  work: (p) => hush({ f: mix(400, 1500, p), q: 0.6, dur: 0.12, vol: 0.015 + 0.03 * p }),
}
