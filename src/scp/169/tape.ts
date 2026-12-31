// The tape of SCP-169: photographs of the same islands, week after week, and they are never where the pencil left them. The
// last picture is still on the table. Your part is the one the Foundation does: rub the islands out before anybody sees.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const ISLES: [number, number, number][] = [[-0.3, 0.04, 0.05], [-0.17, -0.05, 0.036], [-0.05, 0.03, 0.064], [0.1, -0.03, 0.044], [0.21, 0.05, 0.035], [0.32, -0.02, 0.055]]
const shape = (g: CanvasRenderingContext2D, x: number, y: number, r: number, i: number) => {
  g.beginPath()
  for (let j = 0; j < 26; j++) {
    const a = (j / 26) * Math.PI * 2
    const d = r * (1 + 0.16 * Math.sin(a * 2 + i) + 0.12 * Math.sin(a * 3 + i * 2) + 0.07 * Math.sin(a * 7 + i * 3))
    g.lineTo(x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.78)
  }
  g.closePath()
}
/** The archipelago, `u` to the unit. */
const group = (s: Shot, x: number, y: number, u: number, gone = 0) => {
  const { g } = s
  ISLES.forEach(([ix, iy, r], i) => {
    g.globalAlpha = 1 - gone
    g.fillStyle = 'rgb(124 190 160 / 0.6)'
    shape(g, x + ix * u, y + iy * u, r * u * 1.28, i), g.fill()
    g.fillStyle = '#8a9358'
    shape(g, x + ix * u, y + iy * u, r * u, i), g.fill()
    g.strokeStyle = '#f0f4e2', g.lineWidth = Math.max(1, u * 0.004), g.stroke()
    g.fillStyle = '#5f6b45'
    shape(g, x + ix * u + r * u * 0.15, y + iy * u + r * u * 0.1, r * u * 0.45, i + 3), g.fill()
  })
  g.globalAlpha = 1
}
/** Where they were drawn, in red pencil. */
const pencil = (s: Shot, x: number, y: number, u: number, a = 1) => {
  const { g } = s
  g.globalAlpha = a
  g.strokeStyle = '#ff7a4a'
  g.lineWidth = Math.max(2, u * 0.007)
  ISLES.forEach(([ix, iy, r], i) => (shape(g, x + ix * u, y + iy * u, r * u * 1.04, i), g.stroke()))
  g.globalAlpha = 1
}
const photo = (s: Shot, x: number, y: number, pw: number, ph: number, turn: number, f: () => void) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = 'rgb(0 0 0 / 0.35)'
  g.fillRect(-pw / 2 + 6, -ph / 2 + 9, pw, ph)
  g.fillStyle = '#efead6'
  g.fillRect(-pw / 2 - 6, -ph / 2 - 6, pw + 12, ph + 12)
  g.beginPath()
  g.rect(-pw / 2, -ph / 2, pw, ph)
  g.clip()
  g.fillStyle = '#12595b'
  g.fillRect(-pw / 2, -ph / 2, pw, ph)
  g.strokeStyle = 'rgb(240 244 226 / 0.22)'
  g.lineWidth = 1.5
  g.beginPath()
  for (let i = -3; i <= 3; i++) g.moveTo((i * pw) / 7, -ph / 2), g.lineTo((i * pw) / 7, ph / 2), g.moveTo(-pw / 2, (i * ph) / 5), g.lineTo(pw / 2, (i * ph) / 5)
  g.stroke()
  f()
  g.restore()
}
const desk = (s: Shot) => { fill(s, '#3a2c1c'); for (let i = 0; i < 6; i++) (s.g.fillStyle = `rgb(20 14 8 / ${0.1 + rnd(i) * 0.12})`), s.g.fillRect(0, s.h * (i / 6), s.w, s.h * 0.012); glow(s.g, s.w * 0.5, s.h * 0.45, s.w * 0.6, [255, 226, 170], 0.32) }

