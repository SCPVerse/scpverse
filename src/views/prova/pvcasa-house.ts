// The house you filled: the house cut open. Three floors in 700 by 740: two bedrooms under the roof, the corridor across the
// middle, living room and kitchen below. The ids of this drawing are fixed, so it is drawn once per page.
import { at, e, g, l, many, p, r, rnd } from './pvcasa-pen'
import { asleep, you } from './pvcasa-folk1'
import { cake, FIG } from './pvcasa-folk2'
import type { Id, Room } from './pvcasa-rules'

export const W = 700
export const H = 740
/** The outline of each room: the light and the dark are cut with it. */
export const SHAPE: Record<Room, string> = {
  next: 'M50 315V196L343 46V315z', mine: 'M357 315V46L650 196V315z', hall: 'M50 505V329H650V505z', living: 'M50 700V519H343V700z', kitchen: 'M357 700V519H650V700z',
}
export const FLOOR: Record<Room, number> = { next: 315, mine: 315, hall: 505, living: 700, kitchen: 700 }
/** The box of each room, for the buttons over the drawing. */
export const AREA: Record<Room, [number, number, number, number]> = { next: [50, 110, 293, 205], mine: [357, 110, 293, 205], hall: [50, 329, 600, 176], living: [50, 519, 293, 181], kitchen: [357, 519, 293, 181] }
const LAMP: Record<Room, [number, number, number]> = { next: [150, 236, 210], mine: [548, 236, 210], hall: [330, 366, 330], living: [84, 590, 230], kitchen: [470, 566, 230] }

const bed = (x: number, c: string, d: string, inn = '') => at(x, 315, r(-4, -52, 7, 52, '#6b3f26') + r(108, -34, 7, 34, '#6b3f26') + r(0, -30, 112, 16, '#8a5433') + r(0, -14, 112, 4, '#54301c') + r(2, -40, 108, 14, '#fff7e4', 'rx="5"') + p('M6-40q-2-15 12-15h16q10 0 9 15z', '#fffdf4') + p('M6-40q-2-15 12-15h5q-9 4-6 15z', '#dfd5bd') + inn + p('M40-42Q74-52 111-41V-20H40z', c) + p('M40-42l10-1v23H40z', d) + l('M62-44v23M84-45v24', d, 2))
const window_ = (x: number, y: number, w: number, h: number, frame: string) => r(x - 5, y - 5, w + 10, h + 10, frame, 'rx="2"') + g('sky-pane', r(x, y, w, h, 'currentColor')) + l(`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`, frame, 4) + r(x - 9, y + h + 3, w + 18, 6, frame, 'rx="2"')
const picture = (x: number, y: number, w: number, h: number, bg: string, inn: string, f = '#c9963f') => r(x - 4, y - 4, w + 8, h + 8, f, 'rx="1.5"') + r(x, y, w, h, bg) + at(x, y, inn)
const planks = (x: number, y: number, w: number, a: string, b: string) => r(x, y - 9, w, 9, a) + l(`M${x} ${y - 9}h${w}`, b, 1.6) + many(Math.floor(w / 52), (i) => l(`M${x + 26 + i * 52} ${y - 8}v7`, b, 1.4))

const next = p(SHAPE.next, '#d9962f') + p(SHAPE.next, 'url(#cs-str)') + p('M50 196L343 46v13L50 209z', '#8a5433') + many(4, (i) => l(`M${96 + i * 66} ${172 - i * 33.8}v${14}`, '#6b3f26', 5)) + r(50, 270, 293, 8, '#f3dfae') + planks(50, 315, 293, '#9a5f37', '#6f4022')
  + e(268, 160, 27, '#fff3d2') + g('sky-pane', e(268, 160, 21, 'currentColor')) + l('M268 139v42M247 160h42', '#fff3d2', 4) + bed(62, '#3f8f83', '#2a6b62')
  + picture(196, 206, 34, 28, '#f7e4c0', p('M0 28L10 12 18 20 25 9 34 28z', '#5d9c4f') + e(26, 7, 3, '#e8623c')) + r(300, 240, 36, 66, '#7a4527', 'rx="2"') + r(303, 244, 14, 58, '#94593a') + r(319, 244, 14, 58, '#94593a') + e(315, 274, 1.6, '#f3c34d') + e(321, 274, 1.6, '#f3c34d') + r(296, 236, 44, 6, '#5d331c', 'rx="1"')
  + e(236, 311, 74, '#b5432f', 5) + e(236, 311, 58, '#e07f4c', 3.4) + r(172, 283, 22, 24, '#7a4527') + r(169, 280, 28, 5, '#94593a') + l('M183 280v-12', '#4b3a2a', 2.4) + p('M172 268l5-15h12l5 15z', '#fff0b8')

