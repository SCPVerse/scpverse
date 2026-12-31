// SCP-650 for the rest of the site: its room in the building and its cover.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, glow, man, P, R, S, shade, strip, type Draw } from '../../views/rooms/art'
import { E as e, G, P as p, R as r, type Emblem } from '../../ui/cover-ink'
import { BOO, flat, SKY } from './figure'

const INK = '#17121c'
/** The guard faces us and the statue is right behind. It does not move: in here it is being looked at. */
export const room650: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(0.52, (h - 30) / 230)
  const mx = w * 0.42
  const lx = w * 0.84
  return box(w, h, '#f2a897', '#6f2f45', { dado: '#d98478' }) + (w > 170 ? strip(w * 0.1, w * 0.16, h, '#fff7e2') : '')
    + glow(lx, h * 0.36, Math.min(w * 0.3, 60), '#fff0c0') + E(w * 0.5, f + 1, w * 0.32, 6, '#ffd37a') + E(w * 0.5, f + 1, w * 0.26, 4.4, '#f1b04e')
    // the lamp
    + S(`M${lx} ${f}V${h * 0.4}`, '#fff1de', 2.4) + P(`M${lx - 7} ${h * 0.29}h14l6 ${h * 0.13}h-26z`, '#fff7e2') + shade(lx, f, 9)
    + at(mx + 5, f, `<g transform="scale(${k.toFixed(3)})"><path d="${flat(BOO, undefined, 1.4)}" fill="${INK}"/></g>`)
    + g('hv', man(mx, f, { f: 1, coat: '#23506b', legs: '#2c1524', s: 1 }))
    // a doll on a stool, in the same pose
    + R(w * 0.63, f - 24, 20, 3.5, '#a7553a', 1) + S(`M${w * 0.63 + 3} ${f - 21}L${w * 0.63 + 1} ${f}M${w * 0.63 + 17} ${f - 21}L${w * 0.63 + 19} ${f}`, '#8a412d', 2)
    + at(w * 0.63 + 10, f - 24, `<g transform="scale(${(k * 0.34).toFixed(3)})"><path d="${flat(BOO)}" fill="#e8ac68" stroke="#8a4b2c" stroke-width="4"/></g>`)
    + C(lx, h * 0.29, 1.6, '#ffcf6b')
}
/** wall, accent */
export const ink650: [string, string] = ['#f2a897', '#17121c']
export const shape650 = 'box' as const
/** Taped beside the door, in the corridor. */
export const note650: Text = { en: 'If you feel somebody behind you in here, you are right. Finish your sentence, then turn round.', 'pt-BR': 'Se sentir que tem alguém atrás de você aqui dentro, tem mesmo. Termine a frase e depois vire.' }
export const hear650 = 'relogio'

/** The cover: it reaches for the sky, and its shadow on the wall is already playing. */
export const emblem650: Emblem = ['w', 'l', ({ w, l, a }) =>
  r(0, 0, 400, 440, l) + e(262, 196, 176, 190, '#f7cf8d') + G('translate(262 432) scale(2.12)', `<path d="${flat(BOO, undefined, 1.4)}" fill="#c98a5e"/>`) + r(0, 398, 400, 42, '#8a4a34') + e(128, 420, 96, 13, '#5f2c22')
  + G('translate(128 420) scale(1.58)', `<path d="${flat(SKY)}" fill="#17121c"/>`) + p('M0 440h400v160H0z', w) + r(0, 436, 400, 6, a)]
