// The drawings of the page of one minute (TE2, 30/12/2026). Whoever comes from the gatehouse walks along the building: three
// cells with somebody looking after what is inside, the three rooms where the work is done, the desk where a file is
// written, and the street at night where everybody writes. All of it from the kit of the Site (src/views/rooms/art.ts).
import type { Lang } from '../../i18n'
import { emblem, plate, type Plate } from '../../ui/place-signs'
import { DOORS, leaf } from '../../ui/doors'
import { OBJ, statue, type Thing } from '../../ui/things'
import { at, books, C, crate, dk, E, lt, man, many, mug, P, paper, plant, R, S, T, type Man } from '../rooms/art'

const W = 420, H = 470, F = 402
/** A cell seen through its window: concrete, a steel frame with bolts, the back wall in perspective, a lamp. */
const cell = (wall: string, floor: string, body: string, front = '') => {
  const d = 44
  return R(0, 0, W, H, '#5f7a7c') + R(0, 0, 10, H, '#7d979a') + R(W - 10, 0, 10, H, '#4c6365') + `<g transform="translate(20 20)">${R(0, 0, W - 40, F, wall)}
  ${P(`M0 0L${d} 26V${F - 74}L0 ${F}z`, dk(wall, 0.2))}${P(`M${W - 40} 0L${W - 40 - d} 26V${F - 74}L${W - 40} ${F}z`, dk(wall, 0.34))}${P(`M0 0L${d} 26H${W - 40 - d}L${W - 40} 0z`, dk(wall, 0.44))}${P(`M0 ${F}L${d} ${F - 74}H${W - 40 - d}L${W - 40} ${F}z`, floor)}${P(`M${d} ${F - 74}H${W - 40 - d}v-7H${d}z`, dk(floor, 0.3))}
  ${many(3, (i) => R(d + 20 + i * 90, 60, 66, 5, dk(wall, 0.1), 2))}${R(150, 6, 80, 10, '#fffbe6', 3)}${P(`M152 16h76l96 ${F - 40}H56z`, '#fff6cf', '', 0, 'opacity=".16"')}${body}</g>${front}`
}
const frame = P(`M10 10H${W - 10}V${F + 30}H10zM26 26V${F + 14}H${W - 26}V26z`, '#33454c', '', 0, 'fill-rule="evenodd"') + R(10, 10, W - 20, 4, '#5d747c') + R(10, 10, 4, F + 20, '#4b6068') + many(5, (i) => C(18, 40 + i * 88, 3.500, '#8d9fa5') + C(W - 18, 40 + i * 88, 3.500, '#8d9fa5')) + P('M40 26h70L36 170V26z', '#fff', '', 0, 'opacity=".1"') + P('M150 26h26L60 300v-60z', '#fff', '', 0, 'opacity=".07"')
const sign = (c: Plate, id: string) => `<g class="mnt-la">${R(62, F + 8, 296, 74, '#1b2a30', 7, 'opacity=".45"')}${R(58, F + 2, 304, 74, '#fff3da', 7)}${P(`M58 ${F + 66}q150 8 304 0v3q0 7-7 7H65q-7 0-7-7z`, '#dfcba4')}</g>${plate(c, 104, F + 38, 27, '#33454c')}${T(238, F + 51, `SCP-${id}`, 40, '#24140f')}`
const splat = (x: number, y: number, r: number, c = '#c8321e') => C(x, y, r, c) + many(7, (i) => { const a = i * 0.9 + r, k = r * (1.25 + ((i * 7) % 5) / 9); return C(x + Math.cos(a) * k, y + Math.sin(a) * k, r * (0.14 + (i % 3) * 0.07), c) }) + P(`M${x - r * 0.3} ${y + r * 0.6}v${r * 1.1}q${r * 0.16} ${r * 0.2} ${r * 0.3} 0v-${r}z`, c)
const labcoat: Man = { coat: '#fdfbf2', open: '#2f7f77' }

