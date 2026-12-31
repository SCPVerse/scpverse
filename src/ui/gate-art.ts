// The gatehouse, drawn (30/12/2026, TE1: the owner asked for the first screens to be as good as the ten doors and the Site).
// Everything comes from the kit of the Site (src/views/rooms/art.ts): no outline, light from the left, things one could touch.
// It is the same place as the Site: the same snow, the same pines, and the Site itself on the hill, with the globe on its roof.
// The numbers other files need (the door the picture goes through, the hinge of the barrier, the crop of a phone) are said here.
import { at, C, clock, dk, E, g, lt, many, mug, n1, P, R, S, steam } from '../views/rooms/art'
import { emblem } from './place-signs'
import { standing } from './intern'

/** Where the picture goes in, where the barrier turns, and what a phone shows. */
export const DOOR = { x: 1232, y: 560, w: 26, h: 35 }
export const HINGE = '736 654'
export const PHONE = '806 236 570 524'

/** A pine: three skirts, snow on the side of the light. */
const pine = (x: number, y: number, h: number, c = '#23473f', snow = 1) => {
  const w = h * 0.24
  return R(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.13, '#4a2c1e') + many(4, (i) => {
    const b = y - h * (0.08 + i * 0.2), t = b - h * 0.34, k = w * (1 - i * 0.2)
    return P(`M${n1(x)} ${n1(t)}L${n1(x + k)} ${n1(b)}Q${n1(x)} ${n1(b + h * 0.03)} ${n1(x - k)} ${n1(b)}z`, c) + P(`M${n1(x)} ${n1(t)}L${n1(x + k)} ${n1(b)}L${n1(x + k * 0.1)} ${n1(b + h * 0.012)}z`, dk(c, 0.28)) + (snow ? P(`M${n1(x)} ${n1(t)}L${n1(x - k * 0.62)} ${n1(b - h * 0.13)}Q${n1(x - k * 0.3)} ${n1(b - h * 0.16)} ${n1(x - k * 0.12)} ${n1(b - h * 0.12)}z`, '#f4efe9', '', 0, 'opacity=".92"') : '')
  })
}
/** The Site on its hill, far off: the dome over the globe, its two wings and the road that climbs to it. */
const site = P('M566 746q6-40 70-58t52-46-4-54l20-4q26 34 2 66-18 22-32 36-24 22 26 60z', '#6b4437') + P('M620 742q10-30 48-46t40-40 0-70h6q22 38-2 70-16 20-44 36-34 20-34 50z', '#c08a60', '', 0, 'opacity=".45"') + `<g transform="translate(112 154) scale(.78)">${R(700, 520, 5, 34, '#8a5552')}${P('M664 556v-56h44v56z', '#a56a62')}${P('M768 556v-62h52v62z', '#a56a62')}${P('M806 494h14v62h-14z', '#8a5552')}${P('M700 556v-84q0-36 38-36t38 36v84z', '#96605a')}${P('M752 438q24 6 24 34v84h-16v-84q0-24-8-34z', '#7f4c4c')}${P('M712 500v-28q0-25 26-25t26 25v28z', '#54303a')}${P('M660 502q24-8 52-2v-6h-52zM764 497q28-8 60-2v-7h-60zM702 460q8-28 36-28t36 28q-14-16-36-16t-36 16z', '#fbeee4')}${S('M790 488v-26M784 468h12', '#7f4c4c', 2.500)}</g>`
const siteLit = `<g transform="translate(112 154) scale(.78)">${C(738, 474, 16, '#ffb84d')}${P('M725 468q9-7 15 0t11 4M727 481q11-5 22 2', 'none', '#a8571e', 2.6)}${R(728, 530, 20, 26, '#ffcf7a')}${many(4, (i) => R(671 + i * 8, 512, 5, 7, '#ffd88a') + R(671 + i * 8, 528, 5, 7, i === 2 ? '#8a5552' : '#ffd88a'))}${many(4, (i) => R(775 + i * 8, 506, 5, 7, i === 1 ? '#8a5552' : '#ffd88a') + R(775 + i * 8, 522, 5, 7, '#ffd88a') + R(775 + i * 8, 538, 5, 7, i === 3 ? '#8a5552' : '#ffd88a'))}</g>`

