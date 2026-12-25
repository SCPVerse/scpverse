// SCP-1295: the diner as the person behind the counter sees it. Four pieces that the page moves about, so that a phone
// and a wide screen get the same drawing: the wall with the table (ROOM), the two at the counter, what stands on the
// counter, and the outside of the place before nine (OUTSIDE). People stand on y = 0 and grow upwards.
import type { Man } from './scp1295-lines'

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const P = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}" ${e}/>`
const S = (d: string, s: string, w: number, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`
const C = (x: number, y: number, r: number, f: string, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`
const E = (x: number, y: number, a: number, b: number, f: string, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`
const R = (x: number, y: number, w: number, h: number, f: string, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`
const G = (c: string, b: string, t = '') => `<g class="${c}"${t ? ` transform="${t}"` : ''}>${b}</g>`

/** In the measures of the wall: where each one sits, the edge of the table, the doorway. */
export const SEAT: Record<Man, number> = { w: 282, f: 428, p: 572, d: 722 }
export const SIT = 597
export const STAND = 527
export const MUG = { y: 420, w: 46, h: 56 }
export const MUGX: Record<Man, number> = { w: 336, f: 470, p: 606, d: 752 }
export const DOOR = 90

// ------------------------------------------------ faces
/** Two eyes that look about, blink and can half close. `s`: the skin, for the lids. */
const eyes = (dx: number, y: number, r: number, s: string, o: { lid?: number; ink?: string; white?: string } = {}) => {
  const one = (k: number) => `<g transform="translate(${k * dx} ${y})">${G('ey-o', E(0, 0, r * 1.25, r, o.white ?? '#fffaf0') + C(0, 0, r * 0.56, o.ink ?? '#2b1512', 'class="pu"') + (o.lid ? P(`M${-r * 1.4} ${-r * 1.15}H${r * 1.4}V${-r + r * 2 * o.lid}H${-r * 1.4}z`, s) : '') + P(`M${-r * 1.5} ${-r * 1.3}H${r * 1.5}V${r * 0.1}H${-r * 1.5}z`, s, 'class="ey-h"'))}${S(`M${-r * 1.2} 0q${r * 1.2} ${r * 0.7} ${r * 2.4} 0`, '#2b1512', 3, 'class="ey-c"')}</g>`
  return G('ey', one(-1) + one(1))
}
const mouth = (y: number, w: number, line: string, d = '#4a1a16') => G('mo', E(0, y + 2, w, 7, d, 'class="mo-o"') + S(line, d, 3.4, 'class="mo-l"'))

const plaid = (x0: number, x1: number, y0: number, y1: number, c: string) => many(Math.floor((x1 - x0) / 24), (i) => R(x0 + 10 + i * 24, y0, 6, y1 - y0, c, 0, 'opacity=".45"')) + many(Math.floor((y1 - y0) / 24), (i) => R(x0, y0 + 10 + i * 24, x1 - x0, 6, c, 0, 'opacity=".45"'))

const legs = (c: string, shoe: string, w: number, gap: number) => G('m-legs', [-1, 1].map((k) => G(k < 0 ? 'lg lg-a' : 'lg lg-b', S(`M${k * gap} -128V-14`, c, w) + P(`M${k * gap - w / 2} -12h${w}q6 4 6 12h${-w - 12}q0-8 6-12z`, shoe))).join(''))
/** Arms that hang while he walks, and one that knocks on the glass. */
const arms = (sx: number, sy: number, c: string, w: number, skin: string) =>
  G('m-hang', S(`M${-sx} ${sy}Q${-sx - 14} ${sy + 70} ${-sx - 6} ${sy + 124}`, c, w) + C(-sx - 5, sy + 138, w * 0.42, skin) + G('m-low', S(`M${sx} ${sy}Q${sx + 14} ${sy + 70} ${sx + 6} ${sy + 124}`, c, w) + C(sx + 5, sy + 138, w * 0.42, skin)) + G('m-knock', S(`M${sx} ${sy}Q${sx + 26} ${sy + 48} ${sx + 4} ${sy + 32}T${sx - 18} ${sy - 8}`, c, w) + C(sx - 20, sy - 20, w * 0.46, skin))) +
  G('m-up', S(`M${-sx} ${sy}Q${-sx - 20} ${sy + 40} ${-sx - 14} ${sy + 70}M${sx} ${sy}Q${sx + 20} ${sy + 40} ${sx + 14} ${sy + 70}`, c, w))

const BODY: Record<Man, string> = {
  // broad, red flannel, braces, a moustache like a brush
  w: legs('#39465c', '#2b1512', 38, 27) +
    G('m-body', `<clipPath id="dn-cw"><path d="M-62-122L-74-252Q-72-288-30-296H30Q72-288 74-252L62-122z"/></clipPath><g clip-path="url(#dn-cw)">${R(-80, -300, 160, 180, '#c2382a')}${plaid(-78, 80, -300, -120, '#7d1c17')}${P('M40-300h40v180H50z', '#7d1c17', 'opacity=".28"')}${S('M-34-296L-28-120M34-296L28-120', '#33241f', 11)}</g>` + P('M-26-300L0-270L26-300z', '#fbeed2') + arms(62, -262, '#c2382a', 34, '#d3906f') +
      G('m-head', R(-26, -312, 52, 30, '#bf7a5b', 8) + `<g transform="translate(0 -346)">${E(-44, 2, 9, 13, '#c4805f') + E(44, 2, 9, 13, '#c4805f')}${P('M-42-26Q-44-54 0-56Q44-54 42-26L44 16Q42 42 24 50H-24Q-42 42-44 16z', '#dc9d7b')}${P('M14-55Q44-52 42-26L44 16Q42 42 24 50H4Q34 34 30-10z', '#c4805f', 'opacity=".5"')}${P('M-45-14L-46-48Q-42-64 0-65Q42-64 46-48L45-14L37-34Q0-42-37-34z', '#f4efe4')}${G('m-face', eyes(17, -6, 6, '#dc9d7b', { lid: 0.24 }) + S('M-31-21L-7-14M31-21L7-14', '#f4efe4', 8) + S('M20-32l12 24', '#a9593f', 3) + S('M-20-30h16M-34 6l-7 6M34 6l7 6', '#b9745a', 2.4) + P('M-9 12Q-12-6 0-8Q12-6 9 12Q0 19-9 12z', '#c4694f') + mouth(35, 13, 'M-13 37q13-5 26 0') + P('M0 15Q-20 10-33 32Q-16 34 0 27Q16 34 33 32Q20 10 0 15z', '#f4efe4'))}</g>`)),
  // a coat two sizes too big, a napkin always at his neck
  f: legs('#24222a', '#17151a', 24, 17) +
    G('m-body', P('M-38-122L-50-250Q-46-278-16-286H16Q46-278 50-250L38-122z', '#2f2c36') + P('M-15-286L0-216L15-286z', '#e6e0d2') + P('M-15-286L-26-238L-6-196L0-216zM15-286L26-238L6-196L0-216z', '#211f27') + P('M-17-288H17L25-222Q0-206-25-222z', '#fffaf0') + S('M-8-280L-14-222M9-280L14-222', '#ded5bf', 2.5) + arms(41, -254, '#2f2c36', 24, '#cba57c') +
      G('m-head', R(-12, -314, 24, 34, '#b98f68', 6) + `<g transform="translate(0 -352)">${E(-32, 4, 8, 14, '#bb9069') + E(32, 4, 8, 14, '#bb9069')}${P('M-30-30Q-31-58 0-60Q31-58 30-30L30 6Q26 36 11 54Q0 60-11 54Q-26 36-30 6z', '#d9b48b')}${P('M-29 8Q-17 18-15 42Q-25 28-29 8zM29 8Q17 18 15 42Q25 28 29 8z', '#b98f68')}${P('M-32-10Q-41-56-6-64Q38-62 32-10Q30-34 20-42Q4-34-12-46Q-26-38-32-10z', '#3a3640')}${S('M-26-30Q-22-52 2-58M-14-50Q6-46 26-40M8-60Q24-56 30-32', '#8d8894', 3)}${S('M-13-28Q0-31 13-28M-10-35Q2-38 12-35', '#b98f68', 2.2)}${G('m-face', eyes(13, -4, 7.4, '#d9b48b') + S('M-22 9q9 6 17 1M22 9q-9 6-17 1', '#b98f68', 2.4) + S('M-23-14Q-14-22-6-19M23-14Q14-22 6-19', '#6d6873', 4.5) + P('M-4-2L-8 18Q0 25 8 18L4-2z', '#c4966c') + mouth(35, 11, 'M-14 32q14 9 28 0'))}</g>`)),
  // everything ironed: white shirt, bow tie, round glasses
  p: legs('#c9bfa6', '#6b5a4a', 27, 19) +
    G('m-body', P('M-45-122L-56-250Q-53-280-19-288H19Q53-280 56-250L45-122z', '#fbf7ec') + P('M28-287Q53-280 56-250L45-122H22Q40-200 28-287z', '#d9d1bc') + S('M0-274V-126', '#cfc6af', 2.5) + many(4, (i) => C(0, -254 + i * 32, 3, '#a89d83')) + P('M22-236h24v26q-12 8-24 0z', '#ece5d3') + P('M27-236l5-11 5 11z', '#7fa6b3') + P('M0-281L-19-291V-269zM0-281L19-291V-269z', '#5f8a99') + C(0, -281, 4.5, '#44707f') + arms(47, -256, '#fbf7ec', 26, '#eebfa3') +
      G('m-head', R(-15, -310, 30, 26, '#d7a184', 6) + `<g transform="translate(0 -342)">${E(-36, 4, 7, 12, '#dda88b') + E(36, 4, 7, 12, '#dda88b')}${P('M-35-14Q-36-52 0-53Q36-52 35-14Q36 24 18 42Q0 54-18 42Q-36 24-35-14z', '#f3cbb0')}${P('M-37-8Q-42-46-16-55Q24-62 36-34Q40-20 37-8Q32-30 10-38Q-14-40-24-34Q-34-24-37-8z', '#f7f4ec')}${S('M-14-52Q-20-44-22-36', '#d3cbb8', 2.6)}${G('m-face', E(-23, 17, 8, 5, '#e59c86', 'opacity=".7"') + E(23, 17, 8, 5, '#e59c86', 'opacity=".7"') + eyes(15, 0, 5.4, '#f3cbb0') + `<g fill="none" stroke="#6b4a33" stroke-width="3"><circle cx="-15" cy="0" r="12.500"/><circle cx="15" cy="0" r="12.500"/><path d="M-2.500 0h5M-27.500-2l-8-3M27.500-2l8-3"/></g>` + S('M-22-19q7-4 14 0M22-19q-7-4-14 0', '#f7f4ec', 4.5) + S('M-8-28h17M-30 12l-4 5M30 12l4 5', '#d9a68b', 2.2) + P('M-4 4L-6 16Q0 21 6 16L4 4z', '#e0a88c') + mouth(29, 8, 'M-9 28q9 6 18 0') + P('M-10 36Q0 32 10 36Q9 52 0 56Q-9 52-10 36z', '#f7f4ec'))}</g>`)),
  // tall and pale, a cardigan the colour of dry grass, all the time in the world
  d: legs('#6f7560', '#3b3a30', 26, 18) +
    G('m-body', P('M-44-122L-56-262Q-52-292-17-300H17Q52-292 56-262L44-122z', '#b4bd98') + P('M26-299Q52-292 56-262L44-122H22Q38-210 26-299z', '#8f9a75') + P('M-17-300L0-206L17-300z', '#f1ead6') + S('M0-206V-126', '#8f9a75', 3) + many(3, (i) => C(-8, -192 + i * 26, 3.6, '#6f7560')) + S('M-17-300L0-206L17-300', '#9aa580', 6) + arms(46, -268, '#b4bd98', 25, '#e4d0b4') +
      G('m-head', R(-13, -326, 26, 34, '#c7b08e', 6) + `<g transform="translate(0 -366)">${E(-33, 6, 7, 14, '#dac6a6') + E(33, 6, 7, 14, '#dac6a6')}${P('M-33-20Q-36-61 0-63Q36-61 33-20L30 10Q26 36 13 49Q0 57-13 49Q-26 36-30 10z', '#eedcc3')}${P('M12-62Q36-58 33-20L30 10Q26 36 13 49Q22 14 20-14Q20-46 12-62z', '#d8c4a4', 'opacity=".6"')}${S('M-34-6Q-38 8-33 18M34-6Q38 8 33 18', '#f7f4ec', 6)}${S('M-14-46q8-4 16-3', '#fff8e4', 5)}${G('m-face', E(-14, 0, 13, 11, '#dac6a6') + E(14, 0, 13, 11, '#dac6a6') + eyes(14, 1, 6.4, '#dac6a6', { lid: 0.3, ink: '#46543f' }) + S('M-24-14q9-5 18-1M24-14q-9-5-18-1', '#f7f4ec', 5) + P('M-4 2L-7 20Q0 26 7 20L4 2z', '#d6c09c') + S('M-25 22q6 8 5 16M25 22q-6 8-5 16', '#c7b08e', 3) + mouth(36, 11, 'M-14 34q14 7 28 0'))}</g>`)),
}
export const figure = (m: Man) => `<g class="m m-${m}" data-m="${m}">${BODY[m]}</g>`

const hand = (x: number, y: number, c: string, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${R(-17, -9, 32, 19, c, 9)}${S('M-9-3h18M-9 3h18', '#7a3d28', 1.6, 'opacity=".35"')}</g>`
const fore = (a: number, x: number, c: string, w: number, skin: string, cls: string, r = 0, more = '') => G(`fa ${cls}`, S(`M${a} 392Q${(a + x) / 2} 410 ${x} 408`, c, w) + more + hand(x + (x > a ? 12 : -12), 407, skin, r))
/** What lies on the table and the arms that rest on it: in front of the men, in the measures of the wall. */
const fork = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})">${S('M0 0V-44', '#aab6ba', 4)}${S('M-6-60v12q6 8 12 0v-12M0-60v14', '#aab6ba', 2.8)}</g>`
const HANDS: Record<Man, string> = {
  w: fore(210, 236, '#c2382a', 30, '#d3906f', 'fa-l', 0, G('pr', fork(246, 402, 24))) + fore(356, 362, '#c2382a', 30, '#d3906f', 'fa-r'),
  f: fore(376, 390, '#2f2c36', 22, '#cba57c', 'fa-l') + fore(478, 452, '#2f2c36', 22, '#cba57c', 'fa-r', 0, G('pr', fork(440, 406, 4))),
  p: fore(514, 536, '#fbf7ec', 23, '#eebfa3', 'fa-l', 0, G('pr', `<g transform="translate(556 398) rotate(62)">${S('M0 14V-20', '#aab6ba', 4)}${E(0, -28, 7, 11, '#c9d3d6')}</g>`)) + fore(630, 640, '#fbf7ec', 23, '#eebfa3', 'fa-r'),
  d: fore(666, 700, '#b4bd98', 22, '#e4d0b4', 'fa-l') + fore(778, 786, '#b4bd98', 22, '#e4d0b4', 'fa-r'),
}

/** A thick glass mug with a red line. The coffee in it is scaled by the page. */
export const mug = (cls = '', k = 1) => {
  const n = (v: number) => +(v * k).toFixed(1)
  return G(`mg ${cls}`, E(0, 0, n(33), n(6), '#e9dcc0') + E(0, -2, n(24), n(4), '#c9b894') + G('mg-sp', E(0, n(-1), n(30), n(5), '#6b3a1e')) + S(`M${n(22)} ${n(-46)}q${n(20)}-2 ${n(18)} ${n(17)}t${n(-19)} ${n(18)}`, '#eef6f6', n(6.5)) + P(`M${n(-23)} ${n(-56)}H${n(23)}L${n(20)} ${n(-5)}Q0 ${n(1)} ${n(-20)} ${n(-5)}z`, 'rgb(238 246 246 / .5)') +
    G('mg-c', P(`M${n(-21)} ${n(-51)}H${n(21)}L${n(18.5)} ${n(-6)}Q0 ${n(-1)} ${n(-18.5)} ${n(-6)}z`, '#4f2412') + R(n(-21), n(-52), n(42), n(3.4), '#8a4a24')) + S(`M${n(-23)} ${n(-56)}L${n(-20)} ${n(-5)}Q0 ${n(1)} ${n(20)} ${n(-5)}L${n(23)} ${n(-56)}`, '#fff', n(2.6)) + S(`M${n(-22)} ${n(-42)}H${n(22)}`, '#e2341f', n(3)) + S(`M${n(-14)} ${n(-46)}L${n(-12.5)} ${n(-14)}`, '#fff', n(4), 'opacity=".7"') +
    G('mg-v', S(`M${n(-7)} ${n(-64)}q${n(-7)} ${n(-9)} 0 ${n(-18)}t0 ${n(-16)}M${n(8)} ${n(-64)}q${n(7)} ${n(-9)} 0 ${n(-18)}t0 ${n(-16)}`, '#fff', n(3.4))))
}
export const slice = (cls = '') => G(`sl ${cls}`, P('M-34 0L26-6L34-26L-30-22z', '#c9803a') + P('M-31-18L30-22L28-12L-32-6z', '#a3122a') + many(4, (i) => C(-22 + i * 14, -13 - i * 0.6, 4.6, '#d0243c')) + P('M-34-22Q-32-32-24-32L36-30Q40-24 34-19z', '#eebb68') + S('M-22-31L-14-22M-6-31L2-22M10-31L18-22M26-30L31-23', '#c9803a', 4))
const plate = (x: number, r = 34) => E(x, 416, r, 7, '#fffaf0') + E(x, 415, r * 0.66, 4, '#e2d6bb')
const coinAt = (m: Man, x: number, c: string, d: string) => `<g class="cn cn-${m}" data-coin="${m}" transform="translate(${x} 414)">${E(0, 2, 15, 6, d)}${E(0, 0, 15, 6, c)}${E(0, 0, 9, 3.4, d, 'opacity=".5"')}<rect class="hit" x="-58" y="-64" width="116" height="92"/></g>`

// ------------------------------------------------ outside the window: the road goes straight under the place
const HZ = 54
const outside = `<clipPath id="dn-cl"><path d="M232-420H800V332H232z"/></clipPath><g clip-path="url(#dn-cl)">
  ${R(230, -430, 580, 490, '#8fb0b0')}${R(230, -430, 580, 490, '#cfe0d6', 0, 'class="sk sk-1"')}${G('sk sk-2', R(230, -430, 580, 490, '#f0a96a') + R(230, -40, 580, 100, '#ffd79a') + C(640, 34, 40, '#fff2c8'))}
  ${P(`M230 ${HZ}Q330 ${HZ - 46} 440 ${HZ - 14}T640 ${HZ - 30}T810 ${HZ - 8}V${HZ + 8}H230z`, '#5d8488')}${P(`M230 ${HZ + 4}Q300 ${HZ - 16} 400 ${HZ}T810 ${HZ - 2}V340H230z`, '#5f8d6b')}${P(`M230 ${HZ + 40}Q380 ${HZ + 6} 470 ${HZ + 20}L420 340H230zM810 ${HZ + 34}Q680 ${HZ + 8} 590 ${HZ + 20}L640 340H810z`, '#79a572')}
  ${P(`M510 ${HZ}H524L850 340H190z`, '#4d5a5e')}${P(`M510 ${HZ}L190 340h16L512 ${HZ}zM524 ${HZ}L850 340h-16L522 ${HZ}z`, '#e6e0cc')}${P(`M516 ${HZ}h2L526 340h-16z`, '#f0c04a')}
  ${many(4, (i) => { const k = 0.12 + i * i * 0.13; return S(`M${524 + 380 * k} ${HZ + 250 * k}V${HZ + 250 * k - 330 * k}M${524 + 380 * k - 40 * k} ${HZ - 60 * k}h${80 * k}`, '#3f4d4c', 1.5 + 8 * k) })}
  <g class="cars"></g>${G('sk sk-2', R(230, -430, 580, 780, '#ff9a4a', 0, 'opacity=".16"'))}
  ${G('rn', many(3, (j) => G(`rn-${j}`, S(many(46, (i) => `M${234 + ((i * 97 + j * 41) % 570)} ${-420 + ((i * 163 + j * 57) % 740)}l-3 ${24 + j * 8}`), '#eaf6f4', 1.6 + j * 0.5, `opacity="${0.34 + j * 0.1}"`))))}
  ${G('bd', many(44, (i) => E(236 + ((i * 131) % 560), -330 + ((i * 89) % 520), 1.5 + (i % 4) * 0.6, 2 + (i % 4) * 0.8, '#f2fbf8', 'opacity=".5"')))}</g>`
/** A car seen from this side of the glass, about 100 wide where the road passes under us. */
export const car = (c: string, comes: boolean) => P('M-50-6V-34Q-48-44-36-46L-26-72Q-24-78-14-78H14Q24-78 26-72L36-46Q48-44 50-34V-6z', c) + P('M-28-47L-20-69H20L28-47z', comes ? '#24373c' : '#33474c') + R(-46, -8, 20, 12, '#1b1b1d', 3) + R(26, -8, 20, 12, '#1b1b1d', 3) + R(-50, -20, 100, 8, '#c9d3d6', 3) + [-1, 1].map((k) => E(k * 38, -31, 8, 6, comes ? '#fff6cf' : '#e2341f') + E(k * 46, -31, 5, 7, '#ffab2e', 'class="hz"')).join('')

// ------------------------------------------------ the door
const porch = `<clipPath id="dn-cp"><path d="M22 122H158V524H22z"/></clipPath><g clip-path="url(#dn-cp)">${R(10, 110, 160, 420, '#86a5a6')}${R(10, 110, 160, 420, '#f0b27c', 0, 'class="sk sk-2"')}${P('M10 380Q80 360 170 376V430H10z', '#5f8d6b')}${R(10, 420, 160, 120, '#6d7a7c')}${S('M10 402H170M34 402v40M90 402v40M146 402v40', '#e6e0cc', 6)}${P('M10 486H170V530H10z', '#aeb4ab')}${G('rn', G('rn-1', S(many(16, (i) => `M${20 + ((i * 53) % 140)} ${100 + ((i * 91) % 380)}l-3 26`), '#eaf6f4', 2, 'opacity=".55"')))}
  <g class="porch"></g>
  <g class="aw">${many(6, (i) => P(`M${14 + i * 26} 112h26V478q-13 22-26 0z`, i % 2 ? '#fbeed2' : '#c2382a'))}${S('M14 112H170', '#5b1512', 6)}${E(66, 250, 30, 58, '#5b1512', 'opacity=".22"')}${E(120, 236, 28, 60, '#5b1512', 'opacity=".22"')}</g></g>`
const leaf = G('leaf', P('M16 116H164V528H16zM32 132V466H148V132z', '#c9d3d6', 'fill-rule="evenodd"') + P('M32 132H148V466H32z', '#dff0ee', 'opacity=".16"') + P('M52 132L120 132L70 330L32 400V200z', '#fff', 'opacity=".13"') + R(16, 466, 148, 62, '#c2382a') + S('M26 480H154M26 497H154M26 514H154', '#8e1f1b', 3) + S('M32 332H148', '#8d9a9e', 13) + S('M34 329H146', '#f4f8f8', 4) + S('M32 132V466M148 132V466', '#8d9a9e', 3))
const latch = `<g class="k-latch" data-k="latch">${R(150, 296, 40, 58, '#8d9a9e', 5)}${R(154, 300, 32, 50, '#dfe7e8', 4)}<g class="lt">${R(134, 316, 48, 17, '#8e1f1b', 8)}${C(172, 324, 12, '#c2382a')}${C(169, 321, 4, '#f08a70')}</g><rect class="hit" x="106" y="272" width="112" height="104"/></g>`
const crank = `<g class="k-crank" data-k="crank" transform="translate(203 214)">${S('M0-14V-120Q0-134-16-134H-30', '#8d9a9e', 6)}${C(0, 0, 17, '#8d9a9e')}${C(0, 0, 12, '#dfe7e8')}<g class="cr">${S('M0 0L0 34', '#5b1512', 9)}${R(-8, 30, 16, 24, '#c2382a', 7)}</g><rect class="hit" x="-54" y="-54" width="108" height="112"/></g>`
export const crate = (i: number) => `<g class="cx" data-k="crate" data-i="${i}">${many(4, (j) => R(-50 + j * 27, -100, 19, 40, '#fbf7ec', 5) + R(-46 + j * 27, -110, 11, 14, i ? '#5f8a99' : '#c2382a', 3))}${R(-64, -74, 128, 72, '#c98f4e', 3)}${S('M-60-52H60M-60-28H60', '#8f5a2a', 4)}${R(-64, -74, 14, 72, '#a9713c', 2)}${R(50, -74, 14, 72, '#a9713c', 2)}${R(-24, -46, 48, 13, '#5b2f1a', 6)}<rect class="hit" x="-70" y="-112" width="140" height="114"/></g>`

export const ROOM = `
  ${R(-900, -900, 2700, 1200, '#f4dfb4')}${many(28, (i) => R(-900 + i * 96, -900, 34, 1200, '#efd6a5'))}
  ${R(-900, 330, 2700, 250, '#2f6f70')}${R(-900, 324, 2700, 12, '#c9d3d6')}${R(-900, 332, 2700, 5, '#8d9a9e')}${S('M-900 408H1800M-900 486H1800' + many(35, (i) => `M${-880 + i * 78} 338V560`), '#275d5f', 3)}
  ${R(-900, 548, 2700, 300, '#8a3a2a')}${many(26, (i) => R(-900 + i * 104, 548, 52, 40, '#f1dcb4') + R(-848 + i * 104, 588, 52, 60, '#f1dcb4'))}${R(-900, 540, 2700, 10, '#1f4d4f')}
  ${R(222, -430, 588, 772, '#c9d3d6', 4)}${outside}${S('M232-420V332M800-420V332M518-420V332M232-60H800', '#c9d3d6', 9)}${S('M236-420V332M804-420V332M522-420V332', '#8d9a9e', 2.5)}${R(214, 330, 604, 16, '#e7edee', 3)}${R(214, 342, 604, 5, '#8d9a9e')}
  <g class="ck" transform="translate(90 50)">${C(0, 0, 47, '#8e1f1b')}${C(0, 0, 41, '#fffaf0')}${many(12, (i) => `<path d="M0-37v${i % 3 ? 5 : 9}" stroke="#2b1512" stroke-width="${i % 3 ? 2.5 : 4.5}" transform="rotate(${i * 30})"/>`)}${S('M0 4V-21', '#2b1512', 6.5, 'class="ck-h"')}${S('M0 6V-31', '#2b1512', 4, 'class="ck-m"')}${C(0, 0, 4.5, '#c2382a')}</g>
  ${R(6, 104, 168, 430, '#8d9a9e', 3)}${R(14, 112, 152, 416, '#2b3b3d')}${porch}${leaf}
  ${latch}${crank}
  <g class="walk"></g>
  ${(Object.keys(SEAT) as Man[]).map((m) => `<g transform="translate(${SEAT[m]} 0)">${R(-46, 322, 92, 110, '#8d9a9e', 26)}${R(-40, 328, 80, 104, '#d9503c', 22)}${S('M-22 346V420M0 340V420M22 346V420', '#a82b20', 3)}</g>`).join('')}
  <g class="men">${(Object.keys(SEAT) as Man[]).map((m) => `<g transform="translate(${SEAT[m]} ${SIT})">${figure(m)}</g>`).join('')}</g>
  ${P('M202 390H800L818 426H184z', '#fbeed2')}${P('M202 390H800L804 398H198z', '#e4d1a6')}
  ${G('tb', [[372, 0], [382, 1], [392, 2], [378, 3], [388, 4]].map(([a, i]) => R(a, 400 + (i > 2 ? 9 : 0), 8, 8, '#fff', 1.5) + R(a, 406 + (i > 2 ? 9 : 0), 8, 2, '#cdbd95')).join('') + R(530, 352, 24, 50, '#c9302a', 5) + P('M536 352l4-16h4l4 16z', '#fbeed2') + R(534, 366, 16, 20, '#fbeed2', 2) + R(646, 368, 32, 36, '#c9d3d6', 4) + R(650, 372, 24, 28, '#fffaf0', 2))}
  ${plate(282)}${G('p-pie', slice(), 'translate(284 414) scale(.72)')}${plate(424, 30)}${G('nk', R(554, 404, 34, 12, '#fffaf0', 2) + S('M556 408h30M556 412h30', '#d3c7a8', 1.6))}
  ${G('nw', P('M686 398L742 396L748 420L684 422z', '#fbf7ec') + S('M694 403L738 402M694 408L738 407M694 413L716 412M694 418L716 417', '#8a8577', 2) + R(722, 410, 18, 9, '#8a8577'))}
  ${(Object.keys(SEAT) as Man[]).map((m) => G(`h h-${m}`, HANDS[m])).join('')}
  ${(Object.keys(SEAT) as Man[]).map((m) => `<g class="mw" data-cup="${m}" transform="translate(${MUGX[m]} ${MUG.y})">${mug()}<rect class="hit" x="-58" y="-88" width="116" height="112"/></g>`).join('')}
  <g class="coins">${coinAt('w', 262, '#d9a441', '#96651a')}${coinAt('f', 412, '#c98f5a', '#7f4d26')}${coinAt('p', 560, '#8f8a72', '#5c5846')}${coinAt('d', 706, '#dfe6e6', '#8d9a9e')}</g>
  ${P('M184 426H818V442H184z', '#c9d3d6')}${S('M186 431H816', '#fff', 3)}${S('M186 438H816', '#8d9a9e', 2.5)}
  ${P('M206 442H796V575H206z', '#3a1712')}${many(4, (i) => { const c = ['#39465c', '#24222a', '#c9bfa6', '#6f7560'][i]; const x = [282, 428, 572, 722][i]; return G(`ul ul-${'wfpd'[i]}`, S(`M${x - 20} 458V560M${x + 20} 458V560`, c, 24, 'opacity=".5"')) })}${R(484, 442, 30, 128, '#8d9a9e')}${R(490, 442, 8, 128, '#e7edee')}${E(499, 574, 74, 10, '#8d9a9e')}
  ${(['w', 'f', 'p', 'd'] as Man[]).map((m) => `<g class="pk" data-poke="${m}"><rect class="hit" x="${SEAT[m] - 66}" y="206" width="126" height="140"/></g>`).join('')}`

// ------------------------------------------------ the two at the counter: both work here, and neither looks it
const arm = (d: string, c: string, w: number, hx: number, hy: number, skin: string, r = 19) => S(d, c, w) + C(hx, hy, r, skin)
const driver = (() => {
  const v = '#31506b'
  const k = '#cf9670'
  return `<g class="cu cu-a">${P('M-128 0Q-134-128-62-152H62Q134-128 128 0z', v)}${P('M-86 0Q-96-120-52-154L-14-150L-26 0zM86 0Q96-120 52-154L14-150L26 0z', '#dd7d2c')}${S('M-60-60h34M26-60h34', '#fbeed2', 9)}${G('nk-b', R(-24, -174, 48, 40, '#b57e5a', 10))}
  <g class="hd"><g transform="translate(0 -222)">${E(-56, 6, 10, 15, '#b57e5a') + E(56, 6, 10, 15, '#b57e5a')}${P('M-54-20Q-52-62 0-64Q52-62 54-20L52 14Q46 56 0 62Q-46 56-52 14z', '#d9a27b')}${P('M-54 2Q-40 14-22 12Q0 4 22 12Q40 14 54 2Q58 50 28 70Q0 82-28 70Q-58 50-54 2z', '#6b3f25')}${E(0, 40, 17, 8, '#4a1a16', 'class="a-mo"')}${S('M-15 36q15-7 30 0', '#8a5433', 5)}${eyes(21, -8, 8, '#d9a27b')}${S('M-34-26q12-6 24-1M34-26q-12-6-24-1', '#6b3f25', 7, 'class="bw"')}${E(0, 12, 14, 12, '#d9a27b')}${E(0, 12, 14, 12, '#e2533c', 'class="a-no"')}${P('M-60-26Q-64-80 0-82Q64-80 60-26Q0-44-60-26z', '#2f7a5f')}${P('M-52-28Q0-56 52-28Q58-14 46-16Q0-34-46-16Q-58-14-52-28z', '#205a45')}${R(-20, -70, 40, 24, '#fbeed2', 4)}${S('M-10-58H10', '#c2382a', 6)}</g></g>
  <g class="v v0">${E(-34, 2, 62, 11, '#fffaf0')}${E(-34, 0, 44, 7, '#e2d6bb')}${P('M-70-2q16-14 34-4t32 4q-30 9-66 0z', '#fff')}${E(-40, -6, 10, 5, '#f2a92c')}${arm('M-100-108Q-138-40-84-10', v, 40, -72, -8, k)}${S('M-66-10l34-20', '#aab6ba', 5)}<g class="hk">${arm('M100-108Q140-30 74-62', v, 40, 60, -72, k)}${P('M36-108l34 6 12 30-26 14-30-16z', '#fffaf0')}${S('M46-96l22 26M66-98l-22 28', '#d3c7a8', 2.5)}</g></g>
  <g class="v v3">${E(-52, 4, 62, 11, '#fffaf0')}${E(-52, 2, 44, 7, '#e2d6bb')}${P('M-88 0q16-14 34-4t32 4q-30 9-66 0z', '#fff')}${E(-58, -4, 10, 5, '#f2a92c')}${P('M44-6l40-8 18 10-24 12z', '#fffaf0')}${arm('M-100-108Q-134-40-26-46', v, 40, -12, -46, k)}${arm('M100-108Q134-40 26-38', v, 40, 12, -34, k)}</g>
  <g class="v v2">${P('M-24-154L24-154L40-92Q0-74-40-92z', '#fffaf0')}${E(0, 6, 72, 12, '#fffaf0')}${P('M-52 2L-38-20H46L58 2z', '#c2382a')}${P('M-40-1L-30-15H-2L-5-1zM4-1L6-15H38L46-1z', '#fbeed2')}${many(12, (i) => R(-36 + ((i * 29) % 76), -16 + ((i * 7) % 14), 3, 3, '#fff'))}${arm('M-100-108Q-142-54-62-70', v, 40, -48, -74, k)}<g class="sk-s"><g transform="translate(-34 -76) rotate(128)">${R(-9, -30, 18, 28, '#eef6f6', 4)}${R(-9, -38, 18, 10, '#8d9a9e', 4)}</g>${many(5, (i) => R(-18 + (i % 3) * 7, -58 + i * 8, 3, 3, '#fff'))}</g>${arm('M100-108Q138-40 88-16', v, 40, 76, -16, k)}${S('M70-20L52-56', '#aab6ba', 5)}${P('M52-54l-14-32 9-4 13 32z', '#c9d3d6')}</g>
  <g class="v v1">${E(-34, 2, 62, 11, '#fffaf0')}${E(-34, 0, 44, 7, '#e2d6bb')}${P('M-70-2q16-14 34-4t32 4q-30 9-66 0z', '#fff')}${E(-40, -6, 10, 5, '#f2a92c')}${arm('M-100-108Q-138-30-70-6', v, 40, -56, -4, k)}${arm('M100-108Q128 0 78-24T62-120', v, 38, 56, -142, k, 22)}</g>
  <g class="v v4">${S('M-104-100Q-140-20-60-14H50', v, 44)}${S('M104-100Q140-20 60-10H-40', v, 44)}${C(-52, -10, 19, k)}</g></g>`
})()
const lady = (() => {
  const v = '#7c4a7d'
  const k = '#a86b4a'
  const sheet = P('M-104-128L-4-118L102-128V-16L-4-6L-104-16z', '#fbf7ec') + P('M-4-118L102-128V-16L-4-6z', '#ece4d0') + S('M-90-112L-20-106M-90-98L-54-95M-90-86L-54-83M-90-74L-54-71M-90-62L-54-59M-90-50L-20-45M-90-38L-20-33', '#8a8577', 4) + R(-44, -98, 28, 34, '#b7b09c') + `<g fill="none" stroke="#5c5846" stroke-width="3"><path d="M18-104h64v56H18zM34-104v56M50-104v56M66-104v56M18-90h64M18-76h64M18-62h64"/></g>` + R(34, -90, 16, 14, '#5c5846') + R(66, -76, 16, 14, '#5c5846') + R(18, -62, 16, 14, '#5c5846') + E(-20, -120, 7, 5, '#3a2030') + E(14, -122, 7, 5, '#3a2030')
  return `<g class="cu cu-b">${P('M-106 0Q-112-116-50-140H50Q112-116 106 0z', v)}${P('M-24-142L0-104L24-142z', '#fbeed2')}${G('nk-b', R(-18, -164, 36, 36, '#8e573a', 10))}
  <g class="hd"><g transform="translate(0 -208)">${C(0, -62, 25, '#d6d0c6')}${C(0, -62, 25, '#b3aca0', 'opacity=".4"')}${P('M-52 12Q-62-58 0-60Q62-58 52 12Q50 26 42 30H-42Q-50 26-52 12z', '#d6d0c6')}${P('M-42-10Q-40-44 0-44Q40-44 42-10L40 14Q34 46 0 52Q-34 46-40 14z', '#bd7f5b')}${P('M-43-8Q-36-44 4-46Q38-42 43-8Q26-30 0-31Q-26-30-43-8z', '#d6d0c6')}${eyes(18, -2, 7, '#bd7f5b')}${S('M-28-17q10-5 20 0M28-17q-10-5-20 0', '#8b8378', 5, 'class="bw"')}<g fill="none" stroke="#2b1512" stroke-width="3"><path d="M-32-10h26q2 20-13 20t-13-20zM32-10h-26q-2 20 13 20t13-20zM-6-8q6-4 12 0"/></g>${P('M-5 4L-7 17Q0 22 7 17L5 4z', '#a06545')}${E(0, 32, 10, 5, '#6b1f1c', 'class="a-mo"')}${S('M-11 31q11 6 22 0', '#8e2b22', 4)}${C(-43, 22, 5, '#fffaf0')}${C(43, 22, 5, '#fffaf0')}</g></g>
  <g class="v v0">${S('M-84-96Q-124-40-104-52M84-96Q124-40 104-52', v, 36)}${sheet}${C(-102, -58, 16, k)}${C(100, -58, 16, k)}${S('M96-70l26-40', '#e0a13a', 7)}</g>
  <g class="v v3"><g transform="translate(26 8) scale(.9 .3)">${sheet}</g>${arm('M-84-96Q-118-34-24-40', v, 36, -10, -42, k, 16)}${arm('M84-96Q118-30 30-28', v, 36, 14, -24, k, 16)}</g>
  <g class="v v2"><g transform="translate(26 8) scale(.9 .3)">${sheet}</g>${P('M-22-144H22L36-88Q0-70-36-88z', '#fffaf0')}${S('M-42-122H42', '#e0a13a', 11)}${R(34, -128, 12, 12, '#e58a7a', 3)}${P('M-42-128l-14 6 14 6z', '#f0d9a0')}${arm('M-84-96Q-128-50-52-114', v, 34, -38, -118, k, 15)}${arm('M84-96Q128-50 52-114', v, 34, 30, -118, k, 15)}</g>
  <g class="v v1"><g transform="translate(-10 6) scale(.9 .4)">${sheet}</g>${arm('M-84-96Q-110 0-66-20T-46-104', v, 34, -40, -124, k, 19)}${arm('M84-96Q124-24 54-10', v, 36, 40, -8, k, 16)}</g>
  <g class="v v4">${S('M-88-90Q-124-16-50-12H44', v, 40)}${S('M88-90Q124-16 50-8H-36', v, 40)}${C(-46, -8, 16, k)}</g></g>`
})()
export const DRIVER = driver
export const LADY = lady

// ------------------------------------------------ on our side of the counter
/** Stands on y = 0; the spout is at SPOUT and it leans over the hand at GRIP. */
export const SPOUT = { x: -56, y: -104 }
export const GRIP = { x: 62, y: -64 }
export const pot = `${G('pt-v', S('M-14-126q-10-12 0-24t0-20M12-126q10-12 0-24t0-20', '#fff', 5))}${S('M38-98Q92-104 88-62T48-24', '#231c1c', 17)}${S('M44-98Q84-100 82-64', '#5a4a48', 4)}${P('M-28-92H32Q58-70 58-40Q56-4 32 0H-28Q-54-6-54-40Q-54-70-28-92z', 'rgb(238 246 246 / .55)')}${P('M-47-60H51Q58-50 57-38Q55-5 32-1H-28Q-52-6-53-38Q-53-50-47-60z', '#4f2412')}${E(2, -60, 49, 6, '#8a4a24')}${P('M-32-108H34V-88H-34L-58-106z', '#231c1c')}${R(-20, -120, 42, 13, '#c2382a', 6)}${S('M-38-46Q-38-22-24-12', '#fff', 6, 'opacity=".55"')}`
export const warmer = `${R(-66, -12, 136, 26, '#8d9a9e', 6)}${R(-60, -14, 124, 7, '#2b1512', 3)}${C(46, 3, 5, '#ff7a3a')}`
export const dome = `${E(0, 2, 92, 14, '#8d9a9e')}${P('M-14 0L-10-26H10L14 0z', '#c9d3d6')}${E(0, -26, 92, 13, '#e7edee')}${E(0, -29, 78, 9, '#fffaf0')}${G('dm-p', P('M-70-32L-62-52Q0-68 62-52L70-32Q0-20-70-32z', '#c9803a') + P('M-60-50Q0-68 60-50Q0-36-60-50z', '#a3122a') + S('M-44-56L-12-42M-20-61L22-42M8-62L48-47M-46-46L-6-61M-20-42L30-60M12-41L50-54', '#eebb68', 6) + S('M-64-50Q0-70 64-50', '#eebb68', 8) + G('dm-c', P('M-16-28L6-46L38-29Q10-24-16-28z', '#fffaf0')))}${P('M-84-30Q-88-128 0-130Q88-128 84-30Q0-14-84-30z', 'rgb(238 246 246 / .3)')}${S('M-84-30Q-88-128 0-130Q88-128 84-30', '#fff', 4)}${S('M-62-60Q-58-104-20-112', '#fff', 8, 'opacity=".75"')}${C(0, -138, 10, '#c9d3d6')}<rect class="hit" x="-96" y="-150" width="192" height="168"/>`
export const toaster = `${G('ts-b', P('M-34-74q0-26 18-26t16 26zM4-74q0-26 18-26t16 26z', '#d79a50') + P('M-28-74q0-18 12-18t10 18zM10-74q0-18 12-18t10 18z', '#f3cf92'))}${P('M-62 0V-50Q-60-76-34-76H34Q60-76 62-50V0z', '#c9d3d6')}${P('M34-76Q60-76 62-50V0H36Q48-40 34-76z', '#8d9a9e')}${S('M-46-14V-46Q-44-60-32-60', '#fff', 7)}${R(-66, -6, 132, 10, '#2b1512', 4)}${R(60, -46, 12, 10, '#2b1512', 3)}${G('ts-s', many(5, (i) => C(-20 + i * 11, -104, 17, '#56504d', `style="--i:${i}"`)))}`
export const radio = `${R(-70, -78, 140, 80, '#8e1f1b', 14)}${R(-62, -70, 124, 64, '#f4dfb4', 9)}${R(-54, -62, 62, 48, '#5b2f1a', 6)}${S('M-46-54H0M-46-46H0M-46-38H0M-46-30H0M-46-22H0', '#c98f4e', 3)}${C(36, -36, 20, '#fffaf0')}${C(36, -36, 20, '#ffcf6b', 'class="rd-l"')}${S('M36-36L47-48', '#c2382a', 4)}${R(-58, 0, 16, 6, '#2b1512', 2)}${R(42, 0, 16, 6, '#2b1512', 2)}<rect class="hit" x="-76" y="-92" width="152" height="108"/>`

/** The four coins, held up to the light. */
const round = (r: number, c: string, d: string, l: string) => C(0, 0, r, d) + P(`M${-r + 5} 4Q${-r + 3} ${-r + 6} 2 ${-r + 4}Q${r - 2} ${-r + 7} ${r - 5} 2Q${r - 6} ${r - 5} -2 ${r - 5}Q${-r + 6} ${r - 7} ${-r + 5} 4z`, c) + S(`M${-r + 12} -8Q${-r + 14} ${-r + 14} -8 ${-r + 11}`, l, 4)
export const COINS: Record<Man, string> = {
  w: round(60, '#d9a441', '#96651a', '#ffe6a0') + P('M-34 26V-2Q-34-18-14-18H12Q20-28 32-22Q42-14 38 0Q36 12 42 22L36 26Q28 16 28 6L20 4V26H8V10H-14V26z', '#7d5212') + P('M-12-20V-40h4v5h5v-5h5v5h5v-5h5v20z', '#7d5212') + S('M24 4Q28 14 34 12', '#ffe6a0', 3) + C(27, -10, 2.4, '#ffe6a0') + S('M-36 2q-8 8-5 16', '#7d5212', 3.5),
  f: round(58, '#c98f5a', '#7f4d26', '#f0c69a') + S('M0 42Q-3 6 2-40', '#6b3d1c', 4) + many(5, (i) => [-1, 1].map((k) => `<g transform="translate(${k * 4} ${22 - i * 13}) rotate(${k * 34})">${(i * 2 + (k > 0 ? 1 : 0)) % 4 === 1 ? E(k * 7, -5, 5, 9, '#6b3d1c') : E(k * 7, -5, 5, 9, 'none', 'stroke="#a9713c" stroke-width="2"') + S(`M${k * 7 - 6}-1l12-9`, '#f0c69a', 2)}</g>`).join('')),
  p: round(57, '#8f8a72', '#5c5846', '#d6d0b4') + P('M-10 34Q-6 22-16 16Q-24 6-20-10Q-14-32 8-32Q28-28 26-6L32 4L25 8Q26 22 10 22L12 34z', '#6f6a54') + P('M-44-22Q-24-52 6-49Q-16-30-24-4Q-30 14-46 12Q-52-6-44-22z', '#e6dfc0', 'opacity=".75"') + many(7, (i) => C(18 + ((i * 17) % 26), 24 + ((i * 11) % 20) - i, 2.6, '#4d6b5c')),
  d: P('M-40 6Q-46-26-18-38Q12-48 32-26Q48-2 34 24Q14 46-14 38Q-34 32-40 6z', '#8d9a9e') + P('M-36 4Q-41-23-17-34Q10-43 28-24Q43-2 30 20Q12 41-13 34Q-31 28-36 4z', '#e3eaea') + P('M-26 6H22Q18 20-4 20Q-22 20-26 6z', '#5f6d72') + S('M-2 4V-22M-2-20Q14-14 12 0M10 2L-20 28', '#5f6d72', 3.4) + S('M-30 26q7-5 14 0t14 0 14 0', '#5f6d72', 2.6),
}

// ------------------------------------------------ before nine, from the road
/** "Meg's", bent out of glass tube by hand. */
const TUBE = 'M0 74V8Q0-2 9 4L38 52L67 4Q76-2 76 8V74M92 50H140Q140 26 116 26T92 50T117 76Q132 76 139 66M196 34Q188 26 178 26Q156 26 156 50T178 74Q196 74 196 50V26V84Q196 106 174 106Q160 106 156 96M218-4Q222 8 214 18M270 34Q262 26 250 26Q236 26 236 37Q236 47 252 50T270 63Q270 76 252 76Q240 76 234 68'
export const OUTSIDE = `<svg class="ot" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="dn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a57"/><stop offset=".62" stop-color="#6f9b9a"/><stop offset="1" stop-color="#e2b98a"/></linearGradient><radialGradient id="dn-hal"><stop offset="0" stop-color="#ff5a3c" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></radialGradient></defs>
  ${R(-600, -600, 2800, 1300, 'url(#dn-sky)')}${P('M-600 640Q-200 560 200 610T900 590T1500 606T2200 590V760H-600z', '#2f6063')}${P('M-600 690Q0 640 500 668T1300 660T2200 676V1700H-600z', '#24504a')}
  ${P('M770 640H830L1640 1700H-40z', '#3b484d')}${P('M770 640L-40 1700H20L774 640zM830 640L1640 1700h-60L826 640z', '#d9d3bd')}${P('M797 640h6L840 1700h-80z', '#e6ae3a')}
  <g class="ot-cars"></g>
  ${P('M330 610H420L440 1000H310zM1180 610H1270L1290 1000H1160z', '#7d8a8a')}${P('M400 610h20l20 390h-30zM1250 610h20l20 390h-30z', '#55625f')}
  ${R(150, 586, 1300, 46, '#97a3a3')}${R(150, 622, 1300, 14, '#55625f')}
  ${P('M190 400Q190 372 222 372H1378Q1410 372 1410 400V590H190z', '#d5dee0')}${S('M192 414H1408M192 556H1408', '#8d9a9e', 5)}${R(190, 566, 1220, 24, '#c2382a')}${R(190, 386, 1220, 14, '#c2382a')}
  ${many(8, (i) => `<g transform="translate(${246 + i * 142} 430)">${R(0, 0, 112, 106, '#22383c', 10)}${R(0, 0, 112, 106, '#ffcf7a', 10, `class="wn" style="--i:${i}"`)}${i === 3 ? '' : S('M56 0V106', '#8d9a9e', 6)}${R(0, 0, 112, 106, 'none', 10, 'stroke="#8d9a9e" stroke-width="7"')}</g>`)}
  ${S('M470 372V340M1130 372V340M640 372V340M960 372V340', '#55625f', 12)}
  ${E(800, 230, 620, 300, 'url(#dn-hal)', 'class="nh"')}
  ${P('M420 118Q420 92 446 92H1154Q1180 92 1180 118V318Q1180 344 1154 344H446Q420 344 420 318z', '#143b42')}${P('M432 122Q432 104 450 104H1150Q1168 104 1168 122V314Q1168 332 1150 332H450Q432 332 432 314z', 'none', 'stroke="#6b3a34" stroke-width="5"')}<g class="nt">${P('M432 122Q432 104 450 104H1150Q1168 104 1168 122V314Q1168 332 1150 332H450Q432 332 432 314z', 'none', 'stroke="#ffcf6b" stroke-width="5"')}</g>
  <g transform="translate(494 154) scale(1.24)">${S(TUBE, '#7c4a44', 9)}<g class="nt">${S(TUBE, '#ff3f2a', 17, 'opacity=".4"')}${S(TUBE, '#ff6a50', 10)}${S(TUBE, '#ffe9dc', 4)}</g></g>
  <g class="ot-t"><text x="1006" y="206" text-anchor="middle">GOOD</text><text x="1006" y="296" text-anchor="middle">EATIN’</text></g><g class="ot-t nt is-y"><text x="1006" y="206" text-anchor="middle">GOOD</text><text x="1006" y="296" text-anchor="middle">EATIN’</text></g>
  <g class="rn">${many(3, (j) => G(`rn-${j}`, S(many(70, (i) => `M${-100 + ((i * 137 + j * 61) % 1800)} ${-60 + ((i * 211 + j * 83) % 1060)}l-6 ${40 + j * 14}`), '#dcefec', 2 + j * 0.6, `opacity="${0.2 + j * 0.07}"`)))}</g></svg>`