const INSIDE: Record<Thing, string> = {
  // somebody tells it a joke from behind a shield; the wall has kept the score
  '504': cell('#5d8a6d', '#40594a', `${splat(88, 108, 15, '#a93a26')}${splat(254, 92, 11, '#a93a26')}${splat(190, 136, 8, '#a93a26')}
    ${E(120, 352, 74, 10, '#0d0806', 'opacity=".25"')}${crate(66, 350, 108, 62, '#b98046')}${at(120, 288, `<g class="mnt-ob mnt-504">${OBJ['504']}</g>`)}
    ${man(294, 372, { ...labcoat, f: -1, s: 1, hr: 1, h: 236, a: 70, b: 30, hold: paper(-9, -14, 20, 24, 8), noshade: true })}${E(292, 374, 50, 8, '#0d0806', 'opacity=".25"')}${P('M214 176h56v190h-56z', '#cfe8ea', '', 0, 'opacity=".42"')}${R(210, 172, 64, 8, '#8d9fa5', 2)}${R(210, 362, 64, 9, '#8d9fa5', 2)}${R(236, 250, 12, 34, '#5d747c', 3)}${P('M222 184h14l-14 60z', '#fff', '', 0, 'opacity=".5"')}`),
  // whoever had a bad day comes here, and it hugs them
  '999': cell('#e6b98a', '#a96b46', `${many(6, (i) => P(`M${62 + i * 44} 60l22 0-11 20z`, ['#d23a27', '#f0c04a', '#2f7f77'][i % 3]))}${S('M58 60q130 16 268 0', '#7a4a2a', 2.500)}${E(334, 372, 20, 4, '#0d0806', 'opacity=".25"')}${C(332, 352, 19, '#2f7f77')}${P('M315 344q17 12 34 0M320 364q12-9 24 0', 'none', '#fff3da', 4)}
    ${E(182, 366, 138, 12, '#0d0806', 'opacity=".25"')}${man(236, 362, { coat: '#5a6a9a', s: 0, hair: 'curly', f: -1, h: 218, a: 74, b: 66, noshade: true })}${at(158, 366, `<g class="mnt-ob" ><g transform="scale(1.180)">${OBJ['999']}</g></g>`)}${P('M210 300q40-34 62-8 6 16-12 16-26-6-46 18z', '#f7941d')}${P('M232 304q18-8 30 0-16 2-26 10z', '#d9700f')}`),
  // breakfast, and a sign nobody can write without saying I
  '426': cell('#7a86ad', '#4a4f6d', `${R(66, 78, 96, 74, '#fff3da', 3)}${R(66, 78, 96, 9, '#d9c49a', 2)}${many(3, (i) => R(78, 100 + i * 14, 72 - i * 12, 5, '#8a7a5c'))}${R(212, 74, 96, 84, '#4b5583', 2)}${R(218, 80, 84, 72, '#b9d9e0')}${P('M218 130q24-22 42-6t42-6v34h-84z', '#7fb08a')}${R(258, 80, 4, 72, '#4b5583')}
    ${E(190, 378, 142, 10, '#0d0806', 'opacity=".25"')}${P('M56 292h268l10 22H46z', '#fff3da')}${many(9, (i) => P(`M${62 + i * 30} 292h15l${i > 4 ? 2 : -2} 22h-15z`, '#d23a27'))}${P('M46 314h288v10H46z', '#c9b48c')}${R(64, 324, 13, 54, '#8a5a34')}${R(304, 324, 13, 54, '#6d4426')}${at(182, 294, `<g class="mnt-ob"><g transform="scale(.86)">${OBJ['426']}</g></g>`)}${E(300, 298, 28, 6, '#dfe8ea')}${R(286, 282, 27, 13, '#efc27e', 3)}${R(286, 282, 27, 5, '#ffe9a8', 2)}${at(84, 296, `<g transform="scale(2.800)">${mug(0, 0, '#2f7f77')}</g>`)}`),
}
export const cellArt = (k: Thing, c: Plate, plays = true) => `<svg viewBox="0 0 ${W} ${H + 24}" aria-hidden="true">${INSIDE[k]}${frame}${plays && k === '504' ? `<g class="mnt-splat">${P('M176 108c10-34 26-52 34-48s-6 34 2 52 44-6 50 6-26 22-26 38 44 14 44 26-34 10-46 26 14 48 0 52-20-22-32-24-8 62-20 62-6-44-16-58-38 22-46 12 16-32 8-46-52-4-52-18 36-12 44-26-22-46-10-52 30 28 42 30 18-6 24-32z', '#d8361f')}${P('M236 156c0 40-20 74-72 88 14 4 24 0 34-8 12 2 18 24 32 24s-14-36 0-52c12-16 46-14 46-26s-40-10-40-26z', '#a92414')}${P('M128 178q-2-30 26-42', 'none', '#ff9a80', 9)}${C(134, 200, 5, '#ff9a80')}${many(6, (i) => E(150 + i * 13, 190 + (i % 2) * 18, 3.500, 5.500, '#ffe0a0'))}${C(92, 128, 9, '#d8361f')}${C(292, 118, 6, '#d8361f')}${C(296, 236, 8, '#d8361f')}${C(120, 292, 7, '#d8361f')}</g>` : ''}${sign(c, k)}</svg>`

