// The tape of SCP-1370: the day a houseplant said good afternoon. From the article: a speaker hidden in the pot, two
// people behind glass he cannot see through, a fight with the leaves, about six minutes on the floor, and then the pot.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
interface Bot { tilt?: number; al?: number; ar?: number; needle?: number; ll?: number; lr?: number }
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 3) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** The head: a voltmeter soldered on the wrong way up. 0,0 is the neck. */
const head = (g: G, needle: number) => {
  box(g, '#26231f', -15.5, -36, 31, 36, 3.4)
  box(g, '#f7eed3', -12.5, -25.500, 25, 22, 1.500)
  g.strokeStyle = '#1c1a17'
  g.lineWidth = 1.5
  g.beginPath()
  g.arc(0, -25, 14.4, 0.49, 2.65)
  g.stroke()
  for (let i = 0; i < 9; i++) {
    const a = 0.49 + i * 0.27
    line(g, '#1c1a17', 0.8, [Math.cos(a) * 14.4, -25 + Math.sin(a) * 14.4, Math.cos(a) * (i % 2 ? 16.4 : 18), -25 + Math.sin(a) * (i % 2 ? 16.4 : 18)])
  }
  g.strokeStyle = '#c9402b'
  g.lineWidth = 2
  g.beginPath()
  g.arc(0, -25, 16.2, 0.49, 0.92)
  g.stroke()
  line(g, '#c9402b', 1.2, [0, -25, Math.sin(-needle) * 15, -25 + Math.cos(needle) * 15])
  oval(g, '#26231f', 0, -25, 2.600)
  for (const [x, a] of [[-7.4, 0.35], [7.4, -0.6]]) {
    oval(g, '#8d6821', x, -30.6, 3.7)
    oval(g, '#c79a3c', x, -31, 3.3)
    line(g, '#1c1a17', 1.1, [x - Math.cos(a) * 2.3, -31 - Math.sin(a) * 2.3, x + Math.cos(a) * 2.3, -31 + Math.sin(a) * 2.3])
  }
}
/** x, y: the floor under him; u: pixels in a centimetre. */
const robot = (g: G, x: number, y: number, u: number, o: Bot = {}) => {
  const { tilt = 0, al = 0.2, ar = 0.2, needle = -0.5, ll = 0, lr = 0 } = o
  const d = tilt < 0 ? -1 : 1
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineCap = g.lineJoin = 'round'
  g.translate(13 * d, -13 * Math.sin(Math.abs(tilt)))
  g.rotate(tilt)
  g.translate(-13 * d, 0)
  for (const [s, k] of [[-1, ll], [1, lr]]) {
    g.save()
    g.translate(s * 8, -32)
    g.rotate(k)
    line(g, '#aab6b8', 3.4, [0, 0, 0, 27])
    oval(g, '#c79a3c', 0, 14, 3.4)
    if (s < 0) poly(g, '#8b989a', [-9, 32, -7, 26, 5, 26, 5, 32])
    else box(g, '#f2ece0', -5, 25, 13, 7, 1.5)
    g.restore()
  }
  box(g, '#97291a', -18.5, -66, 37, 35)
  box(g, '#c9402b', -18.5, -66, 35.5, 33)
  oval(g, '#26231f', 0, -48.4, 11.4)
  for (let i = 0; i < 5; i++) line(g, '#8f877a', 1.5, [-7.4 + Math.abs(i - 2) * 1.5, -54.4 + i * 3, 7.4 - Math.abs(i - 2) * 1.5, -54.4 + i * 3])
  for (const s of [-1, 1]) {
    g.save()
    g.translate(s * 21, -61)
    g.rotate(-s * (s < 0 ? al : ar))
    line(g, '#8b989a', 5, [0, 0, 0, 17])
    line(g, s < 0 ? '#d9912f' : '#3b6f86', 3.8, [0, 17, 0, 31])
    oval(g, '#c79a3c', 0, 17, 3.2)
    line(g, '#dbe4e4', 2, [0, 30, -4.5, 35, -2, 41])
    line(g, '#aab6b8', 2, [0, 30, 4.5, 35, 2, 41])
    g.restore()
    oval(g, '#f2ece0', s * 19.5, -61, 5)
    oval(g, '#c79a3c', s * 19.5, -61, 2)
  }
  line(g, '#6f7d80', 5, [0, -66, 0, -71])
  g.translate(0, -70.5)
  head(g, needle)
  g.restore()
}
const LEAF = [-1.15, 1.05, -0.74, 0.66, -0.34, 0.28, 0]
/** The plant. `push(i)` bends a leaf further. 0,0 is the middle of the pot's foot. */
const plant = (g: G, x: number, y: number, u: number, turn: number, push: (i: number) => number, inside?: () => void) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.rotate(turn)
  g.lineCap = 'round'
  const leaf = (i: number) => {
    g.save()
    g.translate(0, -29)
    g.rotate(LEAF[i] + push(i))
    const len = [46, 48, 56, 54, 62, 60, 66][i]
    const c = ['#2f7d43', '#46a05c', '#276a3a'][i % 3]
    line(g, c, 1.6, [0, 0, 0, -len])
    for (let k = 0; k < len / 5; k++) {
      const q = 13 * Math.sin(Math.PI * (0.16 + (0.8 * k * 5) / len))
      for (const s of [-1, 1]) poly(g, k % 2 ? c : '#3f9553', [0, -7 - k * 5, s * q * 0.55, -12 - k * 5, s * q, -8.6 - k * 5, s * q * 0.5, -5.6 - k * 5])
    }
    g.restore()
  }
  for (let i = 0; i < 4; i++) leaf(i)
  inside?.()
  for (let i = 4; i < 7; i++) leaf(i)
  poly(g, '#c8683c', [-18, -31, 18, -31, 13.5, 0, -13.5, 0])
  poly(g, '#a95230', [6, -31, 18, -31, 13.5, 0, 4, 0])
  box(g, '#d97c4d', -20, -35, 40, 7, 1.4)
  g.restore()
}
/** The bare chamber, and the glass nobody can see through from inside. Two people try very hard behind it. */
const chamber = (s: Shot, laugh: number) => {
  const { g, w, h, t } = s
  fill(s, '#c9d8c6')
  g.fillStyle = '#e3d8bf'
  g.fillRect(0, h * 0.66, w, h)
  g.fillStyle = '#2f6a47'
  g.fillRect(0, h * 0.5, w, h * 0.16)
  g.fillStyle = '#1c432d'
  g.fillRect(0, h * 0.645, w, h * 0.015)
  g.fillStyle = '#24573a'
  g.fillRect(w * 0.28, h * 0.06, w * 0.44, h * 0.36)
  const q = g.createLinearGradient(0, h * 0.08, 0, h * 0.4)
  q.addColorStop(0, '#f3e2ae')
  q.addColorStop(1, '#dcc98f')
  g.fillStyle = q
  g.fillRect(w * 0.295, h * 0.08, w * 0.41, h * 0.32)
  g.save()
  g.beginPath()
  g.rect(w * 0.295, h * 0.08, w * 0.41, h * 0.32)
  g.clip()
  for (const [i, x] of [[0, 0.42], [1, 0.58]]) {
    const j = s.calm ? 0 : Math.sin(t * 15 + i * 2) * 5 * laugh
    const bow = laugh * (i ? 0.3 : 0.16)
    g.save()
    g.translate(w * x, h * 0.44 + j)
    g.rotate(bow * (i ? -1 : 1))
    g.fillStyle = 'rgb(72 62 44 / 0.62)'
    g.beginPath()
    g.roundRect(-h * 0.085, -h * 0.15, h * 0.17, h * 0.3, h * 0.05)
    g.fill()
    oval(g, 'rgb(72 62 44 / 0.62)', 0, -h * 0.205, h * 0.047, h * 0.056)
    // a hand over the mouth
    if (laugh > 0.3) {
      line(g, 'rgb(62 52 36 / 0.8)', h * 0.026, [h * 0.075 * (i ? 1 : -1), -h * 0.1, h * 0.095 * (i ? 1 : -1), -h * 0.15, h * 0.012 * (i ? 1 : -1), -h * 0.185])
    }
    g.restore()
  }
  g.restore()
}
const SPOT: [number, number] = [0.545, 0.47]
export const tape: Reel = {
  id: '1370',
  cls: 'Safe',
  route: '/scp/1370',
  ink: '#2f6a47',
  say: [
    [TX('He has sworn to destroy us all.', 'Ele jurou destruir todos nós.'), TX('He is about one metre tall.', 'Tem mais ou menos um metro.')],
    [TX('Put together from old devices and tools. There is no motor in him.', 'Feito de aparelhos e ferramentas velhas. Não tem motor nenhum.'), TX('He fights anything he believes can think.', 'Ele luta com tudo o que acredita que pensa.')],
    [TX('So a researcher hid a speaker in a flowerpot, and said hello.', 'Então um pesquisador escondeu um alto-falante num vaso e disse oi.'), TX('Nobody behind the glass is laughing. Officially.', 'Atrás do vidro, ninguém está rindo. Oficialmente.')],
    [TX('He took the leaves by force, and fell over.', 'Ele agarrou as folhas à força e caiu.'), TX('Some minutes later he knocked the pot over, and it pinned him.', 'Minutos depois, derrubou o vaso e ficou preso embaixo.')],
  ],
  ask: TX('Part the leaves and find who was talking', 'Afaste as folhas e ache quem estava falando'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    const shake = (n: number) => (s.calm ? 0 : (rnd(Math.floor(t * 22) + n) - 0.5) * 0.1)
    if (b === 0) {
      // the face, close: it looks as if it were smiling
      fill(s, '#1f4a31')
      glow(g, w * 0.5, h * 0.42, h * 0.8, [150, 200, 160], 0.4)
      const up = ease(k * 2.4)
      robot(g, w * 0.5, mix(h * 3.3, h * 2.18, up), h * 0.0205, { needle: k > 0.4 ? 0.3 + shake(1) * 2.4 : -0.6, al: 0.3, ar: 0.3 })
    } else if (b === 2) {
      const laugh = span(k, 0.5, 0.62)
      chamber(s, laugh)
      const go = span(k, 0.24, 0.56)
      const step = go > 0 && go < 1 ? Math.sin(t * 9) : 0
      plant(g, w * 0.69, h * 0.86, h * 0.0052, 0, (i) => Math.sin(t * 1.1 + i) * 0.02)
      // hello
      if (k < 0.3 || (k > 0.62 && k < 0.8)) for (let i = 0; i < 3; i++) {
        g.strokeStyle = `rgb(255 253 244 / ${0.85 - i * 0.25})`
        g.lineWidth = 5
        g.beginPath()
        g.arc(w * 0.69, h * 0.77, h * (0.06 + ((i / 3 + (s.calm ? 0 : t * 0.6)) % 1) * 0.16), -0.7, 0.7)
        g.stroke()
      }
      robot(g, w * mix(0.2, 0.47, go), h * 0.88, h * 0.0052, { tilt: step * 0.09, ll: Math.max(0, step) * 0.4, lr: Math.min(0, step) * 0.4, needle: k > 0.12 ? 0.35 + shake(2) * 2 : -0.6, al: k > 0.6 ? 2.4 : 0.3, ar: k > 0.6 ? 1.7 : k > 0.16 ? 1.2 : 0.2 })
    } else if (b === 3) {
      chamber(s, 1)
      const pull = span(k, 0.06, 0.3)
      const off = k > 0.32 ? Math.min(1, ((k - 0.32) * 8) ** 2) : 0
      const roll = span(k, 0.6, 0.78)
      const px = mix(0.69, 0.375, roll)
      const kickL = off === 1 && !s.calm ? Math.sin(t * 6) * 0.3 : 0
      const lying = -Math.PI / 2 * off
      robot(g, w * 0.47, h * 0.88, h * 0.0052, { tilt: lying - pull * 0.16 * (1 - off), ar: off ? 1.3 + kickL : 1.75, al: off ? 2.4 : 0.5, ll: kickL, lr: -kickL, needle: 0.4 + shake(3) })
      plant(g, w * px, h * mix(0.86, 0.79, roll), h * 0.0052, roll * 1.62, (i) => (i === 0 ? (off ? Math.sin((k - 0.32) * 60) * 0.3 * Math.max(0, 1 - (k - 0.32) * 5) : -pull * 0.62) : 0))
    } else {
      // the same pot, much closer. Leaves lean away from the hand.
      fill(s, '#c9d8c6')
      g.fillStyle = '#2f6a47'
      g.fillRect(0, h * 0.52, w, h * 0.5)
      const near = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1]) / 0.42)
      const open = Math.max(near * 0.7, s.p)
      plant(g, w * 0.5, h * 1.2, h * 0.0158, 0, (i) => {
        const side = LEAF[i] * 1.6 + 0.5 - s.hx + (i % 2 ? 0.12 : -0.12)
        return Math.sign(side) * open * (i > 3 ? 0.86 : 0.24) + Math.sin(t * 1.2 + i) * 0.012
      }, () => {
        g.save()
        g.translate((SPOT[0] - 0.5) * (w / (h * 0.0158)), (SPOT[1] - 1.2) / 0.0158)
        box(g, '#a99c80', -9, -7.500, 18, 16, 3)
        box(g, '#f3e9d0', -9, -7.500, 18, 14.4, 3)
        oval(g, '#4b453b', -1.6, -0.4, 5.2)
        for (let i = 0; i < 3; i++) line(g, '#a99c80', 0.8, [-4.6, -2.4 + i * 2, 1.4, -2.4 + i * 2])
        oval(g, '#c9402b', 6.2, -3, 1.3)
        g.restore()
      })
      if (s.p > 0.02) glow(g, w * SPOT[0], h * SPOT[1], h * 0.3, [255, 246, 214], 0.5 * s.p)
      // he is still down there, pointing at it
      robot(g, w * 0.02, h * 1.04, h * 0.0062, { tilt: 0.05, ar: 2 + (s.calm ? 0 : Math.sin(t * 3) * 0.08), al: 0.4, needle: 0.35 + shake(4) * 2 })
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.48, w * 0.92, 0.4)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 9; i++) note({ f: 98, type: 'square', dur: 0.08, vol: 0.03, at: 1.2 + i * 0.16 + (i > 4 ? 0.4 : 0) }), note({ f: 98 * [8, 6, 5, 4][i % 4], type: 'triangle', dur: 0.07, vol: 0.03, at: 1.2 + i * 0.16 + (i > 4 ? 0.4 : 0) })
    if (b === 2) for (let i = 0; i < 4; i++) note({ f: 330 + (i % 2) * 50, to: 380, dur: 0.12, vol: 0.05, at: 0.4 + i * 0.16, attack: 0.03 })
    if (b === 3) hush({ f: 900, to: 300, q: 0.8, dur: 0.3, vol: 0.1, at: 1.8 }), note({ f: 96, to: 58, type: 'triangle', dur: 0.2, vol: 0.18, at: 2.6 }), note({ f: 130, to: 70, type: 'triangle', dur: 0.24, vol: 0.18, at: 4.6 })
  },
  work: () => hush({ f: 2600, q: 0.7, dur: 0.09, vol: 0.03 }),
}
