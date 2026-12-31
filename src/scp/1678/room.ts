// SCP-1678 for the rest of the site: its room in the building. The cover already exists, in data/emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, box, C, g, glow, many, P, R, S, shade, T, type Draw, type Shape } from '../../views/rooms/art'

const n = (v: number) => Math.round(v * 10) / 10

/** The top of the rope: a hole in the floor on three legs, a winch, and on the wall the two cities, one under the other. */
export const room1678: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(1.15, h / 150)
  const [x, y, pw, ph] = [w * 0.1, 18, w * 0.42, (f - 18) * 0.62]
  const m = y + ph * 0.44
  const hx = w * 0.74
  const roofs = (d: number, c: string, lit: string) => many(6, (i) => {
    const bw = pw / 7.2
    const bh = ph * [0.18, 0.3, 0.14, 0.34, 0.2, 0.24][i]
    const bx = x + 6 + i * (pw - 12) / 6
    const by = d ? m + ph * 0.5 : m
    return R(bx, by - bh, bw, bh, c) + P(`M${n(bx)} ${n(by - bh)}L${n(bx + bw / 2)} ${n(by - bh - 5 * k)}L${n(bx + bw)} ${n(by - bh)}z`, c) + R(bx + bw * 0.34, by - bh * 0.62, bw * 0.3, bh * 0.22, lit)
  })
  return box(w, h, '#56705c', '#2b3f36', { dado: '#435a4a' })
    // the cut through both, pinned up
    + R(x - 4, y - 4, pw + 8, ph + 8, '#e9dcb4', 2) + R(x, y, pw, m - y, '#2b4384') + R(x, m, pw, ph * 0.1, '#6a5040') + R(x, m + ph * 0.1, pw, ph * 0.46, '#1c2f28')
    + roofs(0, '#9cb4dc', '#ffe7ae') + roofs(1, '#8a4a38', '#f3eaa2') + T(x + pw / 2, m + ph * 0.085, '1 km', Math.max(8, 9 * k), '#f4e6cb')
    // the hole, the legs, the rope
    + `<ellipse cx="${n(hx)}" cy="${n(f - 2)}" rx="${n(24 * k)}" ry="${n(5 * k)}" fill="#0f1a16"/>` + glow(hx, f - 6, 30 * k, '#e6e08e')
    + S(`M${n(hx - 25 * k)} ${n(f)}L${n(hx)} ${n(f - 70 * k)}L${n(hx + 25 * k)} ${n(f)}M${n(hx)} ${n(f - 70 * k)}V${n(f - 3)}`, '#c9b78e', 2.6)
    + g('hv', C(hx, f - 66 * k, 5.4 * k, '#8a6a3c') + C(hx, f - 66 * k, 2 * k, '#e9dcb4'))
    // a pole with its flame, waiting for the next night
    + shade(w * 0.92, f, 8 * k) + S(`M${n(w * 0.92)} ${n(f)}L${n(w * 0.95)} ${n(f - 74 * k)}`, '#a98a56', 2.6) + at(w * 0.95, f - 74 * k, P(`M0 ${n(-11 * k)}Q${n(5 * k)} ${n(-3 * k)} 0 0Q${n(-5 * k)} ${n(-3 * k)} 0 ${n(-11 * k)}z`, '#f0b64a'), 'a-bob', '--y:-1px;--t:2.6s') + glow(w * 0.95, f - 78 * k, 18 * k, '#f3eaa2')
}
/** wall, accent */
export const ink1678: [string, string] = ['#56705c', '#eaf0a8']
export const shape1678: Shape = 'vault'
/** Taped beside the door, in the corridor. */
export const note1678: Text = { en: 'The loudspeaker says the world has ended. Come back up and look before you believe it.', 'pt-BR': 'O alto-falante diz que o mundo acabou. Suba e olhe antes de acreditar.' }
export const hear1678 = 'corrente'
