// The tape of SCP-3740: the camera of the hall, on a good day. From the article: the front of a building blown out, the
// quarter behind the ear, the ten days after a game of checkers, and a wind that takes the whole room with it.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { Ashur, helmet, type MoodName } from '../pages/scp3740-ashur'
import { coin } from '../pages/scp3740-props'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

/** The puppet in one mood at once: a tape has no memory, so it can run backwards. */
const pose = (g: G, x: number, y: number, u: number, m: MoodName, o: { t: number; wind?: number; look?: [number, number]; talk?: boolean; calm: boolean; table?: number; half?: number }) => {
  const a = new Ashur(true)
  a.table = o.table ?? 400
  a.half = o.half ?? 700
  a.look = o.look ?? [0, 90]
  a.be(m)
  a.calm = o.calm
  a.talking = o.talk ? 1 : 0
  a.draw(g, x, y, u, o.t, o.calm ? 0 : (o.wind ?? 0))
}
const torch = (g: G, x: number, y: number, k: number, t: number, wind: number, fire: number) => {
  g.fillStyle = '#7a4a22'
  g.fillRect(x - k * 0.05, y, k * 0.1, k * 0.55)
  poly(g, '#e9a92e', [x - k * 0.2, y, x + k * 0.2, y, x + k * 0.11, y + k * 0.2, x - k * 0.11, y + k * 0.2])
  const lean = wind * k * 0.7
  for (const [w, h, c] of [[0.17, 0.72, '#f0632a'], [0.1, 0.46, '#ffb52e'], [0.05, 0.25, '#fff0b0']] as const) {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(x - w * k, y)
    g.quadraticCurveTo(x - w * k * 1.3 + lean * 0.3, y - h * k * 0.5 * fire, x + lean + Math.sin(t * 6 + x) * k * 0.03, y - h * k * fire)
    g.quadraticCurveTo(x + w * k * 1.3 + lean * 0.5, y - h * k * 0.4 * fire, x + w * k, y)
    g.fill()
  }
  glow(g, x, y - k * 0.3, k * 2.4, [255, 158, 62], 0.35 * fire)
}
/** The painted hall, seen from the corner where the camera hangs. */
const hall = (s: Shot, wind: number, fire = 1) => {
  const { g, w, h, t } = s
  fill(s, '#1f4fae')
  const bh = h / 17
  for (let r = 0; r < 13; r++) for (let i = -1; i < 12; i++) {
    const n = rnd(r * 31 + i)
    g.fillStyle = n > 0.8 ? '#2f6bd0' : n > 0.5 ? '#2459bb' : '#1a4498'
    g.fillRect(((i + (r % 2) / 2) * w) / 11 + 1, h * 0.1 + r * bh + 1, w / 11 - 2, bh - 2)
  }
  g.fillStyle = '#8d9296'
  g.fillRect(0, 0, w, h * 0.09)
  g.fillStyle = '#14335f'
  g.fillRect(0, h * 0.09, w, h * 0.075)
  const many = Math.max(5, Math.min(14, Math.round(w / (h * 0.075))))
  for (let i = 0; i < many; i++) for (let k = 0; k < 7; k++) oval(g, k ? '#fff3d2' : '#e9a92e', ((i + 0.5) * w) / many + (k ? Math.cos(k * 1.047) * h * 0.016 : 0), h * 0.1275 + (k ? Math.sin(k * 1.047) * h * 0.016 : 0), h * 0.0095)
  torch(g, w * 0.17, h * 0.42, h * 0.2, t, wind, fire)
  torch(g, w * 0.83, h * 0.42, h * 0.2, t, wind, fire)
}
const table = (s: Shot, y: number, tilt = 0) => {
  const { g, w, h } = s
  poly(g, '#1a1030', [-20, y - 5 - tilt, w + 20, y - 5 + tilt, w + 20, h + 40, -20, h + 40])
  poly(g, '#a4622f', [-20, y - tilt, w + 20, y + tilt, w + 20, h + 40, -20, h + 40])
  poly(g, '#c03a2c', [w * 0.18, y - tilt * 0.6, w * 0.82, y + tilt * 0.6, w * 0.95, h + 40, w * 0.05, h + 40])
}
/** What was on the table, on its way round the room. `k` 0: at rest, 1: in the air. */
const loose = (s: Shot, k: number, y: number) => {
  const { g, w, h, t } = s
  const c = s.calm ? 0 : t
  for (let i = 0; i < 9; i++) {
    const a = c * (0.9 + rnd(i) * 0.6) + i * 1.7
    const x = mix(w * (0.12 + i * 0.095), w * (0.5 + 0.46 * Math.cos(a)), k)
    const mid = 1 - Math.min(1, Math.abs(x / w - 0.5) / 0.26)
    const yy = mix(y + h * 0.05 * (1 + rnd(i + 3)), h * mix(0.4 + 0.3 * Math.sin(a * 1.3 + i), i % 2 ? 0.17 : 0.66, mid), k)
    g.save()
    g.translate(x, yy)
    g.rotate(k * (a * 1.6) + rnd(i) * 0.6)
    const q = Math.min(h * 0.055, w * 0.062)
    if (i === 4) helmet(g, 0, 0, q * 0.02, 0)
    else if (i % 3 === 0) {
      g.fillStyle = '#1a1030'
      g.fillRect(-q * 0.86, -q * 1.1, q * 1.72, q * 2.2)
      g.fillStyle = '#fffaf0'
      g.fillRect(-q * 0.75, -q, q * 1.5, q * 2)
    } else if (i % 3 === 1) {
      oval(g, '#1a1030', 0, 0, q * 0.62)
      oval(g, i % 2 ? '#2453c4' : '#fff6dc', 0, 0, q * 0.5)
      oval(g, '#e9a92e', 0, 0, q * 0.17)
    } else {
      oval(g, '#1a1030', 0, 0, q * 1.25, q * 0.45)
      oval(g, '#fff3d2', 0, 0, q * 1.12, q * 0.33)
    }
    g.restore()
  }
}
const streaks = (s: Shot, v: number) => {
  if (s.calm || v < 0.05) return
  const { g, w, h, t } = s
  g.strokeStyle = `rgb(244 251 255 / ${0.55 * v})`
  g.lineWidth = Math.max(2, h / 160)
  g.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    const x = (1.3 - ((rnd(i) + t * (0.7 + rnd(i + 4) * 0.4)) % 1) * 1.6) * w
    const y = h * (0.1 + 0.8 * rnd(i + 9))
    g.beginPath()
    g.moveTo(x + w * 0.24, y)
    g.bezierCurveTo(x + w * 0.16, y - h * 0.03, x + w * 0.08, y + h * 0.03, x, y)
    g.stroke()
  }
}

