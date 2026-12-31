// The tape of SCP-063: a camera on a bathroom shelf for one whole day, and nobody brushes. The page cannot make anybody wait
// that long; the tape can. Your part is to hold the brush to somebody's teeth before the shelf turns to dust.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

/** Tiles that lean towards the cup and then come apart. `q`: 0 fresh, 1 dust. */
const wall = (s: Shot, q: number, cx: number, cy: number, l = 1) => {
  const { g, w, h } = s
  const c = (r: number, y: number, b: number) => `rgb(${Math.round(r * l)} ${Math.round(y * l)} ${Math.round(b * l)})`
  fill(s, c(214, 226, 214))
  const n = h / 6.4
  const lean = (x: number, y: number): [number, number] => {
    const [dx, dy] = [x - cx, y - cy]
    const d = Math.hypot(dx, dy) || 1
    const f = Math.min(h * 0.12 * Math.exp(-((d / (h * 0.52)) ** 2)), d * 0.3) * q
    const v = Math.sin(d / (h * 0.055)) * 0.7
    return [x - (dx / d) * f - (dy / d) * f * v, y - (dy / d) * f * 0.8 + (dx / d) * f * v]
  }
  for (let j = 0; j < 7; j++)
    for (let i = -1; i < w / n + 1; i++) {
      const [x, y] = [i * n, j * n - n * 0.3]
      const d = Math.hypot(x + n / 2 - cx, y + n / 2 - cy) / h
      const k = Math.max(0.12, 1 - Math.max(0, q * 1.5 - 0.62) * Math.max(0, 1 - d * 1.35) * (0.7 + rnd(i * 7 + j) * 0.9))
      const m = (n * (1 - k)) / 2 + n * 0.03
      const p: number[] = []
      for (const [a, b] of [[x + m, y + m], [x + n / 2, y + m], [x + n - m, y + m], [x + n - m, y + n - m], [x + n / 2, y + n - m], [x + m, y + n - m]]) p.push(...lean(a, b))
      const u = rnd(i * 31 + j * 7)
      poly(g, u < 0.5 ? c(159, 199, 182) : c(170, 208, 192), p)
    }
}
const shelf = (s: Shot, y: number, q: number, l = 1) => {
  const { g, w, h } = s
  const p: number[] = [0, y]
  for (let i = 0; i <= 24; i++) p.push((w * i) / 24, y + Math.exp(-(((i / 24 - 0.5) / 0.16) ** 2)) * h * 0.05 * q)
  p.push(w, h, 0, h)
  poly(g, `rgb(${250 * l} ${251 * l} ${245 * l})`, p)
  g.fillStyle = `rgb(60 96 100 / ${0.2 * l})`
  g.fillRect(0, y + h * 0.075, w, h * 0.014)
}
const heap = (s: Shot, x: number, y: number, q: number) => {
  const { g, h } = s
  oval(g, '#9dbcae', x, y + h * 0.008, h * 0.34 * q, h * 0.05 * q)
  for (let i = 0; i < 60 * q; i++) oval(g, i % 2 ? '#7fa595' : '#c4d5c9', x + (rnd(i) - 0.5) * h * 0.95 * q, y + (rnd(i + 70) - 0.3) * h * 0.05, h * (0.003 + rnd(i + 20) * 0.006))
}
/** The brush, bristles up, from its foot. */
const tooth = (s: Shot, x: number, y: number, k: number, a = 0) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(k, k)
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#6ea8d2'; g.beginPath(); g.roundRect(5, -98 + i * 4.6, 13, 4, 1.6); g.fill() }
  g.fillStyle = '#a9d0ea'
  g.beginPath(); g.roundRect(-6, -101, 13, 42, 6); g.roundRect(-3, -64, 6.5, 18, 2); g.roundRect(-6.5, -52, 13, 58, 6); g.fill()
  g.fillStyle = '#d9ecf8'
  g.fillRect(-4, -46, 2.6, 46)
  g.fillStyle = '#1f3f77'
  for (let i = 0; i < 9; i++) if (i !== 3 && i !== 6) g.fillRect(0.6, -44 + i * 4.8, 3.2, 3.4)
  g.restore()
}
const cup = (s: Shot, x: number, y: number, k: number, q: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.transform(1, 0, -0.14 * q, 1, 0, 0)
  g.scale(k, k)
  g.fillStyle = 'rgb(222 238 240 / 0.72)'
  g.beginPath(); g.moveTo(-17, -40); g.quadraticCurveTo(-20 - q * 7, -20, -13, 0); g.lineTo(13, 0); g.quadraticCurveTo(15 + q * 9, -22, 17, -40 + q * 5); g.closePath(); g.fill()
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, -32); g.lineTo(-8, -7); g.stroke()
  g.restore()
}
const clock = (s: Shot, hours: number) => {
  const { g, w, h } = s
  g.font = `700 ${Math.round(h * 0.062)}px 'Sofia Sans', sans-serif`
  g.textAlign = 'left'
  const t = s.L === 'en' ? `${Math.floor(hours)} h without brushing` : `${Math.floor(hours)} h sem escovar`
  g.fillStyle = 'rgb(251 252 247 / 0.94)'
  g.fillRect(w * 0.035, h * 0.13, g.measureText(t).width + h * 0.06, h * 0.092)
  g.fillStyle = '#1f3f77'
  g.fillText(t, w * 0.035 + h * 0.03, h * 0.197)
}
const smile = (s: Shot, x: number, y: number, k: number, clean: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  oval(g, '#d79a73', 6, -44, 190, 186)
  oval(g, '#e6ae86', -4, -48, 184, 182)
  oval(g, 'rgb(214 112 88 / 0.32)', -126, -44, 38, 30)
  oval(g, 'rgb(214 112 88 / 0.32)', 122, -44, 38, 30)
  oval(g, '#d79a73', 0, -84, 36, 24)
  oval(g, '#e6ae86', -2, -94, 33, 24)
  const m = new Path2D('M-88 -16Q0 -34 88 -16Q70 46 0 50Q-70 46 -88 -16z')
  g.fillStyle = '#6d2226'; g.fill(m)
  g.save(); g.clip(m)
  for (let i = -5; i < 5; i++) for (const [a, b, z] of [[-30, 36, 18.4], [11, 40, 17]]) {
    const at = Math.max(0, Math.min(1, clean * 11 - (i + 5)))
    g.fillStyle = `rgb(${mix(190, 255, at)} ${mix(146, 255, at)} ${mix(80, 252, at)})`
    g.beginPath(); g.roundRect(i * z + 1, a, z - 2, b, 5); g.fill()
  }
  g.restore()
  g.strokeStyle = '#c0705e'; g.lineWidth = 8; g.stroke(m)
  g.fillStyle = '#a9a498'
  g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(-60, -58, -104, -26); g.quadraticCurveTo(-50, -14, 0, -30); g.quadraticCurveTo(50, -14, 104, -26); g.quadraticCurveTo(60, -58, 0, -46); g.fill()
  g.restore()
}

