// SCP-294: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, fill, rgb, mix, ease, glow, dark, span, poly, oval } from '../../views/tapes/kit'
import { hush, note } from '../../audio/sound'

type G = CanvasRenderingContext2D
const boom = () => note({ f: 60, to: 34, dur: 1.6, vol: 0.18, attack: 0.03 })
/** Paper cup from slightly above, y is the base. */
const cup = (g: G, x: number, y: number, u: number, liquid = '', k = 1, m = 1) => {
  poly(g, rgb([246, 238, 224], m), [x - u * 0.5, y - u, x + u * 0.5, y - u, x + u * 0.36, y, x - u * 0.36, y])
  oval(g, rgb([246, 238, 224], m), x, y, u * 0.36, u * 0.09)
  poly(g, rgb([140, 28, 43], m), [x - u * 0.45, y - u * 0.66, x + u * 0.45, y - u * 0.66, x + u * 0.41, y - u * 0.36, x - u * 0.41, y - u * 0.36])
  oval(g, rgb([255, 250, 240], m), x, y - u, u * 0.5, u * 0.16)
  oval(g, rgb([176, 162, 140], m), x, y - u, u * 0.45, u * 0.13)
  if (!liquid || k <= 0) return
  g.save()
  g.beginPath()
  g.ellipse(x, y - u, u * 0.45, u * 0.13, 0, 0, 7)
  g.clip()
  oval(g, liquid, x, y - u + u * 0.2 * (1 - k), u * 0.44, u * 0.12)
  g.restore()
}
const machine = (s: Shot, x: number, y: number, u: number, text: string, m = 1) => {
  const { g } = s
  g.fillStyle = rgb([128, 26, 40], m)
  g.fillRect(x - u * 0.34, y - u, u * 0.68, u)
  g.fillStyle = rgb([84, 14, 24], m)
  g.fillRect(x + u * 0.28, y - u, u * 0.06, u)
  g.fillStyle = '#120507'
  g.fillRect(x - u * 0.28, y - u * 0.93, u * 0.5, u * 0.12)
  g.fillStyle = '#ff7a4a'
  g.font = `700 ${u * 0.052}px 'Martian Mono', monospace`
  g.fillText(text, x - u * 0.255, y - u * 0.85)
  g.fillStyle = rgb([236, 226, 205], m)
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - (r === 3 ? 2 : 0); i++) g.fillRect(x - u * 0.28 + i * u * 0.056 + (r === 3 ? u * 0.05 : 0), y - u * 0.77 + r * u * 0.062, u * 0.046, u * 0.048)
  g.fillStyle = rgb([44, 8, 14], m)
  g.fillRect(x - u * 0.2, y - u * 0.46, u * 0.34, u * 0.34)
}
const pour = (s: Shot, c: string, x: number, y0: number, y1: number, w: number) => {
  s.g.fillStyle = c
  s.g.fillRect(x - w / 2, y0, w, y1 - y0)
}
const break_ = (s: Shot, m = 1) => {
  const { g, w, h } = s
  fill(s, rgb([29, 110, 112], m))
  g.strokeStyle = `rgb(255 255 255 / ${0.1 * m})`
  g.lineWidth = 2
  for (let i = 1; i < 12; i++) {
    g.beginPath()
    g.moveTo((i * w) / 12, 0)
    g.lineTo((i * w) / 12, h)
    g.moveTo(0, (i * w) / 12)
    g.lineTo(w, (i * w) / 12)
    g.stroke()
  }
}
const steam = (s: Shot, x: number, y: number, u: number, c = [255, 255, 255]) => {
  for (let i = 0; i < 8; i++) {
    const k = ((s.calm ? 0.4 : s.t * 0.3) + i / 8) % 1
    glow(s.g, x + Math.sin(i * 4 + k * 5) * u * 0.2, y - k * u * 0.9, u * (0.14 + k * 0.2), c, 0.26 * Math.sin(k * Math.PI))
  }
}
export const tape: Reel = {
  id: '294',
  cls: 'Euclid',
  route: '/scp/294',
  ink: '#8c1c2b',
  say: [
    [TX('It was put here to save money on coffee.', 'Botaram aqui para economizar no café.'), TX('It pours anything.', 'Ela serve qualquer coisa.')],
    [TX('Type a liquid. Fifty cents.', 'Digite um líquido. Cinquenta centavos.'), TX('A solid gives “out of range”.', 'Sólido dá “fora de alcance”.')],
    [TX('Coffee. Gold.', 'Café. Ouro.'), TX('The liquid has to come from somewhere.', 'O líquido tem que vir de algum lugar.')],
    [TX('Agent Joseph asked for a cup of Joe.', 'O agente Joseph pediu um copo de Joe.'), TX('That is slang for coffee. The machine did not know.', 'É uma gíria para café. A máquina não sabia.')],
  ],
  ask: TX('Hold to fill the cup', 'Segure para encher o copo'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, L } = s
    if (b === 0) {
      break_(s, 0.6)
      machine(s, w * 0.5, h * mix(1.02, 1.3, ease(k)), h * mix(0.86, 1.25, ease(k)), L === 'en' ? 'TYPE A LIQUID' : 'DIGITE...')
      glow(g, w * 0.5, h * 0.2, w * 0.4, [255, 240, 214], 0.2)
      return dark(s, w * 0.5, h * 0.5, w * 0.6, 0.86)
    }
    if (b === 2) {
      break_(s)
      const second = k > 0.45
      const q = second ? span(k, 0.5, 0.85) : span(k, 0.05, 0.35)
      const c = second ? '#ffd04a' : '#2a160c'
      const y = h * 0.82
      const u = h * 0.5
      cup(g, w * 0.5, y, u, c, q)
      if (q > 0 && q < 0.98) pour(s, c, w * 0.5, 0, y - u + u * 0.12, h * 0.022)
      if (second) glow(g, w * 0.5, y - u, w * 0.36, [255, 150, 40], q * 0.5)
      return steam(s, w * 0.5, y - u, u, second ? [255, 210, 130] : [255, 255, 255])
    }
    if (b === 3) {
      if (k < 0.45) {
        break_(s, 0.8)
        machine(s, w * 0.5, h * 1.5, h * 1.55, (L === 'en' ? 'A CUP OF JOE' : 'COPO DE JOE').slice(0, Math.floor(k * 34)))
        return dark(s, w * 0.5, h * 0.3, w * 0.6, 0.8)
      }
      break_(s, 0.5)
      // he sits down; the cup fills
      const q = span(k, 0.5, 0.95)
      const x = w * 0.72
      const lean = q * 0.5
      oval(g, rgb([200, 164, 140], 0.9 - q * 0.2), x - lean * h * 0.2, h * (0.36 + lean * 0.22), h * 0.08, h * 0.1)
      poly(g, '#23343c', [x - h * 0.17 - lean * h * 0.12, h * (0.5 + lean * 0.16), x + h * 0.15, h * (0.48 + lean * 0.18), x + h * 0.2, h, x - h * 0.2, h])
      cup(g, w * 0.32, h * 0.84, h * 0.42, '#5a1210', q)
      if (q < 0.98) pour(s, '#5a1210', w * 0.32, 0, h * 0.47, h * 0.018)
      return dark(s, w * 0.45, h * 0.5, w * 0.62, 0.7)
    }
    break_(s)
    const y = h * 0.86
    const u = h * 0.58
    cup(g, w * 0.5, y, u, '#2a160c', s.p * 1.02)
    if (s.hold) pour(s, '#2a160c', w * 0.5, 0, y - u + u * 0.1, h * 0.024)
    if (s.p > 0.2) steam(s, w * 0.5, y - u, u * s.p)
  },
  hit: (b) => {
    if (b === 2) [0.2, 3.9].forEach((at) => hush({ f: 700, to: 1800, q: 2.4, dur: 2.2, vol: 0.24, at, attack: 0.1 }))
    else boom()
    if (b === 3) hush({ f: 400, to: 700, q: 2, dur: 3, vol: 0.2, at: 4, attack: 0.3 })
  },
  work: (p) => hush({ f: 700 + p * 1400, to: 900 + p * 1500, q: 3, dur: 0.22, vol: 0.16 }),
}
