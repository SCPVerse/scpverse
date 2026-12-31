// SCP-1025 for the rest of the site: its room in the Site. The cover of this file already exists (emblems-loved-b.ts).
import { box, clock, dk, E, lt, man, many, P, R, S, strip, type Draw } from '../../views/rooms/art'

/** The booth and what it looks at: a bright window with somebody at a table, and somebody on this side taking notes. */
export const room1025: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 220, h / 150)
  const wall = '#2f6a58'
  const gx = w * 0.09
  const gw = w * 0.56
  const gy = Math.max(14, h * 0.13)
  const gh = f - gy - 34 * u
  const cx = gx + gw * 0.5
  const by = gy + gh
  const t = by - 17 * u
  const seat = R(cx - 13 * u, t - 25 * u, 26 * u, 26 * u, '#d87a35', 7 * u) + R(cx - 3.500 * u, t - 32 * u, 7 * u, 9 * u, '#a86f4b') + E(cx, t - 37 * u, 8 * u, 9.500 * u, '#c88f68') + P(`M${cx - 9 * u} ${t - 37 * u}q${u} ${-13 * u} ${9 * u} ${-12 * u}q${9 * u} ${-u} ${9 * u} ${12 * u}q${-9 * u} ${-7 * u} ${-18 * u} 0z`, '#4b4542')
  return box(w, h, wall, '#6f6a58', { dado: '#255848' }) + strip(w * 0.22, 40 * u, h, '#e2f4e6') +
    R(gx - 4 * u, gy - 4 * u, gw + 8 * u, gh + 8 * u, '#dfe3d4', 2) + R(gx, gy, gw, gh, '#d3e6d8') + R(gx, gy + gh * 0.52, gw, gh * 0.48, '#a9cfbb') +
    many(Math.floor(gw / (11 * u)), (i) => S(`M${gx + (i + 1) * 11 * u} ${gy + gh * 0.52}V${by}`, '#93bda7', 0.8)) +
    // the painted ruler and the door he will use
    R(gx + 8 * u, gy + 5 * u, 7 * u, gh - 5 * u, '#f7f5e6') + many(8, (i) => S(`M${gx + 15 * u} ${gy + (9 + i * 7) * u}h${(i % 2 ? -3 : -5) * u}`, '#3b5a4e', 1.1)) +
    R(gx + gw - 27 * u, by - Math.min(gh - 6 * u, 58 * u), 19 * u, Math.min(gh - 6 * u, 58 * u), '#5d8a78', 1) +
    seat + R(cx - 27 * u, t, 54 * u, 4 * u, '#e7ece6') + S(`M${cx - 23 * u} ${t + 4 * u}V${by}M${cx + 23 * u} ${t + 4 * u}V${by}`, '#7d8f8a', 2.4 * u) + R(cx + 8 * u, t - 4 * u, 14 * u, 4 * u, '#1f5241', 1) +
    S(`M${gx + gw * 0.3} ${gy + 4 * u}l${-12 * u} ${gh * 0.4}M${gx + gw * 0.36} ${gy + 4 * u}l${-9 * u} ${gh * 0.3}`, '#ffffff', 2, 'opacity=".5"') +
    // blue marks on the glass
    S(`M${cx - 13 * u} ${t - 38 * u}c${2 * u} ${-15 * u} ${26 * u} ${-15 * u} ${27 * u} ${u}c${-u} ${14 * u} ${-24 * u} ${15 * u} ${-27 * u} ${2 * u}`, '#1e46c9', 2.4 * u) +
    (w > 150 ? clock(w * 0.82, gy + 10 * u, 8 * u) : '') +
    man(w * 0.8, f + 3, { f: -1, coat: '#f4f3ec', s: 1, hr: 4, h: 66 * u, a: 74, open: '#6f98b8', hold: `${R(-8, -11, 15, 19, dk('#c08a52', 0.1), 1)}${R(-6.500, -8, 12, 15, lt('#f8f4e6', 0.2))}` })
}
