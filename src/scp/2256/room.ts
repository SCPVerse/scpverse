// SCP-2256 away from its page: the room of the building in section. A shelf of notebooks and a window onto a sea with
// nothing on it. The cover already exists (emblems-loved-b.ts).
import { box, many, man, paper, R, S, shade, table, type Draw, type Shape } from '../../views/rooms/art'

export const room2256: Draw = (w, h) => {
  const f = h - 9
  const [wx, wy, ww, wh] = [w * 0.42, h * 0.12, w * 0.5, h * 0.46]
  const hor = wy + wh * 0.72
  return box(w, h, '#d5dad8', '#a89c86')
    // the window: sky, a line of pink, water. Whoever stops looking for them may see the lines
    + R(wx - 3, wy - 3, ww + 6, wh + 6, '#46545f') + R(wx, wy, ww, wh, '#a9b7c0') + R(wx, hor - 9, ww, 9, '#e9c4bd') + R(wx, hor, ww, wy + wh - hor, '#8ea2ae')
    + `<g class="a-sway" style="--r:.6deg;--t:9s">${many(3, (i) => { const x = wx + ww * (0.24 + i * 0.25), t = hor - wh * [0.6, 0.66, 0.5][i]; return S(`M${x} ${hor}L${x + 1} ${t + 14}M${x + 4} ${hor}L${x + 3} ${t + 14}M${x + 2} ${t + 15}Q${x + 1} ${t + 6} ${x + 5} ${t}h3`, '#5f7280', 0.9, 'opacity=".55"') })}</g>`
    + R(wx + ww / 2 - 1.5, wy, 3, wh, '#46545f')
    // notebooks, one for each season, and one with a blank back
    + shade(w * 0.18, f, w * 0.13) + R(w * 0.06, f - h * 0.62, w * 0.25, h * 0.62, '#6d6251') + many(3, (r) => R(w * 0.06 + 3, f - h * 0.62 + 4 + r * h * 0.2, w * 0.25 - 6, h * 0.17, '#3f382e') + many(6, (c) => R(w * 0.06 + 5 + c * ((w * 0.25 - 11) / 6), f - h * 0.62 + 7 + r * h * 0.2 + (c % 3), (w * 0.25 - 11) / 6 - 1.2, h * 0.17 - 3 - (c % 3), ['#2f4656', '#4f6b7c', '#e4e6e1', '#8c5a52', '#2f4656', '#93a6b2'][(c + r * 2) % 6])))
    + man(w * 0.62, f, { f: -1, coat: '#3d5b70', legs: '#2b343c', s: 2, hair: 'bun' }) + table(w * 0.72, f - 24, w * 0.2, '#8a7a62', h) + paper(w * 0.76, f - 30, 15, 12, -5)
}
export const shape2256: Shape = 'box'
/** wall, accent */
export const ink2256: [string, string] = ['#d5dad8', '#8c3f3a']
export const note2256 = { en: 'Look at the paper. They come closer when you do.', 'pt-BR': 'Olhe para o papel. É aí que eles chegam mais perto.' }
export const hear2256 = 'mar'
