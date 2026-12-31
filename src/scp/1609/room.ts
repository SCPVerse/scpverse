// SCP-1609 for the rest of the site: its room in the building. A cell that somebody turned into a garden: the brick bed,
// a window with daylight behind it, and one hook by the door where the lab coat stays.
import { box, C, dk, E, many, P, R, S, shade, type Draw } from '../../views/rooms/art'
import type { Text } from '../../ui/scp-page'

const f = (v: number) => v.toFixed(1)
const WOOD = ['#c98f4e', '#a86a35', '#e0b06c', '#8a5229', '#d6a05c']

export const ink1609: [string, string] = ['#4f7f63', '#f1c27a']
export const hear1609 = 'vento'
export const note1609: Text = { en: 'Coat on the hook, please. The mulch has only just settled.', 'pt-BR': 'Jaleco no gancho, por favor. A cobertura acabou de sossegar.' }

/** A dahlia seen from the front, on its stem. */
const dahlia = (x: number, y: number, top: number, r: number, c: string) =>
  S(`M${f(x)} ${f(y)}V${f(top)}`, '#2f6b3c', Math.max(1.6, r * 0.24))
  + P(`M${f(x)} ${f(y - (y - top) * 0.35)}q${f(r)} ${f(-r * 1.1)} ${f(r * 1.5)} ${f(-r * 0.2)}q${f(-r * 0.7)} ${f(r * 0.7)} ${f(-r * 1.5)} ${f(r * 0.2)}zm0 ${f(-r * 0.5)}q${f(-r)} ${f(-r * 1.1)} ${f(-r * 1.5)} ${f(-r * 0.2)}q${f(r * 0.7)} ${f(r * 0.7)} ${f(r * 1.5)} ${f(r * 0.2)}z`, '#3f8a4a')
  + many(10, (i) => `<g transform="translate(${f(x)} ${f(top)}) rotate(${i * 36})">${E(0, -r * 0.62, r * 0.27, r * 0.44, i % 2 ? c : dk(c, 0.14))}</g>`)
  + C(x, top, r * 0.42, dk(c, 0.26)) + C(x, top, r * 0.2, dk(c, 0.45))

export const room1609: Draw = (w, h) => {
  const y = h - 9
  const u = Math.min(1, h / 150)
  const wide = w > 170
  const bw = Math.min(w * (wide ? 0.56 : 0.8), 230 * u)
  const cx = wide ? w * 0.44 : w * 0.5
  const by = y - 27 * u
  const l = cx - bw / 2
  // daylight from a window that has a lamp behind it
  const ww = Math.min(bw * 0.52, 92 * u)
  const wx = cx - ww / 2
  const wy = 15 * u
  const wh = 38 * u
  const hx = wide ? Math.min(w - 26 * u, cx + bw * 0.5 + 34 * u) : w - 17 * u
  // in a narrow room the coat hangs higher, clear of the flowers
  const hy = y - (wide ? 0 : 47 * u)
  const flowers: [number, number, number, string][] = [[0.13, 34, 9, '#d8434e'], [0.36, 44, 10.5, '#8c2453'], [0.63, 37, 9.5, '#f0982e'], [0.86, 45, 10, '#f2d3b8']]
  return box(w, h, '#6f8f7a', '#c9b58c', { dado: '#4f7f63' })
    + R(wx - 4 * u, wy - 4 * u, ww + 8 * u, wh + 8 * u, '#f3ead2', 1.5) + R(wx, wy, ww, wh, '#cfe8ea') + P(`M${f(wx)} ${f(wy + wh)}V${f(wy + wh * 0.7)}q${f(ww * 0.25)} ${f(-wh * 0.3)} ${f(ww * 0.5)} 0t${f(ww * 0.5)} 0V${f(wy + wh)}z`, '#9cc088')
    + R(cx - 1.4 * u, wy, 2.8 * u, wh, '#f3ead2') + R(wx, wy + wh * 0.48, ww, 2.6 * u, '#f3ead2')
    + P(`M${f(wx)} ${f(wy + wh + 4 * u)}H${f(wx + ww)}L${f(wx + ww + 26 * u)} ${f(by)}H${f(wx - 26 * u)}z`, '#fff4c8', '', 0, 'opacity=".17"')
    + shade(cx, y, bw * 0.54)
    + many(flowers.length, (i) => dahlia(l + flowers[i][0] * bw, by + 2, by - flowers[i][1] * u * 0.84, flowers[i][2] * u, flowers[i][3]))
    // the soil, and the splinters over it
    + E(cx, by + 1, bw * 0.48, 7 * u, '#4a2c1a')
    + many(46, (i) => {
      const a = ((i * 61) % 97) / 97 - 0.5
      const x = cx + a * bw * 0.9
      const py = by - Math.sqrt(1 - (a * 1.9) ** 2) * 6 * u + ((i * 37) % 11) * 0.95 * u
      const n = (5 + (i % 4) * 1.6) * u
      return `<g transform="translate(${f(x)} ${f(py)}) rotate(${((i * 47) % 70) - 35})">${P(`M${f(-n)} ${f(-1.4 * u)}H${f(n * 0.6)}L${f(n)} 0L${f(n * 0.6)} ${f(1.4 * u)}H${f(-n)}z`, i % 13 === 5 ? '#b9c3c9' : i % 11 === 3 ? '#efe3c8' : WOOD[i % 5])}</g>`
    })
    // the bricks
    + R(l, by + 5 * u, bw, y - by - 5 * u, '#b4583a') + R(l - 3 * u, by + 3 * u, bw + 6 * u, 4.5 * u, '#d07a54', 1)
    + many(3, (r) => S(`M${f(l)} ${f(by + (13 + r * 6) * u)}H${f(l + bw)}`, '#8c3f28', 1) + many(Math.floor(bw / (17 * u)), (i) => S(`M${f(l + (i + (r % 2 ? 0.9 : 0.45)) * 17 * u)} ${f(by + (7 + r * 6) * u)}v${f(6 * u)}`, '#8c3f28', 1)))
    // the hook and the coat
    + S(`M${f(hx)} ${f(hy - 84 * u)}v${f(5 * u)}`, '#1f3a2f', 2.4) + C(hx, hy - 85 * u, 2.6 * u, '#1f3a2f')
    + P(`M${f(hx)} ${f(hy - 80 * u)}l${f(9 * u)} ${f(4 * u)}l${f(4 * u)} ${f(27 * u)}h${f(-4.5 * u)}l${f(0.8 * u)} ${f(17 * u)}h${f(-18.6 * u)}l${f(0.8 * u)} ${f(-17 * u)}h${f(-4.5 * u)}l${f(4 * u)} ${f(-27 * u)}z`, '#f6f3e8')
    + S(`M${f(hx)} ${f(hy - 78 * u)}V${f(hy - 33 * u)}M${f(hx - 9 * u)} ${f(hy - 65 * u)}l${f(0.6 * u)} ${f(15 * u)}M${f(hx + 9 * u)} ${f(hy - 65 * u)}l${f(-0.6 * u)} ${f(15 * u)}`, '#c3c8bb', 1.3) + R(hx + 2.4 * u, hy - 66 * u, 5 * u, 6 * u, '#3b7a8c')
}