export const tape: Reel = {
  id: '063',
  cls: 'Safe',
  route: '/scp/063',
  ink: '#5f9fc9',
  say: [
    [TX('A bathroom shelf in Site-19.', 'A prateleira de um banheiro no Site-19.'), TX('One toothbrush, bristles up.', 'Uma escova de dentes, cerdas para cima.')],
    [TX('Whatever is not alive disappears under the bristles.', 'O que não está vivo some embaixo das cerdas.'), TX('A thief opened safes with it.', 'Um ladrão abria cofres com ela.')],
    [TX('The doctor went a whole day without brushing.', 'O doutor passou um dia inteiro sem escovar.'), TX('Everything within 60 centimetres is bending.', 'Tudo a menos de 60 centímetros está entortando.')],
    [TX('After that comes the dust.', 'Depois vem o pó.'), TX('Only brushing stops it.', 'Só escovar faz parar.')],
  ],
  ask: TX('Brush, and keep brushing', 'Escove, e não pare'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const y = h * 0.78
    const scene = (q: number, l = 1, z = 1) => {
      wall(s, q, w * 0.5, y - h * 0.12, l)
      shelf(s, y, q, l)
      if (q > 0.55) heap(s, w * 0.5, y + h * 0.035 * q, (q - 0.55) * 2.2)
      tooth(s, w * 0.5 + h * 0.005, y + h * 0.03 * q, h * 0.0062 * z, 0.07)
      cup(s, w * 0.5, y + h * 0.045 * q, h * 0.0062 * z, q)
    }
    if (b === 0) {
      scene(0.04, 1, 1 + (calm ? 0 : ease(k) * 0.06))
      glow(g, w * 0.2, h * 0.1, h * 0.8, [255, 255, 240], 0.3)
    } else if (b === 2) {
      // one day goes by, once, slowly enough for anybody's eyes
      const l = 0.74 + 0.26 * Math.cos(k * Math.PI * 2)
      const hours = 10 + k * 28
      // for twenty-four hours it is only a toothbrush
      scene(ease((hours - 24) / 14) * 0.62, l)
      clock(s, hours)
    } else if (b === 3) {
      const q = 0.62 + ease(k) * 0.38
      scene(q)
      if (!calm) for (let i = 0; i < 26; i++) { const u = (t * (0.14 + rnd(i) * 0.12) + rnd(i + 5)) % 1; g.globalAlpha = Math.sin(u * Math.PI) * 0.9; oval(g, '#6f9786', w * 0.5 + (rnd(i + 11) - 0.5) * h * 1.2 - u * h * 0.03, mix(h * 0.06, y, u), h * 0.006); g.globalAlpha = 1 }
      clock(s, 38 + k * 9)
    } else {
      // whoever holds on brushes; the bending stops where it is
      wall(s, 0.8, w * 0.86, h * 0.95)
      const go = s.hold && !calm ? Math.sin(t * 11) : 0
      const z = h * mix(0.0036, 0.0042, ease(p))
      const cx = w * 0.46
      smile(s, cx, h * 0.55, z, p)
      const bx = cx - z * 84 + z * 168 * p
      tooth(s, bx + z * 26 + go * z * 13, h * 0.55 + z * 190, h * 0.0088, -0.12)
      const left = 1 - span(p, 0.1, 0.9)
      if (!calm) for (let i = 0; i < 16 * left; i++) { const u = (t * 0.2 + rnd(i + 5)) % 1; g.globalAlpha = Math.sin(u * Math.PI) * 0.8; oval(g, '#6f9786', rnd(i + 11) * w, u * h, h * 0.006); g.globalAlpha = 1 }
    }
    dark(s, w * 0.5, h * 0.52, w * 0.95, 0.42)
  },
  hit: (b) => {
    if (b === 0) note({ f: 1500, to: 1420, dur: 0.5, vol: 0.02, attack: 0.005 })
    if (b === 2) for (let i = 0; i < 12; i++) hush({ f: 2600, q: 3, dur: 0.03, vol: 0.02, at: i * 0.32 })
    if (b === 3) hush({ f: 3400, to: 1800, q: 0.7, dur: 3, vol: 0.03, attack: 0.8 })
  },
  work: (p) => {
    if (Math.random() < 0.16) hush({ f: 3900 + p * 900, to: 4800, q: 1.1, dur: 0.12, vol: 0.035, attack: 0.03 })
  },
}
