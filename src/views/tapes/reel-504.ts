// The tape of SCP-504: a test filmed at high speed. The tomato changes its mind in the middle of the way.
import { hush, note } from '../../audio/sound'
import { splat } from '../pages/scp504-stage'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

/** r is its radius; `lean` lifts the green star, `long` stretches it along the way it flies. */
const fruit = (g: G, x: number, y: number, r: number, lean = 0, long = 1, rot = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.scale(long, 1 / Math.sqrt(long))
  const q = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1)
  q.addColorStop(0, '#ff8058')
  q.addColorStop(0.45, '#dc3a23')
  q.addColorStop(1, '#8f1c12')
  g.fillStyle = q
  g.beginPath()
  g.ellipse(0, 0, r * 1.07, r * 0.94, 0, 0, 7)
  g.fill()
  oval(g, 'rgb(255 255 255 / 0.5)', -r * 0.42, -r * 0.4, r * 0.2, r * 0.1, -0.6)
  g.translate(0, -r * 0.78)
  g.rotate(lean * 0.4)
  for (let i = 0; i < 6; i++) {
    const a = -2.9 + i * 0.53
    const l = r * (0.74 + (i % 2) * 0.15)
    const ex = Math.cos(a) * l
    const ey = Math.sin(a) * l * (0.3 + lean * 0.6) + r * 0.16 * (1 - lean)
    g.fillStyle = i % 2 ? '#5a9a42' : '#3c7a33'
    g.beginPath()
    g.moveTo(-r * 0.12, 0)
    g.quadraticCurveTo(ex * 0.5 - r * 0.1, ey * 0.6 - r * 0.14, ex, ey)
    g.quadraticCurveTo(ex * 0.5 + r * 0.1, ey * 0.6 + r * 0.12, r * 0.12, r * 0.04)
    g.fill()
  }
  g.strokeStyle = '#5a9a42'
  g.lineWidth = r * 0.16
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(r * 0.06, -r * 0.42)
  g.stroke()
  g.restore()
}
/** Padded wall and a bench. */
const lab = (s: Shot, m = 1) => {
  const { g, w, h } = s
  fill(s, `rgb(${206 * m} ${160 * m} ${66 * m})`)
  const q = w / 10
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 3; k++) {
        g.fillStyle = `rgb(84 50 10 / ${0.1 + k * 0.08})`
        if ((i + j) % 2) g.fillRect(i * q + (k * q) / 3 + q / 6, j * q, q / 7, q)
        else g.fillRect(i * q, j * q + (k * q) / 3 + q / 6, q, q / 7)
      }
  poly(g, '#2b4a3a', [0, h * 0.74, w, h * 0.74, w, h, 0, h])
}
const player = (g: G, x: number, y: number, u: number, t: number) => {
  g.fillStyle = '#2c3431'
  g.beginPath()
  g.roundRect(x - u, y - u * 0.86, u * 2, u * 0.86, u * 0.1)
  g.fill()
  for (const d of [-0.62, 0.62]) {
    oval(g, '#59635d', x + d * u, y - u * 0.42, u * 0.3)
    oval(g, '#1a201e', x + d * u, y - u * 0.42, u * 0.2)
    oval(g, '#59635d', x + d * u, y - u * 0.42, u * 0.08)
  }
  oval(g, '#d6d2c0', x, y - u * 0.48, u * 0.26)
  poly(g, 'rgb(255 255 255 / 0.7)', [x, y - u * 0.48, x + Math.cos(t * 5) * u * 0.25, y - u * 0.48 + Math.sin(t * 5) * u * 0.25, x + Math.cos(t * 5 + 0.5) * u * 0.25, y - u * 0.48 + Math.sin(t * 5 + 0.5) * u * 0.25])
  oval(g, '#2c3431', x, y - u * 0.48, u * 0.06)
}
/** Rings coming out of something that talks. */
const talk = (s: Shot, x: number, y: number, u: number, a: number) => {
  s.g.lineWidth = u * 0.05
  for (let i = 0; i < 3; i++) {
    const q = ((s.calm ? 0 : s.t * 0.9) + i / 3) % 1
    s.g.strokeStyle = `rgb(255 248 220 / ${a * (1 - q)})`
    s.g.beginPath()
    s.g.arc(x, y, u * (0.5 + q * 1.3), 2.6, 3.7)
    s.g.stroke()
  }
}
export const reel504: Reel = {
  id: '504',
  cls: 'Safe',
  route: '#/scp/504',
  ink: '#c8452e',
  say: [
    [TX('A tomato on a table. Nobody is laughing.', 'Um tomate na mesa. Ninguém está rindo.'), TX('Somebody is about to tell a joke.', 'Alguém vai contar uma piada.')],
    [TX('No test can tell it from any other tomato.', 'Nenhum exame separa este tomate de um comum.'), TX('A bad joke, and it leaves at 160 km/h or more.', 'Com uma piada ruim, ele parte a 160 km/h ou mais.')],
    [TX('A recording will do. They found out with a CD player.', 'Gravação também serve. Descobriram com um tocador de CD.'), TX('The CD player did not tell any more jokes.', 'O tocador de CD não contou mais nenhuma.')],
    [TX('This one could not decide if it was meant to be funny.', 'Este não conseguiu decidir se era para rir.'), TX('It went, it stopped, and it went back.', 'Ele foi, parou e voltou.')],
  ],
  ask: TX('It was a bad one. Hold your laugh', 'Essa foi ruim. Prenda o riso'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      lab(s, mix(0.62, 0.9, k))
      poly(g, '#ab7d49', [0, h * 0.72, w, h * 0.72, w, h, 0, h])
      poly(g, '#8f6538', [0, h * 0.72, w, h * 0.72, w, h * 0.75, 0, h * 0.75])
      glow(g, w * 0.5, h * 0.45, w * 0.44, [255, 240, 190], 0.5)
      oval(g, 'rgb(30 14 4 / 0.4)', w * 0.52, h * 0.765, w * 0.15, h * 0.03)
      // the star turns towards whoever cleared their throat
      fruit(g, w * 0.5, h * 0.6, h * mix(0.15, 0.18, ease(k)), span(k, 0.62, 0.8))
    } else if (b === 2) {
      lab(s)
      const u = w * 0.13
      const hit = k > 0.5
      const x = w * 0.72
      const y = h * 0.76
      poly(g, '#ab7d49', [0, h * 0.76, w, h * 0.76, w, h, 0, h])
      if (hit) splat(g, x + u * 0.2, y - u * 1.6, u * 1.05, 5, span(k, 0.5, 0.95))
      if (!hit) player(g, x, y, u, s.calm ? 0 : t), talk(s, x - u * 0.62, y - u * 0.42, u, 0.8)
      else {
        // on its side, in more than one piece
        g.save()
        g.translate(x + u * 0.7, y)
        g.rotate(mix(0, 0.9, span(k, 0.5, 0.56)))
        g.translate(-u * 0.7, 0)
        player(g, 0, 0, u, 0)
        for (let i = 0; i < 9; i++) oval(g, i % 2 ? '#c23620' : '#e4512f', -u * 0.9 + rnd(i) * u * 1.4, -u * (0.1 + rnd(i + 9) * 0.7), u * (0.04 + rnd(i + 4) * 0.11))
        g.restore()
        oval(g, '#d6d2c0', w * 0.44, h * 0.9, u * 0.3, u * 0.1, 0.2)
      }
      const f = span(k, 0.46, 0.5)
      if (!hit) {
        const lean = span(k, 0.16, 0.3)
        const jig = s.calm ? 0 : Math.sin(t * 40) * lean * 3
        if (f > 0) poly(g, 'rgb(220 58 35 / 0.5)', [w * 0.2, h * 0.69, mix(w * 0.2, x - u, f), h * 0.62, mix(w * 0.2, x - u, f), h * 0.76])
        fruit(g, mix(w * 0.2, x - u, f) + jig, h * 0.69, h * 0.075, lean, 1 + f * 0.6)
      }
    } else if (b === 3) {
      // high-speed film: a ruler behind, and very little happening for a long time
      fill(s, '#233a30')
      g.fillStyle = '#efe6cc'
      g.fillRect(0, h * 0.7, w, h * 0.09)
      g.fillStyle = '#33261a'
      for (let i = 0; i < 41; i++) g.fillRect((i * w) / 40, h * 0.7, 3, h * (i % 5 ? 0.025 : 0.05))
      const go = [0, 0.42, 0.45, 0.62, 0.64, 0.34, 0.33]
      const when = [0, 0.14, 0.34, 0.4, 0.56, 0.84, 1]
      const place = (q: number) => {
        for (let i = 1; i < when.length; i++) if (q <= when[i]) return mix(go[i - 1], go[i], ease((q - when[i - 1]) / (when[i] - when[i - 1])))
        return go[6]
      }
      const X = (q: number) => w * mix(0.14, 1.1, place(q))
      const back = span(k, 0.56, 0.64)
      for (let i = 7; i > 0; i--) {
        const q = Math.max(0, k - i * 0.02)
        g.globalAlpha = 0.15 * (1 - i / 8)
        fruit(g, X(q), h * 0.44, h * 0.13, 0.5)
      }
      g.globalAlpha = 1
      const v = Math.abs(X(k) - X(Math.max(0, k - 0.01))) / w
      const doubt = v < 0.004 ? 1 : 0
      fruit(g, X(k), h * 0.44 + (s.calm ? 0 : Math.sin(t * 3) * 4 * doubt), h * 0.13, back, 1 + Math.min(0.3, v * 9), mix(0.12, -0.5, back))
    } else {
      // very close. It is deciding
      const p = ease(s.p)
      lab(s, mix(0.5, 1, p))
      poly(g, '#e9e6d6', [w * 0.12, h * 0.84, w * 0.88, h * 0.84, w * 0.94, h, w * 0.06, h])
      poly(g, '#c23620', [w * 0.3, h * 0.88, w * 0.7, h * 0.88, w * 0.71, h * 0.9, w * 0.29, h * 0.9])
      const j = s.calm ? 0 : (1 - p) * (s.hold ? 5 : 11)
      oval(g, 'rgb(40 30 14 / 0.35)', w * 0.52, h * 0.87, h * 0.32, h * 0.035)
      fruit(g, w * 0.5 + Math.sin(t * 57) * j, h * 0.56 + Math.cos(t * 49) * j * 0.4, h * 0.31, 1 - p, 1, Math.sin(t * 31) * (s.calm ? 0 : 0.03 * (1 - p)))
      glow(g, w * 0.4, h * 0.3, w * 0.4, [255, 240, 190], p * 0.35)
    }
    dark(s, w * 0.5, h * 0.52, w * 0.9, 0.55)
  },
  hit: (b) => {
    if (b === 0) note({ f: 150, to: 120, dur: 0.18, vol: 0.03, at: 4.2, type: 'triangle' }), note({ f: 170, to: 130, dur: 0.14, vol: 0.03, at: 4.5, type: 'triangle' })
    if (b === 2) hush({ f: 800, to: 220, q: 0.8, dur: 0.18, vol: 0.1, at: 4 })
    if (b === 3) for (const [at, to] of [[0.3, 1400], [3, 1500], [4.8, 300]]) hush({ f: 500, to, q: 1.4, dur: 0.5, vol: 0.05, at, attack: 0.1 })
  },
  work: (p) => note({ f: 210 - p * 90, dur: 0.12, vol: 0.02 * (1 - p) + 0.004, type: 'triangle' }),
}
