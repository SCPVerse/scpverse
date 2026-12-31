// SCP-005: the drawings. A 1920s sitting room put up like a stage set inside a test chamber. Each thing is drawn in 360 by 340
// units with the top of the sideboard at 330. `--pull` (0..1) is how far a hand has pulled, `--near` how close the key is.
// The clock, the moon and the intercom are made of a circle over a flared shape: the outline of a keyhole.
export const INK = '#2b2a26'
const BR = '#c8912f', BH = '#f3d68e', BD = '#7a5214'
const WD = '#7d3f26', WK = '#56281a', WL = '#9c5535'
const CR = '#f7ecd8'

const r = (x: number, y: number, w: number, h: number, f: string, q = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${q ? ` rx="${q}"` : ''} ${o}/>`
const c = (x: number, y: number, q: number, f: string, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`
const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}" ${o}/>`
const s = (d: string, f: string, w: number, o = '') => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" ${o}/>`
const g = (k: string, b: string, o = '') => `<g class="${k}" ${o}>${b}</g>`
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
/** A keyhole, `q` the radius of its round part. */
const hole = (x: number, y: number, q: number, f = '#17110b') => p(`M${x - q * 0.62} ${y + q * 0.5}L${x - q * 1.05} ${y + q * 3.1}H${x + q * 1.05}L${x + q * 0.62} ${y + q * 0.5}z`, f) + c(x, y, q, f)

export interface Spot { x: number; y: number; r: number; n: [string, string]; lock?: boolean; pull?: boolean }
export interface Station {
  svg: string
  /** What a hand can pull, and which way it wants to go. */
  pull: { x: number; y: number; w: number; h: number; dx: number; dy: number; n: [string, string] }
  /** What moved. */
  moved: [string, string]
  spots: Spot[]
}

const sheet = (d: string, folds: string) => `<g clip-path="url(#sk-shelf)"><g class="sk-cloth">${p(d, '#efe8da')}${s(folds, '#cfc5b2', 5, 'stroke-linecap="round"')}</g></g>`

const trunk = g('sk-shut', g('sk-lid', p('M56 196V146Q56 112 92 112H268Q304 112 304 146V196z', WD) + p('M56 150Q56 112 92 112H268Q304 112 304 150Q300 126 268 126H92Q60 126 56 150z', WL)
    + r(84, 112, 20, 84, WK) + r(256, 112, 20, 84, WK) + p('M56 196v-26h22v26zM304 196v-26h-22v26z', BR) + c(94, 130, 3.5, BR) + c(266, 130, 3.5, BR)))
  + g('sk-ajar', p('M62 200V84Q62 62 92 62H268Q298 62 298 84V200z', WK) + p('M74 200V88Q74 74 94 74H266Q286 74 286 88V200z', '#e6c9a0') + s('M110 78V200M250 78V200', '#c9a472', 6) + r(66, 184, 228, 26, '#2a130b') + p('M120 210L128 168L236 172L242 210z', CR) + s('M142 184h76M140 194h84', '#b9ab90', 3))
  + r(56, 200, 248, 130, WD) + r(56, 200, 248, 8, WK) + r(84, 200, 20, 130, WK) + r(256, 200, 20, 130, WK) + s('M104 244H256M104 288H256', WK, 3) + p('M56 330v-28h22v28zM304 330v-28h-22v28z', BR) + p('M94 216a4 4 0 1 1 .1 0M266 216a4 4 0 1 1 .1 0M94 320a4 4 0 1 1 .1 0M266 320a4 4 0 1 1 .1 0', BR)
  + r(164, 176, 32, 40, BD, 4) + r(167, 176, 26, 36, BR, 4)
  + g('sk-pad', g('sk-bow', s('M160 232V208a20 20 0 0 1 40 0V232', '#8f9a97', 9) + s('M157 230V208a23 23 0 0 1 10 -19', '#d4dcd8', 2.5)) + r(144, 226, 72, 62, BD, 10) + r(144, 224, 72, 60, BR, 10) + r(150, 229, 60, 7, BH, 3.5) + c(180, 252, 17, BD) + c(180, 252, 14.5, '#e0ac49') + hole(180, 248, 5))

