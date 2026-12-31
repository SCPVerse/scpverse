// SCP-1000 away from its page: the room in the building, and the cover. Both show the job as anybody would see it, a
// photograph being given a zip, and nothing of what comes later. Nothing here has an id.
import { B as Butt, E as Oval, G as Move, P as Fill, R as Box, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, C, crate, dk, E, g, many, man, P, R, S, shade, type Draw } from '../../views/rooms/art'

/** A tall back between the trees, from the waist up: 100 wide, 120 tall, the shoulders at 0. */
const BACK = 'M-46 78Q-52 14 -34 0Q-18 -8 -15 -20Q-14 -46 0 -48Q14 -46 15 -20Q18 -8 34 0Q52 14 46 78z'
const zip = (n: number, x = 0, y = 0) => many(n, (i) => S(`M${x} ${y + i * 6}h${i % 2 ? 5 : -5}`, '#f6d885', 2.4))

export const room1000: Draw = (w, h) => {
  const f = h - 10
  const u = Math.min(1, h / 130)
  const t = f - 34 * u
  const px = w * 0.4
  const pw = Math.min(w * 0.34, 92 * u)
  return box(w, h, '#d9a850', '#7a4522', { dado: '#b9773a', tall: 40 * u })
    + R(8, f - 58 * u, w - 16, 4 * u, '#c9511f') + R(8, f - 52 * u, w - 16, 3 * u, '#6f7a34')
    // the window, with a pot nobody waters
    + R(w * 0.79, 22 * u, 32 * u, 36 * u, '#6b3f1e') + R(w * 0.79 + 3, 22 * u + 3, 32 * u - 6, 36 * u - 6, '#f0a04a') + R(w * 0.79 - 4, 58 * u, 32 * u + 8, 4 * u, '#8a5428')
    + P(`M${w * 0.79 + 11 * u} ${58 * u}l-2 ${-9 * u}h${14 * u}l-2 ${9 * u}z`, '#b5502a') + S(`M${w * 0.79 + 16 * u} ${49 * u}q1 ${-9 * u} ${-6 * u} ${-11 * u}`, '#8f6b3a', 2)
    // a hairy suit on a hanger
    + S(`M${w * 0.68} ${17 * u}v6M${w * 0.68 - 10 * u} ${29 * u}l${10 * u} ${-7 * u}l${10 * u} ${7 * u}`, '#3b2a22', 2) + at(w * 0.68, 28 * u, P(`M${-13 * u} 0Q${-20 * u} ${20 * u} ${-15 * u} ${38 * u}H${-9 * u}L${-8 * u} ${14 * u}V${58 * u}H${-1 * u}V${42 * u}H${1 * u}V${58 * u}H${8 * u}V${14 * u}L${9 * u} ${38 * u}H${15 * u}Q${20 * u} ${20 * u} ${13 * u} 0z`, '#7a4a28') + many(7, (i) => S(`M0 ${(4 + i * 5) * u}h${i % 2 ? 3 : -3}`, '#f3e2b4', 2)), 'a-sway', '--r:3deg;--t:4.200s')
    // the light table and the picture on it
    + shade(px + pw * 0.4, f, pw) + R(px - pw * 0.62, t, pw * 2.05, 6 * u, '#8a4b22') + R(px - pw * 0.52, t + 6 * u, 5 * u, f - t - 6 * u, dk('#8a4b22', 0.3)) + R(px + pw * 1.28, t + 6 * u, 5 * u, f - t - 6 * u, dk('#8a4b22', 0.3))
    + g('lit', P(`M${px - pw * 0.2} ${t - 1}L${px - pw * 0.4} 12H${px + pw * 1.25}L${px + pw * 1.05} ${t - 1}z`, '#fffbe8', '', 0, 'opacity=".2"')) + R(px - pw * 0.22, t - 2.500 * u, pw * 1.3, 3.500 * u, '#fffef4')
    + `<g transform="translate(${px + pw * 0.02} ${t - pw * 0.78 - 2}) rotate(-3)">${R(-3, -3, pw * 0.92 + 6, pw * 0.72 + 6, '#f7faf7')}${R(0, 0, pw * 0.92, pw * 0.72, '#1d2c3c')}${many(5, (i) => R(pw * (0.05 + i * 0.2), 0, pw * 0.05, pw * 0.72, '#33475a'))}<g transform="translate(${pw * 0.46} ${pw * 0.34}) scale(${(pw / 190).toFixed(2)})">${P(BACK, '#6d8191')}${S('M0 -10V76', '#c9311f', 12)}${zip(14, 0, -8)}</g></g>`
    // the intern looks with one eye
    + man(px - pw * 0.62 - 6 * u, f, { f: 1, coat: '#d9722b', s: 3, hr: 1, hair: 'curly', legs: '#4a2c17', a: 152, b: 26 })
    // what is left to stick on
    + (w > 170 ? crate(w - 46 * u, f, 30 * u, 17 * u, '#a3602f') + C(w - 38 * u, f - 20 * u, 5 * u, '#e9b53a') + C(w - 38 * u, f - 20 * u, 3.500 * u, '#fff6df') + P(`M${w - 30 * u} ${f - 17 * u}v${-9 * u}h${13 * u}v${9 * u}z`, '#fff6df') : '')
    + at(18 * u, f - 62 * u, R(0, 0, 30 * u, 24 * u, '#8a4b22', 3) + R(3 * u, 3 * u, 19 * u, 17 * u, '#f2b632', 2) + E(12.500 * u, 14 * u, 4 * u, 6 * u, '#7a4a28') + C(26 * u, 8 * u, 1.800 * u, '#f3e2b4') + C(26 * u, 14 * u, 1.800 * u, '#f3e2b4') + S(`M${10 * u} 0l${-5 * u} ${-8 * u}M${14 * u} 0l${7 * u} ${-8 * u}`, '#5b3a29', 1.6))
}
/** wall, accent */
export const ink1000: [string, string] = ['#d9a850', '#c9511f']
export const shape1000 = 'box' as const
export const note1000 = { en: 'Whoever took the gorilla suit home, bring it back washed.', 'pt-BR': 'Quem levou a fantasia de gorila para casa, devolva lavada.' }
export const hear1000 = 'lampada'

