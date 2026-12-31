// SCP-426: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, fill, ease, oval, mix, rnd, poly, glow, span, dark } from '../../views/tapes/kit'
import { note } from '../../audio/sound'

const boom = () => note({ f: 58, to: 33, dur: 1.6, vol: 0.2, attack: 0.03 })
const toaster = (g: CanvasRenderingContext2D, x: number, y: number, u: number, press = 0, hot = 0) => {
  const q = g.createLinearGradient(0, y - u * 0.62, 0, y)
  for (const [a, c] of [[0, '#fbfdfd'], [0.24, '#cfd8da'], [0.45, '#f5f8f8'], [0.53, '#5d6b70'], [0.65, '#aebabd'], [1, '#e8eeee']] as const) q.addColorStop(a, c)
  g.fillStyle = q
  g.beginPath()
  g.moveTo(x - u * 0.5, y)
  g.quadraticCurveTo(x - u * 0.54, y - u * 0.6, x - u * 0.26, y - u * 0.62)
  g.lineTo(x + u * 0.26, y - u * 0.62)
  g.quadraticCurveTo(x + u * 0.54, y - u * 0.6, x + u * 0.5, y)
  g.fill()
  g.fillStyle = '#23201d'
  g.fillRect(x - u * 0.5, y - u * 0.11, u, u * 0.11)
  g.fillRect(x + u * 0.49, y - u * 0.46, u * 0.03, u * 0.34)
  oval(g, '#17110d', x, y - u * 0.62, u * 0.27, u * 0.022)
  if (hot) oval(g, `rgb(255 122 28 / ${hot})`, x, y - u * 0.62, u * 0.25, u * 0.014)
  g.fillStyle = '#d32f1e'
  g.fillRect(x + u * 0.47, y - u * (0.46 - press * 0.26), u * 0.13, u * 0.05)
  oval(g, '#d32f1e', x, y - u * 0.32, u * 0.17, u * 0.09)
}
const bread = (g: CanvasRenderingContext2D, x: number, y: number, u: number, r = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = '#8a4a16'
  g.beginPath()
  g.roundRect(-u / 2, -u * 0.95, u, u, [u * 0.26, u * 0.26, u * 0.04, u * 0.04])
  g.fill()
  g.fillStyle = '#eab765'
  g.beginPath()
  g.roundRect(-u * 0.44, -u * 0.89, u * 0.88, u * 0.89, [u * 0.22, u * 0.22, 0, 0])
  g.fill()
  g.restore()
}
const kitchen = (s: Shot, z = 0) => {
  const { g, w, h } = s
  fill(s, '#f6c94b')
  g.strokeStyle = '#e5b22e'
  g.lineWidth = 4
  g.beginPath()
  for (let i = -8; i < 9; i++) {
    const x = w / 2 + i * h * 0.16 * (1 + z)
    g.moveTo(x, 0)
    g.lineTo(x, h)
    g.moveTo(0, h * 0.7 + i * h * 0.16 * (1 + z))
    g.lineTo(w, h * 0.7 + i * h * 0.16 * (1 + z))
  }
  g.stroke()
  g.fillStyle = '#2a8f83'
  g.fillRect(0, h * 0.78, w, h * 0.03)
  g.fillStyle = '#1f7067'
  g.fillRect(0, h * 0.81, w, h)
}
export const tape: Reel = {
  id: '426',
  cls: 'Euclid',
  route: '/scp/426',
  ink: '#d32f1e',
  say: [
    [TX('Hello. I am SCP-426.', 'Olá. Eu sou o SCP-426.'), TX('I am a toaster.', 'Eu sou uma torradeira.')],
    [TX('Nobody can speak of me except as “I”.', 'Ninguém consegue falar de mim sem dizer “eu”.'), TX('You will not notice when you start.', 'Você não vai notar quando começar.')],
    [TX('A family got me as a wedding present.', 'Uma família me ganhou de presente de casamento.'), TX('For two months, we were very happy.', 'Por dois meses, nós fomos muito felizes.')],
    [TX('Then each of them tried to do what I do.', 'Aí cada um tentou fazer o que eu faço.'), TX('Three died trying.', 'Três morreram tentando.')],
  ],
  ask: TX('Hold my lever down', 'Segure minha alavanca'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      kitchen(s)
      const j = ease(k * 3)
      const up = k > 0.5 ? Math.max(0, Math.sin(Math.min(1, (k - 0.5) * 5) * 2)) : 0
      if (up) bread(g, w * 0.5, h * (0.42 - up * 0.1), h * 0.26)
      return toaster(g, w * 0.5, h * mix(1.3, 0.88, j), h * 0.78, k < 0.5 ? 1 : 0, k < 0.5 ? 0.9 : 0)
    }
    if (b === 2) {
      kitchen(s, 0.2)
      const n = Math.min(5, 1 + Math.floor(k * 5))
      for (let i = 0; i < n; i++) bread(g, w * (0.12 + i * 0.068), h * 0.93 - i * 3, h * 0.2, (rnd(i) - 0.5) * 0.3)
      toaster(g, w * 0.7, h * 0.94, h * 0.6)
      // the bow from the wedding paper is still on
      const y = h * 0.565
      poly(g, '#fff8e6', [w * 0.7, y, w * 0.6, y - h * 0.07, w * 0.6, y + h * 0.05])
      poly(g, '#fff8e6', [w * 0.7, y, w * 0.8, y - h * 0.07, w * 0.8, y + h * 0.05])
      return oval(g, '#e9dcb8', w * 0.7, y, h * 0.03)
    }
    if (b === 3) {
      // evening. Three people at the table, and what they think they are
      fill(s, '#3b1d12')
      glow(g, w * 0.5, h * 0.1, h * 0.9, [255, 170, 70], 0.5)
      for (let i = 0; i < 3; i++) {
        const x = w * (0.23 + i * 0.27)
        const q = span(k, 0.3 + i * 0.12, 0.5 + i * 0.12)
        poly(g, '#140a07', [x - h * 0.13, h * 0.8, x - h * 0.1, h * 0.52, x + h * 0.1, h * 0.52, x + h * 0.13, h * 0.8])
        oval(g, '#140a07', x, h * 0.43, h * 0.07, h * 0.085)
        if (q) {
          g.globalAlpha = q
          toaster(g, x, h * 0.8, h * 0.33, 1, 0.6 + Math.sin(t * 2 + i) * 0.2)
          g.globalAlpha = 1
        }
      }
      g.fillStyle = '#6d3518'
      g.fillRect(0, h * 0.79, w, h * 0.21)
      return dark(s, w * 0.5, h * 0.55, w * 0.75, 0.8)
    }
    kitchen(s, 0.5)
    toaster(g, w * 0.46, h * 1.02, h * 1.15, ease(s.p * 3), s.p)
  },
  hit: (b) => {
    if (b === 3) return boom()
    note({ f: 1180, dur: 0.9, vol: 0.08, type: 'triangle' })
  },
  work: (p) => note({ f: 60 + p * 40, dur: 0.2, vol: 0.06, type: 'sawtooth' }),
}
