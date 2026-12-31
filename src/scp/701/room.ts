// SCP-701 for the rest of the site: its room at the Site and its cover. Whoever wires it only has to import these.
import { at, box, C, dk, E, g, glow, man, many, P, R, S, shade, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

const boots = (x: number, f: number, col: string, k = 1, turn = 1) => many(2, (i) => { const q = x + (i ? 6 : -6) * k; return P(`M${q - 3.4 * k} ${f}v${-20 * k}h${7 * k}v${14 * k}l${5 * turn * k} ${3 * k}v${3 * k}z`, i ? col : dk(col, 0.22)) })

/** A small stage and what is under it: boots above, and somebody with a book, a torch and a pencil below. */
export const room701: Draw = (w, h) => {
  const f = h - 9, y = h * 0.5, x = w * 0.46, bw = Math.min(w * 0.36, 96)
  return box(w, h, '#234b4e', '#4a2a1a') + R(0, 10, w, y - 10, '#2c625f') + many(Math.ceil(w / 34), (i) => R(i * 34 + 5, 18, 22, y - 34, '#1f4b4c', 0, 'opacity=".7"'))
    // robes and trousers, cut by the top of the opening
    + P(`M${w * 0.33 - 13} 10h26l5 ${y - 38}h-36z`, '#8e2036') + S(`M${w * 0.33 - 17} ${y - 30}h34`, '#e0b458', 2.4) + boots(w * 0.33, y, '#dc9a33', 1, 1) + R(w * 0.6 - 10, 10, 8, y - 30, '#39406f') + R(w * 0.6 + 2, 10, 8, y - 30, '#39406f') + boots(w * 0.6, y, '#1f7a56', 1, -1)
    + (w > 170 ? P(`M${w * 0.8 - 14} 10h22l6 ${y - 14}h-34z`, '#ece1c8') + P(`M${w * 0.8 - 10} ${y}l9 -5 1 5zM${w * 0.8 + 1} ${y}l9 -5 1 5z`, '#d3362b') : '')
    // the curtain, half drawn
    + many(3, (i) => P(`M${i * 11 - 2} 8h13q-3 ${y * 0.5} 0 ${y - 8}h-13q3 ${-y * 0.5} 0 ${8 - y}z`, i % 2 ? '#a81f34' : '#7d1427')) + many(3, (i) => P(`M${w - i * 11 + 2} 8h-13q3 ${y * 0.5} 0 ${y - 8}h13q-3 ${-y * 0.5} 0 ${8 - y}z`, i % 2 ? '#a81f34' : '#7d1427'))
    + R(0, y, w, 7, '#a9683a') + many(Math.ceil(w / 24), (i) => R(i * 24, y, 1.4, 7, '#6d3d20')) + R(0, y + 7, w, f - y - 7, '#2a1512')
    // the box under the boards
    + R(x - bw / 2, y - 2.5, bw, 5, '#3a1f14', 2) + R(x - bw / 2, y + 7, bw, f - y - 7, '#452619') + glow(x + 12, f - 22, 30, '#ffd27a')
    + shade(x, f, 17) + man(x - 5, f, { h: Math.min(48, (f - y - 8) * 1.05), sit: true, coat: '#39406f', s: 1, hr: 0, hair: 'curly', a: 62, hold: R(-3, -5, 17, 11, '#1f5a41', 1) + R(-1, -4, 13, 9, '#f3e6c9'), ac: 'ht', as: '--hr:-6deg' })
    + at(x + bw / 2 - 11, y + 17, C(0, 0, 5, '#e0b458') + C(0, 0, 1.800, '#7a5218'), 'hv')
    + (w > 150 ? g('sn', E(w * 0.13, y - 1, 5, 2, '#b7ad98') + E(w * 0.13 + 9, y - 1, 5, 2, '#b7ad98') + R(w * 0.13 - 3, y - 14, 5, 13, '#a89e8a') + R(w * 0.13 + 6, y - 14, 5, 13, '#a89e8a')) : '')
}

/** The cover: a slot of light, boots with their toes towards us, one bare pair among them, and an open book below. */
export const emblem701: Emblem = ['w', 'd', ({ d, l, a }) => {
  const boot = (x: number, f: string, top: string, k = 1) => G(`translate(${x} 236) scale(${k})`, p('M-34 0C-38 -22 -30 -34 -27 -46V-150H-3V-46C0 -34 5 -22 2 0zM6 0C3 -22 8 -34 11 -46V-150H35V-46C38 -34 46 -22 42 0z', f) + p('M-32 -150h34v26h-34zM6 -150h34v26h-34z', top) + e(-16, -7, 16, 10, 'rgba(255,240,200,.26)') + e(24, -7, 16, 10, 'rgba(255,240,200,.26)'))
  return p('M0 0h400v440H0z', d) + p('M22 60H378V262H22z', '#2f6b68') + p('M22 206H378V262H22z', '#b9743f') + s('M60 262L104 206M132 262L154 206M200 262V206M268 262L246 206M340 262L296 206', '#7d4622', 4)
    + boot(98, '#dc9a33', '#f3c25a') + boot(294, '#1f7a56', '#16583f') + G('translate(202 222)', p('M-22 0C-26 -14 -18 -24 -17 -36V-130H-3V-36C-2 -24 3 -14 0 0zM8 0C5 -14 10 -24 11 -36V-130H25V-36C26 -24 34 -14 30 0z', '#cfc6b2') + X(5, (i) => c(-20 + i * 4.6, -1, 3.4, '#cfc6b2') + c(10 + i * 4.6, -1, 3.4, '#cfc6b2')))
    + p('M0 0H400V66Q360 98 320 66Q280 98 240 66Q200 98 160 66Q120 98 80 66Q40 98 0 66z', a) + p('M0 262H400V288H0z', '#5a2f1a')
    + p('M200 330Q130 292 40 318V440H360V318Q270 292 200 330z', l) + s('M200 330V440', '#b59f77', 5) + s('M66 346q56 -14 112 6M66 372q56 -14 112 6M224 352q56 -20 112 -6', '#8b7a62', 6) + s('M222 384q10 -16 18 0t18 0 18 0 18 0 18 0 18 0M66 404q10 -14 18 0t18 0 18 0 18 0', '#4a4d5c', 6)
}]

export const ink701: [string, string] = ['#8e2036', '#ecdfc3']