const mine = p(SHAPE.mine, '#35628f') + p(SHAPE.mine, 'url(#cs-dot)') + p('M357 46L650 196v13L357 59z', '#8a5433') + many(4, (i) => l(`M${406 + i * 66} ${71 + i * 33.8}v14`, '#6b3f26', 5)) + r(357, 270, 293, 8, '#cfe0e8') + planks(357, 315, 293, '#9a5f37', '#6f4022')
  + window_(410, 142, 46, 56, '#f4ead2') + p('M400 134q8 40-2 78h10q10-40 4-78zM468 134q-8 40 2 78h-10q-10-40-4-78z', '#f0c54f')
  + picture(500, 176, 24, 32, '#fff3d6', e(12, 12, 6, '#d8627a') + p('M4 30q8-14 16 0z', '#3f8f83'), '#7a4527') + picture(534, 188, 34, 24, '#fff3d6', l('M4 18q8-14 13-4t13-4', '#35628f', 2.4), '#7a4527')
  + bed(366, '#d1553a', '#a03a24', g('cs-asleep', at(24, -50, asleep, 0.92)))
  + r(490, 284, 26, 22, '#7a4527') + r(487, 281, 32, 5, '#94593a') + l('M503 281v-12', '#4b3a2a', 2.4) + p('M491 269l5-16h14l5 16z', '#fff0b8') + e(560, 311, 46, '#f0c54f', 4) + e(560, 311, 34, '#fff0b8', 2.6)
  // the way down
  + p('M600 306h50v9h-50z', '#1c1230') + l('M598 306v-34M646 300v-28M598 274l48-2M610 306v-33M622 306v-33M634 306v-34', '#f4ead2', 3.4)

const STEPS = 9
const hall = p(SHAPE.hall, '#8e3148') + p(SHAPE.hall, 'url(#cs-fleur)') + r(50, 436, 600, 60, '#ead6b4') + r(50, 432, 600, 6, '#fff3d6') + many(12, (i) => r(58 + i * 50, 446, 34, 42, '#dcc49c', 'rx="1.5"') + l(`M${58 + i * 50} 446h34`, '#c2a877', 1.6)) + planks(50, 505, 600, '#7a4527', '#54301c')
  + g('pr pr-worn', p('M92 352Q220 346 372 353L370 366Q220 360 94 366z', '#c98a86', 'opacity=".85"') + l('M100 357q130-6 262 1M110 362q120-5 240 1', '#e7c5b5', 1.6))
  + r(62, 372, 44, 124, '#5d331c', 'rx="2"') + r(67, 377, 34, 119, '#7a4527') + r(72, 384, 24, 42, '#94593a') + r(72, 434, 24, 52, '#94593a') + e(96, 438, 2.4, '#f3c34d')
  + picture(140, 372, 32, 40, '#24494f', e(16, 17, 8, '#e6c3a0') + p('M4 40q12-22 24 0z', '#d9962f') + p('M7 14q9-14 18 0-9-5-18 0z', '#3b241c')) + picture(196, 382, 46, 30, '#f3dfae', p('M0 30V20l14-12 12 10 8-6 12 10v8z', '#3f8f83') + e(36, 8, 3.400, '#e8623c')) + picture(404, 374, 34, 40, '#f3dfae', p('M10 40q-4-22 7-30 11 8 7 30z', '#5b3380') + e(17, 10, 5, '#e6c3a0'))
  + g('cs-mirror', r(268, 368, 36, 50, '#c9963f', 'rx="18"') + r(272, 372, 28, 42, '#b9d4d6', 'rx="14"') + l('M280 396l12-14M282 404l14-16', '#eaf6f6', 2)) + r(258, 452, 60, 5, '#5d331c') + l('M264 457v40M312 457v40', '#5d331c', 4) + p('M280 452q-3-14 2-16h8q5 2 2 16z', '#3f8f83') + l('M286 436q-6-14-12-16M286 436q0-14 3-20M286 436q6-12 12-13', '#4f8a3a', 2.4) + e(273, 419, 4, '#f0c54f') + e(290, 414, 4, '#e8623c') + e(299, 422, 4, '#f0c54f')
  + p('M90 496h400l8 6H82z', '#2f8a80') + l('M92 499h398', '#f3c34d', 1.6) + l('M330 329v18', '#4b2a1a', 2.4) + p('M312 362l8-16h20l8 16z', '#f3c34d') + e(330, 363, 9, '#fff6cf', 5)
  // the stairs to the bedrooms
  + p('M504 505L640 329h10v176z', '#6b2539') + many(STEPS, (i) => { const x = 508 + i * 15, y = 496 - i * 19; return r(x, y, 650 - x, 19, i % 2 ? '#9a5f37' : '#a5683e') + r(x - 3, y - 2, 20, 4.500, '#f3dfae') }) + l('M500 462L628 330', '#5d331c', 5) + many(5, (i) => l(`M${506 + i * 26} ${456 - i * 27}v${34 - i * 1}`, '#5d331c', 3)) + r(494, 450, 9, 48, '#5d331c') + e(498.500, 448, 6, '#c9963f')