/** The eye in the hill, his shadow on the wall behind him, the intern, and the barrier. */
const eye = '<g class="g-eye" data-g="hill" transform="translate(604 612)"><path d="M-60-44h120v88H-60z" fill="none" pointer-events="all"/><g class="g-lid"><path d="M-34 0q34-32 68 0-34 32-68 0z" fill="#fff3da"/><circle class="g-pup" r="12" fill="#26150f"/></g></g>'
const man = `<g class="g-sh" fill="#6d3d22"><ellipse cx="1064" cy="544" rx="73" ry="68"/><path d="M1012 598h104l24 60h-150z"/></g><g data-g="man">${standing(1036, 788, 322, {}, 'g-in')}</g>`

const X0 = 868, X1 = 1322, EAVE = 398, BASE = 744
/** Clapboard: one plank after another, the lower edge of each in shade, a nail here and there. */
const planks = (x: number, y: number, w: number, h: number, c: string, k = 21) => R(x, y, w, h, c) + many(h / k, (i) => R(x, y + (i + 1) * k - 3, w, 3, dk(c, 0.14)) + (i % 3 === 1 ? C(x + 9, y + i * k + 10, 1.5, dk(c, 0.3)) + C(x + w - 9, y + i * k + 10, 1.5, dk(c, 0.3)) : ''))
const roof = () => {
  const rows = 6, y0 = 272, h = (EAVE - y0) / rows, c = '#246072'
  const left = (y: number) => 878 - ((y - y0) / (EAVE - y0)) * 44, right = (y: number) => 1312 + ((y - y0) / (EAVE - y0)) * 48
  return P(`M878 ${y0}H1312L1360 ${EAVE}H834z`, dk(c, 0.3)) + many(rows, (r) => {
    const y = y0 + r * h, a = left(y + h), b = right(y + h), k = 27
    return many((b - a) / k + 1, (i) => { const x = a + i * k - (r % 2) * 13; const l = Math.max(a, x), z = Math.min(b, x + k - 1.5); return z - l < 3 ? '' : P(`M${n1(l)} ${n1(y)}H${n1(z)}V${n1(y + h - 7)}Q${n1((l + z) / 2)} ${n1(y + h + 3)} ${n1(l)} ${n1(y + h - 7)}z`, x > 1236 ? dk(c, 0.24) : (i * 7 + r * 3) % 11 === 4 ? lt(c, 0.1) : (i * 5 + r) % 9 === 2 ? dk(c, 0.1) : c) })
  }) + P(`M872 ${y0 - 7}q8-9 22-7h398q20-1 26 9l4 12q-14 9-30 3-18-6-34 4-20 10-42 0-26-10-52 2-22 10-46 0-24-8-44 4-24 12-50 0-20-10-42 2-24 10-48-2-22-8-40 4-18 6-26-4z`, '#fbf6ef') + P(`M1240 ${y0 - 14}h52q20-1 26 9l4 12q-14 9-30 3-18-6-34 4-10 5-18 5z`, '#d9d3d6')
}
const chimney = P('M1236 292v-86h52v96z', '#a4513a') + P('M1272 206h16v96l-16-3z', '#7f3b2b') + many(8, (i) => R(1236 + (i % 2) * 14 + 4, 214 + i * 10, 14, 4.500, '#bf6a4e')) + R(1230, 196, 64, 14, '#8a4633') + R(1230, 190, 64, 8, '#fbf6ef', 3) + g('g-sm', many(4, (i) => at(1262, 178, C(0, 0, 11 + i * 3, '#fff6ee', 'opacity=".55"'), 'g-puff', `--l:-${i * 1.7}s`)))
const sign = g('', S('M960 392V376M1202 392V376', '#2c2320', 7) + R(926, 318, 310, 62, '#173b48', 9) + R(922, 313, 310, 62, '#fff3da', 9) + R(929, 320, 296, 48, 'none', 5, 'stroke="#246072" stroke-width="3.500"') + [[937, 328], [1217, 328], [937, 360], [1217, 360]].map(([a, b]) => C(a, b, 2.600, '#8d99a3')).join('') + P('M922 366q150 14 310 0v2q0 7-9 7H931q-9 0-9-7z', '#e2cda4') + '<text x="1077" y="355" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="32" letter-spacing=".5" fill="#1f3f4a" data-i18n="gate.sign"></text>')

