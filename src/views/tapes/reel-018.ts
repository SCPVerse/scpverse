// The tape of SCP-018: a red ball crossing a city by night, higher and faster at each roof, and the lake where it gave up.
// Your part is the boat: the ball is on the bottom, and the lamp has to stay over it.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { boot } from '../pages/scp018-art'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

const RED = '#f0301f'
const NIGHT = '#16225c'
const CREAM = '#fff4dc'
const dot = (s: Shot, x: number, y: number, r: number) => {
  oval(s.g, '#8d1510', x, y, r)
  oval(s.g, RED, x - r * 0.05, y - r * 0.07, r * 0.9)
  oval(s.g, 'rgb(255 255 255 / 0.85)', x - r * 0.36, y - r * 0.42, r * 0.22, r * 0.13, -0.7)
}
/** Roofs of the city, always the same ones. */
const roof = (i: number) => 0.7 + rnd(i * 3 + 1) * 0.13
const city = (s: Shot, from: number) => {
  const { g, w, h } = s
  fill(s, NIGHT)
  oval(g, CREAM, w * 0.82, h * 0.2, h * 0.055)
  for (let i = 0; i < 9; i++) {
    const x = w * (i / 4 - from)
    if (x > w || x < -w * 0.25) continue
    const y = h * roof(i)
    g.fillStyle = i % 2 ? '#2a43a0' : '#22378a'
    g.fillRect(x, y, w * 0.252, h)
    g.fillStyle = '#ffe6a3'
    for (let j = 0; j < 8; j++) if (rnd(i * 11 + j) > 0.55) g.fillRect(x + w * (0.03 + (j % 4) * 0.053), y + h * (0.05 + Math.floor(j / 4) * 0.1), w * 0.024, h * 0.05)
  }
}
const SPOT: [number, number] = [0.66, 0.66]