const living = p(SHAPE.living, '#1f7a74') + p(SHAPE.living, 'url(#cs-wave)') + r(50, 678, 293, 13, '#f3dfae') + planks(50, 700, 293, '#9a5f37', '#6f4022')
  + window_(178, 548, 60, 52, '#f4ead2') + p('M164 540q12 42-2 76h16q12-42 4-76zM252 540q-12 42 2 76h-16q-12-42-4-76z', '#d9962f') + l('M158 540h100', '#6b3f26', 4)
  + r(276, 560, 58, 131, '#6b3f26') + many(3, (j) => r(280, 565 + j * 42, 50, 36, '#4a2917') + many(7, (i) => (rnd(i + j * 9) > 0.13 ? r(282 + i * 6.600, 601 + j * 42 - (24 + rnd(i * 3 + j) * 9), 5.600, 24 + rnd(i * 3 + j) * 9, ['#d1553a', '#f0c54f', '#3f8f83', '#f4ead2', '#5b3380', '#d8627a'][(i * 5 + j) % 6]) : '')))
  + picture(108, 556, 36, 44, '#f3dfae', e(18, 20, 11, '#d1553a') + p('M18 9q14 11 0 22z', '#a03a24')) + l('M70 691v-96', '#4b2a1a', 3) + e(70, 691, 14, '#4b2a1a', 3) + p('M56 596l7-24h14l7 24z', '#fff0b8')
  + e(200, 694, 118, '#8e3148', 5) + e(200, 694, 98, '#d98a6a', 3.400)
  // the sofa
  + r(92, 636, 104, 44, '#b5402a', 'rx="9"') + r(96, 640, 96, 30, '#d1553a', 'rx="7"') + l('M144 642v26', '#b5402a', 2) + r(82, 654, 18, 36, '#d1553a', 'rx="7"') + r(188, 654, 18, 36, '#a03a24', 'rx="7"') + r(98, 668, 92, 14, '#e8724f', 'rx="4"') + r(98, 681, 92, 9, '#8f3522') + l('M96 690v7M192 690v7', '#4b2a1a', 5) + p('M106 668l4-20 20 4-3 17z', '#f0c54f')

const kitchen = p(SHAPE.kitchen, '#a9cdb4') + p(SHAPE.kitchen, 'url(#cs-tile)') + many(13, (i) => r(357 + i * 22.540, 691, 22.540, 9, i % 2 ? '#fff6e2' : '#c4513a'))
  + window_(386, 546, 50, 44, '#fffaf0') + p('M378 540h66l-4 14q-29 8-58 0z', '#d1553a') + g('wall-lit', e(540, 606, 96, '#ffe9ac', 84))
  // shelf, hood, stove, counter, fridge
  + r(462, 556, 44, 5, '#7a4527') + many(4, (i) => r(464 + i * 11, 542, 8, 14, ['#d1553a', '#f0c54f', '#3f8f83', '#f4ead2'][i], 'rx="1.5"') + r(464 + i * 11, 540, 8, 3, '#4b2a1a'))
  + p('M518 519h30v22l16 16h-62l16-16z', '#d7e2df') + p('M518 519h9v22l-14 16h-11l16-16z', '#a9bbb8')
