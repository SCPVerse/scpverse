// SCP-1845 for the rest of the site: a forest behind glass, a lit screen, and a very small king in front of it.
import type { Text } from '../../ui/scp-page'
import { box, C, E, many, P, R, S, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G as g, P as p, S as s, type Emblem } from '../../ui/cover-ink'

export const room1845: Draw = (w, h) => {
  const f = h - 9, x = w * 0.5
  return box(w, h, '#4f7f52', '#2a5a3f', { dado: '#3f7048' })
    + many(6, (i) => { const q = w * (0.05 + i * 0.18), t = 5 + (i % 3) * 3; return P(`M${q} 6h${t}l2 ${f - 8}h${-t - 4}z`, i % 2 ? '#24473a' : '#33604a') })
    + P(`M0 5H${w}V${h * 0.17}Q${w * 0.84} ${h * 0.34} ${w * 0.7} ${h * 0.15}Q${w * 0.5} ${h * 0.3} ${w * 0.32} ${h * 0.15}Q${w * 0.14} ${h * 0.34} 0 ${h * 0.18}z`, '#183a2e')
    // the tiger, lying low
    + P(`M${w * 0.1} ${f}Q${w * 0.09} ${f - 24} ${w * 0.18} ${f - 25}H${w * 0.18 + 12}Q${w * 0.18 + 26} ${f - 20} ${w * 0.18 + 25} ${f}z`, '#dd7f28') + C(w * 0.18 + 20, f - 22, 10, '#dd7f28') + C(w * 0.18 + 13, f - 31, 3.4, '#dd7f28') + C(w * 0.18 + 27, f - 31, 3.4, '#dd7f28') + S(`M${w * 0.15} ${f - 22}l2 8M${w * 0.18 + 3} ${f - 24}l1 8M${w * 0.18 + 17} ${f - 31}v5M${w * 0.18 + 22} ${f - 31}v5`, '#1c1a17', 2) + C(w * 0.18 + 17, f - 22, 1.3, '#1c1a17') + C(w * 0.18 + 24, f - 22, 1.3, '#1c1a17')
    // the screen on its posts, and the king who sits looking at it
    + S(`M${x + 24} ${f}V${f - 36}M${x + 58} ${f}V${f - 36}`, '#3a2c20', 4) + R(x + 14, f - 66, 54, 36, '#39434a', 3) + R(x + 18, f - 62, 46, 28, '#e6f1ea', 1) + S(`M${x + 23} ${f - 54}h30M${x + 23} ${f - 47}h20`, '#17262a', 2.4)
    + P(`M${x - 12} ${f}Q${x - 30} ${f + 1} ${x - 27} ${f - 17}Q${x - 20} ${f - 8} ${x - 10} ${f - 10}z`, '#d9531e') + P(`M${x - 13} ${f}Q${x - 14} ${f - 20} ${x} ${f - 24}L${x + 8} ${f - 20}L${x + 7} ${f}z`, '#d9531e') + P(`M${x + 1} ${f - 25}Q${x - 16} ${f - 20} ${x - 18} ${f + 1}H${x - 6}Q${x - 6} ${f - 12} ${x + 5} ${f - 22}z`, '#b8281f') + P(`M${x - 5} ${f - 28}L${x - 3} ${f - 42}L${x + 4} ${f - 34}L${x + 9} ${f - 42}L${x + 11} ${f - 31}L${x + 20} ${f - 27}L${x + 10} ${f - 22}H${x}z`, '#d9531e') + C(x + 7, f - 30, 1.4, '#1c1a17') + C(x + 19.5, f - 27, 1.6, '#1c1a17') + S(`M${x + 7} ${f - 14}L${x + 15} ${f - 10}`, '#d9531e', 3)
    // the duck
    + E(w * 0.86, f - 10, 10, 6.5, '#a9a79b') + P(`M${w * 0.86 + 2} ${f - 16}q8 0 8 6q-2 5 -8 4z`, '#7b4327') + C(w * 0.86 + 7, f - 21, 5, '#1f6b4a') + P(`M${w * 0.86 + 11} ${f - 22}l7 2l-7 2z`, '#f0b32c') + S(`M${w * 0.86 - 3} ${f - 4}v4M${w * 0.86 + 4} ${f - 4}v4`, '#e88a1f', 2)
    + R(0, f - 1, w, 4, '#2c5a3a')
}
export const ink1845: [string, string] = ['#2a5a3f', '#f0c25e']
export const shape1845 = 'glass' as const
/** Taped beside the door, in the corridor. */
export const note1845: Text = { en: 'Coffee ice cream goes in. Coffee beans do not. It is on the director’s list, so do not ask me.', 'pt-BR': 'Sorvete de café entra. Café em grão, não. Está na lista do diretor, então não pergunte para mim.' }
export const hear1845 = 'goteira'

/** The cover: a king the size of a paw, in front of the tiger who serves him. */
export const emblem1845: Emblem = ['w', 'l', () =>
  p('M0 0H400V440H0z', '#4c7a43') + p('M0 0H400V70Q340 140 280 66Q200 130 120 66Q60 140 0 74z', '#183a2e') + c(96, 104, 42, '#dd7f28') + c(304, 104, 42, '#dd7f28') + c(96, 106, 23, '#1c1a17') + c(304, 106, 23, '#1c1a17')
  + p('M40 210Q36 76 200 76Q364 76 360 210Q380 290 326 316Q280 372 200 372Q120 372 74 316Q20 290 40 210z', '#dd7f28') + s('M200 80V126M162 86l9 38M238 86l-9 38M50 190l42 6M46 236l38 0M350 190l-42 6M354 236l-38 0M66 286l34 -14M334 286l-34 -14', '#1c1a17', 17)
  + e(128, 188, 34, 27, '#f6e8c8') + e(272, 188, 34, 27, '#f6e8c8') + e(130, 200, 23, 19, '#f3c24a') + e(270, 200, 23, 19, '#f3c24a') + c(142, 208, 11, '#1c1a17') + c(258, 208, 11, '#1c1a17')
  + p('M0 404Q200 372 400 404V440H0z', '#2c5a3a')
  + g('translate(200 414) scale(1.5)', p('M14 -8Q50 0 52 -30Q54 -58 38 -66Q42 -46 32 -34Q22 -24 14 -22z', '#d9531e') + p('M-17 -46Q-34 -20 -44 4Q0 16 44 4Q34 -20 17 -46z', '#b8281f') + p('M-13 0Q-18 -28 -10 -44H10Q18 -28 13 0z', '#d9531e') + p('M-9 -44Q-13 -22 0 -12Q13 -22 9 -44z', '#fff6e2') + [-17, -9, 0, 9, 17].map((q) => c(q, -40 + Math.abs(q) * -0.12, 5.5, '#f3ecdc')).join('')
    + p('M-5 -74L-25 -99L-26 -66zM5 -74L25 -99L26 -66z', '#d9531e') + p('M-28 -68Q-20 -82 0 -82Q20 -82 28 -68Q24 -56 10 -50Q4 -42 0 -42Q-4 -42 -10 -50Q-24 -56 -28 -68z', '#d9531e') + p('M-28 -68Q-14 -66 -5 -54Q-3 -46 0 -42Q-5 -44 -10 -50Q-24 -56 -28 -68zM28 -68Q14 -66 5 -54Q3 -46 0 -42Q5 -44 10 -50Q24 -56 28 -68z', '#fff6e2') + e(0, -45, 4.4, 3.4, '#1c1a17') + s('M-17 -66q5 4 10 0M7 -66q5 4 10 0', '#1c1a17', 3))]
