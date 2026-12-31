// SCP-1689 for the rest of the site: its storeroom in the building. A tied sack, and somebody's lamp moving about inside it.
import type { Text } from '../../ui/scp-page'
import { at, box, C, crate, dk, E, g, glow, many, P, R, S, shade, T, type Draw, type Shape } from '../../views/rooms/art'

const JUTE = '#c99f62'
const spud = (x: number, y: number, r: number, a = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})">${E(0, 0, r, r * 0.74, '#dcae64') + E(-r * 0.25, -r * 0.25, r * 0.5, r * 0.3, '#f3d596') + C(r * 0.3, r * 0.15, r * 0.1, '#8a5a2a')}</g>`

export const room1689: Draw = (w, h) => {
  const f = h - 9
  const k = Math.max(24, Math.min(h * 0.62, w * 0.42))
  const sx = w * (w > 150 ? 0.42 : 0.36)
  const base = f - k * 0.13
  const X = (v: number) => (sx + v * k).toFixed(1)
  const Y = (v: number) => (base + v * k).toFixed(1)
  const board = (x: number, y: number, bw: number, n: number) => R(x, y, bw, 3, '#4d3b5c') + many(Math.floor(bw / 17), (i) => R(x + 3 + i * 17, y - 8 - ((i * 5 + n) % 3) * 3, 13, 8 + ((i * 5 + n) % 3) * 3, ['#a78cb0', '#7d6590', '#8f76a0'][(i + n) % 3]) + R(x + 6.5 + i * 17, y - 6, 6, 2.6, '#efe4ea'))
  const right = sx + k * 0.75
  return box(w, h, '#cdbad6', '#8d7599', { dado: '#bba5c6' })
    + board(6, h * 0.3, Math.max(0, sx - k * 0.62 - 6), 0) + board(6, h * 0.56, Math.max(0, sx - k * 0.68 - 6), 1) + board(right, h * 0.3, Math.max(0, w - right - 6), 2)
    + shade(sx, f, k * 0.62)
    // the platform, and the number that does not change
    + R(sx - k * 0.6, f - k * 0.13, k * 1.2, k * 0.13, '#f4e6d2', 1.5) + R(sx - k * 0.24, f - k * 0.115, k * 0.48, k * 0.1, '#2f2238', 1.5) + T(sx, f - k * 0.034, '45 kg', Math.max(5, k * 0.088), '#ffe9a8')
    + P(`M${X(-0.43)} ${Y(0)}C${X(-0.62)} ${Y(-0.05)} ${X(-0.6)} ${Y(-0.5)} ${X(-0.38)} ${Y(-0.7)}Q${X(-0.15)} ${Y(-0.8)} ${X(-0.1)} ${Y(-0.88)}L${X(-0.25)} ${Y(-1.06)}L${X(-0.08)} ${Y(-1.02)}L${X(0.06)} ${Y(-1.08)}L${X(0.25)} ${Y(-1.05)}L${X(0.1)} ${Y(-0.88)}Q${X(0.15)} ${Y(-0.8)} ${X(0.38)} ${Y(-0.7)}C${X(0.6)} ${Y(-0.5)} ${X(0.62)} ${Y(-0.05)} ${X(0.43)} ${Y(0)}z`, JUTE)
    // the lamp of whoever is in there, through the weave
    + g('a-bob', glow(sx - k * 0.06, base - k * 0.36, k * 0.34, '#fff1b8') + C(sx - k * 0.06, base - k * 0.36, k * 0.06, '#fff7d8', 'opacity=".85"'), '--y:-5px;--t:4.6s')
    + many(6, (i) => S(`M${X(-0.5 + i * 0.2)} ${Y(-0.08 - (i % 2) * 0.06)}Q${X(-0.44 + i * 0.18)} ${Y(-0.4)} ${X(-0.28 + i * 0.11)} ${Y(-0.7)}`, dk(JUTE, 0.28), 0.9, 'opacity=".6"'))
    + S(`M${X(-0.11)} ${Y(-0.88)}H${X(0.11)}M${X(0)} ${Y(-0.88)}q${(-k * 0.2).toFixed(1)} ${(-k * 0.1).toFixed(1)} ${(-k * 0.02).toFixed(1)} ${(k * 0.02).toFixed(1)}M${X(0)} ${Y(-0.88)}q${(k * 0.2).toFixed(1)} ${(-k * 0.1).toFixed(1)} ${(k * 0.02).toFixed(1)} ${(k * 0.02).toFixed(1)}M${X(0)} ${Y(-0.87)}l${(k * 0.07).toFixed(1)} ${(k * 0.17).toFixed(1)}`, '#f0e2c0', 2)
    // the kitchen's crate
    + (w > 110 ? at(0, 0, many(4, (i) => spud(right + k * (0.1 + i * 0.14), f - k * 0.3 - (i % 2) * 2, k * 0.085, i * 50)) + crate(right, f, k * 0.62, k * 0.28, '#c99657')) : '')
}
export const ink1689: [string, string] = ['#cdbad6', '#2f2238']
export const shape1689: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note1689: Text = { en: 'Kitchen staff may enter. Leave the sack tied, mouth up. If it knocks, answer.', 'pt-BR': 'A cozinha pode entrar. Deixe o saco amarrado, com a boca para cima. Se ele bater, responda.' }
export const hear1689 = 'tecido'