const steel = '#b7cdc3', steelD = '#7f9c91', steelK = '#4a665c'
const keypad = r(74, 58, 212, 242, '#c98f7b', 6, 'opacity=".55"') + r(70, 50, 212, 242, steelK, 8) + r(76, 56, 200, 230, '#22332d', 4)
  + g('sk-in', r(86, 66, 180, 210, '#31473f') + r(86, 190, 180, 8, steelD) + p('M120 190L126 116L226 120L232 190z', CR) + s('M142 138h68M140 152h72M139 166h50', '#b9ab90', 4))
  + g('sk-leaf', r(76, 56, 200, 230, steel, 4) + r(76, 56, 200, 7, '#dbe8e1', 3) + r(90, 72, 172, 198, 'none', 4, `stroke="${steelD}" stroke-width="3"`)
    + r(128, 96, 100, 150, INK, 8) + many(12, (i) => g(`sk-k k${i}`, r(137 + (i % 3) * 29, 122 + Math.floor(i / 3) * 29, 24, 23, CR, 4) + `<text x="${149 + (i % 3) * 29}" y="${139 + Math.floor(i / 3) * 29}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}">${'123456789*0#'[i]}</text>`))
    + c(178, 109, 6.5, '#8c2f22', 'class="sk-red"') + c(178, 109, 6.5, '#4fbf7d', 'class="sk-ok"') + r(240, 150, 11, 46, steelK, 5) + r(241, 150, 4, 46, '#dbe8e1', 2) + c(84, 90, 4, steelK) + c(84, 252, 4, steelK))

const tick = (i: number, a: number, b: number, w: number) => { const q = (i * Math.PI) / 6; return s(`M${180 + Math.sin(q) * a} ${118 - Math.cos(q) * a}L${180 + Math.sin(q) * b} ${118 - Math.cos(q) * b}`, INK, w) }
const clock = r(82, 324, 200, 8, WK, 2) + r(90, 258, 180, 68, WK, 3) + r(92, 256, 176, 66, WD, 3)
  + r(108, 268, 144, 44, '#24100a', 2)
  + g('sk-drawer', p('M108 312L100 300V268H260V300L252 312z', '#24100a', 'class="sk-well"') + p('M126 292L132 248L224 250L232 292z', CR, 'class="sk-well"') + r(108, 268, 144, 44, WL, 2) + r(114, 274, 132, 32, 'none', 2, `stroke="${WK}" stroke-width="2.500"`) + c(180, 291, 10, BD) + c(180, 289, 9.5, BR) + c(177, 286, 3, BH))
  + p('M98 256Q104 216 116 194Q92 44 180 40Q268 44 244 194Q256 216 262 256z', WK) + p('M104 252Q110 214 122 192Q100 52 180 48Q260 52 238 192Q250 214 256 252z', WD) + s('M126 176Q110 62 180 57', WL, 5, 'stroke-linecap="round"')
  + p('M168 172L150 246H210L192 172z', BD) + p('M170 172L155 242H205L190 172z', '#2b140c')
  + g('sk-pend', s('M180 160V214', BR, 3) + c(180, 219, 10, BR) + c(177, 216, 3, BH))
  + c(180, 118, 60, BD) + c(180, 118, 57, BR) + g('sk-dial', c(180, 118, 50, CR) + many(12, (i) => tick(i, i % 3 ? 42 : 37, 46, i % 3 ? 2.5 : 5))
    + g('sk-hour', s('M180 124V92', INK, 7, 'stroke-linecap="round"')) + g('sk-min', s('M180 128V79', INK, 4, 'stroke-linecap="round"')) + c(180, 118, 5, INK))
  + g('sk-flip', hole(180, 118, 50, '#1a0c07').replace(/L[^H]+H[^L]+L/, 'L154 243H206L'))

