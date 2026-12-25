// SCP-343: the places. A corridor of the Site, and one room drawn three times over the same floor: the bare cell, the
// same cell with a fire in it, and what is there when the visitor looks up again. The man and his chair never move.
import type { Lang } from '../../i18n'
import { paint, type Face } from './scp343-face'

const P = (d: string, f = 'none', s = '', w = 0, o = 1) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`
const R = (x: number, y: number, w: number, h: number, f: string, r = 0, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`
const E = (x: number, y: number, a: number, b: number, f: string, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`
const X = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const T = (x: number, y: number, t: string, s: number, f: string, w = 600, more = '') => `<text x="${x}" y="${y}" font-family="'Sofia Sans',sans-serif" font-size="${s}" font-weight="${w}" fill="${f}" ${more}>${t}</text>`

/** Where he sits: the middle of his head. */
export const HIM = { x: 470, y: 350 }
/** The line where he meets the wall on the left, at the depth he walks to it. */
export const WALL = -19

const WOOD = '#6a3a22'
const DEEP = '#4a2616'
const GREEN = '#3f7060'
const RED = '#b5432c'
const BRASS = '#d9a441'
const NAVY = '#33486b'

const side = (f: string, line: string) => P('M40 -700H-900V1400L40 600z', f) + P('M40 -700V600L-900 1399', 'none', line, 3)

const cell = () => {
  const c = '#c3c9d0'
  return R(-900, -700, 2800, 1300, c) + X(6, (i) => R(40 + i * 200, -700, 3, 1300, '#aeb6bf')) + R(40, 330, 1900, 3, '#aeb6bf') + X(12, (i) => E(70 + i * 100, i % 2 ? 300 : 364, 4, 4, '#98a2ad')) + P('M-900 600H1900V1500H-900z', '#a3abb4') + side('#aab2bc', '#939daa') + P('M40 600H1900', 'none', '#8993a0', 4) + P('M40 330L-900 610', 'none', '#98a1ad', 3)
    + P('M470 600L470 1400M900 600L1300 1400M40 600', 'none', '#959eaa', 3) + P('M-200 1140H1900M-60 760H1900', 'none', '#959eaa', 3)
    + P('M250 -700V88', 'none', '#6d7680', 4) + E(250, 104, 15, 19, '#fff8dc') + E(250, 104, 62, 62, '#fff8dc', 0.3) + R(243, 76, 14, 14, '#5b636c')
}
const steel = () => E(470, 744, 118, 15, '#4d565f', 0.4) + P('M392 330V738M548 330V738M392 590H548', 'none', '#66727d', 11) + R(388, 400, 164, 120, '#7b8893', 10) + R(384, 584, 172, 20, '#7b8893', 6)

const fire = () => `<g class="gd-fire"><path d="M142 600Q128 548 158 512Q160 540 174 548Q170 500 200 470Q204 516 224 534Q234 520 232 502Q258 548 240 600z" fill="#e4572a"/><path d="M156 600Q146 566 168 540Q172 562 184 566Q184 530 202 508Q208 548 224 560Q236 580 226 600z" fill="#f59a34"/><path d="M174 600Q168 576 188 552Q194 574 204 572Q214 586 208 600z" fill="#ffe08a"/></g>`
const hearth = (tall: boolean) =>
  R(84, tall ? -700 : -700, 212, 1300, tall ? '#8f4a34' : '#7f4330') + X(tall ? 34 : 34, (i) => P(`M84 ${-420 + i * 24}H296`, 'none', '#6c3524', 1.6, 0.7)) + X(34, (i) => P(`M${i % 2 ? 126 : 104} ${-420 + i * 24}v24M${i % 2 ? 190 : 168} ${-420 + i * 24}v24M${i % 2 ? 254 : 232} ${-420 + i * 24}v24`, 'none', '#6c3524', 1.6, 0.7))
  + R(96, 420, 188, 180, WOOD) + R(120, 448, 140, 152, '#20100b') + P('M112 600Q112 520 190 520Q268 520 268 600z', '#ff8a3a', '', 0, 0.2) + P('M128 600h124l-10 -13h-104z', '#3a1f14') + P('M140 592L236 580M142 580L240 594', 'none', '#5a3220', 11)
  + R(72, 402, 236, 20, DEEP, 3) + R(78, 398, 224, 6, '#8a5030') + R(96, 430, 14, 170, DEEP) + R(270, 430, 14, 170, DEEP)
  // what he keeps on the mantel: a clock with no hurry, a jug, two candles
  + R(170, 358, 44, 42, DEEP, 6) + E(192, 378, 14, 14, '#f6ecd2') + P('M192 378V369M192 378L198 381', 'none', DEEP, 2) + P('M108 398q-6 -26 2 -34l-3 -10h18l-3 10q8 8 2 34z', '#5f8fb0') + R(246, 372, 7, 27, '#f6ecd2') + R(262, 378, 7, 21, '#f6ecd2') + R(243, 396, 29, 4, BRASS) + P('M249.500 370q-4 -7 0 -12q4 5 0 12zM265.500 376q-4 -7 0 -12q4 5 0 12z', '#ffd777')
  + P('M60 600H320L340 636H30z', '#8e8a86') + P('M30 636H340V646H30z', '#6d6a67')

const boards = (vx: number, vy: number, y: number, a: string, b: string) => R(-900, y, 2800, 1500 - y, a) + X(25, (i) => { const t = -1700 + i * 170; const at = (yy: number) => vx + ((t - vx) * (yy - vy)) / (1100 - vy); return P(`M${at(y).toFixed(0)} ${y}L${at(1500).toFixed(0)} 1500`, 'none', b, 2.4) })
const rug = (w: number, h: number) => E(440, 752, w, h, '#7d2a24') + E(440, 752, w - 14, h - 7, 'none') + `<ellipse cx="440" cy="752" rx="${w - 16}" ry="${h - 8}" fill="none" stroke="#e6b65c" stroke-width="3"/><ellipse cx="440" cy="752" rx="${w - 46}" ry="${h - 20}" fill="none" stroke="#e6b65c" stroke-width="1.600" stroke-dasharray="14 9"/>`

const parlour = () =>
  R(-900, -700, 2800, 1300, GREEN) + X(26, (i) => R(48 + i * 44, -700, 16, 1140, '#4a7d6c')) + R(-900, 440, 2800, 160, WOOD) + R(-900, 432, 2800, 10, '#8a5030') + X(14, (i) => R(312 + i * 96, 462, 74, 110, '#7a4529', 3) + P(`M${312 + i * 96} 572V462H${386 + i * 96}`, 'none', DEEP, 2.4)) + R(-900, 586, 2800, 14, DEEP)
  + boards(500, 120, 600, '#9a6238', '#7d4c2a')
  + P('M40 -700H-900V1400L40 600z', '#356053') + X(8, (i) => P(`M${28 - i * 34} -700V${440 + i * 16}`, 'none', '#3f6d5f', 11)) + P('M40 440V600L-900 1399V730z', '#5b301c') + P('M40 432L-900 712', 'none', '#8a5030', 9) + P('M40 592L-900 1388', 'none', DEEP, 14) + X(5, (i) => { const u = (n: number) => 22 - i * 64 - n * 46; const t = (q: number) => 462 + (40 - q) * 0.36; const b = (q: number) => 566 + (40 - q) * 0.78; return P(`M${u(0)} ${t(u(0))}L${u(1)} ${t(u(1))}V${b(u(1))}L${u(0)} ${b(u(0))}z`, '#6a3a22', DEEP, 2) })
  // a painting, and the window that a cell does not have
  + R(322, 168, 116, 88, BRASS, 2) + R(332, 178, 96, 68, '#9fc3c8') + P('M332 226Q356 206 380 220T428 212V246H332z', '#6f8f5a') + P('M396 218q-3 -20 6 -26q9 8 5 26z', '#3d5f3c') + E(352, 196, 7, 7, '#f7e2a2')
  + '<g transform="translate(0 104) scale(1 .8)">' + R(640, 120, 220, 330, '#e9dfc6', 3) + R(654, 134, 192, 302, '#a9cfe0') + P('M654 380Q720 340 846 372V436H654z', '#7ba06b') + P('M750 134V436M654 236H846', 'none', '#e9dfc6', 8) + P('M622 104H878V128H622z', DEEP) + P('M626 128Q660 300 618 470H676Q690 280 676 128zM874 128Q840 300 882 470H824Q810 280 824 128z', RED) + '</g>'

const PAL = ['#a8402e', '#d9b36a', '#2f6458', '#5e3a5c', '#e7dcc0', '#3f5c86', '#7f4a2a']
/** Bookcases: [x, y, width, height, shelves, where the colours start]. All the books of one colour are one path. */
const cases = (list: number[][]) => {
  const ink = PAL.map(() => '')
  let [back, wood] = ['', '']
  const box = (x: number, y: number, w: number, h: number) => `M${x} ${y.toFixed(1)}h${w}v${h.toFixed(1)}h${-w}z`
  for (const [x, y, w, h, rows, seed] of list) {
    const rh = h / rows
    back += box(x, y, w, h)
    wood += box(x - 4, y - 8, w + 8, 9)
    for (let r = 0; r < rows; r++) {
      let q = x + 4
      let i = r * 7 + seed
      while (q < x + w - 9) {
        const ww = 5 + ((i * 37) % 5)
        const hh = rh * (0.62 + ((i * 53) % 24) / 100)
        ink[(i * 5 + r) % 7] += box(q, y + (r + 1) * rh - 4 - hh, ww, hh)
        q += ww + ((i * 11) % 9 === 0 ? 7 : 1)
        i++
      }
      wood += box(x, y + (r + 1) * rh - 4, w, 4)
    }
  }
  return P(back, '#3a1d11') + ink.map((d, i) => P(d, PAL[i])).join('') + P(wood, WOOD)
}
const arch = (x: number, y: number, w: number, h: number) => P(`M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}z`, '#f1e4c4') + P(`M${x + 6} ${y + h}V${y + w / 2}A${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${x + w - 6} ${y + w / 2}V${y + h}z`, '#b5d9e6') + P(`M${x + 6} ${y + h - 26}Q${x + w / 2} ${y + h - 50} ${x + w - 6} ${y + h - 30}V${y + h}H${x + 6}z`, '#86ab74') + P(`M${x + w / 2} ${y}V${y + h}M${x} ${y + w / 2 + 10}H${x + w}M${x} ${y + h * 0.66}H${x + w}`, 'none', '#f1e4c4', 4)

/** The far wall is a long way off, and the furniture over there says how far. */
const hall = () =>
  R(-900, -700, 2800, 1230, '#5d8f7c') + X(9, (i) => arch(-586 + i * 232, -96, 104, 256))
  // upstairs
  + cases(Array.from({ length: 9 }, (_, i) => [-462 + i * 232, 60, 96, 122, 3, i])) + R(-900, 190, 2800, 12, WOOD) + R(-900, 144, 2800, 6, '#8a5030') + P(X(150, (i) => `M${-558 + i * 14} 150v40`), 'none', '#e9d8b0', 4)
  // downstairs
  + cases(Array.from({ length: 9 }, (_, i) => [-590 + i * 232, 262, 128, 256, 6, i + 3])) + X(9, (i) => R(-450 + i * 232, 252, 76, 266, '#4d7f6d') + P(`M${-436 + i * 232} 518V330a24 24 0 0 1 48 0V518z`, '#2c4f44'))
  + X(10, (i) => R(-606 + i * 232, -700, 14, 1218, '#f1e4c4') + R(-610 + i * 232, 186, 22, 18, '#e2cf9f'))
  // a ladder, and somebody's reading table, very small
  + P('M-20 518L-44 290M-4 518L-28 290' + Array.from({ length: 9 }, (_, i) => `M${-22 - i * 2.4} ${494 - i * 24}h17`).join(''), 'none', '#caa05a', 3.4)
  + X(2, (i) => `<g transform="translate(${[-470, 268][i]} 6)">${P('M352 512V474M416 512V474M344 472H424', 'none', '#6a3a22', 5) + P('M364 470v-8h22v8M396 470v-13', 'none', '#e9dfc6', 4) + P('M388 456h16l-4 -9h-8z', BRASS) + P('M326 512V462M326 490h16V512', 'none', RED, 6)}</g>`)
  + boards(250, 400, 518, '#a86c3e', '#8a5431') + R(-900, 512, 2800, 8, DEEP)
  + P('M-40 540H20L-120 1400H-900z', '#ffe9b8', '', 0, 0.16) + P('M330 540H410L760 1400H380z', '#ffe9b8', '', 0, 0.16) + P('M560 540H640L1400 1400H980z', '#ffe9b8', '', 0, 0.16)

const chair = () => E(470, 748, 150, 17, '#2a120a', 0.4) + P('M372 700l-10 44h16l12 -44zM568 700l10 44h-16l-12 -44z', DEEP) + P('M358 610V330Q354 246 420 240Q470 226 520 240Q586 246 582 330V610z', RED) + P('M376 600V338Q374 262 428 258Q470 248 512 258Q566 262 564 338V600z', '#c75338') + X(3, (i) => E(424 + i * 46, 288 + (i % 2) * 8, 4, 4, '#8a2c1c')) + P('M358 330Q340 350 346 420L372 470V300zM582 330Q600 350 594 420L568 470V300z', '#a03822')
const chairFront = () => P('M372 612H568V700H372z', '#a03822') + P('M330 556Q330 528 360 528Q390 528 390 556V706H334z', RED) + P('M610 556Q610 528 580 528Q550 528 550 556V706H606z', RED) + E(360, 552, 19, 17, '#c75338') + E(580, 552, 19, 17, '#c75338')

const burger = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M-26 -4Q-24 -30 0 -30Q24 -30 26 -4z', '#d98d3a') + P('M-29 -5q7 9 14 1q8 9 15 1q7 9 14 -1q6 7 15 -1v5h-58z', '#7fae4a') + R(-27, 2, 54, 9, '#6b3420', 4) + P('M-25 1h50l-9 8l-8 -6z', '#f3b93f') + P('M-26 11h52q0 13 -11 13h-30q-11 0 -11 -13z', '#e0a052') + P('M-10 -22l4 2M4 -25l4 1M14 -18l3 3M-1 -17l4 1', 'none', '#fbe3ae', 2.600)}</g>`
const skirt = (f: string) => P(`M${-78} 96Q-72 80 -26 74H26Q72 80 78 96L84 250H-84z`, f)

/** Sitting down, seen from the front. The lap goes behind the front of the chair. */
const seated = (o: Face) => `<g transform="translate(${HIM.x} ${HIM.y})">
  ${P('M-20 40H20V92H-20z', o.skin) + P('M-20 58Q0 78 20 58V74Q0 90 -20 76z', '#241008', '', 0, 0.18)}
  ${skirt(NAVY) + P('M-26 74L0 150L26 74L15 70L0 82L-15 70z', '#f6efe0') + P('M-26 74L-6 96L-15 128zM26 74L6 96L15 128z', '#fffaf0') + P('M0 150V250', 'none', '#26385a', 3) + X(3, (i) => E(7, 174 + i * 26, 3.600, 3.600, BRASS))}
</g>`
/** Drawn over the front of the chair: his knees, his arms and, later, his lunch. */
const arms = (o: Face) => `<g transform="translate(${HIM.x} ${HIM.y})">${P('M-76 232Q-40 220 0 232Q40 220 76 232L70 290H-70z', '#7d6a55') + P('M-72 262Q-42 240 -6 262L-12 384H-60zM72 262Q42 240 6 262L12 384H60z', '#8b7761') + P('M-64 268Q-40 254 -14 268M64 268Q40 254 14 268', 'none', '#9c8871', 4) + P('M-64 382h54v12h-62q-4 -10 8 -12zM64 382h-54v12h62q4 -10 -8 -12z', '#8a2c1c')}${P('M-74 98Q-104 120 -108 192L-92 214L-66 198L-58 140z', '#3c5379') + P('M74 98Q104 120 108 192L92 214L66 198L58 140z', '#3c5379') + P('M-108 190Q-114 200 -112 214Q-106 222 -98 214Q-90 222 -84 212L-84 196z', o.skin) + P('M108 190Q114 200 112 214Q106 222 98 214Q90 222 84 212L84 196z', o.skin)}<g class="gd-his">${burger(98, 176, 0.86) + P('M118 172Q124 184 114 196Q104 198 104 188Q114 186 112 174z', o.skin)}</g></g>`

/** On his feet, going to lunch. */
const standing = (o: Face) => `<g class="gd-legs">${P('M-44 236H-2L-8 470H-42z', '#7d6a55') + P('M-46 468h44v14h-52q-2 -12 8 -14z', '#8a2c1c')}</g><g class="gd-legs is-b">${P('M44 236H2L8 470H42z', '#8b7761') + P('M46 468h-44v14h52q2 -12 -8 -14z', '#8a2c1c')}</g>
  ${P('M-20 40H20V92H-20z', o.skin) + skirt(NAVY) + P('M-26 74L0 150L26 74L15 70L0 82L-15 70z', '#f6efe0') + P('M0 150V250', 'none', '#26385a', 3)}
  <g class="gd-down">${P('M-74 98Q-96 130 -94 232H-68L-58 140z', '#3c5379') + P('M74 98Q96 130 94 232H68L58 140z', '#3c5379') + P('M-94 230q0 24 13 24q13 0 13 -24zM94 230q0 24 -13 24q-13 0 -13 -24z', o.skin)}</g>
  <g class="gd-up">${P('M-74 98Q-100 130 -92 190L-46 186L-50 162L-62 156z', '#3c5379') + P('M74 98Q100 130 92 190L46 186L50 162L62 156z', '#3c5379') + burger(-38, 168, 0.9) + burger(38, 168, 0.9) + E(-46, 180, 12, 11, o.skin) + E(46, 180, 12, 11, o.skin)}</g>
  ${paint(o)}`

const table = () => E(300, 742, 50, 9, '#2a120a', 0.4) + P('M294 560h12V724h-12z', DEEP) + P('M270 740Q300 700 330 740', 'none', DEEP, 10) + E(300, 560, 52, 12, DEEP) + E(300, 555, 52, 12, '#8a5030') + E(300, 552, 34, 7, '#f6efe0')

/** Three sheets over one another, so that the fire and the man can move without the room being drawn again. */
export const inside = (o: Face, bite: string) => `<svg class="gd-in is-far" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="gd-r0">${cell()}</g><g class="gd-r1">${parlour()}${hearth(false)}${rug(300, 50)}</g><g class="gd-r2">${hall()}${hearth(true)}${rug(420, 66)}</g></svg>
<svg class="gd-in is-far" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="gd-r12">${fire()}</g></svg>
<svg class="gd-in" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="gd343c"><rect x="${WALL}" y="-700" width="2600" height="2400"/></clipPath></defs>
  <g aria-hidden="true"><g class="gd-r0">${steel()}</g><g class="gd-r12">${chair()}</g>
  <g class="gd-sit">${seated(o)}</g><g class="gd-r12">${chairFront()}</g><g class="gd-sit">${arms(o)}<g transform="translate(${HIM.x} ${HIM.y})"><g class="gd-head">${paint(o)}</g></g></g>
  <g clip-path="url(#gd343c)"><g class="gd-walk"><g class="gd-bob">${standing(o)}</g></g></g></g>
  <g class="gd-r12"><g aria-hidden="true">${table()}</g><g class="gd-bite" role="button" tabindex="0" aria-label="${bite}"><circle cx="300" cy="530" r="40" fill="transparent"/><g class="gd-b0">${burger(300, 528)}</g><g class="gd-b1"><clipPath id="gd343b"><path d="M260 480H304q-8 10 2 16q-8 10 4 16q-6 12 4 18V560H260z"/></clipPath><g clip-path="url(#gd343b)">${burger(300, 528)}</g></g><g class="gd-b2">${P('M290 551h6M304 549h5M312 552h4', 'none', '#c98a3e', 4)}</g></g></g>
</svg>`

const hand = (h: number, m: number) => {
  const p = (a: number, r: number) => `L${(470 + Math.sin(a) * r).toFixed(1)} ${(112 - Math.cos(a) * r).toFixed(1)}`
  return P(`M470 112${p(((h % 12) + m / 60) * (Math.PI / 6), 19)}`, 'none', '#22333c', 5) + P(`M470 112${p((m * Math.PI) / 30, 29)}`, 'none', '#22333c', 3.400)
}
/** The Site's own clock. It shows the hour the visitor came, before and after. */
export const clock = (d: Date) => E(470, 112, 44, 44, '#5d7480') + E(470, 112, 38, 38, '#fbfdfb') + X(12, (i) => { const a = (i * Math.PI) / 6; return P(`M${(470 + Math.sin(a) * 31).toFixed(1)} ${(112 - Math.cos(a) * 31).toFixed(1)}L${(470 + Math.sin(a) * 35).toFixed(1)} ${(112 - Math.cos(a) * 35).toFixed(1)}`, 'none', '#22333c', 2.400) }) + hand(d.getHours(), d.getMinutes())

export const outside = (L: Lang, now: Date) => {
  const t = L === 'en' ? ['I’ve left my post.', 'Go right in.', 'Nivaldo'] : ['Larguei o posto.', 'Pode entrar.', 'Nivaldo']
  return `<svg class="gd-out" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(-1400, -900, 3800, 1500, '#dbe4e4') + R(-1400, 420, 3800, 180, '#8fb0b8') + R(-1400, 414, 3800, 7, '#6f929c') + R(-1400, 588, 3800, 14, '#5d7480') + P('M-1400 602H2400V1700H-1400z', '#b4c1c2') + P('M-1400 602H2400V640H-1400z', '#9dacae') + X(16, (i) => P(`M${470 + (i - 8) * 130} 602L${470 + (i - 8) * 420} 1700`, 'none', '#a3b1b3', 3)) + P('M-1400 760H2400M-1400 1010H2400', 'none', '#a3b1b3', 3)
    + X(7, (i) => R(-1190 + i * 560, -420, 300, 18, '#fdfef8', 4)) + X(2, (i) => P(`M${[-150, 1090][i]} -900V600`, 'none', '#b9c7c8', 5))
    + clock(now)
    // the door: nothing on it locks
    + R(352, 192, 236, 410, '#5d7480', 4) + R(368, 208, 204, 394, '#7f9ba6') + R(376, 216, 188, 378, '#8daab4', 3) + `<g class="gd-ajar">${P('M376 216L396 226V584L376 594z', '#ffcf7d')}</g>` + R(534, 400, 12, 54, '#dfe8e8', 6) + E(470, 640, 150, 9, '#5f7073', 0.25)
    + `<g transform="rotate(-2 470 320)">${R(378, 262, 184, 116, '#fff6d8') + R(446, 252, 48, 20, '#e8d9a4', 0, 0.9) + t.map((q, i) => T(i === 2 ? 548 : 390, 298 + i * 28, q, 20.500, '#2c3d52', 600, `font-style="italic"${i === 2 ? ' text-anchor="end"' : ''}`)).join('')}</g>`
    + R(222, 268, 106, 92, '#22333c', 4) + T(275, 304, 'SCP-343', 23, '#ffffff', 800, 'text-anchor="middle"') + T(275, 340, L === 'en' ? '6.1 × 6.1 m' : '6,1 × 6,1 m', 18.500, '#cfe0e2', 600, 'text-anchor="middle"')
    // the guard's place, without the guard
    + E(672, 716, 82, 12, '#5f7073', 0.4) + P('M624 712V470M720 712V470M632 676V600M712 676V600', 'none', '#3b5562', 9) + R(620, 468, 104, 62, '#d06a45', 8) + P('M616 592H728L738 616H606z', '#d06a45') + `<g class="gd-cap">${P('M634 452Q640 430 672 430Q704 430 710 452Q714 464 704 466H640Q630 464 634 452z', '#2f4557') + P('M628 466Q672 452 716 466Q716 476 700 474Q672 466 644 474Q628 476 628 466z', '#22333c') + E(672, 446, 6, 6, BRASS)}</g>`
    + `<g class="gd-pad">${P('M626 596L716 588L724 602L632 611z', '#f7f0df') + P('M626 596L716 588L718 593L627 602z', '#38404a') + P('M640 592L704 578', 'none', '#e0a13a', 5) + P('M704 578l7 -2', 'none', '#2b2b2e', 4)}</g>`}</svg>`
}
