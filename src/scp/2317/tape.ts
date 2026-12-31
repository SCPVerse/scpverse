// SCP-2317: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, fill, mix, ease, oval, dark, type Shot, rnd, span, poly, glow, rgb } from '../../views/tapes/kit'
import { note, hush } from '../../audio/sound'

type G = CanvasRenderingContext2D
const boom = () => note({ f: 52, to: 28, dur: 2, vol: 0.2, attack: 0.03 })
const salt = (s: Shot) => {
  const { g, w, h } = s
  const q = g.createLinearGradient(0, 0, 0, h)
  q.addColorStop(0, '#c99f84')
  q.addColorStop(0.55, '#fbf1e2')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#f2e8d9'
  g.fillRect(0, h * 0.56, w, h)
  g.strokeStyle = 'rgb(150 125 100 / 0.3)'
  g.lineWidth = 2
  for (let i = 0; i < 26; i++) {
    const y = h * (0.57 + rnd(i) ** 2 * 0.42)
    const x = rnd(i + 40) * w
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + w * 0.05, y + h * 0.012)
    g.lineTo(x + w * 0.03, y + h * 0.04)
    g.stroke()
  }
}
const pillars = (s: Shot, z: number) => {
  const { g, w, h } = s
  const ps = Array.from({ length: 7 }, (_, i) => ({ x: Math.cos(3.4 + i * 0.8976), y: Math.sin(3.4 + i * 0.8976) })).sort((a, b) => a.y - b.y)
  for (const p of ps) {
    const k = (1 + p.y * 0.28) * z
    const x = w * 0.5 + p.x * w * 0.3 * z
    const y = h * 0.68 + p.y * h * 0.09 * z
    const pw = h * 0.055 * k
    oval(g, 'rgb(120 90 70 / 0.35)', x + pw * 1.4, y, pw * 2, pw * 0.25)
    const q = g.createLinearGradient(x - pw / 2, 0, x + pw / 2, 0)
    q.addColorStop(0, '#fffaf0')
    q.addColorStop(1, '#a89a8b')
    g.fillStyle = q
    g.fillRect(x - pw / 2, y - h * 0.4 * k, pw, h * 0.4 * k)
    g.fillStyle = '#e9e0d3'
    g.fillRect(x - pw * 0.7, y - h * 0.42 * k, pw * 1.4, h * 0.03 * k)
  }
}
const links = (g: G, x: number, y0: number, x1: number, y1: number, u: number, m: number) => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x, y1 - y0) / (u * 1.5)))
  g.strokeStyle = rgb([200, 184, 166], m)
  g.lineWidth = u * 0.3
  const a = Math.atan2(y1 - y0, x1 - x)
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n
    g.beginPath()
    g.ellipse(x + (x1 - x) * k, y0 + (y1 - y0) * k, u, i % 2 ? u * 0.22 : u * 0.6, a, 0, 7)
    g.stroke()
  }
}
const horn = (g: G, x: number, y: number, a: number, l: number, w: number, d: number, k: number) => {
  if (!d) return
  const nx = x + Math.cos(a) * l
  const ny = y + Math.sin(a) * l
  g.lineWidth = w
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(nx, ny)
  g.stroke()
  horn(g, nx, ny, a - 0.4 + (rnd(k) - 0.5) * 0.3, l * 0.78, w * 0.66, d - 1, k * 2 + 1)
  horn(g, nx, ny, a + 0.46, l * 0.7, w * 0.6, d - 1, k * 2 + 2)
}
/** The one below. `eye` opens its eyes. */
const it = (s: Shot, y: number, u: number, eye: number, m = 1) => {
  const { g, w } = s
  const x = w * 0.5
  g.strokeStyle = rgb([34, 5, 7], m)
  g.lineCap = 'round'
  horn(g, x - u * 0.1, y - u * 0.16, -2.15, u * 0.2, u * 0.05, 5, 3)
  horn(g, x + u * 0.1, y - u * 0.16, -0.99, u * 0.2, u * 0.05, 5, 40)
  g.fillStyle = rgb([48, 7, 9], m)
  g.beginPath()
  g.moveTo(x - u * 0.2, y + u * 0.14)
  g.bezierCurveTo(x - u * 0.6, y + u * 0.18, x - u * 0.85, y + u * 0.5, x - u * 0.9, y + u * 1.2)
  g.lineTo(x + u * 0.9, y + u * 1.2)
  g.bezierCurveTo(x + u * 0.85, y + u * 0.5, x + u * 0.6, y + u * 0.18, x + u * 0.2, y + u * 0.14)
  g.fill()
  oval(g, rgb([60, 9, 11], m), x, y, u * 0.19, u * 0.23)
  poly(g, rgb([12, 2, 3], m), [x - u * 0.12, y + u * 0.13, x - u * 0.07, y + u * 0.3, x, y + u * 0.36, x + u * 0.07, y + u * 0.3, x + u * 0.12, y + u * 0.13])
  for (let i = 0; i < 7; i++) poly(g, rgb([232, 220, 200], m), [x - u * 0.11 + i * u * 0.032, y + u * 0.13, x - u * 0.095 + i * u * 0.032, y + u * 0.2, x - u * 0.08 + i * u * 0.032, y + u * 0.13])
  for (const d of [-1, 1]) oval(g, rgb([255, 210, 122], m), x + d * u * 0.08, y - u * 0.02, u * 0.05, u * (0.004 + 0.03 * eye))
}
const cave = (s: Shot) => {
  fill(s, '#1a0405')
  glow(s.g, s.w * 0.5, s.h * 0.75, s.w * 0.7, [150, 26, 22], 0.9)
}
export const tape: Reel = {
  id: '2317',
  cls: 'Keter',
  route: '/scp/2317',
  ink: '#a81f17',
  say: [
    [TX('A basement door.', 'Uma porta de porão.'), TX('That is all your badge lets you read.', 'É só isso que o seu crachá deixa ler.')],
    [TX('The same file, for six levels.', 'A mesma ficha, para seis níveis.'), TX('Each one corrects the one below.', 'Cada um corrige o de baixo.')],
    [TX('Level 2: a salt desert, seven pillars.', 'Nível 2: um deserto de sal, sete pilares.'), TX('Level 3: holy water, a knife, and one step erased.', 'Nível 3: água benta, uma faca e uma etapa apagada.')],
    [TX('Level 4: what the pillars hold.', 'Nível 4: o que os pilares seguram.'), TX('Seven chains. Six are broken.', 'Sete correntes. Seis se partiram.')],
  ],
  ask: TX('Hold the last chain', 'Segure a última corrente'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#8d908b')
      g.fillStyle = '#646862'
      g.fillRect(0, h * 0.86, w, h)
      const u = h * mix(0.62, 0.9, ease(k))
      const y = h * 0.86 + (u - h * 0.62) * 0.3
      g.fillStyle = '#3c2114'
      g.fillRect(w * 0.5 - u * 0.31, y - u * 1.06, u * 0.62, u * 1.06)
      g.fillStyle = '#7a4a2b'
      g.fillRect(w * 0.5 - u * 0.25, y - u, u * 0.5, u)
      g.fillStyle = '#613720'
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.fillRect(w * 0.5 - u * 0.2 + i * u * 0.22, y - u * 0.93 + j * u * 0.44, u * 0.17, u * 0.36)
      oval(g, '#e0bb62', w * 0.5 + u * 0.21, y - u * 0.5, u * 0.022)
      // light under the door
      g.fillStyle = `rgb(255 244 224 / ${0.4 + k * 0.6})`
      g.fillRect(w * 0.5 - u * 0.25, y - u * 0.012, u * 0.5, u * 0.014)
      return dark(s, w * 0.5, h * 0.5, w * 0.6, 0.86)
    }
    if (b === 2) {
      salt(s)
      pillars(s, mix(0.8, 1.15, k))
      const p = span(k, 0.45, 0.6)
      if (p)
        for (const [i, [a, c]] of ([[3.6, '#23262b'], [5.9, '#23262b'], [4.7, '#f7f1e6'], [1.5, '#d9641e']] as [number, string][]).entries()) {
          const an = a + (s.calm ? 0 : t * 0.16)
          const x = w * 0.5 + Math.cos(an) * w * 0.15
          const y = h * 0.74 + Math.sin(an) * h * 0.05
          g.globalAlpha = p
          poly(g, c, [x - h * 0.02, y - h * 0.09, x + h * 0.02, y - h * 0.09, x + h * 0.026, y, x - h * 0.026, y])
          oval(g, '#6b402a', x, y - h * 0.108 - i * 0, h * 0.017)
          g.globalAlpha = 1
        }
      return dark(s, w * 0.5, h * 0.5, w * 0.8, 0.5)
    }
    if (b === 3) {
      cave(s)
      const d = ease(k * 1.1)
      const u = h * 1.05
      const y = h * mix(1.5, 0.62, d)
      it(s, y, u, 0)
      const top = y - h * 0.86
      g.fillStyle = '#3f201b'
      g.fillRect(0, top - h * 2, w, h * 2)
      for (let i = 0; i < 7; i++) {
        const x = w * (0.1 + i * 0.133)
        g.fillStyle = '#d8ccbc'
        g.fillRect(x - h * 0.03, top - h, h * 0.06, h * 1.03)
        if (i === 5) links(g, x, top + h * 0.05, w * 0.64, y + h * 0.24, h * 0.022, 1)
        else links(g, x, top + h * 0.05, x + h * 0.02 + (s.calm ? 0 : Math.sin(t + i) * h * 0.012), top + h * (0.16 + rnd(i) * 0.16), h * 0.022, 0.7)
      }
      return dark(s, w * 0.5, h * 0.55, w * 0.75, 0.7)
    }
    cave(s)
    const shake = s.calm ? 0 : (1 - s.p) * Math.sin(s.s * 46) * h * 0.006
    it(s, h * 0.66, h * 1.15, ease(1 - s.p * 1.6))
    links(g, w * 0.5 + shake, -h * 0.05, w * 0.5 + shake * 2, h * 1.05, h * mix(0.07, 0.09, s.p), 1.1)
    if (s.hold) glow(g, w * 0.5, h * 0.5, h * 0.5, [255, 200, 140], 0.2 + s.p * 0.3)
  },
  hit: (b) => {
    if (b === 3) {
      note({ f: 40, to: 26, dur: 6, vol: 0.24, attack: 1.4 })
      for (let i = 0; i < 6; i++) hush({ f: 1900 - i * 160, q: 14, dur: 0.5, vol: 0.13, at: 1 + i * 0.7 })
    } else if (b === 2) hush({ f: 500, to: 1200, q: 0.6, dur: 6, vol: 0.2, attack: 1.4 })
    else boom()
  },
  work: (p) => hush({ f: 1700 - p * 800, q: 14, dur: 0.24, vol: 0.12 }),
}
