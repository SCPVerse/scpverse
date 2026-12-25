// The tape of SCP-2800: a station camera, one late night. He says he hardly ever helped anybody. The camera kept the
// night when he did, and the paper they asked him to sign. What came before is only told. Your part is to move the pen.
import { hush, note } from '../../audio/sound'
import { daniel, dots, INK, line, pot, shape, SKIN, type G, type Pose } from '../pages/scp2800-art'
import { signature, signWide } from '../pages/scp2800-lines'
import { dark, fill, glow, mix, rnd, span, TX, type Reel, type Shot } from './kit'

const base: Pose = { up: 0, slump: 0, walk: 0, stride: 0, hand: [26, -70], other: [-26, -70], arm: 0, all: 0, look: [0, 0], mouth: 'smile', lids: 1, mask: 1, back: false, cactus: 0 }
const him = (s: Shot, x: number, y: number, k: number, p: Partial<Pose>, side = 1) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k * side, k)
  daniel(g, { ...base, ...p })
  g.restore()
}
/** The platform: tiles, two pillars, the line nobody should cross. */
const station = (s: Shot, train = 0) => {
  const { g, w, h, t, calm } = s
  fill(s, '#7fb7ad')
  g.strokeStyle = 'rgb(255 255 255 / 0.45)'
  g.lineWidth = Math.max(1, w / 420)
  g.beginPath()
  for (let i = 0; i < 9; i++) g.moveTo(0, h * 0.07 * i), g.lineTo(w, h * 0.07 * i)
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { const x = (j + (i % 2 ? 0.5 : 0)) * w * 0.08; g.moveTo(x, h * 0.07 * i); g.lineTo(x, h * 0.07 * (i + 1)) }
  g.stroke()
  g.fillStyle = '#17303a'
  g.fillRect(0, h * 0.14, w, h * 0.09)
  g.fillStyle = '#ffd257'
  g.fillRect(0, h * 0.155, w, h * 0.012)
  if (train > 0) for (let i = 0; i < 5; i++) glow(g, w * (((i * 0.3 + (calm ? 0 : t * 0.5)) % 1.5) - 0.2), h * 0.42, h * 0.3, [255, 236, 170], 0.3 * train)
  g.fillStyle = '#c9b99a'
  g.fillRect(0, h * 0.63, w, h)
  g.fillStyle = dots(g, 'rgb(23 48 58 / 0.3)', h * 0.022, 0.3)
  g.fillRect(0, h * 0.63, w, h * 0.1)
  g.fillStyle = '#ffd257'
  g.fillRect(0, h * 0.93, w, h * 0.045)
  for (const x of [0.1, 0.86]) shape(g, `M${w * x} ${-8}h${w * 0.075}V${h * 0.72}h${-w * 0.075}z`, '#dfe6dc', h * 0.008)
}
const clock = (s: Shot, txt: string) => {
  const { g, w, h } = s
  g.font = `700 ${Math.round(h * 0.06)}px 'Sofia Sans', sans-serif`
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
  const m = g.measureText(txt).width
  g.fillStyle = 'rgb(23 48 58 / 0.88)'
  g.fillRect(w * 0.69, h * 0.1, m + h * 0.05, h * 0.085)
  g.fillStyle = '#fff3d2'
  g.fillText(txt, w * 0.69 + h * 0.025, h * 0.165)
}
const sheet = (g: G, w: number, h: number, i: number) => {
  g.fillStyle = 'rgb(23 48 58 / 0.4)'
  g.fillRect(-w / 2 + i, -h / 2 + i * 1.3, w, h)
  shape(g, `M${-w / 2} ${-h / 2}h${w}v${h}h${-w}z`, '#fff8e6', i * 0.5)
}
const cache = new Map<string, Path2D>()
const p2 = (d: string) => { let q = cache.get(d); if (!q) cache.set(d, (q = new Path2D(d))); return q }
/** The name, as far as the pen has gone. */
const name = (s: Shot, k: number, size: number) => {
  const { g } = s
  const all = signature(s.L)
  g.save()
  g.scale(size, size)
  g.translate(-signWide(s.L) / 2, 14)
  g.strokeStyle = '#1f6d45'
  g.lineWidth = 3
  g.lineCap = g.lineJoin = 'round'
  all.forEach((q, i) => {
    const e = k * all.length - i
    if (e <= 0) return
    g.save()
    g.translate(q.x, 0)
    const far = i > all.length - 3 ? 240 : 90
    g.setLineDash([far * Math.min(1, e), 999])
    g.stroke(p2(q.d))
    g.restore()
  })
  g.restore()
}

