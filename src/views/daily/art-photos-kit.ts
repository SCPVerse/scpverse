// What the ten photographs of the case desk share: a real camera (so corridors, walls and tables stay in perspective),
// flat gouache shapes and the light of a hurried night picture. Drawn by hand in code for SCPVerse.
export type V = [number, number, number]
export type Q = [number, number]
const n = (v: number) => +v.toFixed(1)
/** The same "random" on every visit, so a crack or a stain never moves. */
export const rnd = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/** Metres in, pixels out. x to the right, y up, z away from us. */
export const cam = (o: { at: V; f: number; cx?: number; cy?: number; yaw?: number }) => {
  const c = Math.cos(o.yaw ?? 0), s = Math.sin(o.yaw ?? 0)
  return (x: number, y: number, z: number): Q => {
    const a = x - o.at[0], b = z - o.at[2], d = Math.max(0.05, a * s + b * c)
    return [n((o.cx ?? 240) + (o.f * (a * c - b * s)) / d), n((o.cy ?? 180) - (o.f * (y - o.at[1])) / d)]
  }
}
export const d = (pts: Q[], open = false) => 'M' + pts.map((q) => q.map(n).join(' ')).join('L') + (open ? '' : 'z')
export const pg = (pts: Q[], f: string, o = '') => `<path d="${d(pts)}" fill="${f}" ${o}/>`
export const p = (path: string, f: string, o = '') => `<path d="${path}" fill="${f}" ${o}/>`
export const l = (path: string, s: string, w: number, o = '') => `<path d="${path}" fill="none" stroke="${s}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
export const r = (x: number, y: number, w: number, h: number, f: string, o = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${o}/>`
export const e = (x: number, y: number, rx: number, f: string, ry = rx, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" ${o}/>`
export const at = (x: number, y: number, s: string, k: number | string = 1, rot = 0) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${k})">${s}</g>`
export const op = (o: number, s: string) => `<g opacity="${o}">${s}</g>`
export const many = (c: number, f: (i: number) => string) => Array.from({ length: c }, (_, i) => f(i)).join('')
/** A closed soft curve through the points: patches, puddles, leaves. */
export const soft = (pts: Q[]) => { const m = pts.map((q, i): Q => { const k = pts[(i + 1) % pts.length]; return [(q[0] + k[0]) / 2, (q[1] + k[1]) / 2] }); const z = m[m.length - 1]; return `M${n(z[0])} ${n(z[1])}` + pts.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${n(m[i][0])} ${n(m[i][1])}`).join('') + 'z' }
/** An uneven patch round a point; `to` can lay it on a floor or a wall. */
export const patch = (x: number, y: number, rx: number, ry: number, seed: number, to: (a: number, b: number) => Q = (a, b) => [a, b], rough = 0.35, c = 11) => { const k = rnd(seed); return soft(Array.from({ length: c }, (_, i) => { const a = (i / c) * Math.PI * 2, q = 1 - rough / 2 + k() * rough; return to(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q) })) }
/** The flash does not reach the corners. */
export const dim = (id: string, x: number, y: number, rad: number, f: string, o = 0.75, from = 0.5) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${rad}"><stop offset="${from}" stop-color="${f}" stop-opacity="0"/><stop offset="1" stop-color="${f}" stop-opacity="${o}"/></radialGradient><path d="M0 0h480v360H0z" fill="url(#${id})"/>`
/** An arm, a leg, a trunk: a soft shape round a line, as thick at each point as its third number says. */
export const limb = (pts: V[], grow = 0, j = 0, seed = 1) => {
  const L: Q[] = [], R: Q[] = [], k = rnd(seed), m = pts.length - 1
  pts.forEach(([x, y, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1, u = dx / h, v = dy / h, g = () => w + grow + (k() - 0.5) * j, t = w + grow
    if (i === 0) L.push([x - u * t - v * t * 0.6, y - v * t + u * t * 0.6]), R.push([x - u * t + v * t * 0.6, y - v * t - u * t * 0.6])
    const p1 = g(), p2 = g(); L.push([x - v * p1, y + u * p1]); R.push([x + v * p2, y - u * p2])
    if (i === m) L.push([x + u * t - v * t * 0.6, y + v * t + u * t * 0.6]), R.push([x + u * t + v * t * 0.6, y + v * t - u * t * 0.6]) })
  return soft([...L, ...R.reverse()])
}
/** Crooked, because whoever took it was in a hurry. `over` stays straight, on the lens side. */
export const shot = (bg: string, tilt: number, inner: string, over = '') => `<svg viewBox="0 0 480 360" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><path d="M0 0h480v360H0z" fill="${bg}"/><g transform="rotate(${tilt} 240 180)">${inner}</g>${over}</svg>`
/** Letters made of strokes, on a 10 by 14 grid: no font to wait for. */
const ABC: Record<string, string> = { A: 'M0 14L5 0L10 14M2 9H8', B: 'M0 14V0H5Q9 0 9 3.5T5 7H0M5 7Q10 7 10 10.500T5 14H0', C: 'M10 2Q8 0 5 0Q0 0 0 7T5 14Q8 14 10 12', E: 'M9 0H0V14H9M0 7H7', G: 'M10 2Q8 0 5 0Q0 0 0 7T5 14Q10 14 10 8H6', I: 'M5 0V14', K: 'M0 0V14M9 0L0 8M3 6L10 14', L: 'M0 0V14H9', N: 'M0 14V0L10 14V0', O: 'M5 0Q0 0 0 7T5 14T10 7T5 0', P: 'M0 14V0H5Q10 0 10 4T5 8H0', R: 'M0 14V0H5Q10 0 10 4T5 8H0M5 8L10 14', S: 'M9 2Q7 0 5 0Q0 0 0 3.500T5 7T10 10.500T5 14Q2 14 0 12', T: 'M0 0H10M5 0V14', U: 'M0 0V9Q0 14 5 14T10 9V0', V: 'M0 0L5 14L10 0', Y: 'M0 0L5 7L10 0M5 7V14' }
/** `to` places each letter: x runs along the word, y down. */
export const write = (word: string, s: string, w: number, cap: 'round' | 'butt' = 'round', gap = 14.5) => [...word].map((c, i) => (ABC[c] ? `<path transform="translate(${n(i * gap)} 0)" d="${ABC[c]}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>` : '')).join('')