/** Stove, counter and fridge: SCP-5031 works behind them. */
const counter = g('cs-counter', r(490, 634, 100, 57, '#f4ead2') + r(486, 628, 108, 7, '#7a4527') + r(502, 640, 44, 44, '#d7e2df') + r(507, 652, 34, 26, '#3a3230', 'rx="2"') + g('oven', r(509, 654, 30, 22, '#ff9b2f', 'rx="2"')) + many(3, (i) => e(511 + i * 13, 645, 2.600, '#c4513a')) + r(552, 642, 34, 40, '#e2d2ae') + e(580, 660, 2, '#7a4527') + l('M504 627h40', '#3a3230', 3))
  + r(598, 570, 48, 121, '#e9857a', 'rx="5"') + r(598, 570, 12, 121, '#c4655c', 'rx="5"') + l('M598 612h48', '#a84e47', 2.4) + l('M604 584v18M604 622v28', '#fff6e2', 3.400) + r(622, 582, 12, 14, '#fff3d6', 'transform="rotate(5 628 589)"') + e(634, 628, 4, '#f0c54f')
  + g('oven glow-fire', l('M512 624q4-6 0-1M524 624q4-7 0-1M536 624q4-6 0-1', '#5aa9e6', 3))
/** The table stands in front of whoever is in the kitchen. */
const table = l('M379 650v46M457 650v46', '#6b3f26', 5) + r(370, 644, 96, 6, '#8a5433', 'rx="2"') + p('M370 644h96l-3 12q-11-5-22.500 0t-22.500 0-22.500 0-22.500 0z', '#fff6e2') + l('M374 651h88', '#d1553a', 1.6)

const roast = e(0, 0, 21, '#fffdf4', 3.400) + p('M-14-2Q-16-15 0-16Q14-15 15-6L20-10l3 3-7 6z', '#b5682a') + p('M-9-11Q0-17 9-10', 'none', 'stroke="#e6a558" stroke-width="2.400" stroke-linecap="round"') + p('M-16-1q8-5 12 0zM4-1q6-5 12 0z', '#5d9c4f')
const props = g('pr pr-two', at(442, 644, cake, 0.76))
  + g('pr pr-feast', at(400, 643, roast, 0.9) + at(441, 643, e(0, 0, 11, '#3f8f83', 3) + p('M-9-2Q0-14 9-2z', '#f0d58a') + e(-2, -7, 1.500, '#d1553a') + e(3, -5, 1.500, '#5d9c4f')) + at(456, 640, l('M-2-14q-4-5 0-10t0-9', '#fffdf4', 1.6), 0.8))
  + g('pr pr-plate', at(420, 643, e(0, 0, 18, '#fffdf4', 3) + p('M-14-1Q-14-18 0-18Q14-18 14-1z', '#c9d6d8') + p('M-14-1Q-14-18-2-18Q-9-10-8-1z', '#93a5a9') + e(0, -19, 2.400, '#93a5a9')))
  + g('pr pr-mess', at(566, 628, r(-14, -3, 28, 3, '#a5683e') + p('M-8-3a7 7 0 0 1 14 0z', '#e6c5d8') + l('M-4-4a3 3 0 0 1 6 0', '#a8628a', 1.2)) + l('M500 694l58-3M508 698l44-3M516 690l34-1', '#4b2a1a', 1.8))
  + g('pr pr-cookies', at(326, 315, r(-10, -20, 20, 20, '#cfe7e6', 'rx="4" opacity=".85"') + many(5, (i) => e([-4, 4, -3, 4, 0][i], [-4, -5, -11, -12, -17][i], 4.600, '#c98a48', 3.600) + e([-5, 5, -2, 3, 1][i], [-5, -5, -12, -12, -17][i], 0.900, '#4a2412')) + r(-9, -24, 18, 5, '#d1553a', 'rx="2"')))
  + g('pr pr-saucer', at(370, 697, e(0, 0, 11, '#fffdf4', 2.600) + p('M-6-1q6-5 11 0z', '#f08a6a')))
  + g('pr pr-toast', at(530, 628, e(0, 0, 13, '#fffdf4', 2.400) + r(-8, -6, 16, 4, '#d99a50', 'rx="1.500"') + r(-7, -10, 16, 4, '#e8b36c', 'rx="1.500"') + r(-8, -14, 16, 4, '#5b3316', 'rx="1.500"')))
  + g('pr pr-fork', at(450, 642, l('M-10 0L6-3', '#93a5a9', 2.400) + l('M6-3l6-3M6-3l7-1M6-3l6 1', '#93a5a9', 1.200))) + g('pr pr-bee', at(228, 610, g('c-bee', e(0, 0, 6, '#f0c54f', 4.200) + l('M-1-4v8M3-3.500v7', '#2a1712', 1.800) + e(-1, -6, 4, '#eaf6f6', 3, 'opacity=".9"') + l('M-34 14q10-16 18-6t12-6', '#fff6e2', 1.400, 'stroke-dasharray="2 4"'))))

