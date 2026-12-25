// The tape of SCP-033. Nothing that records may come within thirty metres of it, so this tape was drawn by hand afterwards:
// the trial of the two sheets of ordinary paper, the sheet that holds it, and one corner that somebody has to check.
// Times and order come from the trial in the file. The value, or anything like it, is not in here either.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { faults, from, middle, type Pt } from '../pages/scp033-sheet'
import { homes, paint, signs, stamp, tool, type Painted } from '../pages/scp033-scene'
import { ease, fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
const kept = new Map<string, Painted>()
/** The same crooked sheet, painted once for each size of screen. */
const sheet = (k: string, v: Pt[]) => {
  const id = `${k}${v.flat().map((n) => n.toFixed(0)).join()}`
  let p = kept.get(id)
  if (!p) {
    if (kept.size > 8) kept.clear()
    kept.set(id, (p = paint(from(v, true, 5), 1.5)))
  }
  return p
}
const table = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#6d3526')
  for (let i = 0; i < 7; i++) {
    const y = (i * h) / 6
    poly(g, ['#6d3526', '#78402d', '#643022'][i % 3], [0, y + rnd(i) * h * 0.03, w, y + rnd(i + 5) * h * 0.03, w, y + h / 5, 0, y + h / 5])
  }
  poly(g, 'rgb(255 238 176 / 0.16)', [w * 0.3, 0, w * 0.66, 0, w * 0.4, h, w * -0.02, h])
}
/** Ordinary paper, straight and cold. `wet`: how it gave. `gone`: how little of it is left. */
const plain = (g: G, x: number, y: number, w: number, h: number, on: number, wet: number, pulp: number, t: number) => {
  const a = 1 - span(pulp, 0.5, 1)
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.beginPath()
  const n = 40
  for (let i = 0; i < n; i++) {
    const u = i / n
    const s = u * 4
    const k = s % 1
    const p = s < 1 ? [k, 0] : s < 2 ? [1, k] : s < 3 ? [1 - k, 1] : [0, 1 - k]
    const o = pulp * w * 0.05
    g.lineTo((p[0] - 0.5) * w + (rnd(i) - 0.5) * o + Math.sin(t + i) * o * 0.1, (p[1] - 0.5) * h + (rnd(i + 60) - 0.5) * o)
  }
  g.closePath()
  g.shadowColor = 'rgb(14 6 4 / 0.5)'
  g.shadowBlur = h * 0.05
  g.shadowOffsetY = h * 0.02
  g.fillStyle = pulp > 0 ? '#dfe6e6' : '#f5f9ff'
  g.fill()
  g.shadowColor = 'transparent'
  g.clip()
  const art = signs('#27324a', 2.4)
  for (let i = 0; i < 18; i++) {
    const k = Math.max(0, Math.min(1, on * 18 - i)) * (1 - pulp)
    const j = (i * 7) % 18
    stamp(g, art, i * 3 + 2, (((j % 3) + 0.5) / 3 - 0.5) * w * 0.88 + (rnd(i) - 0.5) * w * 0.08, ((Math.floor(j / 3) + 0.5) / 6 - 0.5) * h * 0.9, w * 0.24, (rnd(i + 9) - 0.5) * 0.7, k * 0.9)
  }
  if (wet) {
    g.fillStyle = `rgb(92 132 168 / ${0.3 * wet})`
    g.fillRect(-w, -h, w * 2, h * 2)
    for (const [u, v, z] of [[-0.24, -0.3, 0.2], [0.2, -0.1, 0.13], [-0.1, 0.18, 0.24], [0.26, 0.36, 0.14]]) oval(g, `rgb(255 255 255 / ${0.7 * wet})`, u * w, v * h, z * w, z * h * 0.09, -0.3)
  }
  g.restore()
}
/** Every angle off, every side its own length. */
const crooked = (x: number, y: number, k: number): Pt[] => ([[-0.5, -0.36], [0.42, -0.5], [0.56, 0.28], [0.06, 0.5], [-0.42, 0.36]] as Pt[]).map((p) => [x + p[0] * k, y + p[1] * k])
const field = (g: G, v: Pt[], z: number, t: number, calm: boolean, a = 1) => {
  const art = signs('#2b2422', 2.6)
  homes(v, 18, 3).forEach((p, i) => { const w = calm ? 0 : t; stamp(g, art, i * 5 + 3, p[0] + Math.sin(w * 0.9 + i) * z * 0.1, p[1] + Math.cos(w * 0.8 + i * 2) * z * 0.1, z, (rnd(i) - 0.5) * 0.7, a * 0.85) })
}
const SPOT: [number, number] = [0.755, 0.285]
/** One square corner is left on it, up on the right. The others are safe on any screen. */
const last = (w: number, h: number): Pt[] => {
  const c: Pt = [SPOT[0] * w, SPOT[1] * h]
  const u = Math.min(w * 0.75, h)
  const a = 0.17
  const q: Pt = [c[0] - Math.cos(a) * u * 0.7, c[1] - Math.sin(a) * u * 0.7]
  const r: Pt = [c[0] - Math.sin(a) * u * 0.44, c[1] + Math.cos(a) * u * 0.44]
  return [q, c, r, [c[0] - u * 0.4, c[1] + u * 0.6], [c[0] - u * 0.8, c[1] + u * 0.2]]
}

