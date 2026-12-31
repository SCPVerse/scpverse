// The tape of the folder 4000: somebody filmed from behind on a dirt path, while whoever writes the captions keeps changing
// the subject so as not to describe the same thing twice. From the article: the one-way path, the well, the present taken
// with both hands, plants growing out of a repeated word. The camera and the walker are ours.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const INK = '#131a15'
const DEEP = ['#a9b597', '#7f9178', '#566d58', '#34503f', '#1d3429', '#101d16']

/** A leaf or a feather of paper, pointing up from x, y. */
const leaf = (g: G, c: string, x: number, y: number, a: number, len: number, wide: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = c
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-wide, -len * 0.3, -wide * 0.8, -len * 0.75, 0, -len)
  g.bezierCurveTo(wide * 0.8, -len * 0.75, wide, -len * 0.3, 0, 0)
  g.fill()
  g.restore()
}
/** Sheets of trees with a hole in the middle, sliding past as `go` grows. */
const woods = (s: Shot, go: number, sky = '#dfe1c6', lit = 0.8) => {
  const { g, w, h } = s
  fill(s, sky)
  glow(g, w * 0.5, h * 0.42, h * 0.9, [248, 241, 222], lit)
  const f = go % 1
  for (let k = 5; k >= 0; k--) {
    const d = k - f
    const z = 1.5 / (1 + 0.36 * d)
    const id = Math.floor(go) + k
    const c = DEEP[Math.max(0, Math.min(5, 5 - Math.round(d)))]
    const ground = h * (0.42 + 0.24 * z)
    g.globalAlpha = Math.min(1, Math.max(0, (5 - d) / 0.8))
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, h)
    g.lineTo(0, ground - h * 0.07)
    g.quadraticCurveTo(w * 0.5, ground + h * 0.05, w, ground - h * 0.07)
    g.lineTo(w, h)
    g.fill()
    poly(g, k > 3 ? '#cfc39d' : k > 1 ? '#b9a77e' : '#8d7c58', [w * (0.5 - 0.06 * z), ground, w * (0.5 + 0.06 * z), ground, w * (0.5 + 0.16 * z), h, w * (0.5 - 0.16 * z), h])
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) {
      const r = rnd(id * 17 + i * 5 + (e > 0 ? 50 : 0))
      const x = w * 0.5 + e * w * (0.2 + i * 0.12 + r * 0.05) * z
      const t = w * (0.011 + r * 0.013 + i * 0.004) * z
      poly(g, c, [x - t * 1.7, ground + h * 0.06, x - t * 0.7, h * 0.3, x - t * 0.5 - e * t, -9, x + t * 0.6 - e * t, -9, x + t * 0.8, h * 0.3, x + t * 1.8, ground + h * 0.06])
    }
    for (let i = 0; i < 12; i++) {
      const x = (i / 11) * w
      const far = Math.min(1, Math.abs(x / w - 0.5) * 2.2)
      oval(g, c, x, h * (-0.06 + far * 0.14 * z + rnd(id * 7 + i) * 0.05), h * 0.1 * z, h * 0.085 * z)
      leaf(g, c, x, h * (far * 0.14 * z), Math.PI + rnd(id + i) - 0.5, h * 0.14 * z, h * 0.026)
    }
    g.globalAlpha = 1
  }
}
/** A person from behind, with an expedition pack. x, y: the feet. */
const walker = (g: G, x: number, y: number, u: number, step: number) => {
  g.save()
  g.translate(x, y - Math.abs(Math.sin(step)) * u * 0.02)
  g.scale(u, u)
  for (const d of [-1, 1]) {
    const q = Math.max(0, Math.sin(step) * d)
    poly(g, '#1a211c', [d * 0.03, -0.42, d * 0.14, -0.42, d * 0.13, -0.05 * q - 0.01, d * 0.03, -0.05 * q - 0.01])
    oval(g, '#0d110e', d * 0.085, -0.015 - 0.05 * q, 0.065, 0.03)
  }
  poly(g, '#33463a', [-0.17, -0.38, -0.19, -0.76, -0.09, -0.84, 0.09, -0.84, 0.19, -0.76, 0.17, -0.38])
  for (const d of [-1, 1]) poly(g, '#33463a', [d * 0.17, -0.77, d * 0.26, -0.5 + Math.sin(step) * d * 0.03, d * 0.2, -0.46, d * 0.13, -0.66])
  g.fillStyle = '#c56a34'
  g.beginPath()
  g.roundRect(-0.14, -0.82, 0.28, 0.36, 0.05)
  g.fill()
  g.fillStyle = '#94491f'
  g.fillRect(-0.14, -0.66, 0.28, 0.03)
  oval(g, '#3b2a1e', 0, -0.93, 0.082, 0.1)
  oval(g, '#c9b88f', 0, -1.0, 0.18, 0.045)
  oval(g, '#c9b88f', 0, -1.04, 0.095, 0.075)
  g.restore()
}
/** The one with the long ears, no more than a cut-out. */
const scholar = (g: G, x: number, y: number, u: number, give: number, sway: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  poly(g, '#26422f', [-0.17, -0.62, 0.17, -0.62, 0.25, -0.06, 0.05, -0.06, 0, -0.3, -0.05, -0.06, -0.25, -0.06])
  poly(g, '#eadfc6', [-0.07, -0.63, 0.07, -0.63, 0, -0.36])
  poly(g, '#121b16', [-0.12, -0.07, -0.04, -0.07, -0.04, 0, -0.15, 0])
  poly(g, '#121b16', [0.12, -0.07, 0.04, -0.07, 0.04, 0, 0.15, 0])
  leaf(g, '#eadfc6', -0.06, -0.8, -0.16 + sway, 0.42, 0.075)
  g.save()
  g.translate(0.07, -0.8)
  g.rotate(0.24 - sway)
  leaf(g, '#eadfc6', 0, 0, 0, 0.3, 0.075)
  leaf(g, '#c9b88f', 0.0, -0.25, 1.9, 0.2, 0.06)
  g.restore()
  oval(g, '#eadfc6', 0, -0.76, 0.135, 0.15)
  for (const d of [-1, 1]) {
    oval(g, INK, d * 0.055, -0.77, 0.014)
    g.strokeStyle = '#6e5637'
    g.lineWidth = 0.011
    g.beginPath()
    g.arc(d * 0.055, -0.77, 0.045, 0, 7)
    g.stroke()
    // both hands: that is how it is done
    g.strokeStyle = '#26422f'
    g.lineWidth = 0.075
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(d * 0.16, -0.56)
    g.quadraticCurveTo(d * 0.25, -0.4, d * mix(0.22, 0.09, give), mix(-0.24, -0.37, give))
    g.stroke()
    oval(g, '#eadfc6', d * mix(0.22, 0.085, give), mix(-0.22, -0.37, give), 0.042)
  }
  poly(g, '#d9582b', [-0.022, -0.735, 0.022, -0.735, 0, -0.71])
  g.restore()
}
const cabbage = (g: G, x: number, y: number, r: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.shadowColor = 'rgb(8 16 11 / 0.45)'
  g.shadowBlur = r * 0.12
  g.shadowOffsetY = r * 0.08
  g.fillStyle = '#8fae6a'
  g.beginPath()
  g.moveTo(0, r)
  g.bezierCurveTo(-r * 1.1, r * 0.8, -r * 1.2, -r * 0.1, -r * 0.7, -r * 0.6)
  g.bezierCurveTo(-r * 0.4, -r * 1.05, -r * 0.05, -r * 0.8, r * 0.1, -r)
  g.bezierCurveTo(r * 0.8, -r * 1.05, r * 1.15, -r * 0.3, r * 0.9, r * 0.2)
  g.bezierCurveTo(r * 0.95, r * 0.7, r * 0.5, r, 0, r)
  g.fill()
  g.shadowColor = 'transparent'
  g.strokeStyle = '#eadfc6'
  g.lineWidth = r * 0.05
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(0, r * 0.94)
  g.quadraticCurveTo(-r * 0.05, 0, r * 0.06, -r * 0.72)
  for (const [u, d] of [[0.45, -1], [0.4, 1], [-0.1, -1], [-0.14, 1]] as [number, number][]) (g.moveTo(0, r * u), g.lineTo(d * r * 0.55, r * (u - 0.42)))
  g.stroke()
  g.restore()
}
const NOTE = {
  en: ['Day 3. We met a tall figure', 'with a broom. Later on, a', 'round person in a hat. Then', 'the hat, the hat, the hat'],
  'pt-BR': ['Dia 3. Vimos uma figura alta', 'com uma vassoura. Depois,', 'alguém de cartola torta. E', 'a cartola, a cartola, a cartola'],
}
export const tape: Reel = {
  id: '4000',
  cls: 'Keter',
  route: '/scp/4000',
  ink: '#eadfc6',
  say: [
    [TX('Somebody is walking. We may not say where.', 'Alguém vai andando. Não podemos dizer onde.'), TX('The weather has been kind.', 'O tempo tem ajudado.')],
    [TX('A folder with the title crossed out.', 'Uma pasta com o título riscado.'), TX('In it, nothing may be called anything.', 'Dentro dela, nada pode ser chamado de nada.')],
    [TX('Say good morning. Take presents with both hands.', 'Dê bom-dia. Receba presente com as duas mãos.'), TX('If they ask your name, say sorry and bow.', 'Se perguntarem seu nome, peça desculpas e se curve.')],
    [TX('This page was written on the way home.', 'Esta página foi escrita na volta para casa.'), TX('One description was used three times.', 'Uma descrição foi usada três vezes.')],
  ],
  ask: TX('Hold it with both hands.', 'Segure com as duas mãos.'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const go = s.calm ? Math.floor(t * 1.1) * 0.5 : t * 0.62
    if (b === 0) {
      woods(s, go)
      walker(g, w * 0.5, h * 0.86, h * 0.44, s.calm ? 0 : t * 5.2)
    } else if (b === 2) {
      woods(s, 3.35, '#7f8f6c', 0.12)
      const give = span(k, 0.3, 0.5)
      scholar(g, w * 0.5, h * 0.92, h * 0.62, give, s.calm ? 0 : Math.sin(t * 1.7) * 0.05)
      if (give > 0) cabbage(g, w * 0.5, h * mix(0.74, 0.69, give), h * 0.075 * give, 0.1)
      // two gloves reach in from this side
      const r = span(k, 0.58, 0.82)
      for (const d of [-1, 1]) {
        g.save()
        g.translate(w * 0.5 + d * w * mix(0.34, 0.085, r), h * mix(1.2, 0.79, r))
        g.rotate(-d * 0.42)
        g.fillStyle = '#33463a'
        g.fillRect(-h * 0.055, h * 0.06, h * 0.11, h * 0.6)
        oval(g, '#c9b88f', 0, 0, h * 0.06, h * 0.078)
        for (let i = 0; i < 3; i++) oval(g, '#c9b88f', (i - 1) * h * 0.034, -h * 0.075, h * 0.019, h * 0.05)
        oval(g, '#c9b88f', -d * h * 0.062, -h * 0.02, h * 0.02, h * 0.046, d * 0.5)
        g.restore()
      }
    } else if (b === 3) {
      // the notebook, and what comes up out of a word written three times
      fill(s, '#3a2c1f')
      for (let i = 0; i < 6; i++) poly(g, '#33261a', [0, h * (i / 6 + 0.02), w, h * (i / 6), w, h * (i / 6 + 0.01), 0, h * (i / 6 + 0.03)])
      const x = w * 0.17, y = h * 0.12, pw = w * 0.66, ph = h * 0.9
      poly(g, 'rgb(8 10 8 / 0.5)', [x + 12, y + 16, x + pw + 14, y + 10, x + pw + 12, y + ph, x + 12, y + ph])
      poly(g, '#eee4c9', [x, y, x + pw, y - 6, x + pw, y + ph, x, y + ph])
      g.textBaseline = 'alphabetic'
      const f = pw * 0.058
      for (let i = 0; i < 4; i++) {
        const py = y + h * (0.15 + i * 0.145)
        g.fillStyle = 'rgb(60 90 80 / 0.3)'
        g.fillRect(x + pw * 0.05, py + f * 0.3, pw * 0.9, 1.5)
        const n = NOTE[s.L][i]
        const c = i < 3 ? n.length : Math.floor(n.length * span(k, 0.02, 0.36))
        g.fillStyle = '#20241f'
        g.font = `600 ${f}px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', cursive`
        g.fillText(n.slice(0, c), x + pw * 0.07, py)
      }
      const up = span(k, 0.4, 0.98)
      const base = y + h * 0.585
      for (let q = 0; q < 3; q++) {
        const x0 = x + pw * (0.2 + q * 0.28)
        const top = up * h * (0.34 + rnd(q) * 0.16)
        if (top < h * 0.02) continue
        g.strokeStyle = '#26422f'
        g.lineWidth = h * 0.014
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(x0, base)
        g.quadraticCurveTo(x0 + (q - 1) * h * 0.05, base - top * 0.5, x0 + (q - 0.7) * h * 0.09, base - top)
        g.stroke()
        for (let i = 1; i < 6; i++) {
          const z = Math.max(0, Math.min(1, up * 6.4 - i))
          leaf(g, i % 2 ? '#4f7350' : '#8fae6a', x0 + (q - 0.85) * h * 0.09 * (i / 6), base - top * (i / 6), (i % 2 ? 1 : -1) * 1.05, h * 0.1 * z, h * 0.024 * z)
        }
      }
    } else {
      woods(s, 6.2, '#e4c9a0')
      const p = ease(s.p)
      // it comes down turning, and waits in the air for two hands
      const fall = ease(Math.min(1, s.s / 1.4))
      const y = h * mix(-0.3, 0.44, s.calm ? 1 : fall)
      cabbage(g, w * 0.5 + (s.calm ? 0 : Math.sin(s.s * 1.6) * w * 0.03 * (1 - p)), y, h * 0.2, (s.calm ? 0 : Math.sin(s.s * 1.6) * 0.34) * (1 - p))
      for (const d of [-1, 1]) {
        // the second hand is slower than the first
        const q = ease(Math.min(1, d < 0 ? p * 2.2 : p * 2.2 - 0.9))
        g.save()
        g.translate(w * 0.5 + d * w * mix(0.42, 0.115, q), h * mix(1.36, 0.67, q))
        g.rotate(-d * mix(0.7, 0.34, q))
        g.fillStyle = '#33463a'
        g.fillRect(-h * 0.1, h * 0.11, h * 0.2, h * 0.9)
        oval(g, '#c9b88f', 0, 0, h * 0.105, h * 0.14)
        for (let i = 0; i < 4; i++) oval(g, '#c9b88f', (i - 1.5) * h * 0.05, -h * (0.15 - Math.abs(i - 1.5) * 0.016), h * 0.026, h * 0.085, (i - 1.5) * 0.1)
        oval(g, '#c9b88f', -d * h * 0.115, -h * 0.03, h * 0.03, h * 0.085, d * 0.5)
        g.restore()
      }
    }
    dark(s, w * 0.5, h * 0.48, w * 0.86, b === 4 ? 0.3 : 0.45)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 9; i++) hush({ f: i % 2 ? 520 : 610, to: 240, q: 0.8, dur: 0.13, vol: 0.11, at: 0.2 + i * 0.58, pan: i % 2 ? 0.2 : -0.2 })
    if (b === 2) for (const [i, f] of [392, 523.3, 659.3].entries()) note({ f, dur: 0.6, vol: 0.06, at: 1.8 + i * 0.16 })
    if (b === 3) hush({ f: 420, to: 1500, q: 1.6, dur: 2, vol: 0.09, at: 2.2, attack: 0.5 })
  },
  work: () => hush({ f: 3400, to: 2100, q: 0.8, dur: 0.09, vol: 0.035 }),
}
