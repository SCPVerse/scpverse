// The tape of SCP-2000: a camera at a ranger station that recorded the same morning more than once.
// Your part is to rub the frost off the lens, and find that other hands have wiped it before.
import { hush, note } from '../../audio/sound'
import { ease, fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const pine = (g: CanvasRenderingContext2D, x: number, y: number, k: number, c: string) => {
  g.fillStyle = '#5b3728'
  g.fillRect(x - 4 * k, y - 50 * k, 8 * k, 50 * k)
  for (let i = 0; i < 5; i++) poly(g, c, [x - (44 - i * 8) * k, y - (28 + i * 32) * k, x, y - (86 + i * 32) * k, x + (44 - i * 8) * k, y - (28 + i * 32) * k])
}
const outside = (s: Shot, open: boolean, tree: number) => {
  const { g, w, h, t, calm } = s
  fill(s, '#b9d3cb')
  poly(g, '#8fafa6', [0, h * 0.52, w * 0.2, h * 0.34, w * 0.36, h * 0.48, w * 0.6, h * 0.28, w * 0.84, h * 0.46, w, h * 0.36, w, h, 0, h])
  poly(g, '#ded0a6', [0, h * 0.74, w, h * 0.7, w, h, 0, h])
  const k = h / 420
  for (const [x, z] of [[0.06, 1], [0.92, 1.2]]) pine(g, w * x, h * 0.75, z * k, '#4a7a5f')
  const x = w * 0.62, b = h * 0.8
  g.fillStyle = '#7c4c34'
  g.fillRect(x - 110 * k, b - 130 * k, 220 * k, 130 * k)
  g.fillStyle = 'rgb(35 18 10 / 0.3)'
  for (let i = 1; i < 8; i++) g.fillRect(x - 110 * k, b - 130 * k + i * 16 * k, 220 * k, 2 * k)
  poly(g, '#3d6050', [x - 136 * k, b - 122 * k, x - 80 * k, b - 188 * k, x + 80 * k, b - 188 * k, x + 136 * k, b - 122 * k])
  g.fillStyle = open ? '#fff0bd' : '#466b58'
  g.fillRect(x - 34 * k, b - 108 * k, 58 * k, 108 * k)
  if (tree > 0) pine(g, w * 0.3, h * 0.82, tree * k, '#5b8f6c')
  for (let i = 0; i < 6; i++) {
    const q = calm ? i / 6 : (t * 0.12 + i / 6) % 1
    oval(g, `rgb(255 255 255 / ${0.42 * (1 - q)})`, w * (0.13 + q * 0.06), h * (0.74 - q * 0.5), h * (0.03 + q * 0.09))
  }
}
const slab = (s: Shot, r: number, year: number, x = s.w / 2, y = s.h * 0.52) => {
  const { g } = s
  oval(g, '#6d4230', x, y, r * 1.06)
  oval(g, '#f3d6a2', x, y, r)
  oval(g, '#dca866', x, y, r * 0.6)
  oval(g, '#b9713c', x, y, r * 0.2)
  g.strokeStyle = 'rgb(140 78 38 / 0.6)'
  g.lineWidth = Math.max(1, r * 0.006)
  for (let i = 1; i < 26; i++) {
    g.beginPath()
    g.ellipse(x, y, r * ((i + rnd(i) * 0.7) / 26.5), r * ((i + rnd(i) * 0.7) / 26.5) * 0.985, 0, 0, 7)
    g.stroke()
  }
  if (!year) return
  g.strokeStyle = '#c4851a'
  g.lineWidth = r * 0.024
  g.beginPath()
  g.arc(x, y, r * year, 0, 7)
  g.stroke()
}
export const tape: Reel = {
  id: '2000',
  cls: 'Thaumiel',
  route: '/scp/2000',
  ink: '#c4851a',
  say: [
    [TX('A closed ranger station.', 'Um posto da guarda desativado.'), TX('The door has just unlocked itself.', 'A porta acaba de destravar sozinha.')],
    [TX('Under it, machines that can put mankind back.', 'Embaixo dele, máquinas que refazem a humanidade.'), TX('One living person is enough to start them.', 'Basta uma pessoa viva para ligar.')],
    [TX('Somebody chooses the year.', 'Uma pessoa escolhe o ano.'), TX('The trees are made to agree.', 'As árvores são arrumadas para concordar.')],
    [TX('The same camera. The same morning.', 'A mesma câmera. A mesma manhã.'), TX('Look at the tree.', 'Repare na árvore.')],
  ],
  ask: TX('Rub the lens clean', 'Limpe a lente'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, p, calm } = s
    if (b === 0) outside(s, k > 0.55, 0.95)
    else if (b === 2) {
      fill(s, '#a9bfa6')
      const r = h * 0.4
      const cut = mix(1, 0.72, span(k, 0.1, 0.5))
      slab(s, r, cut)
      if (k > 0.55) {
        // what is outside the line goes away
        const q = span(k, 0.55, 0.95)
        g.strokeStyle = '#a9bfa6'
        g.lineWidth = r * 0.36
        g.beginPath()
        g.arc(w / 2, h * 0.52, r * (0.735 + 0.18), -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2)
        g.stroke()
      }
    } else if (b === 3) {
      // three mornings on one tape: only the tree has a different age
      const n = Math.min(2, Math.floor(k * 3))
      const q = k * 3 - n
      outside(s, q > 0.5, [1.5, 0.5, 1][n])
      const a = calm ? 0 : Math.max(0, 1 - q * 5, (q - 0.86) * 7) * (n === 2 && q > 0.5 ? 0 : 1)
      if (a > 0) fillA(s, a)
    } else {
      outside(s, true, 1)
      const q = ease(p)
      g.fillStyle = `rgb(240 247 243 / ${0.94 * (1 - q)})`
      g.fillRect(0, 0, w, h)
      // the glass keeps the marks of whoever wiped it before, each from another side
      g.lineCap = 'round'
      g.globalAlpha = 0.15 + 0.85 * q
      for (const [x, y, from, r] of [[0.12, 1.05, -1.35, 0.62], [0.95, 0.98, -2.75, 0.55], [0.5, -0.2, 0.75, 0.78], [0.7, 1.25, -2.2, 0.86]]) for (let i = 0; i < 5; i++) {
        g.strokeStyle = `rgb(255 255 255 / ${0.62 - i * 0.07})`
        g.lineWidth = h * (0.012 - i * 0.0014)
        g.beginPath()
        g.arc(w * x, h * y, h * (r + i * 0.034), from + rnd(i + r * 9) * 0.12, from + 0.95 + rnd(i + r * 5) * 0.2)
        g.stroke()
      }
      g.globalAlpha = 1
    }
  },
  hit: (b) => {
    if (b === 0) note({ f: 520, to: 180, type: 'triangle', dur: 0.12, vol: 0.05, at: 1.6 })
    if (b === 2) for (let i = 0; i < 7; i++) hush({ f: 1700, to: 800, q: 0.8, dur: 0.14, vol: 0.04, at: 1.6 + i * 0.22 })
    if (b === 3) for (let i = 0; i < 3; i++) hush({ f: 700, to: 300, q: 1, dur: 0.6, vol: 0.05, at: i * 1.7, attack: 0.1 })
  },
  work: () => { if (Math.random() < 0.1) hush({ f: 2200, q: 1, dur: 0.08, vol: 0.025 }) },
}
const fillA = (s: Shot, a: number) => { s.g.fillStyle = `rgb(245 250 247 / ${Math.min(1, a)})`; s.g.fillRect(0, 0, s.w, s.h) }
