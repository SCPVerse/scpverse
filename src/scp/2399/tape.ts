// The tape of SCP-2399: an observing notebook from 1665. A star falls into Jupiter, and a week later the planet has a spot
// that was not there. Your part is the eyepiece: turn it, and what is inside the spot comes into focus.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const INK = '#3a2018'
/** The planet as somebody drew it by candlelight: a circle, a few bands, some brown wash. `spot`: 0 to 1. */
const drawn = (s: Shot, x: number, y: number, r: number, bands: number, spot: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.beginPath()
  g.arc(0, 0, r, 0, 7)
  g.clip()
  oval(g, '#f0dcb4', 0, 0, r)
  const B = [-0.62, -0.34, -0.1, 0.2, 0.44, 0.7]
  B.forEach((b, i) => {
    const k = ease(bands * B.length - i)
    if (k <= 0) return
    const half = Math.sqrt(1 - b * b) * r
    g.strokeStyle = i % 2 ? 'rgb(168 92 52 / 0.55)' : 'rgb(140 74 44 / 0.75)'
    g.lineWidth = r * (i % 2 ? 0.07 : 0.12)
    g.beginPath()
    for (let q = 0; q <= 24 * k; q++) g.lineTo(-half + (2 * half * q) / 24, b * r + (rnd(q + i * 40) - 0.5) * r * 0.03 + Math.cos((q / 24 - 0.5) * 2.4) * r * 0.05)
    g.stroke()
  })
  if (spot > 0) {
    oval(g, '#f0dcb4', r * 0.2, r * 0.32, r * 0.31, r * 0.17)
    g.strokeStyle = '#a8321c'
    g.lineWidth = r * 0.028
    g.beginPath()
    for (let a = 0; a < 44 * spot; a++) { const z = 1 - a / 52; g.lineTo(r * 0.2 + Math.cos(a * 0.55) * r * 0.25 * z, r * 0.32 + Math.sin(a * 0.55) * r * 0.125 * z) }
    g.stroke()
  }
  g.restore()
  g.strokeStyle = INK
  g.lineWidth = Math.max(2, r * 0.018)
  g.beginPath()
  for (let a = 0; a <= 60; a++) g.lineTo(x + Math.cos((a / 60) * 6.283) * (r + (rnd(a) - 0.5) * r * 0.012), y + Math.sin((a / 60) * 6.283) * (r + (rnd(a + 9) - 0.5) * r * 0.012))
  g.stroke()
}
const page = (s: Shot, date: string, slide = 0) => {
  const { g, w, h } = s
  g.save()
  g.translate(slide * w, 0)
  g.fillStyle = '#e9d5ab'
  g.fillRect(w * 0.08, -4, w * 0.84, h + 8)
  g.fillStyle = 'rgb(120 72 40 / 0.16)'
  for (let i = 0; i < 9; i++) g.fillRect(w * 0.12, h * (0.1 + i * 0.1), w * (0.2 + rnd(i + date.length) * 0.05), h * 0.008)
  g.fillStyle = INK
  g.font = `italic 700 ${Math.round(h * 0.075)}px 'Courier Prime', serif`
  g.textAlign = 'left'
  g.fillText(date, w * 0.12, h * 0.2)
  g.restore()
}
/** The planet through the glass. */
const lens = (s: Shot, r: number) => {
  const { g, w, h } = s
  g.fillStyle = '#120a0e'
  g.beginPath()
  g.rect(0, 0, w, h)
  g.moveTo(w / 2 + r, h / 2)
  g.arc(w / 2, h / 2, r, 0, Math.PI * 2, true)
  g.fill()
  g.strokeStyle = '#8a5a2e'
  g.lineWidth = h * 0.03
  g.beginPath()
  g.arc(w / 2, h / 2, r + h * 0.015, 0, 7)
  g.stroke()
}
const globe = (s: Shot, x: number, y: number, r: number) => {
  const { g } = s
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  g.fillStyle = '#efd7ab'
  g.fillRect(x - r, y - r, r * 2, r * 2)
  ;[[-0.7, 0.16, '#b98a62'], [-0.38, 0.2, '#a85a34'], [-0.02, 0.05, '#cf9a66'], [0.2, 0.16, '#9c4a2a'], [0.6, 0.1, '#c08a5c'], [0.8, 0.2, '#94705a']].forEach(([a, z, c]) => { g.fillStyle = c as string; g.fillRect(x - r, y + (a as number) * r, r * 2, (z as number) * r) })
  const q = g.createRadialGradient(x - r * 0.3, y - r * 0.2, r * 0.3, x, y, r)
  q.addColorStop(0, 'rgb(30 8 16 / 0)')
  q.addColorStop(1, 'rgb(30 8 16 / 0.7)')
  g.fillStyle = q
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
}
/** The spot from near by, `f` out of focus. In focus there is a shape in the middle of it, and one light. */
const near = (s: Shot, f: number, l: number) => {
  const { g, w, h, t, calm } = s
  fill(s, '#e9cfa2')
  for (let i = 0; i < 12; i++) {
    g.strokeStyle = ['#c98a58', '#f4e2bd', '#a85a34'][i % 3]
    g.lineWidth = h * 0.05
    g.beginPath()
    for (let q = 0; q <= 20; q++) { const x = q / 20, d = Math.exp(-(((x - 0.5) / 0.27) ** 2)), y = (i + 0.5) / 12 - 0.5; g.lineTo(x * w, h * (0.5 + y * 1.1 + Math.sign(y) * d * 0.3 * (1 - Math.abs(y)))) }
    g.stroke()
  }
  const turn = calm ? 0 : t * 0.22
  for (let i = 0; i < 9; i++) {
    const k = 1 - i / 9.4
    g.save()
    g.translate(w / 2, h / 2)
    g.scale(1, 0.55)
    g.rotate(-turn * (1 + i * 0.1) - i * 0.5)
    oval(g, ['#efc79a', '#c8633c', '#a93d24', '#d07a4c', '#9a3320', '#b9502f', '#7c241a', '#a03a24', '#5e1712'][i], h * 0.02 * i * 0.4, 0, h * 0.68 * k, h * 0.6 * k)
    g.restore()
  }
  if (f < 1) {
    g.save()
    g.globalAlpha = 1 - f
    g.translate(w / 2, h / 2)
    g.scale(h / 190, h / 190)
    g.fillStyle = '#25080c'
    g.beginPath()
    ;[[-46, 2], [-20, -11], [-13, -21], [8, -20], [15, -11], [50, -3], [42, 7], [4, 14], [-24, 12]].forEach(([x, y]) => g.lineTo(x, y))
    g.closePath()
    g.fill()
    g.strokeStyle = 'rgb(255 180 120 / 0.5)'
    g.lineWidth = 1
    g.beginPath()
    ;[[-46, 2], [-20, -11], [-13, -21], [8, -20]].forEach(([x, y]) => g.lineTo(x, y))
    g.stroke()
    g.restore()
    if (l) glow(g, w * 0.5, h * 0.48, h * 0.3 * l, [255, 236, 180], 0.95 * (1 - f))
  }
}

