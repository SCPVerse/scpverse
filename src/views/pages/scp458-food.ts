// SCP-458: the food. One drawing per topping, used in the tubs, on the pizza and in the end, so that it is recognised.
import type { Food } from './scp458-lines'
import type { Recipe } from './scp458-taste'
type G = CanvasRenderingContext2D
export const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v) }
const TAU = Math.PI * 2
const oval = (g: G, c: string | CanvasGradient, x: number, y: number, a: number, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); g.fill() }
const line = (g: G, c: string, w: number, d: () => void) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); d(); g.stroke() }
/** A round shape that no machine made. */
export const blob = (g: G, r: number, seed: number, wob = 0.05, n = 26) => {
  g.beginPath()
  const at = (i: number) => { const a = (i / n) * TAU; const q = r * (1 + (rnd(seed + (i % n)) - 0.5) * 2 * wob); return [Math.cos(a) * q, Math.sin(a) * q] }
  for (let i = 0; i <= n; i++) {
    const [a, b] = at(i)
    const [c, d] = at(i + 1)
    if (!i) g.moveTo((a + c) / 2, (b + d) / 2)
    else g.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2)
  }
  g.closePath()
}
const leaf = (g: G, r: number, c: string, v: string) => {
  g.fillStyle = c
  g.beginPath()
  g.moveTo(-r, 0)
  g.bezierCurveTo(-r * 0.5, -r * 0.72, r * 0.45, -r * 0.66, r, 0)
  g.bezierCurveTo(r * 0.45, r * 0.6, -r * 0.5, r * 0.66, -r, 0)
  g.fill()
  line(g, v, r * 0.07, () => { g.moveTo(-r * 0.86, 0); g.lineTo(r * 0.8, 0); for (const k of [-0.4, 0, 0.4]) { g.moveTo(r * k, 0); g.lineTo(r * (k + 0.24), -r * 0.32); g.moveTo(r * k, 0); g.lineTo(r * (k + 0.24), r * 0.3) } })
}

