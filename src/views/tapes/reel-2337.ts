// The tape of SCP-2337: his capture, filmed from far away, because the camera lay down with the grass. From the article:
// the noises from a field in Sussex, the three agents, the 90 decibels, the ones who ask for him. The bird of the field
// guides is heard for whole nights and almost never seen, so your part is to find him.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { cell, crake, still, type Pose } from '../pages/scp2337-art'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

const bird = (s: Shot, x: number, y: number, u: number, o: Partial<Pose>, flip = 1) => crake(s.g, x, y, u, { ...still(), ...o }, flip)
const STRAW = ['#e2bd62', '#d0a244', '#c18f37', '#eccf83', '#a9792c']
/** Rows of grass that give way around a point. `flat`: 0 standing, 1 lying down. */
const grass = (s: Shot, y: number, h: number, n: number, cx: number, flat: number, seed: number, wide = 1) => {
  const { g, w, t, calm } = s
  for (let i = 0; i < n; i++) {
    const x = ((i + rnd(i + seed)) / n) * w * 1.1 - w * 0.05
    const d = (x - cx) / w
    const a = (rnd(i * 3 + seed) - 0.5) * 0.4 + (calm ? 0 : Math.sin(t * 0.9 + i) * 0.05) + Math.sign(d || 1) * flat * 1.32 * Math.exp(-Math.abs(d) * 1.4 * wide)
    const l = h * (0.65 + rnd(i + seed * 2) * 0.6)
    const b = Math.max(2, s.h * 0.008)
    g.fillStyle = STRAW[Math.floor(rnd(i + seed + 40) * 5)]
    g.beginPath()
    g.moveTo(x - b, y + rnd(i + 9) * h * 0.12)
    g.quadraticCurveTo(x + Math.sin(a * 0.3) * l * 0.5, y - Math.cos(a * 0.3) * l * 0.5, x + Math.sin(a) * l, y - Math.cos(a) * l)
    g.lineTo(x + b, y + rnd(i + 9) * h * 0.12)
    g.fill()
  }
}
/** Somebody in a dark coat, small. down: 1 is sitting on the ground, legs in the air. */
const agent = (s: Shot, x: number, y: number, k: number, down: number, coat: string) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(-down * 0.5)
  const sit = down * k * 0.34
  g.strokeStyle = '#1f2430'
  g.lineWidth = k * 0.13
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-k * 0.08, -k * 0.42 + sit)
  g.lineTo(mix(-k * 0.1, k * 0.34, down), mix(0, k * 0.02, down))
  g.moveTo(k * 0.08, -k * 0.42 + sit)
  g.lineTo(mix(k * 0.12, k * 0.42, down), mix(0, -k * 0.1, down))
  g.stroke()
  poly(g, coat, [-k * 0.17, -k * 0.38 + sit, -k * 0.13, -k * 0.84 + sit, k * 0.13, -k * 0.84 + sit, k * 0.17, -k * 0.38 + sit])
  g.strokeStyle = coat
  g.lineWidth = k * 0.1
  g.beginPath()
  g.moveTo(-k * 0.12, -k * 0.76 + sit)
  g.lineTo(mix(-k * 0.2, -k * 0.13, down), mix(-k * 0.42, -k * 0.98, down) + sit)
  g.moveTo(k * 0.12, -k * 0.76 + sit)
  g.lineTo(mix(k * 0.2, k * 0.13, down), mix(-k * 0.42, -k * 0.98, down) + sit)
  g.stroke()
  oval(g, '#c99a78', 0, -k * 0.95 + sit, k * 0.1, k * 0.115)
  poly(g, '#3a2418', [-k * 0.11, -k * 0.96 + sit, -k * 0.08, -k * 1.07 + sit, k * 0.08, -k * 1.07 + sit, k * 0.11, -k * 0.96 + sit])
  g.restore()
}
const downs = (s: Shot) => {
  const { g, w, h } = s
  const k = g.createLinearGradient(0, 0, 0, h * 0.6)
  k.addColorStop(0, '#a9c4c6')
  k.addColorStop(1, '#f7e3b4')
  g.fillStyle = k
  g.fillRect(0, 0, w, h)
  glow(g, w * 0.8, h * 0.3, h * 0.5, [255, 236, 180], 0.75)
  for (const [y, a, c] of [[0.42, 0.06, '#9db08a'], [0.48, 0.045, '#8aa06f'], [0.55, 0.03, '#b9a35a']] as const) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, h)
    for (let i = 0; i <= 24; i++) g.lineTo((i / 24) * w, h * (y - Math.sin((i / 24) * 5 + y * 20) * a))
    g.lineTo(w, h)
    g.fill()
  }
  for (let i = 0; i < 9; i++) oval(g, '#5f7a4f', w * (0.05 + i * 0.12 + rnd(i) * 0.05), h * (0.47 + rnd(i + 5) * 0.03), h * (0.02 + rnd(i + 2) * 0.02), h * 0.018)
}

