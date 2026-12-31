// SCP-085 seen from elsewhere: her cover, her room in the Site cut open, and the colours of the door.
import { C, G, P as Q, R as B, S as L, type Emblem } from '../../ui/cover-ink'
import { at, box, C as c, clock, g, K, lamp, lt, man, many, P, paper, R, S, shade, table, type Draw } from '../../views/rooms/art'

/** She sits on the first line somebody drew for her, and the red pencil is still at it. */
export const emblem085: Emblem = ['w', 'l', ({ d, l, m }) =>
  Q('M0 0h400v440H0z', m) + G('rotate(-4 200 220)', B(30, 34, 346, 400, d) + B(24, 40, 346, 400, l) + B(24, 28, 346, 16, d)) +
  L('M20 352Q90 318 160 340T300 330L330 324', '#d23a26', 13) +
  // the ponytail, the head, the hair
  Q('M176 118Q136 118 132 170Q130 214 112 236Q160 232 168 186Q172 158 190 144z', d) + C(212, 138, 40, l) + L('M212 98a40 40 0 1 1 -0.1 0', d, 7) + Q('M174 144Q168 90 216 92Q256 94 254 132Q228 128 214 114Q200 138 174 144z', d) + C(222, 146, 4.5, d) + C(242, 143, 4, d) + L('M226 163q8 6 16 -1', d, 4.5) + C(178, 122, 7, l) +
  // the dress, the arms round nothing, the legs over the edge
  L('M204 178l-3 14', d, 6) + Q('M178 196Q200 186 226 196L228 262L300 300L296 340L190 336Q166 320 172 262z', l) + L('M178 196Q200 186 226 196L228 258L300 296Q304 320 296 340L190 336Q166 320 172 262z', d, 7) + L('M174 262h54M214 280l58 34M200 284l30 36', d, 5) +
  L('M180 200Q150 240 158 312M226 200Q254 226 262 286', d, 7) + L('M284 338l4 62M262 338l-2 58', d, 7) + L('M284 402h22M258 398h22', d, 10) +
  G('translate(330 322) rotate(34)', B(-13, -150, 26, 118, '#d23a26') + Q('M-13 -32h26L0 0z', '#f0d9a0') + Q('M-5 -12h10L0 0z', '#d23a26') + B(-13, -164, 26, 16, d))]

export const wall085 = '#aab552'
export const accent085 = '#d23a26'
/** Ruth at the desk, the pad under the lamp, a mask on the wall and the box where every scrap of paper ends. */
export const room085: Draw = (w, h) => {
  const f = h - 9
  const ty = f - 30
  const x = w * 0.42
  const pw = Math.min(74, w * 0.36)
  const ph = Math.min(h * 0.46, pw * 0.74)
  // the pad stands up at the back of the desk so that it can be seen from here
  return box(w, h, wall085, '#4a5020', { dado: '#98a345' }) + lamp(x, h, { len: 6, c: '#1d1a10' }) +
    // oxygen, in case of fire
    R(w * 0.8, 20, 17, 26, '#d23a26', 2) + P(`M${w * 0.8 + 3} 27h11l-2 9h-7z`, '#f6efe0') + S(`M${w * 0.8 + 8} 36q-7 8 2 14`, '#1d1a10', 2) + clock(w * 0.12, 24, 9) +
    table(w * 0.1, ty, w * 0.62, '#6b4a2a', h) +
    at(x - pw / 2, ty - ph, R(3, 3, pw, ph, '#1d1a10') + R(0, 0, pw, ph, '#fffefb') + R(0, -3, pw, 4, K) + S(`M4 ${ph - 9}q${pw * 0.25} -6 ${pw * 0.5} -2t${pw * 0.42} -1`, accent085, 2) +
      g('a-pace', at(pw * 0.5, ph - 11, `<g transform="scale(${((ph * 0.62) / 60).toFixed(2)})">${S('M-3 -20L-6 0M3 -20L6 0', K, 2.4)}${P('M-4 -40h8l5 22h-18z', '#fffefb', K, 2.4)}${S('M-4 -39l-7 12M4 -39l8 11', K, 2.4)}${c(0, -48, 6.4, '#fffefb', `stroke="${K}" stroke-width="2.4"`)}${P('M-6 -48q0-8 7-7 6 1 6 6-6 0-13 1z', K)}${P('M-5 -51q-9 2-8 14 5-4 9-11z', K)}</g>`), `--x:${(pw * 0.2).toFixed(0)}px;--t:9s`)) +
    S(`M${w * 0.15} ${ty - 2}l16 -3`, accent085, 3) + paper(w * 0.62, ty - 3, 12, 8, -8, lt(wall085, 0.7)) +
    // the incinerator bin
    R(w * 0.03, f - 21, 17, 21, '#5b5f5a', 1) + R(w * 0.02, f - 24, 21, 4, '#2f332e', 1) + many(3, (i) => S(`M${w * 0.03 + 4 + i * 4.5} ${f - 16}v11`, '#ff9a3c', 1.6)) +
    shade(w * 0.84, f, 15) + man(w * 0.84, f, { f: -1, coat: '#fdfbf2', open: '#7d3f4c', s: 3, hr: 3, hair: 'bun', a: 52, ac: 'ht', as: '--hr:-12deg' })
}