/** One piece at 0, 0, about `r` in radius. */
export function piece(g: G, id: Food, r: number, s: number) {
  const q = rnd(s)
  switch (id) {
    case 'cheese':
      g.fillStyle = '#fff0bf'; blob(g, r * 1.05, s, 0.14, 11); g.fill()
      g.fillStyle = '#ffe08a'; g.save(); g.translate(r * 0.1, r * 0.14); blob(g, r * 0.74, s + 4, 0.16, 9); g.fill(); g.restore()
      oval(g, '#d98a35', -r * 0.2, -r * 0.1, r * 0.3, r * 0.2, q * 3); oval(g, '#a85a1c', -r * 0.24, -r * 0.13, r * 0.14, r * 0.09, q * 3); oval(g, '#fffbe8', r * 0.3, -r * 0.4, r * 0.2, r * 0.1, -0.5)
      break
    case 'tomato':
      oval(g, '#b3261a', 0, 0, r); oval(g, '#e0503a', 0, 0, r * 0.87)
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + q; oval(g, '#c22e1e', Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.25, r * 0.18, a); for (const k of [-0.09, 0.09]) oval(g, '#ffd98a', Math.cos(a) * r * 0.5 + r * k, Math.sin(a) * r * 0.5 + r * k * 0.5, r * 0.055, r * 0.035, a) }
      oval(g, '#f0806a', 0, 0, r * 0.13)
      break
    case 'basil':
      for (const [a, k] of [[-0.7, 0.82], [0.75, 0.78], [2.5, 0.62]]) { g.save(); g.rotate(a + q * 0.4); g.translate(r * 0.62, 0); leaf(g, r * k, a > 2 ? '#2c7236' : '#3f8f3f', '#8fc46a'); g.restore() }
      break
    case 'corn':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + q * 2
        const d = i ? r * 0.62 : r * 0.1
        g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + rnd(s + i))
        g.fillStyle = '#d99a10'; g.beginPath(); g.roundRect(-r * 0.36, -r * 0.3, r * 0.72, r * 0.62, r * 0.24); g.fill()
        g.fillStyle = '#ffd23c'; g.beginPath(); g.roundRect(-r * 0.33, -r * 0.3, r * 0.64, r * 0.5, r * 0.22); g.fill()
        oval(g, '#fff2a8', -r * 0.08, -r * 0.14, r * 0.13, r * 0.07); g.restore()
      }
      break
    case 'onion':
      for (const [k, w, c] of [[0.92, 0.17, '#8d2f63'], [0.9, 0.07, '#f3d3e0'], [0.6, 0.15, '#a8477c'], [0.58, 0.06, '#fbe6ee'], [0.28, 0.13, '#c26a98']] as const) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.ellipse(0, 0, r * k, r * k * 0.86, q, q > 0.55 && k > 0.8 ? 0.5 : 0, TAU); g.stroke() }
      break
    case 'olive':
      g.strokeStyle = '#1f2027'; g.lineWidth = r * 0.42; g.beginPath(); g.arc(0, 0, r * 0.56, 0, TAU); g.stroke()
      g.strokeStyle = '#4a4a58'; g.lineWidth = r * 0.13; g.beginPath(); g.arc(-r * 0.02, -r * 0.02, r * 0.58, 3.4, 5); g.stroke()
      oval(g, '#7b2a1a', 0, 0, r * 0.36); oval(g, '#33323d', 0, -r * 0.09, r * 0.35, r * 0.27); oval(g, '#8f3a20', 0, r * 0.05, r * 0.3, r * 0.25)
      break
    case 'sausage':
      oval(g, '#6d1b12', 0, r * 0.05, r); oval(g, '#a8331f', 0, 0, r * 0.93); oval(g, '#bd4529', -r * 0.06, -r * 0.08, r * 0.74)
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + q * 3; const d = r * 0.8 * Math.sqrt((i + 0.4) / 9); oval(g, i % 3 ? '#e9a184' : '#7a2014', Math.cos(a) * d, Math.sin(a) * d, r * (0.06 + 0.06 * rnd(s + i)), r * 0.06, a) }
      line(g, 'rgb(255 214 170 / 0.65)', r * 0.08, () => g.arc(0, 0, r * 0.78, 3.7, 4.8))
      break
    case 'pineapple': {
      g.save(); g.rotate(q * TAU)
      const w = (c: string, k: number) => { g.fillStyle = c; g.beginPath(); g.moveTo(-r * 0.36 * k, -r * 0.7 * k); g.quadraticCurveTo(0, -r * 0.55 * k, r * 0.36 * k, -r * 0.7 * k); g.lineTo(r * 0.98 * k, r * 0.62 * k); g.quadraticCurveTo(0, r * 1.12 * k, -r * 0.98 * k, r * 0.62 * k); g.closePath(); g.fill() }
      g.translate(0, r * 0.08); w('#b06f0a', 1.04); g.translate(0, -r * 0.09); w('#ffd640', 0.97)
      line(g, '#f0ae1e', r * 0.09, () => { for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) { g.moveTo(r * k * 0.42, -r * 0.45); g.lineTo(r * k, r * 0.6) } })
      line(g, '#fff3ae', r * 0.08, () => { g.moveTo(-r * 0.24, -r * 0.54); g.lineTo(-r * 0.66, r * 0.3) }); g.restore()
      break
    }
    case 'mushroom':
      g.save(); g.rotate((q - 0.5) * 2.4)
      g.fillStyle = '#c4a57c'; g.beginPath(); g.moveTo(-r * 0.26, 0); g.lineTo(-r * 0.34, r * 0.92); g.quadraticCurveTo(0, r * 1.12, r * 0.34, r * 0.92); g.lineTo(r * 0.26, 0); g.fill()
      g.beginPath(); g.moveTo(-r, r * 0.2); g.bezierCurveTo(-r * 1.02, -r * 1.06, r * 1.02, -r * 1.06, r, r * 0.2); g.quadraticCurveTo(r * 0.5, r * 0.42, 0, r * 0.2); g.quadraticCurveTo(-r * 0.5, r * 0.42, -r, r * 0.2); g.fill()
      g.fillStyle = '#f6e8cf'; g.beginPath(); g.moveTo(-r * 0.86, r * 0.12); g.bezierCurveTo(-r * 0.86, -r * 0.88, r * 0.86, -r * 0.88, r * 0.86, r * 0.12); g.quadraticCurveTo(r * 0.45, r * 0.24, r * 0.17, r * 0.12); g.lineTo(r * 0.22, r * 0.86); g.quadraticCurveTo(0, r * 0.96, -r * 0.22, r * 0.86); g.lineTo(-r * 0.17, r * 0.12); g.quadraticCurveTo(-r * 0.45, r * 0.24, -r * 0.86, r * 0.12); g.fill()
      line(g, '#6d4a2c', r * 0.13, () => { g.moveTo(-r * 0.6, r * 0.1); g.quadraticCurveTo(-r * 0.3, -r * 0.18, -r * 0.12, r * 0.1); g.moveTo(r * 0.6, r * 0.1); g.quadraticCurveTo(r * 0.3, -r * 0.18, r * 0.12, r * 0.1) }); g.restore()
      break
    case 'chili':
      g.save(); g.rotate(q * TAU)
      g.fillStyle = '#8f1410'; g.beginPath(); g.moveTo(-r * 1.05, -r * 0.34); g.bezierCurveTo(-r * 0.3, r * 0.55, r * 0.5, r * 0.62, r * 1.18, -r * 0.1); g.bezierCurveTo(r * 0.5, r * 0.02, -r * 0.2, -r * 0.1, -r * 0.8, -r * 0.7); g.closePath(); g.fill()
      g.fillStyle = '#e02a1c'; g.beginPath(); g.moveTo(-r * 0.98, -r * 0.4); g.bezierCurveTo(-r * 0.3, r * 0.36, r * 0.5, r * 0.42, r * 1.12, -r * 0.12); g.bezierCurveTo(r * 0.5, 0, -r * 0.2, -r * 0.12, -r * 0.8, -r * 0.7); g.closePath(); g.fill()
      line(g, '#ff9a80', r * 0.09, () => { g.moveTo(-r * 0.6, -r * 0.24); g.quadraticCurveTo(0, r * 0.18, r * 0.6, r * 0.06) }); line(g, '#3f7a34', r * 0.2, () => { g.moveTo(-r * 0.92, -r * 0.56); g.quadraticCurveTo(-r * 1.12, -r * 0.72, -r * 1.12, -r * 0.96) }); g.restore()
      break
    case 'chocolate':
      g.fillStyle = '#3a1a10'; blob(g, r, s, 0.12, 10); g.fill(); g.fillStyle = '#5b2c1a'; g.save(); g.translate(-r * 0.05, -r * 0.08); blob(g, r * 0.84, s, 0.12, 10); g.fill(); g.restore()
      line(g, '#a8694a', r * 0.1, () => g.arc(-r * 0.05, -r * 0.05, r * 0.6, 3.5, 4.9))
      for (let i = 0; i < 3; i++) { g.save(); g.translate((rnd(s + i) - 0.5) * r, (rnd(s + i + 9) - 0.3) * r); g.rotate(rnd(s + i) * 6); g.fillStyle = '#2a100a'; g.beginPath(); g.moveTo(0, -r * 0.24); g.lineTo(r * 0.22, r * 0.16); g.lineTo(-r * 0.22, r * 0.16); g.fill(); g.restore() }
      break
    case 'egg':
      g.fillStyle = '#d9cdb4'; g.save(); g.translate(0, r * 0.07); blob(g, r * 1.08, s, 0.13, 9); g.fill(); g.restore(); g.fillStyle = '#fffdf4'; blob(g, r * 1.05, s, 0.13, 9); g.fill()
      oval(g, '#e08a0c', r * 0.06, r * 0.05, r * 0.47); oval(g, '#ffb81f', r * 0.04, 0, r * 0.44); oval(g, '#fff0b8', -r * 0.1, -r * 0.16, r * 0.13, r * 0.08, -0.5)
      break
    case 'broccoli':
      g.save(); g.rotate((q - 0.5) * 1.6)
      line(g, '#8fb45c', r * 0.36, () => { g.moveTo(0, r * 0.8); g.lineTo(0, 0); g.moveTo(0, r * 0.4); g.lineTo(-r * 0.4, -r * 0.1); g.moveTo(0, r * 0.4); g.lineTo(r * 0.4, -r * 0.1) })
      for (let i = 0; i < 9; i++) { const a = i * 2.4; const d = r * 0.56 * Math.sqrt(i / 9); oval(g, i % 2 ? '#2f6b2c' : '#3f8236', Math.cos(a) * d, -r * 0.3 + Math.sin(a) * d * 0.7, r * 0.34) }
      for (let i = 0; i < 12; i++) oval(g, '#6cab4e', (rnd(s + i) - 0.5) * r * 1.3, -r * 0.4 + (rnd(s + i + 5) - 0.5) * r * 0.8, r * 0.07); g.restore()
      break
    case 'anchovy':
      g.save(); g.rotate(q * TAU)
      g.fillStyle = '#4c5b68'; g.beginPath(); g.moveTo(-r * 1.2, 0); g.quadraticCurveTo(-r * 0.2, -r * 0.62, r * 0.85, -r * 0.04); g.lineTo(r * 1.3, -r * 0.36); g.lineTo(r * 1.2, r * 0.36); g.lineTo(r * 0.85, r * 0.08); g.quadraticCurveTo(-r * 0.2, r * 0.5, -r * 1.2, 0); g.fill()
      g.fillStyle = '#b9c8cf'; g.beginPath(); g.moveTo(-r * 1.1, r * 0.04); g.quadraticCurveTo(-r * 0.2, -r * 0.2, r * 0.8, r * 0.02); g.quadraticCurveTo(-r * 0.2, r * 0.42, -r * 1.1, r * 0.04); g.fill()
      oval(g, '#fff', -r * 0.8, -r * 0.08, r * 0.11); oval(g, '#14181c', -r * 0.8, -r * 0.08, r * 0.06); line(g, '#e6eef0', r * 0.06, () => { g.moveTo(-r * 0.5, r * 0.06); g.lineTo(r * 0.6, r * 0.05) }); g.restore()
      break
  }
}
const SIZE: Record<Food, number> = { cheese: 1.15, tomato: 1.12, basil: 0.92, corn: 0.86, onion: 1.02, olive: 0.68, sausage: 1.06, pineapple: 0.98, mushroom: 0.98, chili: 0.86, chocolate: 1.1, egg: 1.34, broccoli: 1.02, anchovy: 0.98 }
export const sizeOf = (id: Food) => SIZE[id]