export const reel018: Reel = {
  id: '018',
  cls: 'Euclid',
  route: '#/scp/018',
  ink: RED,
  say: [
    [TX('It was in a warehouse of old toys.', 'Estava num depósito de brinquedos velhos.'), TX('It bounced higher than it should.', 'Quicou mais alto do que devia.')],
    [TX('A rubber ball, six centimetres across.', 'Uma bola de borracha, com seis centímetros.'), TX('Each bounce gives back twice what it got.', 'Cada quique devolve o dobro do que recebeu.')],
    [TX('It went over the city for days.', 'Passou dias por cima da cidade.'), TX('By then it was doing over 100 km/h.', 'A essa altura, corria a mais de 100 km/h.')],
    [TX('Later, a doctor put it in the sole of a boot.', 'Mais tarde, um doutor pôs a bola na sola de uma bota.'), TX('The boot broke. He wrote that it was fixed, and asked for more.', 'A bota falhou. Ele escreveu que já tinha consertado e pediu mais.')],
  ],
  ask: TX('Hold the lamp over the ball', 'Segure a lanterna em cima da bola'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      // shelves, a cardboard box, and the first three bounces
      fill(s, '#e9c98c')
      g.fillStyle = '#c79a58'
      for (let i = 0; i < 3; i++) g.fillRect(0, h * (0.2 + i * 0.22), w * 0.42, h * 0.022)
      for (let i = 0; i < 9; i++) {
        const q = h * (0.09 + rnd(i) * 0.05)
        g.fillStyle = ['#2f8f8f', '#f6e2b4', '#2a43a0'][i % 3]
        g.fillRect(w * (0.03 + (i % 3) * 0.13), h * (0.2 + Math.floor(i / 3) * 0.22) - q, w * 0.1, q)
      }
      g.fillStyle = '#a87a40'
      g.fillRect(0, h * 0.86, w, h)
      poly(g, '#8c602c', [w * 0.12, h * 0.68, w * 0.36, h * 0.68, w * 0.34, h * 0.88, w * 0.14, h * 0.88])
      poly(g, '#c79a58', [w * 0.12, h * 0.68, w * 0.05, h * 0.62, w * 0.29, h * 0.62, w * 0.36, h * 0.68])
      const q = k * 4.4
      // each arc lasts √2 longer than the one before and goes twice as high
      const arc = (a: number, d: number, m: number) => (q >= a && q < a + d ? h * m * 4 * ((q - a) / d) * (1 - (q - a) / d) : 0)
      const up = q < 0.45 ? h * 0.12 * (1 - (q / 0.45) ** 2) : arc(0.45, 1.27, 0.24) + arc(1.72, 1.8, 0.48) + arc(3.52, 2.55, 0.96)
      dot(s, w * (0.5 + k * 0.2), h * 0.86 - h * 0.035 - up, h * 0.035)
    } else if (b === 2) {
      const n = calm ? 0.4 : k * 1.2
      city(s, n)
      const hop = k * 5
      const i = Math.floor(hop)
      const f = hop - i
      const high = h * mix(0.2, 0.95, k)
      const spot = (z: number) => [w * mix(0.16, 0.72, (k + z * 0.02) % 1), h * 0.68 - high * 4 * Math.max(0, f + z * 0.1) * (1 - Math.max(0, f + z * 0.1))]
      if (!calm) for (let j = 5; j > 0; j--) if (f - j * 0.1 * 0.24 > 0) { const [x, y] = spot(-j * 0.24); oval(g, `rgb(255 244 220 / ${0.42 - j * 0.07})`, x, y, h * 0.022) }
      const [x, y] = spot(0)
      dot(s, x, y, h * 0.026)
    } else if (b === 3) {
      // the boot on its own in the yard; then only its shadow
      fill(s, '#8fd3d4')
      oval(g, CREAM, w * 0.18, h * 0.22, h * 0.06)
      g.fillStyle = '#2a43a0'
      g.fillRect(0, h * 0.8, w, h)
      g.fillStyle = CREAM
      g.fillRect(0, h * 0.8, w, h * 0.012)
      const go = span(k, 0.5, 0.72)
      const sit = k < 0.5 ? 0 : 1
      const u = h * 0.62 * mix(1, 0.3, go)
      oval(g, 'rgb(26 42 108 / 0.35)', w * 0.52, h * 0.83, h * 0.16 * (1 - go * 0.8), h * 0.02)
      if (go < 1) {
        g.save()
        g.translate(w * 0.5, h * 0.8 - u * 0.49 - go * go * h * 1.1 + (k > 0.44 && !sit ? h * 0.01 : 0))
        boot(g, u, 1)
        g.restore()
      }
      if (!calm && go > 0) for (let i = 0; i < 7; i++) oval(g, `rgb(255 244 220 / ${0.7 * (1 - span(k, 0.6, 0.95))})`, w * (0.5 + (i - 3) * 0.05 * (1 + go)), h * (0.79 - rnd(i) * 0.05 * go), h * 0.025 * (1 + go))
    } else {
      // the lake, from the boat. The lamp shows the bottom; the ball only turns up where it is
      fill(s, '#0f1a4a')
      const [x, y] = [s.hx * w, s.hy * h]
      const lit = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1]) / 0.2)
      glow(g, x, y, h * 0.46, [120, 210, 205], 0.7)
      g.save()
      g.beginPath()
      g.arc(x, y, h * 0.3, 0, 7)
      g.clip()
      for (let i = 0; i < 26; i++) oval(g, i % 3 ? 'rgb(26 58 110 / 0.6)' : 'rgb(255 244 220 / 0.26)', w * rnd(i + 3), h * rnd(i + 41), h * (0.018 + rnd(i) * 0.03), h * (0.012 + rnd(i) * 0.016), rnd(i) * 3)
      for (let i = 0; i < 6; i++) {
        const [a, c] = [w * rnd(i + 70), h * (0.55 + rnd(i + 80) * 0.45)]
        g.strokeStyle = 'rgb(20 72 88 / 0.8)'
        g.lineWidth = h * 0.012
        g.beginPath()
        g.moveTo(a, c)
        g.quadraticCurveTo(a + (calm ? 8 : Math.sin(t + i) * 14), c - h * 0.08, a + (calm ? 4 : Math.sin(t * 0.8 + i) * 22), c - h * 0.16)
        g.stroke()
      }
      // lying in the mud, and not moving at all
      oval(g, 'rgb(10 18 52 / 0.7)', w * SPOT[0], h * (SPOT[1] + 0.034), h * 0.06, h * 0.014)
      dot(s, w * SPOT[0], h * SPOT[1], h * 0.036)
      g.restore()
      g.strokeStyle = `rgb(255 244 220 / ${0.34 + 0.4 * Math.max(lit, p)})`
      g.lineWidth = h * 0.008
      g.beginPath()
      g.arc(x, y, h * 0.3, 0, 7)
      g.stroke()
      // rings on the surface die down while the lamp holds still over it
      if (!calm) for (let i = 0; i < 3; i++) {
        const q = (t * 0.22 + i / 3) % 1
        g.strokeStyle = `rgb(143 211 212 / ${(1 - q) * 0.3 * (1 - p)})`
        g.lineWidth = h * 0.006
        g.beginPath()
        g.ellipse(w * SPOT[0], h * SPOT[1], h * q * 0.6, h * q * 0.24, 0, 0, 7)
        g.stroke()
      }
      // the net comes down over it, slowly
      if (p > 0.05) {
        const ny = mix(-h * 0.1, h * (SPOT[1] - 0.075), ease(p))
        g.strokeStyle = CREAM
        g.lineWidth = h * 0.009
        g.beginPath()
        g.moveTo(w * SPOT[0], -10)
        g.lineTo(w * SPOT[0], ny)
        g.moveTo(w * SPOT[0] + h * 0.075, ny + h * 0.09)
        g.arc(w * SPOT[0], ny + h * 0.075, h * 0.075, 0.2, Math.PI - 0.2, true)
        g.stroke()
      }
    }
    dark(s, w * 0.5, h * 0.5, w * 0.98, 0.4)
  },
  hit: (b) => {
    const hop = (at: number, i: number) => note({ f: 150 * 2 ** (i * 0.34), to: 260 * 2 ** (i * 0.34), type: 'triangle', dur: 0.16, vol: 0.07, at })
    if (b === 0) [0.4, 1.55, 3.2].forEach(hop)
    if (b === 2) for (let i = 0; i < 5; i++) hop(i * 1.05 + 0.1, 3 + i)
    if (b === 3) sfx('passo-concreto', { vol: 0.3, at: 0.2 }), note({ f: 120, to: 900, type: 'triangle', dur: 0.5, vol: 0.08, at: 2.6 })
    if (b === 4) sfx('agua', { vol: 0.25 }), hush({ f: 260, q: 0.6, dur: 1.4, vol: 0.05, attack: 0.4 })
  },
  work: (p) => {
    if (Math.random() < 0.04) note({ f: 240 - p * 70, to: 220 - p * 70, type: 'sine', dur: 0.3, vol: 0.02, attack: 0.08 })
  },
}
