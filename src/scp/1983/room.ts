// SCP-1983 for the rest of the site: its room at the Site. Whoever wires it only has to import this.
import { box, C, E, glow, many, P, R, S, shade, type Draw } from '../../views/rooms/art'

/** Wall and accent of its room at the Site. */
export const ink1983: [string, string] = ['#f0c866', '#c4473a']

const SHADE = '#150d22'
/** Half of the room is lit and yellow, half is night blue. Between the two, a lamp, and a shadow with nobody in front of it. */
export const room1983: Draw = (w, h) => {
  const f = h - 9, u = Math.min(w / 220, h / 150), cut = w * 0.6, lx = w * 0.36, px = w * 0.2
  return box(w, h, '#f0c866', '#a85f3a', { dado: '#b9703c' })
    + many(Math.ceil(cut / 15) - 1, (i) => R(13 + i * 15, 8, 6, (h - 28) * 0.64 - 2, '#e5b548'))
    // the dark side, blue and outlined
    + P(`M${cut} 0H${w}V${h}H${cut - 16 * u}z`, '#2f5291') + S(`M${cut - 5 * u} ${f - 32 * u}H${w}M${cut - 13 * u} ${f}H${w}`, '#9cc3f5', 1.6)
    + R(w * 0.75, f - 84 * u, 34 * u, 84 * u, '#26457c') + S(`M${w * 0.75} ${f}v${-84 * u}h${34 * u}v${84 * u}M${w * 0.75 + 6 * u} ${f - 48 * u}h${22 * u}v${-28 * u}h${-22 * u}z`, '#9cc3f5', 1.8) + C(w * 0.75 + 28 * u, f - 38 * u, 2.4 * u, '#cfe4ff')
    // the shadow on the wall
    + `<g transform="translate(${px.toFixed(1)} ${(f - 2 * u).toFixed(1)}) scale(${(u * 0.9).toFixed(3)})" opacity=".92">${P('M-13 0L-11 -38Q-19 -40 -18 -52L-15 -70Q-13 -76 -5 -77L-4 -81Q-9 -85 -8 -92Q-6 -101 2 -100Q10 -98 9 -89Q8 -83 4 -81L5 -77Q13 -76 15 -69L18 -50Q18 -40 12 -38L14 0H5L1 -34L-4 0z', SHADE)}</g>`
    // the lamp with its cord
    + glow(lx, h * 0.3, 40 * u, '#fff3c0') + S(`M${lx} 0V${h * 0.2}M${lx + 16 * u} ${h * 0.2}V${h * 0.46}M${lx} ${h * 0.2}H${lx + 16 * u}`, '#5a3a34', 2.2) + P(`M${lx - 15 * u} ${h * 0.29}h${30 * u}l${-8 * u} ${-11 * u}h${-14 * u}z`, '#c4473a') + C(lx, h * 0.31, 5 * u, '#fff6cf') + E(lx + 16 * u, h * 0.48, 2.6 * u, 4 * u, '#fff3dc')
    // shoes, going out
    + many(4, (i) => E(w * 0.5 - i * 17 * u, f + 2 - (i % 2) * 3, 5.4 * u, 1.9 * u, i < 1 ? '#cfe4ff' : '#fff3dc'))
    + shade(lx, f, 10 * u) + R(lx - 8 * u, f - 5 * u, 12 * u, 4 * u, '#c4473a', 1) + P(`M${lx + 4 * u} ${f - 6 * u}l${6 * u} ${-2 * u}v${8 * u}l${-6 * u} ${-2 * u}z`, '#3a2433')
}
