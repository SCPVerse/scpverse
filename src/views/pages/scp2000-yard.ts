// SCP-2000: the outside. A closed ranger station at the edge of the hot springs, at dusk before and in the morning after.
import { valley } from './scp2000-wood'

export interface Yard { morning: boolean; open: boolean; tag: boolean; fallen: boolean }
const poly = (g: CanvasRenderingContext2D, c: string, p: number[]) => {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
  g.fill()
}
const pine = (g: CanvasRenderingContext2D, x: number, y: number, k: number, c: string, bark = '#4d3126') => {
  g.fillStyle = bark
  g.fillRect(x - 5 * k, y - 60 * k, 10 * k, 60 * k)
  for (let i = 0; i < 6; i++) {
    const w = (50 - i * 7.4) * k
    const b = y - (34 + i * 33) * k
    poly(g, c, [x - w, b, x - w * 0.55, b - 9 * k, x, b - 58 * k, x + w * 0.55, b - 9 * k, x + w, b, x + w * 0.4, b - 5 * k, x, b + 3 * k, x - w * 0.4, b - 5 * k])
  }
}
/** Where things are, so that the door can be pressed and the steam knows where to rise. */
export function plan(w: number, h: number) {
  const tall = w < 700
  const k = tall ? Math.min(1, w / 400) * 0.92 : Math.min(1.5, h / 640, w / 1000)
  const base = h * (tall ? 0.83 : 0.84)
  const x = tall ? w * 0.6 : w * 0.66
  return { k, base, x, tall, door: { x: x - 34 * k, y: base - 122 * k, w: 62 * k, h: 122 * k }, vents: tall ? [0.1, 0.27] : [0.07, 0.2, 0.36] }
}
export function yard(g: CanvasRenderingContext2D, w: number, h: number, o: Yard) {
  const { k, base, x, tall } = plan(w, h)
  valley(g, 0, h * 0.04, w, h * 0.92, false)
  const s = g.createLinearGradient(0, 0, 0, h * 0.62)
  const [a, b, c] = o.morning ? ['159 205 208', '226 232 208', '255 240 206'] : ['143 176 178', '232 200 172', '246 196 150']
  s.addColorStop(0, `rgb(${a} / 1)`)
  s.addColorStop(0.6, `rgb(${b} / 0.86)`)
  s.addColorStop(1, `rgb(${c} / 0)`)
  g.fillStyle = s
  g.fillRect(0, 0, w, h * 0.62)
  // the ground: pale crust, a track, a spring
  poly(g, o.morning ? '#c9d3ae' : '#b0b893', [0, base - 26 * k, w * 0.3, base - 38 * k, w * 0.7, base - 24 * k, w, base - 40 * k, w, h, 0, h])
  poly(g, o.morning ? '#efe2c0' : '#dcc7a2', [x - 30 * k, base, x + 24 * k, base, x - w * 0.06, h, x - w * 0.06 - 190 * k, h])
  for (const [i, v] of plan(w, h).vents.entries()) {
    const y = base - (i % 2 ? 4 : 18) * k
    for (const [c2, q] of [['#cf8a4e', 1], ['#e9cf7c', 0.8], ['#4fa39c', 0.58]] as const) {
      g.fillStyle = c2
      g.beginPath()
      g.ellipse(w * v, y, 44 * k * q, 9 * k * q, 0, 0, 7)
      g.fill()
    }
  }
  const green = o.morning ? '#4a7a5f' : '#2f5648'
  for (const [d, q] of tall ? [[0.95, 0.9], [0.34, 0.62], [0.02, 0.7]] : [[0.97, 1.15], [0.905, 0.86], [0.47, 0.7], [0.51, 0.95], [0.02, 1.05]]) pine(g, w * d, base - 24 * k, q * k, green)
  // the station
  const W = 118 * k
  const top = base - 150 * k
  const wall = o.morning ? '#8b5a3c' : '#6f4632'
  g.fillStyle = 'rgb(40 32 22 / 0.25)'
  g.fillRect(x - W - 8 * k, base - 2, W * 2 + 24 * k, 9 * k)
  g.fillStyle = wall
  g.fillRect(x - W, top, W * 2, 150 * k)
  g.fillStyle = 'rgb(35 18 10 / 0.3)'
  for (let i = 1; i < 9; i++) g.fillRect(x - W, top + i * 16.6 * k, W * 2, 2.4 * k)
  poly(g, o.morning ? '#466b58' : '#36564a', [x - W - 26 * k, top + 10 * k, x - W + 26 * k, top - 66 * k, x + W - 26 * k, top - 66 * k, x + W + 26 * k, top + 10 * k])
  g.fillStyle = 'rgb(20 34 28 / 0.35)'
  g.fillRect(x - W - 26 * k, top + 4 * k, W * 2 + 52 * k, 7 * k)
  // the window: boarded before, open after
  const wx = x + 48 * k
  g.fillStyle = '#e9ddbd'
  g.fillRect(wx - 5 * k, base - 112 * k, 58 * k, 52 * k)
  g.fillStyle = o.morning ? '#fff2c4' : '#2a3a35'
  g.fillRect(wx, base - 107 * k, 48 * k, 42 * k)
  if (o.morning) {
    // on show, inside
    for (const [q, c2] of [[17, '#8d5c3a'], [15, '#f0cd95'], [10, '#d9a467'], [5, '#b9713c']] as const) {
      g.fillStyle = c2
      g.beginPath()
      g.arc(wx + 24 * k, base - 86 * k, q * k, 0, 7)
      g.fill()
    }
  } else for (const q of [0, 1]) {
    g.save()
    g.translate(wx + 24 * k, base - (74 + q * 22) * k)
    g.rotate(q ? 0.07 : -0.1)
    g.fillStyle = '#a58763'
    g.fillRect(-34 * k, -6 * k, 68 * k, 13 * k)
    g.restore()
  }
  // the door
  const D = plan(w, h).door
  g.fillStyle = '#e9ddbd'
  g.fillRect(D.x - 6 * k, D.y - 6 * k, D.w + 12 * k, D.h + 6 * k)
  g.fillStyle = o.open ? '#fff0bd' : '#466b58'
  g.fillRect(D.x, D.y, D.w, D.h)
  if (o.open) poly(g, '#3a5a4b', [D.x, D.y, D.x + 15 * k, D.y + 7 * k, D.x + 15 * k, D.y + D.h + 5 * k, D.x, D.y + D.h])
  else {
    g.fillStyle = 'rgb(20 34 28 / 0.25)'
    g.fillRect(D.x + 10 * k, D.y + 12 * k, D.w - 20 * k, 40 * k)
    g.fillRect(D.x + 10 * k, D.y + 64 * k, D.w - 20 * k, 44 * k)
    g.fillStyle = '#f0c766'
    g.beginPath()
    g.arc(D.x + D.w - 10 * k, D.y + 66 * k, 4 * k, 0, 7)
    g.fill()
    // unlocked: a line of light down the edge
    g.fillStyle = '#fff0bd'
    g.fillRect(D.x + D.w - 2.5 * k, D.y, 3.5 * k, D.h)
  }
  // the young pine by the door, and the one that came down
  const px = x - W - (tall ? 26 : 56) * k
  pine(g, px, base + 6 * k, 0.74 * k, o.morning ? '#5b8f6c' : '#3d6b56', '#6d4230')
  if (o.tag) {
    g.save()
    g.translate(px, base - 14 * k)
    g.rotate(-0.06)
    g.fillStyle = '#e2b34c'
    g.fillRect(-13 * k, -7 * k, 26 * k, 14 * k)
    g.fillStyle = '#5a3a14'
    g.fillRect(-1.5 * k, -5.5 * k, 3 * k, 3 * k)
    g.restore()
  }
  if (o.fallen) {
    const fy = base + 34 * k
    const fx = tall ? w * 0.09 : x - W - 330 * k
    const len = tall ? w * 0.36 : 250 * k
    g.fillStyle = 'rgb(40 32 22 / 0.25)'
    g.fillRect(fx, fy + 13 * k, len, 8 * k)
    g.fillStyle = '#6d4230'
    g.fillRect(fx, fy - 15 * k, len, 30 * k)
    g.fillStyle = '#472a20'
    for (let i = 0; i < 9; i++) g.fillRect(fx + (len * (i + 0.3)) / 9, fy - 11 * k + ((i * 7) % 18) * k, 18 * k, 2 * k)
    for (const [q, c2] of [[1, '#6d4230'], [0.84, '#f0cd95'], [0.52, '#d9a467'], [0.22, '#b9713c']] as const) {
      g.fillStyle = c2
      g.beginPath()
      g.ellipse(fx + len, fy, 8 * k * q, 15 * k * q, 0, 0, 7)
      g.fill()
    }
  }
}