const picture = r(66, 34, 236, 266, '#c98f7b', 3, 'opacity=".55"') + g('sk-in', r(76, 42, 208, 240, '#b07a66') + r(84, 50, 192, 224, '#2c211c') + r(84, 206, 192, 68, '#463630') + p('M122 208L128 124L232 128L238 208z', CR) + s('M146 148h66M144 162h70M143 176h48', '#b9ab90', 4))
  + s('M180 8L110 36M180 8L250 36', '#8a6a55', 2) + c(180, 8, 4, BD)
  + g('sk-frame', r(60, 30, 240, 264, BD, 3) + r(63, 32, 234, 258, BR, 3) + r(63, 32, 234, 5, BH) + r(74, 43, 212, 238, WK) + r(80, 49, 200, 226, '#1d3557')
    + p('M80 49H280V96H80z', '#16294a') + many(9, (i) => c(94 + ((i * 47) % 176), 60 + ((i * 29) % 62), i % 3 ? 1.4 : 2.2, '#dfe6ee')) + p('M80 158H280V275H80z', '#12304a')
    + p('M80 184q25 -5 50 0t50 0t50 0t50 0v7q-25 5 -50 0t-50 0t-50 0t-50 0zM80 232q25 -5 50 0t50 0t50 0t50 0v7q-25 5 -50 0t-50 0t-50 0t-50 0z', '#1a3f5e')
    + p('M170 156L144 270H216L190 156z', '#d9c994') + s('M156 180h20M184 196h16M152 212h22M176 228h30M150 244h26M182 258h28', '#12304a', 4)
    + c(180, 122, 38, '#0f1f38', 'class="sk-ring"') + g('sk-moon', c(180, 122, 35, '#f4e7bd') + c(168, 112, 7, '#e3d3a0') + c(190, 130, 10, '#e3d3a0') + c(188, 106, 4, '#e3d3a0'))
    + p('M236 176L240 118H252L256 176z', CR) + r(238.500, 134, 15, 12, '#a8432c') + r(237, 156, 18, 12, '#a8432c') + r(239, 106, 14, 12, INK) + c(246, 112, 3.5, '#f3d68e') + p('M222 178Q246 166 280 172V186H222z', '#0c1c2c')
    + p('M96 206H136L128 216H104z', '#0c1c2c') + p('M114 203V174L132 203zM111 203V182L99 203z', '#e8ddc6')
    + g('sk-flip', hole(180, 122, 36, '#060b14').replace(/L[^H]+H[^L]+L/, 'L144 270H216L')))

const door = r(-92, 330, 1052, 330, '#2b5d50') + many(10, (i) => r(-86 + i * 112, 348, 92, 300, '#244f44', 3) + s(`M${-86 + i * 112} 646V348H${6 + i * 112}`, '#1a3c33', 3)) + r(-92, 330, 1052, 8, '#1a3c33') + r(-92, 330, 1052, 2.6, '#4b8472') + r(-94, 330, 4, 330, '#17352d')
  + g('sk-in', r(88, 12, 184, 648, '#fff6de') + p('M88 420H272V660H88z', '#d8c49a') + r(88, 412, 184, 9, '#b79e6f') + p('M112 12L128 412H232L248 12z', '#ffefc4')
    // the supervisor: coat, bobbed grey hair, round glasses, and both hands under the case
    + g('sk-boss', p('M150 420L152 300H210L212 420z', '#34535e') + p('M112 268Q116 206 140 192Q160 184 181 184Q202 184 222 192Q246 206 250 268L232 290H214V400H148V290H130z', '#fbf8ee') + s('M148 400V262M214 400V262', '#cfc8b4', 2.5) + p('M164 186L181 226L198 186z', '#34535e') + p('M164 184L158 200L178 232L181 224zM198 184L204 200L184 232L181 224z', '#e4dfcd')
      + p('M152 168Q144 98 181 96Q218 98 210 168Q200 176 194 170H168Q162 176 152 168z', '#5d5a58') + r(172, 158, 18, 32, '#a4674a', 7) + p('M172 176Q181 184 190 176V182Q181 192 172 182z', '#8a5238') + p('M160 134Q160 114 181 114Q202 114 202 134Q202 170 181 172Q160 170 160 134z', '#bd7d5c') + p('M158 142Q156 108 184 108Q206 108 204 142Q200 124 184 121Q172 130 158 142z', '#6e6b68')
      + c(172, 142, 7.500, '#fff6de', 'opacity=".55" stroke="#2b2a26" stroke-width="2"') + c(191, 142, 7.500, '#fff6de', 'opacity=".55" stroke="#2b2a26" stroke-width="2"') + s('M179.500 141h4M164.500 140l-4 -2M198.500 140l4 -2', INK, 2) + c(172, 143, 2, INK) + c(191, 143, 2, INK) + s('M181 146l-1.500 7h3', '#8a5238', 1.800, 'stroke-linecap="round" stroke-linejoin="round"') + s('M175 161q7 4 13 -1', '#7c3a2c', 2.2, 'stroke-linecap="round"'))
    + g('sk-case', p('M128 250L136 214H226L234 250z', '#4c1522') + p('M135 247L141 219H221L227 247z', '#8f3346') + r(126, 250, 110, 42, '#4c1522', 4) + r(131, 254, 100, 33, '#a8485a', 3) + p('M106 262Q118 252 128 262L136 284Q142 292 134 296Q118 296 110 286zM256 262Q244 252 234 262L226 284Q220 292 228 296Q244 296 252 286z', '#fbf8ee') + s('M124 262L132 284M238 262L230 284', '#cfc8b4', 2) + p('M126 280q14 0 18 6q2 8 -6 10q-12 2 -16 -6zM236 280q-14 0 -18 6q-2 8 6 10q12 2 16 -6z', '#bd7d5c')))
  + r(268, 10, 6, 650, '#3a241b', 0, 'class="sk-gap"')
  + g('sk-jib', r(88, 12, 184, 318, '#e9bda6') + r(88, 12, 184, 318, 'url(#sk-fan)') + r(88, 330, 184, 330, '#2b5d50') + r(98, 348, 74, 300, '#244f44', 3) + r(188, 348, 74, 300, '#244f44', 3) + s('M98 646V348H172M188 646V348H262', '#1a3c33', 3) + r(88, 330, 184, 8, '#1a3c33') + r(88, 330, 184, 2.6, '#4b8472')
    + s('M88.500 660V12.500H271.500V660', '#9c6450', 2) + r(84, 60, 9, 34, BD, 2) + r(84, 250, 9, 34, BD, 2) + r(85, 60, 4, 34, BR, 2) + r(85, 250, 4, 34, BR, 2)
    + s('M246 178Q226 214 246 250', WK, 11, 'stroke-linecap="round"') + s('M246 178Q227 214 246 250', WL, 7, 'stroke-linecap="round"') + c(246, 178, 7, BR) + c(246, 250, 7, BR) + c(245, 177, 2.4, BH) + c(245, 249, 2.4, BH))
  // a light switch and somebody's scarf
  + g('sk-sw', c(320, 214, 19, BD) + c(320, 212, 18.500, BR) + c(320, 212, 13, CR) + g('sk-tg', r(316, 198, 8, 18, INK, 4)))
  + r(18, 96, 44, 16, WK, 4) + r(18, 94, 44, 15, WD, 4) + c(40, 104, 7, BR) + g('sk-scarf', p('M26 104Q40 92 54 104L62 236H44L40 150L34 212H16z', '#2f7a86') + p('M18 192h18l-1 9H17zM45 214h15l1 9H45z', '#f3d68e') + s('M18 212v9M24 212v9M30 212v9M46 236v9M52 236v9M58 236v9', '#2f7a86', 3))

