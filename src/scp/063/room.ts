// SCP-063 for the rest of the site: its bathroom in the building, and its cover. Everything leans towards the cup.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, many, P, R, S, shade, strip, type Draw, type Shape } from '../../views/rooms/art'
import { G, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

/** The toothbrush, bristles up, `u` to the unit, standing on y. */
const brush = (x: number, y: number, u: number) => at(x, y, `<g transform="scale(${u.toFixed(3)})">${R(-3.2, -46, 6.4, 46, '#a9d0ea', 3)}${P('M-1.600 -44h3.200l1 -14h-5.200z', '#a9d0ea')}${R(-4, -76, 8, 20, '#a9d0ea', 4)}${many(5, (i) => R(3.4, -75 + i * 3.8, 5.6, 3, i % 2 ? '#ffffff' : '#6ea8d2', 1))}${R(-1.8, -42, 1.4, 36, '#d3e9f6', 0.7)}</g>`)

export const room063: Draw = (w, h) => {
  const f = h - 9
  const k = Math.max(0.55, Math.min(1.15, h / 140))
  const x = w * 0.42
  const top = f - 40 * k
  const mw = Math.min(64 * k, w * 0.36)
  const [mx, my] = [x - mw / 2, Math.max(12, top - 74 * k)]
  const mh = top - my - 10 * k
  return box(w, h, '#a7cdbc', '#cfdcd2', { dado: '#94bdac' })
    + S(many(Math.ceil(w / 16), (i) => `M${i * 16} 5V${f}`) + many(Math.ceil(f / 16), (i) => `M0 ${8 + i * 16}H${w}`), '#d9e8dd', 1.3)
    + strip(w * 0.3, w * 0.24, h, '#fbfff0')
    // the way through, in strokes
    + R(mx - 4, my - 4, mw + 8, mh + 8, '#f6f4e8', 7) + R(mx, my, mw, mh, '#c3dde1', 4) + S(`M${mx + mw * 0.2} ${my + mh * 0.34}H${mx + mw * 0.78}M${mx + mw * 0.26} ${my + mh * 0.52}H${mx + mw * 0.84}M${mx + mw * 0.2} ${my + mh * 0.7}H${mx + mw * 0.7}`, '#8a4b38', 15 * k) + S(`M${mx + mw * 0.22} ${my + mh * 0.35}H${mx + mw * 0.77}M${mx + mw * 0.28} ${my + mh * 0.53}H${mx + mw * 0.82}M${mx + mw * 0.22} ${my + mh * 0.71}H${mx + mw * 0.68}`, '#f0b56c', 11 * k)
    + g('a-nod', C(mx + mw * 0.47, my + mh * 0.5, 7.4 * k, '#e6ae86') + P(`M${mx + mw * 0.47 - 6 * k} ${my + mh * 0.5 + 2.6 * k}q${6 * k} ${-3 * k} ${12 * k} 0q${-6 * k} ${3 * k} ${-12 * k} 0z`, '#a9a498') + C(mx + mw * 0.47 - 2.6 * k, my + mh * 0.48, 1 * k, '#17100c') + C(mx + mw * 0.47 + 2.6 * k, my + mh * 0.48, 1 * k, '#17100c'))
    // the sink
    + shade(x, f, 34 * k) + R(x - 5 * k, top + 12 * k, 10 * k, f - top - 12 * k, '#dfe8e3') + P(`M${x - 40 * k} ${top}H${x + 40 * k}Q${x + 38 * k} ${top + 17 * k} ${x + 16 * k} ${top + 18 * k}H${x - 16 * k}Q${x - 38 * k} ${top + 17 * k} ${x - 40 * k} ${top}z`, '#fbfcf7') + R(x - 42 * k, top - 3 * k, 84 * k, 5 * k, '#ffffff', 2)
    + S(`M${x} ${top - 3 * k}v${-7 * k}q0 ${-4 * k} ${-6 * k} ${-3 * k}`, '#8fa0a3', 2.6 * k)
    + g('hv', brush(x - 28 * k, top - 2 * k, 0.42 * k) + P(`M${x - 34 * k} ${top - 17 * k}h${12 * k}l${-1.4 * k} ${14 * k}h${-9.2 * k}z`, '#eaf3f3', '', 0, 'opacity=".86"'))
    + at(x + 30 * k, top - 3 * k, P(`M${-5 * k} ${-9 * k}h${10 * k}l${-1.4 * k} ${9 * k}h${-7.2 * k}z`, '#c26a45') + S(`M0 ${-9 * k}q${-2 * k} ${-8 * k} ${-6 * k} ${-13 * k}M0 ${-9 * k}q${2 * k} ${-7 * k} ${6 * k} ${-11 * k}`, '#3f8f5c', 3.4 * k))
    + (w > 150 ? R(w * 0.76, f - 96 * k, 34 * k, 96 * k, '#e9e4d2') + P(`M${w * 0.76 + 3 * k} ${f - 91 * k}l${28 * k} ${-1.6 * k}l${-2.4 * k} ${46 * k}l${2.4 * k} ${46.6 * k}h${-27 * k}l${-1.600 * k} ${-52 * k}z`, '#d2ab78') + C(w * 0.76 + 26 * k, f - 45 * k, 2 * k, '#8a6b3e') : '')
    + E(x - 28 * k, top - 1.6 * k, 8 * k, 1 * k, '#94bdac')
}
export const ink063: [string, string] = ['#a7cdbc', '#1f3f77']
export const shape063: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note063: Text = { en: 'Brushed today? If you cannot remember, look at the tiles.', 'pt-BR': 'Já escovou hoje? Se não lembrar, olhe os azulejos.' }
export const hear063 = 'agua'

/** The cover: one stroke through tile, brick and night, and the brush that is still making it. */
export const emblem063: Emblem = ['m', 'l', ({ w, l }) => {
  const tile = (x: number, y: number, i: number) => r(x, y, 62, 62, ['#a9d1c0', '#9cc7b5', '#b4d8c8'][i % 3])
  const zig = 'M92 116H300L104 214H296L120 306'
  return r(0, 0, 400, 440, '#e7f0e6') + X(42, (i) => tile(-22 + (i % 7) * 66, -20 + Math.floor(i / 7) * 66, i * 5 + Math.floor(i / 7)))
    + s(zig, '#1f4a44', 92) + G('translate(0 -7)', s(zig, '#a9523a', 84)) + s(zig, '#7f3a29', 66) + G('translate(0 5)', s(zig, '#f3b765', 58))
    + G('translate(134 300) rotate(-34)', X(7, (i) => r(-33, -52 + i * 15, 66, 11, i % 2 ? '#ffffff' : '#5e9fce', 5)) + p('M-20 -40Q-20 -64 0 -64Q20 -64 20 -40V46Q20 64 11 78Q9 92 12 108Q22 124 22 146V330H-22V146Q-22 124 -12 108Q-9 92 -11 78Q-20 64 -20 46z', '#a9d0ea') + p('M-13 -40Q-13 -56 -3 -58V48Q-3 66 -8 76Q-13 60 -13 46zM-15 148V330H-6V134Q-13 138 -15 148z', '#dceef8') + p('M12 108Q22 124 22 146V330H11V146Q12 124 12 108z', '#78abcf') + X(3, (i) => r(-1, 152 + i * 40, 6, 27, '#1f3f77')))
    + p('M0 440H400V600H0z', w) + r(0, 436, 400, 7, l)
}]
