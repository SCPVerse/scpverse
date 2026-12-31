// SCP-003: one hand, in every material the page needs: skin, glove, chitin, and the bare outline that stays in the dust.
// Units: the palm is at 0, 0, the fingers point up, and the whole hand is about 185 tall. It is a right hand seen from the back;
// the one the board makes has the same outline, because it lies palm up underneath.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => { const q = lim(t); return q * q * (3 - 2 * q) }
export const seed = (n: number) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296 }
export const sheet = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')!] }

interface Finger { a: Pt; m: Pt; b: Pt; w0: number; w1: number }
export const F: Finger[] = [
  { a: [-24, 26], m: [-50, -6], b: [-65, -40], w0: 29, w1: 20 },
  { a: [-23, -24], m: [-31, -66], b: [-35, -99], w0: 23, w1: 16.5 },
  { a: [-3, -28], m: [-5, -76], b: [-6, -115], w0: 23, w1: 17 },
  { a: [16, -25], m: [20, -69], b: [25, -104], w0: 22, w1: 16 },
  { a: [32, -13], m: [42, -48], b: [51, -77], w0: 19.5, w1: 13.5 },
]
/** A point along a finger, 0 at the palm and 1 at the tip, with the direction it runs in. */
export function on(i: number, t: number): [number, number, number] {
  const { a, m, b } = F[i]
  const c: Pt = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2]
  const q = 1 - t
  const dx = 2 * q * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * q * (c[1] - a[1]) + 2 * t * (b[1] - c[1])
  return [q * q * a[0] + 2 * q * t * c[0] + t * t * b[0], q * q * a[1] + 2 * q * t * c[1] + t * t * b[1], Math.atan2(dy, dx)]
}
const wide = (i: number, t: number) => mix(F[i].w0, F[i].w1, t) * (1 + 0.07 * Math.exp(-(((t - 0.52) / 0.12) ** 2)))
export function finger(i: number, p = 1, more = 0): Path2D {
  const l: Pt[] = [], r: Pt[] = []
  const N = 14
  for (let j = 0; j <= N; j++) {
    const t = (j / N) * p
    const [x, y, an] = on(i, t)
    const w = wide(i, t) / 2 + more
    l.push([x + Math.sin(an) * w, y - Math.cos(an) * w])
    r.push([x - Math.sin(an) * w, y + Math.cos(an) * w])
  }
  const [x, y, an] = on(i, p)
  const w = wide(i, p) / 2 + more
  const cap: Pt[] = Array.from({ length: 7 }, (_, j) => { const q = an - Math.PI / 2 + ((j + 1) / 8) * Math.PI; return [x + Math.cos(q) * w, y + Math.sin(q) * w] })
  const d = new Path2D()
  ;[...l, ...cap, ...r.reverse()].forEach(([u, v], j) => (j ? d.lineTo(u, v) : d.moveTo(u, v)))
  d.closePath()
  return d
}
export const palm = (more = 0) => {
  const d = new Path2D()
  const m = more
  d.moveTo(-25 - m, 78)
  d.bezierCurveTo(-25 - m, 58, -39 - m, 42, -37 - m, 14)
  d.bezierCurveTo(-37 - m, -6, -36 - m, -24, -33 - m, -33 - m)
  d.bezierCurveTo(-16, -43 - m, 14, -44 - m, 26, -34 - m)
  d.bezierCurveTo(40 + m, -28 - m, 45 + m, -14, 42 + m, 6)
  d.bezierCurveTo(40 + m, 34, 27 + m, 54, 27 + m, 78)
  d.closePath()
  return d
}
/** The whole outline in one flat colour. */
export function flat(g: G, c: string | CanvasGradient, more = 0, p: number[] = [1, 1, 1, 1, 1], wrist = true) {
  g.fillStyle = c
  if (wrist || p.some((q) => q > 0.3)) g.fill(palm(more))
  p.forEach((q, i) => q > 0.03 && g.fill(finger(i, q, more)))
}
/** Soft roundness: the same line again and again, thinner and lighter each time. */
const round = (g: G, i: number, c: string, dx: number, dy: number, from = 0.12, to = 0.97, size = 0.86, al = 0.13) => {
  g.save(); g.lineCap = 'round'; g.strokeStyle = c; g.globalAlpha *= al
  for (let j = 0; j < 7; j++) {
    g.beginPath()
    for (let q = 0; q <= 10; q++) { const [x, y] = on(i, mix(from, to, q / 10)); q ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy) }
    g.lineWidth = mix(F[i].w0, F[i].w1, 0.6) * size * (1 - j / 7.4)
    g.stroke()
  }
  g.restore()
}
const blob = (g: G, x: number, y: number, a: number, b: number, turn: number, c: string, al: number) => {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(1, b / a)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, a)
  q.addColorStop(0, c); q.addColorStop(1, `${c}00`)
  g.globalAlpha *= al; g.fillStyle = q; g.fillRect(-a, -a, a * 2, a * 2); g.restore()
}

