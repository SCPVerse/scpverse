// The tape of SCP-871: the camera over one table, a day in every blink, and a clock that is better left alone.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D

const SP = ['#f0c97c', '#5b3020', '#d98436', '#a2272c', '#f6e6c6']
const CO = ['#fff3e0', '#5a2c1d', '#f2aebb', '#d79d5b', '#fffaf1']
const TO = ['#a5162a', '#d3202c', '#3d4a80', '#ee7f0c', '#7a4327', '#f3b41f']
const lit = (g: G, x0: number, x1: number, c: string) => {
  const q = g.createLinearGradient(x0, 0, x1, 0)
  q.addColorStop(0, 'rgb(255 246 224 / 0.32)')
  q.addColorStop(0.45, 'rgb(255 246 224 / 0)')
  q.addColorStop(1, 'rgb(40 14 8 / 0.42)')
  g.fillStyle = c
  g.fill()
  g.fillStyle = q
  g.fill()
}
/** A cake from a little above. x, y: the middle of its foot; u: half its width; n: which day it is; cut: 0 whole, 1 with a wedge out. */
const cake = (g: G, x: number, y: number, u: number, n: number, cut = 0) => {
  const i = Math.floor(n)
  const big = i > 0 && i % 5 === 4 // now and then it is another kind of cake
  const h = u * (big ? 1.15 : 0.74)
  const r = u * (big ? 0.78 : 1)
  const co = CO[(i * 2) % 5]
  const to = TO[(i * 5) % 6]
  oval(g, 'rgb(30 12 6 / 0.4)', x + u * 0.1, y + u * 0.06, u * 1.12, u * 0.34)
  g.beginPath()
  g.moveTo(x - r, y - h)
  g.lineTo(x - r, y)
  g.ellipse(x, y, r, r * 0.3, 0, Math.PI, 0, true)
  g.lineTo(x + r, y - h)
  g.closePath()
  lit(g, x - r, x + r, co)
  if (i % 3 === 1) {
    // a glaze that ran down
    g.fillStyle = '#4a1f16'
    g.beginPath()
    g.moveTo(x - r, y - h)
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI - (k / 24) * Math.PI
      g.lineTo(x + Math.cos(a) * r, y - h + Math.sin(a) * r * 0.3 + h * (0.12 + 0.34 * rnd(Math.floor(k / 2) + i) * (k % 2)))
    }
    g.lineTo(x + r, y - h)
    g.fill()
  }
  oval(g, i % 3 === 1 ? '#5a281c' : co, x, y - h, r, r * 0.3)
  oval(g, 'rgb(255 250 236 / 0.22)', x - r * 0.12, y - h - r * 0.02, r * 0.8, r * 0.21)
  if (cut) {
    const a0 = 1.05
    const a1 = 2.05
    const P = (a: number, up: number): [number, number] => [x + Math.cos(a) * r * 1.01, y - up + Math.sin(a) * r * 0.303]
    for (const a of [a1, a0]) {
      const [px, py] = P(a, h)
      const [qx, qy] = P(a, 0)
      poly(g, SP[(i * 3) % 5], [x, y - h, px, py, qx, qy, x, y])
      for (const f of [0.36, 0.68]) poly(g, '#c92f42', [x, y - h * f - h * 0.05, px, mix(qy, py, f) - h * 0.05, px, mix(qy, py, f) + h * 0.05, x, y - h * f + h * 0.05])
      if (a === a0) poly(g, 'rgb(50 20 8 / 0.22)', [x, y - h, px, py, qx, qy, x, y])
    }
  }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + 0.3
    if (cut && a > 0.95 && a < 2.15) continue
    const X = x + Math.cos(a) * r * 0.78
    const Y = y - h + Math.sin(a) * r * 0.225
    oval(g, i % 2 ? '#fff0da' : '#fffdf6', X, Y - u * 0.035, u * 0.115, u * 0.085)
    oval(g, to, X, Y - u * 0.13, u * 0.085)
    oval(g, 'rgb(255 255 255 / 0.55)', X - u * 0.025, Y - u * 0.16, u * 0.02)
  }
}
/** The platter, bolted down. */
const platter = (g: G, x: number, y: number, u: number) => {
  oval(g, 'rgb(40 18 8 / 0.35)', x + u * 0.05, y + u * 0.08, u * 1.05, u * 0.34)
  oval(g, '#8f979a', x, y + u * 0.03, u, u * 0.31)
  oval(g, '#d5dadc', x, y, u, u * 0.31)
  oval(g, '#bcc3c5', x, y + u * 0.01, u * 0.88, u * 0.265)
  for (const [a, b] of [[-0.93, 0.02], [0.93, 0.02]]) oval(g, '#6b7375', x + a * u, y + b * u, u * 0.035, u * 0.022)
}
const desk = (s: Shot, top: number) => {
  const { g, w, h } = s
  poly(g, '#a97a4d', [0, h * top, w, h * top, w, h, 0, h])
  g.strokeStyle = 'rgb(70 36 14 / 0.28)'
  g.lineWidth = 3
  for (let i = 1; i < 6; i++) {
    const y = h * mix(top, 1.05, (i / 6) ** 1.4)
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(w, y)
    g.stroke()
  }
}
const dial = (g: G, x: number, y: number, r: number, turns: number) => {
  oval(g, '#2b2522', x, y, r * 1.12)
  oval(g, '#fbf6ea', x, y, r)
  g.strokeStyle = '#2b2522'
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    g.lineWidth = i % 3 ? r * 0.03 : r * 0.07
    g.beginPath()
    g.moveTo(x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82)
    g.lineTo(x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92)
    g.stroke()
  }
  for (const [k, l, wd] of [[turns * 2, 0.5, 0.09], [turns * 24, 0.76, 0.055]]) {
    const a = k * Math.PI * 2 + 0.9
    g.lineWidth = r * wd
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l)
    g.stroke()
  }
  oval(g, '#a5162a', x, y, r * 0.07)
}
/** The corner of a security picture. */
const frame = (s: Shot, day: number) => {
  const { g, w, h } = s
  g.fillStyle = '#fff6e6'
  g.font = `700 ${h * 0.045}px 'Sofia Sans', sans-serif`
  g.textAlign = 'left'
  g.fillText(`${s.L === 'en' ? 'Day' : 'Dia'} ${day}`, w * 0.06, h * 0.1)
}
export const tape: Reel = {
  id: '871',
  cls: 'Keter',
  route: '/scp/871',
  ink: '#e58ba0',
  say: [
    [TX('A cake, in a cell. Nobody put it there.', 'Um bolo, numa cela. Ninguém pôs ele ali.'), TX('Three people have one hour.', 'Três pessoas têm uma hora.')],
    [TX('There are 237 of them. All different.', 'São 237. Todos diferentes.'), TX('What is eaten today is back tomorrow, a little changed.', 'O que se come hoje volta amanhã, um pouco mudado.')],
    [TX('The camera filmed one table for weeks.', 'A câmera filmou uma mesa por semanas.'), TX('Every day a cake. Every day an empty platter.', 'Todo dia um bolo. Todo dia o prato vazio.')],
    [TX('One day somebody kept a slice too many for later.', 'Um dia alguém guardou fatia demais para depois.'), TX('More than a tenth was left. In the morning there were two.', 'Sobrou mais de um décimo. De manhã eram dois.')],
  ],
  ask: TX('Turn the clock forward, if you dare', 'Adiante o relógio, se tiver coragem'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#8f897d')
      poly(g, '#a39c8f', [w * 0.1, 0, w * 0.9, 0, w * 0.9, h * 0.6, w * 0.1, h * 0.6])
      g.strokeStyle = 'rgb(60 52 44 / 0.35)'
      g.lineWidth = 3
      g.strokeRect(w * 0.1, -4, w * 0.8, h * 0.6)
      // the door, and its small window
      poly(g, '#5f7a78', [w * 0.64, h * 0.1, w * 0.83, h * 0.1, w * 0.83, h * 0.6, w * 0.64, h * 0.6])
      poly(g, '#26302f', [w * 0.69, h * 0.17, w * 0.78, h * 0.17, w * 0.78, h * 0.26, w * 0.69, h * 0.26])
      desk(s, 0.6)
      poly(g, 'rgb(255 240 205 / 0.2)', [w * 0.4, 0, w * 0.56, 0, w * 0.86, h, w * 0.08, h])
      const z = mix(0.19, 0.25, ease(k))
      platter(g, w * 0.47, h * 0.84, w * z * 1.32)
      cake(g, w * 0.47, h * 0.83, w * z, 0)
      glow(g, w * 0.44, h * 0.5, w * 0.4, [255, 232, 190], 0.2)
    } else if (b === 2) {
      // one day in every blink of the lamp: slower than twice a second, and slower still in calm mode
      const each = s.calm ? 2.4 : 1.1
      const q = t / each
      const day = Math.floor(q)
      const f = q - day
      fill(s, '#8b8478')
      desk(s, 0.44)
      dial(g, w * 0.83, h * 0.2, h * 0.12, q)
      platter(g, w * 0.48, h * 0.78, w * 0.37)
      if (f < 0.72) cake(g, w * 0.48, h * 0.765, w * 0.27, day % 23, f > 0.4 ? 1 : 0)
      else for (let i = 0; i < 9; i++) oval(g, '#8a5a2c', w * (0.48 + (rnd(i + day) - 0.5) * 0.5), h * (0.78 + (rnd(i + 40) - 0.5) * 0.14), 4, 3)
      if (!s.calm && f > 0.72) dark(s, w * 0.5, h * 0.5, w * 0.9, 0.3)
      frame(s, 40 + day)
    } else if (b === 3) {
      fill(s, '#7f796e')
      desk(s, 0.44)
      const m = span(k, 0.56, 0.62)
      platter(g, w * 0.29, h * 0.8, w * 0.25)
      cake(g, w * 0.29, h * 0.785, w * 0.185, 0, 1)
      if (m > 0) {
        g.save()
        g.globalAlpha = m
        cake(g, w * 0.76, h * 0.79, w * 0.185, 6)
        g.restore()
      }
      // the night between them
      const n = span(k, 0.3, 0.44) * (1 - span(k, 0.56, 0.72))
      g.fillStyle = `rgb(14 14 30 / ${0.82 * n})`
      g.fillRect(0, 0, w, h)
      dial(g, w * 0.83, h * 0.2, h * 0.12, 0.2 + span(k, 0.3, 0.7))
      frame(s, k < 0.56 ? 61 : 62)
    } else {
      // yours: six days in one turn of the hand
      const d = s.p * 6
      const day = Math.floor(d + 0.001)
      const n = 2 ** day
      fill(s, rgb([mix(139, 96, s.p), mix(132, 74, s.p), mix(120, 70, s.p)]))
      desk(s, 0.34)
      const cols = 2 ** Math.ceil(day / 2)
      const rows = Math.ceil(n / cols)
      const u = Math.min(w * 0.2, (w * 0.47) / cols)
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        if (i >= n) continue
        const wide = Math.min(n, cols)
        cake(g, w * 0.5 + (c - (wide - 1) / 2) * u * 2.02 + (r % 2 ? u * 0.3 : 0), h * mix(rows > 1 ? 0.57 : 0.82, 0.95, rows > 1 ? r / (rows - 1) : 0), u * 0.86, i === 0 ? 0 : 1 + ((i * 7) % 21), i === 0 ? 1 : 0)
      }
      dial(g, w * 0.5, h * 0.17, h * 0.13, d)
      frame(s, day)
      if (s.p > 0.97) {
        g.fillStyle = '#fff6e6'
        g.textAlign = 'right'
        g.font = `700 ${h * 0.045}px 'Sofia Sans', sans-serif`
        g.fillText(s.L === 'en' ? 'The file stops at day 80' : 'A ficha para no dia 80', w * 0.94, h * 0.1)
      }
    }
    dark(s, w * 0.5, h * 0.52, w * 0.92, 0.55)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 300, q: 0.8, dur: 2.4, vol: 0.03, attack: 0.9 })
    if (b === 2) for (let i = 0; i < 7; i++) note({ f: 1900, dur: 0.05, vol: 0.02, at: i * 1.1 + 0.8, attack: 0.001 })
    if (b === 3) note({ f: 330, dur: 1.6, vol: 0.03, type: 'triangle', at: 4.4, attack: 0.02 })
  },
  work: (p) => note({ f: 1500 + p * 700, dur: 0.04, vol: 0.018, attack: 0.001 }),
}
