// SCP-2000 for the rest of the site: its room in the building. The cover already exists, in data/emblems-loved.ts.
import type { Text } from '../../ui/scp-page'
import { box, C, E, g, glow, many, P, R, S, shade, T, type Draw } from '../../views/rooms/art'

/** A slice of pine on the wall of a ranger station, with brass tags hanging from its rings, and the way down behind it. */
export const room2000: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(1.1, h / 150)
  const x = w * 0.36
  const y = f * 0.46
  const r = Math.min(f * 0.36, w * 0.22)
  const tag = (px: number, py: number, t: string) => S(`M${x} ${py}H${px}`, '#5a3a14', 1) + C(x, py, 1.8, '#2c1a13') + R(px - 15 * k, py - 6 * k, 30 * k, 12 * k, '#e8bd58', 1) + T(px, py + 3.6 * k, t, 9.5 * k, '#3a2410')
  const lx = w * 0.79
  return box(w, h, '#a9bfa6', '#6f5a44', { dado: '#8fa88d' }) + many(Math.floor(w / 26), (i) => S(`M${i * 26} 0V${f}`, '#93aa91', 1))
    + shade(x, f, r * 0.8) + E(x, y, r * 1.08, r * 1.06, '#6d4230') + E(x, y, r, r * 0.98, '#f3d6a2') + E(x, y, r * 0.6, r * 0.59, '#dca866') + E(x, y, r * 0.2, r * 0.2, '#b9713c')
    + many(9, (i) => `<ellipse cx="${x}" cy="${y}" rx="${r * (0.12 + i * 0.095)}" ry="${r * (0.12 + i * 0.093)}" fill="none" stroke="#a5683a" stroke-width=".8" opacity=".6"/>`)
    + g('hv', tag(x + r * 0.92, y - r * 0.68, '2019') + tag(x - r * 0.88, y - r * 0.36, '1994') + tag(x + r * 0.9, y - r * 0.05, '1961'))
    // a hatch in the floor, and light from very far down
    + glow(lx, f - 4, 34 * k, '#ffe594') + P(`M${lx - 26 * k} ${f}L${lx - 20 * k} ${f - 7 * k}H${lx + 20 * k}L${lx + 26 * k} ${f}z`, '#ffe594') + P(`M${lx - 20 * k} ${f - 7 * k}L${lx - 17 * k} ${f - 44 * k}H${lx + 23 * k}L${lx + 20 * k} ${f - 7 * k}z`, '#466b58') + S(`M${lx - 12 * k} ${f - 7 * k}v${7 * k}M${lx + 12 * k} ${f - 7 * k}v${7 * k}`, '#7a5c1e', 2)
}
/** wall, accent */
export const ink2000: [string, string] = ['#a9bfa6', '#c4851a']
/** Taped beside the door, in the corridor. */
export const note2000: Text = { en: 'If this is your first time, look under the other notes.', 'pt-BR': 'Se é a sua primeira vez, olhe embaixo dos outros bilhetes.' }
export const hear2000 = 'porta-madeira'
export const shape2000 = 'box' as const
