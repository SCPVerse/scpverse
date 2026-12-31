// SCP-1342 away from its page: the room of the building in section, the cover, and what is taped beside the door.
import { B as Bar, C as Dot, E as Oval, G as Move, O as Ring, P as Fill, S as Line, X as Many, type Emblem } from '../../ui/cover-ink'
import { at, box, C, E, g, lamp, man, many, P, R, S, shade, table, type Draw, type Shape } from '../../views/rooms/art'
import { glyph } from './art'

/** The cage takes most of the room: the bench is inside it, and so is the probe. The locker stays outside. */
export const room1342: Draw = (w, h) => {
  const f = h - 9
  const x0 = w * 0.27
  const cw = w - x0 - 8
  const mesh = (a: number) => many((cw + h) / 11, (i) => S(a > 0 ? `M${x0 + i * 11 - h} ${f}L${x0 + i * 11} ${f - h}` : `M${x0 + i * 11} ${f}L${x0 + i * 11 - h} ${f - h}`, '#c9804f', 0.8, 'opacity=".5"')).replaceAll('stroke-linecap="round"', '')
  const px = x0 + cw * 0.7
  const u = Math.min(0.9, (h - 40) / 110)
  const tx = x0 + cw * 0.1
  const ty = f - 27
  return box(w, h, '#e4d3a2', '#8a6a3c')
    // outside the cage, an ordinary locker with small drawers
    + shade(w * 0.14, f, w * 0.1) + R(w * 0.05, f - h * 0.52, w * 0.18, h * 0.52, '#1c4358') + many(5, (r) => many(2, (c) => R(w * 0.05 + 3 + c * (w * 0.09 - 1), f - h * 0.52 + 3 + r * (h * 0.1), w * 0.09 - 5, h * 0.1 - 3, r === 2 ? '#e2b551' : '#3b7088') + R(w * 0.05 + 3 + c * (w * 0.09 - 1) + (w * 0.09 - 5) / 2 - 3, f - h * 0.52 + 3 + r * (h * 0.1) + h * 0.05, 6, 1.6, '#f6ebc8')))
    // the cage
    + R(x0, 10, cw, f - 10, '#17405a') + lamp(px - 16, h, { c: '#c9804f', len: 7, light: '#cfeeff' })
    + shade(px, f, 34 * u)
    + at(px, f, `<g transform="scale(${u.toFixed(2)})">${S('M-16 0L-7 -30M16 0L7 -30M0 0V-30', '#58788a', 3)}${P('M-17 -44H17L13 -27H-13z', '#8c9a9d')}${C(-3, -35, 5, '#e2b551')}${S('M15 -38L36 -48M-15 -38L-34 -30L-44 -36', '#b9c4c6', 2)}${R(33, -53, 9, 8, '#c9d2d0', 1)}<g class="hv">${E(0, -60, 33, 21, '#7c8a8f', 'transform="rotate(-14 0 -60)"')}${E(0, -62, 33, 20, '#e9ebe0', 'transform="rotate(-14 0 -62)"')}${S('M-20 -56L-3 -73M22 -66L-1 -73', '#6d7b80', 1.6)}${E(-2, -73, 6, 3.600, '#c5ccc7')}</g></g>`)
    // somebody at the bench with a finger on the record
    + man(tx - 1, f, { f: 1, coat: '#f3ead0', open: '#1c4358', s: 2, hr: 0, hair: 'bun', a: 62, b: 40, ac: 'a-nod' })
    + table(tx + 8, ty, cw * 0.3, '#a9783c', h)
    + g('a-sway', E(tx + 8 + cw * 0.15, ty - 2, cw * 0.1, 3.600, '#8b5a12') + E(tx + 8 + cw * 0.15, ty - 3.400, cw * 0.1, 3.200, '#f0c35c') + E(tx + 8 + cw * 0.15, ty - 3.400, cw * 0.03, 1.100, '#fff1c0'), '--r:1deg;--t:3.600s')
    + R(tx + 8 + cw * 0.27, ty - 18, 3, 18, '#12304a')
    // the wire mesh is in front of everything
    + `<svg x="${x0}" y="10" width="${cw}" height="${f - 10}" viewBox="${x0} 10 ${cw} ${f - 10}">${mesh(1)}${mesh(-1)}</svg>`
    + P(`M${x0} ${f}V10H${x0 + cw}V${f}`, 'none', '#b86f41', 4)
}
export const shape1342: Shape = 'box'
/** wall, accent */
export const ink1342: [string, string] = ['#17405a', '#f0c35c']
export const note1342 = { en: 'Nothing goes out of this room by radio. Not even a thank-you.', 'pt-BR': 'Nada sai desta sala por rádio. Nem um obrigado.' }
export const hear1342 = 'maquina'

/** The cover: the record, cut into upright lines, with one of them in it. */
export const emblem1342: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  Fill('M0 0h400v440H0z', '#12304a') + Dot(200, 214, 178, '#8a5a12') + Dot(200, 214, 170, '#eba823')
  + Many(9, (i) => Ring(200, 214, 162 - i * 8, i % 2 ? '#c98413' : '#f6cf74', 4)) + Dot(200, 214, 84, l)
  // three legs, three arms, three beaks, drawn the way the record draws: only upright strokes
  + Many(17, (i) => {
    const p = -64 + i * 8
    const k = Math.abs(p)
    const v = k < 17 ? [-46, 30] : k < 34 ? [-22 + (k - 17) * 0.5, 2 + (k - 17) * 1.4] : k < 50 ? [-6 + (k - 34) * 1.2, 14 + (k - 34)] : null
    return Bar(`M${200 + p} ${214 - Math.sqrt(78 * 78 - p * p)}V${214 + Math.sqrt(78 * 78 - p * p)}`, '#e6d3a4', 1.8) + (v ? Bar(`M${200 + p} ${214 + v[0]}V${214 + v[1]}`, d, 6) : '')
  })
  + Line('M190 170L170 150M210 170L230 150M200 168V142', d, 9) + Line('M192 244L176 278M208 244L224 278M200 244V284', d, 7)
  + Move('translate(384 40)', Line('M0 0L-64 92', '#e6ebe4', 13) + Fill('M-84 84L-58 72L-40 108L-66 122z', a) + Dot(0, 0, 19, m) + Dot(0, 0, 9, l))
  + Oval(200, 214, 0, 0, d) + Many(6, (i) => Move(`translate(${50 + i * 60} 418) scale(1.150)`, `<path d="${glyph(31 + i)}" fill="none" stroke="#f6cf74" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`))]
