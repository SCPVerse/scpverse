// SCP-038 for the rest of the site: its room in the building, and its cover. A tree in a tub, with a toaster and a chair
// among the apples, and one yellow glove that nobody hung there.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, many, P, R, S, shade, strip, type Draw, type Shape } from '../../views/rooms/art'
import { B as b, C as c, E as e, G, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const LEAF = ['#1d5139', '#2c6b48', '#478a58']
const BARK = '#5e382d'
const GLOVE = '#f0b92b'

export const room038: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.54
  const k = Math.max(0.5, Math.min(1.15, h / 135))
  const top = f - 62 * k
  const a = Math.min(w * 0.36, 58 * k)
  const hang = (dx: number, dy: number, s0: string, t: string) => at(x + dx * a, top + dy * k, `<g transform="scale(${k.toFixed(2)})">${S('M0 -9V-3', BARK, 1.6)}${s0}</g>`, 'a-sway', t)
  return box(w, h, '#f3b9aa', '#6a2f42', { dado: '#e39d92' }) + strip(x - a, a * 0.8, h, '#fff3ea') + strip(x + a * 0.3, a * 0.8, h, '#fff3ea') + R(0, 15, w, 2.4, '#3f8f87')
    + shade(x, f, 36 * k) + P(`M${x - 24 * k} ${f - 13 * k}H${x + 24 * k}L${x + 21 * k} ${f}H${x - 21 * k}z`, '#2d6f6b') + R(x - 26 * k, f - 15 * k, 52 * k, 4 * k, '#3f8f87', 1)
    + P(`M${x - 12 * k} ${f - 14 * k}Q${x - 7 * k} ${f - 32 * k} ${x - 9 * k} ${top}H${x + 9 * k}Q${x + 7 * k} ${f - 32 * k} ${x + 12 * k} ${f - 14 * k}z`, BARK) + many(3, (i) => S(`M${x + (i - 1) * 5 * k} ${top + 8}V${f - 18 * k - i * 5}`, dk(BARK, 0.3), 1.4))
    + E(x, top - 16 * k, a, 25 * k, LEAF[0]) + E(x - a * 0.5, top - 10 * k, a * 0.54, 17 * k, LEAF[1]) + E(x + a * 0.5, top - 13 * k, a * 0.52, 18 * k, LEAF[1]) + E(x - a * 0.1, top - 29 * k, a * 0.56, 14 * k, LEAF[2]) + C(x - a * 0.62, top - 20 * k, 3 * k, '#d8372f') + C(x + a * 0.2, top - 24 * k, 3 * k, '#d8372f') + C(x + a * 0.05, top - 4 * k, 3 * k, '#d8372f')
    + hang(-0.42, 4, R(-7, -4, 14, 9, '#dfe9e8', 2.5) + R(-4, -7, 8, 4, '#d99a55', 1), '--t:3.4s') + hang(0.6, 2, S('M-4 -6V9M4 -6V9M-4 -4H4M-4 2H4', '#e6a35d', 2), '--t:4.1s')
    // it lets go of nothing: the glove only waves
    + g('ht', at(x + 13 * k, top + 17 * k, `<g transform="scale(${k.toFixed(2)})">${S('M-6 -7Q0 -10 1 -4', BARK, 1.8)}${R(-3.6, -5, 7.2, 8, GLOVE, 1.5)}${many(4, (i) => R(-3.8 + i * 1.95, 2, 1.7, 5.6 - Math.abs(i - 1.4), GLOVE, 0.8))}${S('M3.4 0L5.6 3.4', GLOVE, 1.8)}</g>`), '--hy:-2px')
}
export const ink038: [string, string] = ['#f3b9aa', '#33141f']
export const shape038: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note038: Text = { en: 'Whatever you are holding, leave it out here. That goes for sandwiches.', 'pt-BR': 'O que estiver na sua mão fica aqui fora. Vale para sanduíche também.' }
export const hear038 = 'agua'

/** The cover: the trunk, very near, and the same apple twice, one in a gloved hand and one still tied to the bark. */
export const emblem038: Emblem = ['w', 'l', ({ w }) => {
  const apple = (x: number, y: number, k: number, f: string) => G(`translate(${x} ${y}) scale(${k})`, c(-15, 0, 32, f) + c(15, 0, 32, f) + e(0, 14, 34, 22, f) + e(-24, -10, 6, 12, 'rgb(255 255 255 / 0.55)', 24) + s('M0 -22Q2 -38 10 -46', '#5a3428', 7))
  const leaf = (x: number, y: number, t: number, f: string) => G(`translate(${x} ${y}) rotate(${t})`, p('M0 -34Q24 -6 0 34Q-24 -6 0 -34z', f))
  return r(0, 0, 400, 600, '#f3b9aa') + r(0, 300, 400, 6, '#dd968c')
    // the trunk
    + p('M150 0H250Q240 200 262 330Q272 400 300 440H100Q128 400 138 330Q160 200 150 0z', BARK) + X(6, (i) => b(`M${158 + i * 16} ${20 + (i % 3) * 26}Q${150 + i * 17} 190 ${146 + i * 21} ${400 - (i % 2) * 40}`, i % 2 ? '#43241f' : '#7d5040', 6, `stroke-dasharray="${70 + i * 9} 16"`))
    + X(16, (i) => leaf(8 + i * 26, 34 + ((i * 37) % 44), (i * 53) % 150 - 75, LEAF[i % 3])) + X(9, (i) => leaf(20 + i * 46, 92 + ((i * 29) % 34), (i * 71) % 140 - 70, LEAF[(i + 1) % 3]))
    // tied to the bark
    + s('M240 206Q280 176 306 214', '#5a3428', 11) + leaf(276, 184, 70, LEAF[2]) + apple(308, 268, 1.16, '#d8372f')
    // and in the hand
    + p('M44 440L58 346H122L136 440z', '#d5541f') + r(52, 334, 76, 20, '#a83d12', 6) + X(4, (i) => r(43 + i * 24, 194 - (i === 1 || i === 2 ? 14 : 0), 21, 140, '#c98d12', 10) + r(45 + i * 24, 196 - (i === 1 || i === 2 ? 14 : 0), 17, 136, GLOVE, 8)) + r(50, 290, 78, 50, GLOVE, 14) + apple(90, 262, 1.16, '#d8372f') + s('M56 312Q50 292 66 280', '#c98d12', 24) + s('M56 312Q50 292 66 280', GLOVE, 18)
    + p('M0 440h400v160H0z', w)
}]