export const tape: Reel = {
  id: '2399',
  cls: 'Keter',
  route: '/scp/2399',
  ink: '#c4552f',
  say: [
    [TX('October 1665. An astronomer sees a star cross the sky far too fast.', 'Outubro de 1665. Um astrônomo vê uma estrela cruzar o céu depressa demais.'), TX('It slows down, turns, and goes into Jupiter.', 'Ela freia, faz a curva e entra em Júpiter.')],
    [TX('A broken machine of war, repairing itself.', 'Uma máquina de guerra quebrada, que se conserta sozinha.'), TX('Orders keep coming for it from another galaxy.', 'E chegam ordens para ela, de outra galáxia.')],
    [TX('He had always drawn the planet with bands and nothing else.', 'Ele sempre tinha desenhado o planeta só com as faixas.'), TX('One week after the star, there was a red spot.', 'Uma semana depois da estrela, havia uma mancha vermelha.')],
    [TX('Three centuries later, the machine is still in there.', 'Três séculos depois, a máquina continua lá dentro.'), TX('A ring of satellites stands between it and its orders.', 'Um anel de satélites fica entre ela e as ordens.')],
  ],
  ask: TX('Turn the eyepiece', 'Gire a lente'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    if (b === 0) {
      fill(s, '#1d0f1a')
      for (let i = 0; i < 30; i++) oval(g, 'rgb(255 230 200 / 0.6)', rnd(i) * w, rnd(i + 50) * h, h * 0.003 * (1 + (i % 3)))
      const [x, y, r] = [w * 0.5, h * 0.54, h * 0.2]
      globe(s, x, y, r)
      const go = span(k, 0.12, 0.74)
      // straight in, slower and slower, then round and down
      const pt = (v: number): [number, number] => v < 0.72 ? [mix(w * 0.98, w * 0.66, ease(v / 0.72)), mix(h * 0.1, h * 0.2, v / 0.72)] : [mix(w * 0.66, x + r * 0.3, ease((v - 0.72) / 0.28)), mix(h * 0.2, y + r * 0.36, ((v - 0.72) / 0.28) ** 2)]
      if (go > 0 && go < 1) {
        g.lineCap = 'round'
        for (let i = 0; i < 16; i++) { const v = Math.max(0, go - i * 0.016), o = pt(v), n = pt(Math.max(0, v - 0.016)); g.strokeStyle = `rgb(255 240 210 / ${0.9 - i * 0.055})`; g.lineWidth = h * 0.012 * (1 - i / 18); g.beginPath(); g.moveTo(...o); g.lineTo(...n); g.stroke() }
        glow(g, ...pt(go), h * 0.07, [255, 244, 214], 0.9)
      }
      const f = span(k, 0.74, 0.84) * (1 - span(k, 0.86, 1))
      if (f > 0) glow(g, x + r * 0.3, y + r * 0.36, h * 0.24 * f, [255, 210, 150], 0.9 * f)
      lens(s, h * 0.45)
    } else if (b === 2) {
      fill(s, '#3a2218')
      const dates = [s.L === 'en' ? 'before' : 'antes', '8.X.1665', '15.X.1665']
      const i = Math.min(2, Math.floor(k * 2.6))
      const q = k * 2.6 - i
      const at = calm ? 0 : (1 - ease(q * 5)) * 0.95
      if (i && at > 0) page(s, dates[i - 1]), drawn(s, w * 0.6, h * 0.52, h * 0.34, 1, 0)
      page(s, dates[i], i ? at : 0)
      drawn(s, w * (0.6 + (i ? at : 0)), h * 0.52, h * 0.34, i === 0 ? span(q, 0, 0.7) : 1, i === 2 ? (calm ? 1 : span(k, 0.82, 0.97)) : 0)
      glow(g, w * 0.1, h * 0.1, h * 0.7, [255, 190, 100], 0.2)
    } else if (b === 3) {
      near(s, 1, 0)
      // the line, and what stands in its way
      const c = [w * 0.66, h * 0.3]
      g.strokeStyle = '#eafff7'
      g.lineWidth = h * 0.012
      g.lineJoin = 'round'
      const run = calm ? 0 : t * 0.7
      g.beginPath()
      for (let i = 0; i <= 60; i++) { const v = i / 60, o = Math.sin((v * 9 - run) * 6.28) * h * 0.016; g.lineTo(mix(w * 0.86, c[0], v) + o, mix(-h * 0.06, c[1], v) + o * 0.5) }
      g.stroke()
      const on = ease((k - 0.42) * 5)
      if (on < 1) { g.globalAlpha = 1 - on; g.beginPath(); for (let i = 0; i <= 40; i++) { const v = i / 40, o = Math.sin((v * 5 - run) * 6.28) * h * 0.016; g.lineTo(mix(c[0], w * 0.52, v) + o, mix(c[1], h * 0.5, v)) } g.stroke(); g.globalAlpha = 1 }
      g.save()
      g.translate(mix(w * 1.1, c[0], on), c[1])
      glow(g, 0, 0, h * 0.2, [217, 255, 240], 0.4)
      g.fillStyle = '#4a3a62'
      g.fillRect(-h * 0.16, -h * 0.035, h * 0.32, h * 0.07)
      g.fillStyle = '#fdf3dc'
      g.fillRect(-h * 0.045, -h * 0.055, h * 0.09, h * 0.11)
      g.restore()
    } else {
      near(s, 1 - ease(p * 1.1), ease((p - 0.5) * 2))
      // out of focus is a second picture beside the first
      if (p < 0.9 && !calm) { g.globalAlpha = 0.4 * (1 - p); g.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height, w * 0.05 * (1 - p), h * 0.03 * (1 - p), w, h); g.globalAlpha = 1 }
      lens(s, h * 0.46)
    }
    dark(s, w * 0.5, h * 0.5, w * 0.9, 0.5)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 500, to: 1500, q: 1.2, dur: 1.6, vol: 0.05, attack: 0.7, at: 0.5 }), note({ f: 64, to: 46, dur: 1.4, vol: 0.09, attack: 0.1, at: 2.8 })
    if (b === 2) hush({ f: 1700, q: 0.8, dur: 0.18, vol: 0.05 })
    if (b === 3) [196, 294, 392, 349, 294].forEach((f, i) => note({ f, dur: 0.5, vol: 0.035, at: i * 0.3, attack: 0.03 })), hush({ f: 800, q: 0.6, dur: 2.6, vol: 0.05, at: 2, attack: 0.3 })
  },
  work: (p) => note({ f: 90 + p * 40, dur: 0.12, vol: 0.05, type: 'triangle' }),
}
