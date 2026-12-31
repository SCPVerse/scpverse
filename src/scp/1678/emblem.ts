// SCP-1678: the drawing of its cover in the archive.
import { P, C, S, X, R, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['d', 'w', ({ w, d, l, m }) => {
  const city = (f: string, e: string) => P('M0 0V-60H36V-84H70V-50H96V-70H120V0z', f) + P('M150 0V-130H146V-140H154L176 -186L198 -140H206V-130H202V0z', f) + C(176, -112, 15, e) + S('M176 -112v-9M176 -112h7', f, 4) + P('M226 0V-56Q226 -100 268 -106V-124H276V-106Q318 -100 318 -56V0zM330 0V-74H356V-96H384V-60H400V0z', f) + X(6, (i) => R([10, 44, 100, 338, 362, 250][i], [-44, -70, -52, -58, -80, -40][i], 9, 15, e))
  return P('M0 0h400v212H0z', '#f4c65a') + G('translate(0 212)', city(d, l)) + P('M0 212H400V238H0z', '#6b4b12') + G('translate(400 238) scale(-1 -1)', city(w, d)) + X(4, (i) => S(`M${40 + i * 100} 400q16 -14 32 0t32 0`, m, 7))
}]