const made = new Map<string, HTMLCanvasElement>()
const PX = 760
/** The whole pizza seen from above, on a square of its own. The same recipe is only drawn once. */
export function pizza(r: Recipe): HTMLCanvasElement {
  const key = JSON.stringify(r)
  const old = made.get(key)
  if (old) return old
  const c = document.createElement('canvas')
  c.width = c.height = PX
  const g = c.getContext('2d')!
  g.translate(PX / 2, PX / 2)
  const R = PX * 0.475
  const s = r.seed
  const dark = r.top[0].id === 'chocolate' && r.kind === 'one' && r.top[0].k > 0.45
  // crust
  const q = g.createRadialGradient(-R * 0.1, -R * 0.12, R * 0.7, 0, 0, R * 1.04)
  q.addColorStop(0, '#e9b768'); q.addColorStop(0.55, '#dc9c4c'); q.addColorStop(0.86, '#c67e34'); q.addColorStop(1, '#9c5a22')
  g.fillStyle = q; blob(g, R, s, 0.018, 34); g.fill()
  g.save(); g.clip()
  const rim = r.thick ? 0.155 : 0.085
  for (let i = 0; i < 46; i++) { const a = rnd(s + i) * TAU; const d = R * (1 - rim * (0.15 + 0.8 * rnd(s + i + 50))); oval(g, i % 3 ? 'rgb(122 62 20 / 0.32)' : 'rgb(255 226 160 / 0.5)', Math.cos(a) * d, Math.sin(a) * d, R * (0.012 + 0.03 * rnd(s + i + 90)), R * 0.014, a + 1.57) }
  if (r.thick) for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU + rnd(s + i) * 0.2; line(g, 'rgb(255 232 178 / 0.55)', R * 0.03, () => g.arc(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, R * 0.06, a - 1, a + 0.4)) }
  g.restore()
  // sauce and cheese
  const In = R * (1 - rim)
  g.fillStyle = 'rgb(96 40 12 / 0.4)'; blob(g, In * 1.015, s + 7, 0.016, 30); g.fill()
  g.fillStyle = dark ? '#4a2214' : '#b8341e'; blob(g, In, s + 7, 0.016, 30); g.fill()
  g.save(); blob(g, In * 0.985, s + 7, 0.016, 30); g.clip()
  const rich = r.top.find((t) => t.id === 'cheese')?.k ?? 0
  // yellow on yellow is hard to see: less cheese under corn and pineapple, more sauce
  const thin = ['corn', 'pineapple'].includes(r.top[0].id) ? 0.074 : 0.107
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996
    const d = In * 0.96 * Math.sqrt((i + 0.5) / 90)
    g.fillStyle = dark ? ['#5b2c1a', '#6a3620', '#4a2214'][i % 3] : ['#f7d57c', '#f3c862', '#fbe19a', '#f0bd55'][i % 4]
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); blob(g, In * (rich > 0.5 ? 0.125 : thin) * (0.75 + rnd(s + i) * 0.5), s + i * 3, 0.2, 8); g.fill(); g.restore()
  }
  for (let i = 0; i < 26 + rich * 40; i++) { const a = rnd(s + i * 5) * TAU; const d = In * 0.93 * Math.sqrt(rnd(s + i * 7)); const w = In * (0.012 + 0.026 * rnd(s + i)); if (!dark) { oval(g, 'rgb(214 130 44 / 0.65)', Math.cos(a) * d, Math.sin(a) * d, w * 1.6, w, a); oval(g, 'rgb(150 76 24 / 0.6)', Math.cos(a) * d, Math.sin(a) * d, w * 0.7, w * 0.45, a) } }
  // toppings: as many pieces as the time says, spread like seeds in a sunflower
  const loose = r.top.filter((t) => t.id !== r.ring)
  const kinds = loose.length
  const N = r.kind === 'rush' ? 0 : Math.round(30 + Math.min(4, kinds) * 3)
  const got = loose.map(() => 0)
  const size = In * 0.125
  const share = loose.reduce((a, t) => a + t.k, 0) || 1
  const step = N % 13 ? 13 : 11
  for (let i = 0; i < N; i++) {
    let b = 0
    loose.forEach((t, j) => { if ((t.k / share) * (i + 1) - got[j] > (loose[b].k / share) * (i + 1) - got[b] + 1e-9) b = j })
    got[b]++
    const id = loose[b].id
    const j = (i * step) % N
    const a = j * 2.39996 + (rnd(s + j) - 0.5) * 0.22
    const d = In * (r.ring ? 0.66 : 0.86) * Math.sqrt((j + 0.45) / N)
    const z = size * SIZE[id] * (0.9 + rnd(s + i * 3) * 0.24)
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d)
    oval(g, 'rgb(70 24 6 / 0.3)', z * 0.12, z * 0.18, z * 0.98, z * 0.92)
    g.rotate(rnd(s + i * 11) * TAU); piece(g, id, z, s + i * 17); g.restore()
  }
  if (r.ring) for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; g.save(); g.translate(Math.cos(a) * In * 0.86, Math.sin(a) * In * 0.86); oval(g, 'rgb(70 24 6 / 0.3)', size * 0.1, size * 0.14, size * 0.66, size * 0.6); g.rotate(a); piece(g, r.ring, size * 0.74, i * 5); g.restore() }
  // a shine of oil
  for (let i = 0; i < 14; i++) { const a = rnd(s + i * 13) * TAU; const d = In * 0.85 * Math.sqrt(rnd(s + i * 17)); oval(g, 'rgb(255 250 226 / 0.4)', Math.cos(a) * d, Math.sin(a) * d, In * 0.024, In * 0.009, -0.6) }
  g.restore()
  // eight slices
  g.strokeStyle = 'rgb(88 36 10 / 0.5)'; g.lineWidth = 3.5
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985); g.lineTo(-Math.cos(a) * R * 0.985, -Math.sin(a) * R * 0.985); g.stroke() }
  if (made.size > 12) made.delete(made.keys().next().value!)
  made.set(key, c)
  return c
}
/** Draws the pizza centred at 0, 0 with radius r. `gone`: which of the eight slices are missing. */
export function lay(g: G, c: HTMLCanvasElement, r: number, gone: number[] = []) {
  const d = r / 0.475
  if (!gone.length) return void g.drawImage(c, -d / 2, -d / 2, d, d)
  g.save()
  g.beginPath()
  for (let i = 0; i < 8; i++) if (!gone.includes(i)) { g.moveTo(0, 0); g.arc(0, 0, d, (i / 8) * TAU, ((i + 1) / 8) * TAU); g.closePath() }
  g.clip()
  g.drawImage(c, -d / 2, -d / 2, d, d)
  g.restore()
}

