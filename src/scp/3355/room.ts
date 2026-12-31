// SCP-3355 for the rest of the site: its room in the building and its cover. Nothing here has an id or needs a stylesheet.
import { G, P as Fill, R as Box, S as Line, type Emblem } from '../../ui/cover-ink'
import { at, box, C, dk, glow, lt, man, many, P, R, S, shade, T, type Draw } from '../../views/rooms/art'
import type { Text } from '../../ui/scp-page'

const NAVY = '#17264d'
/** Wall and accent of its room in the Site. */
export const ink3355: [string, string] = ['#aeb9bc', '#cda270']
/** Taped beside the door, in the corridor. */
export const note3355: Text = { en: 'If a box has your name on it, it is probably a mistake. Keep it.', 'pt-BR': 'Se uma caixa vier com o seu nome, deve ser engano. Fique com ela.' }
export const hear3355 = 'papel-grande'
export const shape3355 = 'box' as const

const parcel = (x: number, y: number, s: number) => at(x, y, R(-s / 2, -s * 0.7, s, s * 0.7, '#cda270') + R(-s * 0.06, -s * 0.7, s * 0.12, s * 0.7, '#e6cfa4') + R(s * 0.12, -s * 0.42, s * 0.3, s * 0.2, '#fdfefc') + R(s * 0.15, -s * 0.38, s * 0.18, 1.4, NAVY) + R(-s / 2, -2, s, 2, '#a97f4d'))
/** A low shelter. A cabinet with its screen on, a short belt with a box that cannot decide, and the garland somebody hung. */
export const room3355: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 240, h / 150)
  const cw = 78 * u
  const x = w * 0.16
  const top = f - 104 * u
  const sx = x + 14 * u
  const sy = top + 17 * u
  const bx = w * 0.5
  const bw = w * 0.4
  const by = f - 27 * u
  const swag = many(5, (i) => {
    const a = 11 + ((w - 22) / 5) * i
    const b = a + (w - 22) / 5
    const m = (a + b) / 2
    return S(`M${a.toFixed(1)} 9Q${m.toFixed(1)} ${(9 + 19 * u).toFixed(1)} ${b.toFixed(1)} 9`, '#7f5d33', 1.5) + many(3, (j) => { const q = (j + 1) / 4; const px = a + (b - a) * q; const py = 9 + 38 * u * q * (1 - q); return P(`M${(px - 4.5 * u).toFixed(1)} ${py.toFixed(1)}h${(9 * u).toFixed(1)}l${(-4.5 * u).toFixed(1)} ${(9 * u).toFixed(1)}z`, ['#fdf6e4', '#cda270', '#34517f'][(i + j) % 3]) })
  })
  return box(w, h, '#aeb9bc', '#7d8a8d', { dado: '#98a5a9' }) + many(4, (i) => R(w * (0.2 + i * 0.2), 10, 1.4, h - 32, '#939fa3')) + swag
    // the machine
    + shade(x + cw / 2, f, cw * 0.62) + R(x, top, cw, 104 * u, '#8394a0') + R(x, top, cw, 3, lt('#8394a0', 0.4)) + R(x + cw - 4 * u, top, 4 * u, 104 * u, dk('#8394a0', 0.25))
    + glow(sx + 25 * u, sy + 17 * u, 46 * u, '#eaf2f5') + R(sx - 4 * u, sy - 4 * u, 58 * u, 42 * u, '#c9d2d5', 3) + R(sx, sy, 50 * u, 33 * u, '#eaf2f5', 2) + R(sx + 6 * u, sy + 8 * u, 30 * u, 3.6 * u, NAVY) + R(sx + 6 * u, sy + 16 * u, 21 * u, 3.6 * u, NAVY) + `<g class="a-blink">${R(sx + 30 * u, sy + 15 * u, 5 * u, 6 * u, NAVY)}</g>`
    + many(3, (i) => R(x + 9 * u, top + (62 + i * 13) * u, cw - 22 * u, 8 * u, '#6a7b87') + `<g class="a-blink" style="--l:-${(i * 0.7).toFixed(1)}s">${R(x + 13 * u, top + (64.500 + i * 13) * u, 5 * u, 3 * u, '#eaf2f5')}</g>`)
    // the belt
    + shade(bx + bw / 2, f, bw * 0.5) + many(2, (i) => R(bx + bw * (i ? 0.84 : 0.1), by, 5 * u, f - by, '#4c5a65')) + R(bx, by - 8 * u, bw, 11 * u, '#52606b', 5) + many(Math.floor(bw / (12 * u)), (i) => C(bx + (6 + i * 12) * u, by - 2.500 * u, 2.6 * u, '#8b9aa3'))
    + at(bx + bw * 0.34, by - 8 * u, `<g>${parcel(0, 0, 25 * u)}</g>`, 'a-x', `--x:${(bw * 0.36).toFixed(1)}px;--t:5.200s`)
    + (w > 190 ? man(w * 0.94, f + 3, { f: -1, coat: '#34517f', s: 3, hr: 0, h: 58 * u, hat: 'cap' }) : '') + T(x + cw / 2, top - 5 * u, 'A-7550', Math.max(7, 8 * u), NAVY)
}

/** The cover: one label a little crooked over another, on brown paper. */
export const emblem3355: Emblem = ['m', 'l', ({ d, l, a, w }) => {
  const lab = (t: string, c: string, more: string) => G(t, Box(8, 12, 236, 128, 'rgba(0,0,0,.3)') + Box(0, 0, 236, 128, c) + more)
  const bars = Array.from({ length: 11 }, (_, i) => Box(132 + i * 8, 72, i % 3 ? 3 : 5, 38, d)).join('')
  return Box(0, 0, 400, 600, w) + Fill('M34 92L330 58L374 398L62 438z', 'rgba(0,0,0,.28)') + Fill('M22 74L322 42L364 384L52 424z', '#c8965c') + Fill('M22 74L322 42L324 56L24 88z', '#e0b684') + Fill('M150 60L200 55L236 401L184 408z', '#e9cf9f') + Line('M175 58L210 404', '#a9773f', 3)
    + lab('translate(86 176) rotate(-5)', '#e8dcc0', Box(18, 24, 130, 17, d)) + lab('translate(114 214) rotate(3)', l, Box(18, 22, 150, 19, d) + Box(18, 54, 92, 13, a) + Box(18, 80, 70, 13, d) + bars + Fill('M236 0V34L202 0z', '#c8965c') + Fill('M202 0L236 34H202z', '#d9cba8'))
}]