/** Behind the glass: a wall of keys, a shelf with boxes, a clock at the visitor's own hour. */
const inside = R(918, 456, 246, 186, '#a4633a') + many(8, (i) => R(918 + i * 31, 456, 2, 186, '#8d5230')) + P('M1030 456h34l74 186H956z', '#ffd68a', '', 0, 'opacity=".3"')
  + R(926, 470, 64, 66, '#5b3018', 2) + R(929, 473, 58, 60, '#75431f', 1) + many(8, (i) => { const x = 936 + (i % 4) * 14, y = 480 + Math.floor(i / 4) * 27; return C(x, y, 1.800, '#2c160a') + (i === 5 ? '' : C(x, y + 5, 3.600, 'none', 'stroke="#f0c04a" stroke-width="2"') + S(`M${x} ${y + 9}v10M${x} ${y + 15}h3M${x} ${y + 19}h3`, '#f0c04a', 2)) })
  + R(1094, 520, 66, 5, '#5b3018') + R(1094, 525, 66, 3, '#7a4722', 0, 'opacity=".6"') + R(1098, 490, 26, 30, '#d99a55') + R(1098, 490, 26, 5, '#b9763a') + R(1102, 502, 14, 8, '#fff3da') + R(1128, 500, 28, 20, '#c98d4e') + R(1128, 500, 28, 4, '#a96f35') + R(1133, 507, 12, 6, '#fff3da') + R(1103, 476, 16, 14, '#b57b40') + clock(1140, 478, 11)
const win = `<clipPath id="gt-w"><path d="M918 456h246v186H918z"/></clipPath><g clip-path="url(#gt-w)">${inside}${man}${P('M918 456h246v16H918z', '#3b1d0c', '', 0, 'opacity=".35"')}</g>`
  + P('M1112 456h52v96z', '#fff', '', 0, 'opacity=".1"') + P('M930 642 1040 456h22L952 642z', '#fff', '', 0, 'opacity=".07"')
const frame = P('M906 444h270v12H906zM906 444h12v200h-12zM1164 444h12v200h-12z', '#8f2a18') + R(1168, 444, 8, 200, '#6d1d10') + R(906, 444, 270, 4, '#b8432c')
const counter = P('M890 640h302v12H890z', '#c47a3f') + R(890, 640, 302, 4, '#dc9a5c') + R(890, 652, 302, 9, '#7c4522') + P('M914 661h16v14q-14 0-16-14zM1152 661h16q-2 14-16 14z', '#6b3a1c')
  + mugBig(936, 640) + steam(938, 612, '#fff6ea', 2.400) + P('M1112 640q0-19 18-19t18 19z', '#e6b23e') + P('M1134 621q14 3 14 19h-10q0-12-4-19z', '#b98222') + R(1106, 636, 48, 5, '#5b3018', 2) + C(1130, 618, 3.200, '#8a5c06')
function mugBig(x: number, y: number) { return at(x, y, `<g transform="scale(2.100)">${mug(0, 0, '#2f7f77')}</g>`) + R(x + 11, y - 17, 4, 17, '#1f5c56') }
const lampW = S('M1041 404v10q0 8 8 8', '#2c2320', 5) + P('M1012 436q4-22 29-22t29 22z', '#246072') + P('M1052 416q16 5 18 20h-14q-1-12-4-20z', '#173b48') + E(1041, 436, 27, 4.500, '#fff1c0')

const doorway = R(1206, 508, 100, 236, '#8f2a18') + R(1298, 508, 8, 236, '#6d1d10') + R(1216, 518, 80, 226, '#4a2a1a')
const hall = P('M1216 700h80v44h-80z', '#7a4a2a') + P('M1216 744l26-44h32l22 44z', '#ffcf7a', '', 0, 'opacity=".5"') + S('M1262 532v14', '#1d1512', 2.500) + P('M1250 556q2-11 12-11t12 11z', '#e6b23e') + E(1262, 556, 11, 2.500, '#fff6cf') + P('M1252 558l-26 142h64l-18-142z', '#ffd27a', '', 0, 'opacity=".2"')
/** The leaf stands open towards us; behind it hangs his coat. */
const leafD = P('M1296 518l34 14v226l-34-14z', '#a83822') + P('M1304 536l18 8v72l-18-6z', '#7d2415') + P('M1304 634l18 6v86l-18-7z', '#7d2415') + P('M1307 541l12 5v62l-12-4z', '#ffd68a') + C(1323, 638, 4, '#f0c04a')
const badge = C(1256, 468, 33, '#2c2320', 'opacity=".25"') + C(1254, 465, 32, '#24424c') + C(1253, 464, 28, '#fff3da') + emblem(1253, 464, 45, '#24424c')

