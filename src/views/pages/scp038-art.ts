// SCP-038: the drawings. A pink room under growing lights, a tree with everything on it, and the things people hold
// against its bark. Every thing is drawn round its own centre, in units, so the page, the tape and a sprite share them.
type G = CanvasRenderingContext2D
export type Kind = 'choc' | 'key' | 'daisy' | 'glove'
/** Width and height of each thing, in units. */
export const SIZE: Record<Kind | 'low' | 'high' | 'piano', [number, number]> = {
  choc: [46, 86], key: [46, 92], daisy: [64, 104], glove: [70, 118], piano: [300, 226], low: [121, 226], high: [121, 226],
}
export const SHARE = 121 / 300

export const seeded = (n: number) => () => {
  n = (n * 16807) % 2147483647
  return n / 2147483647
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, a, b, r, 0, 7)
  g.fill()
}
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const hue = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join(' ')})`

// ------------------------------------------------ what lies on the trolley
function choc(g: G) {
  // the bar comes out of its paper at the top
  box(g, '#4a241a', -18, -43, 36, 40, 3)
  for (let i = 0; i < 4; i++) {
    const [a, b] = [-15.5 + (i % 2) * 16, -40.5 + (i >> 1) * 15.5]
    box(g, '#6d3827', a, b, 15, 14, 2)
    box(g, '#874a34', a + 2, b + 2, 11, 3, 1.5)
  }
  g.fillStyle = '#f7efe6'
  g.beginPath()
  g.moveTo(-21, -9)
  for (let i = 0; i <= 6; i++) g.lineTo(-21 + i * 7, i % 2 ? -14 : -8)
  g.lineTo(21, 2)
  g.lineTo(-21, 2)
  g.fill()
  box(g, '#1f7f86', -21, -3, 42, 44, [0, 0, 3, 3])
  box(g, '#176168', -21, 34, 42, 7, [0, 0, 3, 3])
  box(g, '#f4d35e', -21, 9, 42, 12)
  for (let i = 0; i < 3; i++) oval(g, '#c8442f', -10 + i * 10, 15, 3)
  box(g, 'rgb(255 255 255 / 0.22)', -17, -1, 5, 34, 2)
}
function key(g: G) {
  // the tag hangs from the bow
  line(g, '#8a5a34', 1.6, [-6, -30, -13, -14])
  g.save()
  g.translate(-14, -2)
  g.rotate(0.16)
  box(g, '#fff6e6', -8, -12, 17, 25, 3)
  oval(g, '#8a5a34', 0.5, -8.5, 1.8)
  line(g, '#c8442f', 2.4, [-3, -2, -3, 8])
  line(g, '#c8442f', 2.4, [4, -2, -2.6, 3.2, 4.4, 8])
  g.restore()
  g.strokeStyle = '#8f6a1c'
  g.lineWidth = 9
  g.beginPath()
  g.arc(4, -31, 11, 0, 7)
  g.stroke()
  g.strokeStyle = '#d7a935'
  g.lineWidth = 6
  g.stroke()
  box(g, '#8f6a1c', 0, -20, 9, 65, 2)
  box(g, '#d7a935', 1.4, -20, 5.4, 63.5, 2)
  box(g, '#8f6a1c', 7, 24, 12, 7, 1.5)
  box(g, '#8f6a1c', 7, 35, 15, 8, 1.5)
  box(g, '#d7a935', 6, 25.2, 11.4, 4.2, 1)
  box(g, '#d7a935', 6, 36.4, 14, 4.8, 1)
  box(g, '#f3d57c', 2, -18, 1.8, 58, 1)
}
/** `age`: 0 is this morning, 1 is two weeks and past it. */
function daisy(g: G, age = 0) {
  const bow = age * age
  const hx = bow * 21
  const hy = mix(-29, 6, bow)
  const stem = hue([58, 128, 72], [118, 88, 46], age)
  g.strokeStyle = stem
  g.lineWidth = mix(4, 2.8, age)
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(0, 20)
  g.bezierCurveTo(-3, 0, mix(1, 4, bow), mix(-18, -30, bow), hx, hy)
  g.stroke()
  for (const s of [-1, 1]) {
    g.save()
    g.translate(-1, 13)
    g.rotate(s * mix(0.75, 1.75, bow))
    oval(g, stem, 0, -10, mix(5, 2.6, age), 12)
    g.restore()
  }
  g.save()
  g.translate(hx, hy)
  g.rotate(bow * 1.9)
  const petal = hue([255, 252, 246], [150, 108, 66], age)
  const under = hue([232, 220, 218], [112, 78, 48], age)
  for (let i = 0; i < 13; i++) {
    // some have fallen by the second week
    if (age > 0.6 && i % 4 === 1) continue
    if (age > 0.85 && i % 4 === 3) continue
    g.save()
    g.rotate((i / 13) * Math.PI * 2)
    const l = mix(9, 6, age)
    oval(g, under, 0.8, -12.4, mix(4.2, 2, age), l)
    oval(g, petal, 0, -12.6, mix(3.7, 1.7, age), l)
    g.restore()
  }
  oval(g, hue([204, 132, 22], [82, 52, 28], age), 0, 0.8, 7.6)
  oval(g, hue([247, 190, 48], [116, 76, 38], age), 0, 0, 6.8)
  g.restore()
  g.fillStyle = '#a8432f'
  g.beginPath()
  g.moveTo(-19, 24)
  g.lineTo(19, 24)
  g.lineTo(14.5, 52)
  g.lineTo(-14.5, 52)
  g.fill()
  box(g, '#c85a41', -21.5, 18, 43, 10, 2)
  box(g, 'rgb(255 255 255 / 0.2)', -17, 20, 6, 6, 2)
  oval(g, '#4b2b22', 0, 18.6, 17, 2.4)
  // what the file calls fermenting
  if (age > 0.7) for (const [a, b, r] of [[-9, 17, 2.4], [-3, 15.6, 3.2], [5, 17, 2.6], [10, 16, 1.8]]) oval(g, `rgb(255 233 190 / ${(age - 0.7) * 2.6})`, a, b, r * 1.1)
}
/** A rubber glove, fingers up, with whatever the hand is wearing. `thumb`: only the part that closes over a thing. */
export function glove(g: G, o: { part?: 'back' | 'thumb'; sleeve?: boolean; limp?: number } = {}) {
  const [Y, D, H] = ['#f0b92b', '#c98d12', '#ffdc72']
  const l = o.limp ?? 0
  const finger = (x: number, y: number, len: number, w: number, r: number) => {
    g.save()
    g.translate(x, y)
    g.rotate(r)
    box(g, D, -w / 2 - 1.2, -len - 1.2, w + 2.4, len + 14, w / 2 + 1)
    box(g, Y, -w / 2, -len, w, len + 14, w / 2)
    box(g, H, -w / 2 + 2, -len + 4, 2.4, len * 0.55, 1.2)
    g.restore()
  }
  if (o.part !== 'thumb') {
    if (o.sleeve) {
      g.fillStyle = '#d5541f'
      g.beginPath()
      g.moveTo(-23, 46)
      g.lineTo(23, 46)
      g.lineTo(70, 900)
      g.lineTo(-70, 900)
      g.fill()
      box(g, '#a83d12', -25, 44, 50, 12, 4)
    }
    finger(-17, -8, 37, 11.6, -0.15 - l * 0.05)
    finger(-5.4, -12, 45, 12, -0.04)
    finger(6.8, -11, 42, 12, 0.05 + l * 0.04)
    finger(18, -5, 31, 11, 0.17 + l * 0.08)
    box(g, D, -25.2, -15, 50.4, 58, [12, 14, 12, 12])
    box(g, Y, -24, -14, 48, 55, [12, 14, 11, 11])
    box(g, Y, -22, 30, 44, 22, 3)
    box(g, D, -24, 49, 48, 7, 3.5)
    line(g, D, 2, [-14, 22, -5, 27, 6, 27])
  }
  if (o.part !== 'back') finger(-19, 19, 31, 13, o.part === 'thumb' ? 0.42 : -0.95 + l * 0.35)
}
/** An upright piano. `from`/`to`, 0 to 1: the stretch of it that exists. */
export function piano(g: G, from = 0, to = 1) {
  const [w, h] = SIZE.piano
  const [L, T] = [-w / 2, -h / 2]
  g.save()
  if (from > 0 || to < 1) {
    // the cut runs like bark: down, in short steps
    const rnd = seeded(77)
    g.beginPath()
    const a = L - 8 + (w + 16) * from
    const b = L - 8 + (w + 16) * to
    if (from > 0) for (let y = 0; y <= 24; y++) g.lineTo(L + w * from + rnd() * 7, T - 6 + (y / 24) * (h + 12))
    else g.lineTo(a, T - 8), g.lineTo(a, T + h + 8)
    if (to < 1) for (let y = 24; y >= 0; y--) g.lineTo(L + w * to - rnd() * 7, T - 6 + (y / 24) * (h + 12))
    else g.lineTo(b, T + h + 8), g.lineTo(b, T - 8)
    g.closePath()
    g.clip()
  }
  const [M, D, H] = ['#7b2f23', '#54190f', '#a2503d']
  box(g, D, L + 6, T + 10, w - 12, h - 18, 3)
  box(g, M, L, T, w, 12, 4)
  box(g, H, L + 4, T + 2, w - 8, 2.6, 1.3)
  // top panel, with its two candle holders gone
  box(g, M, L + 10, T + 15, w - 20, 62, 2)
  for (const s of [0, 1]) box(g, '#8f3d2e', L + 20 + s * (w / 2 - 6), T + 23, w / 2 - 34, 46, 3)
  for (const s of [-1, 1]) line(g, '#e2b24a', 3, [s * 94 - 8, T + 46, s * 94 + 8, T + 46])
  box(g, '#e8c9a0', -40, T + 27, 80, 38, 2)
  box(g, '#fff6e6', -36, T + 23, 35, 40, 1)
  box(g, '#fff6e6', 1, T + 23, 35, 40, 1)
  for (let i = 0; i < 5; i++) for (const s of [-32, 5]) box(g, '#8a7f7a', s, T + 29 + i * 6.4, 27, 1.2)
  // keys
  box(g, D, L - 2, T + 80, w + 4, 38, 3)
  const n = 35
  const k = (w - 20) / n
  box(g, '#fffaf0', L + 10, T + 84, w - 20, 27, 1)
  for (let i = 1; i < n; i++) box(g, '#b8a99c', L + 10 + i * k - 0.4, T + 84, 0.9, 27)
  for (let i = 0; i < n - 1; i++) if (![2, 6].includes(i % 7)) box(g, '#1c1414', L + 10 + (i + 1) * k - 2.3, T + 84, 4.6, 16, [0, 0, 1.4, 1.4])
  box(g, H, L - 2, T + 113, w + 4, 6, 2)
  // below
  box(g, M, L + 14, T + 124, w - 28, h - 146, 2)
  box(g, '#8f3d2e', L + 28, T + 133, w - 56, h - 166, 3)
  for (const s of [0, 1]) box(g, M, s ? L + w - 20 : L + 4, T + 118, 16, h - 128, 2)
  box(g, D, L, T + h - 14, w, 12, 3)
  for (const i of [-1, 0, 1]) box(g, '#e2b24a', i * 14 - 4, T + h - 20, 8, 8, 3)
  if (from > 0 || to < 1) {
    const s = from > 0 ? 1 : -1
    const e = L + w * (from > 0 ? from : to)
    const rnd = seeded(31)
    for (let y = T; y < T + h; y += 5.5) {
      const d = 9 + rnd() * 13
      box(g, ['#6d4335', '#4f2e26', '#8a5b46'][Math.floor(rnd() * 3)], s > 0 ? e : e - d, y, d, 4.7, 2)
    }
  }
  g.restore()
}
/** Something small, for the tree and the tape. */
export function apple(g: G, c = '#c9302c') {
  oval(g, c, -6, 0, 13, 14.5)
  oval(g, c, 6, 0, 13, 14.5)
  oval(g, 'rgb(255 255 255 / 0.45)', -9, -5, 3, 5, 0.4)
  line(g, '#5a3428', 2.6, [0, -10, 2, -19])
}
export function draw(g: G, k: Kind | 'low' | 'high' | 'piano', age = 0) {
  if (k === 'choc') choc(g)
  else if (k === 'key') key(g)
  else if (k === 'daisy') daisy(g, age)
  else if (k === 'glove') {
    g.save()
    g.rotate(Math.PI)
    glove(g, { limp: 1 })
    g.restore()
  } else {
    g.save()
    if (k === 'low') g.translate((SIZE.piano[0] - SIZE.low[0]) / 2, 0)
    if (k === 'high') g.translate((SIZE.low[0] - SIZE.piano[0]) / 2, 0)
    piano(g, k === 'high' ? 1 - SHARE : 0, k === 'low' ? SHARE : 1)
    g.restore()
  }
}

// ------------------------------------------------ what other people left hanging
const old: ((g: G) => void)[] = [
  (g) => { // toaster
    box(g, '#8f9fa3', -27, -15, 54, 36, 9)
    box(g, '#dfe9e8', -25, -16, 50, 33, 9)
    box(g, '#5b6a6c', -17, -19, 34, 5, 2)
    box(g, '#d99a55', -13, -28, 26, 12, [6, 6, 0, 0])
    box(g, '#2b3a36', 21, -4, 8, 5, 2)
    box(g, '#fff', -19, -9, 5, 18, 2.5)
  },
  (g) => { // chair
    line(g, '#b5662c', 6, [-16, -34, -16, 30])
    line(g, '#b5662c', 6, [16, -34, 16, 30])
    for (const y of [-30, -20, -10]) line(g, '#d98a45', 6, [-15, y, 15, y])
    box(g, '#e6a35d', -21, 0, 42, 9, 3)
  },
  (g) => { // watermelon
    oval(g, '#1c5a35', 0, 4, 29, 23)
    g.strokeStyle = '#7fbf62'
    g.lineWidth = 4
    for (const a of [6, 17, 25]) {
      g.beginPath()
      g.ellipse(0, 4, a, 22, 0, 0, 7)
      g.stroke()
    }
  },
  (g) => { // record
    oval(g, '#b9c4d8', 0, 0, 24)
    oval(g, '#e9eef8', 0, 0, 22)
    g.fillStyle = 'rgb(236 150 190 / 0.75)'
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 22, -0.9, -0.3)
    g.fill()
    g.fillStyle = 'rgb(120 196 214 / 0.8)'
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 22, 2.2, 2.8)
    g.fill()
    oval(g, '#e89a8d', 0, 0, 6)
  },
  (g) => { // bottle
    box(g, '#8f2f4e', -5, -36, 10, 22, 3)
    box(g, '#8f2f4e', -12, -18, 24, 52, [10, 10, 4, 4])
    box(g, '#c4637f', -9, -10, 3.4, 38, 1.7)
    box(g, '#fff0dc', -12, -2, 24, 20)
    box(g, '#f0b92b', -5.6, -38, 11.2, 9, 2)
  },
  (g) => { // aubergine
    oval(g, '#4d2559', 0, 8, 14, 23, 0.1)
    oval(g, '#7e4a8c', -5, 2, 3, 10, 0.2)
    oval(g, '#4d8a47', 0, -14, 9, 5)
  },
  (g) => { // television
    line(g, '#33403c', 3, [-10, -34, 0, -20, 13, -36])
    box(g, '#d8743a', -29, -21, 58, 42, 7)
    box(g, '#2d4a48', -24, -16, 37, 32, 7)
    box(g, '#7aa8a0', -20, -12, 11, 6, 3)
    oval(g, '#fff0dc', 21, -9, 3.6)
    oval(g, '#fff0dc', 21, 2, 3.6)
  },
]

// ------------------------------------------------ the room
export interface Plan {
  W: number
  H: number
  tall: boolean
  /** where the trunk stands: middle, width, where the crown lets go of it and where the soil begins */
  cx: number
  tw: number
  top: number
  foot: number
  floor: number
  crown: { x: number; y: number; a: number; b: number }
  /** the trolley: left, right, top of the table, bottom of the box */
  L: number
  R: number
  desk: number
  base: number
  /** size of the things, and of the piano */
  u: number
  pu: number
}
export function plan(W: number, H: number): Plan {
  const tall = W < 820 || W / H < 1
  const cx = W * 0.5
  if (tall) {
    const floor = H - 66
    const base = floor - 6
    const desk = base - Math.min(150, H * 0.19)
    const tw = Math.min(118, W * 0.27)
    const top = Math.max(236, H * 0.36)
    return { W, H, tall, cx, tw, top, foot: floor - 44, floor, crown: { x: cx, y: top * 0.6, a: Math.min(W * 0.62, 380), b: top * 0.56 }, L: Math.max(10, cx - 260), R: Math.min(W - 10, cx + 260), desk, base, u: Math.min(0.78, W / 520), pu: Math.min(1, ((W - tw) / 2 - 6) / 300) }
  }
  const floor = H - 104
  const tw = Math.min(176, W * 0.125)
  const top = H * 0.46
  const L = Math.max(24, W * 0.035)
  return { W, H, tall, cx, tw, top, foot: floor - 58, floor, crown: { x: cx, y: H * 0.27, a: Math.min(W * 0.31, H * 0.56), b: H * 0.27 }, L, R: Math.min(cx - tw * 0.5 - 88, L + 470), desk: floor - 142, base: floor - 14, u: Math.min(1.02, (Math.min(cx - tw * 0.5 - 88, L + 470) - L) / 450), pu: Math.min(1.02, (W / 2 - tw * 0.5 - 60) / 330, H / 800) }
}
/** Half the trunk at a height. */
export const half = (p: Plan, y: number) => {
  const k = Math.max(0, Math.min(1, (y - p.top) / (p.foot - p.top)))
  return p.tw * (0.5 + 0.13 * (1 - k) ** 3 + 0.3 * k ** 7) + Math.sin(y * 0.031) * p.tw * 0.018
}

export function wall(g: G, p: Plan) {
  const { W, H, floor } = p
  const a = g.createLinearGradient(0, 0, 0, floor)
  a.addColorStop(0, '#fbd3c6')
  a.addColorStop(0.55, '#f0b3a5')
  a.addColorStop(1, '#e0988f')
  g.fillStyle = a
  g.fillRect(0, 0, W, floor)
  // big enamel panels
  g.fillStyle = 'rgb(150 70 74 / 0.16)'
  const s = p.tall ? 130 : 240
  for (let i = p.cx - Math.ceil(p.cx / s) * s; i < W; i += s) g.fillRect(i, 0, 2, floor)
  g.fillRect(0, floor * 0.52, W, 2)
  // the lights the computer runs
  for (let i = -2; i <= 2; i++) {
    const w = p.tall ? W * 0.17 : W * 0.13
    const q = p.cx + i * (p.tall ? W * 0.21 : W * 0.17)
    const b = g.createLinearGradient(0, 10, 0, floor * 0.8)
    b.addColorStop(0, 'rgb(255 246 240 / 0.6)')
    b.addColorStop(1, 'rgb(255 246 240 / 0)')
    g.fillStyle = b
    g.beginPath()
    g.moveTo(q - w / 2, 10)
    g.lineTo(q + w / 2, 10)
    g.lineTo(q + w, floor * 0.8)
    g.lineTo(q - w, floor * 0.8)
    g.fill()
    box(g, '#fffaf5', q - w / 2, 0, w, 10, [0, 0, 5, 5])
  }
  const f = g.createLinearGradient(0, floor, 0, H)
  f.addColorStop(0, '#6a2f42')
  f.addColorStop(1, '#4d1f33')
  g.fillStyle = f
  g.fillRect(0, floor, W, H - floor)
  g.fillStyle = '#8c4555'
  g.fillRect(0, floor, W, 4)
  box(g, '#c77f7b', 0, floor - 16, W, 16)
}
export function trunk(g: G, p: Plan) {
  const { cx, tw, top, foot, floor } = p
  const rnd = seeded(38)
  // the bed it stands in
  const bw = p.tall ? Math.min(p.W * 0.8, 420) : tw * 3.6
  g.fillStyle = 'rgb(60 18 34 / 0.3)'
  g.beginPath()
  g.ellipse(cx, floor + 10, bw * 0.56, 14, 0, 0, 7)
  g.fill()
  box(g, '#2d6f6b', cx - bw / 2, foot + 12, bw, floor + 8 - foot - 12, [4, 4, 10, 10])
  box(g, '#3f8f87', cx - bw / 2 - 6, foot + 4, bw + 12, 14, 5)
  oval(g, '#a37a5d', cx, foot + 5, bw / 2 - 4, 8)
  // branches go up into the leaves
  g.lineCap = 'round'
  for (const [a, b, w] of [[-1, 0.5, 0.36], [1, 0.52, 0.34], [-0.55, 0.95, 0.3], [0.5, 1, 0.3], [0, 1.1, 0.4]]) {
    g.strokeStyle = '#54302a'
    g.lineWidth = tw * w
    g.beginPath()
    g.moveTo(cx + a * tw * 0.22, top + tw * 0.3)
    g.quadraticCurveTo(cx + a * tw * 0.7, top - tw * 0.5, cx + a * p.crown.a * 0.66, top - p.crown.b * b)
    g.stroke()
  }
  g.beginPath()
  for (let y = top - tw * 0.1; y <= foot + 6; y += 6) g.lineTo(cx - half(p, y), y)
  for (let y = foot + 6; y >= top - tw * 0.1; y -= 6) g.lineTo(cx + half(p, y), y)
  g.closePath()
  g.save()
  const q = g.createLinearGradient(cx - tw * 0.6, 0, cx + tw * 0.6, 0)
  q.addColorStop(0, '#8d5f4a')
  q.addColorStop(0.32, '#6f4437')
  q.addColorStop(1, '#43241f')
  g.fillStyle = q
  g.fill()
  g.clip()
  // bark: long plates, each with its own light edge
  const cols = Math.round(tw / 13)
  for (let i = 0; i <= cols; i++) {
    let y = top - tw * 0.2 - rnd() * 40
    while (y < foot + 10) {
      const l = 24 + rnd() * 62
      const k = (i / cols) * 2 - 1
      const at = (v: number) => cx + k * half(p, Math.min(foot, v)) + Math.sin(v * 0.05 + i) * 2.4
      g.strokeStyle = rnd() < 0.5 ? 'rgb(44 20 19 / 0.62)' : 'rgb(66 34 29 / 0.8)'
      g.lineWidth = 2 + rnd() * 2.6
      g.beginPath()
      g.moveTo(at(y), y)
      g.quadraticCurveTo(at(y + l / 2) + rnd() * 5, y + l / 2, at(y + l), y + l)
      g.stroke()
      if (k < 0.35) {
        g.strokeStyle = 'rgb(222 160 128 / 0.32)'
        g.lineWidth = 1.5
        g.beginPath()
        g.moveTo(at(y) + 4, y + 3)
        g.quadraticCurveTo(at(y + l / 2) + 6, y + l / 2, at(y + l) + 4, y + l - 4)
        g.stroke()
      }
      y += l + 5 + rnd() * 10
    }
  }
  g.fillStyle = 'rgb(38 14 20 / 0.42)'
  g.beginPath()
  g.ellipse(cx, top - tw * 0.05, tw, tw * 0.3, 0, 0, 7)
  g.fill()
  g.restore()
}
const DRY = [['#2f5a41', '#3b6a4a', '#4a7a55'], ['#5c8a5e', '#6f9a68', '#82a873']]
const WET = [['#0f4a35', '#14593d', '#1a6a47'], ['#23804f', '#2f9659', '#4cb06a']]
/** The leaves, dull while they are thirsty. Both versions fall leaf for leaf in the same place. */
export function crown(g: G, p: Plan, wet: boolean) {
  const { x, y, a, b } = p.crown
  const rnd = seeded(380)
  const [deep, light] = wet ? WET : DRY
  const s = p.tall ? 0.8 : 1.15
  const leaf = (c: string, u: number, v: number, r: number, z: number, shine: boolean) => {
    g.save()
    g.translate(u, v)
    g.rotate(r)
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, -15 * z)
    g.quadraticCurveTo(10 * z, -3 * z, 0, 15 * z)
    g.quadraticCurveTo(-10 * z, -3 * z, 0, -15 * z)
    g.fill()
    if (shine) oval(g, 'rgb(230 255 236 / 0.75)', 1.5 * z, -4 * z, 1.3 * z, 3.4 * z)
    g.restore()
  }
  // eleven heaps, the ones behind first
  const heaps = Array.from({ length: 13 }, (_, i) => {
    const t = (i / 13) * Math.PI * 2
    const o = i ? 0.62 : 0
    return [x + Math.cos(t) * a * o, y + Math.sin(t) * b * o * 0.86, a * (0.34 + rnd() * 0.09), b * (0.42 + rnd() * 0.08)]
  }).sort((m, n) => m[1] - n[1])
  for (const [hx, hy, ha, hb] of heaps) {
    oval(g, deep[0], hx, hy, ha, hb)
    const n = Math.round((ha * hb) / (150 * s))
    for (let i = 0; i < n; i++) {
      const t = rnd() * Math.PI * 2
      const o = Math.sqrt(rnd()) * 1.09
      const u = hx + Math.cos(t) * ha * o
      const v = hy + Math.sin(t) * hb * o
      // lit from above, dark where the heap turns under
      const up = 0.5 - (Math.sin(t) * o) / 2 + (rnd() - 0.5) * 0.45
      const c = up > 0.6 ? light[Math.min(2, Math.floor((up - 0.6) * 6))] : deep[Math.max(0, Math.min(2, Math.floor(up * 5)))]
      leaf(c, u, v, Math.cos(t) * 1.2 + (rnd() - 0.5) * 1.5 + Math.PI, s * (0.62 + rnd() * 0.42), wet && rnd() < 0.24)
    }
  }
  // the harvest of other people
  const hang = (k: number, u: number, v: number, z: number) => {
    const [px, py] = [x + u * a, y + v * b]
    line(g, '#5a3428', 3 * z, [px, py - 50 * z, px + 2, py - 30 * z])
    g.save()
    g.translate(px, py)
    g.rotate((rnd() - 0.5) * 0.3)
    g.scale(z, z)
    if (k < 0) apple(g, k === -2 ? '#d8482f' : '#b9252c')
    else old[k](g)
    g.restore()
    for (let i = 0; i < 4; i++) leaf(light[i % 3], px + (i - 1.5) * 10 * z, py - 46 * z, (i - 1.5) * 0.6 + Math.PI, s * 0.8, wet)
  }
  const z = p.tall ? 0.72 : 1.05
  const all: [number, number, number][] = p.tall
    ? [[0, -0.55, 0.62], [2, 0.02, 0.82], [3, 0.52, 0.6], [6, -0.5, 0.05], [4, 0.52, -0.05], [-1, -0.2, 0.42], [-2, 0.26, 0.4], [-1, -0.28, 0.86], [-2, 0.3, 0.9]]
    : [[0, -0.66, 0.42], [1, -0.4, 0.74], [2, 0.38, 0.7], [3, 0.7, 0.3], [4, 0.16, 0.3], [5, -0.14, 0.62], [6, -0.3, 0.02], [-1, 0.44, 0.02], [-2, -0.62, -0.12], [-1, 0.08, 0.88], [-2, 0.62, -0.2], [-1, -0.04, -0.3], [-2, -0.62, 0.86]]
  all.forEach(([k, u, v]) => hang(k, u, v, k < 0 ? z * 0.9 : z))
}

/** The trolley without its things. `open`: the drawer. `day`: 1 to 14. `cap`: the lid over the timer, 1 is shut. */
export function trolley(g: G, p: Plan, o: { open: number; day: number; cap: number; word: string; font: string }) {
  const { L, R, desk, base } = p
  const w = R - L
  const h = base - desk
  g.fillStyle = 'rgb(60 18 34 / 0.34)'
  g.beginPath()
  g.ellipse((L + R) / 2, base + 14, w * 0.52, 9, 0, 0, 7)
  g.fill()
  for (const x of [L + 26, R - 26]) {
    oval(g, '#2a1820', x, base + 6, 11)
    oval(g, '#c9b6b4', x, base + 6, 4)
  }
  box(g, '#f6e7df', L + 6, desk + 8, w - 12, h - 8, 5)
  box(g, '#dcbfb8', L + 6, base - 8, w - 12, 8, [0, 0, 5, 5])
  box(g, '#fffaf5', L, desk, w, 13, 5)
  box(g, '#c9a29c', L + 4, desk + 13, w - 8, 3)
  // the drawer
  const d = drawer(p)
  box(g, '#401a28', d.x, d.y, d.w, d.h, 4)
  if (o.open > 0) {
    // the tube with the copies of SCP-500, on its side
    const ty = d.y + 20
    const tx = d.x + d.w / 2 - 38
    box(g, '#e9f4f2', tx, ty - 12, 70, 24, 12)
    for (let i = 0; i < 5; i++) {
      oval(g, '#8f1620', tx + 15 + i * 10, ty + 2, 5.2)
      oval(g, '#e0303c', tx + 15 + i * 10, ty + 0.6, 4.8)
    }
    box(g, '#7f5a44', tx + 66, ty - 10, 12, 20, 3)
    box(g, 'rgb(255 255 255 / 0.6)', tx + 9, ty - 8, 46, 3, 1.5)
  }
  const fy = d.y + o.open * Math.min(44, d.h * 0.62)
  box(g, '#a8514c', d.x, fy, d.w, d.h, 4)
  box(g, '#c3655c', d.x + 3, fy + 3, d.w - 6, d.h - 8, 3)
  box(g, '#fff6e6', d.x + d.w / 2 - 30, fy + d.h - 28, 60, 19, 2)
  g.fillStyle = '#33141f'
  g.font = `800 15px ${o.font}`
  g.textAlign = 'center'
  g.fillText('Klein', d.x + d.w / 2, fy + d.h - 13.5)
  oval(g, '#8f6a1c', d.x + d.w / 2, fy + d.h * 0.32, 11)
  oval(g, '#e2b24a', d.x + d.w / 2, fy + d.h * 0.32, 9.4)
  box(g, '#33141f', d.x + d.w / 2 - 1.6, fy + d.h * 0.32 - 5, 3.2, 10, 1.5)
  // the timer of the lights
  const t = timer(p)
  box(g, '#33505a', t.x, t.y, t.w, t.h, 6)
  g.fillStyle = '#eaf4f2'
  g.font = `700 ${p.tall ? 17 : 20}px ${o.font}`
  g.fillText(o.word, t.x + t.w / 2, t.y + 24)
  box(g, '#182b31', t.a - 4, t.rail - 4, t.b - t.a + 8, 8, 4)
  box(g, '#ffd46b', t.a - 4, t.rail - 4, ((t.b - t.a) * (o.day - 1)) / 13 + 8, 8, 4)
  for (let i = 0; i < 14; i++) box(g, i % 7 === 0 || i === 13 ? '#fff' : '#8fb0b4', t.a + ((t.b - t.a) * i) / 13 - 1, t.rail + 13, 2, i % 7 === 0 || i === 13 ? 9 : 5)
  const kx = t.a + ((t.b - t.a) * (o.day - 1)) / 13
  oval(g, '#182b31', kx, t.rail + 2, 15)
  oval(g, '#fff4d8', kx, t.rail, 14)
  oval(g, '#e0843a', kx, t.rail, 6)
  if (o.cap > 0) {
    const y = t.y - (1 - o.cap) * (t.h - 6)
    g.save()
    g.beginPath()
    g.rect(t.x - 2, t.y - 2, t.w + 4, t.h + 4)
    g.clip()
    box(g, '#e6cfc8', t.x - 2, y - 2, t.w + 4, t.h + 4, 6)
    for (let i = 0; i < 4; i++) box(g, '#cfaea6', t.x + 12, y + t.h * 0.24 + i * 13, t.w - 24, 5, 2.5)
    g.restore()
  }
}
export const drawer = (p: Plan) => {
  const h = Math.min(76, p.base - p.desk - 40)
  return { x: p.L + 18, y: p.desk + 23, w: (p.R - p.L) * 0.38, h }
}
export const timer = (p: Plan) => {
  const d = drawer(p)
  const x = d.x + d.w + 14
  const w = p.R - 18 - x
  const h = p.base - p.desk - 38
  return { x, y: d.y, w, h, a: x + 26, b: x + w - 26, rail: d.y + h * 0.6 }
}
/** The hand sprayer. It points left; `f` flips it. */
export function sprayer(g: G, f: number) {
  g.save()
  g.scale(f, 1)
  box(g, '#2f7d86', -19, 6, 40, 54, [6, 6, 9, 9])
  box(g, '#56a9ad', -15, 26, 32, 30, 6)
  box(g, 'rgb(255 255 255 / 0.4)', -13, 10, 5, 42, 2.5)
  box(g, '#fff4e4', -10, -6, 22, 15, 3)
  box(g, '#d5541f', -30, -24, 50, 19, [5, 10, 4, 4])
  box(g, '#fff4e4', -39, -20, 11, 10, 2)
  line(g, '#a83d12', 6, [-13, -5, -20, 6])
  g.restore()
}
