// SCP-860: the plates that look straight ahead. A door at the height of its lock, what is behind it, and what a camera
// left on the ground goes on seeing. Drawn on 1000 × 1000; a wide screen shows only the middle, from 270 to 730.
const n = (v: number) => Math.round(v * 10) / 10
const R = (x: number, y: number, w: number, h: number, f: string, r = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${r ? ` rx="${r}"` : ''} ${more}/>`
const P = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
const S = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}" ${more}/>`
const X = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')
const h = (a: number, b = 1) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
export const INK = { paper: '#f4f1e4', pale: '#cfe5ea', light: '#97c5d9', mid: '#5f9dc0', sea: '#3b7dab', blue: '#1f5b8d', deep: '#0c2f5a', key: '#1c3f9e' }
const { paper, pale, light, mid, sea, blue, deep } = INK

/** One leaf of fern, from its foot. */
const fern = (x: number, y: number, l: number, a: number, c: string, bow = 0.2) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${S(`M0 0Q${n(l * bow)} ${n(-l * 0.5)} ${n(l * bow * 1.6)} ${n(-l)}`, c, l * 0.018)}${X(15, (i) => {
  const k = (i + 2) / 17, px = 2 * (1 - k) * k * l * bow + k * k * l * bow * 1.6, py = -2 * (1 - k) * k * l * 0.5 - k * k * l, w = l * 0.24 * (1.08 - k)
  return [-1, 1].map((s) => P(`M${n(px)} ${n(py)}q${n(s * w * 0.5)} ${n(-l * 0.055)} ${n(s * w)} ${n(-l * 0.03)}q${n(-s * w * 0.45)} ${n(l * 0.05)} ${n(-s * w)} ${n(l * 0.055)}z`, c)).join('')
})}</g>`
const trunk = (x: number, w: number, c: string, y = 1000) => P(`M${n(x - w * 0.8)} ${y}Q${n(x - w * 0.45)} ${y - 160} ${n(x - w * 0.42)} -10H${n(x + w * 0.42)}Q${n(x + w * 0.5)} ${y - 160} ${n(x + w * 0.9)} ${y}z`, c)

/** The wood, seen through a door that should have shown something else. */
const beyond = (red: boolean) => R(330, 0, 360, 1000, red ? '#cdb9d0' : '#c4dde8') + X(6, (i) => trunk(352 + i * 64 + h(i) * 20, 14 + h(i, 4) * 12, red ? '#a892bd' : '#a3cadc', 640)) + R(330, 600, 360, 400, red ? '#b9a4c4' : '#a9cfdf') + X(4, (i) => trunk(338 + i * 118 + (i > 1 ? 14 : -14), 30, red ? '#7d6ca6' : mid, 800))
  + P('M330 760Q430 640 500 624Q600 640 690 770V1000H330z', red ? '#8c79b0' : sea) + P('M470 1000Q540 860 500 750Q480 690 506 632L516 632Q500 690 532 750Q600 860 580 1000z', '#f1eee0') + X(5, (i) => fern([352, 384, 648, 676, 620][i], [800, 860, 810, 880, 930][i], 110 + h(i) * 50, [-18, 14, 20, -16, 30][i], i % 2 ? pale : light)) + X(3, (i) => P(`M330 ${520 + i * 70}Q420 ${496 + i * 74} 510 ${524 + i * 66}T690 ${510 + i * 72}V${560 + i * 70}Q600 ${584 + i * 70} 510 ${562 + i * 70}T330 ${574 + i * 70}z`, '#fff', 'opacity=".28"'))
const stairs = R(330, 0, 360, 1000, '#e6ece4') + R(330, 690, 360, 310, light) + S('M330 690H690', blue, 6) + X(7, (i) => P(`M690 ${690 - i * 52}H${560 - i * 34}V${638 - i * 52}H690z`, i % 2 ? '#b9d8e2' : pale)) + X(7, (i) => S(`M${570 - i * 34} ${636 - i * 52}V${536 - i * 52}`, mid, 5)) + S('M582 548L330 164', blue, 10) + C(582, 548, 12, blue) + R(372, 560, 74, 130, paper) + P('M362 700Q366 556 408 548Q452 556 456 700z', '#fbf9ef') + S('M384 580Q380 640 388 694M428 576Q436 640 430 694', '#b9d8e2', 4) + P('M330 1000L420 690H470L460 1000z', '#fff', 'opacity=".4"')
const bare = R(330, 0, 360, 1000, '#e4ebe6') + P('M330 1000V700L380 660H640L690 700V1000z', light) + S('M380 0V660H640V0M380 660L330 700M640 660L690 700', mid, 5) + R(450, 180, 120, 14, paper) + P('M450 194H570L690 660H330z', '#fff', 'opacity=".34"')

export type Behind = 'wood' | 'red' | 'hall' | 'room' | 'none'
const BEHIND: Record<Behind, string> = { wood: beyond(false), red: beyond(true), hall: stairs, room: bare, none: R(330, 0, 360, 1000, deep) }
/** The two doors. Both are the same leaf on either side of the wood. */
const leaf = (site: boolean) => R(330, -10, 360, 1020, site ? '#5f86a0' : blue)
  + (site ? R(430, 180, 160, 230, deep, 6) + R(442, 192, 136, 206, '#a9cfdf', 3) + S('M460 380L556 210M500 384L566 268', '#dcebee', 7) + R(330, 860, 360, 60, '#b7ccd4') + S('M344 0V1000M676 0V1000', '#48708c', 5)
    : X(2, (i) => R(368 + i * 150, 60, 124, 270, '#17497a', 4) + R(380 + i * 150, 74, 100, 242, blue, 3) + R(368 + i * 150, 660, 124, 280, '#17497a', 4) + R(380 + i * 150, 674, 100, 252, blue, 3)) + R(368, 372, 220, 236, '#17497a', 4) + R(380, 386, 196, 208, blue, 3) + X(14, (i) => S(`M${342 + i * 26} ${h(i) * 900}v${60 + h(i, 3) * 130}`, i % 3 ? '#2b6a9c' : '#164672', 3)))
  + R(606, 430, 68, 186, site ? '#dfe8e6' : light, 8) + S('M614 438h52', '#fff', 3) + C(640, 474, 25, deep) + C(640, 474, 20, site ? '#c3d3d8' : pale) + S('M628 464q10 -9 22 -4', '#fff', 5) + C(640, 558, 13, deep) + P('M635 562h10l6 32h-22z', deep)
/** Its bow, once the key is in. */
const inLock = `<g class="bk-in">${P('M631 552h18v22h-18z', INK.key)}<path d="M640 566c-30 0 -42 22 -42 42s14 38 42 38s42 -18 42 -38s-12 -42 -42 -42zm0 24c12 0 18 8 18 18s-8 15 -18 15s-18 -6 -18 -15s6 -18 18 -18z" fill="${INK.key}" fill-rule="evenodd" stroke="${paper}" stroke-width="5"/>${R(585, 545, 110, 110, 'transparent')}</g>`
const KEY = (num: string, label: string) => `<g class="bk-key" role="button" tabindex="0" aria-label="${label}. ${num}"><g class="bk-kb">${R(-90, -76, 460, 152, 'transparent')}
  <path d="M-4 0c0 -44 -30 -66 -66 -66s-66 28 -66 66s30 66 66 66s66 -22 66 -66zm-34 0c0 20 -14 32 -32 32s-32 -14 -32 -32s14 -32 32 -32s32 12 32 32z" transform="translate(62 0)" fill="${INK.key}" fill-rule="evenodd" stroke="${paper}" stroke-width="7"/>
  <path d="M52 -24H84V-30H98V-24H330Q344 -24 344 0V22H326V58H306V40H290V62H268V22H98V28H84V22H52z" fill="${INK.key}" stroke="${paper}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>
  <path d="M104 -15H326" stroke="#4d73d6" stroke-width="4" stroke-linecap="round"/><g class="bk-num">${[...num].map((c, i) => `<text x="${118 + i * 20.6 - (i > 3 ? 11 : 0) - (i > 7 ? 11 : 0)}" y="17" style="--i:${i}">${c === ' ' ? '' : c}</text>`).join('')}</g></g></g>`

export function front(o: { site: boolean; wall: boolean; behind: Behind; num?: string; label?: string; box?: string; old?: boolean }): string {
  const w = o.wall
    ? R(0, 0, 1000, 1000, '#c6d1d2') + X(4, (i) => R(0, i * 250 + 4, 1000, 5, '#8fa9b5') + R(0, i * 250 + 9, 1000, 4, '#dde5e2')) + X(5, (i) => R([60, 292, 728, 960, -10][i], 0, 4, 1000, '#9db4be')) + X(16, (i) => C([110, 240, 780, 910][i % 4], 70 + Math.floor(i / 4) * 250 + 30, 9, '#7b98a6') + C([112, 242, 782, 912][i % 4], 73 + Math.floor(i / 4) * 250 + 30, 6, '#5a7c8d')) + X(40, (i) => C(h(i) * 1000, h(i, 9) * 1000, 2 + h(i, 5) * 4, '#a9bdc5'))
      + X(5, (i) => S(`M${[30, 170, 250, 800, 930][i]} ${h(i) * 200}q${h(i, 2) * 12 - 6} 120 0 ${200 + h(i, 3) * 200}`, '#a9bdc5', 6))
    : o.site
      ? R(0, 0, 1000, 1000, '#dfe9e8') + R(0, 610, 1000, 390, '#a9cfdf') + R(0, 600, 1000, 12, sea) + X(4, (i) => R(i * 260 + 20, 0, 3, 1000, '#c4d8dc'))
      : R(0, 0, 1000, 1000, '#b4d3e0') + X(17, (i) => R(0, i * 62, 1000, 6, '#7fb0ca') + R(0, i * 62 + 6, 1000, 9, '#cfe5ea')) + X(20, (i) => S(`M${h(i) * 1000} ${Math.floor(h(i, 2) * 16) * 62 + 20}v34`, '#8dbad0', 3))
        + R(60, 300, 190, 260, paper) + R(76, 316, 158, 228, deep) + X(3, (i) => `<g transform="rotate(${[-5, 4, -2][i]} 155 ${360 + i * 74})">${R(46, 336 + i * 74, 218, 44, i % 2 ? mid : '#7fb0ca', 2)}${C(60, 358 + i * 74, 4, deep)}${C(250, 358 + i * 74, 4, deep)}</g>`)
  const jamb = o.wall ? R(306, -10, 24, 1020, '#8fa9b5') + R(690, -10, 24, 1020, '#a9bdc5') : o.site ? R(300, -10, 30, 1020, '#7f9fb2') + R(690, -10, 30, 1020, '#8fafc0') : R(292, -10, 38, 1020, paper) + R(690, -10, 38, 1020, '#fbf9ef') + S('M302 0V1000M718 0V1000', '#cfdfe0', 4)
  const box = o.wall ? '' : `<g class="bk-box" role="button" tabindex="0" aria-label="${o.box ?? ''}">${o.site ? R(772, 420, 150, 190, '#8fb1c4', 4) + R(784, 432, 126, 166, '#a7c5d3', 3) + S('M808 456h78M808 474h78M808 492h78', '#6f97ad', 5) : R(766, 440, 164, 124, blue, 6) + R(766, 440, 164, 26, deep, 6) + R(792, 478, 112, 12, deep, 5) + P('M800 484h96v22l-96 6z', '#e8efe8')}${C(847, o.site ? 560 : 534, 15, pale)}${R(844, (o.site ? 560 : 534) - 8, 6, 16, deep, 2)}</g>`
  const grown = o.old ? X(9, (i) => fern([290, 320, 262, 300, 720, 700, 742, 690, 730][i], [1010, 760, 560, 380, 1010, 800, 640, 460, 330][i], 190 + h(i) * 90, [-14, 12, -30, 16, 16, -20, 26, -34, 20][i], i % 3 ? pale : '#fbf9ef')) : ''
  return `<svg class="bk-pl" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" ${o.num ? '' : 'aria-hidden="true"'}>${w}${box}<g class="bk-way">${BEHIND[o.behind]}</g><g class="bk-leaf">${leaf(o.site)}${o.num ? inLock : ''}</g>${jamb}${grown}${o.wall || o.site ? '' : fern(40, 1010, 330, 10, pale) + fern(120, 1020, 280, 34, light) + fern(960, 1010, 300, -16, pale) + fern(880, 1010, 240, -38, light)}${o.num ? KEY(o.num, o.label ?? '') : ''}</svg>`
}
/** What the camera still sees. `down`: it fell, and everything lies on its side. */
export const ground = (o: { down: boolean; deep: boolean; red?: boolean }) => {
  const far = o.red ? '#a48fba' : '#8fbfd6'
  const s = R(-400, -400, 1800, 1800, o.red ? '#bfa8c6' : '#b9d8e4') + X(16, (i) => trunk(-360 + i * 112 + h(i) * 60, 16 + h(i, 2) * 14, far, 640)) + R(-400, 620, 1800, 800, o.red ? '#8f7cb2' : mid) + X(11, (i) => trunk(-330 + i * 160 + h(i, 6) * 80, 34 + h(i, 3) * 26, o.red ? '#64539a' : sea, 760)) + R(-400, 740, 1800, 700, o.red ? '#5a4a92' : '#2f6f9f')
    + X(5, (i) => trunk([-260, 60, 300, 860, 1180][i], [70, 96, 54, 110, 80][i], blue, 900)) + X(16, (i) => fern(-300 + i * 104, 900 + h(i) * 60, 200 + h(i, 4) * 130, -34 + h(i, 5) * 68, i % 3 ? light : pale)) + P('M-400 940Q200 900 500 930T1400 920V1400H-400z', '#f1eee0') + X(7, (i) => fern([60, 160, 300, 640, 760, 880, 960][i], 1010, 250 + h(i, 7) * 120, [-26, -6, 18, -22, 4, 20, 36][i], i % 2 ? '#fbf9ef' : pale))
  return `<svg class="bk-pl" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="${o.down ? 'rotate(82 500 500) translate(0 -120)' : ''}">${s}</g>${o.deep ? `<rect class="bk-deep" width="1000" height="1000" fill="${o.red ? '#54398c' : '#1a4c9c'}"/>` : ''}</svg>`
}
/** The side of the print: a wide brush, and paper where it did not reach. */
export const brush = (seed: number) => {
  let d = 'M0 0H1000V12'
  for (let i = 40; i >= 0; i--) d += `L${i * 25} ${n(14 + h(i, seed) * 9 + (h(i * 3, seed) > 0.8 ? 9 : 0))}`
  return `<svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}z" fill="${paper}"/></svg>`
}