const crateA = (x: number, y: number, w: number, h: number, c: string) => R(x, y - h, w, h, c) + R(x + w * 0.78, y - h, w * 0.22, h, dk(c, 0.18)) + R(x, y - h, w, 6, lt(c, 0.18)) + S(`M${x + 6} ${y - h + 13}H${x + w - 6}M${x + 6} ${y - 7}H${x + w - 6}`, dk(c, 0.26), 3)
const yard = P('M868 744h454l-10 0h118l70 26q-300 12-560-2z', '#0d0806', '', 0, 'opacity=".2"') + P('M724 772q220 10 430-4 60-6 84-14h64q-10 18-90 26-220 18-486 6z', '#0d0806', '', 0, 'opacity=".1"')
  + E(918, 756, 60, 6, '#0d0806', 'opacity=".25"') + crateA(876, 756, 76, 64, '#b87a42') + R(888, 712, 32, 18, '#fff3da') + R(891, 716, 23, 2.500, '#b9a98c') + R(891, 721, 16, 2.500, '#b9a98c') + E(990, 758, 40, 5, '#0d0806', 'opacity=".25"') + crateA(962, 758, 56, 44, '#c98d4e') + P('M969 730h28v11h-28z', '#24120a') + g('g-peep', C(977, 735.500, 2.400, '#fff') + C(988, 735.500, 2.400, '#fff')) + emblem(1004, 737, 13, '#5b3518')
/** Cut wood under the eave, and a shovel somebody left after the snow. */
const wood = many(3, (r) => many(4 - r, (i) => { const x = 1346 + i * 19 + r * 9.500, y = 734 - r * 17; return C(x, y, 9.500, '#7a4a2a') + C(x - 1, y - 1, 7, '#dcae74') + C(x - 1, y - 1, 3.500, 'none', 'stroke="#b9814a" stroke-width="1.500"') })) + S('M1182 742L1190 596', '#8d5a2b', 5) + P('M1170 746l3-38h23l-3 38q-12 5-23 0z', '#8d99a3') + P('M1186 708h10l-3 38-8 2z', '#6c7882')

const bar = `<g data-g="bar"><path d="M400 638h360v108H400z" fill="none" pointer-events="all"/>${R(410, 662, 10, 84, '#3a4a52')}${R(416, 662, 4, 84, '#26343b')}${S('M404 654q0 12 11 12t11-12', '#3a4a52', 6)}<g class="g-bar">${R(404, 646, 330, 17, '#fff3da', 3)}${many(5, (i) => P(`M${440 + i * 60} 646h28l-12 17h-28z`, '#c8321e'))}${R(404, 658, 330, 5, '#0d0806', 2, 'opacity=".18"')}${R(752, 640, 30, 29, '#4b5961', 3)}${R(774, 640, 8, 29, '#33424a', 3)}</g>${E(740, 748, 40, 6, '#0d0806', 'opacity=".25"')}${R(712, 672, 50, 74, '#e6a92c', 3)}${R(750, 672, 12, 74, '#b87f16', 3)}${many(3, (i) => P(`M712 ${700 + i * 18}l38-18v9l-38 18z`, '#2c2320'))}${C(736, 654, 11, '#33424a')}${C(735, 653, 5, '#8d99a3')}${R(728, 630, 16, 6, '#2c2320', 2)}</g>`
const barLit = C(736, 625, 20, '#ff5a3c', 'opacity=".22" class="g-red"') + P('M729 630v-5q0-7 7-7t7 7v5z', '#ff5a3c')

/** How the picture sits on any screen: the house stands clear of what is written, and the snow ends where the small print begins.
 *  `right` and `bottom` say where the writing ends; when it leaves no room at its side, the house goes under it. */
export function frameGate(art: Element, w: number, h: number, right: number, bottom: number, foot: number): void {
  const side = w - right >= 330
  // a phone on its side has no room for the small print: it scrolls
  if (h < 480) foot = h * 0.16
  const s = side ? Math.min((h / 900) * 1.06, (w - right - 26) / 600, (h - foot - 30) / 600) : Math.min(w / 640, Math.max(0.3, (h - bottom - foot - 16) / 600))
  const x = side ? 1440 - w / s : 1100 - w / s / 2
  art.setAttribute('viewBox', [x, 778 - (h - foot) / s, w / s, h / s].map((v) => v.toFixed(1)).join(' '))
  art.setAttribute('preserveAspectRatio', 'xMidYMid slice')
  // no sun and no moon behind the words
  art.classList.toggle('is-tight', side && (668 - x) * s < right)
}

