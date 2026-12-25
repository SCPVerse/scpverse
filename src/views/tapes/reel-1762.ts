// The tape of SCP-1762: a silver box, the dragons that came out of it, and the last one. The dragons and the box are
// the page's own drawings.
import { hush, note } from '../../audio/sound'
import { drawBox, drawWest, paperOf, puff, RED, type Box, type Pose } from '../pages/scp1762-art'
import { ease, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const LID: [string[], string[]] = [['HERE BE', 'DRAGONS'], []]
const LIDPT: [string[], string[]] = [['AQUI HÁ', 'DRAGÕES'], []]
/** The pale room of the page. `d`: how late it is over there. */
const room = (s: Shot, d = 0) => {
  const { g, w, h } = s
  const c = (a: number[], b: number[]) => rgb(a.map((v, i) => Math.round(mix(v, b[i], d))))
  g.fillStyle = c([247, 243, 233], [190, 192, 212])
  g.fillRect(0, 0, w, h)
  g.fillStyle = c([255, 253, 244], [214, 218, 236])
  for (const x of [0.34, 0.56, 0.78]) poly(g, g.fillStyle as string, [w * x, 0, w * (x + 0.15), 0, w * (x - 0.09), h, w * (x - 0.24), h])
  const f = g.createLinearGradient(0, h * 0.62, 0, h)
  const [a, b] = [[232, 224, 209], [168, 170, 194]]
  f.addColorStop(0, rgb(a.map((v, i) => Math.round(mix(v, b[i], d))), 1, 0))
  f.addColorStop(0.4, c(a, b))
  g.fillStyle = f
  g.fillRect(0, h * 0.62, w, h * 0.38)
}
const box = (s: Shot, x: number, y: number, k: number, lid: number): Box => ({ x: s.w * x, y: s.h * y, k, lid, burn: 0, sag: 0, shake: 0, glow: 0, old: 1, now: 0, lift: 0 })
const words = (s: Shot) => (s.L === 'en' ? LID : LIDPT)
const dragon = (s: Shot, i: number, x: number, y: number, size: number, dx: number, dy: number, o: Partial<Pose> = {}) => {
  const beat = s.calm ? 0.4 : Math.sin(s.t * (6 + (i % 4)) + i * 2.1)
  const l = Math.hypot(dx, dy, 0.3) || 1
  const pose: Pose = { x, y, s: size, f: [dx / l, -dy / l, 0.3 / l], roll: Math.sin(i + s.t) * 0.2, up: 0.18 + beat * 0.8, out: Math.sin(s.t * 6 + i - 0.9) * 0.5, fold: 0, droop: 0, paper: paperOf(i), dots: i % 3 === 0, crumple: 0, seed: i * 17, alpha: 1, ...o }
  drawWest(s.g, pose, [size * 0.5, size * 0.65, 0.12])
  drawWest(s.g, pose, null)
  s.g.globalAlpha = 1
}
const smoke = (s: Shot, x: number, y: number, n: number, k: number, u: number) => {
  for (let i = 0; i < n; i++) {
    const a = (k * 1.4 + rnd(i)) % 1
    s.g.save()
    s.g.globalAlpha = 0.7 * (1 - a) * Math.min(1, a * 6)
    s.g.translate(x + (rnd(i + 9) - 0.5) * u * (1 + a * 2), y - a * u * 1.9)
    s.g.rotate(i)
    const z = u * (0.5 + a * 0.9)
    s.g.drawImage(puff('26 26 34'), -z / 2, -z / 2, z, z)
    s.g.restore()
  }
}
/** Where the dragon number i is at the time t: big slow loops that stay in the middle of the picture. */
const loop = (s: Shot, i: number): [number, number, number, number] => {
  const t = s.t * (0.55 + rnd(i) * 0.4) + i * 2.4
  const rx = s.w * (0.1 + rnd(i + 30) * 0.3)
  const ry = s.h * (0.07 + rnd(i + 60) * 0.2)
  return [s.w * 0.5 + Math.cos(t) * rx, s.h * 0.36 + Math.sin(t * 1.3) * ry, -Math.sin(t) * rx, Math.cos(t * 1.3) * 1.3 * ry]
}
/** The red paper, from a ball in the hand (0) to a sheet that can be read (1). */
const sheet = (s: Shot, k: number) => {
  const { g, w, h } = s
  const N = 7
  const M = 6
  const u = mix(h * 0.17, h * 0.34, ease(k))
  const at = (i: number, j: number): [number, number, number] => {
    const c = (1 - k) ** 1.2
    const n = i * 13 + j * 7
    const x = (i / N) * 2 - 1
    const y = (j / M) * 2 - 1
    const round = 1 - c * 0.22 * (x * x + y * y)
    return [w * 0.5 + (x * 1.12 * round + (rnd(n) - 0.5) * 0.36 * c) * u, h * 0.42 + (y * 0.94 * round + (rnd(n + 50) - 0.5) * 0.36 * c) * u, (rnd(n + 90) - 0.5) * c]
  }
  oval(g, 'rgb(40 44 80 / 0.25)', w * 0.52, h * 0.42 + u * 0.98, u * 1.05, u * 0.14)
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      const edge = i === 0 || j === 0 || i === N - 1 || j === M - 1
      for (const [p, q, r, e] of [[a, b, c, 0], [a, c, d, 1]] as [number[], number[], number[], number][]) {
        const lit = 0.86 + (p[2] - r[2]) * 0.62 + (q[2] - p[2]) * 0.3 - e * 0.03 * (1 - k)
        const red = edge || rnd(i * 3 + j * 11 + e) < (0.86 - k) * 0.6
        const col = red ? [211, 32, 44] : [255, 250, 242]
        poly(g, rgb(col.map((v) => Math.min(255, Math.round(v * Math.min(1.08, lit))))), [p[0], p[1], q[0], q[1], r[0], r[1]])
        g.strokeStyle = g.fillStyle
        g.lineWidth = 1.2
        g.stroke()
      }
    }
  const a = span(k, 0.34, 0.9)
  if (!a) return
  g.save()
  g.globalAlpha = a
  g.fillStyle = '#20233a'
  g.textAlign = 'center'
  g.font = `700 ${u * 0.2}px 'Courier Prime', monospace`
  const ls = s.L === 'en' ? ['The war is here.', 'Goodbye.'] : ['A guerra chegou.', 'Adeus.']
  ls.forEach((l, i) => g.fillText(l, w * 0.5, h * 0.42 + (i - 0.2) * u * 0.4, u * 1.5))
  g.restore()
}

