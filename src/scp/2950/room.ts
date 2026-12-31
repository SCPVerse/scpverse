// SCP-2950 for the rest of the site: its cover and its room in the Site. Both keep to the story everybody is told.
import { B, E as El, P as Pa, R as Re, S as St, type Emblem } from '../../ui/cover-ink'
import { box, C, dk, E, lt, man, many, R, S, strip, type Draw } from '../../views/rooms/art'

/** A folding chair on 200 × 250, feet at 0,0. The cover's shadow has a leg nobody has counted yet. */
const legs = 'M-62 -4L34 -150M34 -150L62 -262M-118 -18L-22 -164M-22 -164L6 -276M18 0L-64 -140M-38 -14L-120 -154'
export const emblem2950: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  Re(0, 330, 400, 270, m) + B('M0 330H400', d, 5) +
  // the shadow, thrown long up the wall
  `<g transform="translate(262 372) scale(1.18 1.2) skewX(-7)" opacity=".5">${St(`${legs}M70 -2L-6 -148`, d, 13)}${Pa('M-124 -158L-28 -168L40 -146L-62 -134z', d)}${Pa('M-17 -210L51 -196L62 -262L6 -276z', d)}</g>` +
  El(196, 424, 120, 13, d) +
  `<g transform="translate(232 424)">${St('M18 0L-64 -140M-38 -14L-120 -154M-6 -42L-68 -58', d, 11)}${Pa('M-126 -158L-24 -170L42 -146L-62 -132z', a)}${St('M-126 -158L-62 -132L42 -146', d, 7)}${St('M-62 -4L34 -150L62 -262M-118 -18L-22 -164L6 -276M6 -276L62 -262M-84 -40L-42 -34', d, 11)}${Pa('M-15 -212L49 -197L60 -254L1 -268z', l)}${St('M-15 -212L49 -197L60 -254L1 -268z', d, 6)}</g>`,
]

/** Wall and accent of its room in the Site. */
export const ink2950: [string, string] = ['#cdc3a6', '#8d7852']
/** A plain locker with its door open, a chair in front of it, and somebody who would rather be elsewhere. */
export const room2950: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 220, h / 150)
  const x = w * 0.56
  const steel = '#8f947d'
  const lk = (i: number) => {
    const lx = w * 0.1 + i * 25 * u
    const top = f - 96 * u
    return R(lx, top, 24 * u, 88 * u, i === 2 ? '#2a2a24' : steel, 1) + (i === 2 ? '' : many(3, (k) => R(lx + 6 * u, top + (8 + k * 4) * u, 12 * u, 1.6 * u, dk(steel, 0.35))) + C(lx + 19 * u, top + 48 * u, 1.6 * u, dk(steel, 0.5)))
  }
  const door = w * 0.1 + 75 * u
  const chair = (cx: number, cy: number, k: number) =>
    `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${k.toFixed(3)})">${S('M18 0L-64 -140M-38 -14L-120 -154', '#4b4030', 13)}<path d="M-126 -158L-24 -170L42 -146L-62 -132z" fill="#a48f6b"/>${S('M-62 -4L34 -150L62 -262M-118 -18L-22 -164L6 -276L62 -262', '#6f5f45', 13)}<path d="M-15 -212L49 -197L60 -254L1 -268z" fill="#b8a27c"/></g>`
  return box(w, h, '#cdc3a6', '#8b8470', { dado: '#a9a588' }) + strip(w * 0.5, 34 * u, h, '#fff6dc') + many(3, lk) +
    `<path d="M${door.toFixed(1)} ${(f - 96 * u).toFixed(1)}l${(13 * u).toFixed(1)} ${(7 * u).toFixed(1)}v${(88 * u).toFixed(1)}l-${(13 * u).toFixed(1)} -${(7 * u).toFixed(1)}z" fill="${lt(steel, 0.18)}"/>` +
    E(x + 4 * u, f + 1, 24 * u, 3.4 * u, '#0d0806', 'opacity=".28"') + chair(x + 12 * u, f + 1, 0.2 * u) +
    (w > 150 ? man(w * 0.86, f + 3, { f: -1, coat: '#5c6b62', s: 3, hr: 0, h: 62 * u }) : '')
}
