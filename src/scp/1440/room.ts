// SCP-1440 for the rest of the site: the drawing of its room at the Site. Whoever wires it only has to import this.
import { at, box, C, E, many, P, R, S, shade, type Draw } from '../../views/rooms/art'

/** Wall and accent of its room at the Site. */
export const ink1440: [string, string] = ['#2b3470', '#ee5a35']

/** A snack counter at night: rain on the window, a red lamp, three cards on each side and nobody on two of the stools. */
export const room1440: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 220, h / 150)
  const cy = f - 38 * u
  const x0 = w * 0.12
  const x1 = w * 0.9
  const m = (x0 + x1) / 2
  const gy = 12 + 58 * u
  const stool = (x: number) => R(x - 1.4 * u, cy - 22 * u, 2.8 * u, 22 * u, '#a9b3cc') + R(x - 9 * u, cy - 25 * u, 18 * u, 4 * u, '#9b2a3d', 2) + E(x, cy - 25 * u, 9 * u, 2.6 * u, '#d2475a')
  const card = (x: number, y: number, r: number, c: string) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})">${R(-3.6 * u, -2.6 * u, 7.2 * u, 5.2 * u, c, 0.8)}</g>`
  return box(w, h, '#2b3470', '#4b3a5c', { dado: '#232a5e' })
    // the window, and the platform out in the wet
    + R(w * 0.08, 12, w * 0.84, 60 * u, '#10122f') + R(w * 0.08 + 3, 15, w * 0.84 - 6, 60 * u - 6, '#3f559a') + R(w * 0.08 + 3, gy, w * 0.84 - 6, 11 * u, '#1c2050')
    + many(2, (i) => { const x = w * (0.27 + i * 0.46); return P(`M${x - 26 * u} ${gy - 27 * u}l${52 * u} ${-4 * u}v${4 * u}l${-52 * u} ${3 * u}z`, '#10122f') + R(x - 1.5 * u, gy - 27 * u, 3 * u, 28 * u, '#10122f') + `<g class="lit">${E(x - 11 * u, gy - 22 * u, 15 * u, 11 * u, '#ffd98a55')}${E(x + 13 * u, gy - 22 * u, 15 * u, 11 * u, '#ffd98a55')}</g>` })
    + `<g class="hv">${many(14, (i) => S(`M${w * 0.1 + (w * 0.78 * ((i * 37) % 100)) / 100} ${18 + ((i * 53) % 38) * u}l${-1.4 * u} ${9 * u}`, '#cfe0ff88', 1))}</g>` + R(w * 0.5 - 2, 12, 4, 60 * u, '#10122f')
    // two of the stools have nobody on them
    + stool(m - 48 * u) + stool(m + 48 * u)
    // the counter
    + shade(m, f, (x1 - x0) * 0.5) + R(x0, cy, x1 - x0, 38 * u, '#7a2436') + many(6, (i) => R(x0 + ((x1 - x0) * i) / 6 + 2 * u, cy + 8 * u, (x1 - x0) / 6 - 4 * u, 26 * u, '#94304a', 1)) + P(`M${x0 - 5 * u} ${cy}L${x0 + 6 * u} ${cy - 16 * u}H${x1 - 6 * u}L${x1 + 5 * u} ${cy}z`, '#3f9a78') + R(x0 - 5 * u, cy, x1 - x0 + 10 * u, 4 * u, '#d3d8de', 1)
    + `<g class="lit">${P(`M${m - 15 * u} ${28 * u + 12}h${30 * u}L${m + 40 * u} ${cy - 2}H${m - 40 * u}z`, '#fff0b0', '', 0, 'opacity=".26"')}</g>`
    + many(3, (i) => card(m + (i - 1) * 10 * u, cy - 11.6 * u, (i - 1) * 3, '#fff3d6') + card(m + (i - 1) * 10 * u, cy - 4.4 * u, (1 - i) * 4, i === 1 ? '#ffc65c' : '#fff3d6'))
    + P(`M${m + 24 * u} ${cy - 15 * u}h${7 * u}l${-1.200 * u} ${9 * u}h${-4.600 * u}z`, '#e6fbf5cc', '#33172b', 1)
    // the lamp
    + `<g class="ht" style="--hr:3deg">${S(`M${m} 0V${20 * u + 8}`, '#10122f', 2) + at(m, 28 * u + 12, P(`M${-16 * u} 0Q${-14 * u} ${-9 * u} ${-3 * u} ${-12 * u}H${3 * u}Q${14 * u} ${-9 * u} ${16 * u} 0z`, '#ee5a35', '#33172b', 1.4) + E(0, 0, 16 * u, 2.4 * u, '#ffe9b0') + C(0, -13 * u, 2.4 * u, '#d3d8de'))}</g>`
}