/* ---- it finds them, it keeps them, it studies them ---- */
const ROOM = 460, RH = 430
const night = () => R(0, 0, ROOM, RH, '#23365c') + many(22, (i) => C((i * 137) % ROOM, (i * 71) % 190, 1 + (i % 3) * 0.700, '#fff6d8')) + C(372, 78, 27, '#f8eecb') + C(363, 70, 5, '#e2d3a4') + P('M0 250l80-66 70 48 96-84 90 70 60-34 64 50v200H0z', '#1a2a4b') + many(7, (i) => { const x = 16 + i * 74, h = 74 + ((i * 31) % 40); return P(`M${x} ${310 - h}l${h * 0.26} ${h}h-${h * 0.52}z`, '#152442') }) + P('M0 306q120-20 240-4t220-4v132H0z', '#3f6b4b') + P('M0 372q140-10 240 0t220-4v62H0z', '#315539')
const found = night() + E(300, 356, 92, 20, '#1d3626') + E(300, 352, 74, 14, '#132719') + `<g class="mnt-glow">${C(300, 338, 74, '#7fe0b4', 'opacity=".12"')}${C(300, 338, 52, '#7fe0b4', 'opacity=".16"')}${E(300, 340, 32, 27, '#7fe0b4')}${P('M318 318q14 10 14 24-2 18-32 25 26-14 18-49z', '#4db78a')}${E(290, 328, 9, 6, '#d5fbe8')}</g>` + P('M196 306L286 326 206 344z', '#ffe9a8', '', 0, 'opacity=".5"') + man(150, 398, { coat: '#3d4a3a', hat: 'cap', s: 0, h: 184, a: 82, b: 20, hold: R(-2, -5, 26, 10, '#1d1512', 3) }) + man(70, 404, { coat: '#3d4a3a', hat: 'cap', s: 3, h: 190, a: 158, b: 12, hold: R(-6, -16, 12, 24, '#1d1512', 2) + S('M3-16v-14', '#1d1512', 2.500) }) + man(408, 392, { f: -1, coat: '#fdfbf2', open: '#5a6a9a', s: 2, hr: 0, hair: 'bun', h: 174, a: 50, b: 50, hold: paper(-8, -12, 18, 22, 6) }) + R(386, 396, 44, 7, '#0d0806', 3, 'opacity=".2"')
const kept = () => {
  const f = 396
  return R(0, 0, ROOM, RH, '#d9a55c') + R(0, 260, ROOM, f - 260, '#b9803f') + R(0, 256, ROOM, 5, '#8f5f2c') + R(0, f, ROOM, RH - f, '#5a4334') + R(0, f, ROOM, 5, '#7a5d49') + many(4, (i) => R(16 + i * 122, 14, 62, 8, '#fffbe6', 2) + P(`M${18 + i * 122} 22h58l34 374H${-16 + i * 122}z`, '#fff6cf', '', 0, 'opacity=".09"'))
    + R(120, 64, 232, 332, '#33454c') + R(120, 64, 232, 6, '#56707a') + R(134, 78, 204, 318, '#8fa3a8') + P('M300 78h38v318h-52q26-150 14-318z', '#74888d') + R(134, 78, 204, 7, '#b7c7ca') + many(6, (i) => C(146, 100 + i * 54, 4, '#5d747c') + C(326, 100 + i * 54, 4, '#4c6167'))
    + R(166, 112, 140, 58, '#33454c', 5) + R(173, 119, 126, 44, '#120d0b', 3) + `<g class="mnt-eye">${C(214, 141, 7, '#fff')}${C(250, 141, 7, '#fff')}</g>` + emblem(236, 232, 92, '#33454c') + P('M134 336h204v26H134z', '#e6a92c') + many(6, (i) => P(`M${140 + i * 36} 336h18l-14 26h-18z`, '#2c2320'))
    + C(306, 288, 17, '#5d747c') + C(306, 288, 11, '#33454c') + S('M306 276v24M294 288h24', '#b7c7ca', 5) + C(236, 40, 12, '#ff5a3c') + C(236, 40, 22, '#ff5a3c', 'opacity=".2" class="mnt-red"')
    + man(386, 404, { f: -1, coat: '#2b3f5c', hat: 'cap', s: 0, h: 196, a: 78, b: 10, hold: C(-3, 0, 6, '#f0c04a') + S('M3 0h18M15 0v7M20 0v6', '#f0c04a', 4) }) + man(64, 406, { coat: '#fdfbf2', open: '#d23a27', s: 1, hr: 2, hair: 'bob', h: 186, a: 66, b: 58, hold: paper(-8, -13, 20, 25, 4) })
}
const studied = () => {
  const f = 396
  return R(0, 0, ROOM, RH, '#3a7f86') + R(0, f, ROOM, RH - f, '#4a3a34') + R(0, f, ROOM, 5, '#6d574d') + R(26, 40, 156, 104, '#1f4f55', 3) + R(32, 46, 144, 92, '#e9f3ee', 1) + P('M46 122q18-56 34-20t34-30 48 12', 'none', '#d23a27', 5) + many(3, (i) => R(44, 56 + i * 9, 34 - i * 8, 4, '#9db8b2'))
    + R(212, 60, 226, 9, '#24565c') + books(218, 60, 110, 42, 3) + many(4, (i) => R(344 + i * 22, 30 + (i % 2) * 8, 14, 30 - (i % 2) * 8, ['#f0c04a', '#d23a27', '#8fd0b0', '#f7941d'][i], 3) + R(346 + i * 22, 24 + (i % 2) * 8, 10, 7, '#dfe8ea', 1)) + S('M300 0v78', '#1d1512', 3) + P('M262 100q6-22 38-22t38 22z', '#d23a27') + E(300, 100, 34, 6, '#fff6cf') + P('M268 102L176 292h248L332 102z', '#fff6cf', '', 0, 'opacity=".2"')
    + E(280, 400, 160, 9, '#0d0806', 'opacity=".25"') + R(136, 288, 300, 15, '#e9dcc0', 2) + R(136, 303, 300, 7, '#b9a57c') + R(150, 310, 14, 86, '#8a6a44') + R(408, 310, 14, 86, '#6d5030') + R(300, 312, 106, 60, '#c9b48c') + R(306, 318, 94, 22, '#b39d72') + R(306, 344, 94, 22, '#b39d72') + R(344, 326, 18, 5, '#6d5030', 2) + R(344, 352, 18, 5, '#6d5030', 2)
    + R(250, 278, 62, 10, '#33454c', 3) + S('M296 278q18-40-8-74', '#4b6068', 11) + `<g transform="rotate(-24 278 214)">${R(268, 176, 20, 62, '#5d747c', 4)}${R(270, 164, 16, 16, '#33454c', 3)}${R(271, 238, 14, 14, '#33454c', 2)}</g>` + R(248, 258, 52, 6, '#33454c', 2) + E(272, 256, 12, 5, '#7fe0b4') + R(346, 258, 34, 30, '#b9e4e4', 3, 'opacity=".85"') + E(363, 280, 14, 7, '#7fe0b4') + R(342, 252, 42, 7, '#8d9fa5', 3) + paper(168, 274, 44, 13, -3) + paper(390, 268, 26, 20, 5)
    + man(196, 402, { coat: '#fdfbf2', open: '#5a6a9a', s: 3, hr: 0, h: 196, a: 58, b: 40, cls: 'mnt-nod' }) + at(66, 398, `<g transform="scale(1.900)">${plant(0, 0)}</g>`)
}
export const workArt = () => [found, kept(), studied()].map((a) => `<svg viewBox="0 0 ${ROOM} ${RH}" aria-hidden="true">${a}</svg>`).join('')

