// SCP-179 for the rest of the site: the dome where somebody watches her arms. Her cover already exists (emblems-loved-b.ts).
import { box, C, E, many, man, P, paper, R, S, shade, type Draw } from '../../views/rooms/art'

/** A dome with its slit open, a telescope, and the Sun thrown on the wall as an orange disc with a thin black mark on it. */
export const room179: Draw = (w, h) => {
  const f = h - 9
  const [sx, sy, sr] = [w * 0.29, h * 0.42, Math.min(h * 0.27, w * 0.16)]
  const [px, py] = [w * 0.72, f - 42]
  return box(w, h, '#e9e2d1', '#b9ab92')
    // the ribs of the dome and the open slit
    + many(5, (i) => S(`M${w * (0.1 + i * 0.2)} ${f - 20}Q${w * (0.1 + i * 0.2)} ${h * 0.3} ${w * 0.5} 6`, '#d2c8b2', 2))
    + P(`M${w * 0.78} 9L${w * 0.92} 9L${w * 0.99 - 11} ${h * 0.34}L${w * 0.88} ${h * 0.34}z`, '#f7a64a')
    // the light that comes through the tube
    + P(`M${px - 26} ${py - 7}L${sx + sr * 0.6} ${sy - sr * 0.82}V${sy + sr * 0.82}z`, '#f7a64a', '', 0, 'opacity=".22"')
    + C(sx, sy, sr + 2.5, '#17110e') + C(sx, sy, sr, '#f57a24') + E(sx, sy + sr * 0.98, sr * 0.96, sr * 0.5, '#ffc766', 'opacity=".0"')
    + S(`M${sx} ${sy - sr * 0.9}V${sy - sr * 0.1}`, '#ffd98a', 1) + S(`M${sx} ${sy - sr * 0.12}V${sy + sr * 0.42}`, '#17110e', 2.6) + S(`M${sx - 0.5} ${sy + sr * 0.02}L${sx - sr * 0.12} ${sy - sr * 0.36}`, '#17110e', 1.4)
    // the telescope on its pier
    + shade(px, f, 24) + P(`M${px - 9} ${f}L${px - 5} ${py + 6}H${px + 5}L${px + 9} ${f}z`, '#5a4a42') + `<g transform="rotate(-38 ${px} ${py})">${R(px - 34, py - 7, 70, 14, '#2c211c', 2)}${R(px + 32, py - 9, 9, 18, '#17110e', 2)}${R(px - 40, py - 4, 8, 8, '#e0a13a', 1)}${R(px - 10, py - 8.5, 5, 17, '#e0a13a')}</g>` + C(px, py, 5, '#e0a13a')
    + man(w * 0.52, f, { f: -1, coat: '#3e5a63', legs: '#2c211c', s: 2, hr: 3 }) + paper(w * 0.52 - 21, f - 30, 13, 16, -7)
}
/** wall, accent */
export const ink179: [string, string] = ['#e9e2d1', '#e4570f']
export const shape179 = 'dome' as const
