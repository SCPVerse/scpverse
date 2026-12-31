// The crowd of SCP-3003, on canvas: people in profile who all go the same way, at the same pace, in step. Each one is made from dice, so no
// two are alike, and whoever leaves on one side is replaced by somebody new. Each canvas is a strip of its own: nothing leaves it.
import type { PageCtx } from '../../ui/scp-page'

type Ctx = CanvasRenderingContext2D
export interface Person { skin: string; hair: string; coat: string; under: string; legs: string; shoe: string; wide: number; tall: number; hem: number; cut: number; head: number; beard: boolean; bag: number; red: boolean; belly: number; stripe: boolean; hat: number; nose: number }
interface Walker { p: Person; x: number; dir: number; from: number; phase: number; lift: number; turn: number; face: number }
const CYCLE = 1.34, STRIDE = 13, SPEED = STRIDE * 2 / 0.6 / CYCLE // units a second: the foot on the ground does not slide

const SKIN = ['#e3bb98', '#c9946c', '#a87450', '#80543a', '#5e3d2c', '#d9a982', '#efcdb0', '#93633f']
const HAIR = ['#2b2320', '#4a3527', '#6f5138', '#96774f', '#8d8a84', '#3a2a20', '#1d1b1c', '#b59463']
const SAND = ['#d6c6a6', '#c3b08d', '#b3a188', '#9c8d78', '#e4d8c0', '#87796a', '#cbb99c', '#a89375', '#efe6d4', '#75695d', '#bcae9a']
const DEEP = ['#6b6056', '#57504a', '#7d7060', '#49443f', '#8b7c68', '#5f574c']
const MANY = ['#d18a2c', '#2c7f8c', '#e2b93b', '#5c8a3c', '#7b5296', '#3c66a8', '#d58fae', '#efe2bf', '#433c66', '#8f5f2f', '#74b5a2', '#b9793f']
export const dice = (s: number) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)

export function person(r: () => number, old = false, red = false): Person {
  const one = <T>(a: T[]) => a[Math.floor(r() * a.length)]
  const top = old ? MANY : SAND
  return { skin: one(SKIN), hair: one(HAIR), coat: one(top), under: one(top), legs: old ? one([...MANY, ...DEEP]) : one(DEEP), shoe: one(['#2f2a27', '#453a32', '#5a4a3c']), wide: 0.88 + r() * 0.44, tall: 0.9 + r() * 0.17,
    hem: one([44, 40, 40, 27, 21, 15, 34]), cut: r(), head: Math.floor(r() * 8), beard: r() < 0.2, bag: r() < 0.3 ? 1 + Math.floor(r() * 3) : 0, red, belly: r() * 4, stripe: r() < 0.3, hat: old && r() < 0.5 ? 1 + Math.floor(r() * 2) : 0, nose: 0.7 + r() * 0.8 }
}
/** The one who stops the elevator. Drawn like any other, from the same dice. */
export const IT: Person = { ...person(dice(4117)), coat: '#c3b08d', under: '#a89375', hair: '#4a3527', skin: '#d9a982', head: 0, hem: 27, beard: false, stripe: false, bag: 0, cut: 0.2, wide: 1.08, tall: 1.02 }
export const SHAH: Person = { ...person(dice(92)), red: true, coat: '#e4d8c0', hem: 40, head: 2, beard: false, skin: '#a87450', hair: '#2b2320', wide: 1, tall: 0.98, bag: 0 }

