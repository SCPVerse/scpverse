// SCP-173: the drawing of its cover in the archive.
import { P, almond, R, G, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const statue = (f: string, a: string) =>
  S('M-46 -20l-44 -34M-40 6l-62 -6M46 -18l50 -26M38 10l60 14', f, 7) + P('M-58 150l10 -150q2 -34 26 -44q-14 -26 -6 -62q6 -30 28 -30t30 30q8 36 -8 62q26 10 30 44l12 150z', f) + C(-11, -96, 7, a) + C(13, -96, 7, a) + S('M-14 -74h30', a, 5)

// through two eyes that are closing: far in one blink, close in the next
export const emblem: Emblem = ['d', 'w', ({ w, d, a, m, l }) => {
  const shut = 'M10 316Q200 246 390 316Q200 484 10 316z'
  return P(almond(200, 122, 184, 76), w) + R(20, 158, 360, 60, m) + G('translate(200 134) scale(.46)', statue(d, a)) + P(shut, w) + G('translate(200 474) scale(1.75)', statue(d, l)) +
    P(`M0 0h400v600H0z${almond(200, 122, 184, 76)}${shut}`, d).replace('/>', ' fill-rule="evenodd"/>') + S('M60 268l-22 -26M118 244l-14 -34M200 230v-40M282 244l14 -34M340 268l22 -26', w, 7) + S('M70 78l-18 -22M200 32v-24M330 78l18 -22M132 46l-10 -24M268 46l10 -24', w, 7)
}]
