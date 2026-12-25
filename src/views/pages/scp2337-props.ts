// SCP-2337: what is held in the hands and what stands outside: the ear muffs, the keeper with her card, the jar, the
// padded door and the wall with the four screens.
import { cell, clamp, crake, CREAM, mix, padding, still } from './scp2337-art'
type G = CanvasRenderingContext2D

const hand = `<svg class="ck-hand" viewBox="0 0 150 196" aria-hidden="true"><path d="M-6 34Q30 6 74 14L92 176Q40 196 -6 172z" fill="#234a41"/>${[0, 1, 2, 3].map((i) => `<rect x="${44 + (i === 0 || i === 3 ? 0 : 5)}" y="${14 + i * 42}" width="${i === 3 ? 84 : i === 0 ? 92 : 98}" height="39" rx="19.5" fill="#2f6256" stroke="#1b3a33" stroke-width="3"/><path d="M${100 + (i % 3 ? 5 : 0)} ${23 + i * 42}q13 2 14 10" fill="none" stroke="#6da392" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M-6 60Q24 66 50 60M-6 104H46M-6 148Q24 142 50 148" fill="none" stroke="#1b3a33" stroke-width="3"/></svg>`
/** One cushion, `w` × `h`, with its inner edge bulging `r` into the picture. */
export const cushion = (w: number, h: number, r: number) => {
  const e = (d: number) => `M-20 -40H${w - r - d}C${w - r * 0.3 - d} ${h * 0.1} ${w - d} ${h * 0.24} ${w - d} ${h * 0.5}C${w - d} ${h * 0.76} ${w - r * 0.3 - d} ${h * 0.9} ${w - r - d} ${h + 40}H-20z`
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${e(0)}" fill="#a8430f"/><path d="${e(7)}" fill="#ee7d22"/><path d="${e(30)}" fill="#f59a3c"/><path d="${e(58)}" fill="#ea7a20"/><path d="${e(78)}" fill="none" stroke="#a8430f" stroke-width="3" stroke-dasharray="13 9"/><path d="${e(96)}" fill="#8e3a10"/><path d="${e(104)}" fill="#7a300d"/></svg>${hand}<i class="ck-ar" aria-hidden="true"><svg viewBox="0 0 60 40"><path d="M26 6L10 20l16 14M10 20h42" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`
}
/** The pair on its hook. */
export const MUFFS = `<svg viewBox="0 0 300 250" aria-hidden="true"><path d="M150 -8v26" stroke="#3c2a20" stroke-width="12" stroke-linecap="round"/><path d="M52 150Q40 22 150 20Q260 22 248 150" fill="none" stroke="#7a300d" stroke-width="26"/><path d="M52 150Q40 22 150 20Q260 22 248 150" fill="none" stroke="#f3e3c2" stroke-width="13"/><path d="M96 38Q150 10 204 38" fill="none" stroke="#ee7d22" stroke-width="22" stroke-linecap="round"/>${[1, -1].map((s) => `<g transform="translate(${s > 0 ? 58 : 242} 172) scale(${s} 1)"><ellipse cx="-2" rx="46" ry="66" fill="#8e3a10"/><ellipse cx="6" rx="44" ry="66" fill="#ee7d22"/><ellipse cx="24" rx="31" ry="62" fill="#a8430f"/><ellipse cx="29" rx="29" ry="58" fill="#f59a3c"/><ellipse cx="33" rx="17" ry="40" fill="#7a300d"/><path d="M-22 -34Q-34 0 -22 34" fill="none" stroke="#f9b567" stroke-width="7" stroke-linecap="round"/></g>`).join('')}</svg>`
export const JAR = `<svg viewBox="0 0 92 112" aria-hidden="true"><rect x="10" y="22" width="72" height="86" rx="12" fill="#e4efe6"/><rect x="10" y="50" width="72" height="58" rx="12" fill="#f6dfae"/>${[['#e2413b', '#f7b52c', 'M22 62q9 -9 18 0t18 0'], ['#4f9a4c', '#f07fa0', 'M34 80q9 -9 18 0t18 0'], ['#f07fa0', '#e2413b', 'M20 96q9 -9 18 0t18 0'], ['#f7b52c', '#4f9a4c', 'M44 64q8 -8 15 0t12 1'], ['#e2413b', '#4f9a4c', 'M22 78q6 -7 11 0t8 6']].map(([a, b, d]) => `<path d="${d}" fill="none" stroke="${a}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round" stroke-dasharray="17 100"/>`).join('')}<rect x="10" y="22" width="72" height="86" rx="12" fill="none" stroke="#7d9a8b" stroke-width="4"/><path d="M20 34v52" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><rect x="5" y="6" width="82" height="20" rx="5" fill="#a8430f"/><path d="M14 12h64" stroke="#ee7d22" stroke-width="5" stroke-linecap="round"/></svg>`
/** One loose worm, for the hand that carries it. */
export const WORM = '<svg viewBox="0 0 60 26" aria-hidden="true"><path d="M7 15q11.500 -13 23 0t23 -2" fill="none" stroke="#e2413b" stroke-width="10" stroke-linecap="round"/><path d="M30 15q11.500 13 23 -2" fill="none" stroke="#f7b52c" stroke-width="10" stroke-linecap="round"/></svg>'
/** The keeper: what shows of her above the card. Her hair remembers every word he said. */
export const KEEPER = '<svg class="ck-kp" viewBox="0 0 150 104" aria-hidden="true"><path class="ck-hair" d="M40 62Q28 20 62 14Q50 2 30 2Q64 -8 80 10Q104 -4 128 8Q106 8 100 18Q124 30 112 64z" fill="#4a2b1c"/><path d="M42 104Q36 34 76 30Q116 34 110 104z" fill="#d9a27c"/><path d="M42 62Q48 36 76 38Q104 36 110 62Q98 46 76 48Q54 46 42 62z" fill="#4a2b1c"/><path d="M34 74Q30 18 76 18Q122 18 118 74" fill="none" stroke="#234a41" stroke-width="7"/><rect x="24" y="58" width="22" height="42" rx="10" fill="#2f6256"/><rect x="106" y="58" width="22" height="42" rx="10" fill="#2f6256"/><g class="ck-eyes"><ellipse cx="63" cy="76" rx="8" ry="9" fill="#fffaf0"/><ellipse cx="89" cy="76" rx="8" ry="9" fill="#fffaf0"/><circle cx="61" cy="77" r="4.2" fill="#24140d"/><circle cx="87" cy="77" r="4.2" fill="#24140d"/></g><path d="M53 62q9 -6 18 -1M81 61q9 -5 18 1" fill="none" stroke="#3a2015" stroke-width="4" stroke-linecap="round"/></svg>'