const BOX = { x: -96, y: -138, w: 184, h: 232 }
/** Light from the stone, along the edge that faces it: the picture minus itself, moved a little. */
function rim(src: HTMLCanvasElement, z: number, c: string, dx: number, dy: number, al: number) {
  const [k, g] = sheet(src.width, src.height)
  g.drawImage(src, 0, 0)
  g.globalCompositeOperation = 'destination-out'
  g.drawImage(src, dx * z, dy * z)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = c; g.fillRect(0, 0, k.width, k.height)
  const t = src.getContext('2d')!
  t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = al; t.drawImage(k, 0, 0); t.restore()
}
export type Skin = 'skin' | 'glove' | 'dead' | 'shadow' | 'dent'
/** A drawing of the hand kept ready, `z` pixels to the unit. */
export function sprite(kind: Skin, z: number): HTMLCanvasElement {
  const [c, g] = sheet(BOX.w * z, BOX.h * z)
  g.setTransform(z, 0, 0, z, -BOX.x * z, -BOX.y * z)
  if (kind === 'shadow') {
    // no blur filter in every browser: many thin coats make the soft edge
    g.globalAlpha = 0.13
    for (let j = 0; j < 9; j++) flat(g, '#0a0405', 7 - j * 1.7)
    return c
  }
  if (kind === 'dent') {
    // the board pressed in around a hand: a pale lip that catches the light, and a slope going down to the skin
    g.globalAlpha = 0.09; for (let j = 0; j < 6; j++) flat(g, '#fffaf2', 16 - j)
    g.globalAlpha = 0.13; for (let j = 0; j < 9; j++) flat(g, '#6e2f2a', 11 - j * 1.2)
    return c
  }
  if (kind === 'skin') {
    const f = g.createLinearGradient(-60, -110, 50, 90)
    f.addColorStop(0, '#7d4a35'); f.addColorStop(0.55, '#5f3527'); f.addColorStop(1, '#41231c')
    flat(g, f)
    // the back of the hand, and the tendons that run to each knuckle
    blob(g, -8, 6, 40, 46, 0, '#a8694c', 0.55)
    for (const i of [1, 2, 3, 4]) { const [x, y] = on(i, 0.02); g.save(); g.lineCap = 'round'; g.strokeStyle = '#c08463'; for (let j = 0; j < 4; j++) (g.globalAlpha = 0.07, g.lineWidth = 8 - j * 2, g.beginPath(), g.moveTo(x, y), g.quadraticCurveTo(x * 0.7, 14, x * 0.35, 48), g.stroke()); g.restore() }
    for (let i = 0; i < 5; i++) {
      round(g, i, '#2f1712', 3.4, 2.6, 0.14, 1, 1.02, 0.07)
      round(g, i, '#c98a66', -2.2, -1.4, i ? 0.02 : 0.2, 0.93)
      for (const [t, s] of [[0.02, 1.15], [0.5, 1], [0.8, 0.75]] as const) {
        if (!i && t < 0.1) continue
        const [x, y, a] = on(i, t)
        const w = wide(i, t) * 0.32 * s
        blob(g, x, y, w * 1.7, w * 1.3, a, '#d79c78', 0.34)
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.strokeStyle = '#351a14'; g.globalAlpha = 0.5; g.lineWidth = 1.1; g.lineCap = 'round'
        for (const o of t < 0.1 ? [-1.5] : [-3, 0, 3]) (g.beginPath(), g.moveTo(-w, o), g.quadraticCurveTo(0, o - 1.6, w, o), g.stroke())
        g.restore()
      }
      // the nail: the colour of the board
      const [x, y, a] = on(i, 0.965)
      const w = F[i].w1 * 0.36
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (i ? 0 : -0.2))
      const n = new Path2D(); n.moveTo(-w, w * 1.1); n.bezierCurveTo(-w * 1.15, -w * 0.6, -w * 0.8, -w * 1.5, 0, -w * 1.55); n.bezierCurveTo(w * 0.8, -w * 1.5, w * 1.15, -w * 0.6, w, w * 1.1); n.bezierCurveTo(w * 0.5, w * 1.7, -w * 0.5, w * 1.7, -w, w * 1.1)
      g.strokeStyle = '#3a1c15'; g.lineWidth = 1.6; g.stroke(n)
      const q = g.createLinearGradient(-w, -w, w, w); q.addColorStop(0, '#f6dfca'); q.addColorStop(1, '#cf9f84'); g.fillStyle = q; g.fill(n)
      g.fillStyle = 'rgb(255 246 236 / 0.75)'; g.beginPath(); g.ellipse(0, w * 1.05, w * 0.7, w * 0.42, 0, Math.PI, 0); g.fill()
      g.restore()
    }
    rim(c, z, '#f3e2d2', 1.7, 2.2, 0.5)
  } else {
    const dead = kind === 'dead'
    const f = g.createLinearGradient(-60, -110, 50, 90)
    f.addColorStop(0, dead ? '#8a5134' : '#8fa0ad'); f.addColorStop(1, dead ? '#3d1d15' : '#48535f')
    flat(g, f, 3.2)
    g.fillStyle = dead ? '#5d3020' : '#66727e'
    g.beginPath(); g.roundRect(-33, 58, 68, 27, 6); g.fill()
    for (let i = 0; i < 5; i++) {
      round(g, i, dead ? '#2a100c' : '#2c353f', 3.6, 2.6, 0.1, 1, 1.1, 0.08)
      round(g, i, dead ? '#dba277' : '#dbe6ec', -2.6, -1.4, i ? 0.02 : 0.2, 0.96, 0.8, 0.12)
      if (dead) for (let t = 0.12; t < 0.98; t += 0.1) { const [x, y, a] = on(i, t), w = wide(i, t) / 2 + 3; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.strokeStyle = '#2a100c'; g.globalAlpha = 0.55; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w, 2); g.quadraticCurveTo(0, -3, w, 2); g.stroke(); g.restore() }
    }
    // folds of a glove a size too big
    g.strokeStyle = dead ? '#2a100c' : '#333c47'; g.lineWidth = 1.3; g.lineCap = 'round'; g.globalAlpha = 0.55
    for (const d of ['M-30 18Q-8 26 6 20', 'M-28 30Q-2 40 22 32', 'M34 6Q24 16 28 28', 'M-24 50Q2 58 26 50', 'M-14 -26Q-10 -16 -13 -6', 'M8 -28Q10 -16 6 -8']) g.stroke(new Path2D(d))
    g.globalAlpha = 1
    rim(c, z, dead ? '#f0c8a0' : '#f2f6f8', 1.7, 2.2, 0.55)
  }
  return c
}
/** Puts a kept drawing at x, y. */
export function put(g: G, c: HTMLCanvasElement, x: number, y: number, k: number, turn: number, al = 1) {
  if (al <= 0) return
  g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(turn); g.scale(k, k); g.drawImage(c, BOX.x, BOX.y, BOX.w, BOX.h); g.restore()
}
/** The arm, in a dark sleeve that is almost the colour of the room. `lit`: the heating is on. */
export function sleeve(g: G, x: number, y: number, k: number, turn: number, lit: number) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k)
  const f = g.createLinearGradient(-60, 0, 90, 0)
  f.addColorStop(0, lit > 0.5 ? '#5a4650' : '#3b2d36'); f.addColorStop(0.5, lit > 0.5 ? '#3f3039' : '#281d25'); f.addColorStop(1, '#150e13')
  g.fillStyle = f
  g.beginPath(); g.moveTo(-36, 70); g.quadraticCurveTo(0, 62, 37, 70); g.lineTo(92, 900); g.lineTo(-70, 900); g.closePath(); g.fill()
  g.strokeStyle = 'rgb(243 226 210 / 0.34)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-36, 70); g.quadraticCurveTo(0, 62, 37, 70); g.stroke()
  g.strokeStyle = 'rgb(243 226 210 / 0.16)'; g.beginPath(); g.moveTo(-37, 84); g.quadraticCurveTo(0, 76, 38, 84); g.stroke()
  g.strokeStyle = 'rgb(8 4 6 / 0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, 96); g.quadraticCurveTo(-4, 150, -22, 210); g.moveTo(20, 92); g.quadraticCurveTo(14, 130, 30, 170); g.stroke()
  g.restore()
}

