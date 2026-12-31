// The tape of SCP-184: a lamp and a camera let down on a string into a kitchen cupboard. From the article: the hour in which
// nothing happens, the walls that go while the ceiling stays, the copies, and the copies that come out of the wrong stuff.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** Twelve faces from the side: ten corners, a hole, and the little spheres. */
const piece = (g: G, x: number, y: number, r: number, turn = 0) => {
  const at = (n: number, k: number, off = 0): [number, number] => [x + Math.sin(turn + off + (n * Math.PI * 2) / 5) * r * k, y - Math.cos(turn + off + (n * Math.PI * 2) / 5) * r * k]
  const rim = Array.from({ length: 10 }, (_, i) => at(i / 2, 1)).flat()
  poly(g, '#8b8678', rim)
  for (let i = 0; i < 5; i++) poly(g, ['#a6a192', '#7a7566', '#6b6658', '#89836f', '#b5b0a0'][i], [...at(i, 0.62), ...at(i, 1), ...at(i + 0.5, 1), ...at(i + 1, 1), ...at(i + 1, 0.62)])
  poly(g, '#c9c5b6', [0, 1, 2, 3, 4].flatMap((i) => at(i, 0.62)))
  oval(g, '#2a231c', x, y, r * 0.27)
  g.strokeStyle = '#e6e2d5'
  g.lineWidth = r * 0.04
  g.beginPath()
  g.arc(x, y, r * 0.3, 0, 7)
  g.stroke()
  for (let i = 0; i < 5; i++) for (const p of [at(i, 0.62), at(i, 1), at(i + 0.5, 1)]) (oval(g, '#e3dfd2', p[0], p[1], r * 0.1), oval(g, '#ffffff', p[0] - r * 0.03, p[1] - r * 0.03, r * 0.035))
}
const STUFF: Record<string, [string, string, string]> = { ok: ['#f5efe0', '#d8cdb6', '#3a6ea5'], wood: ['#a86f38', '#7e4f22', '#7e4f22'], glass: ['#a9d8d2', '#7db5b0', '#e9fbf8'], brick: ['#a94a32', '#7f3222', '#c9b8a0'] }
/** The four things that live in this cupboard, made of whatever the copy was made of. */
const ware = (g: G, kind: number, x: number, y: number, s: number, m: string) => {
  const [a, b, c] = STUFF[m]
  g.globalAlpha = m === 'glass' ? 0.7 : 1
  if (kind === 0) {
    g.strokeStyle = b
    g.lineWidth = s * 0.13
    g.beginPath()
    g.arc(x + s * 0.52, y - s * 0.42, s * 0.2, -1.5, 1.6)
    g.stroke()
    poly(g, a, [x - s * 0.5, y - s * 0.82, x + s * 0.5, y - s * 0.82, x + s * 0.36, y, x - s * 0.36, y])
    box(g, c, x - s * 0.47, y - s * 0.66, s * 0.94, s * 0.1)
  } else if (kind === 1) for (let i = 0; i < 4; i++) (oval(g, b, x, y - s * (0.06 + i * 0.14), s * 0.66, s * 0.1), oval(g, a, x, y - s * (0.1 + i * 0.14), s * 0.66, s * 0.09))
  else if (kind === 2) {
    box(g, m === 'ok' ? '#b8392a' : a, x - s * 0.36, y - s * 1.1, s * 0.72, s * 1.1, s * 0.06)
    box(g, b, x - s * 0.4, y - s * 1.24, s * 0.8, s * 0.2, s * 0.05)
    box(g, m === 'ok' ? '#f5efe0' : c, x - s * 0.26, y - s * 0.76, s * 0.52, s * 0.4)
  } else {
    box(g, m === 'ok' ? '#d9dcda' : a, x - s * 0.8, y - s * 0.94, s * 1.6, s * 0.94, s * 0.07)
    box(g, m === 'ok' ? '#26302f' : b, x - s * 0.7, y - s * 0.8, s * 1.02, s * 0.66, s * 0.05)
    for (let i = 0; i < 3; i++) box(g, m === 'ok' ? '#8b928f' : b, x + s * 0.46, y - s * (0.76 - i * 0.22), s * 0.22, s * 0.13)
  }
  if (m === 'wood') for (let i = 0; i < 3; i++) line(g, 'rgb(80 44 16 / 0.5)', s * 0.03, [x - s * 0.3, y - s * (0.2 + i * 0.2), x + s * 0.28, y - s * (0.17 + i * 0.2)])
  if (m === 'brick') for (let i = 0; i < 3; i++) line(g, 'rgb(214 194 166 / 0.8)', s * 0.03, [x - s * 0.34, y - s * (0.18 + i * 0.22), x + s * 0.34, y - s * (0.18 + i * 0.22)])
  g.globalAlpha = 1
}
/** The inside of the cupboard, seen by the camera on the string. `deep`: shelves gone by; `out`: how far the sides went. */
const shaft = (s: Shot, deep: number, out: number, bad: (row: number) => number) => {
  const { g, w, h } = s
  fill(s, '#5a3a22')
  const [a, b] = [w * mix(0.27, -0.04, out), w * mix(0.73, 1.04, out)]
  for (let i = 0; i < 9; i++) box(g, i % 2 ? '#8a6240' : '#7f5938', a + ((b - a) * i) / 9, 0, (b - a) / 9 + 1, h)
  poly(g, '#a87c50', [0, 0, a, 0, a, h, 0, h])
  poly(g, '#6d4a2c', [b, 0, w, 0, w, h, b, h])
  const step = h * 0.42
  const first = Math.floor(deep)
  for (let r = first; r < first + 4; r++) {
    if (r < 0) continue
    const y = (r - deep) * step + h * 0.32
    box(g, '#c89a66', a, y, b - a, h * 0.032)
    box(g, '#6d4526', a, y + h * 0.032, b - a, h * 0.016)
    const n = Math.max(3, Math.round(3 + out * 3))
    for (let i = 0; i < n; i++) {
      if (n > 3 && i === Math.floor(n / 2)) continue
      const wrong = rnd(r * 13 + i * 5) < bad(r)
      const m = wrong ? ['wood', 'glass', 'brick'][Math.floor(rnd(r * 3 + i) * 3)] : 'ok'
      const x = a + ((b - a) * (i + 0.5)) / n
      const k = (i + (wrong && bad(r) > 0.8 ? r : 0)) % 4
      ware(g, k, x, y, h * (0.13 + (wrong ? rnd(r + i) * 0.08 : 0)), m)
    }
  }
}
/** The lamp on the string, and the light it carries. */
const lamp = (s: Shot, x: number, y: number) => {
  const { g, h } = s
  line(g, '#f1e4c4', h * 0.009, [s.w * 0.5, -4, x, y - h * 0.07])
  box(g, '#3a3f3c', x - h * 0.026, y - h * 0.075, h * 0.052, h * 0.06, 3)
  glow(g, x, y, h * 0.3, [255, 236, 186], 0.75)
  oval(g, '#fffbe8', x, y, h * 0.024)
}
const swing = (s: Shot, y = 0.4) => [s.w * (0.5 + (s.calm ? 0 : Math.sin(s.t * 1.25) * 0.045)), s.h * y] as const
/** How far down it was when the string last made a sound. */
let rung = 0
export const tape: Reel = {
  id: '184',
  cls: 'Euclid',
  route: '/scp/184',
  ink: '#a9d8a0',
  say: [
    [TX('A kitchen cupboard, sixty centimetres tall.', 'Um armário de cozinha, com sessenta centímetros de altura.'), TX('Nine metres of string have gone into it so far.', 'Já entraram nove metros de barbante.')],
    [TX('A piece of metal the size of a grapefruit. Twelve faces, a hole in each.', 'Uma peça de metal do tamanho de uma toranja. Doze faces, um furo em cada uma.'), TX('It makes the inside of things bigger. The outside never changes.', 'Ela aumenta o lado de dentro das coisas. O lado de fora nunca muda.')],
    [TX('For an hour, nothing. Then the walls move apart.', 'Por uma hora, nada. Depois as paredes se afastam.'), TX('Then more shelves, with the same cups on them.', 'Depois, mais prateleiras, com as mesmas xícaras.')],
    [TX('Further down, the copies go wrong.', 'Mais para baixo, as cópias desandam.'), TX('A microwave made of wood. A pile of plates made of brick.', 'Um micro-ondas de madeira. Uma pilha de pratos de tijolo.')],
  ],
  ask: TX('Hold the string. It hasn’t reached the bottom yet.', 'Segure o barbante. Ele ainda não chegou ao fundo.'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      // from outside: a small cupboard on a wall, a door ajar, and a reel that goes on turning
      fill(s, '#d9c9a4')
      for (let r = 0; r < 9; r++) for (let i = 0; i < 14; i++) box(g, (i + r) % 2 ? '#e6d9b8' : '#dfd0ab', (w * i) / 14, (h * r) / 9, w / 14 - 2, h / 9 - 2)
      box(g, '#8f5c36', 0, h * 0.82, w, h * 0.18)
      box(g, '#b98650', 0, h * 0.8, w, h * 0.045)
      const [x, y, cw, ch] = [w * 0.38, h * 0.16, h * 0.42, h * 0.5]
      box(g, 'rgb(60 34 14 / 0.35)', x + 8, y + 10, cw, ch, 4)
      box(g, '#5f9a86', x, y, cw, ch, 4)
      box(g, '#1c120b', x + cw * 0.08, y + ch * 0.06, cw * 0.84, ch * 0.88)
      glow(g, x + cw * 0.45, y + ch * 0.9, ch * 0.4 * (1 - k * 0.7), [255, 226, 160], 0.6 * (1 - k * 0.8))
      poly(g, '#76b39d', [x, y, x - cw * 0.5, y - ch * 0.05, x - cw * 0.5, y + ch * 1.07, x, y + ch])
      oval(g, '#efe3c4', x - cw * 0.42, y + ch * 0.55, h * 0.014)
      line(g, '#f7ecd0', h * 0.009, [x + cw * 0.45, y + ch * 0.9, x + cw * 0.45, y + ch * 0.1, x + cw * 1.05, y + ch * 0.02, w * 0.84, h * 0.7])
      const a = s.calm ? 0 : s.t * 5
      oval(g, '#6d4526', w * 0.84, h * 0.7, h * 0.12)
      oval(g, '#f1e4c4', w * 0.84, h * 0.7, h * mix(0.1, 0.055, k))
      for (let i = 0; i < 3; i++) line(g, '#6d4526', h * 0.012, [w * 0.84, h * 0.7, w * 0.84 + Math.cos(a + i * 2.1) * h * 0.11, h * 0.7 + Math.sin(a + i * 2.1) * h * 0.11])
      // the measure beside it
      box(g, '#ffc61a', x + cw + h * 0.03, y, h * 0.045, ch)
      for (let i = 0; i <= 12; i++) box(g, '#2a201c', x + cw + h * 0.03, y + (ch * i) / 12 - 1, h * (i % 2 ? 0.018 : 0.03), 2)
      return dark(s, w * 0.5, h * 0.45, w * 0.82, 0.6)
    }
    if (b === 1) {
      fill(s, '#4a6b5a')
      piece(g, w * 0.5, h * 0.46, h * 0.28, s.calm ? 0.2 : s.t * 0.2)
      return dark(s, w * 0.5, h * 0.45, w * 0.7, 0.8)
    }
    const gone = Math.max(0.12, span(k, 0.14, 0.42))
    if (b === 2) {
      const [x, y] = swing(s)
      shaft(s, span(k, 0.5, 1) * 2.3, gone, () => 0)
      if (k < 0.5) piece(g, w * 0.5, h * 0.32 - h * 0.09, h * 0.09)
      lamp(s, x, y)
      return dark(s, x, y, w * 0.56, 0.92)
    }
    if (b === 3) {
      const [x, y] = swing(s)
      shaft(s, 4 + ease(k) * 3.4, 1, (r) => (r < 5 ? 0.2 : r < 6 ? 0.6 : 1))
      lamp(s, x, y)
      return dark(s, x, y, w * 0.52, 0.93)
    }
    // the visitor's string: as long as it is held, there is more of it to let down
    const [x, y] = swing(s, 0.42)
    shaft(s, 8 + s.p * 9, 1, () => 1)
    lamp(s, x, y)
    dark(s, x, y, w * 0.5, 0.94)
    if (s.p > 0.8) {
      // at the bottom of the light: the same cupboard, and somebody else's string coming out of it
      const o = ease((s.p - 0.8) / 0.2)
      g.globalAlpha = o
      const [cx, cy] = [w * 0.5, h * mix(1.16, 0.8, o)]
      box(g, '#5f9a86', cx - h * 0.13, cy - h * 0.1, h * 0.26, h * 0.2, 3)
      box(g, '#1c120b', cx - h * 0.11, cy - h * 0.085, h * 0.22, h * 0.17)
      line(g, '#f1e4c4', h * 0.007, [cx, cy - h * 0.09, cx, cy + h * 0.06])
      glow(g, cx, cy + h * 0.06, h * 0.06, [255, 236, 186], 0.9)
      g.globalAlpha = 1
    }
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 9; i++) hush({ f: 1900 + rnd(i) * 500, q: 1.8, dur: 0.05, vol: 0.05, at: 0.2 + i * 0.26 })
    if (b === 2) hush({ f: 150, q: 0.8, dur: 1.1, vol: 0.18, at: 0.7, attack: 0.3 }), note({ f: 56, to: 42, type: 'sawtooth', dur: 1.1, vol: 0.03, at: 0.7, attack: 0.3 })
    if (b === 3) [0.7, 1.05, 1.5].forEach((at, i) => note({ f: [1900, 300, 2300][i], to: [1880, 240, 2280][i], type: i === 1 ? 'triangle' : 'sine', dur: 0.3, vol: 0.05, at }))
  },
  work: (p) => {
    if (Math.abs(p - rung) < 0.035) return
    rung = p
    hush({ f: 1700, q: 1.6, dur: 0.05, vol: 0.06 })
  },
}