export const reel3740: Reel = {
  id: '3740',
  cls: 'Keter',
  route: '#/scp/3740',
  ink: '#3fb4c4',
  say: [
    [TX('He once blew the front off a building.', 'Uma vez, ele arrancou com um sopro a frente de um prédio.'), TX('Today he is happy. Hold on.', 'Hoje ele está contente. Segure-se.')],
    [TX('Ashur, god of the air. Winds of more than 500 km/h.', 'Ashur, deus do ar. Ventos de mais de 500 km/h.'), TX('He believes whatever another god tells him.', 'Acredita em tudo o que outro deus diz.')],
    [TX('Somebody took a coin out of his ear.', 'Alguém tirou uma moeda da orelha dele.'), TX('He accepted it as proof of divinity.', 'Ele aceitou como prova de divindade.')],
    [TX('Somebody else beat him at checkers.', 'Outra pessoa ganhou dele nas damas.'), TX('He mourned for ten days.', 'Foram dez dias de luto.')],
  ],
  ask: TX('Hold on to the table', 'Segure a mesa'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    const u = h / 900
    const ty = h * 0.72
    if (b === 0) {
      const v = span(k, 0.35, 0.6)
      hall(s, -v)
      pose(g, w * 0.5, h * 0.52, u * mix(1.05, 1.45, ease(k)), k < 0.4 ? 'see' : 'hail', { t, wind: -v * 0.8, calm, talk: k > 0.4, half: 420 })
      streaks(s, v)
    } else if (b === 2) {
      const a = span(k, 0.08, 0.34)
      const back = span(k, 0.42, 0.56)
      const joy = k > 0.52
      hall(s, joy ? -0.9 : 0)
      const cx = w * 0.5
      const cy = h * 0.4
      const e: [number, number] = [cx + 94 * u * 0.95, cy + 6 * u]
      const p: [number, number] = [mix(w * 0.8, e[0], a) + back * w * 0.1, mix(h * 0.95, e[1], a) + back * h * 0.2]
      pose(g, cx, cy, u * 0.95, joy ? 'awe' : 'see', { t, wind: joy ? -0.8 : 0, look: [(p[0] - cx) / u, (p[1] - cy) / u], calm, half: 460, table: 340 })
      table(s, ty)
      loose(s, joy ? span(k, 0.52, 0.7) : 0, ty)
      if (a < 0.98 || back > 0.02) coin(g, p[0], p[1], h / 620, calm ? 1 : Math.cos(back * 9))
      streaks(s, joy ? 1 : 0)
    } else if (b === 3) {
      const sad = span(k, 0.3, 0.46)
      hall(s, 0, mix(1, 0.2, sad))
      g.fillStyle = `rgb(14 10 48 / ${0.62 * sad})`
      g.fillRect(0, 0, w, h)
      pose(g, w * 0.5, h * 0.4, u * 0.95, sad > 0.4 ? 'mourn' : 'ouch', { t, calm, look: [0, 330], half: 460, table: 340 })
      table(s, ty)
      // the board: one pale stone, and none of his
      const q = h * 0.044
      for (let i = 0; i < 24; i++) {
        g.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#f2dcae' : '#a8552c'
        g.fillRect(w * 0.5 + ((i % 8) - 4) * q * 1.3, ty + h * 0.05 + Math.floor(i / 8) * q, q * 1.3, q)
      }
      oval(g, '#1a1030', w * 0.5 + q * 0.65, ty + h * 0.05 + q * 1.5, q * 0.56, q * 0.44)
      oval(g, '#fff6dc', w * 0.5 + q * 0.65, ty + h * 0.05 + q * 1.42, q * 0.46, q * 0.35)
      // ten marks on the wall
      const n = Math.floor(span(k, 0.42, 0.95) * 10)
      g.strokeStyle = '#fff3d2'
      g.lineWidth = h / 110
      g.lineCap = 'round'
      for (let i = 0; i < n; i++) {
        const five = i % 5 === 4
        const x = Math.max(w * 0.055, w * 0.5 - h * 0.47) + (i > 4 ? h * 0.17 : 0)
        g.beginPath()
        if (five) { g.moveTo(x - h * 0.012, h * 0.31); g.lineTo(x + h * 0.115, h * 0.24) } else { g.moveTo(x + (i % 5) * h * 0.032, h * 0.22); g.lineTo(x + (i % 5) * h * 0.032, h * 0.33) }
        g.stroke()
      }
    } else {
      // the feast. The table wants to go; whoever holds it keeps it down.
      const v = 1 - s.p
      const tilt = calm ? h * 0.03 * v : Math.sin(t * 2.2) * h * 0.05 * v
      hall(s, -v)
      pose(g, w * 0.5, h * 0.42, u * 0.95, s.p > 0.9 ? 'hug' : 'hail', { t, wind: -v * 0.9, calm, talk: s.p < 0.9, half: 440, table: 340 })
      table(s, ty - h * 0.05 * v, tilt)
      loose(s, v, ty)
      // two hands on the edge
      for (const q of [-1, 1]) {
        const x = w * (0.5 + q * 0.24)
        const y = mix(h * 1.12, ty + h * 0.04, s.hold ? 1 : Math.max(0.25, s.p)) + q * tilt * 0.5
        poly(g, '#1a1030', [x - h * 0.062, y + h * 0.05, x + h * 0.062, y + h * 0.05, x + h * 0.085 + q * h * 0.05, h * 1.1, x - h * 0.085 + q * h * 0.05, h * 1.1])
        poly(g, '#59667a', [x - h * 0.052, y + h * 0.07, x + h * 0.052, y + h * 0.07, x + h * 0.075 + q * h * 0.05, h * 1.1, x - h * 0.075 + q * h * 0.05, h * 1.1])
        for (const [c, m] of [['#1a1030', 0.008], ['#c98d62', 0]] as const) {
          oval(g, c, x, y + h * 0.045, h * 0.056 + h * m, h * 0.04 + h * m)
          for (let i = 0; i < 4; i++) oval(g, c, x + (i - 1.5) * h * 0.026, y + h * 0.006, h * 0.0135 + h * m, h * 0.034 + h * m)
          oval(g, c, x - q * h * 0.062, y + h * 0.036, h * 0.034 + h * m, h * 0.0135 + h * m, -q * 0.5)
        }
      }
      streaks(s, v)
    }
  },
  hit(b) {
    if (b === 0) hush({ f: 300, to: 1200, q: 0.5, dur: 1.1, vol: 0.12, at: 0.9, attack: 0.3 })
    if (b === 2) sfx('moeda', { vol: 0.4, at: 1.6 }), hush({ f: 300, to: 1200, q: 0.5, dur: 0.9, vol: 0.12, at: 3, attack: 0.2 })
    if (b === 3) note({ f: 220, to: 146, type: 'triangle', dur: 1.2, vol: 0.06, at: 1.6, attack: 0.05 })
    if (b === 4) hush({ f: 420, to: 700, q: 0.5, dur: 1.4, vol: 0.1, attack: 0.3 })
  },
  work: (p) => hush({ f: mix(1100, 320, p), q: 0.6, dur: 0.12, vol: 0.05 * (1.1 - p) }),
}