export const reel1762: Reel = {
  id: '1762',
  cls: 'Neutralized',
  route: '#/scp/1762',
  ink: '#6f5aa8',
  say: [
    [TX('This box used to open by itself.', 'Esta caixa se abria sozinha.'), TX('What came out was made of paper, and it flew.', 'O que saía dela era de papel, e voava.')],
    [TX('Cardboard, sprayed silver, empty inside.', 'De papelão, pintada de prata, vazia por dentro.'), TX('On the lid, in marker: here be dragons.', 'Na tampa, em canetão: aqui há dragões.')],
    [TX('They played for two or three hours and went back in.', 'Eles brincavam por duas ou três horas e voltavam.'), TX('Sometimes a message stayed on the lid.', 'Às vezes ficava um recado na tampa.')],
    [TX('One day only twenty came. Then ten. Then five.', 'Um dia só vieram vinte. Depois dez. Depois cinco.'), TX('The last one was red, and it came crumpled.', 'O último era vermelho, e veio amassado.')],
  ],
  ask: TX('Rub the paper flat', 'Alise o papel'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      room(s)
      const lid = k < 0.2 ? 0 : k < 0.34 ? (Math.sin(k * 90) > 0 && !s.calm ? 0.12 : 0.04) : mix(0.1, 2.05, span(k, 0.34, 0.5))
      const o = box(s, 0.5, 0.86, 11.5, lid)
      drawBox(g, o, words(s), 'back')
      for (let i = 0; i < 9; i++) {
        const a = span(k, 0.52 + i * 0.035, 0.86 + i * 0.05)
        if (!a) continue
        const [x, y, dx, dy] = loop(s, i)
        dragon(s, i, mix(w * 0.5, x, a), mix(h * 0.62, y, a), h * (0.062 + rnd(i + 5) * 0.03), a < 0.7 ? x - w * 0.5 : dx, a < 0.7 ? -h * 0.4 : dy)
      }
      drawBox(g, o, words(s), 'front')
      if (k > 0.33) smoke(s, w * 0.5, h * 0.6, 14, k, h * 0.2 * (1 - span(k, 0.72, 1)))
      return
    }
    if (b === 2) {
      room(s, 0.15)
      const home = span(k, 0.36, 0.6)
      const o = box(s, 0.5, 0.88, 9.6, mix(2.05, 0, span(k, 0.6, 0.67)))
      drawBox(g, o, words(s), 'back')
      drawBox(g, o, words(s), 'front')
      if (home < 1) for (let i = 0; i < 34; i++) {
        const a = span(k, 0.36 + rnd(i) * 0.1, 0.5 + rnd(i) * 0.1)
        if (a >= 1) continue
        const [x, y, dx, dy] = loop(s, i)
        dragon(s, i, mix(x, w * 0.5, a), mix(y, h * 0.66, a), h * (0.044 + rnd(i + 5) * 0.03) * (1 - a * 0.4), a ? w * 0.5 - x : dx, a ? h * 0.66 - y : dy)
      }
      const m = span(k, 0.7, 0.8)
      if (m) {
        g.save()
        g.globalAlpha = m
        g.translate(w * 0.52, h * 0.6 - (1 - m) * 20)
        g.transform(1, -0.16, 0.12, 0.62, 0, 0)
        g.shadowColor = 'rgb(30 34 70 / 0.45)'
        g.shadowBlur = 10
        g.shadowOffsetY = 6
        g.fillStyle = '#fffdf6'
        g.fillRect(-64, -46, 128, 92)
        g.shadowColor = 'transparent'
        g.fillStyle = '#5b6480'
        for (let i = 0; i < 4; i++) g.fillRect(-46, -28 + i * 18, i === 3 ? 50 : 90 - (i % 2) * 16, 4)
        g.restore()
      }
      return
    }
    if (b === 3) {
      room(s, mix(0.25, 1, k))
      const n = k < 0.2 ? 20 : k < 0.36 ? 10 : k < 0.52 ? 5 : 0
      if (n) {
        for (let i = 0; i < n; i++) {
          const x = w * 0.5 + (((i * 7) % n) / (n - 1) - 0.5) * w * 0.56 - k * w * 0.06
          const y = h * (0.6 + ((i * 3) % 5) * 0.045) - (s.calm ? 0 : Math.abs(Math.sin(s.t * 5 + i)) * 4)
          dragon(s, i, x, y, h * 0.075, -1, 0, { up: 1.12, out: 0.16, fold: 0.55, roll: 0 })
        }
        return
      }
      const f = span(k, 0.56, 0.86)
      const x = w * 0.5 + (s.calm ? 0 : Math.sin(k * 22) * w * 0.03 * (1 - f))
      oval(g, 'rgb(40 44 80 / 0.2)', w * 0.5, h * 0.62, h * 0.16 * f, h * 0.02)
      dragon(s, 1, x, mix(h * 0.2, h * 0.58, f), h * 0.15, 0.8, f < 1 ? -0.5 : 0, { paper: RED, dots: false, crumple: 0.16, droop: f, fold: f * 0.6, up: mix(0.6, 1, f), out: 0.1 })
      return
    }
    room(s, 1)
    sheet(s, s.p)
  },
  hit: (b) => {
    if (b === 0 || b === 2) [0, 4, 7].forEach((n, i) => note({ f: 440 * 2 ** (n / 12), dur: 1.6, vol: 0.03, at: 0.3 + i * 0.2 }))
    if (b === 3) [0, 3, 7].forEach((n, i) => note({ f: 330 * 2 ** (-n / 12), dur: 2, vol: 0.035, at: i * 0.4 }))
    for (let i = 0; i < 5; i++) hush({ f: 2600 + i * 400, q: 1.4, dur: 0.06, vol: 0.06, at: i * 0.08 })
  },
  work: (p) => hush({ f: 2200 + p * 2200, q: 1.6, dur: 0.07, vol: 0.12 }),
}
