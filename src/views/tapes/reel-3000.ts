// The tape of SCP-3000: three lamps, a head the size of a room, and a photograph with the wrong handwriting on the back.
import { hush, note } from '../../audio/sound'
import { EEL } from '../pages/scp3000-sea'
import { ease, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const water = (s: Shot, d: number) => {
  const q = s.g.createLinearGradient(0, 0, 0, s.h)
  q.addColorStop(0, rgb([mix(24, 8, d), mix(78, 24, d), mix(82, 30, d)]))
  q.addColorStop(1, rgb([mix(10, 4, d), mix(34, 9, d), mix(42, 14, d)]))
  s.g.fillStyle = q
  s.g.fillRect(0, 0, s.w, s.h)
}
const snow = (s: Shot, up = 0) => {
  for (let i = 0; i < 80; i++) {
    const y = (((rnd(i) + up * (0.5 + rnd(i + 2)) + (s.calm ? 0 : s.t * 0.012)) % 1) + 1) % 1
    s.g.fillStyle = `rgb(236 232 214 / ${0.1 + rnd(i + 9) * 0.25})`
    s.g.fillRect(rnd(i + 40) * s.w, y * s.h, 2 + rnd(i), 2 + rnd(i))
  }
}
const LAMPS = [[246, 200, 72], [104, 214, 142], [228, 236, 240]]
const diver = (g: CanvasRenderingContext2D, x: number, y: number, k: number, c: number[], flip = 1) => {
  glow(g, x + 20 * k * flip, y - 14 * k, 120 * k, c, 0.55)
  g.save()
  g.translate(x, y)
  g.scale(k * flip, k)
  g.fillStyle = '#121b22'
  g.strokeStyle = rgb(c, 1, 0.6)
  g.lineWidth = 1.6
  for (const p of ['M-15 6 Q-22 38 -12 58 L12 58 Q22 38 15 6z', 'M-24 8 h9 v38 h-9z', 'M-11 56 L-15 94 L-24 104 L-6 101 L0 60z', 'M11 56 L13 92 L4 103 L23 101 L20 58z']) {
    const q = new Path2D(p)
    g.fill(q)
    g.stroke(q)
  }
  g.beginPath()
  g.arc(0, -9, 17, 0, 7)
  g.fill()
  g.stroke()
  oval(g, rgb(c, 1, 0.35), 6, -9, 8, 9)
  oval(g, rgb(c), 21, -14, 5)
  g.restore()
}
/** One length of it. It has to go on past both sides of the picture. */
const length = (s: Shot, y: number, wide: number, a: number, bend: number) => {
  const { g, w } = s
  g.save()
  g.globalAlpha = a
  for (const [k, c] of [[1, '#15160f'], [0.92, '#2c2a1c'], [0.7, '#3b3826'], [0.4, '#4b4730']] as [number, string][]) {
    g.strokeStyle = c
    g.lineWidth = wide * k
    g.beginPath()
    g.moveTo(-80, y + bend)
    g.bezierCurveTo(w * 0.3, y - bend, w * 0.7, y + bend, w + 80, y - bend)
    g.stroke()
  }
  for (let i = 0; i < 46; i++) {
    const u = i / 45
    const c = ((1 - u) ** 3 - 3 * (1 - u) ** 2 * u + 3 * (1 - u) * u * u - u ** 3) * bend
    oval(g, i % 4 ? 'rgb(18 16 11 / 0.6)' : 'rgb(190 176 122 / 0.22)', u * w, y + c + (rnd(i) - 0.5) * wide * 0.78, 5 + rnd(i + 7) * 10, 4 + rnd(i + 7) * 7)
  }
  g.restore()
}
let head: Path2D, gape: Path2D, teeth: Path2D
const eel = (s: Shot, x: number, y: number, k: number, lit: number) => {
  head ??= new Path2D(EEL.head)
  gape ??= new Path2D(EEL.gape)
  teeth ??= new Path2D(EEL.teeth)
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  if (!s.calm) g.rotate(Math.sin(s.t * 0.3) * 0.01)
  const f = g.createLinearGradient(0, -220, 0, 260)
  f.addColorStop(0, rgb([47, 43, 29], lit))
  f.addColorStop(0.5, rgb([136, 122, 80], lit))
  f.addColorStop(1, rgb([45, 40, 32], lit))
  g.fillStyle = f
  g.fill(head)
  g.save()
  g.clip(head)
  for (let i = 0; i < 130; i++) oval(g, i % 4 ? 'rgb(28 24 16 / 0.42)' : `rgb(200 184 126 / ${0.2 * lit})`, 20 + rnd(i) * 940, -250 + rnd(i + 50) * 560, 4 + rnd(i + 90) * 12, 3 + rnd(i + 90) * 8, -0.35)
  g.restore()
  g.fillStyle = '#120c0e'
  g.fill(gape)
  g.fillStyle = rgb([185, 177, 144], lit)
  g.fill(teeth)
  oval(g, '#1a1510', 98, -44, 19)
  oval(g, rgb([206, 184, 112], Math.max(0.5, lit)), 98, -44, 14)
  oval(g, '#0c0a0c', 96, -44, 8.5)
  oval(g, 'rgb(255 252 230 / 0.7)', 93, -49, 2)
  g.restore()
}
const murk = (s: Shot, x: number, y: number, r: number, a: number) => {
  for (let i = 0; i < 22; i++) {
    const q = rnd(i) * 6.28 + (s.calm ? 0 : s.t * 0.06)
    glow(s.g, x + Math.cos(q) * r * rnd(i + 4), y + Math.sin(q) * r * 0.5 * rnd(i + 8), r * 0.5, [92, 95, 104], 0.16 * a)
  }
}
const flask = (g: CanvasRenderingContext2D, x: number, y: number, k: number, full: number) => {
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  const glass = new Path2D('M-9 -44 h18 v20 q22 8 22 34 q0 28 -31 28 q-31 0 -31 -28 q0 -26 22 -34z')
  g.fillStyle = 'rgb(206 226 224 / 0.22)'
  g.fill(glass)
  g.save()
  g.clip(glass)
  g.fillStyle = '#4b4d56'
  g.fillRect(-40, 38 - full * 66, 80, 80)
  g.restore()
  g.strokeStyle = '#d8e6e2'
  g.lineWidth = 2.4
  g.stroke(glass)
  g.fillStyle = '#c9a24e'
  g.fillRect(-13, -54, 26, 12)
  g.restore()
}
const W = 452
const H = 332
/** Three people on a terrace by a lake. */
const front = (g: CanvasRenderingContext2D) => {
  g.fillStyle = '#efe6d2'
  g.fillRect(-W / 2, -H / 2, W, H)
  const x = -W / 2 + 20
  const y = -H / 2 + 20
  const w = W - 40
  const h = H - 62
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  const q = g.createLinearGradient(0, y, 0, y + h)
  q.addColorStop(0, '#e9c98f')
  q.addColorStop(0.5, '#d9a777')
  q.addColorStop(0.51, '#7e9a94')
  q.addColorStop(1, '#6b8480')
  g.fillStyle = q
  g.fillRect(x, y, w, h)
  poly(g, '#8a8668', [x, y + h * 0.5, x + w * 0.2, y + h * 0.36, x + w * 0.42, y + h * 0.47, x + w * 0.7, y + h * 0.33, x + w, y + h * 0.5])
  g.fillStyle = '#b98a5e'
  g.fillRect(x, y + h * 0.8, w, h)
  for (let i = 0; i < 12; i++) g.fillRect(x + (i * w) / 11 - 4, y + h * 0.62, 8, h * 0.2)
  g.fillRect(x, y + h * 0.6, w, 8)
  const who = (px: number, k: number, c: string, hair: string, long: boolean) => {
    const by = y + h * 1.02
    // long hair hangs behind the shoulders
    if (long) oval(g, hair, px, by - 180 * k, 40 * k, 56 * k)
    g.fillStyle = c
    g.beginPath()
    g.moveTo(px - 58 * k, by)
    g.quadraticCurveTo(px - 56 * k, by - 158 * k, px, by - 160 * k)
    g.quadraticCurveTo(px + 56 * k, by - 158 * k, px + 58 * k, by)
    g.fill()
    oval(g, '#8a5a3c', px, by - 164 * k, 12 * k, 14 * k)
    oval(g, '#9a6644', px, by - 196 * k, 27 * k, 33 * k)
    g.fillStyle = hair
    g.beginPath()
    g.ellipse(px, by - 208 * k, 30 * k, 26 * k, 0, Math.PI, 0)
    g.fill()
    oval(g, '#2a1a12', px - 9 * k, by - 196 * k, 2.6 * k)
    oval(g, '#2a1a12', px + 9 * k, by - 196 * k, 2.6 * k)
    g.strokeStyle = '#5b2f20'
    g.lineWidth = 2.4 * k
    g.beginPath()
    g.arc(px, by - 186 * k, 9 * k, 0.3, 2.84)
    g.stroke()
  }
  who(x + w * 0.27, 1.16, '#3f5668', '#1d1512', false)
  who(x + w * 0.73, 1.06, '#a8443a', '#1a120f', true)
  who(x + w * 0.5, 0.74, '#e2b34a', '#1d1512', true)
  g.restore()
}
const back = (g: CanvasRenderingContext2D, L: Shot['L'], a: number) => {
  g.fillStyle = '#e6dcc4'
  g.fillRect(-W / 2, -H / 2, W, H)
  oval(g, 'rgb(150 120 70 / 0.12)', W * 0.28, H * 0.24, 80, 60)
  g.fillStyle = '#27406b'
  g.textAlign = 'center'
  g.font = "600 46px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', 'Noteworthy', cursive"
  const ls = L === 'en' ? ['the three of us,', 'June 2002'] : ['nós três,', 'junho de 2002']
  g.save()
  g.rotate(-0.05)
  ls.forEach((l, i) => g.fillText(l, 0, -46 + i * 66))
  g.restore()
  g.globalAlpha = a
  g.fillStyle = '#7a2f1f'
  g.font = "700 28px 'Sofia Sans', sans-serif"
  g.fillText(L === 'en' ? 'His colleague wrote this.' : 'Quem escreveu foi o colega dele.', 0, H * 0.38)
  g.globalAlpha = 1
}
const cabin = (s: Shot) => {
  const { g, w, h } = s
  g.fillStyle = '#26343a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1d282d'
  for (let i = 0; i < 6; i++) g.fillRect(i * 180 - 20, 0, 8, h)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) oval(g, '#3b4c53', i * 180 + 4, 30 + j * 92, 5)
  oval(g, '#55686e', w * 0.86, h * 0.2, 92)
  oval(g, '#0b1a20', w * 0.86, h * 0.2, 70)
  glow(g, w * 0.36, h * 0.2, 460, [255, 214, 150], 0.3)
}

