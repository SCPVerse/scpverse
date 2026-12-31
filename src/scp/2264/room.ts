// SCP-2264 for the rest of the site: its stretch of corridor in the building. Blue stone, an iron door left ajar, and behind it
// a yellow that belongs to no lamp. Its cover is the one that already stands in emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, C, g, many, P, R, S, type Draw, type Shape } from '../../views/rooms/art'

const [INK, BONE, SUN, RED] = ['#15100d', '#f4ead2', '#f0bd1e', '#c5281c']
const star = (x: number, y: number, r: number) => P(`M${many(10, (i) => `${i ? 'L' : ''}${(x + Math.cos(i * 0.628) * (i % 2 ? r * 0.35 : r)).toFixed(1)} ${(y + Math.sin(i * 0.628) * (i % 2 ? r * 0.35 : r)).toFixed(1)}`)}z`, INK)

export const room2264: Draw = (w, h) => {
  const f = h - 9
  const dw = Math.min(w * 0.42, h * 0.52)
  const x = w * 0.56 - dw / 2
  const top = Math.max(14, f - dw * 1.75)
  const r = dw / 2
  const arch = (o: number) => `M${x - o} ${f}V${top + r}A${r + o} ${r + o} 0 0 1 ${x + dw + o} ${top + r}V${f}z`
  const row = Math.max(11, h * 0.105)
  const tx = Math.max(4, x - Math.min(46, w * 0.24) - 12)
  const tw = Math.min(42, w * 0.22)
  const ty = f - Math.min(26, h * 0.2)
  const vr = Math.min(9.5, h * 0.075)
  return R(0, 0, w, h, '#7d97a4') + many(Math.ceil(h / row), (j) => many(Math.ceil(w / (row * 2)) + 1, (i) => R(i * row * 2 - (j % 2) * row, j * row, row * 2, row, (i + j * 3) % 4 ? '#7d97a4' : '#8aa3af', 0, 'stroke="#5a7484" stroke-width="1.4"')))
    + P(arch(dw * 0.12), '#a9bcc5', '#42596a', 1.6) + P(arch(0), SUN)
    + star(x + dw * 0.4, top + r * 0.6, dw * 0.045) + star(x + dw * 0.3, top + r * 1.3, dw * 0.029) + star(x + dw * 0.48, top + r * 1.7, dw * 0.037) + star(x + dw * 0.22, top + r * 0.95, dw * 0.021)
    // somebody goes by on the other side, and back
    + g('ht', at(x + dw * 0.27, f, `<g transform="scale(${Math.max(1, dw / 84).toFixed(2)})">${P('M0 -30Q3 -30 3 -26Q7 -12 8 0H-8Q-7 -12 -3 -26Q-3 -30 0 -30z', RED, INK, 1.4) + C(0, -33, 4.4, BONE, `stroke="${INK}" stroke-width="1.2"`) + C(-1.6, -33.4, 0.9, INK) + C(1.6, -33.4, 0.9, INK)}</g>`), '--hx:-9px')
    // the leaf that is still shut, with the face that looks this way
    + P(`M${x + dw * 0.52} ${f}V${top + 0.4}A${r} ${r} 0 0 1 ${x + dw} ${top + r}V${f}z`, '#2b3a44', '#1c272e', 1.6)
    + at(x + dw * 0.54, f - dw * 0.95, `<g transform="scale(${(dw / 215).toFixed(3)})">${P('M0 0C20 -12 48 -6 58 14C63 24 62 32 64 38Q72 49 76 56Q76 60 67 60Q71 67 66 69Q71 74 65 79C67 88 60 94 46 91C42 100 44 110 60 122H0z', '#40535f', '#8fa6b2', 3)}${C(48, 40, 3.4, '#c6d6de')}${S('M38 30Q50 24 60 30M65 69L53 67', '#8fa6b2', 3)}</g>`)
    + [INK, BONE, SUN, RED].map((c, i) => { const a = Math.PI * (1.23 + i * 0.18); return C(x + r + Math.cos(a) * r * 1.12, top + r + Math.sin(a) * r * 1.12, dw * 0.045, c, 'stroke="#2d404c" stroke-width="1.2"') }).join('')
    + P(`M${x} ${f}H${x + dw * 0.52}L${x + dw * 0.4} ${h}H${x - dw * 0.3}z`, SUN, '', 0, 'opacity=".55"') + R(0, f, x - dw * 0.3, 9, '#55707f') + R(x + dw * 0.52, f, w, 9, '#55707f')
    // the vessel, on a table
    + R(tx, ty, tw, 4, '#6a4a35') + R(tx + 3, ty + 4, 3, f - ty - 4, '#4d3425') + R(tx + tw - 6, ty + 4, 3, f - ty - 4, '#4d3425')
    + at(tx + tw / 2, ty - vr, R(-vr * 0.28, -vr * 1.8, vr * 0.56, vr, '#c4dbe3', 0, 'stroke="#24323b" stroke-width="1.2"') + C(0, 0, vr, '#c4dbe3', 'stroke="#24323b" stroke-width="1.4"') + P(`M${-vr * 0.93} ${-vr * 0.2}A${vr * 0.95} ${vr * 0.95} 0 0 0 ${vr * 0.93} ${-vr * 0.2}z`, RED))
}
export const ink2264: [string, string] = ['#7d97a4', '#15100d']
export const shape2264: Shape = 'vault'
/** Taped beside the door, in the corridor. */
export const note2264: Text = { en: 'One month on this post, and not a day more. If you ask for another, you have already answered.', 'pt-BR': 'Um mês neste posto, e nem um dia a mais. Se você pedir outro, já respondeu.' }
export const hear2264 = 'porta-pesada'
