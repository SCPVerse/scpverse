// SCP-066: the table and the safe-deposit box.
import { ease, type G, mix, oval, poly, rnd, shade } from './brush'

// ------------------------------------------------------------------ the table
/** Pale boards with their grain, painted once. */
export function table(g: G, w: number, h: number, tall: boolean) {
  g.fillStyle = '#e4c795'
  g.fillRect(0, 0, w, h)
  const bh = tall ? 132 : 178
  for (let j = 0; j * bh < h; j++) {
    const y = j * bh
    g.fillStyle = ['#e6ca99', '#dfc08c', '#e9cfa1', '#e2c592'][j % 4]
    g.fillRect(0, y, w, bh)
    g.save()
    g.beginPath()
    g.rect(0, y, w, bh)
    g.clip()
    const kx = rnd(j + 3) * w
    const ky = y + bh * (0.3 + rnd(j + 8) * 0.4)
    for (let i = 0; i < 20; i++) {
      const y0 = y + (i + rnd(i + j * 31)) * (bh / 19)
      g.strokeStyle = `rgb(150 98 46 / ${0.1 + rnd(i * 3 + j) * 0.16})`
      g.lineWidth = 0.8 + rnd(i + j * 7) * 1.8
      g.beginPath()
      for (let x = -20; x <= w + 20; x += 26) {
        const d = Math.hypot((x - kx) / 120, (y0 - ky) / 26)
        const push = (Math.sign(y0 - ky) || 1) * 11 * Math.exp(-d * d)
        g.lineTo(x, y0 + Math.sin(x * 0.005 + j * 2 + i * 0.2) * 5 + push)
      }
      g.stroke()
    }
    if (j % 2 === 1) for (const [r, a] of [[9, 0.3], [6, 0.35], [3, 0.55]]) oval(g, `rgb(128 78 34 / ${a})`, kx, ky, r * 1.5, r)
    g.restore()
    g.fillStyle = 'rgb(104 62 26 / 0.5)'
    g.fillRect(0, y + bh - 2, w, 2)
    g.fillStyle = 'rgb(255 240 208 / 0.5)'
    g.fillRect(0, y + bh, w, 1.5)
  }
  const q = g.createRadialGradient(w * 0.42, h * 0.3, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.8)
  q.addColorStop(0, 'rgb(255 246 222 / 0.5)')
  q.addColorStop(0.5, 'rgb(255 240 210 / 0)')
  q.addColorStop(1, 'rgb(92 48 18 / 0.36)')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
}