export const reel3000: Reel = {
  id: '3000',
  cls: 'Thaumiel',
  route: '/scp/3000',
  ink: '#2b7f7a',
  say: [
    [TX('Three people went down this line.', 'Três pessoas desceram por este cabo.'), TX('They came up with each other’s names.', 'Subiram com os nomes trocados.')],
    [TX('An eel, hundreds of kilometres of it, in the Bay of Bengal.', 'Uma moreia de centenas de quilômetros, na baía de Bengala.'), TX('Go near, and your memories stop being yours.', 'Perto dela, suas lembranças deixam de ser suas.')],
    [TX('When it has eaten, a grey fluid comes out through its skin.', 'Quando ela come, um líquido cinza sai pela pele.'), TX('The Foundation needs it to make people forget.', 'A Fundação precisa dele para fazer as pessoas esquecerem.')],
    [TX('On the submarine, the psychologist kept a photo of his wife and daughter.', 'No submarino, o psicólogo guardava uma foto da esposa e da filha.'), TX('He has never been married.', 'Ele nunca foi casado.')],
  ],
  ask: TX('Turn the photograph over', 'Vire a fotografia'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      const d = Math.max(0, span(k, 0, 0.5) - span(k, 0.62, 1) * 0.9)
      water(s, d)
      length(s, h * mix(1.5, 0.84, d), 330, Math.min(0.9, d * 1.3), 60)
      snow(s, -d * 1.4)
      g.strokeStyle = 'rgb(222 206 170 / 0.75)'
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(w * 0.5, -10)
      g.lineTo(w * 0.5, h)
      g.stroke()
      // on the way up each one carries the light that went down in another hand
      ;[0.24, 0.78, 0.58].forEach((x, i) => {
        const y = h * [0.3, 0.2, 0.44][i] + (s.calm ? 0 : Math.sin(t * 0.8 + i * 2) * 6)
        const z = LAMPS[(i + 1) % 3]
        diver(g, w * x, y, 1.4, LAMPS[i].map((v, q) => Math.round(mix(v, z[q], span(k, 0.5, 0.64)))), i === 1 ? -1 : 1)
      })
      return
    }
    if (b === 2) {
      water(s, 1)
      length(s, h * 0.95, 300, 0.4, -50)
      const x = mix(w * 0.5, w * 0.36, ease(k))
      eel(s, x, h * 0.62, 0.86, mix(0.35, 0.95, span(k, 0, 0.3)))
      murk(s, x + 210, h * 0.3, 250, span(k, 0.18, 0.5) * 1.5)
      snow(s)
      g.strokeStyle = 'rgb(222 206 170 / 0.8)'
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(w * 0.2, -10)
      g.lineTo(w * 0.2, h * 0.2)
      g.stroke()
      return flask(g, w * 0.2, h * 0.34, 1.9, span(k, 0.46, 0.92))
    }
    if (b === 3) {
      cabin(s)
      g.fillStyle = '#6b4a33'
      g.fillRect(0, h * 0.8, w, h * 0.2)
      g.fillStyle = '#573a27'
      g.fillRect(0, h * 0.8, w, 12)
      const f = span(k, 0.5, 0.62)
      const z = 1.16
      g.save()
      g.translate(w * 0.47, mix(h * 0.8 - 222 * z + 24, h * 0.8 - 196 * z + 24, f))
      g.rotate(mix(-0.02, 0.16, f))
      g.scale(z, z)
      g.shadowColor = 'rgb(0 0 0 / 0.5)'
      g.shadowBlur = 26
      g.shadowOffsetY = 12
      g.fillStyle = '#4a2f20'
      g.fillRect(-W / 2 - 24, -H / 2 - 24, W + 48, H + 48)
      g.shadowColor = 'transparent'
      front(g)
      // the glass goes
      const c = span(k, 0.6, 0.66)
      g.strokeStyle = 'rgb(255 255 255 / 0.85)'
      g.lineWidth = 2.5
      if (c) for (let i = 0; i < 9; i++) {
        const a = i * 0.7 + rnd(i) * 0.4
        g.beginPath()
        g.moveTo(W * 0.16, H * 0.2)
        g.lineTo(W * 0.16 + Math.cos(a) * 130 * c, H * 0.2 + Math.sin(a) * 90 * c)
        g.stroke()
      }
      g.restore()
      return
    }
    cabin(s)
    const a = Math.PI * ease(s.p)
    const c = Math.cos(a)
    g.save()
    g.translate(w * 0.5, h * 0.5)
    const z = 1.5 + Math.sin(a) * 0.12
    g.scale(Math.max(0.012, Math.abs(c)) * z, z)
    g.transform(1, Math.sin(a) * 0.08 * Math.sign(c || 1), 0, 1, 0, 0)
    g.shadowColor = 'rgb(0 0 0 / 0.5)'
    g.shadowBlur = 30
    g.shadowOffsetY = 14
    g.fillStyle = '#e6dcc4'
    g.fillRect(-W / 2, -H / 2, W, H)
    g.shadowColor = 'transparent'
    if (c >= 0) front(g)
    else back(g, s.L, span(s.p, 0.6, 0.74))
    g.fillStyle = `rgb(0 0 0 / ${0.28 * Math.sin(a)})`
    g.fillRect(-W / 2, -H / 2, W, H)
    g.restore()
  },
  hit: (b) => {
    if (b === 0) [0, 1.6, 3.2].forEach((at) => hush({ f: 700, to: 300, q: 1.4, dur: 0.9, vol: 0.05, at }))
    if (b === 2) note({ f: 58, to: 50, dur: 6, vol: 0.1, attack: 2 })
    if (b === 3) for (let i = 0; i < 6; i++) hush({ f: 3200 + i * 500, q: 5, dur: 0.12, vol: 0.06, at: 4.8 + i * 0.03 })
  },
  work: (p) => hush({ f: 2400 - p * 900, q: 1.4, dur: 0.05, vol: 0.05 }),
}
