// SCP-2439: the drawing of its cover in the archive.
import { P, S, X, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a }) =>
  P('M0 0h400v440H0z', '#8d8578') + S('M0 110H400M0 220H400M0 330H400M90 0V110M260 0V110M170 110V220M340 110V220M70 220V330M240 220V330M150 330V440M320 330V440', '#746c60', 6) + X(9, (i) => { const x = 74 + (i % 3) * 96, y = 74 + Math.floor(i / 3) * 104; return i === 8 ? S(`M${x} ${y}v66M${x + 15} ${y + 4}v62`, d, 7) : S(`M${x} ${y}v66M${x + 15} ${y + 4}v62M${x + 30} ${y - 2}v66M${x + 45} ${y + 3}v62M${x - 12} ${y + 54}L${x + 60} ${y + 8}`, i === 4 ? a : l, 7) }) + R(26, 0, 22, 440, d) + R(116, 0, 22, 440, d) + R(206, 0, 22, 440, d) + R(296, 0, 22, 440, d) + R(380, 0, 22, 440, d) + R(0, 26, 400, 20, d)]
