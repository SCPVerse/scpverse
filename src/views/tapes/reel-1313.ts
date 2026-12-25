// The tape of SCP-1313: the camera of an empty room, a board, a chair and a jar of honey. Your part is to rub out the
// last line. It goes; the ears take longer.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import * as A from '../pages/scp1313-art'
import { dark, ease, fill, glow, mix, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

let bear: A.Bear | null = null
let bearAt = 0
const she = (h: number) => (bear && bearAt === h ? bear : ((bearAt = h), (bear = A.makeBear(h / 200))))
let tooth: HTMLCanvasElement | null = null
let layer: HTMLCanvasElement | null = null
/** Chalk on a sheet of its own, so that its holes do not go through the picture. */
const chalkOn = (s: Shot, f: (g: G) => void, a = 1) => {
  const [w, h] = [Math.ceil(s.w), Math.ceil(s.h)]
  tooth ??= A.toothOf()
  if (!layer || layer.width !== w || layer.height !== h) layer = A.sheet(w, h)
  const q = layer.getContext('2d')!
  q.setTransform(1, 0, 0, 1, 0, 0)
  q.clearRect(0, 0, w, h)
  f(q)
  A.grain(q, tooth, 0, 0, w, h, a)
  s.g.drawImage(layer, 0, 0, w, h)
}
const board = (s: Shot) => {
  fill(s, A.BOARD)
  for (let i = 0; i < 9; i++) glow(s.g, rnd(i) * s.w, rnd(i + 20) * s.h, s.h * (0.3 + rnd(i + 40) * 0.4), i % 2 ? [190, 215, 200] : [6, 18, 14], 0.08)
}
const line = (g: G, ts: string[], x: number, y: number, size: number, k = 1, boil = 0) => {
  let left = k * ts.length
  for (const t of ts) {
    g.save()
    g.translate(x, y)
    if (left > 0) A.write(g, t, size, Math.min(1, left), A.CHALK, boil)
    g.restore()
    left--
    x += (A.widthOf(t) + 0.34) * size
  }
}
interface Room { chair: number; on: boolean; near: number; honey: boolean; hx: number; hy: number; jaw?: number; sit: number }
/** A high camera in the corner: it has no colour to give, except to one thing. */
const room = (s: Shot, o: Room) => {
  const { g, w, h } = s
  const floor = h * 0.86
  fill(s, '#1d362d')
  g.fillStyle = '#162b24'
  g.fillRect(0, h * 0.66, w, h)
  glow(g, w * 0.46, h * 0.2, h * 0.9, [200, 224, 208], 0.2)
  const boil = s.calm ? 0 : Math.floor(s.t * 6) % 4
  chalkOn(s, (q) => {
    A.chalk(q, [[0, h * 0.66], [w, h * 0.66]], 3, A.CHALK, 1, boil)
    A.chalk(q, [[w * 0.06, h * 0.12], [w * 0.44, h * 0.12], [w * 0.44, h * 0.46], [w * 0.06, h * 0.46], [w * 0.06, h * 0.12]], 4, A.CHALK, 1, boil)
    line(q, ['x', '='], w * 0.12, h * 0.29, h * 0.13, 1, boil)
    // the table, and what is on it
    A.chalk(q, [[w * 0.72, h * 0.62], [w * 0.97, h * 0.62]], 6, A.CHALK, 1, boil)
    for (const x of [0.745, 0.945]) A.chalk(q, [[w * x, h * 0.63], [w * x, h * 0.88]], 4, A.CHALK, 1, boil)
    q.save()
    q.translate(w * 0.52, floor)
    q.scale(h * 0.0024, h * 0.0024)
    A.chair(q, o.chair, false, boil)
    q.restore()
    if (o.honey) {
      q.save()
      q.translate(w * 0.845, h * 0.61)
      q.scale(h * 0.0021, h * 0.0021)
      A.jar(q, s.L === 'en' ? 'HONEY' : 'MEL', 0.9, boil)
      q.restore()
    } else A.chalk(q, A.curve([[w * 0.82, h * 0.607], [w * 0.845, h * 0.612], [w * 0.872, h * 0.606]], false, 4), 2)
  }, 0.8)
  if (!o.on) return
  const k = h * mix(0.0021, 0.0062, o.near)
  g.save()
  g.translate(w * mix(0.52, 0.5, o.near), mix(floor - 238 * k - o.sit * 46 * h * 0.0024, h * 0.5, o.near))
  g.scale(k, k)
  she(h).draw(g, { fur: 1, hx: o.hx, hy: o.hy, cross: 0.8, jaw: o.jaw ?? 0, breath: s.calm ? 0 : Math.sin(s.t * 2.4) })
  g.restore()
}

export const reel1313: Reel = {
  id: '1313',
  cls: 'Keter',
  route: '#/scp/1313',
  ink: '#8a4a1e',
  say: [
    [TX('An ordinary sum. You could do it.', 'Uma conta comum. Você saberia fazer.'), TX('Please do not.', 'Por favor, não faça.')],
    [TX('Every step counts, from the first one.', 'Todas as etapas contam, desde a primeira.'), TX('Work through them all and the answer is a brown bear.', 'Quem passa por todas chega a uma ursa-parda.')],
    [TX('Three in the morning. Nobody in the room.', 'Três da manhã. A sala está vazia.'), TX('In the next room, somebody thought it through to the end.', 'Na sala ao lado, uma pessoa pensou até o fim.')],
    [TX('The chair did not last.', 'A cadeira não aguentou.'), TX('Nor did the honey.', 'O mel também não.')],
  ],
  ask: TX('Rub out the last line', 'Apague a última linha'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const boil = s.calm ? 0 : Math.floor(t * 6) % 4
    if (b === 0) {
      board(s)
      const z = h * 0.34
      const x = w * 0.5 - z * 1.06
      chalkOn(s, (q) => {
        line(q, ['x', '='], x, h * 0.52, z, ease(k * 1.7), boil)
        const e = span(k, 0.62, 0.78)
        q.save()
        q.translate(x + z * 0.33, h * 0.52 - z * 0.09)
        A.ears(q, z * 0.66, e, k > 0.84 && !s.calm ? Math.sin(t * 16) * 0.3 : 0, A.BROWN, boil)
        q.restore()
      })
      const f = span(k, 0.72, 0.95)
      for (const y of [-0.01, 0.235]) A.hairs(g, [x + z * 1.05, h * 0.52 + z * y], [x + z * 1.62, h * 0.52 + z * y], z * 0.13, f, 3 + y * 90)
    } else if (b === 2) {
      // one picture every few seconds: between two of them, she is there
      const n = Math.floor(k * 9)
      room(s, { chair: 0, on: n >= 4, near: 0, honey: n < 7, hx: n < 6 ? 0 : 0.9, hy: n < 5 ? 0 : 0.3, sit: 1 })
    } else if (b === 3) {
      const near = span(k, 0.52, 0.84)
      const down = k > 0.16 ? Math.min(1, (k - 0.16) * 14) : 0
      room(s, { chair: down, on: true, near, honey: false, hx: k < 0.4 ? 0 : -0.1, hy: k > 0.2 && k < 0.45 ? 0.9 : 0.1, jaw: span(k, 0.86, 0.93) * 0.6, sit: 1 - down })
      const f = span(k, 0.88, 0.96)
      if (f) glow(g, w * 0.5, h * 0.74, h * 0.36, [226, 238, 230], 0.6 * f)
    } else {
      board(s)
      const z = h * 0.2
      const x = w * 0.5 - z * 1.45
      const y = h * 0.6
      const p = s.p
      chalkOn(s, (q) => {
        q.globalAlpha = 0.4
        A.chalk(q, [[w * 0.2, h * 0.2], [w * 0.62, h * 0.19]], 9, A.CHALK, 1, 0)
        A.chalk(q, [[w * 0.24, h * 0.33], [w * 0.54, h * 0.325]], 9, A.CHALK, 1, 0)
        q.globalAlpha = Math.max(0, 1 - p * 1.15)
        if (p < 0.87) line(q, ['x', '=', '@'], x, y, z, 1, boil)
        q.globalAlpha = 1
        // these do not come off with the rest
        const late = 1 - span(p, 0.94, 1)
        if (late > 0) {
          q.save()
          q.translate(x + z * 0.33, y - z * 0.09)
          A.ears(q, z * 0.66, late, p > 0.2 && !s.calm ? Math.sin(t * 13) * 0.3 * Math.min(1, p * 2) : 0, A.BROWN, boil)
          q.restore()
        }
      })
      for (let i = 0; i < p * 60; i++) A.oval(g, 'rgb(234 241 230 / 0.5)', x + rnd(i) * z * 3.1, h * (0.86 + rnd(i + 70) * 0.08), 1 + rnd(i + 9) * 1.6)
      if (p > 0.05) glow(g, w * 0.5, y, h * 0.4, [206, 226, 212], 0.16 * p)
      if (p < 1) {
        g.save()
        g.translate(s.hx * w - h * 0.12, s.hy * h - h * 0.055)
        A.eraser(g, h * 0.24, h * 0.11, boil)
        g.restore()
      }
    }
    dark(s, w * 0.5, h * 0.48, w * 0.95, b === 4 ? 0.45 : 0.7)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 6; i++) hush({ f: 2500 + (i % 3) * 400, q: 1.6, dur: 0.07, vol: 0.07, at: 0.2 + i * 0.18 })
    if (b === 2) sfx('cadeira', { vol: 0.35, at: 3.2, rate: 0.8 })
    if (b === 3) {
      sfx('cadeira', { vol: 0.4 })
      note({ f: 72, to: 34, dur: 0.4, vol: 0.28, at: 1 })
      hush({ f: 600, to: 200, q: 0.8, dur: 0.5, vol: 0.18, at: 5.2, attack: 0.05 })
    }
  },
  work: (p) => {
    hush({ f: 460, q: 0.7, dur: 0.1, vol: 0.09 })
    if (p > 0.9) hush({ f: 850, to: 1500, q: 1.4, dur: 0.1, vol: 0.06, attack: 0.03 })
  },
}