/* ---- the desk where a file is written; it stands a little nearer every time nobody has been looking ---- */
export const deskArt = () => {
  const cols = 6
  return `<svg viewBox="0 0 640 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R(-900, -600, 2600, 1250, '#c4694f')}${R(20, 20, 600, 452, '#6d3420')}${R(20, 20, 600, 8, '#a35a3c')}${many(cols * 5, (i) => { const x = 32 + (i % cols) * 97, y = 36 + Math.floor(i / cols) * 86, c = ['#b87a42', '#c98d4e', '#a96a36'][(i * 7) % 3]; return R(x, y, 91, 80, c, 2) + R(x, y, 91, 5, lt(c, 0.22)) + R(x + 80, y, 11, 80, dk(c, 0.14)) + R(x + 24, y + 18, 42, 19, '#fff3da', 1) + R(x + 30, y + 25, 28, 4, '#a08a62') + R(x + 34, y + 50, 24, 8, '#e6b23e', 3) + R(x + 34, y + 55, 24, 3, '#a87716', 1) })}
    ${R(226, 208, 91, 80, '#2b160c', 2)}${many(6, (i) => R(234 + i * 13, 214 - (i % 3) * 5, 11, 40, ['#fff3da', '#efc27e', '#e9dcc0'][i % 3]))}${R(220, 244, 103, 58, '#c98d4e', 2)}${R(220, 244, 103, 6, '#e2ae72')}${R(250, 262, 42, 16, '#fff3da')}
    <g class="mnt-st">${at(474, 560, `<g transform="scale(2.350)">${statue}</g>`)}</g>
    ${R(-900, 488, 2600, 24, '#8a4a2a')}${R(-900, 488, 2600, 7, '#b86f42')}${R(-900, 512, 2600, 300, '#5d2c1a')}${many(9, (i) => R(-60 + i * 96, 512, 3, 200, '#4a2113'))}
    ${E(116, 486, 52, 7, '#0d0806', 'opacity=".3"')}<g transform="translate(292 0) scale(-1 1)">${R(76, 474, 80, 12, '#2f7f77', 5)}${S('M116 474V360L176 306', '#2c2320', 8)}${P('M138 316q-4-44 40-54l46 34q-22 40-86 20z', '#2f7f77')}${P('M196 274l28 22q-14 26-48 26 24-16 20-48z', '#1f5c56')}${P('M146 322l76-24 160 188H92z', '#ffe9a8', '', 0, 'opacity=".24"')}</g></svg>`
}