// ------------------------------------------------------------------ the safe-deposit box
export interface Box { x: number; w: number; /** back rim, front rim, foot */ y0: number; y1: number; y2: number; lid: number }
/** What is behind the ball: the open lid, the inside of the box. shut 0..1 is the lid on its way down. */
export function boxBack(g: G, b: Box, shut: number) {
  const { x, w, y0, y1, y2 } = b
  const l = x - w / 2
  shade(g, x + w * 0.06, y2 - 2, w * 0.66, (y2 - y1) * 0.8 + 14, 0.42)
  if (shut < 0.5) lidPlate(g, b, shut)
  // inside: felt, darker under the back wall
  const t = w * 0.028
  g.fillStyle = '#8f877a'
  g.beginPath()
  g.roundRect(l, y0, w, y1 - y0 + 6, 5)
  g.fill()
  g.fillStyle = '#c9c1b2'
  g.fillRect(l + 3, y0, w - 6, 3)
  g.fillStyle = '#255a44'
  g.fillRect(l + t, y0 + t * 0.7, w - t * 2, y1 - y0)
  const q = g.createLinearGradient(0, y0, 0, y1)
  q.addColorStop(0, 'rgb(6 26 18 / 0.62)')
  q.addColorStop(0.45, 'rgb(6 26 18 / 0.2)')
  q.addColorStop(1, 'rgb(6 26 18 / 0.05)')
  g.fillStyle = q
  g.fillRect(l + t, y0 + t * 0.7, w - t * 2, y1 - y0)
  g.fillStyle = 'rgb(180 220 196 / 0.16)'
  for (let i = 0; i < 70; i++) g.fillRect(l + t + rnd(i) * (w - t * 2), y0 + t + rnd(i + 90) * (y1 - y0 - t), 2.2, 1)
}
export function lidPlate(g: G, b: Box, shut: number) {
  const { x, w, y0, y1, lid } = b
  // the free edge comes up, over and down
  const an = mix(1.35, 0, ease(shut))
  const e = y0 - Math.sin(an) * lid + Math.cos(an) * (y1 - y0) * (shut > 0.02 ? 1 : 0)
  const wide = w * (1 + Math.sin(an) * 0.05) / 2
  const top = Math.min(e, y0)
  const inner = e < y0
  poly(g, '#7d7568', [[x - wide - 2, e], [x + wide + 2, e], [x + w / 2 + 2, y0 + 2], [x - w / 2 - 2, y0 + 2]])
  poly(g, inner ? '#b4ab9b' : '#a59c8c', [[x - wide + 3, e + (inner ? 3 : -3)], [x + wide - 3, e + (inner ? 3 : -3)], [x + w / 2 - 3, y0], [x - w / 2 + 3, y0]])
  if (inner && y0 - e > 26) {
    const h = y0 - e
    // the felt inside the lid
    poly(g, '#2f6b52', [[x - wide + 14, e + 13], [x + wide - 14, e + 13], [x + w / 2 - 16, y0 - 4], [x - w / 2 + 16, y0 - 4]])
    poly(g, 'rgb(255 255 255 / 0.05)', [[x - wide + 14, e + 13], [x - wide * 0.1, e + 13], [x - w * 0.24, y0 - 4], [x - w / 2 + 16, y0 - 4]])
    for (const s of [-1, 1]) for (const v of [0.12, 0.9]) oval(g, '#e6dfd0', x + s * mix(wide, w / 2, v) - s * 7, e + h * v, 2.6)
  } else if (!inner) {
    // from above: a number plate and the ring to pull it by
    const h = y1 - y0
    const k = (e - y0) / h
    g.save()
    g.translate(x, y0)
    g.scale(1, Math.max(0.05, k))
    g.fillStyle = '#bdb4a3'
    g.beginPath()
    g.roundRect(-w * 0.42, h * 0.14, w * 0.84, h * 0.72, 8)
    g.fill()
    g.strokeStyle = 'rgb(80 72 60 / 0.5)'
    g.lineWidth = 2
    g.stroke()
    g.fillStyle = '#ded7c8'
    g.beginPath()
    g.roundRect(-w * 0.14, h * 0.3, w * 0.28, h * 0.4, 4)
    g.fill()
    g.stroke()
    g.fillStyle = '#4a4338'
    g.font = `800 ${Math.round(h * 0.27)}px Archivo, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('066', 0, h * 0.51)
    g.restore()
  }
  void top
}
/** What is in front of it: the near wall, where the strands hang over. */
export function boxFront(g: G, b: Box) {
  const { x, w, y1, y2 } = b
  const l = x - w / 2
  const q = g.createLinearGradient(l, 0, l + w, 0)
  q.addColorStop(0, '#c3bbab')
  q.addColorStop(0.35, '#b1a898')
  q.addColorStop(1, '#8d8475')
  g.fillStyle = q
  g.beginPath()
  g.roundRect(l, y1, w, y2 - y1, [2, 2, 7, 7])
  g.fill()
  g.fillStyle = '#ddd6c8'
  g.fillRect(l, y1, w, 4)
  g.fillStyle = 'rgb(60 50 38 / 0.35)'
  g.fillRect(l, y1 + 4, w, 1.6)
  g.fillRect(l + 4, y2 - 5, w - 8, 2)
  g.strokeStyle = 'rgb(255 255 255 / 0.14)'
  g.lineWidth = 1
  for (let i = 0; i < 9; i++) {
    const y = y1 + 9 + rnd(i) * (y2 - y1 - 16)
    g.beginPath()
    g.moveTo(l + 8 + rnd(i + 5) * w * 0.4, y)
    g.lineTo(l + w * (0.5 + rnd(i + 9) * 0.45), y)
    g.stroke()
  }
  for (const s of [l + 11, l + w - 11]) for (const y of [y1 + 14, y2 - 13]) if (y2 - y1 > 40 || y > y1 + 16) {
    oval(g, '#6f6759', s + 0.8, y + 1, 3.8)
    oval(g, '#ddd6c8', s, y, 3)
  }
}