const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join()})` }

/** Where the ankle is, t from 0 to 1: on the ground going back for six tenths of the step, then in the air. */
const foot = (t: number): [number, number, number] => {
  t = ((t % 1) + 1) % 1
  if (t < 0.6) { const k = t / 0.6; return [STRIDE - 2 * STRIDE * k, 0, k < 0.14 ? -0.28 * (1 - k / 0.14) : k > 0.72 ? (k - 0.72) * 2 : 0] }
  const k = (t - 0.6) / 0.4, e = k * k * (3 - 2 * k)
  return [-STRIDE + 2 * STRIDE * e, 6 * Math.sin(Math.PI * k), 0.56 * (1 - k) - 0.28 * k]
}

/** One person looking to the right, feet at 0, about 100 units tall. still: standing. */
export function draw(c: Ctx, p: Person, t: number, still = false): void {
  const f1 = still ? [2.5, 0, 0] : foot(t), f2 = still ? [-3, 0, 0] : foot(t + 0.5), bob = still ? 0 : -1.3 - 1.3 * Math.cos(4 * Math.PI * (t - 0.05))
  const hip = 49 + bob, w = p.wide
  c.save(); c.scale(p.tall, -p.tall); c.lineCap = 'round'; c.lineJoin = 'round'
  const leg = (f: number[], col: string) => {
    const ax = f[0] - (f[2] > 0 ? f[2] * 2 : 0), ay = 4.5 + f[1] + Math.max(0, f[2]) * 6, dx = ax, dy = ay - hip, d = Math.min(Math.hypot(dx, dy), 44.9), a = Math.atan2(dy, dx), b = Math.acos(d / 45), kx = Math.cos(a + b) * 22.5, ky = hip + Math.sin(a + b) * 22.5
    c.fillStyle = p.shoe; c.save(); c.translate(ax, ay); c.rotate(-f[2]); c.beginPath(); c.moveTo(-3.4, 1.5); c.quadraticCurveTo(-4.6, -4.4, -2.6, -4.5); c.lineTo(8.6, -4.5); c.quadraticCurveTo(9.4, -1.6, 4.4, -0.4); c.lineTo(2.6, 2.4); c.closePath(); c.fill(); c.restore()
    c.fillStyle = col; c.strokeStyle = col
    const n = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => { const q = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, s = Math.sin(q), o = Math.cos(q); c.beginPath(); c.moveTo(x1 + o * r1, y1 + s * r1); c.lineTo(x2 + o * r2, y2 + s * r2); c.lineTo(x2 - o * r2, y2 - s * r2); c.lineTo(x1 - o * r1, y1 - s * r1); c.closePath(); c.fill(); c.beginPath(); c.arc(x2, y2, r2 * 0.98, 0, 7); c.fill() }
    n(0, hip, 6.6 * w, kx, ky, 4.5); n(kx, ky, 4.5, ax - 0.4, ay + 1.4, 3.3)
  }
  const swing = still ? 0.04 : 0.36 * Math.cos(2 * Math.PI * t)
  const arm = (a: number, col: string, near: boolean) => {
    const sx = -0.6, sy = 78 + bob, ex = sx + Math.sin(a) * 16, ey = sy - Math.cos(a) * 16, b = a + (still ? 0.12 : 0.17 + Math.max(0, a) * 0.45), hx = ex + Math.sin(b) * 14.5, hy = ey - Math.cos(b) * 14.5
    if (near && p.bag === 1 && !still) { c.strokeStyle = p.shoe; c.lineWidth = 1; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 4, hy - 6); c.moveTo(hx, hy); c.lineTo(hx + 4, hy - 6); c.stroke(); c.fillStyle = shade(p.under, -0.35); c.beginPath(); c.roundRect(hx - 8, hy - 18, 16, 12.5, 2); c.fill() }
    c.fillStyle = shade(p.skin, near ? 0 : -0.25); c.beginPath(); c.ellipse(hx + Math.sin(b) * 1.8, hy - Math.cos(b) * 1.8, 2.5, 3.3, b, 0, 7); c.fill()
    c.strokeStyle = col; c.lineWidth = 6.6; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, ex, ey); c.stroke(); c.lineWidth = 5.6; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke()
  }
  leg(f2, shade(p.legs, -0.28)); arm(swing, shade(p.coat, -0.34), false)
  if (p.bag === 2) { c.fillStyle = shade(p.under, -0.3); c.beginPath(); c.roundRect(-19 * w, 54 + bob, 13, 25, 5); c.fill() }
  leg(f1, p.legs)
  // body: chest to the right, the coat as long as it is, its hem following the legs
  const lo = p.hem, open = Math.max(0, 44 - lo) / 29, front = still ? 7.4 * w : 7.4 * w + open * Math.max(f1[0], f2[0]) * 0.62, back = still ? -7 * w : -7 * w + open * Math.min(f1[0], f2[0]) * 0.55
  const trunk = () => { c.beginPath(); c.moveTo(-1, 86 + bob); c.bezierCurveTo(-7.6 * w, 84 + bob, -9.4 * w, 76 + bob, -8 * w, 64 + bob); c.bezierCurveTo(-7 * w, 56 + bob, -8.6 * w, 50, back, lo); c.quadraticCurveTo((front + back) / 2, lo - 1.6, front, lo); c.bezierCurveTo((8 + p.belly) * w, 52, (8.6 + p.belly) * w, 60 + bob, 8.4 * w, 70 + bob); c.bezierCurveTo(8.4 * w, 79 + bob, 6 * w, 84 + bob, 3, 86 + bob); c.closePath() }
  // neck
  c.fillStyle = shade(p.skin, -0.16); c.beginPath(); c.moveTo(-3.4, 82 + bob); c.lineTo(-3, 91 + bob); c.lineTo(3.4, 90 + bob); c.lineTo(3.8, 82 + bob); c.fill()
  trunk(); c.fillStyle = p.coat; c.fill()
  c.save(); trunk(); c.clip()
  c.fillStyle = 'rgba(30,20,10,.15)'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, 90); c.lineTo(-3, 90 + bob); c.quadraticCurveTo(-5 * w, 60, back * 0.45, 0); c.fill()
  if (p.stripe) { c.fillStyle = p.under; for (let y = lo + 3; y < 84; y += 9) c.fillRect(-30, y + bob, 60, 3) }
  if (p.cut > 0.45) { c.fillStyle = p.under; c.fillRect(4.6 * w, lo, 20, 60) }
  if (p.cut < 0.3) { c.fillStyle = shade(p.under, -0.42); c.fillRect(-30, 53 + bob, 60, 2.8) }
  c.restore()
  arm(-swing, shade(p.coat, -0.12), true)
  if (p.bag === 3) { c.strokeStyle = shade(p.legs, -0.1); c.lineWidth = 1.7; c.beginPath(); c.moveTo(5, 83 + bob); c.lineTo(-9 * w, 53 + bob); c.stroke(); c.fillStyle = shade(p.legs, -0.1); c.beginPath(); c.roundRect(-15 * w, 41 + bob, 14, 13, 2.5); c.fill() }
  // head
  c.translate(1.4, 97.4 + bob)
  const hair = shade(p.hair, 0)
  if (p.head === 1) { c.fillStyle = hair; c.beginPath(); c.arc(-8.2, 2.4, 3.6, 0, 7); c.fill() } // bun
  if (p.head === 3) { c.fillStyle = hair; c.beginPath(); c.moveTo(-3, 6); c.bezierCurveTo(-13, 5, -10, -9, -12, -17); c.quadraticCurveTo(-7, -20, -4, -15); c.lineTo(-1, -3); c.fill() } // long
  if (p.head === 5) { c.fillStyle = hair; c.beginPath(); c.arc(-1.8, 2.6, 9.6, 0, 7); c.fill() } // round
  c.fillStyle = p.skin; c.beginPath(); c.moveTo(-6.6, 1); c.bezierCurveTo(-7, 8.6, 5.4, 9.6, 6, 3); c.lineTo(6.1, 1.4); c.quadraticCurveTo(7 + p.nose, -0.4, 7 + p.nose * 1.3, -1.7); c.quadraticCurveTo(7.4, -2.5, 6.2, -2.6); c.lineTo(6.5, -3.9); c.lineTo(5.9, -4.6); c.lineTo(6.2, -5.7); c.quadraticCurveTo(5.8, -8.6, 2.8, -8.3); c.quadraticCurveTo(-1.2, -7.6, -2.2, -4.4); c.quadraticCurveTo(-6.2, -4, -6.6, 1); c.fill()
  if (p.beard) { c.fillStyle = hair; c.beginPath(); c.moveTo(-1.2, -1); c.quadraticCurveTo(2, -4.6, 6.2, -3.3); c.lineTo(6.5, -5.5); c.quadraticCurveTo(6.6, -10.2, 2.4, -9.6); c.quadraticCurveTo(-2, -8.2, -2, -3); c.fill() }
  c.fillStyle = hair; c.beginPath()
  if (p.head === 4) { c.moveTo(-6.8, 1); c.quadraticCurveTo(-6.4, -4, -3, -4.2); c.quadraticCurveTo(-4, 1, -5, 3) } // bald, with the sides
  else { c.moveTo(6.2, 3.6); c.bezierCurveTo(6.4, 10.4, -8.2, 11, -7.8, 1); c.quadraticCurveTo(-7.6, -4.6, -3.8, p.head === 6 ? -8.6 : -4.6); c.quadraticCurveTo(-3.2, -1, -1.6, 0.2); c.quadraticCurveTo(-0.4, 4.2, 6.2, 3.6) }
  c.fill()
  c.fillStyle = shade(p.skin, -0.2); c.beginPath(); c.ellipse(-1.7, -1.2, 1.3, 2, -0.2, 0, 7); c.fill()
  c.fillStyle = '#241c18'; c.beginPath(); c.ellipse(4.3, 0.5, 0.62, 0.95, 0, 0, 7); c.fill()
  c.strokeStyle = '#3a2a22'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(3, 2.4); c.lineTo(5.4, 2.6); if (!p.beard) { c.moveTo(4.3, -4.5); c.lineTo(6, -4.4) } c.stroke()
  if (p.head === 7 && !p.red) { c.fillStyle = shade(p.under, -0.2); c.beginPath(); c.moveTo(-7.6, 2.4); c.bezierCurveTo(-7.8, 12, 6.6, 11.6, 6.5, 3.4); c.closePath(); c.fill(); c.fillRect(-7.8, 1.8, 14.6, 2.4) } // cap
  if (p.hat === 1) { c.fillStyle = shade(p.under, -0.2); c.beginPath(); c.ellipse(-0.6, 4, 13.5, 1.7, 0.05, 0, 7); c.fill(); c.beginPath(); c.moveTo(-6.6, 4); c.lineTo(-5.4, 12.5); c.quadraticCurveTo(0, 14.6, 4.6, 12.3); c.lineTo(5.8, 4); c.fill() }
  if (p.hat === 2) { c.fillStyle = p.under; c.beginPath(); c.moveTo(6.6, 3.4); c.bezierCurveTo(6.6, 12, -9.4, 12, -8.6, 0); c.quadraticCurveTo(-9, -7, -5, -11); c.lineTo(-1.4, -7.6); c.quadraticCurveTo(-3.6, 0, 6.6, 3.4); c.fill() }
  if (p.red) { c.fillStyle = '#c8281e'; c.beginPath(); c.moveTo(6.5, 3.2); c.lineTo(6.3, 6.4); c.quadraticCurveTo(-1, 8.4, -7.6, 4.4); c.lineTo(-7.9, 1.2); c.quadraticCurveTo(-1, 4.8, 6.5, 3.2); c.fill(); c.beginPath(); c.moveTo(-7.2, 3.4); c.lineTo(-14.6, 3); c.lineTo(-13, 0.2); c.lineTo(-8, 1.6); c.lineTo(-12.6, -4); c.lineTo(-9.6, -5); c.lineTo(-6.6, 1.4); c.fill() }
  c.restore()
}

/** The wall: plates like the back of a beetle, with a seam in the middle and ribs, as wide as a door. */
function wall(c: Ctx, w: number, h: number): void {
  c.fillStyle = '#122a21'; c.fillRect(0, 0, w, h)
  const pw = Math.max(150, h * 0.62)
  for (let x = (w % pw) / 2 - pw; x < w; x += pw) for (const s of [0, 1]) {
    const l = x + s * pw / 2 + 2, r = l + pw / 2 - 4, g = c.createLinearGradient(l, 0, r, 0)
    g.addColorStop(0, s ? '#2e5f49' : '#17382b'); g.addColorStop(s ? 0.22 : 0.66, s ? '#3c7458' : '#356a50'); g.addColorStop(1, s ? '#17352a' : '#24503d')
    c.fillStyle = g; c.beginPath(); c.moveTo(l, h); c.lineTo(l, h * (s ? 0.06 : 0.24)); c.bezierCurveTo(l + (s ? pw * 0.2 : 0), h * (s ? 0.05 : 0.1), r - (s ? 0 : pw * 0.2), h * (s ? 0.1 : 0.05), r, h * (s ? 0.24 : 0.06)); c.lineTo(r, h); c.fill()
    c.strokeStyle = 'rgba(8,26,19,.42)'; c.lineWidth = 1.5
    for (let i = 1; i < 5; i++) { const q = l + (r - l) * i / 5; c.beginPath(); c.moveTo(q, h * 0.27); c.lineTo(q, h); c.stroke() }
  }
  c.fillStyle = 'rgba(255,244,214,.10)'; c.fillRect(0, 0, w, h * 0.035)
}

/** kind: what this strip shows. unit: height of a person, in parts of the strip. */
interface Look { unit: number; floor: number; rows: number; gap: number; wall: boolean; red: number; mixed?: boolean; join?: boolean; doors?: boolean }
const LOOK: Record<string, Look> = {
  open: { unit: 0.74, floor: 0.95, rows: 2, gap: 58, wall: true, red: 0.62 },
  decks: { unit: 0.26, floor: 0, rows: 3, gap: 44, wall: true, red: 0 },
  tight: { unit: 1.75, floor: 1.98, rows: 2, gap: 47, wall: true, red: 0.5 },
  feet: { unit: 2.25, floor: 0.93, rows: 2, gap: 62, wall: false, red: 0.6 },
  far: { unit: 0.2, floor: 0, rows: 6, gap: 40, wall: false, red: 0.44 },
  many: { unit: 0.72, floor: 0.95, rows: 2, gap: 64, wall: false, red: 0, mixed: true },
  join: { unit: 0.72, floor: 0.95, rows: 2, gap: 64, wall: false, red: 0, mixed: true, join: true },
  still: { unit: 0.74, floor: 0.95, rows: 2, gap: 52, wall: true, red: 0 },
  last: { unit: 0.7, floor: 0.95, rows: 3, gap: 54, wall: true, red: 0, doors: true },
}

export function crowd({ root, reduced, onEnd }: PageCtx): void {
  const strips = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-crowd]')].map((cv, n) => strip(cv, n, reduced))
  const pairs = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-pair]')]
  const size = () => { strips.forEach((s) => s.size()); pairs.forEach(pair) }
  size()
  const live = new Set<Element>(), io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) live.add(e.target); else live.delete(e.target) }), { rootMargin: '60px' })
  const ro = new ResizeObserver(size)
  strips.forEach((s) => { io.observe(s.cv); ro.observe(s.cv) }); pairs.forEach((c) => ro.observe(c))
  let id = 0, was = 0
  const tick = (now: number) => { const dt = Math.min(0.05, (now - was) / 1000 || 0); was = now; for (const s of strips) if (live.has(s.cv)) s.step(dt, now / 1000); id = requestAnimationFrame(tick) }
  if (!reduced) id = requestAnimationFrame(tick)
  onEnd(() => { cancelAnimationFrame(id); io.disconnect(); ro.disconnect() })
}

const fit = (cv: HTMLCanvasElement): [Ctx, number, number] => {
  const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, Math.max(1, devicePixelRatio || 1)), c = cv.getContext('2d')!
  if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k) }
  c.setTransform(k, 0, 0, k, 0, 0)
  return [c, w, h]
}

/** One or two people standing: data-pair is s, i or both. */
function pair(cv: HTMLCanvasElement): void {
  const [c, w, h] = fit(cv), who = cv.dataset.pair!, u = h * 0.86 / 108
  c.clearRect(0, 0, w, h)
  if (!w) return
  const one = (p: Person, at: number, d: number) => { c.save(); c.translate(at, h * 0.965); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 0, 21 * u, 2.6 * u, 0, 0, 7); c.fill(); c.scale(u * d, u); draw(c, p, 0, true); c.restore() }
  if (who !== 'i') one(SHAH, who === 's' ? w * 0.5 : w * 0.5 - 34 * u, 1)
  if (who !== 's') one(IT, who === 'i' ? w * 0.5 : w * 0.5 + 34 * u, -1)
}

function strip(cv: HTMLCanvasElement, n: number, reduced: boolean) {
  const L = LOOK[cv.dataset.crowd!], r = dice(977 * (n + 3)), name = cv.dataset.crowd!
  let c: Ctx, w = 0, h = 0, back: HTMLCanvasElement | null = null, rows: Walker[][] = [], red: Walker | null = null, t0 = 0, out: { x: number; v: number; ph: number } | null = null, gone = false
  // every row has its floor, its scale, and its share of the air in between
  const rowOf = (i: number): { y: number; u: number; air: number } => {
    if (name === 'decks') return { y: h * (0.325 + i * 0.327), u: h * L.unit / 108, air: 0 }
    if (name === 'far') { const k = i / (L.rows - 1); return { y: h * (0.3 + 0.67 * k * (0.55 + 0.45 * k)), u: h * (0.12 + 0.25 * k) / 108, air: 0.62 * (1 - k) } }
    const k = L.rows - 1 - i; return { y: h * (L.floor - 0.035 * k), u: h * L.unit * (1 - 0.07 * k) / 108, air: 0.34 * k / (L.rows - 1) }
  }
  const make = (x: number, dir: number): Walker => ({ p: person(r, L.mixed), x, dir, from: dir, phase: L.mixed ? r() : 0, lift: (r() - 0.5) * 3, turn: 0.1 + r() * 0.75, face: dir })
  const fill = () => {
    rows = Array.from({ length: L.rows }, (_, i) => { const u = rowOf(i).u, m = Math.ceil(w / (L.gap * u)) + 3; return Array.from({ length: m }, (_, k) => make((k - 1 + (i % 2) * 0.5 + (r() - 0.5) * 0.3) * L.gap * u, L.mixed && r() < 0.5 ? -1 : 1)) })
    red = L.red ? { p: { ...person(r, false, true), ...(name === 'tight' ? { head: 0, beard: false } : {}) }, x: w * L.red, dir: -1, from: -1, phase: 0.31, lift: 0, turn: 0, face: -1 } : null
  }
  const paint = (j: number, clock: number) => {
    c.clearRect(0, 0, w, h)
    if (back) c.drawImage(back, 0, 0, w, h)
    rows.forEach((row, i) => {
      const { y, u, air } = rowOf(i)
      if (name === 'decks') { c.fillStyle = '#cfc1a4'; c.fillRect(0, y, w, h * 0.022); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y + h * 0.022, w, h * 0.012) }
      const put = (q: Walker, dir: number) => {
        if (q.x < -50 * u || q.x > w + 50 * u) return
        c.save(); c.translate(q.x, y); if (name !== 'feet') { c.fillStyle = 'rgba(20,12,4,.2)'; c.beginPath(); c.ellipse(0, 0, 19 * u, 2.2 * u, 0, 0, 7); c.fill() }
        c.scale(u * dir, u); draw(c, q.p, reduced ? 0.045 + q.phase : clock / CYCLE + q.phase); c.restore()
      }
      for (const q of row) { let d = q.from; if (L.join) { d = q.from < 0 ? (reduced ? 1 : q.face) : 1; if (Math.abs(d) < 0.45) d = d < 0 ? -0.45 : 0.45; q.dir = d < 0 ? -1 : 1 } put(q, d) }
      if (out && i === 2) { c.save(); c.translate(out.x, y); c.scale(u, u); draw(c, IT, out.ph, out.v < 0.02); c.restore() }
      if (air) { c.fillStyle = L.wall ? `rgba(24,54,42,${air})` : `rgba(203,188,160,${air})`; if (L.wall) { c.globalCompositeOperation = 'source-atop'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over' } else c.fillRect(0, 0, w, h) }
      if (red && i === L.rows - 1) put(red, -1)
    })
    if (L.join && j > 0) { c.globalCompositeOperation = 'color'; c.fillStyle = `rgba(196,176,140,${Math.min(0.92, j * 1.05)})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over' }
    if (L.doors) {
      const k = reduced ? 1 : Math.max(0, Math.min(1, t0 ? (clock - t0 - 0.5) / 1.7 : 0)), e = k * k * (3 - 2 * k), half = w / 2
      if (e < 1) for (const s of [-1, 1]) {
        const x = s < 0 ? -half * e : half + half * e, g = c.createLinearGradient(x, 0, x + half, 0); g.addColorStop(0, s < 0 ? '#8d8272' : '#6d6457'); g.addColorStop(0.5, '#a39784'); g.addColorStop(1, s < 0 ? '#6d6457' : '#8d8272')
        c.fillStyle = g; c.fillRect(x, 0, half, h); c.fillStyle = '#4a4339'; c.fillRect(s < 0 ? x + half - 4 : x, 0, 4, h)
        c.strokeStyle = 'rgba(50,42,32,.35)'; c.lineWidth = 2; c.strokeRect(x + half * 0.08, h * 0.09, half * 0.84, h * 0.82)
      }
    }
  }
  const joined = () => { const b = cv.getBoundingClientRect(); return reduced ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.86 - b.top - b.height * 0.5) / (innerHeight * 0.52))) }
  return {
    cv,
    size() {
      const ow = w, oh = h; [c, w, h] = fit(cv)
      if (!w) return
      if (ow !== w || oh !== h) {
        back = L.wall ? document.createElement('canvas') : null
        if (back) { back.width = cv.width; back.height = cv.height; const b = back.getContext('2d')!; b.scale(cv.width / w, cv.height / h); wall(b, w, h); if (name !== 'decks' && name !== 'tight') { b.fillStyle = '#b7a88c'; b.fillRect(0, h * 0.885, w, h) } }
        fill()
      }
      paint(L.join ? joined() : 0, 0)
    },
    step(dt: number, clock: number) {
      if (!w) return
      // who came the other way turns round in a quarter of a second, once its moment has come
      if (L.join) { const j = joined(); for (const q of rows.flat()) if (q.from < 0) q.face = Math.max(-1, Math.min(1, q.face + (j > q.turn ? 8 : -8) * dt)) }
      rows.forEach((row, i) => { const u = rowOf(i).u, span = row.length * L.gap * u; row.forEach((q) => { q.x += q.dir * SPEED * u * dt; if (q.x > w + 60 * u && q.dir > 0) { q.x -= span; q.p = person(r, L.mixed) } else if (q.x < -60 * u && q.dir < 0) { q.x += span; q.p = person(r, L.mixed) } }) })
      if (red) { const u = rowOf(L.rows - 1).u; red.x -= SPEED * u * dt; if (red.x < -60 * u) red.x = w + 60 * u }
      if (L.doors) {
        const b = cv.getBoundingClientRect()
        if (!t0 && b.top + b.height * 0.55 < innerHeight) { t0 = clock; if (!gone) out = { x: w / 2, v: 0, ph: 0.05 } }
        if (out && t0 && clock > t0 + 2.3) { const u = rowOf(2).u; out.v = Math.min(1, out.v + dt * 1.6); out.x += SPEED * u * out.v * dt; out.ph += dt * out.v / CYCLE; if (out.x > w + 60 * u) { out = null; gone = true } }
      }
      paint(L.join ? joined() : 0, clock)
    },
  }
}
