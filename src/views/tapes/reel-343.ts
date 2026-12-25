// The tape of SCP-343: the camera in his room. It has him going out through the wall and coming back with lunch, and a
// badge that somebody left at the door. Your part is to turn the knob and see him as each of the others does.
import { hush, note } from '../../audio/sound'
import { MEN, pencil, type Face } from '../pages/scp343-face'
import { ease, fill, glow, mix, oval, poly, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
const memo = new Map<string, Path2D>()
const path = (d: string) => memo.get(d) ?? (memo.set(d, new Path2D(d)), memo.get(d)!)
/** A head as the page draws it, painted flat with the pencil lines on top. Middle of the face at 0, 0. */
const head = (g: G, o: Face) => {
  const [a, b, c] = pencil(o)
  g.lineCap = g.lineJoin = 'round'
  g.fillStyle = o.skin
  for (const i of [1, 2, 0]) g.fill(path(a[i][0]))
  g.fillStyle = o.hair
  for (const [d] of c) if (d.endsWith('z')) g.fill(path(d))
  if (o.top === 5) g.beginPath(), g.arc(0, -80, 14, 0, 7), g.fill()
  g.strokeStyle = '#2b1a14'
  for (const [d, w] of [...a.slice(0, 5), ...b, ...c.slice(0, -7)]) {
    g.lineWidth = w * 1.1
    g.stroke(path(d))
  }
}
const slab = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
/** The room, `u` to the unit, the floor at `y`. `warm`: furnished. */
const room = (s: Shot, warm: boolean) => {
  const { g, w, h } = s
  const y = h * 0.7
  fill(s, warm ? '#3f7060' : '#b9c0c8')
  if (warm) {
    for (let i = 0; i < 30; i++) slab(g, '#4a7d6c', (w * i) / 30, 0, w / 80, y)
    slab(g, '#6a3a22', 0, y - h * 0.15, w, h * 0.15)
    slab(g, '#8a5030', 0, y - h * 0.162, w, h * 0.014)
  } else for (let i = 1; i < 6; i++) slab(g, '#a5aeb8', (w * i) / 6, 0, 2, y)
  slab(g, warm ? '#9a6238' : '#98a1ab', 0, y, w, h - y)
  if (!warm) return
  // the fire, slow
  const f = s.calm ? 0 : Math.sin(s.t * 3.1) * 0.06
  const [x, k] = [w * 0.2, h * 0.0021]
  slab(g, '#7f4330', x - 62 * k, 0, 124 * k, y)
  slab(g, '#4a2616', x - 78 * k, y - 122 * k, 156 * k, 14 * k)
  slab(g, '#20100b', x - 46 * k, y - 94 * k, 92 * k, 94 * k)
  for (const [i, c] of ['#e4572a', '#f59a34', '#ffe08a'].entries()) {
    const q = (1 - i * 0.28) * k
    g.fillStyle = c
    g.beginPath()
    g.moveTo(x - 34 * q, y)
    g.quadraticCurveTo(x - 40 * q, y - 50 * q, x - 4 * q, y - (84 + f * 160) * q)
    g.quadraticCurveTo(x + 46 * q, y - 46 * q, x + 34 * q, y)
    g.fill()
  }
  glow(g, x, y - 30 * k, h * 0.42, [255, 170, 80], 0.3)
}
const chair = (g: G) => {
  slab(g, '#b5432c', -112, -104, 224, 400, 80)
  slab(g, '#c75338', -92, -90, 184, 330, 70)
}
const seat = (g: G) => {
  slab(g, '#a03822', -100, 244, 200, 100, 6)
  slab(g, '#b5432c', -140, 180, 58, 166, 26)
  slab(g, '#b5432c', 82, 180, 58, 166, 26)
}
const torso = (g: G, o: Face, arms = true) => {
  g.fillStyle = '#33486b'
  g.fill(path('M-78 96Q-72 80 -26 74H26Q72 80 78 96L84 250H-84z'))
  g.fillStyle = '#f6efe0'
  g.fill(path('M-26 74L0 150L26 74L0 84z'))
  if (!arms) return
  oval(g, o.skin, -98, 208, 15, 16)
  oval(g, o.skin, 98, 208, 15, 16)
  g.fillStyle = '#3c5379'
  g.fill(path('M-74 98Q-104 120 -108 192L-92 214L-66 198L-58 140zM74 98Q104 120 108 192L92 214L66 198L58 140z'))
}
const knees = (g: G) => {
  slab(g, '#7d6a55', -72, 232, 144, 60, 20)
  slab(g, '#8b7761', -68, 248, 60, 142, 18)
  slab(g, '#8b7761', 8, 248, 60, 142, 18)
  slab(g, '#8a2c1c', -72, 380, 64, 14, 6)
  slab(g, '#8a2c1c', 8, 380, 64, 14, 6)
}
const neck = (g: G, o: Face) => slab(g, o.skin, -20, 40, 40, 50)
const burger = (g: G, x: number, y: number) => {
  slab(g, '#e0a052', x - 26, y + 9, 52, 13, 6)
  slab(g, '#6b3420', x - 27, y, 54, 10, 4)
  slab(g, '#7fae4a', x - 29, y - 6, 58, 6, 3)
  g.fillStyle = '#d98d3a'
  g.beginPath()
  g.ellipse(x, y - 6, 26, 24, 0, Math.PI, 0)
  g.fill()
}
const put = (s: Shot, x: number, y: number, k: number, f: (g: G) => void) => {
  s.g.save()
  s.g.translate(x, y)
  s.g.scale(k, k)
  f(s.g)
  s.g.restore()
}
const ON = MEN[0]
/** Which of them is looking, as the knob goes round. */
const who = (p: number) => MEN[Math.min(MEN.length - 1, Math.floor(p * MEN.length))]

export const reel343: Reel = {
  id: '343',
  cls: 'Safe',
  route: '#/scp/343',
  ink: '#7fa88f',
  say: [
    [TX('There is a wall there.', 'Ali tem uma parede.'), TX('He went to get lunch.', 'Ele foi buscar o almoço.')],
    [TX('He looks like an older man.', 'Parece um homem mais velho.'), TX('Nobody agrees on the rest.', 'No resto, cada um diz uma coisa.')],
    [TX('First visit, the cell.', 'Primeira visita, a cela.'), TX('Second visit, the same cell.', 'Segunda visita, a mesma cela.')],
    [TX('A doctor wanted the visitors questioned.', 'Um doutor queria interrogar as visitas.'), TX('There is no record of that doctor ever working with him.', 'Não há registro de que esse doutor tenha trabalhado com ele.')],
  ],
  ask: TX('Turn it, and see him as somebody else does', 'Gire para ver com os olhos de outra pessoa'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const z = h * 0.00185
    if (b === 0) {
      room(s, true)
      put(s, w * 0.55, h * 0.36, z, (c) => (chair(c), seat(c)))
      // out through the wall on the right, and back
      const edge = w * 0.86
      const out = calm ? (k < 0.4 ? 0.62 : k < 0.7 ? 1 : 0.5) : k < 0.42 ? ease(k / 0.42) : k < 0.6 ? 1 : 1 - ease((k - 0.6) / 0.4) * 0.6
      const x = mix(w * 0.62, w * 1.04, out)
      g.save()
      g.beginPath()
      g.rect(0, 0, edge, h)
      g.clip()
      put(s, x, h * 0.26 + (calm ? 0 : Math.abs(Math.sin(k * 26)) * -h * 0.008), z, (c) => {
        slab(c, '#7d6a55', -44, 236, 40, 236)
        slab(c, '#8b7761', 4, 236, 40, 236)
        neck(c, ON)
        torso(c, ON, k < 0.5)
        if (k > 0.5) {
          c.fillStyle = '#3c5379'
          c.fill(path('M-74 98Q-100 130 -92 190L-46 186L-50 162L-62 156zM74 98Q100 130 92 190L46 186L50 162L62 156z'))
          burger(c, -36, 168)
          burger(c, 36, 168)
          oval(c, ON.skin, -46, 182, 13, 12)
          oval(c, ON.skin, 46, 182, 13, 12)
        }
        head(c, ON)
      })
      g.restore()
      // the wall he does it through
      poly(g, '#356053', [edge, 0, w, 0, w, h, edge, h * 0.7])
      poly(g, '#5b301c', [edge, h * 0.55, w, h * 0.78, w, h, edge, h * 0.7])
      poly(g, '#8a5030', [edge, h * 0.54, w, h * 0.765, w, h * 0.785, edge, h * 0.555])
    } else if (b === 2) {
      const q = k > 0.5
      room(s, q)
      if (q) put(s, w * 0.55, h * 0.36, z, chair)
      else put(s, w * 0.55, h * 0.36, z, (c) => (slab(c, '#66727d', -84, -20, 10, 410), slab(c, '#66727d', 74, -20, 10, 410), slab(c, '#7b8893', -86, 40, 172, 130, 10), slab(c, '#7b8893', -90, 240, 180, 20, 6)))
      put(s, w * 0.55, h * 0.36, z, (c) => {
        if (q) seat(c)
        neck(c, ON)
        torso(c, ON)
        knees(c)
        head(c, ON)
      })
    } else if (b === 3) {
      // a badge on a peg. What was printed on it goes, and the peg stays
      fill(s, '#dbe4e4')
      slab(g, '#8fb0b8', 0, h * 0.72, w, h * 0.28)
      slab(g, '#6f929c', 0, h * 0.71, w, h * 0.012)
      const a = 1 - (calm ? (k > 0.5 ? 1 : 0) : span(k, 0.34, 0.74))
      put(s, w * 0.5, h * 0.4, h * 0.0026, (c) => {
        c.rotate(calm ? 0 : Math.sin(t * 1.4) * 0.03)
        c.strokeStyle = '#a83a26'
        c.lineWidth = 7
        c.stroke(path('M-10 -190L-3 -92M10 -190L3 -92'))
        slab(c, '#5d7480', -10, -104, 20, 24, 4)
        slab(c, '#9fb0b6', -69, -83, 142, 196, 10)
        slab(c, '#fffdf6', -72, -86, 142, 196, 10)
        slab(c, '#22333c', -72, -86, 142, 30, 10)
        slab(c, '#d3dcdd', -34, -44, 66, 74, 4)
        c.globalAlpha = a
        c.fillStyle = '#465962'
        c.beginPath()
        c.arc(-1, -14, 15, 0, 7)
        c.fill()
        c.fill(path('M-28 30Q-26 6 -1 6Q24 6 26 30z'))
        slab(c, '#22333c', -50, 46, 98, 12, 3)
        slab(c, '#7d8d94', -50, 68, 70, 9, 3)
        slab(c, '#7d8d94', -50, 84, 84, 9, 3)
        c.globalAlpha = 1
      })
      oval(g, '#5d7480', w * 0.5, h * 0.4 - h * 0.0026 * 192, h * 0.02)
    } else {
      room(s, true)
      const o = who(p)
      const y = h * 0.4
      const q = h * 0.0031
      put(s, w * 0.55, y, q, (c) => {
        chair(c)
        seat(c)
        if (o.top === 2) slab(c, o.hair, -57, -30, 114, 122, 24)
        neck(c, o)
        torso(c, o)
        knees(c)
        head(c, o)
      })
    }
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 4; i++) hush({ f: 260, q: 1.2, dur: 0.08, vol: 0.05, at: 0.2 + i * 0.42 })
    if (b === 2) note({ f: 1400, type: 'square', dur: 0.04, vol: 0.02, at: 0 })
    if (b === 4) hush({ f: 500, q: 0.8, dur: 0.6, vol: 0.02, attack: 0.2 })
  },
  work: () => {
    if (Math.random() < 0.12) hush({ f: 2200, q: 4, dur: 0.03, vol: 0.03 })
  },
}
