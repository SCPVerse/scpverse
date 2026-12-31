// SCP-066 for the rest of the site: its room in the building and its cover. On both, the scissors have not been used yet.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, lamp, man, P, R, S, shade, table, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const ENDS = ['#8c2f45', '#c8562c', '#d79e2b', '#5c8f3c', '#1f8f8c', '#3f70bd', '#8d57b8']
/** The wool itself: windings that go three ways, a ribbon and a braid. */
const yarn = (x: number, y: number, q: number) => at(x, y, `<g transform="scale(${(q / 20).toFixed(3)})">${C(0, 0, 20, '#6a3d90')}${S('M-18 -7Q0 -22 18 -7M-20 0Q0 -15 20 0M-18 8Q0 -8 19 7M-13 15Q0 1 14 14', '#8d57b8', 2.6)}${S('M-8 -18Q-20 0 -6 19M0 -20Q-11 0 2 20M8 -18Q-1 0 10 17', '#4a2768', 2)}${S('M-17 9Q-2 -4 13 -15', '#d8a03c', 4.2)}${S('M-10 -17Q8 -4 17 10', '#96c8dc', 3)}</g>`)
/** A bench, the little safe-deposit box open on it, seven coloured ends, music paper on the wall. */
export const room066: Draw = (w, h) => {
  const f = h - 9
  const tw = w * 0.62
  const tx = w * 0.12
  const ty = f - h * 0.3
  const bw = Math.min(tw * 0.5, h * 0.42)
  const bh = bw * 0.3
  const bx = tx + tw * 0.42 - bw / 2
  const q = bw * 0.26
  const cx = bx + bw / 2
  const pw = Math.min(w * 0.24, 60)
  const staff = (x: number, y: number) => S([0, 1, 2, 3, 4].map((i) => `M${x} ${y + i * 2.6}h${pw - 10}`).join(''), '#8d7f98', 0.7) + [4, 4, 5, 4, 0, 6].map((n, i) => C(x + 5 + i * ((pw - 18) / 5), y + 12 - n * 1.6, 2, ENDS[n])).join('')
  return box(w, h, '#e9d6b4', '#a8743f', { dado: '#7a5a92' }) + lamp(cx, h, { c: '#6a3d90' })
    + R(w * 0.7, h * 0.16, pw, pw * 0.98, '#fffaf0', 0, 'transform="rotate(2 ' + (w * 0.7).toFixed(0) + ' ' + (h * 0.16).toFixed(0) + ')"') + staff(w * 0.7 + 5, h * 0.16 + 7) + (pw > 46 ? staff(w * 0.7 + 5, h * 0.16 + 25) : '')
    // the lid stands behind the ball
    + shade(w * 0.42, f, tw * 0.5) + table(tx, ty, tw, '#d2a466', h) + R(bx - 1, ty - bh - bw * 0.36, bw + 2, bw * 0.4, '#8f877a', 2) + R(bx + 3, ty - bh - bw * 0.36 + 3, bw - 6, bw * 0.36, '#2f6b52')
    + g('a-breathe', yarn(cx, ty - bh - q * 0.32, q)) + R(bx, ty - bh, bw, bh, '#b1a898', 2) + R(bx, ty - bh, bw, 2.4, '#ddd6c8')
    + ENDS.map((c1, i) => { const x = cx + (i - 3) * bw * 0.125; const x1 = cx + (i - 3) * bw * 0.17; return g('a-nod', S(`M${x.toFixed(1)} ${(ty - bh + 1).toFixed(1)}Q${x.toFixed(1)} ${(ty - 2).toFixed(1)} ${x1.toFixed(1)} ${(ty + 9 + (i % 3) * 4).toFixed(1)}`, c1, 3.6 - i * 0.32), `--t:${2.4 + i * 0.3}s`) }).join('')
    // one tray at the far end, and nobody has picked anything up
    + (w > 150 ? E(tx + tw * 0.86, ty - 1.500, tw * 0.1, 3, '#cfd6d6') + S(`M${tx + tw * 0.79} ${ty - 4}l${tw * 0.12} -2M${tx + tw * 0.79} ${ty - 6}l${tw * 0.12} 3`, '#6d7476', 1.8) + C(tx + tw * 0.785, ty - 3, 2.4, 'none', 'stroke="#2e3440" stroke-width="1.6"') + C(tx + tw * 0.785, ty - 7, 2.4, 'none', 'stroke="#2e3440" stroke-width="1.6"') : '')
    + (w > 130 ? man(w * 0.86, f, { hair: 'bun', hr: 1, s: 2, coat: '#fbf3df', legs: '#4a2768', a: 60, hold: P('M-4 -6h9v11h-9z', '#fffaf0', dk('#fffaf0', 0.3), 0.8) }) : '')
}
export const ink066: [string, string] = ['#e9d6b4', '#6a3d90']
export const shape066: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note066: Text = { en: 'Nothing sharp past this point, please. It asked.', 'pt-BR': 'Nada de ponta fina daqui para dentro, por favor. Foi ele que pediu.' }
export const hear066 = 'tecido'

