// SCP-1281 for the rest of the site: its room in the building, its cover, and the probe as a flat drawing.
// The room is a cold store. The probe lies there without a light, and somebody still keeps a radio in front of it.
import { box, C, dk, E, glow, lamp, lt, many, P, R, S, shade, table, type Draw } from '../../views/rooms/art'
import { C as Co, G, O, P as Pa, R as Re, S as St, X, type Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'

const f = (v: number) => v.toFixed(1)
/** The probe from the side, `L` long, its middle at x, y, the nose to the left. `on`: how bright each lozenge is. */
export function flatProbe(x: number, y: number, L: number, o: { bone?: string; dark?: string; ice?: string; on?: (i: number) => string } = {}): string {
  const p = (u: number, v: number) => `${f(x + (u - 0.5) * L)} ${f(y + v * L)}`
  const bone = o.bone ?? '#c9bd9c'
  const d = o.dark ?? '#5b6a70'
  const body = `M${p(0, 0.02)}C${p(0.005, -0.07)} ${p(0.07, -0.11)} ${p(0.14, -0.14)}C${p(0.2, -0.24)} ${p(0.38, -0.25)} ${p(0.47, -0.135)}C${p(0.66, -0.1)} ${p(0.86, -0.02)} ${p(1, 0.03)}C${p(0.86, 0.075)} ${p(0.7, 0.125)} ${p(0.44, 0.132)}L${p(0.17, 0.132)}C${p(0.06, 0.13)} ${p(0, 0.09)} ${p(0, 0.02)}z`
  const cap = (i: number) => {
    const u = [0.13, 0.25, 0.375, 0.5, 0.62, 0.735, 0.88][i]
    const w = [0.036, 0.038, 0.037, 0.033, 0.028, 0.022, 0.016][i]
    const v = [0.036, 0.036, 0.036, 0.036, 0.036, 0.034, 0.03][i]
    return P(`M${p(u - w, v)}L${p(u, v - w * 0.5)}L${p(u + w, v)}L${p(u, v + w * 0.5)}z`, o.on?.(i) ?? d)
  }
  return P(body, bone) + P(`M${p(0.02, 0.075)}C${p(0.3, 0.1)} ${p(0.6, 0.085)} ${p(1, 0.03)}C${p(0.86, 0.075)} ${p(0.7, 0.125)} ${p(0.44, 0.132)}L${p(0.17, 0.132)}C${p(0.08, 0.13)} ${p(0.035, 0.11)} ${p(0.02, 0.075)}z`, dk(bone, 0.28))
    + S(`M${p(0.14, -0.14)}Q${p(0.17, -0.04)} ${p(0.3, -0.05)}T${p(0.47, -0.135)}M${p(0.26, -0.215)}L${p(0.28, -0.052)}M${p(0.07, -0.09)}Q${p(0.11, -0.03)} ${p(0.09, 0)}M${p(0.56, -0.115)}Q${p(0.6, -0.05)} ${p(0.58, 0.01)}M${p(0.8, -0.04)}L${p(0.79, 0.015)}`, dk(bone, 0.34), Math.max(1, L * 0.007))
    + E(x + 0.17 * L, y - 0.048 * L, L * 0.036, L * 0.033, d) + E(x + 0.167 * L, y - 0.044 * L, L * 0.022, L * 0.02, lt(d, 0.24)) + many(7, cap)
    + (o.ice ? P(`M${p(0.14, -0.14)}C${p(0.2, -0.24)} ${p(0.38, -0.25)} ${p(0.47, -0.135)}C${p(0.6, -0.11)} ${p(0.72, -0.07)} ${p(0.82, -0.036)}L${p(0.72, -0.045)}L${p(0.66, -0.06)}L${p(0.6, -0.05)}L${p(0.5, -0.105)}L${p(0.44, -0.12)}L${p(0.4, -0.17)}L${p(0.34, -0.185)}L${p(0.29, -0.16)}L${p(0.24, -0.185)}L${p(0.19, -0.13)}L${p(0.1, -0.09)}L${p(0.05, -0.04)}L${p(0.002, 0)}C${p(0.005, -0.07)} ${p(0.07, -0.11)} ${p(0.14, -0.14)}z`, o.ice) : '')
}

export const ink1281: [string, string] = ['#274a63', '#9fd0e6']
export const hear1281 = 'gelo'
export const note1281: Text = { en: 'Keep it short. Thinking makes it run hot.', 'pt-BR': 'Fale pouco. Ela esquenta quando pensa.' }
/** A cold hangar: the drop on its cradle under the frost, a row of faint lights, a radio on a folding table, an empty chair. */
export const room1281: Draw = (w, h) => {
  const y = h - 9
  const u = Math.min(1, h / 150)
  const wide = w > 170
  const L = Math.min(w * (wide ? 0.66 : 0.84), h * 1.5)
  const cx = wide ? w * 0.4 : w * 0.5
  const cy = y - 52 * u - (wide ? 0 : 14 * u)
  const tx = wide ? Math.min(w - 74 * u, cx + L * 0.5 - 8 * u) : w * 0.6
  const leg = (x: number) => P(`M${f(x - 9 * u)} ${f(cy + L * 0.1)}h${f(18 * u)}l${f(4 * u)} ${f(y - cy - L * 0.1)}h${f(-26 * u)}z`, '#16293a')
  return box(w, h, '#274a63', '#8fb2c4', { dado: '#1f3d54' })
    + many(Math.ceil(w / 34), (i) => R(i * 34 + 10, 7, 5, y - 20, '#1f3d54') + R(i * 34 + 15, 7, 1.5, y - 20, '#3c637e'))
    + lamp(cx, h, { len: 9, c: '#16293a', light: '#d8f0fa', r: 14 })
    + shade(cx, y, L * 0.42) + leg(cx - L * 0.29) + leg(cx + L * 0.12)
    + flatProbe(cx, cy, L, { ice: '#e4f3f9', on: (i) => (i === 6 ? '#9ff3dc' : '#4d7d86') })
    + glow(cx + L * 0.38, cy + L * 0.03, 15 * u, '#9ff3dc')
    + many(12, (i) => C(cx - L * 0.38 + i * L * 0.066, cy + L * 0.083 - Math.max(0, i - 7) * L * 0.007, 1.3, '#9ff3dc', `opacity="${i % 3 ? 0.45 : 0.85}"`))
    // the radio on its folding table
    + table(tx, y - 34 * u, 46 * u, '#3f5f77', h) + R(tx + 7 * u, y - 52 * u, 25 * u, 18 * u, '#dfe9ec', 1.5) + many(3, (i) => R(tx + 10 * u, y - (48 - i * 4) * u, 9 * u, 1.6, '#4c6b80')) + C(tx + 26 * u, y - 43 * u, 3.6 * u, '#d9541e') + S(`M${f(tx + 30 * u)} ${f(y - 52 * u)}l${f(6 * u)} ${f(-19 * u)}`, '#dfe9ec', 1.6)
}

/** The cover: the pale drop in the blue, seven lozenges, the last one lit. */
export const emblem1281: Emblem = ['d', 'l', ({ l }) =>
  Pa('M0 0h400v600H0z', '#10243c') + Pa('M0 300Q200 214 400 300V600H0z', '#173553')
  + X(26, (i) => Co((i * 149) % 397, (i * 83 + 17) % 290, i % 5 ? 1.8 : 3.4, '#cfe4ee'))
  + Co(338, 66, 7, l) + O(338, 66, 16, l, 1.6)
  + G('translate(0 4) rotate(-7 200 236)', flatProbe(200, 252, 372, { ice: '#f1f8fa', bone: '#d3c7a4', dark: '#34505f', on: (i) => (i === 6 ? '#b8ffe6' : '#34505f') }) + O(341, 263, 17, '#9ff3dc', 4) + O(341, 263, 28, '#9ff3dc', 2))
  + Re(150, 402, 100, 5, '#9fd0e6') + St('M176 404h48', l, 5)]
