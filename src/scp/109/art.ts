// SCP-109, everything that is not water: the storeroom, the people, the okra, the scale and the canteen.
// World units, with 0,0 on the pin that the canteen turns on. The back wall meets the floor at BACK; people stand at FEET.
export const BACK = 352
export const FEET = 372
/** From the pin to the lip of the neck. */
export const LIP = 88
export const DIAL = -160
const n = (v: number) => Math.round(v * 10) / 10
const P = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}" ${e}/>`
const S = (d: string, s: string, w: number, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`
const R = (x: number, y: number, w: number, h: number, f: string, r = 0, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" rx="${r}" ${e}/>`
const C = (x: number, y: number, r: number, f: string, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}" ${e}/>`
const E = (x: number, y: number, a: number, b: number, f: string, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`
const X = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')
const INK = '#2b1a1c'

/** Window (its panes change with the hour), hooks, door, shelves, clock. Wide enough for any screen. */
export const room = (unit: string) => {
  const brick = X(9, (r) => S(`M-1400 ${168 + r * 23}H1400`, '#a34a35', 1.6) + S(X(48, (i) => `M${-1390 + i * 58 + (r % 2) * 29} ${168 + r * 23}v23`), '#a34a35', 1.6))
  const tiles = X(6, (i) => S(`M-1400 ${n(BACK + 8 + i * i * 9 + i * 10)}H1400`, '#6d2a22', 2)) + S(X(41, (i) => `M${(i - 20) * 74} ${BACK}L${(i - 20) * 150} 760`), '#6d2a22', 2)
  const box = (x: number, y: number, w: number, h: number, c: string, d: string) => R(x, y - h, w, h, c, 2) + S(`M${x + 6} ${y - h + 9}H${x + w - 6}M${x + 6} ${y - 9}H${x + w - 6}`, d, 3)
  const shelf = (y: number) => R(238, y, 520, 9, '#3f5e57') + R(238, y + 9, 520, 4, '#2c4540')
  return R(-1400, -1200, 2800, 1370, '#efcfa4') + R(-1400, 146, 2800, 210, '#bb5a40') + brick + R(-1400, 142, 2800, 9, '#f8e4c0') + R(-1400, 151, 2800, 5, '#8c3a2a')
    + R(-1400, BACK, 2800, 900, '#87382c') + tiles + R(-1400, BACK - 9, 2800, 9, '#6d2a22')
    // door
    + R(-560, 14, 150, BACK - 14, '#2c4540') + R(-549, 26, 128, BACK - 26, '#4d7a6d') + R(-534, 46, 98, 84, '#456e62') + R(-534, 214, 98, 110, '#456e62') + C(-438, 190, 7, '#e9d9b4')
    + `<text x="-485" y="112" text-anchor="middle" font-family="'Big Shoulders Stencil', sans-serif" font-weight="800" font-size="76" fill="#efcfa4">7</text>`
    + `<text x="-485" y="2" text-anchor="middle" font-family="'Big Shoulders Stencil', sans-serif" font-weight="700" font-size="25" fill="#7d3022">${unit}</text>`
    // hooks and a coat
    + R(-392, 34, 96, 9, '#8c3a2a', 3) + X(3, (i) => S(`M${-376 + i * 32} 43v10q0 7 7 7`, INK, 3.4)) + P('M-392 80Q-390 66 -376 62Q-362 66 -360 80L-338 142L-350 148L-360 124L-356 178H-396L-392 124L-402 148L-414 142z', '#d9a441') + P('M-385 62h18l-4 18l-5 -7l-5 7z', '#f3c867') + S('M-376 78v98M-360 100v26M-392 100v26', '#a97a25', 2.4) + X(3, (i) => C(-371, 98 + i * 22, 2.4, '#8c3a2a'))
    // shelves of things that need no watching
    + R(248, -96, 9, BACK + 96, '#2c4540') + R(494, -96, 9, BACK + 96, '#2c4540') + R(740, -96, 9, BACK + 96, '#2c4540') + shelf(-22) + shelf(92) + shelf(206) + shelf(320)
    + box(268, -22, 74, 56, '#c98f54', '#8d5b2b') + box(352, -22, 56, 38, '#d9a441', '#a97a25') + box(516, -22, 100, 62, '#c98f54', '#8d5b2b') + box(640, -22, 60, 44, '#9d8aa0', '#6d5b72')
    + P('M272 92l6 -52h34l6 52z', '#7fa08c') + E(295, 40, 17, 4, '#5a7a68') + box(336, 92, 116, 46, '#d3b078', '#94713c') + box(526, 92, 60, 70, '#9d8aa0', '#6d5b72') + C(640, 62, 30, '#e0bd86') + C(640, 62, 11, '#8c3a2a')
    + box(270, 206, 92, 66, '#d9a441', '#a97a25') + box(376, 206, 70, 44, '#c98f54', '#8d5b2b') + box(520, 206, 128, 52, '#d3b078', '#94713c') + box(662, 206, 52, 78, '#7fa08c', '#4f7060')
    + box(268, 320, 120, 58, '#c98f54', '#8d5b2b') + box(520, 320, 84, 70, '#7fa08c', '#4f7060') + box(622, 320, 92, 42, '#d9a441', '#a97a25')
    // drain
    + E(196, 436, 34, 9, '#4e1d18') + S('M172 433h48M168 437h56M174 441h44', '#a34a35', 2.4)
}
/** The window. `sky` and `low` are its two colours, `sun` where the sun or moon is (0..1), `day` which of them. */
export const panes = (sky: string, low: string, sun: number, day: boolean) => {
  const y = -40 - Math.sin(Math.PI * sun) * 88
  return R(-226, -156, 126, 176, '#8c3a2a', 3) + R(-219, -149, 112, 162, sky) + R(-219, -70, 112, 83, low, 0, 'opacity=".75"')
    + (sun > 0.02 && sun < 0.98 ? C(-214 + sun * 102, y, day ? 13 : 10, day ? '#fff0b8' : '#f3ecd8') : '') + (day ? '' : X(7, (i) => C(-210 + ((i * 47) % 98), -140 + ((i * 31) % 96), 1.6, '#f3ecd8')))
    + P('M-219 13v-26q20 -16 40 -4q26 -22 46 0q14 -8 26 0v30z', day ? '#5d7f58' : '#22313c')
    + R(-166, -149, 6, 162, '#8c3a2a') + R(-219, -76, 112, 6, '#8c3a2a') + R(-236, 16, 146, 11, '#f8e4c0', 2) + R(-232, 27, 138, 4, '#8c3a2a')
}
export const clock = (h: number) => {
  const p = (a: number, l: number) => `M160 -92L${n(160 + Math.sin(a) * l)} ${n(-92 - Math.cos(a) * l)}`
  return C(160, -92, 34, '#8c3a2a') + C(160, -92, 28, '#fdf3dc') + X(12, (i) => S(`M${n(160 + Math.sin(i * 0.5236) * 23)} ${n(-92 - Math.cos(i * 0.5236) * 23)}l${n(Math.sin(i * 0.5236) * 2)} ${n(-Math.cos(i * 0.5236) * 2)}`, INK, i % 3 ? 1.6 : 3.2)) + S(p((h / 12) * Math.PI * 2, 14), INK, 4.4) + S(p(h * Math.PI * 2, 21), INK, 2.8) + C(160, -92, 3, '#bb5a40')
}

/** An okra plant on the window sill, `k` from a seedling (0) to a plant with flower and pods (1). Pods point up, as they do. */
export const okra = (k: number) => {
  const h = 30 + k * 112
  const leaf = (x: number, y: number, r: number, a: number, c: string) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${n(r * 10) / 10})">${P('M0 0C2 -7 7 -8 9 -16C12 -10 12 -8 14 -8C20 -12 24 -10 30 -12C25 -6 24 -3 25 0C28 4 28 8 31 12C23 11 20 9 15 8C13 11 11 13 9 16C8 8 3 7 0 0z', c)}${S('M2 0L24 0M8 -1L11 -10M8 1L11 10', '#2c5a34', 1.1)}</g>`
  const m = Math.floor(2 + k * 5)
  const at = (t: number): [number, number] => [-163 + Math.sin(t * 5) * 3, 2 - 14 - t * h]
  const [tx, ty] = at(1)
  return P('M-181 -16H-145L-150 16H-176z', '#c98f54') + R(-184, -21, 42, 8, '#d9a441', 2) + S(`M-163 -14Q${n(-163 + 5)} ${n(-14 - h * 0.5)} ${n(tx)} ${n(ty)}`, '#4c7d43', 3 + k * 2.4)
    + X(m, (i) => { const t = (i + 1) / (m + 0.4); const [x, y] = at(t); const l = i % 2; const s = (0.62 + k * 0.5) * (1.1 - t * 0.35); return leaf(x, y, l ? -s : s, (l ? 24 : -24) + (i % 3) * 7, i % 3 ? '#5f9a50' : '#4c7d43') })
    + (k > 0.72 ? X(3, (i) => { const [x, y] = at(0.5 + i * 0.17); return `<g transform="translate(${n(x)} ${n(y)}) rotate(${i % 2 ? 20 : -20}) scale(${n(((k - 0.72) / 0.28) * 10) / 10})">${P('M-5 0Q-6 -20 0 -36Q6 -20 5 0z', '#8dbb5a')}${S('M0 -2V-28', '#5f9a50', 1.4)}${P('M-7 0h14l-3 5h-8z', '#4c7d43')}</g>` }) : '')
    + (k > 0.45 ? `<g transform="translate(${n(tx)} ${n(ty - 4)}) scale(${n(Math.min(1, (k - 0.45) / 0.25) * 100) / 100})">${X(5, (i) => `<g transform="rotate(${i * 72 - 14})">${P('M0 0Q-15 -9 -9 -22Q0 -29 9 -22Q15 -9 0 0z', i % 2 ? '#fbeeb0' : '#f6e08a')}</g>`)}${C(0, 0, 7, '#7a2340')}${C(0, 0, 3, '#fff6cf')}</g>` : '')
}

export interface Look { skin: string; hair: 'cap' | 'curls' | 'grey'; coat: string; shirt: string; trousers: string; dir: 1 | -1; k: number }
/** Somebody 300 tall, facing out. What shows is chosen by data-legs, data-arm and data-face on the group. */
export const person = (cls: string, o: Look) => {
  const dk = 'rgb(20 10 20 / .22)'
  const arm = (d: string, hx: number, hy: number) => S(d, o.coat, 25) + C(hx, hy, 12, o.skin)
  const shin = (x: number, y: number, h: number) => S(`M${x} ${y}V${y + h}`, o.skin, 17)
  const legs = `<g class="v l-boot">${S('M-19 -118L-21 -22M19 -118L21 -22', o.trousers, 34)}${P('M-42 -30h34v26q0 5 -5 5h-31q-7 0 -5 -9q3 -8 7 -9zM8 -30h34v13q4 1 7 9q2 9 -5 9h-31q-5 0 -5 -5z', INK)}</g>`
    + `<g class="v l-bare">${shin(-21, -66, 54)}${shin(21, -66, 54)}${E(-24, -6, 17, 7, o.skin)}${E(24, -6, 17, 7, o.skin)}${S('M-19 -118L-21 -74M19 -118L21 -74', o.trousers, 34)}${R(-41, -76, 40, 13, o.trousers, 5)}${R(1, -76, 40, 13, o.trousers, 5)}${R(-41, -76, 40, 13, 'rgb(255 255 255 / .22)', 5)}${R(1, -76, 40, 13, 'rgb(255 255 255 / .22)', 5)}</g>`
    + `<g class="v l-sit">${R(-62, -92, 124, 92, '#c98f54', 3)}${S('M-54 -80H54M-54 -12H54', '#8d5b2b', 4)}${shin(-25, -58, 48)}${shin(25, -58, 48)}${E(-28, -6, 17, 7, o.skin)}${E(28, -6, 17, 7, o.skin)}${S('M-16 -96L-25 -80M16 -96L25 -80', o.trousers, 36)}${R(-45, -75, 40, 14, o.trousers, 6)}${R(5, -75, 40, 14, o.trousers, 6)}${R(-45, -75, 40, 14, 'rgb(255 255 255 / .22)', 6)}${R(5, -75, 40, 14, 'rgb(255 255 255 / .22)', 6)}</g>`
  const doc = o.hair === 'grey'
  const torso = P(`M-44 -196Q-40 -212 -20 -214H20Q40 -212 44 -196L40 ${doc ? -74 : -108}H-40z`, o.coat) + P('M-17 -214L0 -188L17 -214z', o.shirt) + (doc ? S('M0 -188V-78', dk, 3) + R(12, -168, 20, 3, dk) : R(-41, -124, 82, 13, INK, 2) + R(-8, -125, 16, 15, '#d9a441', 2) + R(12, -182, 20, 20, dk, 2) + P('M-32 -182h20v5h-20z', '#d9a441'))
  const eyes = (d: number) => C(-12 + d, -254, 3.8, INK) + C(12 + d, -254, 3.8, INK)
  const head = R(-10, -232, 20, 24, o.skin, 6) + R(-10, -224, 20, 7, dk)
    + (o.hair === 'curls' ? X(9, (i) => C(-34 + i * 8.5, -272 - Math.sin((i / 8) * Math.PI) * 26, 16, '#2a1a18')) + C(-34, -254, 13, '#2a1a18') + C(34, -254, 13, '#2a1a18') : o.hair === 'grey' ? E(0, -268, 38, 32, '#cfc6bb') : '')
    + C(-33, -250, 8, o.skin) + C(33, -250, 8, o.skin) + R(-33, -286, 66, 68, o.skin, 30)
    + (o.hair === 'cap' ? P('M-37 -268Q-38 -300 0 -302Q38 -300 37 -268z', o.trousers) + R(-39, -274, 78, 10, INK, 4) + C(0, -284, 6, '#d9a441') : o.hair === 'curls' ? P('M-33 -260Q-30 -290 0 -290Q30 -290 33 -260Q10 -276 -33 -260z', '#2a1a18') : P('M-33 -262Q-34 -290 0 -290Q34 -290 33 -262Q24 -276 0 -276Q-24 -276 -33 -262z', '#cfc6bb') + C(-12, -254, 11, 'rgb(255 255 255 / .45)', `stroke="${INK}" stroke-width="2.4"`) + C(12, -254, 11, 'rgb(255 255 255 / .45)', `stroke="${INK}" stroke-width="2.4"`) + S('M-1 -254h2', INK, 2.4))
    + `<g class="e-open">${eyes(o.dir * 3)}</g><g class="e-shut">${S('M-17 -253q5 5 10 0M7 -253q5 5 10 0', INK, 2.8)}</g>` + (o.hair === 'grey' ? '' : S('M-18 -264q6 -4 12 -1M6 -265q6 -3 12 1', '#2a1a18', 3))
    + S(`M${o.dir * 3} -248q${o.dir * 5} 5 0 7`, 'rgb(60 20 20 / .45)', 2.6)
    + `<g class="v m-shout">${E(o.dir * 2, -231, 9, 8.5, '#4a1518')}${E(o.dir * 2, -227, 5.5, 3.6, '#d9756a')}</g><g class="v m-smile">${S(`M${o.dir * 2 - 9} -234q9 8 18 0`, '#4a1518', 3)}</g><g class="v m-calm">${S(`M${o.dir * 2 - 6} -231h12`, '#4a1518', 3)}</g>`
    + (o.hair === 'cap' ? P(`M${o.dir * 2 - 15} -237q8 -9 15 -3q7 -6 15 3q-8 1 -15 -1q-7 2 -15 1z`, '#2a1a18') : '')
  const f = o.dir
  // the arm nearer the canteen is the one that does things
  const rest = arm(`M${-f * 44} -196L${-f * 54} -156L${-f * 47} -118`, -f * 46, -110)
  const act = `<g class="v a-down">${arm(`M${f * 44} -196L${f * 54} -156L${f * 47} -118`, f * 46, -110)}</g>`
    + `<g class="v a-up">${arm(`M${f * 44} -196L${f * 74} -214L${f * 66} -262`, f * 65, -274)}</g>`
    + `<g class="v a-point">${arm(`M${f * 44} -196L${f * 82} -204L${f * 104} -232`, f * 109, -241)}${S(`M${f * 111} -246L${f * 118} -258`, o.skin, 7)}</g>`
    + `<g class="v a-mug">${arm(`M${f * 44} -196L${f * 66} -166L${f * 34} -206`, f * 30, -212)}${R(f * 14 - 13, -240, 26, 26, '#fff8e6', 3)}${R(f * 14 - 13, -240, 26, 5, '#3f6fa0', 2)}<g class="cl-steam">${S(`M${f * 30} -250q-6 -8 0 -15t0 -15M${f * 41} -246q-6 -8 0 -15t0 -13`, '#fffaf0', 3.4, 'opacity=".75"')}</g></g>`
    + `<g class="v a-paper">${R(f * 22 - 25, -206, 50, 62, '#fffaf0', 2)}${S(`M${f * 22 - 17} -194h34M${f * 22 - 17} -184h28M${f * 22 - 17} -174h34M${f * 22 - 17} -164h18`, '#7a6a62', 2.6)}${arm(`M${f * 44} -196L${f * 62} -156L${f * 44} -152`, f * 40, -152)}</g>`
    + `<g class="v a-pot">${P(`M${f * 20 - 18} -178h36l-5 32h-26z`, '#c98f54')}${R(f * 20 - 21, -183, 42, 8, '#d9a441', 2)}${S(`M${f * 20} -184v-22m0 6q8 -10 16 -8m-16 2q-8 -10 -16 -8`, '#4c7d43', 5)}${arm(`M${f * 44} -196L${f * 62} -156L${f * 42} -148`, f * 36, -148)}</g>`
    + `<g class="v a-can">${arm(`M${f * 44} -196L${f * 60} -156L${f * 62} -122`, f * 62, -112)}${R(f * 62 - 22, -98, 44, 36, '#3f6fa0', 4)}${S(`M${f * 62 - 12} -98q12 -20 24 0M${f * 62 + f * 22} -74L${f * 62 + f * 46} -96`, '#3f6fa0', 6)}</g>`
  return `<g class="cl-p ${cls}" data-legs="boot" data-arm="down" data-face="calm"><g transform="scale(${o.k})">${E(0, 0, 56, 9, 'rgb(40 10 10 / .3)')}<g class="b">${legs}<g class="u">${rest}${torso}${head}${act}</g></g></g></g>`
}
export const TELES: Look = { skin: '#7f4d33', hair: 'cap', coat: '#2f5f73', shirt: '#f8e4c0', trousers: '#1f3f50', dir: 1, k: 1.04 }
export const NINA: Look = { skin: '#c48a60', hair: 'curls', coat: '#2f5f73', shirt: '#f8e4c0', trousers: '#1f3f50', dir: -1, k: 0.94 }
export const DOC: Look = { skin: '#e3b08c', hair: 'grey', coat: '#fdf6e6', shirt: '#5f9a50', trousers: '#6d5b72', dir: 1, k: 0.98 }

/** The dial it hangs from. 3.16 kg on a scale of five. */
const NEEDLE = (3.16 / 5) * 300 - 150
export const scale = () => S(`M0 -900V${DIAL - 42}`, INK, 5) + S(`M0 -900V${DIAL - 42}`, '#8b7b70', 2, 'stroke-dasharray="6 8"')
  + R(-6, DIAL + 38, 12, -DIAL - 38, '#3d3134') + R(-6, DIAL + 38, 4, -DIAL - 38, '#6b5a58') + C(0, DIAL, 43, INK) + C(0, DIAL, 38, '#fdf3dc')
  + X(11, (i) => `<g transform="translate(0 ${DIAL}) rotate(${i * 30 - 150})">${S('M0 -34V-28', INK, i % 2 ? 1.8 : 3.4)}</g>`)
  // somebody marked the place on the glass, years ago
  + `<g transform="translate(0 ${DIAL}) rotate(${n(NEEDLE)})">${P('M-6 -46h12L0 -35z', '#c0321f')}</g>`
  + `<g class="cl-needle" style="--a:${n(NEEDLE)}deg;transform-origin:0 ${DIAL}px">${P(`M-2.600 ${DIAL + 7}L-1 ${DIAL - 31}h2L2.600 ${DIAL + 7}z`, '#c0321f')}</g>` + C(0, DIAL, 4.5, INK)

/** The canteen, mouth up, for a group that turns round the pin. The strap and the loose cap hang by themselves. */
export const canteen = () => R(-13, -LIP, 26, 40, '#aeb6b3') + R(-13, -LIP, 8, 40, '#d7dcd6') + R(6, -LIP, 7, 40, '#7f8a88') + R(-16, -LIP - 1, 32, 8, '#c3cac5', 3) + E(0, -LIP + 0.5, 15.5, 4.4, '#5d6866') + `<g class="cl-brim">${E(0, -LIP + 1.6, 13, 3.3, '#9fb7c4')}${E(-3, -LIP + 1, 6, 1.1, '#e3edf0')}</g>`
  + `<g class="cl-cap">${R(-17, -LIP - 13, 34, 20, '#aeb6b3', 3)}${R(-17, -LIP - 13, 11, 20, '#d7dcd6', 3)}${S(`M-9 ${-LIP - 9}v12M-3 ${-LIP - 9}v12M3 ${-LIP - 9}v12M9 ${-LIP - 9}v12`, '#7f8a88', 2)}${S(`M-6 ${-LIP - 14}q6 -11 12 0`, '#7f8a88', 3.4)}</g>`
  + P('M-22 -52Q0 -66 22 -52L28 -38H-28z', '#6f6a42') + C(0, 0, 60, '#6f6a42') + C(-2, -2, 57, '#97905e') + P('M-52 -22A57 57 0 0 1 8 -58A66 66 0 0 0 -52 -22z', '#b5ad78') + `<circle r="50" fill="none" stroke="#6f6a42" stroke-width="2" stroke-dasharray="5 5"/>`
  + P('M50 28A57 57 0 0 1 -10 54A62 62 0 0 0 50 28z', '#7f794c') + X(2, (i) => R(i ? 50 : -62, -26, 12, 26, '#6f6a42', 3) + R(i ? 53 : -59, -21, 6, 16, '#c3cac5', 2))
  + `<text x="0" y="40" text-anchor="middle" font-family="'Big Shoulders Stencil', sans-serif" font-weight="800" font-size="25" fill="#3e3a22" opacity=".8">US</text>`
  + C(0, 0, 11, INK) + C(0, 0, 7.500, '#8b7b70') + S('M-4 -4L4 4', INK, 2.6)
/** The arrow somebody chalked on the wall. */
export const chalk = (w: string) => S('M58 -98A114 114 0 0 1 98 58', '#fffaf0', 6, 'stroke-dasharray="1 0" opacity=".95"') + S('M78 48L97 60L108 38', '#fffaf0', 6, 'opacity=".95"') + `<text x="122" y="-10" font-family="'Big Shoulders Stencil', sans-serif" font-weight="800" font-size="28" fill="#7d3022">${w}</text>`
