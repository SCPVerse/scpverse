// SCP-073 for the rest of the site: his room in the building in section and in the corridor, and his cover.
// No ids and no stylesheet here. The symbol on his forehead is in neither of them.
import { E as Oval, G as Move, P as Fill, R as Box, S as Line, X as Each, type Emblem } from '../../ui/cover-ink'
import { box, C, dk, E, man, many, P, paper, R, S, shade, strip, table, type Draw, type Shape } from '../../views/rooms/art'

const BZ = '#d8b070'
/** The copy room: a steel table, dust where a note used to be, boxes he may carry and boxes he may not. */
export const room073: Draw = (w, h) => {
  const f = h - 9
  const tx = w * 0.3
  const tw = Math.min(104, w * 0.4)
  const ty = f - 31
  const mx = tx + tw * 0.62
  const shelf = (x: number, sw: number, full: boolean) => R(x, 20, sw, f - 26, '#3f566a') + many(4, (j) => {
    const y = 20 + ((f - 26) / 4) * (j + 1)
    const bw = (sw - 9) / 2
    return (full ? many(2, (k) => R(x + 3.5 + k * (bw + 2), y - 15, bw, 13, ['#b38c60', '#a67f55', '#bd9a70'][(j + k) % 3]) + R(x + 6 + k * (bw + 2), y - 10, bw * 0.5, 4, '#f4ead3')) : j === 2 ? R(x + 5, y - 7, 8, 5, '#e9f1f6') : '') + R(x, y - 2, sw, 2.500, '#a9bccb')
  })
  return box(w, h, '#c8d6e0', '#93a7b6', { dado: '#aebfcc' }) + strip(mx - 26, 52, h)
    + shelf(17, w * 0.17, true) + (w > 150 ? shelf(w * 0.8, w * 0.12, false) : '')
    // him, both hands busy with a sheet that is ending
    + man(mx, f, { f: -1, coat: '#2a4468', legs: '#1d2f49', s: 3, hr: 0, noshade: true })
    + S(`M${mx - 5} ${ty - 21}L${mx - 20} ${ty - 14}`, BZ, 5.500) + C(mx - 22, ty - 14, 3.600, BZ) + C(mx - 9, ty - 19.500, 1.300, '#5e4422')
    + `<g class="ht" style="--hr:-7deg">${paper(mx - 36, ty - 33, 15, 18, -6, '#f6ead0')}${P(`M${mx - 37} ${ty - 20}l4 2 3-4 3 5 4-3 3 4v5h-16z`, '#a07a4c')}</g>`
    + shade(tx + tw / 2, f, tw * 0.5) + table(tx, ty, tw, '#e2ebf1', h)
    + P(`M${mx - 43} ${ty}q8-2 12-6 4-3 8 0 5 5 13 6z`, '#a98a5e') + many(4, (i) => C(mx - 40 + i * 9, ty - 10 - (i % 2) * 7, 0.900, '#a98a5e'))
    // the ones for the visitor and the ones for him
    + R(tx + 6, f - 17, 26, 17, '#b38c60') + R(tx + 6, f - 17, 26, 4, '#8f6b43') + R(tx + tw - 34, f - 15, 27, 15, '#2f7fc0') + R(tx + tw - 36, f - 18, 31, 4.500, '#4a9ad8')
    // outside his door: a pot, and what is left of a plant
    + (w > 120 ? R(w - 24, f - 12, 13, 12, '#7d95a8', 1) + S(`M${w - 18} ${f - 12}q-1-9 4-13m-4 9q-5-3-6-8`, '#8a7a5c', 1.700) + E(w - 22, f - 1.500, 7, 1.800, dk('#8a7a5c', 0.1)) : '')
}
export const ink073: [string, string] = ['#c8d6e0', '#2a4468']
export const shape073: Shape = 'vault'
/** Taped beside the door, in the corridor. */
export const note073 = { en: 'Leave your potted plants at the desk. He does not do it on purpose.', 'pt-BR': 'Deixe o vaso de planta na mesa da entrada. Ele não faz por mal.' }
export const hear073 = 'livro'

/** The cover: a bronze hand, and a sheet that stops where the fingers begin. */
export const emblem073: Emblem = ['w', 'l', ({ w, d, l, m }) => {
  const fin = (x: number, y: number, n: number, r: number, k = 30) => Move(`translate(${x} ${y}) rotate(${r})`, Box(-k / 2, -n, k, n + 14, '#d8b070', k / 2) + Box(-k / 2, -n, k * 0.34, n + 14, '#f7e3b4', k * 0.17) + Line(`M${-k / 2} ${-n * 0.36}H${k / 2}M${-k / 2} ${-n * 0.68}H${k / 2}`, '#5e4422', 5))
  return Box(0, 0, 400, 440, m) + Each(7, (i) => Box(24 + i * 52, 0, 30, 440, w))
    + Move('rotate(-5 206 150)', Fill('M92 22H318V238L300 226L286 252L268 232L250 262L232 236L210 258L192 232L172 256L156 234L138 254L118 230L92 246z', l) + Line('M118 60H292M118 92H270M118 124H288M118 156H240M118 188H280', d, 9)
      + Fill('M92 214L118 200L138 224L156 204L172 226L192 202L210 228L232 206L250 232L268 202L286 222L300 196L318 208V238L300 226L286 252L268 232L250 262L232 236L210 258L192 232L172 256L156 234L138 254L118 230L92 246z', '#a07a4c'))
    + Each(26, (i) => Oval(96 + ((i * 53) % 214), 262 + ((i * 37) % 92), 3 + (i % 3) * 1.600, 3 + (i % 2) * 1.500, '#c9a878'))
    + fin(142, 344, 62, -20) + fin(182, 330, 76, -7) + fin(222, 330, 74, 5) + fin(260, 342, 60, 17, 28)
    + Fill('M124 336Q200 302 278 336L268 440H138z', '#d8b070') + Fill('M124 336Q146 324 160 322L158 440H138z', '#f7e3b4') + Line('M152 350L160 400M190 342L192 400M226 344L222 400M258 354L248 400', '#96703a', 6)
    + Move('translate(118 396) rotate(-56)', Box(-17, -68, 34, 84, '#d8b070', 17) + Box(-17, -68, 12, 84, '#f7e3b4', 6) + Line('M-17 -30H17', '#5e4422', 5))
    + Box(0, 436, 400, 164, w) + Box(0, 432, 400, 9, d)
}]
