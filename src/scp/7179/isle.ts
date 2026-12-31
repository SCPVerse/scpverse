// The one island of SCP-7179, seen from above and a little to the side, at noon. It is drawn once and every lap uses the same
// drawing: only Paul and what he made change. Nothing moves (the file: no wind, still water), and every shadow lies right
// under its thing, because the sun never leaves the top. There is no light, hour or weather to pass in here.
export type Lap = 'stand' | 'look' | 'eat' | 'talk' | 'raft' | 'cook' | 'tired' | 'house' | 'town' | 'boats' | 'think' | 'down' | 'dark' | 'search' | 'leave' | 'sun'

const f = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`
const l = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const at = (x: number, y: number, k: number, s: string) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`
const under = (w: number, h = 5) => `<ellipse rx="${w}" ry="${h}" fill="#7c5f33" opacity=".42"/>`

/** A tree: its shadow is a disc round its own foot, the shadow of noon. */
const leaf = (a: number) => `<path transform="rotate(${a})" d="M0 0Q18-20 46-8 60 0 66 18 44 6 28 8 12 8 0 0z"/>`
const palm = (x: number, y: number, k = 1) => at(x, y, k, `<ellipse rx="46" ry="13" fill="#5f6f38" opacity=".38"/>${f('M-5 0Q-9-50 2-92h8Q3-50 7 0z', '#8a6238')}<g transform="translate(6 -92)"><g fill="#1f6b46">${[-150, -100, -20, 25, 150].map(leaf).join('')}</g><g fill="#2f8f58">${[-125, -60, 5, 175].map(leaf).join('')}</g><circle cx="-4" cy="5" r="6" fill="#6b4524"/><circle cx="7" cy="6" r="6" fill="#7d5229"/></g>`)
const bush = (x: number, y: number, k = 1, fruit = '') => at(x, y, k, `${under(34, 7)}${f('M-34 0q-8-22 14-26 4-20 24-14 26-2 24 18 14 8 4 22z', '#2b7f52')}${f('M-22-6q0-18 16-18 20-8 26 8-14 4-18 14z', '#46a56b')}${fruit ? [[-16, -12], [2, -26], [16, -10]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="${fruit}"/>`).join('') : ''}`)

/** Paul. The same size and the same clothes at the start and at the end of time. */
const body = (arms: string, legs = 'M-5 0V-22M5 0V-22') => `${under(17, 4.5)}${l(legs, '#c98d62', 6.5)}${f('M-10-36h20v18h-20z', '#e9e4d2')}${f('M-11-60h22v28h-22z', '#c8502f')}${l(arms, '#c98d62', 5.5)}<circle cy="-70" r="9.500" fill="#c98d62"/>${f('M-10-71q0-11 10-11t10 11q-6-5-10-5t-10 5z', '#3b2a1e')}`
const STAND = 'M-12-56l-4 25M12-56l4 25'
const paul = (x: number, y: number, k = 1, arms = STAND) => at(x, y, k, body(arms))
const lying = (x: number, y: number) => at(x, y, 1.7, `<ellipse cx="0" cy="3" rx="46" ry="6" fill="#7c5f33" opacity=".42"/>${l('M14-4H44M14 1H42', '#c98d62', 6.5)}${f('M-2-9h20v13H-2z', '#e9e4d2')}${f('M-28-10H0v14h-28z', '#c8502f')}<circle cx="-37" cy="-3" r="9.500" fill="#c98d62"/>${f('M-46-4q-2-10 8-9 8 0 9 5-10-2-17 4z', '#3b2a1e')}`)
const sitting = (x: number, y: number) => at(x, y, 1.7, `${under(26, 5)}${f('M-11-38h20v30h-20z', '#c8502f')}${l('M-4-6h22l4-14M-2-3h26', '#c98d62', 6.5)}${l('M8-34l12 14', '#c98d62', 5.5)}<circle cx="0" cy="-48" r="9.500" fill="#c98d62"/>${f('M-10-49q0-11 10-11t10 11q-6-5-10-5t-10 5z', '#3b2a1e')}`)
/** Somebody of the house: no face and no difference between them. */
const other = (x: number, y: number) => at(x, y, 1.6, `${under(15, 4)}${f('M-9 0q-3-34 2-60h14q5 26 2 60z', '#f3ecda')}<circle cy="-69" r="9" fill="#d9b48c"/>`)

const hut = (x: number, y: number, k: number, roof: string, wall = '#d9b27a', more = '') => at(x, y, k, `${`<path d="M-50 4h100l6 7H-56z" fill="#7c5f33" opacity=".42"/>`}${f('M-44-46h88V4h-88z', wall)}${f('M-56-44L-30-82h60l26 38z', roof)}${f('M-56-44L-30-82h12l-22 38z', 'rgb(255 255 255 / .2)')}${f('M-10-32h20V4h-20z', '#6b4524')}${f('M-36-30h16v14h-16zM20-30h16v14H20z', '#5d8f9c')}${more}`)
const tall = (x: number, y: number, k: number, roof: string) => hut(x, y, k, roof, '#e0bf8b', `${f('M-34-126h68v46h-68z', '#cfa468')}${f('M-44-124L-22-156h44l22 32z', roof)}${f('M-20-112h14v16h-14zM8-112h14v16H8z', '#5d8f9c')}${l('M-34-84h68', '#fff6e0', 4)}`)
/** The beach house was there before him, and it is always there. */
const beachHouse = at(306, 208, 1.3, `<path d="M-84 4H84l10 9H-94z" fill="#7c5f33" opacity=".42"/>${f('M-76-50h152V4H-76z', '#f7efdd')}${f('M-92-48L-60-98H60l32 50z', '#d9573a')}${f('M-92-48L-60-98h20l-28 50z', '#e9775b')}${f('M-14-36h28V4h-28z', '#3f7d8c')}${f('M-60-34h30v20h-30zM30-34h30v20H30z', '#6fb3c0')}${f('M-84-2H84v8H-84z', '#c9a468')}${l('M-78 0v-46M78 0v-46', '#fff', 5)}`)
const pig = (x: number, y: number, k = 1) => at(x, y, k, `${under(22, 5)}${l('M-11-2v-8M-4-2v-8M7-2v-8M13-2v-8', '#b9746c', 4)}<ellipse cy="-14" rx="20" ry="11" fill="#e39a90"/><circle cx="19" cy="-17" r="8.500" fill="#e39a90"/>${f('M14-24l3-7 6 6z', '#c97c73')}<ellipse cx="26" cy="-15" rx="3" ry="4" fill="#c97c73"/>`)
const bird = (x: number, y: number, c: string) => at(x, y, 1, f('M-15-2Q-7-11 0-2 7-11 15-2 7-4 1 5H-1Q-7-4-15-2z', c))
const fly = (x: number, y: number, c: string) => at(x, y, 1, f('M0 0Q-9-12-11-2-9 5 0 1 9 5 11-2 9-12 0 0z', c))
export const raft = `<svg class="i-raft" viewBox="-80 -100 160 130" aria-hidden="true"><ellipse cy="10" rx="70" ry="12" fill="#0f6f86" opacity=".4"/>${f('M-60-8h120l8 18H-68z', '#a0713c')}${l('M-62-3H62M-65 4H65', '#6b4524', 2.5)}${l('M-34-9l-4 20M34-9l4 20', '#e8d6ac', 4)}${at(0, 0, 0.95, body('M-12-56l-8 20 12 8M12-56l14 16'))}${l('M30-62L20 24', '#6b4524', 5)}</svg>`
const boat = (x: number, y: number, k: number, c: string) => at(x, y, k, `<ellipse cy="9" rx="54" ry="9" fill="#0f6f86" opacity=".4"/>${f('M-52-12H52Q44 12 26 12h-52Q-44 12-52-12z', c)}${f('M-52-12H52v6H-52z', '#fff6e0')}${l('M0-12v-58', '#6b4524', 5)}${f('M4-68L40-20H4z', '#fff6e0')}`)
const field = at(716, 268, 1.15, `${f('M-86-42H70l22 50H-104z', '#b98a4c')}${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => at(-78 + c * 25 - r * 4 + r * c * 1.3, -32 + r * 12, 0.9, f('M0 4Q-9-4-7-11-1-9 0-2 1-11 8-11 9-3 0 4z', '#2f8f58'))).join('')).join('')}`)
const pen = at(836, 336, 1.25, `${under(66, 16)}${pig(-16, 2, 0.9)}${pig(26, 8, 0.8)}${l('M-62 12V-14M-22 18v-26M22 18v-26M62 12V-14M-62-6L-22 0H22L62-6M-62 4L-22 10H22L62 4', '#8a6238', 5)}`)
const fire = at(640, 344, 1.5, `${under(28, 6)}${l('M-18 0L18-6M18 0L-18-6', '#6b4524', 6)}${f('M-10-4q-6-18 6-28 2 12 10 10 8 10 0 18z', '#ef8b2c')}${f('M-24-34h48l-5 18h-38z', '#3d474c')}`)
const plank = (x: number, y: number, a: number, w = 64) => `<path d="M${-w / 2}-4H${w / 2}V4H${-w / 2}z" transform="translate(${x} ${y}) rotate(${a})" fill="${w > 60 ? '#a0713c' : '#c39457'}"/>`

const ROOFS = ['#d9573a', '#2f7f8f', '#e3a13a', '#8d5a9b']
const TOWN: [number, number, number][] = [[196, 142, 0.6], [470, 128, 0.62], [560, 118, 0.6], [650, 132, 0.64], [742, 146, 0.66], [846, 170, 0.7], [150, 206, 0.72], [476, 200, 0.76], [584, 188, 0.76], [694, 206, 0.8], [806, 232, 0.82], [906, 236, 0.74], [196, 284, 0.9], [330, 304, 0.92], [476, 290, 0.9], [612, 280, 0.92], [748, 306, 0.94], [876, 310, 0.86]]
const town = (high: boolean) => TOWN.map(([x, y, k], i) => (high && i % 3 !== 1 ? tall : hut)(x, y, k, ROOFS[(i * 7) % 4])).join('')

const life = bird(150, 62, '#c8502f') + bird(210, 40, '#e3a13a') + bird(866, 56, '#c8502f') + fly(452, 236, '#8d5a9b') + fly(792, 210, '#e3a13a')
/** What is there from the first noon to the last. */
const island = (trees: boolean, inside: string, front: string) => (trees ? palm(118, 176, 0.86) + palm(192, 138, 0.96) + palm(470, 124, 0.9) + palm(560, 112, 1.02) + palm(652, 126, 0.94) + palm(744, 140, 1.06) + palm(852, 172, 0.98) + palm(914, 226, 0.84) + bush(500, 172, 0.9, '#e3a13a') + bush(604, 164, 1, '#c8502f') + bush(706, 182, 0.94) + bush(806, 218, 0.9, '#8d5a9b') + bush(168, 212, 0.9, '#e3a13a') : '') + beachHouse + inside + front

const SPOT = paul(520, 356, 1.7)
const WHAT: Record<Lap, string> = {
  stand: island(true, life, SPOT),
  look: island(true, life + pig(704, 316, 1.5) + pig(800, 344, 1.3), SPOT),
  eat: island(true, life + pig(810, 322, 1.4), at(602, 352, 1.6, `${under(40, 8)}${f('M-34-22h68v8h-68z', '#a0713c')}${l('M-26-14V0M26-14V0', '#6b4524', 5)}<circle cx="-14" cy="-28" r="8" fill="#e3a13a"/><circle cx="2" cy="-28" r="7" fill="#c8502f"/>${f('M12-40h14l-3 18h-8z', '#f7efdd')}`) + sitting(494, 358)),
  talk: island(true, other(664, 344) + other(730, 332) + other(796, 344), paul(520, 352, 1.7, 'M-12-56l-15 13-9-14M12-56l18 9 13-12')),
  raft: island(true, `${at(800, 330, 1.7, `${under(22, 6)}${f('M-10 0l2-15h16l2 15z', '#8a6238')}<ellipse cy="-15" rx="9" ry="4" fill="#e0bf8b"/>`)}`, lying(520, 352)),
  cook: island(true, life + field + pen + fire, paul(540, 352, 1.7, 'M-12-56l-5 25M12-56l24 18')),
  tired: island(true, field + pen + bush(214, 292, 1, '#e3a13a') + bush(150, 262, 0.86, '#c8502f') + fire, sitting(506, 352)),
  house: island(true, field + pen + hut(640, 344, 1.5, '#2f7f8f') + plank(536, 350, -8, 74) + plank(528, 334, 12, 70), paul(446, 356, 1.7, 'M-12-56l-5 25M12-56l20-14')),
  town: island(false, town(false), paul(520, 360, 1.7)),
  boats: island(false, town(true), paul(520, 360, 1.7)),
  think: island(false, town(true), sitting(520, 354)),
  down: island(false, TOWN.filter((_, i) => i % 6 === 0).map(([a, b, k]) => at(a, b, k, f('M-44-30l18-12v14l26-22v18l20-8V4h-64z', '#d9b27a'))).join('') + TOWN.map(([a, b], i) => plank(a, b - 4, (i * 53) % 70 - 35) + plank(a + 34, b + 8, (i * 31) % 80 - 40, 50) + plank(a - 26, b + 10, (i * 77) % 90 - 45, 46)).join(''), paul(520, 360, 1.7)),
  dark: island(true, hut(640, 262, 0.84, '#2f7f8f') + hut(752, 292, 0.9, '#e3a13a'), at(520, 352, 1.7, `${under(24, 5)}${f('M-14-34h26l4 30h-32z', '#c8502f')}${l('M-12-4h26M-12-26l14 12 12-6', '#c98d62', 6)}<circle cx="6" cy="-36" r="9.500" fill="#3b2a1e"/>`)),
  search: island(true, Array.from({ length: 9 }, (_, i) => `<ellipse cx="${250 + i * 66}" cy="${322 + ((i * 37) % 26)}" rx="26" ry="9" fill="#d8b672"/><path d="M${236 + i * 66} ${316 + ((i * 37) % 26)}q14-13 28 0z" fill="#f8ebc4"/>`).join(''), paul(520, 352, 1.7, 'M-12-56l-14 22M12-56l14 22')),
  leave: island(true, '', ''),
  sun: island(true, '', at(520, 352, 1.7, `${under(17, 4.5)}${l('M-5 0V-22M5 0V-22', '#c98d62', 6.5)}${f('M-10-36h20v18h-20z', '#e9e4d2')}${f('M-11-60h22v28h-22z', '#c8502f')}${l(STAND, '#c98d62', 5.5)}<circle cy="-70" r="9.500" fill="#c98d62"/>${f('M-10-68q-3-13 9-13 6 0 8 4-10-1-17 9z', '#3b2a1e')}`)),
}
const outline = `<svg class="i-land is-wide" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">${f('M66 330C40 190 110 96 300 74S730 40 872 96 992 260 976 400 930 640 740 676 330 704 130 672 78 480 66 330z', '#7fd6d8')}${f('M88 336C66 208 130 116 306 96S724 64 856 116 966 268 952 396 906 616 730 652 340 680 152 648 100 476 88 336z', '#f6e3ae')}${f('M88 336C66 208 130 116 306 96S724 64 856 116 966 268 952 396C900 300 640 336 500 330S130 300 88 336z', '#e9d08e')}</svg>
  <svg class="i-land is-tall" viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true">${f('M4 230C-4 90 30 34 130 24S340 6 380 70 404 300 396 460 384 690 220 694 24 690 12 520 8 330 4 230z', '#7fd6d8')}${f('M16 230C8 100 42 52 136 42S328 26 366 84 390 300 382 456 368 672 220 676 38 672 26 516 20 330 16 230z', '#f6e3ae')}${f('M16 230C8 100 42 52 136 42S328 26 366 84 386 170 386 262C330 210 250 236 180 230S50 204 18 262z', '#e9d08e')}</svg>`
export const isle = (k: Lap) => `${outline}<svg class="i-art" viewBox="40 0 920 384" aria-hidden="true">${WHAT[k]}</svg>`
export const boats = `<svg class="i-boats" viewBox="-70 -90 420 120" aria-hidden="true">${boat(0, 0, 1, '#2f7f8f')}${boat(136, 8, 0.8, '#d9573a')}${boat(270, -4, 0.92, '#e3a13a')}</svg>`
