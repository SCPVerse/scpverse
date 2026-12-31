// SCP-087: the drawing of its cover in the archive.
import { P, G, S, R, man, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

export const emblem: Emblem = ['d', 'w', ({ w, d, l }) => {
  // the well cut open: each flight is darker than the one above, and there is always another
  let s = P('M0 0h400v96H0z', w) + P('M58 70L400 210V440H150z', '#f4c65a').replace('/>', ' opacity=".28"/>')
  for (let k = 5; k >= 0; k--) {
    const y = 78 + k * 84
    let q = 'M-10 0H56'
    for (let i = 0; i < 7; i++) q += 'v12h41'
    s += G(k % 2 ? `translate(400 ${y}) scale(-1 1)` : `translate(0 ${y})`, P(q + 'h80v24H330L48 26H-10z', mix(w, d, [0.12, 0.38, 0.58, 0.74, 0.86, 0.93][k])) + S('M62 -40V-4M144 -16V22M226 8V46M308 32V70M56 -42L346 44', mix(w, d, [0.3, 0.5, 0.68, 0.8, 0.9, 0.95][k]), 5))
  }
  return G('translate(400 0) scale(-1 1)', s + R(0, 60, 58, 20, d) + man(30, 14, 9, d) + S('M34 34L54 40', d, 7) + P('M322 372q0 -28 22 -28t22 28q0 24 -22 42q-22 -18 -22 -42z', l) + C(336, 374, 6, d) + C(353, 374, 6, d)) + P('M0 440h400v160H0z', d)
}]
