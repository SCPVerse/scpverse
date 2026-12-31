// SCP-033 for the rest of the site: its room in the building and its cover. In that room every single thing leans a little.
import { box, C, dk, E, glow, lt, many, P, S, shade, type Draw } from '../../views/rooms/art'
import { G, P as Pa, S as St, X, type Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'

const f = (v: number) => v.toFixed(1)
/** Signs that are nobody's figure: strokes on a 24 x 24 square. */
const SIGN = ['M16 3c-5-3-6 2-6 6v6c0 5-2 8-6 6', 'M19 6V4H6l7 8-7 8h13v-2', 'M2 13l4-1 4 9L15 4h7', 'M4 5h16l-8 15z', 'M5 7h14M5 12h14M5 17h14', 'M3 12h17M14 6l6 6-6 6', 'M12 3v11M6 8.500h12M6 19h12', 'M3 9q4-5 9 0t9 0M3 16q4-5 9 0t9 0', 'M5 20v-8a7 7 0 0 1 14 0v8']
const SHEET = 'M-84 -62L40 -96L104 18L22 92L-96 46z'

export const ink033: [string, string] = ['#7f9a72', '#f0e2bf']
export const hear033 = 'papel'
export const note033: Text = { en: 'Tear it by hand. If a corner comes out nice, spoil it.', 'pt-BR': 'Rasga com a mão. Se um canto sair bonito, estraga.' }
/** A school room by daylight: the crooked blackboard, a table with one crooked sheet, the sand running, a vault with a key. */
export const room033: Draw = (w, h) => {
  const y = h - 9
  const u = Math.min(1, h / 150)
  const wide = w > 170
  const bw = wide ? 78 * u : w * 0.46
  const bx = wide ? w * 0.13 : w * 0.1
  const by = 18 * u
  const tx = wide ? w * 0.5 : w * 0.42
  const ty = y - 37 * u
  const vx = w - (wide ? 40 : 24) * u
  return box(w, h, '#bccaa4', '#8a4a34', { dado: '#7f9a72' })
    + P(`M${f(w * 0.42)} 7L${f(w * 0.6)} 7L${f(w * 0.44)} ${f(h - 21)}L${f(w * 0.2)} ${f(h - 21)}z`, '#fff0b8', '', 0, 'opacity=".3"')
    + P(`M${f(bx - 3)} ${f(by + 4 * u)}L${f(bx + bw + 4)} ${f(by - 3 * u)}L${f(bx + bw + 6)} ${f(by + 52 * u)}L${f(bx + 1)} ${f(by + 48 * u)}z`, '#8c5a34')
    + P(`M${f(bx + 1)} ${f(by + 7 * u)}L${f(bx + bw)} ${f(by + 1 * u)}L${f(bx + bw + 1)} ${f(by + 47 * u)}L${f(bx + 5)} ${f(by + 44 * u)}z`, '#26352f')
    + many(wide ? 9 : 6, (i) => `<g transform="translate(${f(bx + bw * (0.12 + (i % 3) * 0.28))} ${f(by + (10 + Math.floor(i / 3) * 11) * u)}) rotate(${(i * 37) % 30 - 15}) scale(${f(0.42 * u)})">${S(SIGN[i], '#e6eadb', 2.6)}</g>`)
    + shade(tx, y, 46 * u) + P(`M${f(tx - 42 * u)} ${f(ty + 2)}L${f(tx + 44 * u)} ${f(ty - 1)}L${f(tx + 43 * u)} ${f(ty + 6)}L${f(tx - 41 * u)} ${f(ty + 8)}z`, '#6d3526') + P(`M${f(tx - 36 * u)} ${f(ty + 7)}l5 0L${f(tx - 33 * u)} ${f(y)}h-5zM${f(tx + 33 * u)} ${f(ty + 6)}l5 0L${f(tx + 41 * u)} ${f(y)}h-5z`, dk('#6d3526', 0.3))
    + `<g transform="translate(${f(tx - 6 * u)} ${f(ty - 5 * u)}) scale(${f(0.24 * u)} ${f(0.12 * u)})">${P(SHEET, '#f7ebcb', '#cdb98c', 5)}</g>`
    + `<g transform="translate(${f(tx + 31 * u)} ${f(ty)}) rotate(3) scale(${f(u)})">${P('M-6 -20H6L1 -10L6 0H-6L-1 -10z', '#dfeae2') + P('M-3 -16H3L1 -10L4 0H-4L-1 -10z', '#d9a445') + P('M-8 -22H8v3H-8zM-8 -1H8v3H-8z', '#8c5a34')}</g>`
    + `<g transform="translate(${f(vx)} ${f(y)}) rotate(-1.500) scale(${f(u)})">${P('M-17 -40L16 -42L18 0L-16 1z', '#47606a') + P('M-12 -35L12 -37L13 -5L-11 -4z', '#6b8894') + C(6, -21, 2.6, '#1d2c33') + P('M4.800 -20h2.400v7h-2.400z', '#1d2c33') + P('M-6 -12Q-12 -22 -4 -31Q1 -20 -6 -12z', '#e6d9a8')}</g>`
    + (wide ? glow(w - 86 * u, y - 14 * u, 16 * u, '#ffb060') + `<g transform="translate(${f(w - 86 * u)} ${f(y)}) scale(${f(u)})">${P('M-3 -90h7L5 -44h-9z', '#2b2524') + P('M-14 -46L15 -48Q22 -22 14 0H-14Q-21 -22 -14 -46z', '#2b2524') + P('M-8 -8V-19Q0 -31 9 -19V-8z', '#e2531c') + P('M-4 -8Q-4 -16 1 -21Q6 -14 5 -8z', '#ffd078') + S('M-12 -38Q-15 -24 -12 -10', lt('#2b2524', 0.16), 2)}</g>` : '') + E(tx, y, 0, 0, 'none')
}

/** The cover: one crooked sheet full of signs, and beside it the straight corner of a square that fits nowhere. */
export const emblem033: Emblem = ['l', 'd', ({ d, a, m }) =>
  Pa('M0 0h400v600H0z', '#7f9a72') + Pa('M0 0H230L70 600H0z', '#93ad84') + Pa('M0 452L400 436V600H0z', '#f3ead4')
  + G('translate(206 232)', G('translate(9 13) scale(1.62)', Pa(SHEET, '#3b2018')) + G('scale(1.62)', Pa(SHEET, '#f7ebcb') + St(`${SHEET}`, '#d9c594', 3))
    + X(11, (i) => G(`translate(${[-104, -52, 4, 58, -120, -66, -8, 48, 104, -58, 6][i]} ${[-62, -92, -112, -66, -4, -22, -44, 0, 14, 48, 58][i]}) rotate(${((i * 47) % 36) - 18}) scale(${(1.36 + (i % 3) * 0.24).toFixed(2)})`, St(SIGN[(i * 4 + 1) % 9], d, 3.4))))
  + G('translate(300 330) rotate(-38)', Pa('M0 0H96L0 96zM20 20V50L50 20z', '#7c420e') + G('translate(-4 -6)', `<path d="M0 0H96L0 96zM20 20V50L50 20z" fill="${a}" fill-rule="evenodd"/>`)) + X(0, () => m)]