/** The cover: a blue photograph of a tall back, and a big red zip running down it. */
export const emblem1000: Emblem = ['w', 'l', ({ l, a }) =>
  Box(0, 0, 400, 440, '#d9a21b') + X(5, (i) => Box(0, 28 + i * 92, 400, 30, i % 2 ? '#c9511f' : '#e2b545')) +
  Move('translate(200 226) rotate(-3)', Box(-162, -196, 324, 392, '#f7faf7') + Box(-148, -182, 296, 342, '#14202e') + X(6, (i) => Box(-140 + i * 52, -182, 13 + (i % 3) * 8, 342, i % 2 ? '#24384b' : '#1c2d3e')) + Oval(26, -60, 120, 104, '#31485c')
    + Fill('M-112 160Q-128 6 -84 -34Q-42 -52 -36 -80Q-34 -148 0 -154Q34 -148 36 -80Q42 -52 84 -34Q128 6 112 160z', '#7d93a3') + Fill('M-112 160Q-128 6 -84 -34Q-42 -52 -36 -80Q-34 -148 0 -154Q-20 -120 -14 -70Q-60 -20 -58 160z', '#5a7083')
    + Line('M2 -72Q16 0 -6 70T0 158', '#fff8e6', 40) + Line('M2 -72Q16 0 -6 70T0 158', a, 33) + Butt('M2 -72Q16 0 -6 70T0 158', '#ffe08a', 15, 'stroke-dasharray="6 7"')
    + Fill('M-13 -92h28l-6 38h-15z', '#ffd35c') + Fill('M-6 -56h15l5 44q-12 9 -25 0z', '#ffe28f') + Box(-148, 160, 296, 22, '#f7faf7')) + Line('M0 440H400', l, 8)]