export const reel2800: Reel = {
  id: '2800',
  cls: 'Safe',
  route: '#/scp/2800',
  ink: '#2f7d57',
  say: [
    [TX('He says he hardly ever helped anybody.', 'Ele conta que quase nunca conseguiu ajudar.'), TX('This camera was there one night.', 'Esta câmera estava lá em uma das noites.')],
    [TX('Spines two or three centimetres long, whenever he wants.', 'Espinhos de dois ou três centímetros, na hora que ele quer.'), TX('Two cacti to talk to, and a hero’s name.', 'Dois cactos para conversar e um nome de herói.')],
    [TX('They come out in an instant.', 'Eles nascem na hora.'), TX('Then they fall, by themselves or when he lets go.', 'Depois caem, sozinhos ou quando ele solta.')],
    [TX('That night he got there in time.', 'Nessa noite ele chegou a tempo.'), TX('Afterwards a child handed him a piece of paper, and he wrote something on it.', 'Depois uma criança deu a ele um papel, e ele escreveu alguma coisa.')],
  ],
  ask: TX('Write it with him', 'Escreva com ele'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t, p, calm, L } = s
    const u = h * 0.0044
    if (b === 0) {
      station(s, 1 - span(k, 0.1, 0.5))
      const a = calm ? 1 : span(k, 0.12, 0.62)
      const x = w * mix(-0.12, 0.5, a)
      g.fillStyle = 'rgb(23 48 58 / 0.25)'
      g.beginPath()
      g.ellipse(x, h * 0.9, 36 * u, 6 * u, 0, 0, 7)
      g.fill()
      // he walks in, and then he notices the camera
      const wave = span(k, 0.72, 0.84)
      him(s, x, h * 0.9, u, { walk: a * 15, stride: a > 0 && a < 1 ? 1 : 0, look: [a < 1 ? 0.8 : 0, a < 1 ? 0 : -0.5], mouth: k > 0.7 ? 'grin' : 'smile', hand: [mix(26, 42 + (calm ? 0 : Math.sin(t * 7) * 5 * wave), wave), mix(-70, -176, wave)] })
      clock(s, '01:12')
    } else if (b === 2) {
      // one arm, close, twice: out, and then down on the floor
      fill(s, '#ffd257')
      g.fillStyle = '#ffe48f'
      for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(w * 0.36, h * 0.4); g.lineTo(w * 0.36 + Math.cos(q) * w, h * 0.4 + Math.sin(q) * w); g.lineTo(w * 0.36 + Math.cos(q + 0.26) * w, h * 0.4 + Math.sin(q + 0.26) * w); g.fill() }
      g.fillStyle = '#e2683f'
      g.fillRect(0, h * 0.88, w, h)
      line(g, [[0, h * 0.88], [w, h * 0.88]], INK, h * 0.008)
      const out = k < 0.62 ? span(k, 0.1, 0.16) : 0
      him(s, w * 0.24, h * 1.62, u * 2.1, { hand: [62, -168], arm: out, look: [0.8, -0.1], mouth: out ? 'grin' : 'smile' })
      const drop = k > 0.62 ? (k - 0.62) * 2.6 : 0
      if (drop) for (let i = 0; i < 34; i++) {
        const x = w * 0.24 + (30 + rnd(i) * 40) * u * 2.1
        const y = Math.min(h * (0.89 + rnd(i + 5) * 0.07), h * (0.3 + rnd(i * 3) * 0.35) + drop * drop * h * 3)
        const q = rnd(i + 9) * 6 + (y > h * 0.88 ? 0 : t * 6)
        line(g, [[x, y], [x + Math.cos(q) * h * 0.035, y + Math.sin(q) * h * (y > h * 0.88 ? 0.008 : 0.035)]], INK, h * 0.007)
      }
      for (const i of [0, 1] as const) g.save(), g.translate(w * (0.72 + i * 0.15), h * 0.92), g.scale(u * 2, u * 2), pot(g, i, mix(0.95, 0.3, k), calm ? 0 : Math.sin(t * 3 + i), 0.2), g.restore()
    } else if (b === 3) {
      if (k < 0.42) {
        // only him, running past the pillars
        const q = k / 0.42
        station(s)
        for (let i = 0; i < (calm ? 0 : 7); i++) line(g, [[w * (mix(-0.5, 0.9, q) - rnd(i) * 0.2), h * (0.35 + i * 0.07)], [w * (mix(-0.7, 0.6, q) - rnd(i) * 0.2), h * (0.35 + i * 0.07)]], '#fff8e6', h * 0.007)
        him(s, w * (calm ? 0.5 : mix(-0.2, 1.25, q)), h * 0.9, u, { walk: q * 26, stride: 1.5, arm: 1, all: 1, hand: [68, -156], other: [-58, -98], look: [1, 0], mouth: 'open' })
        clock(s, '01:14')
      } else {
        // and a sheet of paper, already in his hand: he looks at it for a while
        const q = (k - 0.42) / 0.58
        station(s, 0.6)
        const up = calm ? 1 : span(q, 0.12, 0.42)
        const x = w * 0.4
        const v = u * 1.5
        const hand: [number, number] = [mix(30, 58, up), mix(-72, -118, up)]
        him(s, x, h * 1.28, v, { look: [mix(0.2, 0.8, up), 0.6], mouth: q > 0.45 ? 'soft' : 'open', mask: 1 - span(q, 0.42, 0.56), hand, all: 0 })
        g.save()
        g.translate(x + (hand[0] + 13) * v, h * 1.28 + (hand[1] - 6) * v)
        g.rotate(mix(0.5, 0.06, up))
        sheet(g, h * 0.27, h * 0.33, h * 0.014)
        // his thumb, over the edge of it
        line(g, [[-h * 0.15, h * 0.035], [-h * 0.095, h * 0.02]], INK, h * 0.04)
        line(g, [[-h * 0.15, h * 0.035], [-h * 0.095, h * 0.02]], SKIN, h * 0.026)
        g.restore()
        clock(s, '01:31')
      }
      dark(s, w * 0.5, h * 0.5, w * 0.85, 0.42)
    } else {
      fill(s, '#7fb7ad')
      g.fillStyle = dots(g, 'rgb(23 88 92 / 0.35)', h * 0.03, 0.3)
      g.fillRect(0, 0, w, h)
      g.save()
      g.translate(w * 0.5, h * 0.5)
      g.rotate(-0.04)
      const z = Math.min(w * 0.86, h * 1.5)
      sheet(g, z, z * 0.42, h * 0.016)
      name(s, p, (z * 0.82) / signWide(L))
      if (p > 0.97) glow(g, 0, 0, z * 0.5, [255, 210, 87], 0.25)
      g.restore()
      // the pen follows the hand that holds it
      const x = w * s.hx
      const y = h * s.hy
      g.save()
      g.translate(x, y)
      g.rotate(0.7)
      const v = h * 0.03
      shape(g, `M0 0L${-v * 0.6} ${-v * 1.6}V${-v * 9}h${v * 1.2}V${-v * 1.6}z`, '#dc3f6b', h * 0.008)
      shape(g, `M0 0L${-v * 0.6} ${-v * 1.6}h${v * 1.2}z`, '#fff8e6', h * 0.007)
      g.restore()
    }
  },
  hit: (b) => {
    if (b === 0) hush({ f: 500, to: 160, q: 1, dur: 2.4, vol: 0.07, attack: 0.2 })
    if (b === 2) hush({ f: 2600, to: 6800, q: 2, dur: 0.12, vol: 0.08, at: 0.5 })
    if (b === 3) for (let i = 0; i < 9; i++) note({ f: 150, to: 90, type: 'triangle', dur: 0.05, vol: 0.07, at: i * 0.17 })
    if (b === 4) for (const [i, f] of [330, 392, 523].entries()) note({ f, type: 'triangle', dur: 0.7, vol: 0.035, at: 0.2 + i * 0.13, attack: 0.04 })
  },
  work: () => { if (Math.random() < 0.12) hush({ f: 3200, q: 2, dur: 0.05, vol: 0.02 }) },
}
