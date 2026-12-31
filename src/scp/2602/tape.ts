// The tape of SCP-2602: a guided visit. The camera wants the stairs, the guide wants the front of the building, and
// whatever anybody points at has the same explanation. Your part is to find one thing that does not.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, glow, mix, poly, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
/** Bricks, `s` tall, only as many as there is room for. */
const bricks = (g: G, x: number, y: number, w: number, h: number, s: number) => {
  g.fillStyle = '#93402a'
  g.fillRect(x, y, w, h)
  for (let r = 0; r * s < h; r++) for (let c = -1; c * s * 2.6 < w; c++) {
    const a = Math.max(x, x + (c + (r % 2) * 0.5) * s * 2.6)
    const b = Math.min(x + w, x + (c + 1 + (r % 2) * 0.5) * s * 2.6 - s * 0.16)
    g.fillStyle = ['#b45a3e', '#a94f35', '#bd6547', '#a04931'][(r * 7 + c * 3 + 12) % 4]
    if (b > a) g.fillRect(a, y + r * s, b - a, Math.min(s * 0.84, h - r * s))
  }
}
const front = (s: Shot, dx: number, z: number) => {
  const { g, w, h } = s
  fill(s, '#c4d3cc')
  g.save()
  g.translate(w * (0.5 + dx), h * 0.86)
  g.scale((h / 600) * z, (h / 600) * z)
  bricks(g, -420, -420, 840, 420, 21)
  g.fillStyle = '#e8dab8'
  g.fillRect(-440, -438, 880, 26)
  poly(g, '#e8dab8', [-170, -436, 0, -506, 170, -436])
  poly(g, '#93402a', [-126, -442, 0, -492, 126, -442])
  g.fillRect(-150, -398, 300, 44)
  g.fillStyle = '#cbb98f'
  for (let i = 0; i < 7; i++) g.fillRect(-124 + i * 37, -386, 18, 20)
  for (const x of [-370, -270, 180, 280]) {
    g.fillStyle = '#e8dab8'
    g.fillRect(x, -320, 88, 190)
    g.fillStyle = '#26383a'
    g.fillRect(x + 9, -311, 70, 172)
    g.fillStyle = '#e8dab8'
    g.fillRect(x + 41, -311, 6, 172)
    g.fillRect(x + 9, -236, 70, 6)
  }
  g.fillStyle = '#e8dab8'
  g.beginPath()
  g.arc(0, -190, 82, Math.PI, 0)
  g.lineTo(82, 0)
  g.lineTo(-82, 0)
  g.fill()
  g.fillStyle = '#2c1c14'
  g.beginPath()
  g.arc(0, -190, 66, Math.PI, 0)
  g.lineTo(66, 0)
  g.lineTo(-66, 0)
  g.fill()
  g.restore()
  g.fillStyle = '#8d978c'
  g.fillRect(0, h * 0.86, w, h)
  for (let i = 0; i < 26; i++) {
    const x = ((i * 0.137 + dx) % 1.2) * w - w * 0.06
    const r = h * (0.1 + ((i * 37) % 10) * 0.008)
    if (Math.abs(x - w * (0.5 + dx)) < h * 0.16 * z) continue
    g.fillStyle = ['#2d5a3c', '#3b7048', '#24482f'][i % 3]
    g.beginPath()
    g.arc(x, h * 0.88 - r * (0.3 + (i % 4) * 0.42), r, 0, 7)
    g.fill()
  }
}
/** From the top of the stairs. `d`: how far down the light has gone, in flights. */
const well = (s: Shot, d: number, z: number, turn: number) => {
  const { g, w, h } = s
  fill(s, '#1a211e')
  g.save()
  g.translate(w * 0.5, h * 0.52)
  g.scale((w / 900) * z, (h / 640) * z)
  const p = (i: number, k = 1) => { const a = -Math.PI * 0.75 + (i * Math.PI) / 2 + turn; const r = 640 * 0.845 ** i * k; return [Math.cos(a) * r, Math.sin(a) * r] as const }
  for (let i = 0; i < 15; i++) {
    const v = (1 - i * 0.058) * mix(0.34, 1, ease(d - i + 1))
    const c = (m: number) => `rgb(${222 * v * m} ${206 * v * m} ${168 * v * m})`
    poly(g, c(0.36), [...p(i, 0.8), ...p(i + 1, 0.8), ...p(i + 5), ...p(i + 4)])
    poly(g, c(1), [...p(i), ...p(i + 1), ...p(i + 1, 0.8), ...p(i, 0.8)])
    g.strokeStyle = c(0.55)
    g.lineWidth = Math.max(1, 5 - i * 0.35)
    g.beginPath()
    for (let j = 1; j < 9; j++) {
      const [a, b, q, r] = [p(i), p(i + 1), p(i + 1, 0.8), p(i, 0.8)]
      g.moveTo(mix(a[0], b[0], j / 9), mix(a[1], b[1], j / 9))
      g.lineTo(mix(r[0], q[0], j / 9), mix(r[1], q[1], j / 9))
    }
    g.stroke()
    g.strokeStyle = '#7a2f20'
    g.lineWidth = Math.max(2, 12 - i * 0.8)
    g.beginPath()
    g.moveTo(...p(i, 0.8))
    g.lineTo(...p(i + 1, 0.8))
    g.stroke()
  }
  g.fillStyle = '#060807'
  g.beginPath()
  g.arc(0, 0, 60, 0, 7)
  g.fill()
  g.restore()
}
const hall = (s: Shot) => {
  const { g, w, h, t, calm } = s
  fill(s, '#cdbb92')
  g.fillStyle = '#7a4a30'
  g.fillRect(0, h * 0.7, w, h)
  // shelves, a clock, a door left open, a window
  g.fillStyle = '#5b3524'
  g.fillRect(w * 0.05, h * 0.14, w * 0.25, h * 0.58)
  for (let r = 0; r < 4; r++) {
    g.fillStyle = '#2f1a11'
    g.fillRect(w * 0.065, h * (0.17 + r * 0.137), w * 0.22, h * 0.11)
    for (let i = 0; i < 9; i++) if ((i * 5 + r * 3) % 7) (g.fillStyle = ['#9c3f2c', '#d8b562', '#3d6f5a', '#e8dab8', '#4d6f8f'][(i + r * 2) % 5]), g.fillRect(w * (0.07 + i * 0.023), h * (0.19 + r * 0.137 + (i % 3) * 0.008), w * 0.017, h * (0.09 - (i % 3) * 0.008))
  }
  g.fillStyle = '#e8dab8'
  g.fillRect(w * 0.73, h * 0.14, w * 0.2, h * 0.36)
  g.fillStyle = '#9fc0c4'
  g.fillRect(w * 0.742, h * 0.16, w * 0.176, h * 0.32)
  g.fillStyle = '#3b7048'
  g.fillRect(w * 0.742, h * 0.39, w * 0.176, h * 0.09)
  g.fillStyle = '#e8dab8'
  g.fillRect(w * 0.826, h * 0.16, w * 0.008, h * 0.32)
  g.fillStyle = '#26211c'
  g.beginPath()
  g.arc(w * 0.62, h * 0.24, h * 0.07, 0, 7)
  g.fill()
  g.fillStyle = '#f7f0de'
  g.beginPath()
  g.arc(w * 0.62, h * 0.24, h * 0.058, 0, 7)
  g.fill()
  g.strokeStyle = '#26211c'
  g.lineWidth = h * 0.008
  g.beginPath()
  g.moveTo(w * 0.62, h * 0.195)
  g.lineTo(w * 0.62, h * 0.24)
  g.lineTo(w * 0.62 + h * 0.03, h * 0.255)
  g.stroke()
  // the trolley, where a trolley should not be
  const y = h * 0.72 + (calm ? 0 : Math.sin(t * 1.4) * h * 0.012)
  g.fillStyle = 'rgb(30 14 6 / 0.4)'
  g.beginPath()
  g.ellipse(w * 0.46, h * 0.86, w * 0.1, h * 0.02, 0, 0, 7)
  g.fill()
  g.fillStyle = '#24483b'
  g.fillRect(w * 0.37, y - h * 0.26, w * 0.012, h * 0.28)
  g.fillRect(w * 0.54, y - h * 0.26, w * 0.012, h * 0.28)
  for (const q of [0.13, 0.01]) {
    g.fillStyle = '#24483b'
    g.fillRect(w * 0.37, y - h * q, w * 0.18, h * 0.018)
    for (let i = 0; i < 9; i++) (g.fillStyle = ['#d8b562', '#9c3f2c', '#e8dab8', '#4d6f8f'][(i * 3 + (q > 0.1 ? 1 : 0)) % 4]), g.fillRect(w * (0.386 + i * 0.0168), y - h * (q + 0.09 - (i % 3) * 0.012), w * 0.013, h * (0.09 - (i % 3) * 0.012))
  }
  g.fillStyle = '#26211c'
  for (const x of [0.385, 0.537]) g.beginPath(), g.arc(w * x, y + h * 0.032, h * 0.02, 0, 7), g.fill()
}
/** What is under the hand, and the only thing there is to say about it. */
const NAMES: [number, number, number, number, string, string][] = [
  [0.05, 0.1, 0.31, 0.74, 'shelves, from the library', 'estante, da antiga biblioteca'], [0.55, 0.12, 0.7, 0.36, 'a clock, on library time', 'relógio, na hora da biblioteca'],
  [0.36, 0.42, 0.57, 0.8, 'a trolley, light from years in a library', 'carrinho, leve de tanta biblioteca'], [0.72, 0.36, 0.95, 0.52, 'bushes, planted at a former library', 'arbustos, de uma ex-biblioteca'],
  [0, 0.7, 1, 1, 'a floor, walked on when it was a library', 'chão, pisado quando era biblioteca'], [0, 0, 1, 1, 'a wall, which used to be a library’s', 'parede, que já foi de biblioteca'],
]
const tag = (s: Shot, x: number, y: number, t: string) => {
  const { g, w, h } = s
  const f = Math.max(15, h * 0.05)
  g.font = `700 ${f}px Archivo, sans-serif`
  const l = Math.min(w * 0.92, g.measureText(t).width + f * 1.2)
  const a = Math.max(w * 0.03, Math.min(w * 0.97 - l, x - l / 2))
  const b = Math.max(h * 0.05, Math.min(h * 0.4, y - f * 2.6))
  g.fillStyle = '#f7f0de'
  g.fillRect(a, b, l, f * 1.6)
  g.fillStyle = '#26211c'
  g.textAlign = 'center'
  g.fillText(t, a + l / 2, b + f * 1.13, l - f * 0.8)
}
const SPOT: [number, number] = [0.83, 0.24]

