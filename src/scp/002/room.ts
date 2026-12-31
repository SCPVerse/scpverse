// SCP-002 for the rest of the site: a lump of flesh the size of a room, an iron hatch in it, and a furnished flat lit inside.
import type { Text } from '../../ui/scp-page'
import { box, C, E, glow, P, R, S, type Draw } from '../../views/rooms/art'
import { C as c, E as e, O as o, P as p, R as r, S as s, type Emblem } from '../../ui/cover-ink'

export const room002: Draw = (w, h) => {
  const f = h - 9, x = w * 0.57, q = Math.min(31, h * 0.25, w * 0.16), y = f - q * 1.14, W = q * 2.35
  return box(w, h, '#27404f', '#182129', { dado: '#1f3340' })
    + E(x, f + 1, W * 1.12, 5, '#0d1318', 'opacity=".5"')
    + P(`M${x - W} ${f - q * 0.5}Q${x - W * 1.12} ${f - q * 2} ${x - W * 0.52} ${f - q * 2.62}Q${x + W * 0.05} ${f - q * 3.1} ${x + W * 0.6} ${f - q * 2.5}Q${x + W * 1.16} ${f - q * 1.8} ${x + W * 1.02} ${f - q * 0.45}Q${x + W * 0.8} ${f} ${x} ${f}Q${x - W * 0.8} ${f} ${x - W} ${f - q * 0.5}z`, '#b57f73')
    + S(`M${x - W * 0.86} ${f - q * 1.5}Q${x - W * 0.5} ${f - q * 1.9} ${x - W * 0.44} ${f - q * 2.4}M${x + W * 0.1} ${f - q * 2.72}Q${x + W * 0.36} ${f - q * 2.1} ${x + W * 0.94} ${f - q * 1.7}M${x + W * 0.55} ${f - q * 0.3}Q${x + W * 0.6} ${f - q * 0.9} ${x + W * 0.98} ${f - q * 0.9}`, '#8c574e', 2.5)
    + glow(x, y, q * 1.8, '#ffd08a') + C(x, y, q + 5, '#1a242b') + C(x, y, q + 3, '#5f7683') + C(x, y, q - 1, '#d79a45')
    + P(`M${x - q * 0.93} ${y + q * 0.4}h${q * 1.86}a${q} ${q} 0 0 1 ${-q * 1.86} 0z`, '#7a4326')
    + R(x - q * 0.66, y - q * 0.16, q * 0.84, q * 0.5, '#56703f', 4) + R(x - q * 0.74, y + q * 0.08, q * 0.2, q * 0.42, '#6b8750', 3) + R(x + q * 0.06, y + q * 0.08, q * 0.2, q * 0.42, '#6b8750', 3) + R(x - q * 0.54, y + q * 0.18, q * 0.6, q * 0.16, '#78955b', 2) + S(`M${x + q * 0.5} ${y + q * 0.5}V${y - q * 0.3}`, '#f2e6c8', 2) + P(`M${x + q * 0.32} ${y - q * 0.6}h${q * 0.32}l${q * 0.16} ${q * 0.36}h${-q * 0.64}z`, '#ffe9ae')
    // the rope somebody went in with
    + S(`M${x + q * 0.1} ${y + q * 0.9}Q${x - q * 0.3} ${f + 1} ${x - W * 0.9} ${f + 3}T${w * 0.03} ${f + 4}`, '#d9bd84', 2.4)
}
export const ink002: [string, string] = ['#27404f', '#ffd08a']
export const shape002 = 'box' as const
/** Taped beside the door, in the corridor. */
export const note002: Text = { en: 'Photograph the room before anything goes in. Then photograph it again, and compare.', 'pt-BR': 'Fotografe a sala antes de mandar qualquer coisa. Depois fotografe de novo e compare.' }
export const hear002 = 'porta-pesada'

/** The cover: the lump, and through the hatch the flat with the lamp on. */
export const emblem002: Emblem = ['m', 'l', () =>
  r(0, 0, 400, 440, '#1d303c') + r(40, 0, 12, 440, '#17262f') + r(348, 0, 12, 440, '#17262f') + r(0, 372, 400, 68, '#3d5361')
  + p('M-14 330Q-40 150 84 76Q196 14 312 70Q440 140 414 330Q400 404 200 404T-14 330z', '#b57f73')
  + s('M6 214Q74 196 92 82M214 46Q232 92 326 108Q372 118 404 178M330 392Q322 326 408 300M-6 300Q40 306 58 372', '#8c574e', 9)
  + s('M14 226Q82 208 102 98M226 60Q244 102 330 122', '#cf9c8f', 4)
  + c(200, 232, 138, '#121b21') + c(200, 232, 130, '#5f7683') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => c(200 + 121 * Math.cos(i * 0.628 + 0.3), 232 + 121 * Math.sin(i * 0.628 + 0.3), 5, '#a9bcc6')).join('') + c(200, 232, 110, '#d79a45')
  + [0, 1, 2, 3, 4, 5, 6].map((i) => s(`M${122 + i * 26} ${i === 0 || i === 6 ? 172 : 138}V262`, '#c5873a', 5)).join('')
  + r(112, 158, 54, 62, '#fff6df') + s('M139 158v62M112 189h54', '#c9a873', 5) + p('M96 262h208a110 110 0 0 1 -208 0z', '#7a4326')
  + p('M122 246q0 -30 26 -30h68q26 0 26 30v44H122z', '#56703f') + r(112, 246, 22, 46, '#6b8750') + r(230, 246, 22, 46, '#6b8750') + r(134, 262, 96, 20, '#78955b')
  + s('M276 296V196', '#f2e6c8', 6) + p('M262 160h28l18 42h-64z', '#ffe9ae') + e(276, 298, 16, 5, '#f2e6c8') + o(200, 232, 110, '#ffd08a', 4)
  + s('M206 340Q200 392 150 404T40 446', '#e0c58c', 11) + s('M206 340Q200 392 150 404T40 446', '#9b7c45', 3)]