/* ---- the street at night: every window is somebody making one up ---- */
export const streetArt = (): string => {
  const win = (x: number, y: number, i: number) => {
    const wall = ['#f0b95a', '#e88f5a', '#7fb0a6', '#d98a9a', '#f3cf86', '#8a9ac8'][(i * 5) % 6], s = [0, 1, 3, 2, 4][i % 5], hr = [0, 1, 0, 2, 4, 3][i % 6], hair = (['short', 'bob', 'curly', 'bun', 'short'] as const)[(i * 3) % 5]
    const coat = ['#2f7f77', '#c8321e', '#5a6a9a', '#fdfbf2', '#6d3d22', '#3f6b4b'][(i * 7) % 6]
    const desk = R(x + 8, y + 104, 128, 7, '#6d3d22')
    const pic = [C(0, 0, 11, '#f0a030'), P('M-12 12V-2L0-13l12 11v14z', '#2f7285'), P('M-14 0q14-15 28 0-14 15-28 0z', '#c8321e') + C(0, 0, 4.500, '#fff3da'), P('M0-14l13 22h-26z', '#3f6b4b') + R(-2, 8, 4, 7, '#6d3d22'), P('M-12 10q0-22 12-22t12 22l-6-4-6 4-6-4z', '#5d4a78')][i % 5]
    const who = [
      () => man(x + 54, y + 152, { h: 118, coat, s, hr, hair, a: 62, b: 50, noshade: true }) + desk + P(`M${x + 84} ${y + 104}l6-26h34l4 26z`, '#33454c') + P(`M${x + 92} ${y + 82}h28l3 18h-34z`, '#d5f0ee'),
      () => man(x + 92, y + 152, { h: 116, f: -1, coat, s, hr, hair, a: 66, b: 30, noshade: true, hold: S('M0-3l4 14', '#d23a27', 3.500) }) + desk + paper(x + 34, y + 92, 32, 13, -4) + books(x + 12, y + 104, 24, 26, i),
      () => R(x + 92, y + 40, 44, 112, '#5b3018') + books(x + 96, y + 78, 36, 30, i) + books(x + 96, y + 116, 36, 30, i + 3) + man(x + 50, y + 150, { h: 120, coat, s, hr, hair, a: 96, b: 20, noshade: true, hold: mug(-3, 4) }),
      () => S(`M${x + 86} ${y + 140}L${x + 104} ${y + 28}L${x + 126} ${y + 140}`, '#6d3d22', 5) + R(x + 80, y + 36, 50, 56, '#fff3da') + at(x + 105, y + 63, pic) + man(x + 48, y + 150, { h: 116, coat, s, hr, hair, a: 104, b: 14, noshade: true, hold: S('M0 0l14-7', '#2c2320', 3) }),
      () => P(`M${x + 34} ${y + 136}V${y + 74}q0-18 20-18h38q20 0 20 18v62z`, '#93200f') + man(x + 74, y + 160, { h: 112, coat, s, hr, hair, a: 74, b: 74, noshade: true, hold: paper(-16, -14, 26, 20, 4) }) + R(x + 22, y + 96, 22, 44, '#a83020', 7) + R(x + 102, y + 96, 22, 44, '#7d1a0c', 7),
      () => man(x + 72, y + 152, { h: 116, coat, s, hr, hair, a: 58, b: 58, noshade: true }) + desk + R(x + 46, y + 84, 54, 20, '#2f7f77', 4) + R(x + 56, y + 62, 34, 24, '#fdf6e4') + many(3, (k) => R(x + 61, y + 67 + k * 6, 24 - k * 4, 2.500, '#a08a62')) + R(x + 42, y + 82, 62, 5, '#1f5c56', 2),
    ][[0, 3, 1, 4, 2, 5][(i * 5 + (i >> 1)) % 6]]()
    return `<svg x="${x}" y="${y}" width="144" height="132" viewBox="${x} ${y} 144 132">${R(x, y, 144, 132, wall)}${R(x, y, 144, 10, dk(wall, 0.2))}${C(x + 72, y + 6, 40, '#fff6cf', 'opacity=".25"')}${who}${i % 3 === 0 ? P(`M${x} ${y}h30q-4 60-26 92H${x}z`, dk(coat, 0.1)) : ''}</svg>${P(`M${x - 7} ${y - 7}h158v146h-158zM${x} ${y}v132h144V${y}z`, '#f1e2c6', '', 0, 'fill-rule="evenodd"')}${R(x - 12, y + 137, 168, 9, '#d9c49a')}${R(x - 12, y + 144, 168, 3, '#8d7a58')}`
  }
  const house = (x: number, w: number, top: number, c: string, cols: number, rows: number, k: number) => {
    const gap = (w - cols * 144) / (cols + 1)
    return R(x, top, w, 640 - top, c) + R(x + w - 16, top, 16, 640 - top, dk(c, 0.22)) + many((640 - top) / 26, (r) => many(3, (i) => R(x + 10 + ((r * 53 + i * 97) % (w - 60)), top + 12 + r * 26, 22, 7, lt(c, 0.07), 1))) + R(x - 10, top - 14, w + 20, 18, dk(c, 0.35)) + R(x - 10, top - 20, w + 20, 8, '#e8edf6', 3) + many(cols * rows, (i) => win(x + gap + (i % cols) * (144 + gap), top + 34 + Math.floor(i / cols) * 178, i + k))
  }
  const sheet = (x: number, y: number, r: number, i: number) => at(x, y, `<g transform="rotate(${r})">${R(-15, -20, 30, 40, '#fdf6e4')}${many(4, (k) => R(-10, -13 + k * 7, k === 3 ? 12 : 20, 2.500, '#a08a62'))}</g>`, 'mnt-fly', `--l:-${i * 0.8}s`)
  return `<svg class="mnt-street" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${many(40, (i) => C((i * 397) % 1440, 34 + ((i * 151) % 230), 1 + (i % 3) * 0.700, '#fff6d8'))}${C(742, 70, 34, '#f8eecb')}${C(732, 60, 6, '#e2d3a4')}${C(752, 80, 8, '#e2d3a4')}
    ${house(-40, 390, 196, '#7a3f3a', 2, 2, 0)}${house(376, 214, 250, '#3f5a78', 1, 2, 5)}${house(846, 214, 226, '#5d4a78', 1, 2, 9)}${house(1086, 400, 150, '#8a5a34', 2, 2, 12)}
    ${R(-400, 610, 2300, 100, '#2a2f45')}${R(-400, 606, 2300, 12, '#c9d3e6')}${R(-400, 654, 2300, 70, '#1d2134')}${R(-400, 650, 2300, 4, '#4a5474')}${many(12, (i) => R(-40 + i * 134, 678, 62, 6, '#f3d9a8', 0, 'opacity=".5"'))}
    ${S('M626 612V330M626 330h30', '#141826', 8)}${P('M640 334h44l10 22h-64z', '#141826')}${E(662, 357, 24, 6, '#fff6cf')}${P('M640 360L584 618h176L686 360z', '#fff0b8', '', 0, 'opacity=".2"')}
    ${E(736, 622, 70, 7, '#0d0806', 'opacity=".4"')}${R(684, 520, 100, 100, '#c8321e', 5)}${R(766, 520, 18, 100, '#93200f', 4)}${P('M684 524q0-40 50-40t50 40z', '#d94a33')}${P('M752 488q32 8 32 36h-18q0-24-14-36z', '#a52718')}${R(698, 528, 60, 10, '#2b0b05', 3)}${emblem(728, 578, 48, '#fff3da')}
    ${sheet(690, 420, -14, 0)}${sheet(748, 372, 20, 1)}${sheet(716, 480, 6, 2)}${sheet(800, 440, -26, 3)}${sheet(626, 300, 16, 4)}${sheet(806, 300, -8, 5)}${paper(704, 508, 24, 26, -8)}
    ${man(838, 644, { f: -1, coat: '#f0c04a', s: 0, hair: 'curly', h: 116, a: 96, b: 10, hold: paper(-6, -16, 20, 26, -12) })}${man(560, 644, { coat: '#2f7f77', s: 1, hr: 1, hair: 'bun', h: 112, a: 40, b: 40, hold: paper(-6, -10, 20, 24, 4) })}</svg>`
}

/** One of the three doors, in its frame, with its own light over it; behind the leaf, the room it opens on. */
export const doorArt = (i: number, L: Lang) => `<svg viewBox="-36 -76 232 414" aria-hidden="true">${R(-24, -24, 208, 356, '#2d1b13')}${R(-20, -20, 200, 352, '#8a5a3a')}${R(-20, -20, 200, 6, '#b07a52')}${R(-20, -20, 6, 352, '#a56f48')}${R(166, -14, 14, 346, '#6d4229')}${R(0, 0, 160, 332, '#ffe2a0')}${P('M0 332l40-60h80l40 60z', '#e6b25a')}${R(40, 40, 80, 232, '#fff1c9')}${leaf(DOORS[i], L)}${P('M52-34h56L180 326H-20z', '#fff6cf', '', 0, 'opacity=".13" pointer-events="none"')}${R(-30, 326, 220, 10, '#4a2d1c', 2)}${S('M80-72v22', '#1d1512', 4)}${P('M52-34q4-20 28-20t28 20z', DOORS[i].c)}${E(80, -34, 24, 5, '#fff6cf')}</svg>`