export const tape: Reel = {
  id: '2602',
  cls: 'Former',
  route: '/scp/2602',
  ink: '#9c3f2c',
  say: [
    [TX('On your right, the front. Brick, 1921.', 'À sua direita, a fachada. Tijolo, 1921.'), TX('This used to be a library.', 'Isso foi uma biblioteca.')],
    [TX('Whoever describes the building has to say what it was.', 'Quem descreve o prédio precisa dizer o que ele foi.'), TX('This sheet tried not to.', 'Esta folha tentou não dizer.')],
    [TX('Please don’t look at the stairs. They go down eleven flights.', 'Não reparem na escada. Ela desce onze lances.'), TX('That is usual where there was a library.', 'É o normal onde já houve biblioteca.')],
    [TX('In 1988 it closed, and then. After that.', 'Em 1988 ela fechou, e depois. Depois disso.'), TX('Before that, it was a library.', 'Antes disso, era uma biblioteca.')],
  ],
  ask: TX('Find what was never a library', 'Ache o que nunca foi biblioteca'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) front(s, calm ? 0 : mix(0.09, -0.03, ease(k)), mix(1, 1.1, ease(k)))
    else if (b === 2) well(s, calm ? 11 : k * 13, mix(1, 1.22, ease(k)), 0.09 + (calm ? 0 : Math.sin(t * 0.4) * 0.02))
    else if (b === 3) {
      // the camera leans over to see the bottom, and the guide pulls it back to the front
      const q = calm ? (k > 0.5 ? 1 : 0) : span(k, 0.46, 0.6)
      if (q < 1) {
        g.save()
        g.translate(-w * q, 0)
        well(s, 13, mix(1.3, 2.1, ease(k * 2)), 0.09)
        g.restore()
      }
      if (q > 0) {
        g.save()
        g.beginPath()
        g.rect(w * (1 - q), 0, w * q, h)
        g.clip()
        g.translate(w * (1 - q), 0)
        front(s, 0, 1.1)
        g.restore()
      }
    } else {
      hall(s)
      // the sky was never on the shelves
      const [x, y] = [s.hx * w, s.hy * h]
      glow(g, w * SPOT[0], h * SPOT[1], h * mix(0.16, 0.7, p), [235, 250, 250], 0.2 + p * 0.7)
      const far = Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1])
      if (far < 0.13) tag(s, w * SPOT[0], 0, s.L === 'en' ? (p > 0.7 ? 'the sky.' : 'the sky') : p > 0.7 ? 'o céu.' : 'o céu')
      else {
        const n = NAMES.find((q) => s.hx >= q[0] && s.hx <= q[2] && s.hy >= q[1] && s.hy <= q[3]) ?? NAMES[5]
        tag(s, x, y, s.L === 'en' ? n[4] : n[5])
      }
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, b === 4 ? 0.3 : 0.55)
  },
  hit(b) {
    if (b === 0) sfx('livro', { vol: 0.35 })
    if (b === 2) for (let i = 0; i < 11; i++) note({ f: 330 * 0.88 ** i, type: 'triangle', dur: 0.16, vol: 0.04 * 0.94 ** i, at: 0.2 + i * 0.26 })
    if (b === 3) hush({ f: 240, to: 520, q: 0.7, dur: 1.6, vol: 0.09, attack: 0.5 })
    if (b === 4) sfx('papel', { vol: 0.3 })
  },
  work: (p) => note({ f: 392 * (1 + p * 0.5), type: 'sine', dur: 0.16, vol: 0.03, attack: 0.03 }),
}