export const gateArt = `<svg class="gate-art" viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
  <g class="g-sun">${C(716, 262, 92, '#fff3d6', 'opacity=".16"')}${C(716, 262, 66, '#fff3d6', 'opacity=".22"')}${C(716, 262, 44, '#fff1cf')}</g>
  <path class="g-m0" d="M-900 640 0 560l170-54 120 26 170-60 120 26 160-190 74 60 60-34 200 170 190 60 150-60 200 100 900 70v200H-900z"/><path class="g-ms" d="M740 308l74 60 60-34 200 170-150-40-60-62-44 22-50-60z"/><path class="g-sn" d="M740 308l-68 81 22 2 18-12 14 20 20-14 18 20 22-20zM874 334l-34 19 14 16 18-8 18 14 22-10z"/>
  <path class="g-m1" d="M-900 680 0 640 150 590l110 40 190-60 130 40q80-30 160-24t130 30l220-40 250 90 1200 60v200H-900z"/>${site}
  <path class="g-m2" d="M-900 730H0l210-80 180 60q110-96 230-92 120 10 210 70l230-60 380 70 1200 30v200H-900z"/>${eye}
  ${many(9, (i) => pine(-20 + i * 47 + ((i * 29) % 23), 744, 36 + ((i * 37) % 24), '#3d5a52'))}${pine(448, 744, 92, '#335850')}${pine(486, 744, 66, '#3d5a52')}${pine(1424, 746, 300)}${pine(1372, 746, 220, '#1f3f39')}${pine(1500, 746, 250)}${pine(1590, 746, 320)}
  <path class="g-snow" d="M-900 738q500-10 900 2 500 8 900-2t2300 2v60H-900z"/><path class="g-gr" d="M-900 782q160-14 330 0t380 2 420-6 420 6 420-4 500 2 1300-2v1400H-900z"/>
  ${many(16, (i) => E(-60 + i * 104 + ((i * 53) % 40), 806 + ((i * 47) % 84), 9 + (i % 4) * 4, 5 + (i % 3) * 2, '#00000022'))}
  <path class="g-rd" d="M470 1200Q500 830 566 742h156q36 90 20 458z"/><path class="g-rs" d="M566 742h156l4 13q-80-7-168 0z"/><path class="g-rl" d="M640 756l-4 22h10l1-22zM632 796l-6 32h16l1-32zM622 850l-8 50h24l1-50z"/>
  <g>${chimney}${planks(X0, EAVE, X1 - X0, BASE - EAVE, '#f6e2ba')}${R(X1 - 26, EAVE, 26, BASE - EAVE, '#d9bd8b')}${R(X0, EAVE, X1 - X0, 24, '#5b3a22', 0, 'opacity=".28"')}${R(X0 - 4, 712, X1 - X0 + 8, 34, '#8d8a86')}${many(12, (i) => R(X0 - 2 + i * 38.500, 714 + (i % 2) * 1, 36, 14, i % 3 ? '#9d9a95' : '#a9a59f') + R(X0 - 2 + i * 38.500 - (i % 2) * 16, 731, 36, 13, i % 4 ? '#93908b' : '#807d79'))}${roof()}${R(830, EAVE - 2, 534, 11, '#5b2a18')}${R(830, EAVE - 2, 534, 4, '#8a4a2c')}<g data-g="sign">${sign}</g>${lampW}${frame}${badge}${doorway}${leafD}${R(1196, 740, 126, 10, '#a9a59f')}${R(1196, 748, 126, 5, '#7d7a76')}</g>
  ${yard}${wood}${bar}
  <path class="g-nt" d="M-900-600h3400v2600H-900z"/>
  <g class="g-star" fill="#fff6d8">${many(64, (i) => { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 12543.1) % 1; return C(-300 + a * (b < 0.28 ? 1800 : 1100), -60 + b * 350, 1 + (i % 4) * 0.600, '#fff6d8') })}<g class="g-moon">${C(716, 176, 36, '#f8eecb')}${C(706, 167, 6, '#e2d3a4')}${C(728, 187, 9, '#e2d3a4')}${C(712, 196, 4, '#e2d3a4')}</g></g>
  <g class="g-lit">${siteLit}${win}${P('M1015 438 936 640h210l-79-202z', '#ffe6a6', '', 0, 'opacity=".17"')}${counter}${hall}${barLit}${E(1258, 752, 78, 8, '#ffcf7a', 'opacity=".35"')}</g></svg>`