/** Shared by every drawing: the line where a dust sheet disappears, and the paper on the wall. */
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="sk-shelf"><rect x="-60" y="-60" width="480" height="390"/></clipPath><pattern id="sk-fan" width="60" height="60" patternUnits="userSpaceOnUse">${s('M0 60A30 30 0 0 1 60 60M10 60A20 20 0 0 1 50 60M20 60A10 10 0 0 1 40 60M-30 30A30 30 0 0 1 30 30A30 30 0 0 1 90 30M-20 30A20 20 0 0 1 20 30M40 30A20 20 0 0 1 80 30M-10 30A10 10 0 0 1 10 30M50 30A10 10 0 0 1 70 30', '#dda68e', 2.4)}</pattern></defs></svg>`

export const STATIONS: Station[] = [
  { svg: trunk, pull: { x: 56, y: 104, w: 248, h: 94, dx: 0, dy: -1, n: ['Lift the lid of the trunk', 'Levantar a tampa do baú'] }, moved: ['the padlock', 'o cadeado'], spots: [
    { x: 180, y: 250, r: 34, n: ['the padlock', 'o cadeado'], lock: true }, { x: 94, y: 262, r: 28, n: ['the strap', 'a tira do baú'] }] },
  { svg: keypad + sheet('M54 330L58 60Q60 30 100 34H250Q292 30 294 60L304 330Q280 318 258 328Q230 318 206 330Q180 320 154 330Q130 318 104 328Q80 320 54 330z', 'M96 70Q88 180 100 296M172 60Q166 190 176 300M246 70Q256 190 244 296'), pull: { x: 232, y: 134, w: 36, h: 78, dx: 1, dy: 0.2, n: ['Pull the steel door', 'Puxar a porta de aço'] }, moved: ['the red light of the keypad', 'a luz vermelha do teclado'], spots: [
    { x: 178, y: 170, r: 50, n: ['the keypad', 'o teclado'], lock: true }, { x: 98, y: 80, r: 26, n: ['the edge of the steel door', 'o canto da porta de aço'] }] },
  { svg: clock + sheet('M74 330Q78 250 104 196Q88 32 180 28Q272 32 256 196Q284 250 290 330Q262 320 236 330Q208 320 180 330Q150 320 126 330Q98 320 74 330z', 'M124 110Q112 220 112 300M182 60Q176 190 184 300M238 120Q250 220 250 300'), pull: { x: 102, y: 258, w: 156, h: 64, dx: 0, dy: 1, n: ['Pull the little drawer', 'Puxar a gavetinha'] }, moved: ['the hands of the clock', 'os ponteiros do relógio'], spots: [
    { x: 180, y: 118, r: 50, n: ['the clock', 'o relógio'], lock: true }, { x: 180, y: 290, r: 26, n: ['the knob of the drawer', 'o puxador da gaveta'] }] },
  { svg: picture + sheet('M44 330L50 40Q52 14 90 18H272Q308 14 310 40L318 330Q290 318 262 328Q234 318 206 330Q180 320 152 330Q124 318 96 328Q70 320 44 330z', 'M92 60Q82 180 94 300M174 50Q168 190 180 306M262 60Q272 190 258 300'), pull: { x: 60, y: 30, w: 240, h: 264, dx: 1, dy: 0.2, n: ['Pull the frame of the picture', 'Puxar a moldura do quadro'] }, moved: ['the moon in the picture', 'a lua do quadro'], spots: [
    { x: 180, y: 122, r: 36, n: ['the moon', 'a lua'], lock: true, pull: true }, { x: 246, y: 130, r: 24, n: ['the lighthouse', 'o farol'], pull: true }, { x: 115, y: 200, r: 24, n: ['the boat', 'o barco'], pull: true }] },
  { svg: door, pull: { x: 88, y: 60, w: 184, h: 268, dx: 1, dy: 0.2, n: ['Pull the door', 'Puxar a porta'] }, moved: ['the intercom, when the supervisor talks and when you pull', 'o interfone, quando a supervisora fala e quando você puxa'], spots: [
    { x: 320, y: 212, r: 26, n: ['the light switch', 'o interruptor'] }, { x: 40, y: 150, r: 30, n: ['the scarf', 'o cachecol'] }, { x: 242, y: 214, r: 26, n: ['the strap of the door', 'a alça da porta'], pull: true }] },
]
/** Where the case is, in the last drawing. */
export const CASE = { x: 181, y: 271, r: 56 }

export const comSvg = `<svg viewBox="0 0 64 108" aria-hidden="true">${s('M32 -60V10', INK, 3)}<g class="sk-plate">${p('M22 50L12 102H52L42 50z', BD) + p('M23 50L14 99H50L41 50z', BR) + s('M24 66H40M22 76H42M20 86H44', BD, 4, 'stroke-linecap="round"') + c(32, 35, 26, BD) + c(32, 33.500, 25.500, BR) + c(32, 33.500, 21, '#5a3a10') + many(19, (i) => { const [a, q] = i ? [(i - 1) * (i < 7 ? 60 : 30), i < 7 ? 8.500 : 16.500] : [0, 0]; const t = ((a + (i < 7 ? 0 : 0)) * Math.PI) / 180; return c(+(32 + Math.sin(t) * q).toFixed(1), +(33.5 - Math.cos(t) * q).toFixed(1), 2.6, BH) }) + c(32, 58, 4.5, '#7a2a1c') + c(32, 58, 4.5, '#ffb54a', 'class="sk-lamp"')}${g('sk-flip', hole(32, 33.500, 21, '#17110b').replace(/L[^H]+H[^L]+L/, 'L17 98H47L'))}</g></svg>`

/** The key, bow at 0,0 and pointing up; the tip is 100 away. */
export const keySvg = `<svg class="sk-key" width="1" height="1" aria-hidden="true"><g class="sk-kk"><g class="sk-shaft">${r(-4.5, -101, 9, 86, BD, 4) + r(-3.5, -101, 6, 84, BR, 3) + r(-2.4, -96, 1.800, 74, BH) + p('M3 -95H24V-86H15V-82H24V-68H15V-73H3z', BD) + p('M2 -95H22V-88H13V-80H22V-71H16V-75H2z', BR) + r(-8, -31, 16, 5, BD, 2) + r(-7, -31, 14, 3.5, BH, 1.700) + r(-6.5, -24, 13, 5, BR, 2)}</g><g class="sk-bw">${[[0, -12], [-13, 6], [13, 6]].map(([a, b]) => c(a, b, 12.5, 'none', `stroke="${BD}" stroke-width="8.500"`)).join('') + [[0, -12], [-13, 6], [13, 6]].map(([a, b]) => c(a, b, 12.5, 'none', `stroke="${BR}" stroke-width="5.500"`)).join('') + s('M-7 -21a12 12 0 0 1 9 -3.500M-24 2a12 12 0 0 1 6 -7M4 0a12 12 0 0 1 6 -6', BH, 2, 'stroke-linecap="round"') + c(0, 0, 4.5, BD) + c(0, -0.5, 3, BH)}</g></g></svg>`