/** The cover: seven ends hanging out of the box, and a pair of scissors that has just come into the picture. */
export const emblem066: Emblem = ['w', 'l', ({ w }) => {
  const line = (d: string, col: string, k: number, dash = '') => s(d, col, k, dash)
  return p('M0 0h400v440H0z', '#e4c795') + X(6, (i) => s(`M0 ${40 + i * 74}Q200 ${28 + i * 74 + (i % 2) * 22} 400 ${44 + i * 74}`, '#cfa869', 5))
    + p('M52 44H348L336 206H64z', '#8f877a') + p('M70 60H330L320 206H80z', '#2f6b52')
    + c(200, 188, 116, '#4a2768') + c(196, 183, 110, '#7a4aa0')
    + line('M94 150Q190 70 300 140M88 186Q190 98 306 172M92 222Q190 130 308 206', '#a57cc6', 11) + line('M94 150Q190 70 300 140M88 186Q190 98 306 172M92 222Q190 130 308 206', '#5a3180', 3, 'stroke-dasharray="4 8"')
    + line('M140 92Q100 180 138 276M178 76Q134 176 176 288M218 76Q180 170 218 290', '#6a3d90', 11) + line('M140 92Q100 180 138 276M178 76Q134 176 176 288M218 76Q180 170 218 290', '#b48cd2', 2.6, 'stroke-dasharray="4 8"')
    + line('M104 246Q190 190 286 108', '#96661a', 27) + line('M104 246Q190 190 286 108', '#d8a03c', 21) + line('M252 88Q296 170 280 254', '#4f8aa2', 19) + line('M252 88Q296 170 280 254', '#96c8dc', 14)
    + r(44, 236, 312, 82, '#b1a898', 6) + r(44, 236, 312, 9, '#ddd6c8') + c(62, 300, 5, '#6f6759') + c(338, 300, 5, '#6f6759') + c(62, 260, 5, '#6f6759') + c(338, 260, 5, '#6f6759')
    + ENDS.map((col, i) => {
      const x = 80 + i * 40
      const y = [404, 420, 398, 424, 402, 418, 400][i]
      const k = 20 - i * 2
      const d = `M${x} 232Q${x - 6} 300 ${x + (i - 3) * 5} ${y}`
      return line(d, col, k) + line(d, '#fff6e0', 2.4, `opacity=".5" stroke-dasharray="3 ${9 - i * 0.6}"`) + e(x + (i - 3) * 5, y + 2, k * 0.8, k * 0.6, col)
    }).join('')
    + G('translate(462 352) rotate(90)', [-1, 1].map((q) => G(`rotate(${q * 13})`, p(`M${-q * 9} 0C${q * 12} 40 ${q * 14} 96 ${q * 2} 158C${-q * 6} 100 ${-q * 9} 50 ${-q * 9} 0z`, q > 0 ? '#eef1ef' : '#c3cbcb') + s(`M${-q * 8} 6C${-q * 8} 54 ${-q * 5} 104 ${q * 2} 156`, '#5d666b', 3))).join(''))
    + p('M0 440h400v160H0z', w)
}]
