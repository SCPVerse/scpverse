// SCP-714 for the rest of the site: its room in the building, and its cover. A ring in a locker with the door ajar, an
// armchair far too close to it, and a sign nobody in there can read at the moment.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, glow, P, R, S, shade, T, vent, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const JADE = '#2f9e6e'
export const room714: Draw = (w, h, L) => {
  const f = h - 9
  const u = Math.max(0.55, Math.min(1.05, h / 140))
  const [ax, lx] = [w * 0.3, w * 0.74]
  const lt = f - 74 * u
  return box(w, h, '#ee9474', '#c98f4c', { dado: '#85365a' }) + vent(w * 0.86, 13)
    // the sign, with its letters lying down
    + R(ax - 27 * u, 15, 54 * u, 27 * u, '#fff3dc', 2) + R(ax - 25 * u, 17, 50 * u, 23 * u, '#17110f', 1)
    + [...(L === 'en' ? 'BACK' : 'VOLTE')].map((l, i, a) => at(ax + (i - (a.length - 1) / 2) * 8.4 * u, 15 + 23 * u, `<g transform="rotate(${[-58, 40, -24, 66, 30][i]})">${T(0, 0, l, 11 * u, '#fff3dc')}</g>`)).join('')
    // the armchair, and who could not wait
    + shade(ax, f, 26 * u) + R(ax - 19 * u, f - 5 * u, 4 * u, 5 * u, '#5b2338') + R(ax + 15 * u, f - 5 * u, 4 * u, 5 * u, '#5b2338')
    + R(ax - 19 * u, f - 47 * u, 38 * u, 42 * u, '#d8921a', 10 * u) + R(ax - 16 * u, f - 44 * u, 32 * u, 30 * u, '#f2b52c', 8 * u) + R(ax - 17 * u, f - 21 * u, 34 * u, 10 * u, '#ffd062', 4 * u)
    + R(ax - 26 * u, f - 27 * u, 11 * u, 23 * u, '#f2b52c', 5 * u) + R(ax + 15 * u, f - 27 * u, 11 * u, 23 * u, '#f2b52c', 5 * u)
    // the locker, with its door ajar
    + shade(lx, f, 24 * u) + R(lx - 20 * u, lt, 40 * u, f - lt, '#3b4a8f', 2) + R(lx - 17 * u, lt + 3 * u, 34 * u, f - lt - 6 * u, '#1d2650', 1) + R(lx - 17 * u, lt + 34 * u, 34 * u, 2.5 * u, '#5568c4')
    + glow(lx, lt + 22 * u, 15 * u, '#bff2d2') + R(lx - 11 * u, lt + 29 * u, 22 * u, 5 * u, '#fff3dc', 1.5)
    + g('hv', C(lx, lt + 21 * u, 6 * u, 'none', `stroke="#0f5138" stroke-width="${5 * u}"`) + C(lx, lt + 21 * u, 6 * u, 'none', `stroke="${JADE}" stroke-width="${3.6 * u}"`) + S(`M${lx - 5 * u} ${lt + 18 * u}q${2 * u} ${-3.6 * u} ${5 * u} ${-3.4 * u}`, '#e2ffee', 1.4 * u))
    + P(`M${lx + 20 * u} ${lt}L${lx + 33 * u} ${lt - 4 * u}V${f + 3}L${lx + 20 * u} ${f}z`, '#5568c4') + C(lx + 29 * u, lt + 38 * u, 2 * u, '#ffd062')
    // the cord it comes with
    + S(`M${lx - 3 * u} ${lt + 27 * u}q${-26 * u} ${30 * u} ${-12 * u} ${f - lt - 28 * u}`, '#fff3dc', 1.6) + E(ax, f - 30 * u, 0, 0, JADE)
}
/** wall, accent */
export const ink714: [string, string] = ['#ee9474', JADE]
export const shape714: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note714: Text = { en: 'If you are wearing a ring you do not remember putting on, sit on the floor and call somebody.', 'pt-BR': 'Se houver um anel no seu dedo e você não lembrar de ter posto, sente no chão e chame alguém.' }
export const hear714 = 'relogio'

/** The cover: the ring as wide as the night, with a small armchair asleep in the middle of it. */
export const emblem714: Emblem = ['w', 'l', ({ d }) => {
  const [x, y, R0] = [200, 218, 132]
  return r(0, 0, 400, 600, '#ee9474') + r(0, 330, 400, 270, '#85365a') + r(0, 322, 400, 10, '#fff3dc')
    + e(x, 398, 150, 16, '#5b2338') + O(x, y, R0, '#0f5138', 84) + O(x, y, R0, JADE, 70) + O(x, y, R0 + 12, '#56c08d', 20) + O(x, y, R0 - 25, '#1f7d55', 12)
    + s(`M${x - 132} ${y - 62}Q${x - 100} ${y - 128} ${x - 34} ${y - 142}`, '#e2ffee', 13) + s(`M${x + 10} ${y - 147}h1`, '#e2ffee', 13) + s(`M${x + 72} ${y + 122}Q${x + 118} ${y + 92} ${x + 134} ${y + 46}`, '#8fdcb4', 9)
    // where old pieces of jade went in
    + p(`M${x - 150} ${y + 40}q14 22 34 22q4 26 26 38l-10 22q-46 -26 -62 -72z`, '#3fae7f') + p(`M${x + 96} ${y - 120}q26 16 40 44l-26 12q-10 -22 -30 -32z`, '#279066')
    + c(x, y, 90, '#3a1426') + G(`translate(${x} ${y + 58}) scale(1.24)`, X(2, (i) => r(i ? 22 : -30, -8, 8, 12, '#5b2338')) + r(-36, -84, 72, 80, '#d8921a', 20) + r(-31, -79, 62, 58, '#f2b52c', 16) + r(-33, -38, 66, 17, '#ffd062', 8) + r(-50, -48, 20, 44, '#f2b52c', 10) + r(30, -48, 20, 44, '#f2b52c', 10) + s('M-9 -58q4 5 8 0M6 -58q4 5 8 0', d, 3))
}]