export const tape: Reel = {
  id: '169',
  cls: 'Keter',
  route: '/scp/169',
  ink: '#1c6f6a',
  say: [
    [TX('The pencil is from last year.', 'O lápis é do ano passado.'), TX('The islands have moved since.', 'As ilhas já saíram do lugar.')],
    [TX('An animal between 2,000 and 8,000 km long.', 'Um animal de 2.000 a 8.000 km de comprimento.'), TX('The islands are part of its back.', 'As ilhas são parte das costas dele.')],
    [TX('Less than a kilometre a week.', 'Menos de um quilômetro por semana.'), TX('Too slow to feel.', 'Devagar demais para sentir.')],
    [TX('Under the water, the rock goes on.', 'Embaixo da água, a pedra continua.'), TX('Every three months it rises a little.', 'A cada três meses, ela sobe um pouco.')],
  ],
  ask: TX('Rub the islands out', 'Apague as ilhas da foto'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const u = Math.min(w * 0.86, h * 1.5)
    if (b === 0) {
      // the photograph slides under the tracing, and they do not meet
      desk(s)
      const q = ease(k * 1.8)
      photo(s, w * 0.5, h * mix(calm ? 0.5 : 0.62, 0.5, q), w * 0.82, h * 0.78, -0.015, () => { group(s, u * 0.045, 0, u); pencil(s, -u * 0.045, u * 0.025, u, span(k, 0.28, 0.5)) })
    } else if (b === 2) {
      desk(s)
      // one picture a week: it changes slowly enough to be looked at
      const n = Math.min(5, Math.floor(k * 6))
      const step = calm ? 1 : ease((k * 6 - n) * 5)
      for (let i = 0; i <= n; i++) {
        const drop = i === n ? step : 1
        photo(s, w * (0.5 + (rnd(i + 3) - 0.5) * 0.03), h * (0.5 + (rnd(i + 8) - 0.5) * 0.03 - (1 - drop) * 0.12), w * 0.8, h * 0.76, (rnd(i) - 0.5) * 0.05, () => { group(s, u * (-0.06 + i * 0.028), u * (0.02 - i * 0.008), u); pencil(s, -u * 0.06, u * 0.02, u) })
      }
    } else if (b === 3) {
      // in section: birds and a hut on top, and the picture goes down past them
      const go = ease(k * 1.5)
      const lift = calm ? 0 : Math.sin(span(k, 0.55, 1) * Math.PI) * h * 0.022
      const top = h * mix(0.62, 0.2, go)
      const z = mix(1, 0.62, go)
      fill(s, '#bfcfb8')
      poly(g, '#dfe3c6', [0, top - h * 0.12, w, top - h * 0.16, w, top, 0, top])
      const q = g.createLinearGradient(0, top, 0, h)
      q.addColorStop(0, '#1c6f6a'), q.addColorStop(1, '#06262b')
      g.fillStyle = q
      g.fillRect(0, top, w, h)
      g.save()
      g.translate(w * 0.5, top - lift)
      g.scale(z, z)
      // plate over plate, each one going out of the picture
      for (let i = 3; i >= -3; i--) {
        const x = i * w * 0.42
        g.beginPath()
        g.moveTo(x - w * 0.24, h * 0.9)
        g.bezierCurveTo(x - w * 0.23, h * 0.2, x - w * 0.12, h * 0.07, x - w * 0.05, h * 0.02)
        g.lineTo(x - w * 0.02, -h * 0.035 - (i === 0 ? h * 0.05 : 0)), g.lineTo(x + w * 0.05, -h * 0.05 - (i === 0 ? h * 0.03 : 0)), g.lineTo(x + w * 0.1, h * 0.02)
        g.bezierCurveTo(x + w * 0.22, h * 0.1, x + w * 0.27, h * 0.3, x + w * 0.25, h * 0.9)
        g.closePath()
        g.fillStyle = i % 2 ? '#3b5a48' : '#44664f'
        g.fill()
        g.strokeStyle = '#0a2f34', g.lineWidth = h * 0.012, g.stroke()
        g.strokeStyle = 'rgb(150 168 104 / 0.45)', g.lineWidth = h * 0.007
        for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(x - w * 0.17 + j * w * 0.018, h * (0.24 + j * 0.13)); g.quadraticCurveTo(x, h * (0.06 + j * 0.13), x + w * 0.19 - j * w * 0.01, h * (0.25 + j * 0.13)); g.stroke() }
        oval(g, '#7f8a50', x + w * 0.02, -h * 0.034 - (i === 0 ? h * 0.034 : 0), w * 0.045, h * 0.014, -0.06)
      }
      g.fillStyle = '#d4602f', g.fillRect(-w * 0.006, -h * 0.108, w * 0.03, h * 0.028)
      g.fillStyle = '#8f3116', g.fillRect(-w * 0.009, -h * 0.114, w * 0.036, h * 0.009)
      g.restore()
      g.fillStyle = 'rgb(190 226 206 / 0.75)', g.fillRect(0, top - 1.5, w, 3)
      for (let i = 0; i < 5; i++) { const x = w * (0.3 + rnd(i) * 0.4) + (calm ? 0 : Math.sin(t * 0.6 + i) * w * 0.03), y = top - h * (0.16 + rnd(i + 5) * 0.12); g.strokeStyle = '#33413a', g.lineWidth = 2, g.beginPath(), g.moveTo(x - 8, y - 3), g.quadraticCurveTo(x - 3, y - 5, x, y), g.quadraticCurveTo(x + 3, y - 5, x + 8, y - 3), g.stroke() }
    } else {
      desk(s)
      photo(s, w * 0.5, h * 0.5, w * 0.82, h * 0.78, 0.01, () => {
        group(s, u * 0.03, 0, u, ease(p))
        // what a rubber leaves: a cleaner patch, and crumbs
        g.globalAlpha = 0.16 * ease(p)
        oval(g, '#d8efe0', u * 0.03, 0, u * 0.46, u * 0.13)
        g.globalAlpha = 1
        for (let i = 0; i < 26 * p; i++) oval(g, 'rgb(236 214 190 / 0.9)', (rnd(i) - 0.5) * u * 0.8, (rnd(i + 30) - 0.2) * h * 0.3, 2 + rnd(i + 60) * 3, 1.6, rnd(i) * 3)
      })
      const [x, y] = [mix(w * 0.5, s.hx * w, s.hold || p > 0 ? 1 : 0.6), mix(h * 0.74, s.hy * h, s.hold || p > 0 ? 1 : 0.4)]
      g.save()
      g.translate(x, y)
      g.rotate(-0.5)
      const e = h * 0.05
      g.fillStyle = 'rgb(0 0 0 / 0.3)', g.fillRect(-e * 0.8, -e * 0.3, e * 2.5, e * 1.2)
      g.fillStyle = '#f1cdb4', g.beginPath(), g.roundRect(-e, -e * 0.5, e * 1.2, e * 1.1, e * 0.24), g.fill()
      g.fillStyle = '#1c6f6a', g.fillRect(0, -e * 0.5, e * 1.5, e * 1.1)
      g.restore()
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.45)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 1400, to: 500, q: 0.9, dur: 0.6, vol: 0.04, attack: 0.05 })
    if (b === 2) for (let i = 0; i < 6; i++) hush({ f: 1200, to: 600, q: 1, dur: 0.16, vol: 0.05, at: i * 0.72, attack: 0.01 })
    if (b === 3) hush({ f: 420, to: 120, q: 0.6, dur: 3.4, vol: 0.05, attack: 0.8 }), note({ f: 33, to: 39, dur: 4, vol: 0.12, at: 1.8, attack: 1.4 })
  },
  work: () => { if (Math.random() < 0.3) hush({ f: 900 + Math.random() * 500, q: 1.1, dur: 0.09, vol: 0.03, attack: 0.02 }) },
}