/** What the lid keeps: the grease of one visit, darker where the pieces were. */
export function grease(g: G, r: Recipe, R: number, a: number) {
  g.save()
  g.globalAlpha = a
  g.fillStyle = 'rgb(122 72 26 / 0.26)'; blob(g, R, r.seed, 0.03, 30); g.fill()
  g.strokeStyle = 'rgb(104 56 16 / 0.42)'; g.lineWidth = R * 0.045; blob(g, R * 0.97, r.seed, 0.03, 30); g.stroke()
  g.fillStyle = 'rgb(120 66 20 / 0.22)'; blob(g, R * 0.84, r.seed + 5, 0.05, 24); g.fill()
  for (let i = 0; i < 9; i++) { const t = rnd(r.seed + i) * TAU; const d = R * (0.9 + 0.32 * rnd(r.seed + i + 3)); oval(g, 'rgb(110 60 18 / 0.3)', Math.cos(t) * d, Math.sin(t) * d, R * 0.02 * (1 + rnd(i) * 1.6)) }
  g.restore()
}
/** The same mark, with the main toppings pressed into it. */
export function print(g: G, r: Recipe, R: number, a = 1) {
  grease(g, r, R, a)
  const c = document.createElement('canvas')
  c.width = c.height = Math.ceil(R * 2.1 * 2)
  const k = c.getContext('2d')!
  k.scale(2, 2); k.translate(R * 1.05, R * 1.05)
  const ids = r.top.map((t) => t.id)
  let left = r.top.map((t) => t.k)
  for (let i = 0; i < 26; i++) {
    const b = left.indexOf(Math.max(...left))
    left[b] -= 1 / 26
    const j = (i * 7) % 26
    const t = j * 2.39996
    const d = R * 0.76 * Math.sqrt((j + 0.4) / 26)
    k.save(); k.translate(Math.cos(t) * d, Math.sin(t) * d); k.rotate(rnd(i) * 6); piece(k, ids[b], R * 0.13 * SIZE[ids[b]], i * 7); k.restore()
  }
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgb(112 58 18 / 0.72)'; k.fillRect(0, 0, c.width, c.height)
  g.save(); g.globalAlpha = 0.5 * a; g.drawImage(c, -R * 1.05, -R * 1.05, R * 2.1, R * 2.1); g.restore()
}