/** What the shape takes from the fly: veins of a wing across the palm, then an eye of many faces, then bristles. */
export function flyMarks(g: G, n: number, c: string, w = 1.5, p = [1, 1, 1, 1, 1]) {
  if (n < 1) return
  g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'
  g.stroke(new Path2D('M-22 58Q-26 10 -14 -24M-22 58Q-6 14 2 -28M-22 58Q12 24 20 -22M-22 58Q26 38 34 -4M-26 22Q-10 26 4 18Q20 14 33 6M-24 -2Q-8 4 2 -4Q14 -8 26 -14'))
  if (n > 1) for (let r = 0; r < 4; r++) for (let q = 0; q < (r ? r * 6 : 1); q++) { const a = (q / Math.max(1, r * 6)) * 6.283; g.beginPath(); for (let s = 0; s < 6; s++) { const b = s * 1.0472; const X = 14 + Math.cos(a) * r * 4.4 + Math.cos(b) * 2.3, Y = 44 + Math.sin(a) * r * 4.4 + Math.sin(b) * 2.3; s ? g.lineTo(X, Y) : g.moveTo(X, Y) } g.closePath(); g.stroke() }
  if (n > 2) for (let i = 1; i < 5; i++) for (let t = 0.2; t < 0.95 && t < p[i]; t += 0.15) { const [x, y, a] = on(i, t), o = wide(i, t) / 2; for (const s of [-1, 1]) (g.beginPath(), g.moveTo(x + Math.sin(a) * o * s, y - Math.cos(a) * o * s), g.lineTo(x + Math.sin(a) * (o + 7) * s + Math.cos(a) * 4, y - Math.cos(a) * (o + 7) * s + Math.sin(a) * 4), g.stroke()) }
  // a second eye, then the edges of two folded wings
  if (n > 3) for (let q = 0; q < 19; q++) { const o = q ? (q < 7 ? 1 : 2) : 0, a = ((q - (o > 1 ? 7 : 1)) / (o * 6 || 1)) * 6.283; g.beginPath(); g.arc(-17 + Math.cos(a) * o * 4.3, 40 + Math.sin(a) * o * 4.3, 1.9, 0, 7); g.stroke() }
  if (n > 4) g.stroke(new Path2D('M-20 66Q-44 34 -36 -8Q-28 -22 -20 -10Q-14 20 -20 66M-20 66Q-36 34 -30 -8M14 68Q42 44 40 4Q34 -12 26 0Q14 30 14 68M14 68Q34 40 33 4'))
  g.restore()
}
/** The hand of chitin, palm up, finger by finger. */
export function mold(g: G, x: number, y: number, k: number, turn: number, p: number[], rise: number, fly: number) {
  const all = p.reduce((a, b) => a + b, 0)
  if (all < 0.04) return
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(k * mix(0.97, 1.05, rise), k * mix(0.97, 1.05, rise))
  g.save(); g.globalAlpha *= 0.2; g.translate(3 + rise * 6, 4 + rise * 9); for (const m of [5, 3, 1]) flat(g, '#2a100a', m, p, false); g.restore()
  const pa = lim(all * 0.7)
  const f = g.createLinearGradient(-50, -100, 40, 80)
  f.addColorStop(0, '#b06c42'); f.addColorStop(0.5, '#7b4027'); f.addColorStop(1, '#4c2217')
  g.save(); g.globalAlpha *= pa
  g.fillStyle = '#34140d'; g.fill(palm(1.6)); g.fillStyle = f; g.fill(palm())
  blob(g, -4, 14, 30, 32, 0, '#3f1a11', 0.6)
  // the lines of a palm, drawn like tracks on a board
  g.strokeStyle = '#eec59a'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.lineCap = 'round'; g.globalAlpha *= 0.75
  for (const d of ['M-31 0H-14L-2 12V40L-9 48V70', 'M-28 -14H2L14 -2H36', 'M-20 -26H10L22 -14H34', 'M24 14L12 26V50L16 56V72', 'M-26 28L-16 38V60']) g.stroke(new Path2D(d))
  g.fillStyle = '#eec59a'; for (const [a, b] of [[-31, 0], [36, -2], [24, 14], [-26, 28], [-28, -14]]) (g.beginPath(), g.arc(a, b, 2.4, 0, 7), g.fill())
  g.restore()
  p.forEach((q, i) => {
    if (q < 0.03) return
    g.fillStyle = '#34140d'; g.fill(finger(i, q, 1.6))
    g.fillStyle = f; g.fill(finger(i, q))
    g.save(); g.clip(finger(i, q))
    round(g, i, '#f3c193', -2.6, -1.2, 0, 1, 0.62, 0.11)
    for (let t = 0.08; t < 1; t += 0.115) { const [a, b, an] = on(i, t), w = wide(i, t) / 2; g.save(); g.translate(a, b); g.rotate(an + Math.PI / 2); g.strokeStyle = '#2f110b'; g.lineWidth = 1.5; g.globalAlpha *= 0.72; g.beginPath(); g.moveTo(-w, 2.6); g.quadraticCurveTo(0, -3.4, w, 2.6); g.stroke(); g.strokeStyle = '#f8d9b4'; g.lineWidth = 0.9; g.globalAlpha *= 0.7; g.beginPath(); g.moveTo(-w * 0.7, 4); g.quadraticCurveTo(0, -1.4, w * 0.4, 1.4); g.stroke(); g.restore() }
    g.restore()
  })
  flyMarks(g, fly, 'rgb(255 232 204 / 0.85)', 1.6, p)
  g.restore()
}
/** Its fingertips, folded over the back of the visitor’s. They rest there; nothing is squeezed. */
export function clasp(g: G, x: number, y: number, k: number, turn: number, q: number) {
  if (q <= 0) return
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round'
  for (let i = 0; i < 5; i++) {
    const [ax, ay, an] = on(i, 1)
    const o = F[i].w1 * 0.55
    const s: Pt = [ax + Math.cos(an) * (o + 4) + Math.sin(an) * o * 0.8, ay + Math.sin(an) * (o + 4) - Math.cos(an) * o * 0.8]
    const [bx, by] = on(i, mix(1, 0.56, q))
    for (const [c, w] of [['#2f110b', 11.5], ['#8d4d2f', 8.6], ['#f0be90', 2.4]] as const) {
      const d = w < 5 ? -1.8 : 0
      g.strokeStyle = c; g.lineWidth = w * (i === 4 ? 0.86 : 1); g.beginPath(); g.moveTo(s[0] + d, s[1] + d); g.quadraticCurveTo(ax + d, ay + d, bx + d, by + d); g.stroke()
    }
  }
  g.restore()
}