const roof = p('M350 2L-4 184l12 18L350 28l342 174 12-18z', '#4c2947') + p('M350 2L-4 184l5 8L350 14z', '#6d3f62') + p('M350 2l354 182-5 8L350 14z', '#7d4a6f') + many(11, (i) => l(`M${22 + i * 29.600} ${184 - i * 15.200}l6 9M${678 - i * 29.600} ${184 - i * 15.200}l-6 9`, '#3a1d38', 2))
const frame = p('M36 188L50 181V700H36zM650 181l14 7v512h-14z', '#b5563c') + many(26, (i) => l(`M36 ${206 + i * 19}h14M650 ${206 + i * 19}h14`, '#8c3d28', 1.6)) + r(343, 46, 14, 270, '#c9694a') + r(343, 512, 14, 190, '#c9694a') + p('M36 315h628v14H36zM36 505h628v14H36z', '#e2c08c') + l('M36 317h628M36 507h628', '#fff0c8', 2.400) + p('M36 329h628v-3H36zM36 519h628v-3H36z', '#a67f4d') + r(24, 700, 652, 12, '#8d7f72') + l('M24 701h652', '#c4b6a4', 2)
const chimney = r(520, 34, 40, 92, '#b5563c') + r(520, 34, 13, 92, '#8c3d28') + r(514, 26, 52, 12, '#e2c08c') + g('cs-smoke', e(540, 14, 9, '#fff6e2', 7) + e(550, -2, 12, '#fff6e2', 9) + e(566, -20, 15, '#fff6e2', 11))
const bush = (x: number, k: number) => at(x, 712, e(-14, -10, 16, '#2f6b46', 13) + e(10, -13, 19, '#3b8152', 16) + e(24, -7, 12, '#2f6b46', 10) + many(5, (i) => e(-20 + i * 11, -8 - rnd(i + x) * 14, 3, ['#f29aa9', '#fff0b8', '#e8623c'][i % 3])), k)
const pat = (id: string, w: number, h: number, inn: string) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${inn}</pattern>`

/** Everything but the residents, who are put in the `folk` layer. */
export const houseSvg = () => `<svg class="cs-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${pat('cs-str', 26, 40, r(0, 0, 11, 40, '#e5aa48') + r(13, 0, 1.6, 40, '#b87820'))}${pat('cs-dot', 44, 44, e(10, 12, 3, '#6f9cc4') + p('M32 30a5 5 0 1 0 4 7a6 6 0 0 1-4-7z', '#a9c6dc'))}${pat('cs-fleur', 34, 38, p('M17 6q6 8 0 15q-6-7 0-15z', '#a94a5f') + l('M9 23q8-5 16 0', '#a94a5f', 1.8) + e(0, 32, 2, '#a94a5f') + e(34, 32, 2, '#a94a5f'))}${pat('cs-wave', 40, 24, l('M0 14q10-12 20 0t20 0', '#2f938b', 2.4))}${pat('cs-tile', 22, 22, r(0, 0, 22, 22, '#bfdcc6') + l('M0 0H22M0 0V22', '#93bda1', 1.4))}
  ${(Object.keys(LAMP) as Room[]).map((k) => `<radialGradient id="cs-g-${k}" gradientUnits="userSpaceOnUse" cx="${LAMP[k][0]}" cy="${LAMP[k][1]}" r="${LAMP[k][2]}"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".62"/><stop offset=".5" stop-color="#ffc963" stop-opacity=".16"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><clipPath id="cs-c-${k}"><path d="${SHAPE[k]}"/></clipPath>`).join('')}</defs>
  ${chimney}${next}${mine}${hall}${living}${kitchen}
  <g class="boxes">${([['next', 214, 315], ['living', 236, 700], ['kitchen', 430, 700], ['hall', 190, 505]] as const).map(([k, x, y]) => g(`box box-${k}`, at(x, y, e(4, 0, 34, '#120d20', 3, 'opacity=".3"') + p('M-26 0v-30h44V0z', '#c99a5f') + p('M18 0v-30l14-7V-6z', '#a37640') + p('M-26-30l14-7h44l-14 7z', '#e0b67c') + r(-8, -30, 8, 30, '#ead6b4') + p('M-8-30l14-7h8l-14 7z', '#fff3d6')))).join('')}</g>
  <g class="folk-back"></g>${counter}<g class="folk"></g>${table}${props}
  <g class="lights">${(Object.keys(LAMP) as Room[]).map((k) => `<path class="gl gl-${k}" d="${SHAPE[k]}" fill="url(#cs-g-${k})"/><path class="dk dk-${k}" d="${SHAPE[k]}"/>`).join('')}</g><g class="pr pr-black"><path d="${SHAPE.living}" fill="#050308"/></g>
  ${frame}${roof}${bush(6, 1)}${bush(690, 0.9)}<g class="ring">${(Object.keys(SHAPE) as Room[]).map((k) => `<path class="rg rg-${k}" d="${SHAPE[k]}"/>`).join('')}</g><g class="you">${you}</g></svg>`
const fence = many(46, (i) => p(`M${i * 24} 60V14l7-9 7 9v46z`, '#f3e6cf') + l(`M${i * 24 + 12} 14v44`, '#c9b79a', 2)) + r(-4, 22, 1110, 6, '#f3e6cf') + r(-4, 44, 1110, 6, '#f3e6cf') + l('M-4 29h1110M-4 51h1110', '#c9b79a', 1.6)
/** What grows around the house, for wide screens. */
export const yardSvg = () => `<svg class="cs-fence" viewBox="0 0 1100 60" preserveAspectRatio="xMinYMax slice">${fence}</svg><svg class="cs-tree" viewBox="0 0 260 330">${e(130, 322, 84, '#12243a', 7, 'opacity=".28"')}${p('M112 322q12-60 4-150h30q-6 90 12 150z', '#6b3f26') + p('M112 322q12-60 4-150h10q4 90-2 150z', '#4b2a1a') + l('M132 214q24-10 34-34M126 236q-26-8-34-30', '#6b3f26', 9)}${g('cs-leaf', e(84, 134, 66, '#2b6a45', 58) + e(178, 140, 66, '#2b6a45', 56) + e(130, 84, 78, '#357a4f', 72) + e(108, 70, 46, '#4a9360', 38) + e(168, 116, 34, '#4a9360', 24) + many(9, (i) => e(64 + rnd(i) * 140, 60 + rnd(i + 20) * 110, 7, '#d1553a') + e(62 + rnd(i) * 140, 58 + rnd(i + 20) * 110, 2, '#f7b49c')))}</svg><svg class="cs-bed" viewBox="0 0 400 60">${many(15, (i) => { const x = 14 + i * 26 + rnd(i) * 10, h = 16 + rnd(i + 5) * 22; return l(`M${x} 58q-3-${h / 2} 0-${h}M${x} 52q8-3 9-11M${x} 54q-8-3-9-10`, '#4f9a5e', 2.4) + many(5, (k) => e(x + Math.cos(k * 1.257) * 5, 58 - h + Math.sin(k * 1.257) * 5, 3.6, ['#f29aa9', '#fff0b8', '#e8724f'][i % 3])) + e(x, 58 - h, 3, '#d9962f') })}</svg>`
export const figure = (id: Id, pose?: string) => FIG[id](pose)