// ------------------------------------------------------------------ the tubs
const tubs = new Map<string, HTMLCanvasElement>()
/** A steel tub seen from the queue, `w` by `h`. The food is heaped a little over the edge. */
export function tubOf(id: Food, w: number, h: number, dpr: number): HTMLCanvasElement {
  const key = `${id}${w}x${h}x${dpr}`
  const old = tubs.get(key)
  if (old) return old
  const c = document.createElement('canvas')
  const up = h * 0.35
  c.width = w * dpr; c.height = (h + up) * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr); g.translate(0, up)
  const box = (i: number) => { g.beginPath(); g.moveTo(w * 0.09 + i, i * 0.6); g.lineTo(w * 0.91 - i, i * 0.6); g.lineTo(w - i, h - i); g.lineTo(i, h - i); g.closePath() }
  const m = g.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#9aa6a6'); m.addColorStop(1, '#e9efec')
  g.fillStyle = m; box(0); g.fill()
  g.fillStyle = '#5d6b6b'; box(w * 0.045); g.fill()
  const bed: Record<Food, string> = { cheese: '#f0c860', tomato: '#a83020', basil: '#255c2c', corn: '#e0a418', onion: '#a45a80', olive: '#2d2c34', sausage: '#7d2416', pineapple: '#e0a41c', mushroom: '#b99670', chili: '#96180f', chocolate: '#43200f', egg: '#efe4c8', broccoli: '#2c6128', anchovy: '#5f7380' }
  g.save()
  g.beginPath(); g.moveTo(w * 0.13, -up); g.lineTo(w * 0.87, -up); g.lineTo(w * 0.955, h * 0.93); g.lineTo(w * 0.045, h * 0.93); g.closePath(); g.clip()
  g.fillStyle = bed[id]; g.beginPath(); g.moveTo(w * 0.1, h * 0.2); g.quadraticCurveTo(w * 0.5, -h * 0.2, w * 0.9, h * 0.2); g.lineTo(w, h); g.lineTo(0, h); g.fill()
  const z = w * 0.115 * SIZE[id]
  const rows = 6
  for (let r = 0; r < rows; r++) {
    const n = Math.round((w * 0.86) / (z * 1.45))
    const y = h * (0.06 + (0.8 * r) / (rows - 1))
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 + (r % 2) * 0.4 - 0.2) / n
      const seed = r * 31 + i * 7 + id.length * 5
      const px = w * (0.5 + (u - 0.5) * (0.78 + 0.13 * (r / rows)))
      const py = y - Math.sin(u * Math.PI) * h * 0.17 * (1 - r / rows) + (rnd(seed) - 0.5) * z * 0.6
      g.save(); g.translate(px, py)
      if (r) oval(g, 'rgb(40 16 8 / 0.28)', z * 0.1, z * 0.22, z, z * 0.8)
      g.scale(1, 0.82); g.rotate((rnd(seed + 2) - 0.5) * (id === 'broccoli' || id === 'mushroom' ? 0.6 : 5)); piece(g, id, z * (0.84 + 0.05 * r), seed); g.restore()
    }
  }
  const sh = g.createLinearGradient(0, -up * 0.4, 0, h); sh.addColorStop(0, 'rgb(60 30 10 / 0.1)'); sh.addColorStop(0.45, 'rgb(60 30 10 / 0)'); g.fillStyle = sh; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, -up, w, h + up)
  g.restore()
  // the front lip
  g.fillStyle = '#f7faf6'; g.fillRect(0, h * 0.92, w, h * 0.045); g.fillStyle = '#b3bfbd'; g.fillRect(0, h * 0.965, w, h * 0.035)
  tubs.set(key, c)
  return c
}
export const forgetTubs = () => tubs.clear()