export const reel033: Reel = {
  id: '033',
  cls: 'Euclid',
  route: '#/scp/033',
  ink: '#f0e2bf',
  spot: SPOT,
  way: 'find',
  say: [
    [TX('No camera may go near it.', 'Nenhuma câmera pode chegar perto dele.'), TX('This tape was drawn by hand, afterwards.', 'Esta fita foi desenhada à mão, depois.')],
    [TX('A whole number that mathematics had missed.', 'Um número inteiro que a matemática não viu.'), TX('Everything we count with was built without it.', 'Tudo o que usamos para contar foi feito sem ele.')],
    [TX('Two sheets of ordinary paper. It was written on one.', 'Duas folhas de papel comum. Ele foi escrito em uma.'), TX('In 80 seconds it was coming through on the other.', 'Em 80 segundos, começou a aparecer na outra.')],
    [TX('Both got wet, turned to pulp and vanished.', 'As duas ficaram molhadas, viraram pasta e sumiram.'), TX('On handmade paper with no side like another, it rests.', 'Em papel feito à mão, sem lado igual a outro, ele sossega.')],
  ],
  ask: TX('One square corner is left. Find it.', 'Sobrou um canto reto. Ache.'),
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    const u = Math.min(w * 0.75, h)
    table(s)
    if (b === 0) {
      // cards go down on the table, one on the other, each drawn a little differently
      const n = Math.min(4, Math.floor(k * 5))
      for (let i = 0; i <= n; i++) {
        const e = i === n && !calm ? ease(Math.min(1, (k * 5 - i) * 2.6)) : 1
        g.save()
        g.translate(w * 0.5 + (rnd(i) - 0.5) * u * 0.12, mix(h * 1.5, h * 0.5, e) + (rnd(i + 4) - 0.5) * u * 0.08)
        g.rotate((rnd(i + 8) - 0.5) * 0.3)
        const v = crooked(0, 0, u * 0.92)
        const p = sheet('c', v)
        g.drawImage(p.c, p.x, p.y, p.w, p.h)
        field(g, v, u * 0.13, i * 3 + (calm ? 0 : t), calm, i === n ? 1 : 0.4)
        g.restore()
      }
    } else if (b === 2 || b === 3) {
      const sw = u * 0.42
      const sh = u * 0.56
      const on = b === 3 ? 1 : span(k, 0.5, 0.95)
      const one = b === 3 ? span(k, 0.08, 0.34) : 0
      const two = b === 3 ? span(k, 0.24, 0.5) : 0
      const wet = b === 3 ? 1 : span(k, 0.88, 1)
      plain(g, w * 0.5 - u * 0.29, h * 0.47, sw, sh, 1, wet, one, calm ? 0 : t)
      plain(g, w * 0.5 + u * 0.29, h * 0.47, sw, sh, on, wet, two, calm ? 0 : t)
      const c = span(k, 0.56, 0.72)
      if (b === 3 && c > 0) {
        const v = crooked(0, 0, u * 0.86)
        const p = sheet('c', v)
        g.save()
        g.translate(w * 0.5, mix(h * 1.6, h * 0.46, calm ? 1 : c))
        g.globalAlpha = calm ? c : 1
        g.drawImage(p.c, p.x, p.y, p.w, p.h)
        field(g, v, u * 0.12, t, true)
        g.restore()
      }
    } else if (b === 4) {
      const v = last(w, h)
      const p = sheet('l', v)
      g.drawImage(p.c, p.x, p.y, p.w, p.h)
      // the signs lean to the corner that gives them a way out, and go back to their places as it is found
      const m = middle(v)
      const art = signs('#2b2422', 2.6)
      homes(v, 18, 3).forEach((q, i) => {
        const to = (1 - s.p) * 0.24
        const e = calm ? 0 : Math.sin(t * 1.4 + i) * u * 0.008
        stamp(g, art, i * 5 + 3, mix(q[0], v[1][0] + (m[0] - v[1][0]) * 0.2, to) + e, mix(q[1], v[1][1] + (m[1] - v[1][1]) * 0.2, to) - e, u * 0.105, (rnd(i) - 0.5) * 0.7, 0.85)
      })
      const at: Pt = [s.hx * w, s.hy * h]
      const near = Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1]) < 0.13
      const f = from(v)
      if (near || s.p > 0.02) tool(g, f, faults(f).find((o) => o.k === 'square') ?? { k: 'square', a: 1, b: 0 }, 1)
      else {
        // the square in the hand, looking for somewhere to sit
        const z = u * 0.2
        g.save()
        g.translate(at[0], at[1])
        g.rotate(0.9)
        g.beginPath()
        for (const q of [[0, 0], [z, 0], [0, z]]) g.lineTo(q[0], q[1])
        g.closePath()
        for (const q of [[0.2, 0.2], [0.2, 0.52], [0.52, 0.2]]) g.lineTo(q[0] * z, q[1] * z)
        g.closePath()
        g.fillStyle = '#e0912c'
        g.shadowColor = 'rgb(20 8 4 / 0.5)'
        g.shadowBlur = 10
        g.shadowOffsetY = 6
        g.fill('evenodd')
        g.strokeStyle = '#7c420e'
        g.lineWidth = 2
        g.stroke()
        g.restore()
      }
    }
  },
  hit(b) {
    if (b === 0) for (let i = 0; i < 5; i++) sfx('papel', { vol: 0.3, at: i * 1.1 })
    if (b === 2) note({ f: 330, to: 262, type: 'triangle', dur: 0.8, vol: 0.05, at: 3.2, attack: 0.05 })
    if (b === 3) hush({ f: 500, to: 260, q: 0.6, dur: 1.6, vol: 0.08, attack: 0.3 }), sfx('papel-grande', { vol: 0.4, at: 4 })
  },
  work: (p) => hush({ f: mix(1600, 2600, p), q: 1.4, dur: 0.05, vol: 0.04 }),
}
