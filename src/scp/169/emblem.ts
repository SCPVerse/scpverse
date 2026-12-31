// SCP-169: the drawing of its cover in the archive.
import { P, C, S, almond, E } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0h400v210H0z', '#f0b56a') + C(306, 110, 46, l) + P('M0 204H400V440H0z', '#1f4a5a') + P('M-20 440Q-10 250 160 236Q330 236 420 330V440z', d) + P('M30 252Q80 168 150 236zM170 236Q230 150 300 252z', '#3f7a4a') + S('M98 200V160M224 200V146M250 208V166', '#5a3412', 7) + P('M98 164q-26 -14 -34 6q22 -6 34 -6q12 -18 32 0q-22 -4 -32 0zM224 150q-28 -16 -38 8q24 -8 38 -8q14 -20 38 2q-26 -6 -38 -2z', '#2c5a36') + P(almond(116, 336, 50, 26), a) + E(116, 336, 11, 25, d) + S('M200 440Q240 350 350 340M60 300Q110 270 170 290', '#44302a', 9) + P('M326 196h52l-10 16h-34z', w) + P('M350 150v42h26z', l) + S('M0 224h60M330 232h70', '#5a8f9a', 6) + P('M0 440h400v160H0z', w)]
