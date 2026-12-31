// The tape of SCP-860: the front of an empty house, a trail filmed from above, and a camera somebody put down before they
// left the trail. Your part is to wait at the door, for the seven months it stayed shut.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D

const DEEP = '#0c2f5a', BLUE = '#1f5b8d', SEA = '#3b7dab', MID = '#5f9dc0', LIGHT = '#97c5d9', PALE = '#cfe5ea', PAPER = '#f4f1e4'
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const fern = (g: G, x: number, y: number, l: number, a: number, c: string) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  line(g, c, l * 0.02, [0, 0, 0, -l])
  for (let i = 2; i < 14; i++) for (const s of [-1, 1]) {
    const w = l * 0.26 * (1.05 - i / 14)
    oval(g, c, s * w * 0.55, (-l * i) / 14 - l * 0.02, w * 0.56, l * 0.026, s * -0.35)
  }
  g.restore()
}
/** A tree from above: boughs, and on every bough a whorl of leaves, the lit ones last. */
const crown = (g: G, x: number, y: number, r: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  oval(g, 'rgb(12 47 90 / 0.45)', r * 0.08, r * 0.1, r * 0.98)
  for (let m = 0; m < 6; m++) {
    const q = m * 1.3, d = m < 5 ? r * (0.42 + (m % 2) * 0.12) : 0, z = r * (0.4 + (m % 3) * 0.045)
    const mx = Math.cos(q) * d, my = Math.sin(q) * d
    oval(g, '#1f5f92', mx, my, z)
    for (let i = 0; i < 14; i++) {
      const lit = i > 8, t = lit ? i * 1.257 + m : i * 0.698 + m * 0.4, e = z * (lit ? 0.38 : 0.76)
      oval(g, lit ? (i % 2 ? PALE : LIGHT) : i % 3 ? '#4a8fb9' : MID, mx + Math.cos(t) * e, my + Math.sin(t) * e, z * 0.33, z * 0.12, t)
    }
  }
  g.restore()
}
/** The front of the house. `open`: the leaf. `t`: the season, 0 to 1, and how much has grown. */
const house = (s: Shot, open: number, season = 0, grown = 0) => {
  const { g, w, h } = s
  fill(s, '#a9cfdf')
  const cold = Math.max(0, Math.sin(season * Math.PI)) ** 2
  for (let i = 0; i < 9; i++) line(g, i % 2 ? '#8dbad0' : PALE, h * 0.007, [0, h * (0.06 + i * 0.1), w, h * (0.06 + i * 0.1)])
  const x = w * 0.4, dw = w * 0.2, y = h * 0.14, dh = h * 0.7
  g.fillStyle = PAPER
  g.fillRect(x - w * 0.018, y - h * 0.035, dw + w * 0.036, dh + h * 0.035)
  g.fillStyle = '#b5d5e2'
  g.fillRect(x, y, dw, dh)
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? MID : '#86b9d1'; g.fillRect(x + dw * (0.06 + i * 0.2), y, dw * 0.075, dh * 0.8) }
  poly(g, SEA, [x, y + dh * 0.72, x + dw, y + dh * 0.68, x + dw, y + dh, x, y + dh])
  poly(g, '#f1eee0', [x + dw * 0.3, y + dh, x + dw * 0.53, y + dh * 0.71, x + dw * 0.6, y + dh * 0.7, x + dw * 0.72, y + dh])
  const lw = dw * mix(1, 0.24, open)
  poly(g, BLUE, [x, y, x + lw, y - h * 0.02 * open, x + lw, y + dh + h * 0.03 * open, x, y + dh])
  for (const [a, b] of [[0.06, 0.4], [0.56, 0.92]]) poly(g, '#17497a', [x + lw * 0.16, y + dh * a, x + lw * 0.84, y + dh * a, x + lw * 0.84, y + dh * b, x + lw * 0.16, y + dh * b])
  oval(g, PALE, x + lw * 0.88, y + dh * 0.5, h * 0.013)
  // the key stays in it
  oval(g, '#1c3f9e', x + lw * 0.88, y + dh * 0.575, h * 0.019, h * 0.021)
  oval(g, BLUE, x + lw * 0.88, y + dh * 0.58, h * 0.007)
  g.fillStyle = MID
  g.fillRect(0, h * 0.84, w, h * 0.16)
  poly(g, PALE, [w * 0.37, h * 0.84, w * 0.63, h * 0.84, w * 0.67, h * 0.9, w * 0.33, h * 0.9])
  if (cold > 0.02) {
    g.fillStyle = `rgb(250 250 244 / ${cold * 0.9})`
    g.fillRect(0, h * (0.9 - cold * 0.05), w, h * 0.2)
    g.fillRect(x - w * 0.026, y - h * (0.035 + cold * 0.03), dw + w * 0.052, h * 0.035 * cold)
  }
  for (let i = 0; i < 8; i++) { const l = i % 2 ? 1 : -1; const k = 0.35 + grown * (0.5 + rnd(i) * 0.6); fern(g, w * (0.5 + l * (0.14 + (i >> 1) * 0.085)), h * 0.94, h * 0.42 * k, l * (0.1 + rnd(i + 5) * 0.4) * -1, i % 3 ? BLUE : SEA) }
}
/** The trail from above, going down the picture as somebody walks up it. */
const above = (s: Shot, k: number) => {
  const { g, w, h, calm } = s
  fill(s, SEA)
  const go = k * h * 1.6
  const px = (y: number) => w * 0.5 + Math.sin((y - go) / h * 3.1) * w * 0.07
  const strip: number[] = []
  const T = h * 0.066
  for (let i = 0; i <= 20; i++) strip.push(px((h * i) / 20) - T, (h * i) / 20)
  for (let i = 20; i >= 0; i--) strip.push(px((h * i) / 20) + T, (h * i) / 20)
  poly(g, '#f1eee0', strip)
  // steps nobody is taking, and they stop a pace short
  const me = h * 0.42
  const gap = mix(0.62, 0.11, ease(k * 1.25))
  for (let i = 0; i < 12; i++) {
    const y = h * 1.7 - i * h * 0.105 + ((go % (h * 0.21)) - h * 0.21)
    if (y < me + gap * h || y > h * 1.05) continue
    const l = (i + Math.floor(go / (h * 0.21)) * 2) % 2 ? 1 : -1
    oval(g, DEEP, px(y) + l * T * 0.42, y, h * 0.02, h * 0.031)
  }
  for (let i = 0; i < 14; i++) {
    const l = i % 2 ? 1 : -1, y0 = ((i * 0.31 * h + go) % (h * 2.2)) - h * 0.5
    crown(g, w * (0.5 + l * (0.2 + rnd(i) * 0.24)) + (calm ? 0 : Math.sin(s.t * 1.1 + i) * w * 0.002), y0, h * (0.17 + rnd(i + 3) * 0.07), i)
  }
  g.save()
  g.translate(px(me), me)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.34)
  q.addColorStop(0, 'rgb(255 255 240 / 0.5)')
  q.addColorStop(1, 'rgb(255 255 240 / 0)')
  g.fillStyle = q
  g.beginPath()
  g.moveTo(0, 0)
  g.arc(0, 0, h * 0.34, -Math.PI / 2 - 0.4, -Math.PI / 2 + 0.4)
  g.fill()
  oval(g, PAPER, 0, 0, h * 0.036, h * 0.022)
  oval(g, DEEP, 0, 0, h * 0.03, h * 0.017)
  oval(g, PAPER, 0, 0, h * 0.015)
  oval(g, '#123f70', 0, 0, h * 0.011)
  g.restore()
  g.fillStyle = `rgb(26 76 160 / ${0.1 + k * 0.5})`
  g.fillRect(0, 0, w, h * 0.2)
  g.fillRect(0, h * 0.86, w, h * 0.14)
}
/** What the camera saw after it was put down. */
const left = (s: Shot, k: number) => {
  const { g, w, h, calm } = s
  fill(s, '#b9d8e4')
  for (let i = 0; i < 11; i++) { g.fillStyle = '#8fbfd6'; g.fillRect(w * (0.02 + i * 0.095 + rnd(i) * 0.03), 0, w * 0.014, h * 0.66) }
  g.fillStyle = MID
  g.fillRect(0, h * 0.62, w, h)
  for (let i = 0; i < 7; i++) { g.fillStyle = SEA; g.fillRect(w * (0.04 + i * 0.15 + rnd(i + 9) * 0.04), 0, w * 0.026, h * 0.74) }
  g.fillStyle = '#2f6f9f'
  g.fillRect(0, h * 0.72, w, h)
  // somebody walks away from us, between the trees, and does not hurry
  const q = ease(k * 1.5)
  const z = mix(1, 0.3, q), x = w * mix(0.5, 0.57, q), y = h * mix(0.98, 0.74, q)
  g.save()
  g.globalAlpha = 1 - span(k, 0.42, 0.68)
  g.translate(x, y)
  g.scale(z, z)
  const st = calm ? 0 : Math.sin(s.t * 5) * h * 0.03
  line(g, DEEP, h * 0.045, [-h * 0.025, -h * 0.26, -h * 0.03, -Math.max(0, st)])
  line(g, DEEP, h * 0.045, [h * 0.025, -h * 0.26, h * 0.03, -Math.max(0, -st)])
  g.fillStyle = BLUE
  g.beginPath()
  g.roundRect(-h * 0.075, -h * 0.52, h * 0.15, h * 0.29, h * 0.04)
  g.fill()
  line(g, BLUE, h * 0.036, [-h * 0.07, -h * 0.48, -h * 0.085, -h * 0.27])
  line(g, BLUE, h * 0.036, [h * 0.07, -h * 0.48, h * 0.085, -h * 0.27])
  oval(g, DEEP, 0, -h * 0.58, h * 0.045, h * 0.052)
  g.restore()
  for (let i = 0; i < 9; i++) fern(g, w * (0.02 + i * 0.12), h * 1.02, h * (0.26 + rnd(i) * 0.2), (rnd(i + 2) - 0.5) * 1.1, i % 3 ? LIGHT : PALE)
  g.fillStyle = `rgb(26 76 160 / ${span(k, 0.45, 1) * 0.86})`
  g.fillRect(0, 0, w, h)
}

