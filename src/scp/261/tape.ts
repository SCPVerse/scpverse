// The tape of SCP-261: they had a key made. The page is about what falls; this is about where it does not come from.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r)
  g.fill()
}
/** The machine from the front, `u` tall, standing on x, y. No window, no name. */
const vend = (g: G, x: number, y: number, u: number, m = 1, sign = false, open = 0) => {
  g.save()
  g.translate(x, y)
  g.scale(u / 760, u / 760)
  g.translate(-230, -760)
  const k = (c: number[]) => rgb(c, m)
  box(g, k([14, 13, 17]), 0, 0, 460, 756, 16)
  box(g, k([44, 41, 50]), 8, 6, 444, 744, 12)
  if (!open) {
    box(g, k([56, 53, 64]), 32, 34, 250, 500, 8)
    for (let i = 0; i < 13; i++) box(g, k([72, 68, 82]), 50, 58 + i * 36, 212, 16, 8)
  }
  box(g, k([141, 146, 156]), 304, 162, 132, 70, 7)
  box(g, k([8, 7, 10]), 398, 176, 9, 42, 3)
  box(g, k([194, 24, 91]), 320, 184, 28, 28, 14)
  for (let i = 0; i < 11; i++) box(g, k([88, 83, 98]), 300 + (i === 9 ? 1 : i === 10 ? 2 : i % 3) * 46, 250 + Math.floor(i / 3) * 48, 41, 42, 6)
  box(g, k([5, 4, 7]), 304, 462, 126, 66, 10)
  box(g, k([10, 9, 12]), 34, 552, 256, 130, 9)
  box(g, k([66, 62, 74]), 42, 560, 240, 114, 6)
  box(g, k([141, 146, 156]), 112, 648, 100, 9, 4)
  if (sign) {
    g.save()
    g.translate(158, 290)
    g.rotate(-0.05)
    box(g, k([255, 246, 220]), -86, -104, 172, 208)
    g.fillStyle = k([26, 16, 24])
    g.font = "700 70px 'Yu Kyokasho','Yu Mincho','Hiragino Mincho ProN','Noto Serif JP',serif"
    g.textAlign = 'center'
    g.fillText('故', -36, -22)
    g.fillText('障', 14, 36)
    g.fillText('中', 48, 92)
    for (const [a, b, r] of [[-84, -100, -0.6], [84, -100, 0.6], [-84, 100, 0.6], [84, 100, -0.6]]) { g.save(); g.translate(a, b); g.rotate(r); box(g, k([214, 200, 156]), -24, -9, 48, 18); g.restore() }
    g.restore()
  }
  g.restore()
}
/** One packet: which shape and which colours come from its number. */
const INKS = [['#e8483a', '#ffd45c'], ['#137f8c', '#fdf3d3'], ['#8f6be8', '#5fd0b0'], ['#ff7a1a', '#fff4d6'], ['#f6c945', '#1c4f6b'], ['#ff9fb8', '#7a1f45'], ['#2f7fc1', '#ffd84a']]
const packet = (g: G, i: number, x: number, y: number, u: number, r: number) => {
  const [a, b] = INKS[i % INKS.length]
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(u / 100, u / 100)
  if (i % 3 === 0) { box(g, a, -40, -50, 80, 100, 5); for (let k = 0; k < 8; k++) box(g, b, -38 + k * 10, -50, 5, 9) } else if (i % 3 === 1) { box(g, a, -30, -52, 60, 104, 9); box(g, '#dfe5ec', -26, -58, 52, 10, 4) } else { box(g, a, -44, -36, 88, 72, 3); box(g, b, -44, -36, 88, 9) }
  oval(g, b, 0, 0, 19)
  g.strokeStyle = b
  g.lineWidth = 5
  g.beginPath()
  for (let k = 0; k < 4; k++) { g.moveTo(-26 + k * 15, 34 - rnd(i + k) * 8); g.lineTo(-17 + k * 15, 30 + rnd(i * 3 + k) * 8) }
  g.stroke()
  g.restore()
}
/** The inside: racks, springs and hooks, and not one crumb. */
const guts = (g: G, x: number, y: number, w: number, h: number, light: number) => {
  box(g, rgb([26, 24, 31], 0.6 + light * 0.4), x, y, w, h)
  for (let i = 0; i < 5; i++) {
    const b = y + (h * (i + 0.86)) / 5
    g.strokeStyle = rgb([176, 182, 194], 0.34 + light * 0.66)
    g.lineWidth = Math.max(2, h * 0.006)
    for (let c = 0; c < 4; c++) {
      g.beginPath()
      for (let k = 0; k <= 40; k++) {
        const a = k / 40
        g.lineTo(x + w * (0.05 + c * 0.235) + a * w * 0.17 , b - h * 0.05 + Math.sin(a * 6.283 * 5) * h * 0.034)
      }
      g.stroke()
    }
    box(g, rgb([120, 124, 136], 0.4 + light * 0.6), x, b, w, h * 0.012)
  }
}
const wall = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#f7a1c0')
  g.fillStyle = '#f9b7ce'
  g.fillRect(0, h * 0.56, w, h)
  g.fillStyle = '#c9708f'
  g.fillRect(0, h * 0.555, w, h * 0.012)
}
const key = (g: G, x: number, y: number, u: number, r: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(u / 100, u / 100)
  g.strokeStyle = '#8f7a32'
  g.lineWidth = 17
  g.beginPath()
  g.arc(0, 48, 31, 0, 7)
  g.stroke()
  g.strokeStyle = '#e9c757'
  g.lineWidth = 11
  g.stroke()
  box(g, '#e9c757', -8, -66, 16, 86, 4)
  box(g, '#8f7a32', 3, -66, 5, 86, 2)
  for (const [a, b] of [[-62, 17], [-44, 11], [-30, 15]]) box(g, '#e9c757', 6, a, b, 9, 2)
  g.restore()
}
export const tape: Reel = {
  id: '261',
  cls: 'Safe',
  route: '/scp/261',
  ink: '#c2185b',
  say: [
    [TX('An alley in Yokohama. A sign, by hand: out of order.', 'Um beco em Yokohama. Um aviso à mão: fora de serviço.'), TX('It was not out of order.', 'Não estava fora de serviço.')],
    [TX('Yen in, any three numbers, and a snack comes out.', 'Ienes, três números quaisquer, e sai um lanche.'), TX('No glass. No brand. Nobody knows who put it there.', 'Sem vidro. Sem marca. Ninguém sabe quem pôs ali.')],
    [TX('Same money, same three numbers. Never the same thing.', 'O mesmo dinheiro, os mesmos três números. Nunca a mesma coisa.'), TX('Nobody has found a pattern.', 'Ninguém achou uma lógica.')],
    [TX('One purchase every two minutes. Then the packets got strange.', 'Uma compra a cada dois minutos. E as embalagens foram ficando estranhas.'), TX('The last can was made for another air. The testing stopped there.', 'A última lata foi feita para outro ar. Os testes pararam ali.')],
  ],
  ask: TX('They had a key made. Turn it.', 'Mandaram fazer uma chave. Gire.'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      // the alley: two walls, a strip of sky, a wet floor
      fill(s, '#251a3c')
      poly(g, '#3a2856', [0, 0, w * 0.3, 0, w * 0.36, h * 0.74, 0, h])
      poly(g, '#4a3068', [w, 0, w * 0.72, 0, w * 0.66, h * 0.74, w, h])
      poly(g, '#ff7fa8', [w * 0.3, 0, w * 0.72, 0, w * 0.66, h * 0.5, w * 0.36, h * 0.5])
      poly(g, '#56407a', [w * 0.35, h * 0.3, w * 0.67, h * 0.3, w * 0.66, h * 0.74, w * 0.36, h * 0.74])
      for (let i = 0; i < 5; i++) box(g, i % 2 ? '#2d1f47' : '#ffd86b', w * (0.05 + (i % 3) * 0.075), h * (0.12 + i * 0.1), w * 0.045, h * 0.06)
      for (let i = 0; i < 4; i++) box(g, i === 1 ? '#ffd86b' : '#35214f', w * (0.77 + (i % 2) * 0.09), h * (0.14 + Math.floor(i / 2) * 0.2), w * 0.05, h * 0.09)
      poly(g, '#1a122b', [w * 0.36, h * 0.74, w * 0.66, h * 0.74, w, h, 0, h])
      const z = mix(0.52, 0.86, ease(k))
      vend(g, w * 0.51, h * mix(0.8, 1.02, ease(k)), h * z, 1, k < 0.72)
      if (k >= 0.72) {
        // the paper lets go by itself
        const f = span(k, 0.72, 0.96)
        g.save()
        g.translate(w * (0.46 + Math.sin(f * 5) * 0.04), h * mix(0.4, 0.94, f))
        g.rotate(Math.sin(f * 6) * 0.5)
        box(g, '#fff6dc', -w * 0.06, -h * 0.09, w * 0.12, h * 0.18)
        g.restore()
      }
      glow(g, w * 0.51, h * 0.1, w * 0.3, [255, 190, 210], 0.22)
    } else if (b === 2) {
      wall(s)
      vend(g, w * 0.24, h * 1.02, h * 0.92)
      // one packet after another, each time the same three keys
      const n = 7
      const at = Math.min(n - 1, Math.floor(k * n))
      const q = k * n - at
      const u = (h * 0.92) / 760
      for (let i = 0; i < 3; i++) if (q > i * 0.1 && q < 0.46) { const c = [4, 7, 2][i] - 1; box(g, '#ffd86b', w * 0.24 + (300 + (c % 3) * 46 - 230) * u, h * 1.02 + (250 + Math.floor(c / 3) * 48 - 760) * u, 41 * u, 42 * u, 6 * u) }
      for (let i = 0; i <= at; i++) {
        const p = i < at ? 1 : span(q, 0.42, 0.9)
        if (p <= 0) continue
        const tx = w * (0.52 + (i % 4) * 0.125)
        const ty = h * (0.36 + Math.floor(i / 4) * 0.36)
        packet(g, i, mix(w * 0.18, tx, p), mix(h * 0.84, ty, p) - Math.sin(p * 3.14) * h * 0.16, h * 0.23, (1 - p) * -2 + (rnd(i) - 0.5) * 0.2)
      }
    } else if (b === 3) {
      wall(s)
      const a = s.calm ? 0 : ease(k) * (1 - span(k, 0.82, 0.9)) * 7
      vend(g, w * 0.3 + Math.sin(t * 37) * a, h * 1.02, h * 0.92)
      const hot = span(k, 0.1, 0.8)
      const u = (h * 0.92) / 760
      g.strokeStyle = rgb([255, 226, 150], 1, hot)
      g.lineWidth = 6
      g.strokeRect(w * 0.3 + (32 - 230) * u, h * 1.02 + (34 - 760) * u, 250 * u, 500 * u)
      const i = Math.min(4, Math.floor(k * 6))
      const x = w * 0.72
      const y = h * 0.56
      if (k < 0.78) {
        const q = k * 6 - i
        g.save()
        g.globalAlpha = Math.min(1, q * 5)
        packet(g, [0, 5, 2, 4, 6][i], x, y, h * 0.42, (i - 2) * 0.05)
        if (i > 1) for (let e = 0; e < i; e++) { oval(g, '#ffffff', x - h * 0.07 + e * h * 0.05, y - h * 0.04 + (e % 2) * h * 0.03, h * 0.02); oval(g, '#160a12', x - h * 0.07 + e * h * 0.05 + Math.sin(t * 2) * 4, y - h * 0.04 + (e % 2) * h * 0.03, h * 0.009) }
        if (i > 2) { g.strokeStyle = '#1c2c3a'; g.lineWidth = 9; g.beginPath(); for (let e = 0; e < 3; e++) { g.moveTo(x + (e - 1) * h * 0.08, y + h * 0.19); g.quadraticCurveTo(x + (e - 1) * h * 0.13, y + h * 0.28 + Math.sin(t * 3 + e) * 8, x + (e - 1) * h * 0.11, y + h * 0.33) } g.stroke() }
        g.restore()
      } else {
        const q = span(k, 0.78, 0.92)
        box(g, '#ff7a1a', x - h * 0.055, y - h * 0.27, h * 0.11, h * 0.54, 8)
        box(g, '#d9dfe8', x - h * 0.06, y - h * 0.29, h * 0.12, h * 0.05, 6)
        g.strokeStyle = '#fff4d6'
        g.lineWidth = 9
        g.beginPath()
        for (const d of [-1, 1]) { g.moveTo(x - d * h * 0.03, y - h * 0.05); g.lineTo(x + d * h * 0.03, y + h * 0.01) }
        g.stroke()
        glow(g, x, y - h * 0.25, w * mix(0.05, 0.9, q), [255, 178, 74], q)
        g.fillStyle = rgb([255, 190, 96], 1, span(k, 0.86, 1))
        g.fillRect(0, 0, w, h)
      }
    } else {
      // the key turns, the door gives, and there is nothing in there
      const q = ease(span(s.p, 0.35, 1))
      fill(s, '#f7a1c0')
      box(g, '#121116', w * 0.12, -h * 0.04, w * 0.76, h * 1.1, 14)
      guts(g, w * 0.16, h * 0.02, w * 0.68, h * 0.96, q)
      if (q > 0) glow(g, w * mix(0.8, 0.5, q), h * 0.42, w * 0.4, [255, 236, 190], 0.4 * q)
      // the door, hung on the left
      const d = w * 0.68 * (1 - q * 0.93)
      const lean = h * 0.07 * q
      poly(g, '#37333f', [w * 0.16, h * 0.02, w * 0.16 + d, h * 0.02 - lean, w * 0.16 + d, h * 0.98 + lean, w * 0.16, h * 0.98])
      for (let i = 0; i < 9; i++) {
        const y = h * (0.09 + i * 0.1)
        const l = lean * (1 - (i * 2) / 8)
        poly(g, '#4c4757', [w * 0.16 + d * 0.06, y, w * 0.16 + d * 0.8, y - l * 0.8, w * 0.16 + d * 0.8, y + h * 0.05 - l * 0.8, w * 0.16 + d * 0.06, y + h * 0.05])
      }
      const x = w * 0.16 + d * 0.9
      if (q < 0.12) {
        box(g, '#9aa0ab', x - w * 0.034, h * 0.38, w * 0.068, h * 0.24, 10)
        oval(g, '#6d737e', x, h * 0.5, w * 0.025)
        key(g, x, h * 0.5 + h * 0.02, h * 0.26, span(s.p, 0, 0.35) * 1.57)
      }
      if (s.p > 0.9) {
        g.save()
        g.globalAlpha = span(s.p, 0.9, 1)
        box(g, '#fff6dc', w * 0.33, h * 0.4, w * 0.36, h * 0.16)
        g.fillStyle = '#35091f'
        g.font = `900 ${h * 0.075}px 'Sofia Sans Extra Condensed', sans-serif`
        g.textAlign = 'center'
        g.fillText(s.L === 'en' ? 'There never was anything' : 'Nunca teve nada', w * 0.51, h * 0.506, w * 0.34)
        g.restore()
      }
    }
    if (b !== 4) dark(s, w * 0.5, h * 0.48, w * 0.86, 0.5)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 2600, to: 1200, q: 0.8, dur: 0.6, vol: 0.06, at: 4 })
    if (b === 2) for (let i = 0; i < 7; i++) { [784, 988, 587].forEach((f, k) => note({ f, type: 'square', dur: 0.06, vol: 0.02, at: i * 0.95 + k * 0.1 })); note({ f: 82, to: 50, dur: 0.16, vol: 0.14, at: i * 0.95 + 0.5 }) }
    if (b === 3) hush({ f: 260, to: 1900, q: 0.6, dur: 5, vol: 0.1, attack: 4 })
  },
  work: (p) => (p < 0.35 ? (hush({ f: 2300, q: 5, dur: 0.03, vol: 0.12 }), note({ f: 320 + p * 200, dur: 0.03, vol: 0.05 })) : (hush({ f: 420, to: 300, q: 2.4, dur: 0.16, vol: 0.08 }), p < 0.4 && sfx('trinco', { vol: 0.5 }))),
}
