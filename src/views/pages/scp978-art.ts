// SCP-978: the waiting room and everybody in it, in one drawing of 1440 by 900. The same drawing makes the room and every
// photograph: only the film (warm) and what each person is doing (`Mood`) are different. No ids, so it can be repeated.
import type { Key, Person, Who } from './scp978-lines'

/** idle and slip: when the camera is not on them, and what escapes. pose: the smile. look: reading their photo.
 *  after: once the wish is met. wish: only ever in a photograph. */
export type Mood = 'idle' | 'slip' | 'pose' | 'look' | 'after' | 'wish'
export const W = 1440
export const H = 900
export const FLOOR = 735
/** Half the side of what fits in the viewfinder. */
export const HALF = 185
/** Where each of them is, and the height of the head. */
export const AT: Record<Who, [number, number]> = { t: [205, 432], n: [440, 352], b: [670, 420], o: [890, 432], l: [1130, 432] }
export const SPIDER: [number, number] = [1236, 214]

const f1 = (v: number) => Math.round(v * 10) / 10
const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}"${o ? ` ${o}` : ''}/>`
const s = (d: string, c: string, w: number, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? ` ${o}` : ''}/>`
const r = (x: number, y: number, w: number, h: number, f: string, q = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}"${q ? ` rx="${q}"` : ''}${o ? ` ${o}` : ''}/>`
const c = (x: number, y: number, q: number, f: string, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="${f}"${o ? ` ${o}` : ''}/>`
const e = (x: number, y: number, a: number, b: number, f: string, t = 0, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${f}"${t ? ` transform="rotate(${t} ${f1(x)} ${f1(y)})"` : ''}${o ? ` ${o}` : ''}/>`
const g = (x: number, y: number, body: string, t = 0, k = 1, cls = '') => `<g${cls ? ` class="${cls}"` : ''} transform="translate(${f1(x)} ${f1(y)})${t ? ` rotate(${t})` : ''}${k !== 1 ? ` scale(${k})` : ''}">${body}</g>`
const INK = '#1b1a2b'
const SH = 'rgb(27 26 43 / 0.14)'

// ------------------------------------------------ the room, as it is and as the film has it
interface Film { wall: string; line: string; dado: string; rail: string; floor: string; floor2: string; glass: string; slat: string; door: string; frame: string; steel: string }
const COLD: Film = { wall: '#c5cce0', line: '#b6bed6', dado: '#98a4c4', rail: '#7682a8', floor: '#6d779b', floor2: '#626c90', glass: '#dfe6f2', slat: '#aab4cf', door: '#7e8bb2', frame: '#5c678e', steel: '#4d5678' }
const WARM: Film = { wall: '#f3cf9f', line: '#ecc28c', dado: '#d99b6c', rail: '#b8764c', floor: '#a9664a', floor2: '#9b5b42', glass: '#fff3cf', slat: '#f0c98d', door: '#c98a5c', frame: '#9a5f3d', steel: '#7a4a38' }

const chair = (x: number, k: Film, warm: boolean) => {
  const a = warm ? '#4f9a86' : '#4b8f9b'
  const b = warm ? '#3b7a6b' : '#38727f'
  return g(x, FLOOR, e(0, 2, 74, 9, SH) + s('M-46 -122L-54 0M46 -122L54 0M-34 -122L-38 -14M34 -122L38 -14', k.steel, 7) + p('M-56 -262q0 -16 16 -17q40 -5 80 0q16 1 16 17l4 118h-120z', a) + p('M-42 -250q42 -6 84 0l1 26q-43 -6 -86 0z', b, 'opacity=".5"') + r(-64, -146, 128, 26, b, 12) + r(-64, -148, 128, 15, a, 8))
}
export const room = (warm: boolean, ex = 400, chairs = true) => {
  const k = warm ? WARM : COLD
  const w0 = -ex
  const w = W + ex * 2
  let o = r(w0, -200, w, 894, k.wall)
  for (let x = w0 + 60; x < W + ex; x += 120) o += r(x, -200, 3, 670, k.line)
  o += r(w0, 470, w, 224, k.dado) + r(w0, 462, w, 14, k.rail) + r(w0, 474, w, 5, 'rgb(27 26 43 / 0.12)')
  for (let x = w0 + 40; x < W + ex; x += 160) o += r(x, 500, 132, 150, 'rgb(255 255 255 / 0.09)', 4)
  o += r(w0, 676, w, 20, k.rail) + r(w0, 694, w, 326, k.floor)
  for (let x = w0 - 300; x < W + ex + 300; x += 150) o += p(`M${x} 694h6L${f1(x + (x - 720) * 0.66 + 8)} 1020h-13z`, k.floor2)
  o += r(w0, 776, w, 4, k.floor2)
  // a door with a pane in it, and the hours of the test beside it
  o += r(492, 236, 136, 458, k.frame) + r(502, 246, 116, 448, k.door) + r(526, 276, 68, 116, k.glass) + s('M526 334h68M560 276v116', k.frame, 3) + c(604, 490, 7, k.steel) + r(514, 640, 92, 40, k.frame, 2, 'opacity=".5"')
  // blinds
  o += r(938, 214, 246, 166, k.frame) + r(948, 224, 226, 146, k.glass)
  for (let i = 0; i < 9; i++) o += r(948, 224 + i * 17, 226, 8, k.slat)
  o += s('M988 224v146M1134 224v146', k.frame, 2) + r(930, 380, 262, 10, k.rail)
  // a clock, and a framed leaf
  o += c(740, 262, 37, k.steel) + c(740, 262, 30, warm ? '#fff6dd' : '#eef1f8') + s('M740 262V242M740 262L753 268', INK, 4) + c(740, 262, 3.4, INK)
  o += r(262, 228, 96, 118, k.steel) + r(271, 237, 78, 100, warm ? '#fff0cf' : '#e6eaf4') + s('M310 322V262', '#5a7d63', 4) + e(296, 284, 16, 7, '#6f9a78', 32) + e(324, 276, 16, 7, '#5f8a69', -32) + e(310, 256, 7, 13, '#7fae88')
  // a plant that somebody waters
  o += g(1372, FLOOR, e(0, 2, 48, 7, SH) + s('M0 -90Q-6 -170 -42 -196M0 -90Q4 -190 6 -236M0 -90Q10 -160 46 -186M0 -90Q-18 -130 -54 -138M0 -90Q22 -126 56 -130', '#47714f', 6) + e(-44, -198, 24, 10, '#5e9068', 30) + e(6, -240, 11, 26, '#6ea277') + e(48, -188, 24, 10, '#5e9068', -30) + e(-56, -139, 22, 9, '#6ea277', 6) + e(58, -131, 22, 9, '#4f7f59', -6) + p('M-34 -92h68l-9 90h-50z', warm ? '#c8643f' : '#a7707a') + r(-38, -98, 76, 16, warm ? '#d9764d' : '#b87f89', 3))
  return o + (!chairs ? '' : chair(AT.t[0], k, warm) + chair(AT.o[0], k, warm) + chair(AT.l[0], k, warm) + chair(1262, k, warm))
}
/** The spider, on its thread under the ceiling; and the web it would like. */
export const spider = (wish: boolean) => {
  const [x, y] = SPIDER
  const body = g(x, y, s('M-3 -2L-15 -11L-19 -3M-3 1L-16 3L-20 11M3 -2L15 -11L19 -3M3 1L16 3L20 11', INK, 2) + e(0, 3, 6.5, 8, INK) + c(0, -6, 4.4, INK))
  if (!wish) return s(`M${x} -200V${y - 8}`, '#eef1fb', 1.4, 'opacity=".8"') + body
  let o = ''
  const n = 14
  const pt = (i: number, q: number) => { const a = (i / n) * Math.PI * 2 + 0.2; const k = q * (1 + 0.07 * Math.sin(i * 2.7)); return [x + Math.cos(a) * k, y + Math.sin(a) * k] }
  for (let i = 0; i < n; i++) { const a = pt(i, 420); o += `M${x} ${y}L${f1(a[0])} ${f1(a[1])}` }
  for (let q = 24; q < 330; q += 22 + q * 0.05) for (let i = 0; i < n; i++) { const a = pt(i, q); const b = pt(i + 1, q); const m = pt(i + 0.5, q * 0.9); o += `M${f1(a[0])} ${f1(a[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(b[0])} ${f1(b[1])}` }
  return s(o, '#fffdf3', 2.4, 'opacity=".94"') + body
}

// ------------------------------------------------ faces
type Eyes = 'open' | 'shut' | 'glad' | 'left' | 'right' | 'down' | 'up'
type Mouth = 'flat' | 'smile' | 'pose' | 'laugh' | 'oh' | 'small'
interface Face { skin: string; dark: string; eyes: Eyes; mouth: Mouth; brow?: number; blush?: boolean; browC?: string }
const face = (q: Face) => {
  const [dx, dy] = q.eyes === 'left' ? [-3.4, 0] : q.eyes === 'right' ? [3.4, 0] : q.eyes === 'down' ? [0, 4] : q.eyes === 'up' ? [-2, -4] : [0, 0]
  const b = q.brow ?? 0
  const eye = (k: number) => q.eyes === 'shut' ? s(`M${k * 14 - 7} -3q7 6 14 0`, INK, 3.4) : q.eyes === 'glad' ? s(`M${k * 14 - 7} 0q7 -9 14 0`, INK, 3.6) : e(k * 14, -2, 7.4, 6.6, '#fffaf2') + c(k * 14 + dx, -2 + dy * 0.7, 4.3, INK) + (q.eyes === 'down' ? p(`M${k * 14 - 8.5} -4a8.5 7.6 0 0 1 17 0z`, q.skin) : '')
  const m = q.mouth === 'flat' ? s('M-8 21h16', q.dark, 3.4) : q.mouth === 'small' ? s('M-8 19q8 6 16 0', q.dark, 3.4) : q.mouth === 'smile' ? s('M-12 17q12 12 24 0', q.dark, 3.8)
    : q.mouth === 'pose' ? p('M-15 14h30q-1 13 -15 13t-15 -13z', '#fffdf6', `stroke="${q.dark}" stroke-width="2.6" stroke-linejoin="round"`) + s('M-5 15v10M5 15v10', 'rgb(27 26 43 / 0.16)', 1.4)
    : q.mouth === 'laugh' ? p('M-14 13h28q0 18 -14 18t-14 -18z', '#7d2430') + p('M-12 14h24l-2 5h-20z', '#fffdf6') : e(0, 21, 6.4, 8.6, '#6d2230')
  return p('M6 -39.400a35 40 0 0 1 0 78.800q34 -39 0 -78.800z', SH) + (q.blush ? e(-21, 12, 9, 6, '#e0574f', 0, 'opacity=".5"') + e(21, 12, 9, 6, '#e0574f', 0, 'opacity=".5"') : '')
    + `<g class="ey">${eye(-1)}${eye(1)}</g>` + s(`M-22 ${-15 - b}q8 -5 15 ${b * 0.8}M22 ${-15 - b}q-8 -5 -15 ${b * 0.8}`, q.browC ?? INK, 3.6) + s('M1 1q5 8 -3 9', q.dark, 2.6, 'opacity=".75"') + m
}
const skull = (skin: string) => e(-35, 3, 7, 10, skin) + e(35, 3, 7, 10, skin) + e(0, 0, 35, 40, skin)
const hand = (x: number, y: number, skin: string) => c(x, y, 11.5, skin)
/** An arm: shoulder, elbow, wrist. */
const arm = (a: number[], w: number, col: string, skin: string, edge = '') => s(`M${a[0]} ${a[1]}Q${a[2]} ${a[3]} ${a[4]} ${a[5]}`, col, w) + (edge ? s(`M${f1(a[4] - (a[4] - a[2]) * 0.1)} ${f1(a[5] - (a[5] - a[3]) * 0.1)}L${a[4]} ${a[5]}`, edge, w) : '') + hand(a[4] + (a[4] - a[2]) * 0.16, a[5] + (a[5] - a[3]) * 0.16, skin)
/** The photo they were given, held where they can read it. */
const card = (x: number, y: number, t = 0) => g(x, y, r(-20, -24, 40, 48, '#fffdf6', 2, 'stroke="#1b1a2b" stroke-opacity=".25" stroke-width="1.5"') + r(-15, -19, 30, 30, '#e8a765'), t)

// ------------------------------------------------ Teresa: 58, the album is hers, and so are the boots
const T_SKIN = '#b9805c', T_DARK = '#6b3a2c', T_HAIR = '#d9d7de', T_TOP = '#7b3f6b', T_TOP2 = '#653158'
const tHead = (x: number, y: number, t: number, q: Partial<Face>) => g(x, y, c(0, -40, 19, '#c6c4ce') + e(0, -8, 41, 43, T_HAIR) + skull(T_SKIN) + p('M-37 -4C-40 -46 -14 -48 0 -47C16 -48 40 -44 37 -4C32 -22 22 -29 4 -30C-14 -30 -30 -22 -37 -4z', T_HAIR) + s('M-10 -45q8 6 20 1', '#bdbbc6', 2.6) + face({ skin: T_SKIN, dark: T_DARK, eyes: 'open', mouth: 'flat', browC: '#a5a2b0', ...q }) + c(-36, 16, 4, '#f0c95a') + c(36, 16, 4, '#f0c95a'), t)
const sock = (x: number, y: number, t: number) => g(x, y, r(-12, -44, 24, 40, '#fff7ea', 6) + r(-12, -38, 24, 7, '#d3462e') + r(-12, -24, 24, 7, '#d3462e') + p('M-13 -10q-3 16 13 16h14q12 0 9 -10q-4 -8 -14 -10z', '#fff7ea') + p('M14 6q12 0 9 -10q-3 -5 -9 -7z', '#d3462e'), t)
const boot = (x: number, y: number, t = 0) => g(x, y, r(-14, -58, 28, 48, '#33304a', 5) + p('M-14 -22h28q20 2 22 16v6h-50z', '#33304a') + r(-15, -3, 52, 6, '#1f1d30', 2) + r(-15, -60, 30, 7, '#4b4768', 3), t)
export const teresa = (m: Mood) => {
  const [x] = AT.t
  if (m === 'wish') return g(x, FLOOR, boot(-84, 0, -4) + boot(-52, 2, 86)
    + g(126, 0, e(4, 2, 42, 6, SH) + s('M-24 -76L-30 0M24 -76L30 0', '#7a4a38', 6) + r(-36, -88, 74, 18, '#8d5536', 8))
    + p('M-58 -190Q-62 -246 -14 -254H22Q62 -246 56 -180L40 -110H-54z', T_TOP)
    + sock(120, -92, 60) + sock(146, -94, 78)
    + p('M-66 -196Q-20 -222 52 -196Q84 -160 128 -142Q142 -124 128 -98Q90 -92 58 -70Q20 -44 -56 -46Q-76 -96 -66 -196z', '#e2b04a') + p('M-62 -158Q0 -180 70 -152Q104 -132 134 -124L131 -108Q96 -112 62 -130Q0 -158 -64 -138zM-61 -92Q0 -112 58 -82L48 -66Q0 -92 -59 -72z', '#c9582f', 'opacity=".85"')
    + hand(-22, -196, T_SKIN) + hand(6, -192, T_SKIN) + p('M8 -262h34l4 26h-36z', T_SKIN) + tHead(38, -286, 24, { eyes: 'shut', mouth: 'oh' }))
  const off = m === 'after'
  const legs = off ? boot(-98, 2, -5) + boot(-70, 4, 4) + s('M-22 -112Q-30 -70 4 -40M22 -112Q32 -70 -4 -40', T_SKIN, 21) + sock(-14, -2, 8) + sock(18, -4, -4) : s('M-22 -112V-46M22 -112V-46', T_SKIN, 21) + g(-24, 0, boot(0, 0)) + g(20, 0, boot(0, 0))
  const lift = m === 'slip'
  const body = legs + p('M-58 -190Q-60 -244 -22 -252H22Q60 -244 58 -190L52 -112H-52z', T_TOP) + p('M-15 -254L0 -196L15 -254z', '#fff7ea') + s('M0 -196V-124', T_TOP2, 3) + p('M-56 -126Q0 -142 56 -126L48 -88Q0 -78 -48 -88z', '#2f3a63')
    + p('M-15 -270h30v18q-15 14 -30 0z', T_SKIN) + p('M-15 -262q15 14 30 0v8q-15 12 -30 0z', SH)
    + (m === 'look' ? '' : off ? '' : p('M-34 -140h68l6 44h-80z', '#a5552f') + r(-38, -106, 76, 12, '#8a4323', 3) + s('M-18 -140q18 -26 36 0', '#8a4323', 5) + c(0, -124, 5, '#f0c95a'))
  const arms = m === 'look' ? card(0, -168, -4) + arm([-48, -226, -72, -166, -26, -156], 24, T_TOP, T_SKIN) + arm([48, -226, 72, -166, 26, -156], 24, T_TOP, T_SKIN)
    : off ? arm([-48, -226, -80, -170, -24, -152], 24, T_TOP, T_SKIN) + arm([48, -226, 80, -170, 22, -148], 24, T_TOP, T_SKIN)
    : lift ? arm([-48, -226, -78, -176, -18, -146], 24, T_TOP, T_SKIN) : arm([-48, -226, -78, -176, -18, -146], 24, T_TOP, T_SKIN) + arm([48, -226, 78, -176, 18, -146], 24, T_TOP, T_SKIN)
  const h = m === 'pose' ? tHead(0, -303, 0, { mouth: 'pose', brow: 4 }) : m === 'look' ? tHead(0, -300, -3, { eyes: 'down', mouth: 'small' }) : off ? tHead(3, -301, 5, { eyes: 'glad', mouth: 'smile' }) : lift ? tHead(2, -300, 7, { eyes: 'shut', mouth: 'oh', brow: 4 }) : tHead(0, -302, 0, { eyes: 'right', mouth: 'flat' })
  return g(x, FLOOR, body + arms + h + (lift ? arm([48, -226, 88, -210, 22, -276], 24, T_TOP, T_SKIN) : ''))
}

// ------------------------------------------------ Nilo: the guard, and a foot that gives him away
const N_SKIN = '#7a4c36', N_DARK = '#3c1f1a', N_TOP = '#2c3a6b', N_TOP2 = '#1f2a52'
const nHead = (x: number, y: number, t: number, q: Partial<Face>) => g(x, y, skull(N_SKIN) + p('M-35 0Q-40 -44 0 -45Q40 -44 35 0Q33 -20 25 -25Q0 -34 -25 -25Q-33 -20 -35 0z', '#17141f') + face({ skin: N_SKIN, dark: N_DARK, eyes: 'open', mouth: 'flat', browC: '#17141f', ...q }) + p('M-14 33q14 7 28 0q-3 8 -14 8t-14 -8z', '#17141f', 'opacity=".55"'), t)
const shoe = (x: number, y: number, t = 0, red = false) => g(x, y, p('M-14 -17h27q21 3 23 14v3h-50z', red ? '#d3262e' : '#17141f') + (red ? p('M10 -14q24 2 26 11v3h-21z', '#fffdf6') : '') + r(-15, -2, 52, 5, red ? '#7d1620' : '#0c0b14', 2), t)
const nShirt = (open = false) => p('M-62 -214Q-62 -318 -24 -324H24Q62 -318 62 -214L54 -176H-54z', N_TOP) + s('M0 -300V-182', N_TOP2, 3) + (open ? p('M-20 -326L0 -272L20 -326z', N_SKIN) + p('M-24 -326L-2 -272L-32 -296zM24 -326L2 -272L32 -296z', '#3d4d86') : p('M-20 -326L0 -302L20 -326z', N_SKIN) + p('M-24 -328L0 -304L-20 -292zM24 -328L0 -304L20 -292z', '#3d4d86') + p('M-6 -304h12l4 70l-10 14l-10 -14z', '#17141f')) + r(20, -276, 24, 15, '#e9c85a', 3) + r(-56, -190, 112, 16, '#17141f', 2) + r(-10, -191, 20, 18, '#cfd3e2', 2)
export const nilo = (m: Mood, bird = false, at = AT.n[0]) => {
  if (m === 'wish') return g(at, FLOOR, e(-10, 2, 82, 9, SH)
    + g(0, 0, s('M-20 -176Q-34 -96 -18 -18', N_TOP2, 38) + s('M20 -176Q70 -140 78 -96L124 -70', N_TOP2, 34) + shoe(-22, 0, 0, true) + shoe(130, -68, -46, true)
    + g(0, -176, g(0, 176, nShirt(true) + arm([-50, -292, -112, -262, -62, -204], 28, N_TOP, N_SKIN) + arm(bird ? [48, -296, 104, -286, 118, -340] : [48, -296, 104, -330, 92, -402], 28, N_TOP, N_SKIN)
    + p('M-15 -344h30v22q-15 16 -30 0z', N_SKIN) + nHead(-6, -383, -9, { eyes: 'glad', mouth: 'laugh', brow: 5 }) + (bird ? finch(122, -364, 'sing', true) : '')), -7)))
  const tap = m === 'slip' || m === 'after'
  const hip = m === 'after' ? 4 : 0
  const legs = s(`M-22 -176V-18`, N_TOP2, 38) + s(tap ? 'M22 -176Q34 -96 28 -20' : 'M22 -176V-18', N_TOP2, 38) + shoe(-30, 0) + shoe(20, 0, tap ? -17 : 0)
  const arms = m === 'look' ? card(0, -238, 5) + arm([-52, -292, -84, -230, -26, -226], 28, N_TOP, N_SKIN) + arm([52, -292, 84, -230, 26, -226], 28, N_TOP, N_SKIN)
    : m === 'after' ? arm([-52, -292, -100, -258, -66, -214], 28, N_TOP, N_SKIN) + arm([52, -292, 98, -262, 78, -318], 28, N_TOP, N_SKIN) : arm([-52, -292, -82, -226, -14, -196], 28, N_TOP, N_SKIN) + arm([52, -292, 82, -226, 14, -196], 28, N_TOP, N_SKIN)
  const h = m === 'pose' ? nHead(0, -384, 0, { mouth: 'pose', brow: 4 }) : m === 'look' ? nHead(0, -380, 3, { eyes: 'down', mouth: 'small', blush: true }) : m === 'after' ? nHead(-3, -383, -7, { eyes: 'glad', mouth: 'smile' }) : m === 'slip' ? nHead(0, -383, 6, { eyes: 'shut', mouth: 'small', brow: 3 }) : nHead(0, -383, 0, { eyes: 'left', mouth: 'flat', brow: -2 })
  return g(at, FLOOR, e(0, 2, 70, 8, SH) + legs + g(hip, 0, nShirt() + arms + p('M-15 -344h30v20q-15 12 -30 0z', N_SKIN) + h, hip ? -2 : 0))
}
/** Both at once: he leads, and she does not wake up. */
const slow = () => g(322, FLOOR, e(0, 2, 104, 10, SH)
  + s('M22 -176V-18M62 -176V-18', N_TOP2, 36) + shoe(14, 0, 0, true) + shoe(58, 0, 0, true)
  + g(42, 0, nShirt(true) + p('M-15 -344h30v22q-15 16 -30 0z', N_SKIN))
  + s('M-52 -128Q-44 -70 -14 -34M-26 -128Q-12 -70 22 -34', T_SKIN, 20) + sock(-10, -10, 4) + sock(26, -12, 4)
  + p('M-88 -206Q-84 -262 -46 -270H-14Q20 -262 14 -200L6 -150H-78z', T_TOP) + p('M-80 -156Q-34 -170 8 -156L20 -84Q-36 -66 -94 -84z', '#2f3a63')
  + p('M-34 -290h30v24q-15 10 -30 0z', T_SKIN)
  + nHead(46, -386, -5, { eyes: 'shut', mouth: 'smile', brow: 2 }) + tHead(-10, -318, 22, { eyes: 'shut', mouth: 'small' })
  + arm([84, -290, 112, -216, -22, -204], 28, N_TOP, N_SKIN) + arm([-74, -240, -120, -252, -128, -300], 24, T_TOP, T_SKIN) + arm([-2, -250, 40, -262, 66, -300], 23, T_TOP, T_SKIN))

// ------------------------------------------------ the finch
/** A zebra finch, feet at the point given. */
export const finch = (x: number, y: number, how: 'sit' | 'sing' | 'look' = 'sit', flip = false) => g(x, y, `<g transform="scale(${flip ? -1 : 1} 1)">` + s('M-4 -4V2M5 -4V2', '#d9722e', 2.6)
  + p('M-16 -14L-46 -2L-40 -14L-20 -26z', '#2a2937') + s('M-41 -6l4 -6M-34 -9l4 -6', '#fffdf6', 3) + p('M-22 -20Q-20 -40 2 -41Q24 -38 21 -18Q14 -2 -4 -3Q-20 -5 -22 -20z', '#8f93a6') + p('M20 -24Q18 -3 -2 -3Q6 -14 4 -30z', '#fffaf0') + p('M-18 -24Q-4 -34 5 -22Q0 -8 -14 -10z', '#6e7288') + p('M-4 -9q-8 6 -16 0q8 -4 16 0z', '#b05a31')
  + g(12, -44, c(0, 0, 14.5, '#9aa0b4') + e(3, 4, 6.6, 6, '#e2803a') + c(5, -4, 3.2, INK) + c(6, -5, 1, '#fff') + s('M-1 3v7', INK, 2) + (how === 'sing' ? p('M11 -5L28 -9L13 0zM12 1L25 6L11 5z', '#e2502e') : p('M11 -5L27 0L11 5z', '#e2502e')), how === 'look' ? -14 : 0) + '</g>', 0, 1, 'fz')
const cage = (open: boolean, bird: string) => {
  const [x] = AT.b
  let bars = ''
  for (let i = -3; i <= 3; i++) bars += `M${i * 20} ${open && Math.abs(i) < 2 ? -290 : -218}V${-344 - Math.sqrt(Math.max(0, 1 - (i / 3.6) ** 2)) * 34}`
  return g(x, FLOOR, e(0, 2, 46, 7, SH) + s('M0 -206V-8', '#3b3f58', 9) + p('M-38 0q4 -14 38 -14t38 14z', '#3b3f58')
    + p('M-68 -218V-344Q-62 -384 0 -386Q62 -384 68 -344V-218z', 'rgb(255 255 255 / 0.2)') + s('M-34 -262h68', '#a9743f', 6)
    + bird + s(bars, '#59607f', 3) + s('M-68 -218V-344Q-62 -384 0 -386Q62 -384 68 -344V-218M-68 -300h136', '#3b3f58', 5) + r(-74, -224, 148, 18, '#3b3f58', 5) + c(0, -392, 8, '#3b3f58')
    + (open ? r(-28, -290, 54, 64, 'none', 3, 'stroke="#3b3f58" stroke-width="4"') + p('M26 -290l40 14v62l-40 -14z', 'none', 'stroke="#3b3f58" stroke-width="4.5" stroke-linejoin="round"') + s('M36 -286v60M50 -281v60', '#59607f', 3) : r(-26, -290, 52, 62, 'none', 3, 'stroke="#3b3f58" stroke-width="4"') + c(20, -258, 4, '#e9c85a')))
}
/** Only a wing and some tail, on its way out of the picture at `x`, the left edge. */
const gone = (x: number, y: number, tie: boolean) => (tie ? g(x + 38, y + 22, p('M-7 0h14l4 14l10 84l-15 19l-15 -17l-2 -84z', '#7d8296') + s('M-5 34l16 -8M-6 58l20 -9M-7 82l22 -10', '#6a6f84', 4), -8) : '') + g(x, y, p('M30 4L104 34L96 16L112 14L38 -14z', '#2a2937') + s('M84 24l5 -12M72 19l5 -12', '#fffdf6', 4) + p('M-40 -22Q0 -40 40 -12Q44 10 -10 18z', '#8f93a6') + p('M-6 -14Q10 -96 82 -118Q76 -96 86 -92Q70 -80 76 -72Q58 -64 60 -52Q44 -44 38 -8z', '#6e7288') + p('M-4 -14Q8 -78 60 -98Q42 -60 26 -12z', '#8f93a6'), tie ? 84 : 0)
export const birdAt = (m: Mood) => m === 'after' ? cage(true, '') + finch(AT.b[0] + 4, FLOOR - 399, 'sing') : cage(false, finch(m === 'pose' ? 2 : -2, -266, m === 'slip' ? 'look' : m === 'look' ? 'look' : 'sit', m === 'slip'))

// ------------------------------------------------ Otávio: nine years in a grey tie
const O_SKIN = '#eec2a0', O_DARK = '#a4583f', O_COAT = '#f7f8fc', O_COAT2 = '#d5daea'
const oHead = (x: number, y: number, t: number, q: Partial<Face>) => g(x, y, p('M-37 -6Q-44 -26 -31 -28L-28 10zM37 -6Q44 -26 31 -28L28 10z', '#8b8794') + skull(O_SKIN) + e(-10, -27, 11, 5, '#fff', -20, 'opacity=".45"') + p('M-34 6Q-32 16 -20 12Q-8 6 0 8Q8 6 20 12Q32 16 34 6Q35 46 0 47Q-35 46 -34 6z', '#8b8794') + e(0, 21, 17, 9, O_SKIN) + face({ skin: O_SKIN, dark: O_DARK, eyes: 'open', mouth: 'flat', browC: '#8b8794', ...q }) + `<g fill="none" stroke="#3a3f63" stroke-width="3"><circle cx="-14" cy="-2" r="12.5"/><circle cx="14" cy="-2" r="12.5"/><path d="M-1.500 -3q1.500 -2 3 0M-27 -4l-8 -2M27 -4l8 -2"/></g>`, t)
const tie = (dots: boolean) => p('M-8 -252h16l5 14l-13 7l-13 -7z', dots ? '#e9a814' : '#70768c') + p('M-8 -234h16l9 74l-17 20l-17 -20z', dots ? '#f5bd2c' : '#7d8296') + (dots ? [[-2, -220], [6, -206], [-7, -200], [2, -188], [10, -176], [-8, -178], [0, -164], [-1, -243]].map(([a, b]) => c(a, b, 3.4, '#2450b8')).join('') : s('M-7 -212l14 -7M-9 -194l19 -9M-11 -176l23 -11', '#6a6f84', 3.4))
const oBody = (dots: boolean | null) => s('M-22 -112V-14M22 -112V-14', '#4a4f6b', 34) + shoe(-32, 0) + shoe(16, 0) + p('M-60 -188Q-62 -246 -22 -254H22Q62 -246 60 -188L64 -96H-64z', O_COAT) + p('M-20 -254L0 -140L20 -254z', '#c9d6ee') + (dots === null ? s('M0 -228V-150', '#a9b8d8', 2.4) + p('M-18 -256L0 -232L-14 -224zM18 -256L0 -232L14 -224z', '#e6edf9') : tie(dots) + p('M-18 -256L-2 -240L-14 -228zM18 -256L2 -240L14 -228z', '#e6edf9')) + p('M-22 -254L-30 -196L-6 -140L-24 -136L-62 -170zM22 -254L30 -196L6 -140L24 -136L62 -170z', O_COAT2, 'opacity=".75"') + p('M-54 -122Q0 -136 54 -122L46 -88Q0 -80 -46 -88z', '#4a4f6b') + r(30, -186, 20, 5, '#b9c0d6') + r(36, -200, 4, 18, '#d3262e', 1) + p('M-14 -270h28v16q-14 10 -28 0z', O_SKIN)
export const otavio = (m: Mood, cup = false) => {
  const pat = m === 'slip'
  const has = m === 'after' || m === 'wish'
  const arms = m === 'look' ? card(0, -166, -3) + arm([-50, -226, -76, -166, -26, -154], 26, O_COAT, O_SKIN, O_COAT2) + arm([50, -226, 76, -166, 26, -154], 26, O_COAT, O_SKIN, O_COAT2)
    : arm([-50, -226, -84, -168, -30, -126], 26, O_COAT, O_SKIN, O_COAT2) + (cup ? arm([50, -226, 92, -176, 52, -192], 26, O_COAT, O_SKIN, O_COAT2) + mug(56, -196) : pat || m === 'after' ? arm([50, -226, 86, -170, 20, -186], 26, O_COAT, O_SKIN, O_COAT2) : arm([50, -226, 84, -168, 30, -126], 26, O_COAT, O_SKIN, O_COAT2))
  const h = m === 'pose' || m === 'wish' ? oHead(0, -304, 0, { mouth: 'pose', brow: 4 }) : m === 'look' ? oHead(0, -300, 3, { eyes: 'down', mouth: 'smile', blush: true }) : m === 'after' ? oHead(0, -305, -4, { eyes: 'glad', mouth: 'laugh' }) : pat ? oHead(0, -298, 4, { eyes: 'down', mouth: 'flat', brow: -2 }) : oHead(0, -302, 0, { eyes: 'up', mouth: 'flat' })
  return g(AT.o[0], FLOOR, oBody(has) + arms + h)
}

// ------------------------------------------------ Lia, two coffees and the chair beside her
const L_SKIN = '#c98d68', L_DARK = '#7d3f30', L_TOP = '#d9912e', L_TOP2 = '#bd7820'
const mug = (x: number, y: number, steam = false) => g(x, y, (steam ? s('M-4 -28q-6 -8 0 -15q6 -8 0 -15M6 -26q-5 -7 0 -13q5 -6 0 -12', '#fffdf6', 3, 'opacity=".7"') : '') + p('M-13 -20h26l-4 40h-18z', '#fffdf6') + p('M-12 -7h24l-1.500 14h-21z', '#b35a35') + r(-15, -25, 30, 7, '#3a3550', 3))
const lHead = (x: number, y: number, t: number, q: Partial<Face>) => g(x, y, [[-34, -10, 22], [34, -10, 22], [-24, -34, 21], [24, -34, 21], [0, -44, 21], [-40, 14, 17], [40, 14, 17], [-36, 34, 14], [36, 34, 14]].map(([a, b, k]) => c(a, b, k, '#2a1a24')).join('') + skull(L_SKIN) + [[-22, -28, 13], [-4, -33, 13], [14, -31, 13], [27, -22, 10]].map(([a, b, k]) => c(a, b, k, '#2a1a24')).join('') + face({ skin: L_SKIN, dark: L_DARK, eyes: 'open', mouth: 'flat', browC: '#2a1a24', ...q }), t)
const lLegs = s('M-20 -112V-14M20 -112V-14', '#3f5f95', 32) + g(-30, 0, p('M-13 -20h26q20 4 22 17v3h-48z', '#fffdf6') + r(-14, -2, 50, 5, '#d3462e', 2)) + g(12, 0, p('M-13 -20h26q20 4 22 17v3h-48z', '#fffdf6') + r(-14, -2, 50, 5, '#d3462e', 2))
const lTorso = p('M-54 -188Q-56 -244 -20 -252H20Q56 -244 54 -188L52 -110H-52z', L_TOP) + s('M-50 -122h100', L_TOP2, 9) + p('M-19 -254q19 20 38 0l3 8q-22 22 -44 0z', L_TOP2) + p('M-52 -120Q0 -134 52 -120L44 -90Q0 -82 -44 -90z', '#3f5f95') + p('M-14 -272h28v18q-14 14 -28 0z', L_SKIN)
/** Her father, only ever in a photograph. */
const father = () => g(1262, FLOOR, s('M-22 -112V-14M22 -112V-14', '#6b5a48', 36) + g(-32, 0, p('M-14 -18h28q20 3 22 15v3h-50z', '#4a2f24')) + g(16, 0, p('M-14 -18h28q20 3 22 15v3h-50z', '#4a2f24'))
  + g(0, -110, g(0, 110, p('M-62 -186Q-62 -244 -22 -252H22Q62 -244 60 -186L58 -104H-58z', '#8fb0a0') + s('M-40 -236V-108M-14 -248V-108M14 -248V-108M40 -236V-108M-60 -206h120M-60 -170h120M-58 -136h116', '#7598888c', 4) + s('M-28 -250L-24 -110M28 -250L24 -110', '#a5402c', 8) + p('M-56 -122Q0 -136 56 -122L48 -88Q0 -80 -48 -88z', '#6b5a48') + p('M-14 -270h28v18q-14 12 -28 0z', '#b87a58')
    + g(-14, -302, skull('#b87a58') + p('M-36 -2Q-40 -14 -34 -22L-30 2zM36 -2Q40 -14 34 -22L30 2z', '#f1eee8') + face({ skin: '#b87a58', dark: '#6b3a2c', eyes: 'glad', mouth: 'laugh', browC: '#f1eee8', brow: 4 }) + p('M-20 16Q-10 5 0 11Q10 5 20 16Q9 19 0 15Q-9 19 -20 16z', '#f6f3ee') + p('M-40 -18Q-36 -50 2 -50Q38 -48 40 -18Q0 -30 -40 -18z', '#5b6b52') + p('M-42 -16Q-10 -32 24 -22L18 -13Q-14 -20 -42 -9z', '#495743'), -8)
    + arm([-50, -224, -92, -164, -44, -166], 27, '#8fb0a0', '#b87a58') + mug(-46, -178, true) + arm([50, -224, 86, -168, 34, -126], 27, '#8fb0a0', '#b87a58')), -5))
/** `cup`: where the second coffee ended up. */
export const lia = (m: Mood, cup: 'hand' | 'chair' | 'gone' | 'offer' = 'hand') => {
  if (m === 'wish') return g(AT.l[0], FLOOR, lLegs + g(0, -110, g(0, 110, lTorso + arm([-46, -224, -84, -168, -24, -160], 24, L_TOP, L_SKIN) + mug(-20, -174, true) + arm([46, -224, 82, -170, 42, -134], 24, L_TOP, L_SKIN) + lHead(20, -298, 20, { eyes: 'shut', mouth: 'smile' })), 9)) + father()
  const one = cup !== 'hand'
  const side = m === 'slip'
  const arms = m === 'look' ? card(0, -168, 4) + arm([-46, -224, -74, -166, -26, -156], 24, L_TOP, L_SKIN) + arm([46, -224, 74, -166, 26, -156], 24, L_TOP, L_SKIN)
    : cup === 'offer' ? arm([46, -224, 84, -172, 30, -134], 24, L_TOP, L_SKIN) + arm([-46, -224, -80, -190, -72, -140], 24, L_TOP, L_SKIN) + mug(-72, -140, true) : one ? mug(0, -176, true) + arm([-46, -224, -84, -172, -14, -164], 24, L_TOP, L_SKIN) + arm([46, -224, 84, -172, 14, -164], 24, L_TOP, L_SKIN)
    : mug(-34, -166) + mug(34, -166) + arm([-46, -224, -86, -172, -42, -156], 24, L_TOP, L_SKIN) + arm([46, -224, 86, -172, 42, -156], 24, L_TOP, L_SKIN)
  const h = m === 'pose' ? lHead(0, -302, 0, { mouth: 'pose', brow: 3 }) : m === 'look' ? lHead(0, -298, 4, { eyes: 'down', mouth: 'small', brow: 3 }) : m === 'after' ? lHead(2, -300, 6, { eyes: cup === 'offer' ? 'glad' : cup === 'gone' ? 'left' : 'right', mouth: 'smile' }) : side ? lHead(4, -299, 8, { eyes: 'right', mouth: 'flat', brow: 2 }) : lHead(0, -301, 0, { eyes: 'down', mouth: 'flat' })
  return (m !== 'look' && cup !== 'chair' ? '' : cup === 'hand' ? g(1262, FLOOR, mug(-18, -168) + mug(16, -168)) : cup === 'chair' ? g(1262, FLOOR, mug(0, -168, true)) : '') + g(AT.l[0], FLOOR, lLegs + lTorso + arms + h)
}
/** Otávio and Lia at once: closer, one coffee each, and a tie for her too. */
const pals = () => g(956, FLOOR, g(0, -110, g(0, 110, oBody(true) + arm([-50, -226, -84, -168, -30, -126], 26, O_COAT, O_SKIN, O_COAT2) + arm([50, -226, 78, -160, 46, -188], 26, O_COAT, O_SKIN, O_COAT2) + mug(50, -200, true) + oHead(0, -304, 6, { eyes: 'glad', mouth: 'laugh' })), 5))
  + g(1086, FLOOR, g(0, -110, g(0, 110, lLegs + lTorso + tie(true) + arm([46, -224, 82, -170, 34, -130], 24, L_TOP, L_SKIN) + arm([-46, -224, -82, -164, -40, -188], 24, L_TOP, L_SKIN) + mug(-44, -200, true) + lHead(0, -302, -7, { eyes: 'glad', mouth: 'laugh' })), -5))

// ------------------------------------------------ all of it together
export interface Who978 { t: Mood; n: Mood; b: Mood; o: Mood; l: Mood }
export interface World { mood: Who978; cup: 'hand' | 'chair' | 'gone' }
export const one = (w: Who, o: World) => w === 't' ? teresa(o.mood.t) : w === 'n' ? nilo(o.mood.n) : w === 'b' ? birdAt(o.mood.b) : w === 'o' ? otavio(o.mood.o, o.cup === 'gone') : lia(o.mood.l, o.cup)

export interface Print { cx: number; cy: number; key: Key; /** who already has what they wanted */ glad: Partial<Record<Who, boolean>>; cup: World['cup'] }
export const members = (k: Key): Who[] => (k === 'web' || k === 'none' ? [] : (k.split('') as Who[]))
/** Is this picture the same as the room? Lia's never is. */
export const plain = (k: Key, glad: Print['glad']) => k === 'none' || (k !== 'web' && members(k).length > 0 && members(k).every((w) => w !== 'l' && glad[w]))
/** What comes out: the furniture first, then whoever is in it. */
export const print = (o: Print) => {
  const m = members(o.key)
  const left = o.cx - HALF
  const still = (w: Who): Mood => (o.glad[w] ? 'after' : 'idle')
  const mood: Who978 = { t: still('t'), n: still('n'), b: still('b'), o: still('o'), l: still('l') }
  for (const w of m) if (!o.glad[w] || w === 'l') mood[w] = 'wish'
  // when one of the two already has theirs, the other's wish is on its own
  const both = m.length === 2 && m.some((w) => mood[w] === 'wish') ? o.key : null
  const world: World = { mood, cup: o.cup }
  const draw = (w: Who): string => {
    if (both === 'tn' && (w === 't' || w === 'n')) return w === 't' ? slow() : ''
    if (both === 'ol' && (w === 'o' || w === 'l')) return w === 'o' ? pals() : ''
    if (both === 'nb' && (w === 'n' || w === 'b')) return w === 'b' ? cage(true, '') : nilo('wish', true, AT.n[0] + 16)
    if (both === 'bo' && (w === 'b' || w === 'o')) return w === 'b' ? cage(true, '') + g(772, o.cy - HALF + 2, gone(0, 0, true), 0, 0.8) : g(AT.o[0], FLOOR, oBody(true) + arm([-50, -226, -96, -190, -84, -250], 26, O_COAT, O_SKIN, O_COAT2) + arm([50, -226, 84, -168, 30, -126], 26, O_COAT, O_SKIN, O_COAT2) + oHead(-2, -304, -7, { eyes: 'left', mouth: 'laugh', brow: 5 }))
    if (w === 'b' && mood.b === 'wish') return cage(true, '') + g(left, o.cy - 92, gone(0, 0, false), 0, 0.86)
    return one(w, world)
  }
  return { back: room(true) + spider(o.key === 'web'), front: (['b', 't', 'n', 'o', 'l'] as Who[]).map(draw).join('') }
}
export const crop = (o: Pick<Print, 'cx' | 'cy'>) => `${f1(o.cx - HALF)} ${f1(o.cy - HALF)} ${HALF * 2} ${HALF * 2}`

/** The last one. Whoever took the pictures is in it, from behind, and the camera is on the floor. */
export const yours = () => {
  const seat = (x: number, y: number, from: number, body: string, sit = true) => (sit ? g(x, y - FLOOR, chair(0, WARM, true)) : '') + g(x - from, y - FLOOR, body)
  return room(true, 400, false)
    + seat(184, 738, AT.n[0], nilo('wish'), false) + seat(-8, 752, AT.o[0], otavio('wish')) + seat(562, 744, AT.t[0], teresa('wish')) + seat(412, 772, AT.l[0], lia('after', 'offer'))
    // the back of a head and two shoulders: it could be anybody
    + e(290, 1006, 150, 14, SH) + p('M150 1060Q146 890 226 864Q258 854 290 854Q322 854 354 864Q434 890 430 1060z', '#3f5a6e') + p('M262 806h56v60q-28 22 -56 0z', '#5b3a34') + p('M236 776Q232 712 290 710Q348 712 344 776Q342 812 322 828Q290 840 258 828Q238 812 236 776z', '#3a2a35') + s('M166 960Q290 926 414 960', '#526f85', 5, 'opacity=".7"')
    + finch(366, 872, 'sing', true) + g(596, 940, body978(0.52))
}
export const YOURS = '-78 250 760 760'
/** The camera from the front, small, for the photograph and the cover. */
export const body978 = (k: number) => `<g transform="scale(${k})">` + p('M-120 -40L-96 -150Q-92 -164 -76 -164H76Q92 -164 96 -150L120 -40z', '#d3262e') + r(-128, -44, 256, 104, '#1c1a26', 14) + p('M-120 -40L-96 -150Q-95 -156 -90 -160L-60 -40z', '#a81a24') + c(0, -56, 60, '#100f18') + c(0, -56, 46, '#2b2a3b') + c(0, -56, 30, '#0a0912') + c(-10, -68, 9, '#8fa6e0') + r(-84, -146, 58, 34, '#f3f1ea', 5) + r(40, -144, 42, 28, '#0f0e17', 5) + c(-88, -14, 13, '#f3f1ea') + r(-92, 28, 184, 12, '#06060c', 5) + '</g>'

// ------------------------------------------------ the camera in your hands
/** Seen from behind: the window you look through, and one red button. */
export const camBack = `<svg viewBox="0 0 420 230" aria-hidden="true">${p('M30 230V96Q30 66 60 62L96 24Q104 14 118 14H302Q316 14 324 24L360 62Q390 66 390 96V230z', '#1c1a26')}${p('M30 230V96Q30 66 60 62L70 52V230zM390 230V96Q390 66 360 62L350 52V230z', '#d3262e')}${p('M30 230V96Q30 66 60 62L64 58V230zM390 230V96Q390 66 360 62L356 58V230z', '#a81a24', 'opacity=".55"')}${r(92, 40, 96, 60, '#0b0a12', 9)}${r(101, 48, 78, 44, '#93a5cf', 4)}${s('M112 58v-4h8M168 58v-4h-8M112 82v4h8M168 82v4h-8', '#f3f1ea', 3)}${r(92, 126, 236, 80, '#282636', 8)}${s('M108 146h204M108 160h204M108 174h204M108 188h204', '#34324a', 4)}<g class="dj-red">${c(268, 70, 38, '#0b0a12')}${c(268, 70, 31, '#e4303a')}${e(260, 58, 14, 8, '#ff8a85', -20, 'opacity=".75"')}</g></svg>`
/** Turned round: the lens is looking at you. */
export const camFront = `<svg viewBox="-140 -176 280 250" aria-hidden="true">${body978(1)}</svg>`
export const album = `<svg viewBox="0 0 120 96" aria-hidden="true">${p('M10 14h92q10 0 10 10v58q0 8 -10 8H10z', '#2b2440')}${r(4, 10, 22, 78, '#453a68', 4)}${r(40, 26, 56, 44, '#f7f3e8', 2)}${r(45, 31, 46, 26, '#e8a765')}${s('M50 64h34', '#2b2440', 3)}</svg>`
export const envelope = `<svg viewBox="0 0 120 96" aria-hidden="true">${r(8, 14, 104, 72, '#d3262e', 4)}${p('M8 18L60 56L112 18V14H8z', '#a81a24')}${c(60, 52, 13, '#f7f3e8')}${s('M54 52l5 5l8 -10', '#a81a24', 4)}</svg>`

export const SPEAKER: Record<Person, number> = { t: AT.t[0], n: AT.n[0], o: AT.o[0], l: AT.l[0] }