export const tape: Reel = {
  id: '860',
  cls: 'Safe',
  route: '/scp/860',
  ink: '#2b62c4',
  say: [
    [TX('An empty house, a blue key.', 'Uma casa vazia, uma chave azul.'), TX('Behind the door there should have been a hall.', 'Atrás da porta devia ter um saguão.')],
    [TX('It opens any door at the address on its blade.', 'Abre qualquer porta do endereço escrito na lâmina.'), TX('Every one of them gives onto the same wood.', 'Todas dão na mesma floresta.')],
    [TX('The trail is 80 centimetres wide.', 'A trilha tem 80 centímetros de largura.'), TX('The footsteps stopped one pace behind.', 'Os passos pararam um passo atrás.')],
    [TX('One woman put her camera down and left the trail.', 'Uma mulher pôs a câmera no chão e saiu da trilha.'), TX('The door stayed shut.', 'A porta continuou fechada.')],
  ],
  ask: TX('Wait at the door', 'Espere na porta'),
  way: 'hold',
  draw(s) {
    const { w, h, b, k, p } = s
    if (b === 0) house(s, ease((k - 0.42) * 2.4))
    else if (b === 2) above(s, k)
    else if (b === 3) left(s, k)
    else house(s, span(p, 0.86, 1), p < 0.86 ? p / 0.86 : 0, p)
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.4)
  },
  hit: (b) => {
    if (b === 0) { hush({ f: 1800, q: 3, dur: 0.05, vol: 0.06, at: 1 }); hush({ f: 420, to: 240, q: 0.8, dur: 1.4, vol: 0.05, at: 1.6, attack: 0.4 }) }
    if (b === 2) for (let i = 0; i < 9; i++) note({ f: 60, to: 40, dur: 0.18, vol: 0.02 + i * 0.006, at: i * 0.42, attack: 0.02 })
    if (b === 3) [330, 392, 294, 330].forEach((f, i) => note({ f, type: 'sine', dur: 1.3, vol: 0.022, at: 0.4 + i * 0.95, attack: 0.35 }))
    if (b === 4) hush({ f: 300, to: 240, q: 0.5, dur: 3, vol: 0.03, attack: 1 })
  },
  work: (p) => {
    if (Math.random() < 0.03) hush({ f: 300 + p * 300, q: 0.6, dur: 1.2, vol: 0.02, attack: 0.5 })
  },
}