/** How a tub answers a tray that stops in front of it. `k` 0 to 1: how much. Every food in its own way. */
export function react(g: G, id: Food, w: number, h: number, t: number, k: number) {
  if (k < 0.02) return
  const z = w * 0.115 * SIZE[id]
  const one = (x: number, y: number, rot: number, s: number, big = 1) => { g.save(); g.translate(x, y); g.rotate(rot); piece(g, id, z * big, s); g.restore() }
  const jump = (n: number, high: number, sp: number, big = 1) => {
    for (let i = 0; i < n; i++) {
      const c = (t * sp + rnd(i * 3 + 1)) % 1
      const turn = Math.floor(t * sp + rnd(i * 3 + 1))
      const x = w * (0.2 + 0.6 * rnd(i * 5 + turn))
      one(x + (c - 0.5) * w * 0.12, h * 0.3 - Math.sin(c * Math.PI) * h * high * k, (c - 0.5) * 5, i + turn, big)
    }
  }
  const grow = (n: number, high: number, big: number) => { for (let i = 0; i < n; i++) { const x = w * (0.22 + (0.56 * (i + 0.5)) / n); const up = h * high * k * (0.7 + 0.5 * rnd(i + 2)); one(x + Math.sin(t * 1.6 + i) * w * 0.012, h * 0.3 - up, Math.sin(t * 1.6 + i * 2) * 0.16, i * 9, big * (0.6 + 0.4 * k)) } }
  const roll = () => { const a = Math.sin(t * 1.3); const x = w * (0.5 + 0.4 * a); one(x, h * 0.9 - z * 0.6, a * ((w * 0.4) / z), 3, 1.25) }
  const spoon = (drops: () => void, y: number) => { drops(); line(g, '#8d9998', w * 0.035, () => { g.moveTo(w * 0.52, y); g.lineTo(w * 0.86, y - h * 0.75) }); oval(g, '#c9d3d0', w * 0.48, y, w * 0.12, h * 0.055); oval(g, '#8d9998', w * 0.48, y - h * 0.012, w * 0.095, h * 0.035) }
  g.save()
  if (id === 'corn') jump(6, 0.95, 0.75, 0.55)
  else if (id === 'tomato') jump(3, 0.6, 0.5)
  else if (id === 'sausage') { jump(2, 0.34, 0.6); for (let i = 0; i < 7; i++) { const c = (t * 1.1 + rnd(i)) % 1; oval(g, `rgb(255 176 84 / ${(1 - c) * k})`, w * (0.2 + 0.6 * rnd(i + 3)) + (rnd(i + 8) - 0.5) * c * w * 0.3, h * (0.35 - c * 0.7), w * 0.012) } }
  else if (id === 'anchovy') { const c = (t * 0.55) % 1; one(w * (0.12 + 0.76 * c), h * 0.4 - Math.sin(c * Math.PI) * h * 1.05 * k, (c - 0.5) * 2.2 - rnd(5) * TAU + Math.PI, 5, 1.35) }
  else if (id === 'mushroom') grow(4, 0.5, 1.25)
  else if (id === 'broccoli') grow(3, 0.62, 1.6)
  else if (id === 'pineapple') grow(3, 0.5, 1.2)
  else if (id === 'basil') { for (let i = 0; i < 5; i++) { const c = (t * 0.32 + rnd(i * 7)) % 1; g.globalAlpha = Math.min(1, c * 6, (1 - c) * 4); one(w * (0.2 + 0.6 * rnd(i + 11)) + Math.sin(c * 9 + i) * w * 0.07, h * 0.3 - c * h * 1.05 * k, Math.sin(c * 7 + i) * 1.1, i, 0.8) } }
  else if (id === 'olive') { roll(); jump(1, 0.4, 0.4) }
  else if (id === 'onion') { for (let i = 0; i < 4; i++) { g.save(); g.translate(w * 0.5, h * (0.28 - i * 0.17 * k)); g.scale(1, 0.42); g.rotate(t * (i % 2 ? 1 : -1) * 0.8); piece(g, 'onion', z * (1.7 - i * 0.25), 2); g.restore() } }
  else if (id === 'cheese') spoon(() => { for (let i = 0; i < 5; i++) { const x = w * (0.39 + i * 0.045); const y = h * (0.12 - 0.62 * k); g.fillStyle = i % 2 ? '#fff0bf' : '#ffdf86'; g.beginPath(); g.moveTo(x - w * 0.014, y); g.quadraticCurveTo(x + Math.sin(t * 2 + i) * w * 0.012, h * 0.05, x - w * 0.05 + (i - 2) * w * 0.05, h * 0.42); g.lineTo(x + w * 0.05 + (i - 2) * w * 0.05, h * 0.42); g.quadraticCurveTo(x + w * 0.012 + Math.sin(t * 2 + i) * w * 0.012, h * 0.05, x + w * 0.014, y); g.fill() } }, h * (0.12 - 0.62 * k))
  else if (id === 'chocolate') spoon(() => { const y = h * (0.12 - 0.62 * k); line(g, '#4a2214', w * 0.05, () => { g.moveTo(w * 0.47, y); g.bezierCurveTo(w * (0.47 + 0.02 * Math.sin(t * 3)), h * -0.1, w * (0.47 + 0.03 * Math.sin(t * 3 + 1)), h * 0.1, w * 0.47, h * 0.32) }); for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? '#5b2c1a' : '#6f3b24'; g.lineWidth = w * 0.03; g.beginPath(); g.ellipse(w * (0.47 + 0.02 * Math.sin(t * 3 + i)), h * (0.34 - i * 0.035), w * (0.1 - i * 0.025), h * 0.035, 0, 0, TAU); g.stroke() } }, h * (0.12 - 0.62 * k))
  else if (id === 'egg') { const b = Math.sin(t * 5) * 0.07 * k; g.translate(w * 0.5, h * 0.36 - h * 0.12 * k); g.scale(1.6 + b, 1.15 - b); piece(g, 'egg', z, 4); for (const q of [-1, 1]) { oval(g, '#3a2412', z * (0.04 + q * 0.15), -z * 0.02, z * 0.05, z * 0.07 * (Math.sin(t * 1.1) > 0.96 ? 0.1 : 1)) } line(g, '#3a2412', z * 0.05, () => g.arc(z * 0.04, z * 0.08, z * 0.13, 0.5, 2.6)) }
  else if (id === 'chili') { grow(2, 0.35, 1); for (let i = 0; i < 6; i++) { const c = (t * 0.45 + i / 6) % 1; oval(g, `rgb(226 70 40 / ${0.34 * (1 - c) * Math.min(1, c * 5) * k})`, w * (0.5 + 0.22 * Math.sin(i * 2 + c * 3)), h * (0.2 - c * 1.05), w * (0.05 + 0.1 * c)) } }
  g.restore()
}
