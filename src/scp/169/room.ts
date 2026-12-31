// SCP-169 away from its page: the map room in the building. Islands held in place by string, and a light table where
// photographs lose a piece. The cover already exists (emblems-loved-b.ts).
import { box, C, lamp, many, man, P, R, S, shade, table, type Draw, type Shape } from '../../views/rooms/art'

export const room169: Draw = (w, h) => {
  const f = h - 9
  const [mx, my, mw, mh] = [w * 0.07, h * 0.13, w * 0.46, h * 0.46]
  const isle = (x: number, y: number, r: number) => P(`M${x - r} ${y}q${r * 0.3} ${-r * 0.8} ${r} ${-r * 0.55}q${r} ${-r * 0.1} ${r} ${r * 0.5}q${-r * 0.6} ${r * 0.7} ${-r * 1.1} ${r * 0.45}q${-r * 0.8} ${r * 0.1} ${-r * 0.9} ${-r * 0.4}z`, '#8b9358')
  const pins = [[0.26, 0.55, 0.045], [0.44, 0.42, 0.035], [0.6, 0.52, 0.055], [0.78, 0.4, 0.04]].map(([a, b, r]) => [mx + mw * a, my + mh * b, Math.max(3, mw * r)])
  const tx = w * 0.62
  const tw = w * 0.3
  return box(w, h, '#dcdcc4', '#8c7a58', { dado: '#b9bd98' })
    // the wall map: a coast, some islands, and the string that keeps coming loose on the same side
    + R(mx - 3, my - 3, mw + 6, mh + 6, '#4a3a24') + R(mx, my, mw, mh, '#1c6f6a') + P(`M${mx} ${my}H${mx + mw * 0.2}Q${mx + mw * 0.12} ${my + mh * 0.4} ${mx + mw * 0.05} ${my + mh * 0.62}L${mx} ${my + mh * 0.5}z`, '#c9c28c')
    + many(3, (i) => R(mx, my + mh * (0.25 + i * 0.25), mw, 0.8, '#ffffff33')) + pins.map(([x, y, r]) => isle(x, y, r)).join('')
    + `<g class="a-sway" style="--r:1.2deg;--t:7s">${S(pins.map(([x, y], i) => (i ? `Q${(pins[i - 1][0] + x) / 2 + 3} ${Math.max(pins[i - 1][1], y) + 9} ${x} ${y}` : `M${x} ${y}`)).join(''), '#f6f1df', 1.3)}</g>` + pins.map(([x, y]) => C(x, y, 1.7, '#d4602f')).join('')
    + lamp(tx + tw / 2, h, { len: h * 0.26, c: '#d4602f' })
    + shade(tx + tw / 2, f, tw * 0.5) + table(tx, f - 26, tw, '#6d5a3a', h) + R(tx + 4, f - 29, tw - 8, 3.4, '#f4fbf0') + R(tx + tw * 0.2, f - 31, tw * 0.36, 2.2, '#1b1712') + S(`M${tx + tw * 0.68} ${f - 31}l9 -4M${tx + tw * 0.68} ${f - 34}l9 4`, '#cfd3cc', 1.6)
    + man(w * 0.55, f, { f: 1, coat: '#5b6a4a', legs: '#2c3b33', s: 1, hair: 'bun' })
}
export const shape169: Shape = 'box'
/** wall, accent */
export const ink169: [string, string] = ['#dcdcc4', '#1c6f6a']
export const note169 = { en: 'If you tighten the string on the map, write down the day.', 'pt-BR': 'Se apertar o barbante do mapa, anote o dia.' }
export const hear169 = 'papel'
