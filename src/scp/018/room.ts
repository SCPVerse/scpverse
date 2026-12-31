// SCP-018 for the rest of the site: its stretch of corridor in the building, and its cover. The shaft cut open, the floor
// that opens, the goo, and one red ball coming back higher than it was dropped.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, glow, many, P, paper, R, S, shade, T, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const INK = '#1a2a6c'
const COBALT = '#2a43a0'
const CREAM = '#fff4dc'
const AQUA = '#8fd3d4'
const RED = '#f0301f'

export const room018: Draw = (w, h) => {
  const f = h - 9
  const k = Math.max(0.55, Math.min(1.1, h / 135))
  const [x, ww] = [w * 0.34, w * 0.44]
  const y = f - 26 * k
  const bx = x + ww * 0.6
  const top = 9
  const m = (i: number) => y - (y - top - 8) * [0.09, 0.19, 0.4, 0.86][i]
  return box(w, h, '#bfe6e4', '#6f86c4', { dado: '#a3d6d6' })
    // the shaft, behind glass, and the goo under its floor
    + shade(x + ww / 2, f, ww * 0.56) + R(x - 4, top - 3, ww + 8, f - top + 3, INK, 2) + R(x, top, ww, y - top, AQUA) + many(6, (i) => R(x + ((i * 2 + (i % 4 > 1 ? 1 : 0)) % 4) * ww * 0.25, top + Math.floor(i / 2) * (y - top) / 3, ww * 0.25, (y - top) / 3, '#a5dcdb'))
    + R(x, y + 3, ww, f - y - 4, '#a78bdc') + R(x, y + 3, ww, 5 * k, '#dccdf5') + C(x + ww * 0.2, f - 8 * k, 2 * k, '#c9b6ee') + C(x + ww * 0.78, f - 13 * k, 1.500 * k, '#c9b6ee') + R(x, y, ww, 3, CREAM)
    // the rule on its wall
    + R(x + ww * 0.24, top + 8, 2.4 * k, y - top - 8, COBALT) + many(4, (i) => R(x + ww * 0.24, m(i), 7 * k, 1.6, COBALT)) + (h > 90 ? many(3, (i) => T(x + ww * 0.24 - 6 * k, m(i + 1) + 3, String([2, 4, 8][i]), 9 * k, COBALT)) : '')
    + many(3, (i) => R(bx - 5 * k, m(i), 10 * k, 1.4, CREAM))
    // it is still going
    + shade(bx, y + 1, 6 * k) + at(bx, y - 5 * k, C(0, 0, 4.6 * k, '#8d1510') + C(-0.3, -0.4, 4.1 * k, RED) + E(-1.7 * k, -1.9 * k, 1.2 * k, 0.7 * k, '#fff'), 'a-bob', `--y:${Math.round(-26 * k)}px;--t:1.5s`)
    // the gloves, one of them missing, and the boot back from repair
    + R(w * 0.06, f - 52 * k, w * 0.2, 3, INK) + S(`M${w * 0.1} ${f - 49 * k}v6M${w * 0.21} ${f - 49 * k}v6`, INK, 1.8) + g('ht', P(`M${w * 0.1 - 5 * k} ${f - 43 * k}h${10 * k}v${13 * k}q0 ${7 * k} ${-5 * k} ${7 * k}q${-5 * k} 0 ${-5 * k} ${-7 * k}z`, CREAM) + R(w * 0.1 - 5 * k, f - 43 * k, 10 * k, 3 * k, COBALT), '--hx:2px')
    + shade(w * 0.17, f, 12 * k) + P(`M${w * 0.14} ${f - 2}v${-20 * k}h${8 * k}v${10 * k}q${9 * k} 1 ${9 * k} ${8 * k}v2z`, '#fffaf0') + R(w * 0.14 - 1, f - 3, 18 * k, 3, INK) + R(w * 0.14, f - 16 * k, 8 * k, 2.4 * k, COBALT)
    // the lever, and what it says beside it
    + (w > 150 ? R(w * 0.87, f - 40 * k, 6 * k, 24 * k, INK, 3) + R(w * 0.87 - 4 * k, f - 38 * k, 14 * k, 5 * k, '#f7c948', 2) + paper(w * 0.85, h * 0.2, 16, 20, 3) + glow(w * 0.87 + 3 * k, f - 36 * k, 14 * k, '#fff0b8') : '')
}
/** wall, accent */
export const ink018: [string, string] = ['#bfe6e4', '#f0301f']
export const shape018: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note018: Text = { en: 'Whoever drops something in this corridor: let it lie. Do not catch it.', 'pt-BR': 'Quem deixar cair alguma coisa neste corredor: deixe no chão. Não tente pegar.' }
export const hear018 = 'batida-porta'

/** The cover: the shaft, and the same ball four times, each time twice as high. */
export const emblem018: Emblem = ['w', 'l', ({ w }) => {
  const f = 392
  const H = [40, 80, 160, 320]
  const px = [92, 148, 222, 318]
  const ball = (x: number, y: number, q: number) => c(x, y, q, '#8d1510') + c(x - 1, y - 2, q * 0.9, RED) + G(`translate(${x} ${y})`, e(-q * 0.36, -q * 0.42, q * 0.24, q * 0.14, '#ffffff', -40))
  return r(0, 0, 400, 440, AQUA) + X(8, (i) => r(((i * 2 + (Math.floor(i / 2) % 2)) % 4) * 100, Math.floor(i / 2) * 100, 100, 100, '#a5dcdb'))
    + r(30, 34, 10, f - 34, COBALT) + X(4, (i) => r(30, f - H[i] - 4, 30, 7, COBALT))
    // each arc starts where the last one hit
    + s(`M64 ${f - 40}Q86 ${f - 38} 92 ${f}`, CREAM, 6, 'stroke-dasharray="1 13"') + s(`M92 ${f}Q120 ${f - 160} 148 ${f}Q185 ${f - 320} 222 ${f}Q270 ${f - 640} 318 ${f}`, CREAM, 6, 'stroke-dasharray="1 13"')
    + X(3, (i) => O(px[i], f, 13, INK, 4, 'opacity=".55"'))
    + ball(270, f - 322, 38) + r(0, f, 400, 10, CREAM) + r(0, f + 10, 400, 18, INK) + p('M0 420Q50 412 100 420T200 420T300 420T400 420V470H0z', '#c9b6ee') + p('M0 440h400v160H0z', w)
}]