// ------------------------------------------------ outside
export interface Leaf { x: number; y: number; w: number; h: number; px: number; py: number; pr: number }
/** The padded door, with a round window. Only the still part: what moves is in porthole(). */
export function doorway(g: G, W: number, H: number, d: Leaf) {
  g.fillStyle = '#aebba6'
  g.fillRect(0, 0, W, H)
  const f = g.createLinearGradient(0, 0, W, H)
  f.addColorStop(0, 'rgb(255 255 240 / 0.34)')
  f.addColorStop(0.6, 'rgb(255 255 240 / 0)')
  f.addColorStop(1, 'rgb(60 70 50 / 0.24)')
  g.fillStyle = f
  g.fillRect(0, 0, W, H)
  const fl = d.y + d.h
  g.fillStyle = '#8c9c86'
  g.fillRect(0, mix(d.y, fl, 0.62), W, H)
  g.fillStyle = '#7b8b76'
  g.fillRect(0, mix(d.y, fl, 0.62) - 5, W, 10)
  if (fl < H) {
    g.fillStyle = '#65584a'
    g.fillRect(0, fl, W, H - fl)
    g.fillStyle = '#776955'
    g.fillRect(0, fl, W, 6)
  }
  const box = (o: number, c: string, r: number) => {
    g.fillStyle = c
    g.beginPath()
    g.roundRect(d.x - o, d.y - o, d.w + o * 2, d.h + o * 2 + 60, r)
    g.fill()
  }
  g.save()
  g.beginPath()
  g.rect(0, 0, W, fl)
  g.clip()
  box(24, 'rgb(50 40 25 / 0.2)', 40)
  box(18, '#4b3527', 34)
  box(8, '#2f2018', 26)
  g.beginPath()
  g.roundRect(d.x, d.y, d.w, d.h + 40, 20)
  g.clip()
  padding(g, d.x, d.y, d.w, d.h, d.w / 6.5, CREAM)
  g.fillStyle = 'rgb(60 35 15 / 0.16)'
  g.fillRect(d.x + d.w - 26, d.y, 26, d.h)
  g.restore()
  // the handle
  g.fillStyle = '#2f2018'
  g.beginPath()
  g.roundRect(d.x + d.w - 52, mix(d.y, fl, d.w < 340 ? 0.4 : 0.5), 20, 104, 10)
  g.fill()
  g.fillStyle = '#7a6250'
  g.beginPath()
  g.roundRect(d.x + d.w - 48, mix(d.y, fl, d.w < 340 ? 0.4 : 0.5) + 6, 6, 88, 3)
  g.fill()
}
/** Through the round window: his meadow, and him going about his business. */
export function porthole(g: G, d: Leaf, t: number, o: { beak: number; push: number; calm: boolean }) {
  const { px, py, pr } = d
  g.fillStyle = '#4b3527'
  g.beginPath()
  g.arc(px, py, pr + 13, 0, 7)
  g.fill()
  g.fillStyle = '#b98a4a'
  g.beginPath()
  g.arc(px, py, pr + 9, 0, 7)
  g.fill()
  for (let i = 0; i < 8; i++) {
    g.fillStyle = '#4b3527'
    g.beginPath()
    g.arc(px + Math.cos(i * 0.785 + 0.4) * (pr + 5), py + Math.sin(i * 0.785 + 0.4) * (pr + 5), 1.8, 0, 7)
    g.fill()
  }
  g.save()
  g.beginPath()
  g.arc(px, py, pr, 0, 7)
  g.clip()
  const k = g.createLinearGradient(0, py - pr, 0, py + pr)
  k.addColorStop(0, '#fff6db')
  k.addColorStop(1, '#e9cf98')
  g.fillStyle = k
  g.fillRect(px - pr, py - pr, pr * 2, pr * 2)
  const w = o.calm ? 0 : Math.sin(t * 0.32)
  const singing = o.beak > 0
  const goes = singing || Math.cos(t * 0.32) >= 0 ? 1 : -1
  const p = still()
  p.beak = o.beak
  p.call = singing ? 0.8 : 0
  p.puff = singing ? 0.7 : 0
  p.hop = singing || o.calm ? 0 : Math.max(0, Math.sin(t * 5)) * 0.05
  const x = px + (singing ? -pr * 0.1 : w * pr * 0.72)
  const u = pr / 172
  blades(g, d, t, o.push, 26, 0.9, 3)
  crake(g, x, py + pr * 0.74, u, p, goes)
  blades(g, d, t, o.push, 20, 0.42, 11)
  g.strokeStyle = 'rgb(255 255 255 / 0.55)'
  g.lineWidth = pr * 0.07
  g.lineCap = 'round'
  g.beginPath()
  g.arc(px, py, pr * 0.82, Math.PI * 1.08, Math.PI * 1.36)
  g.stroke()
  g.restore()
}
const blades = (g: G, d: Leaf, t: number, push: number, n: number, h: number, s: number) => {
  for (let i = 0; i < n; i++) {
    const x = d.px - d.pr * 1.1 + ((i + ((i * s) % 7) / 7) / n) * d.pr * 2.2
    const a = Math.sign(x - d.px || 1) * push * 1.1 + Math.sin(t * 0.9 + i) * 0.07 + (((i * 5 + s) % 9) / 9 - 0.5) * 0.3
    const l = d.pr * h * (0.7 + ((i * 7 + s) % 10) / 22)
    const y = d.py + d.pr * 1.02
    g.fillStyle = ['#d9b257', '#c18f37', '#e6c670'][(i + s) % 3]
    g.beginPath()
    g.moveTo(x - d.pr * 0.03, y)
    g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l)
    g.lineTo(x + d.pr * 0.03, y)
    g.fill()
  }
}
export interface Screen { x: number; y: number; w: number; h: number }
/** A screen in its box, with the speaker under it. */
export function screen(g: G, s: Screen, i: number, a: number, on: number, t: number, sing: number) {
  const b = Math.max(6, s.w * 0.04)
  g.fillStyle = 'rgb(30 26 20 / 0.35)'
  g.beginPath()
  g.roundRect(s.x - b + 5, s.y - b + 8, s.w + b * 2, s.h + b * 2 + s.w * 0.17, 12)
  g.fill()
  g.fillStyle = '#4b3527'
  g.beginPath()
  g.roundRect(s.x - b, s.y - b, s.w + b * 2, s.h + b * 2 + s.w * 0.17, 12)
  g.fill()
  g.save()
  g.beginPath()
  g.roundRect(s.x, s.y, s.w, s.h, 9)
  g.clip()
  g.translate(s.x, s.y)
  g.scale(s.w / 200, s.h / 150)
  cell(g, i, a, t, sing)
  g.fillStyle = 'rgb(255 250 225 / 0.055)'
  for (let n = 0; n < 25; n++) g.fillRect(0, n * 6, 200, 2)
  g.fillStyle = `rgb(255 214 140 / ${0.16 * on})`
  g.fillRect(0, 0, 200, 150)
  g.restore()
  // the speaker: slats that open
  const y = s.y + s.h + b * 1.1
  const h = s.w * 0.115
  g.fillStyle = '#2a1c14'
  g.beginPath()
  g.roundRect(s.x + s.w * 0.08, y, s.w * 0.84, h, h / 3)
  g.fill()
  for (let n = 0; n < 11; n++) {
    g.fillStyle = on > 0.5 ? '#f59a3c' : '#6d5442'
    const q = h * mix(0.62, 0.2 + 0.24 * (1 + Math.sin(t * 8 + n * 1.1)) * sing, clamp(on))
    g.fillRect(s.x + s.w * (0.135 + n * 0.07), y + (h - Math.max(3, h * 0.72 - q * 0.6)) / 2, s.w * 0.035, Math.max(3, h * 0.72 - q * 0.6))
  }
}