export const reel2337: Reel = {
  id: '2337',
  cls: 'Euclid',
  route: '#/scp/2337',
  ink: '#ee7d22',
  say: [
    [TX('A field in Sussex. Three agents came to look into a noise.', 'Um campo em Sussex. Três agentes foram atrás de um barulho.'), TX('The noise said good morning.', 'O barulho deu bom dia.')],
    [TX('The file asks for a soundproof room.', 'A ficha pede uma sala à prova de som.'), TX('And ear protection for whoever goes in.', 'E proteção nos ouvidos de quem entra.')],
    [TX('Nothing he says comes out below 90 decibels.', 'Nada do que ele diz sai abaixo de 90 decibéis.'), TX('He thinks he is speaking softly.', 'Ele acha que está falando baixo.')],
    [TX('Some of the most dangerous beings in custody asked to meet him.', 'Alguns dos seres mais perigosos sob custódia pediram para conhecê-lo.'), TX('The reason is not clear.', 'O motivo não está claro.')],
  ],
  ask: TX('Find who said good morning', 'Ache quem deu bom dia'),
  way: 'find',
  spot: [0.63, 0.6],
  draw(s) {
    const { g, w, h, b, k, calm } = s
    if (b === 0) {
      const boom = span(k, 0.44, 0.52)
      const lie = boom * mix(1, 0.4, span(k, 0.6, 1))
      g.save()
      if (!calm && boom > 0 && k < 0.7) g.translate(0, Math.sin(s.t * 14) * h * 0.006 * (1 - span(k, 0.5, 0.7)))
      downs(s)
      grass(s, h * 0.66, h * 0.13, Math.round(w / 9), w * 0.62, lie, 3)
      agent(s, w * 0.28, h * 0.76, h * 0.23, lie > 0.3 ? 1 : 0, '#38414f')
      agent(s, w * 0.4, h * 0.73, h * 0.2, lie > 0.35 ? 1 : 0, '#4b3f39')
      agent(s, w * 0.17, h * 0.72, h * 0.19, lie > 0.4 ? 1 : 0, '#40503f')
      grass(s, h * 0.84, h * 0.17, Math.round(w / 9), w * 0.62, lie, 17)
      grass(s, h * 1.03, h * 0.23, Math.round(w / 11), w * 0.62, lie, 31)
      g.restore()
    } else if (b === 2) {
      // the meter in the grass: it starts where his voice does
      fill(s, '#ecdcb8')
      glow(g, w * 0.3, 0, h, [255, 252, 232], 0.6)
      const cx = w * 0.5
      const cy = h * 0.66
      const r = Math.min(h * 0.46, w * 0.36)
      poly(g, '#4b3527', [cx - r * 1.2, cy - r * 1.16, cx + r * 1.2, cy - r * 1.16, cx + r * 1.2, cy + r * 0.32, cx - r * 1.2, cy + r * 0.32])
      poly(g, '#fffaf0', [cx - r * 1.11, cy - r * 1.08, cx + r * 1.11, cy - r * 1.08, cx + r * 1.11, cy + r * 0.2, cx - r * 1.11, cy + r * 0.2])
      const at = (d: number) => Math.PI * (1.14 + ((d - 40) / 90) * 0.72)
      g.lineWidth = r * 0.09
      for (const [a, z, c] of [[40, 90, '#9dbfaa'], [90, 130, '#ee7d22']] as const) {
        g.strokeStyle = c
        g.beginPath()
        g.arc(cx, cy, r * 0.9, at(a), at(z))
        g.stroke()
      }
      g.fillStyle = '#2b1a12'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (const d of [40, 60, 90, 110, 130]) {
        g.font = `900 ${r * (d === 90 ? 0.17 : 0.105)}px Archivo, sans-serif`
        g.fillText(String(d), cx + Math.cos(at(d)) * r * 0.73, cy + Math.sin(at(d)) * r * 0.73)
      }
      g.font = `800 ${r * 0.12}px Archivo, sans-serif`
      g.fillText('dB', cx - r * 0.42, cy - r * 0.08)
      const says = k > 0.24
      const d = says ? mix(41, 101 + (calm ? 0 : Math.sin(s.t * 6) * 9), span(k, 0.24, 0.32)) : 41
      g.strokeStyle = '#a33a0b'
      g.lineWidth = r * 0.03
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(cx, cy)
      g.lineTo(cx + Math.cos(at(d)) * r * 0.6, cy + Math.sin(at(d)) * r * 0.6)
      g.stroke()
      oval(g, '#2b1a12', cx, cy, r * 0.07)
      grass(s, h * 1.02, h * 0.3, Math.round(w / 12), w * 0.5, says ? 0.7 : 0, 5)
    } else if (b === 3) {
      // his crate goes by, and four cells come to the bars
      fill(s, '#6f7f6c')
      // inside the middle three quarters: a phone cuts the sides of the picture
      const cw = w * 0.175
      const ch = cw * 0.8
      for (let i = 0; i < 4; i++) {
        const x = w * (0.13 + i * 0.188)
        const y = h * 0.2
        const a = 1 - span(k, 0.1 + i * 0.15, 0.26 + i * 0.15)
        poly(g, '#3a2a20', [x - w * 0.008, y - w * 0.008, x + cw + w * 0.008, y - w * 0.008, x + cw + w * 0.008, y + ch + w * 0.008, x - w * 0.008, y + ch + w * 0.008])
        g.save()
        g.beginPath()
        g.rect(x, y, cw, ch)
        g.clip()
        g.translate(x, y)
        g.scale(cw / 200, ch / 150)
        cell(g, i, a, calm ? 0.3 : s.t, 1)
        g.restore()
      }
      poly(g, '#57493c', [0, h * 0.8, w, h * 0.8, w, h, 0, h])
      const x = mix(-0.2, 0.92, ease(k)) * w
      const q = h * 0.23
      poly(g, '#a8430f', [x - q * 0.8, h * 0.66, x + q * 0.8, h * 0.66, x + q * 0.8, h * 0.66 + q * 0.9, x - q * 0.8, h * 0.66 + q * 0.9])
      poly(g, '#ee7d22', [x - q * 0.74, h * 0.66 + q * 0.06, x + q * 0.74, h * 0.66 + q * 0.06, x + q * 0.74, h * 0.66 + q * 0.84, x - q * 0.74, h * 0.66 + q * 0.84])
      oval(g, '#2b1a12', x, h * 0.66 + q * 0.45, q * 0.36)
      oval(g, '#fff3cf', x, h * 0.66 + q * 0.45, q * 0.31)
      // who is inside stays a secret: only his voice gets out, and only a little
      g.strokeStyle = '#a33a0b'
      g.lineWidth = q * 0.035
      for (let i = 0; i < 3; i++) {
        const r = q * (0.07 + i * 0.075) * (calm ? 1 : 1 + 0.06 * Math.sin(s.t * 6 - i))
        g.beginPath()
        g.arc(x - q * 0.1, h * 0.66 + q * 0.45, r, -0.8, 0.8)
        g.stroke()
      }
      for (const o of [-0.5, 0.5]) oval(g, '#1d1510', x + q * o, h * 0.66 + q * 0.98, q * 0.13)
    } else {
      // the picture stopped on the grass. He is in it.
      const p = ease(s.p)
      const [X, Y] = [w * 0.63, h * 0.6]
      downs(s)
      grass(s, h * 0.68, h * 0.24, Math.round(w / 8), X, p, 3, mix(6, 1.6, p))
      const near = Math.hypot((s.hx - 0.63) * 1.33, s.hy - 0.6) < 0.2
      const u = h * mix(0.00092, 0.0023, p)
      bird(s, X, Y + h * mix(0.19, 0.22, p), u, { call: p, beak: p > 0.8 ? (calm ? 0.8 : 0.5 + 0.5 * Math.sin(s.t * 9 + s.s * 9)) : 0, blink: near && !calm && Math.sin(s.s * 3) > 0.96 ? 1 : 0, puff: p * 0.7 })
      const n = Math.round((w / h) * 90)
      grass(s, h * 0.8, h * 0.27, n, X, Math.max(p, near ? 0.14 : 0), 51, mix(9, 1.5, p))
      grass(s, h * 0.88, h * 0.3, n, X, Math.max(p, near ? 0.14 : 0), 17, mix(9, 1.5, p))
      grass(s, h * 1.04, h * 0.3, Math.round(w / 9), X, p, 31, mix(9, 1.5, p))
    }
  },
  // his voice is far away on the tape too: a soft thump, never a blast
  hit(b) {
    if (b === 0) hush({ f: 200, to: 90, q: 0.6, dur: 0.9, vol: 0.08, at: 1.9, attack: 0.08 }), sfx('vento', { vol: 0.2 })
    if (b === 2) for (let i = 0; i < 6; i++) hush({ f: 560, to: 420, q: 1.3, dur: 0.08, vol: 0.05, at: 1.1 + i * 0.24, attack: 0.03 })
    if (b === 3) for (let i = 0; i < 4; i++) note({ f: [392, 494, 587, 784][i], type: 'triangle', dur: 0.3, vol: 0.02, at: 0.6 + i * 0.4, attack: 0.05 })
  },
  work: (p) => hush({ f: mix(420, 700, p), q: 1.2, dur: 0.09, vol: 0.04, attack: 0.03 }),
}
