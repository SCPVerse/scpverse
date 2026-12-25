// SCP-527: a sitting room, an armchair and the man in it. 1 unit is about 1 px on a laptop; the floor line is at 700, his hips
// at (0, 600). Everything he does is a Pose, so the calm way only has to set the last one.
import type { Lang } from '../../i18n'
import { C, E, P, R, S, many } from '../site-art'
import { T } from './scp527-lines'

const WALL = '#a3aadc', WALL2 = '#959dd3', DARK = '#262650'
const CHAIR = '#b1452f', CHAIR2 = '#8d3322', CHAIR3 = '#c65a40'
const WOOL = '#4f7350', WOOL2 = '#3e5d40', SHIRT = '#f5efe0', PANTS = '#6d5a52', PANTS2 = '#56463f', SKIN = '#e0a883', SKIN2 = '#c5875f'
const GOLD = '#eeb13c', GOLD2 = '#c98a24', PALE = '#f9df94', OLIVE = '#8d7a2a', FIN = '#dd5a2c', FIN2 = '#b8411d', INK = '#2a1c10'
const WOOD = '#8b5a38', WOOD2 = '#6b4228', PAPER = '#f7f1e1'
const G = (t: string, b: string) => `<g transform="${t}">${b}</g>`

/** The small carp, in the bowl. It faces right. */
const barb = P('M-26 0Q-14 -15 6 -13Q22 -10 29 1Q20 13 4 14Q-14 14 -26 0z', GOLD) + P('M-24 0L-42 -13Q-37 0 -42 13z', FIN) + P('M-6 -13Q2 -26 12 -23L10 -12z', FIN) + P('M-2 13L-8 22L8 14z', FIN) + P('M-14 -8Q4 -16 24 -5Q6 -10 -14 -8z', OLIVE) + S('M-8 -7v7M0 -8v8M8 -8v6', OLIVE, 2.4) + C(20, -2, 3.6, '#fff4d0') + C(20.8, -2, 2.1, INK)

const profile = () =>
  P('M-28 -74Q-60 -112 -92 -98Q-78 -80 -70 -48L-40 -40z', FIN) + S('M-38 -72Q-58 -92 -80 -90M-46 -58Q-62 -72 -76 -72', FIN2, 3)
  + P('M88 4Q74 -28 44 -52Q10 -80 -26 -74Q-66 -62 -68 -8Q-68 50 -54 112H46Q44 78 52 58Q74 44 86 24z', GOLD)
  + P('M66 -28Q40 -62 6 -72Q-56 -78 -66 -20Q-68 10 -65 40Q-50 -34 -8 -46Q28 -52 66 -28z', OLIVE)
  + P('M84 26Q70 44 50 58Q44 78 46 112H18Q16 66 30 44Q50 34 84 26z', PALE)
  + P('M22 -48Q-14 -20 -4 20Q4 48 30 56Q10 20 22 -48z', GOLD2, '', 0, 'opacity=".5"') + S('M20 -50Q-20 -18 -8 24Q0 52 28 58', GOLD2, 4)
  + many(9, (i) => S(`M${-26 - (i % 3) * 13 + (i > 5 ? 5 : 0)} ${-18 + Math.floor(i / 3) * 24 + (i % 2) * 5}q-9 8 0 16`, GOLD2, 3))
  + S('M-30 -44v26M-46 -32v24', OLIVE, 7)
const front = () =>
  P('M-7 -70Q-12 -116 6 -128Q15 -106 8 -70z', FIN) + S('M1 -78Q-1 -100 5 -118', FIN2, 3)
  + P('M0 -82Q46 -78 50 -14Q50 30 42 58Q46 84 48 112H-48Q-46 84 -42 58Q-50 30 -50 -14Q-46 -78 0 -82z', GOLD)
  + P('M0 -82Q42 -78 48 -24Q28 -52 0 -52Q-28 -52 -48 -24Q-42 -78 0 -82z', OLIVE)
  + P('M0 44Q26 46 30 70Q34 90 34 112H-34Q-34 90 -30 70Q-26 46 0 44z', PALE)
  + S('M-44 40Q-32 62 -14 66M44 40Q32 62 14 66', GOLD2, 4)
const eye = (x: number, y: number, r: number, look: number) => `<g class="mf-eye">${C(x, y, r + 3.5, GOLD2)}${C(x, y, r, '#fff6dc')}${C(x + look, y, r * 0.66, '#b4472a')}${C(x + look, y, r * 0.44, INK)}${C(x + look - r * 0.2, y - r * 0.26, r * 0.15, '#fff')}</g><g class="mf-lid" style="display:none">${C(x, y, r + 3.5, GOLD2)}${S(`M${x - r} ${y + 2}Q${x} ${y + r * 0.7} ${x + r} ${y + 2}`, INK, 3)}</g>`

const hand = (f = 1) => `<g transform="scale(${f} 1)">${P('M-16 -12Q-2 -20 12 -14Q22 -8 20 6Q18 20 2 21Q-16 20 -18 6z', SKIN)}${S('M-9 19v-13M0 21v-14M9 19v-13', SKIN2, 2)}${S('M-16 -4Q-24 -8 -22 -18', SKIN, 10)}</g>`

const newspaper = (L: Lang) => {
  const col = (x: number, y: number, k: number, w: number) => many(k, (i) => R(x, y + i * 9, i % 4 === 3 ? w * 0.6 : w, 3, '#8a8478'))
  return P('M-172 -124Q-86 -134 0 -120Q86 -134 172 -124V126Q86 116 0 130Q-86 116 -172 126z', '#d8cfb8') + P('M-168 -128Q-86 -138 0 -124V124Q-86 110 -168 120z', PAPER) + P('M168 -128Q86 -138 0 -124V124Q86 110 168 120z', '#efe7d2')
    + `<text x="-84" y="-100" text-anchor="middle" font-size="24" font-weight="800" font-family="Sofia Sans Extra Condensed">${T.gazette[L]}</text>` + S('M-154 -92Q-86 -99 -14 -90', INK, 2)
    + T.headline.map((t, i) => `<text x="-85" y="${-54 + i * 36}" text-anchor="middle" font-size="${L === 'en' ? 32 : 40}" font-weight="900" letter-spacing="-1">${t[L]}</text>`).join('')
    + col(-154, 4, 11, 62) + col(-80, 4, 11, 62)
    + R(20, -104, 130, 74, '#b9b2a0') + P('M20 -30V-52L52 -80L84 -50L108 -66L150 -36V-30z', '#7d7768') + C(122, -84, 9, PAPER) + col(20, -16, 14, 60) + col(92, -16, 14, 58)
    + S('M0 -124V126', '#c9bea4', 3)
}

const tag = (id: string, x: number, y: number, tie: string) => S(tie, '#f5efe0', 2.4) + `<g transform="translate(${x} ${y}) rotate(${id === 'bowl' ? -5 : 4})"><g class="mf-tag" data-tag="${id}">${P('M-38 -11L-25 -23H45V23H-25L-38 11z', '#fff9e8', '#262650', 2.4)}${C(-28, 0, 3.6, WALL2)}<text class="mf-tt" x="10" y="9" text-anchor="middle" font-size="29" font-weight="800">?</text></g></g>`

const stand = (x: number, y: number, w: number) => R(x - w / 2 + 8, y + 10, 9, 790 - y, WOOD2) + R(x + w / 2 - 17, y + 10, 9, 790 - y, WOOD2) + R(x - w / 2 + 12, 720, w - 24, 8, WOOD2) + R(x - w / 2, y, w, 13, WOOD, 3) + R(x - w / 2 + 8, y + 13, w - 16, 7, WOOD2)

/** What only a wide window shows: a door with a hat and coat, a lamp, a plant, a picture of a field. */
const sides = () =>
  R(-622, 214, 176, 490, '#7f86c0') + R(-610, 226, 152, 478, '#d9dcf2') + R(-590, 250, 112, 178, '#c5c9e8', 4) + R(-590, 452, 112, 212, '#c5c9e8', 4) + C(-476, 466, 9, '#c99a3c')
  + R(-418, 300, 62, 12, WOOD, 4) + S('M-404 312v14q0 8 -9 8M-370 312v14q0 8 9 8', '#c99a3c', 5)
  + P('M-430 322Q-428 300 -404 300Q-380 300 -379 322z', PANTS2) + E(-404, 323, 40, 7, PANTS2) + R(-428, 312, 49, 7, CHAIR)
  + P('M-374 330Q-340 330 -338 352L-330 540H-388L-384 352z', DARK) + S('M-358 340L-360 536', '#3b3b70', 3)
  + E(480, 806, 60, 9, DARK, 'opacity=".22"') + R(476, 330, 8, 470, DARK) + E(480, 802, 40, 8, DARK) + P('M438 336L456 250H504L522 336z', '#ffe9ad') + P('M438 336L456 250H466L452 336z', '#fff5d2')

  + R(546, 270, 122, 96, WOOD, 3) + R(556, 280, 102, 76, '#cfe3e6') + P('M556 332Q590 308 622 328T658 320V356H556z', '#7fa35c') + C(636, 299, 9, '#ffe9ad')
  + P('M568 800L560 716H632L624 800z', '#c76a45') + many(6, (i) => S(`M596 720Q${596 + (i - 2.5) * 12} 640 ${596 + (i - 2.5) * 30} ${596 + Math.abs(i - 2.5) * 20}`, i % 2 ? '#4f8a5b' : '#3b6c49', 13))

export function draw(L: Lang): string {
  const now = new Date()
  const [hh, mm] = [now.getHours() % 12, now.getMinutes()]
  return `<defs><pattern id="mf-w" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 0h80v80H0z" fill="${WALL}"/><path d="M0 0h40v80H0z" fill="${WALL2}"/></pattern>
    <clipPath id="mf-bowl"><path d="M-290 330Q-296 402 -262 402H-210Q-176 402 -182 330z"/></clipPath></defs>
  <g class="mf-cam">
    ${R(-1600, -1200, 3200, 1902, 'url(#mf-w)')}${R(-1600, 676, 3200, 26, '#e7e9f8')}${R(-1600, 702, 3200, 900, '#c08555')}${many(9, (i) => S(`M-1600 ${730 + i * i * 9 + i * 16}H1600`, '#ab7244', 2.5))}
    ${E(0, 812, 330, 62, '#e8d9bd')}${E(0, 812, 300, 53, 'none', `stroke="${CHAIR}" stroke-width="7"`)}
    ${sides()}
    ${C(-236, 196, 45, DARK)}${C(-236, 196, 38, PAPER)}${many(12, (i) => `<path d="M-236 164v6" stroke="${INK}" stroke-width="3" transform="rotate(${i * 30} -236 196)"/>`)}<path d="M-236 196v-17" stroke="${INK}" stroke-width="5" stroke-linecap="round" transform="rotate(${hh * 30 + mm / 2} -236 196)"/><path d="M-236 196v-28" stroke="${CHAIR}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${mm * 6} -236 196)"/>
    <g class="mf-leafy">${G('translate(228 296) rotate(3)', R(-37, -46, 74, 92, '#ffd9a0') + R(-37, -46, 74, 24, FIN) + many(7, (i) => R(-28, -14 + i * 8, i === 4 ? 30 : 24, 3.4, i === 4 ? INK : '#a8794a') + R(4, -14 + i * 8, 24, 3.4, '#a8794a')) + C(0, -46, 5, DARK))}</g>
    ${tag('leaf', 254, 358, 'M244 341L240 352')}
    ${E(-236, 802, 66, 10, DARK, 'opacity=".25"')}${E(236, 802, 66, 10, DARK, 'opacity=".25"')}${E(0, 800, 214, 24, DARK, 'opacity=".28"')}
    ${stand(-236, 403, 122)}${stand(236, 470, 122)}
    ${P('M-150 690V420Q-156 318 0 318Q156 318 150 420V690z', CHAIR2)}${P('M-126 640V430Q-128 342 0 342Q128 342 126 430V640z', CHAIR)}${S('M-60 400v0M60 400v0M0 470v0M-60 540v0M60 540v0', CHAIR2, 11)}
    ${E(236, 404, 62, 13, '#c9d6e6')}${E(236, 406, 54, 9.5, '#5fa6c4')}
    <g class="mf-torso">
      ${P('M-34 384H34V430H-34z', SKIN)}
      ${P('M-66 640Q-78 520 -96 446Q-98 410 -40 398H40Q98 410 96 446Q78 520 66 640z', WOOL)}
      ${P('M-34 398L0 520L34 398Q0 414 -34 398z', SHIRT)}${S('M-36 398L0 522L36 398', WOOL2, 9)}${S('M0 522V636', WOOL2, 4)}${C(9, 545, 5.5, '#e9d9b0')}${C(9, 580, 5.5, '#e9d9b0')}${C(9, 615, 5.5, '#e9d9b0')}
      <g class="mf-head"><g class="mf-side">${profile()}${eye(42, -12, 17, 3)}<g class="mf-mouth" transform="translate(82 14)"><ellipse class="mf-o" rx="9" ry="3" fill="#5a2213" stroke="${FIN}" stroke-width="6"/></g>${S('M74 26Q76 38 70 44', FIN2, 3.4)}</g>
      <g class="mf-front">${front()}${eye(-45, -14, 17, -1)}${eye(45, -14, 17, 1)}<g transform="translate(0 27)"><ellipse class="mf-o2" rx="15" ry="4" fill="#5a2213" stroke="${FIN}" stroke-width="6.5"/></g>${S('M-19 34Q-26 44 -22 52M19 34Q26 44 22 52', FIN2, 3.4)}</g></g>
      ${P('M-50 394Q-30 412 -4 418L-24 446Q-46 424 -52 398z', '#fffaf0')}${P('M50 394Q30 412 4 418L24 446Q46 424 52 398z', '#fffaf0')}
    </g>
    <g class="mf-drops">${many(5, (i) => P(`M0 0q-5 9 0 13q5 -4 0 -13z`, '#8fd0e6', '', 0, `class="mf-drop" transform="translate(${196 + i * 15} 380)" opacity="0"`))}</g>
    ${P('M174 404Q176 470 206 472H266Q296 470 298 404Q236 426 174 404z', '#eef3f9')}${P('M266 472Q296 470 298 404L284 409Q284 458 252 472z', '#c9d6e6')}${S('M174 404Q236 427 298 404', '#4b6fb0', 6)}
    <g class="mf-bub">${many(6, (i) => C(202 + i * 13, 404 + (i % 2) * 4, 5 + (i % 3) * 2, '#d4eef6', `class="mf-b1" opacity="0"`))}</g>
    ${tag('basin', 236, 512, 'M200 476Q198 492 206 505')}
    ${P('M-292 326Q-300 404 -262 404H-210Q-172 404 -180 326z', '#cfeaf2')}<g clip-path="url(#mf-bowl)">${P('M-300 342H-170V410H-300z', '#79bfd6')}${E(-236, 402, 60, 9, '#d8b67c')}${S('M-262 402Q-272 384 -262 368Q-254 354 -262 346', '#4f8a5b', 6)}<g class="mf-carp"><g class="mf-swim">${barb}</g></g></g>${S('M-292 326Q-300 404 -262 404H-210Q-172 404 -180 326', '#f4fbfd', 5)}${E(-236, 326, 56, 7, 'none', 'stroke="#f4fbfd" stroke-width="5"')}${S('M-280 344Q-282 370 -274 384', '#ffffff', 5, 'opacity=".7"')}
    ${tag('bowl', -236, 446, 'M-268 408Q-272 424 -266 440')}
    ${P('M-124 706V640Q-124 612 0 612Q124 612 124 640V706z', CHAIR3)}
    <g class="mf-legR">${S('M-38 640L-60 676L-56 764', PANTS2, 66)}${S('M-36 640L-60 672L-56 762', PANTS, 58)}${P('M-88 806Q-94 770 -58 768Q-22 770 -28 806z', '#e9d9b0')}${P('M-90 808Q-96 780 -58 780Q-20 780 -26 808z', '#7a3550')}${E(-58, 792, 17, 5, '#93476a')}</g>
    <g class="mf-shin">${S('M38 640L60 676L56 764', PANTS2, 66)}${S('M36 640L60 672L56 762', PANTS, 58)}${P('M88 806Q94 770 58 768Q22 770 28 806z', '#e9d9b0')}</g>
    <g class="mf-thigh" style="display:none">${S('M36 640L62 680', PANTS2, 66)}${S('M36 638L62 676', PANTS, 58)}</g>
    <g class="mf-slip">${P('M90 808Q96 780 58 780Q20 780 26 808z', '#7a3550')}${E(58, 792, 17, 5, '#93476a')}</g>
    ${P('M-196 780V548Q-196 516 -160 516Q-122 516 -122 548V780z', CHAIR2)}${P('M-190 768V552Q-190 522 -160 522Q-130 522 -130 552V768z', CHAIR)}${P('M196 780V548Q196 516 160 516Q122 516 122 548V780z', CHAIR2)}${P('M190 768V552Q190 522 160 522Q130 522 130 552V768z', CHAIR)}
    ${R(-188, 778, 26, 20, WOOD2)}${R(162, 778, 26, 20, WOOD2)}
    <g class="mf-tagf">${tag('foot', 144, 806, 'M82 794Q96 806 111 804')}</g>
    <path class="mf-armL" fill="none" stroke="${WOOL2}" stroke-width="46" stroke-linejoin="round" stroke-linecap="round"/><path class="mf-armR" fill="none" stroke="${WOOL2}" stroke-width="46" stroke-linejoin="round" stroke-linecap="round"/>
    <path class="mf-armL2" fill="none" stroke="${WOOL}" stroke-width="38" stroke-linejoin="round" stroke-linecap="round"/><path class="mf-armR2" fill="none" stroke="${WOOL}" stroke-width="38" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="mf-paper">${newspaper(L)}</g>
    <g class="mf-board" style="display:none">${R(-66, -86, 132, 172, WOOD2, 8)}${R(-60, -80, 120, 160, WOOD, 6)}${R(-26, -98, 52, 24, '#c9ced8', 5)}${C(0, -88, 5, '#7f86a0')}${G('rotate(-4)', R(-34, -34, 68, 54, '#fff9e8') + `<text y="1" text-anchor="middle" font-size="25" font-weight="800">527</text>`)}</g>
    <g class="mf-handL">${hand(1)}</g><g class="mf-handR"><g class="mf-pen" style="display:none">${S('M4 6L26 -44', DARK, 7)}${S('M26 -44L30 -54', '#c9ced8', 7)}</g>${hand(-1)}</g>
    <g class="mf-sole" style="display:none">
      ${P('M-60 118Q-74 200 0 202Q74 200 60 118z', '#e9d9b0')}${S('M-54 150Q0 170 54 150', '#cbb98d', 4)}
      <g class="mf-toes">${([[-82, -128, 21, 27], [-49, -156, 21, 29], [-12, -171, 22, 31], [28, -177, 24, 34], [76, -168, 33, 42]] as const).map(([a, b, c, d]) => `<g class="mf-toe" data-x="${a}" data-y="${b + 26}" transform="translate(${a} ${b + 26})">${E(0, -26, c, d, SKIN)}${E(0, -32, c * 0.66, d * 0.55, '#eebd9c')}</g>`).join('')}</g>
      ${P('M-104 -92Q-96 -140 -30 -146Q70 -166 110 -118Q124 -70 92 -10Q72 40 78 96Q78 166 6 168Q-62 168 -62 98Q-62 30 -90 -28Q-104 -62 -104 -92z', SKIN)}
      ${P('M-88 -92Q-80 -126 -26 -130Q66 -148 98 -110Q106 -78 84 -44Q20 -20 -72 -40Q-88 -66 -88 -92z', '#eebd9c')}${E(8, 122, 48, 34, '#eebd9c')}
      <g class="mf-ink" fill="#2b3f86" font-family="Sofia Sans Extra Condensed" font-weight="800" text-anchor="middle">${(L === 'en' ? [['Mr. Fish', -78, 50, 0], ['from', -46, 27, 0], ['Little', -14, 38, -2], ['Misters ®', 19, 38, 0], ['by Dr.', 48, 27, 4], ['Wonder-', 78, 34, 7], ['tainment', 108, 34, 7]] : [['Sr. Peixe', -78, 50, 0], ['dos', -46, 27, 0], ['Pequenos', -14, 38, -2], ['Senhores ®', 19, 36, 0], ['do Dr.', 48, 27, 4], ['Wonder-', 78, 34, 7], ['tainment', 108, 34, 7]]).map(([t, y, s, x]) => `<text x="${x}" y="${y}" font-size="${s}">${t}</text>`).join('')}</g>
    </g>
  </g>`
}

export interface Pose {
  /** degrees, to his left or right */
  lean: number
  /** -1 his snout to the left, 0 facing us, 1 to the right */
  yaw: number
  /** degrees, snout down */
  tip: number
  /** nod, in units */
  nod: number
  mouth: number
  /** 0 up in front of him, 1 on his lap */
  paper: number
  /** a page being turned */
  turn: number
  board: number
  /** 0 slipper on, 1 the sole in front of us */
  foot: number
  curl: number
  lx: number; ly: number; rx: number; ry: number
  /** the one in the bowl */
  cx: number; cy: number; cf: number
  /** where the visitor looks from */
  vx: number; vy: number
}
export const START: Pose = { lean: 0, yaw: 0, tip: 0, nod: 0, mouth: 0, paper: 0, turn: 0, board: 0, foot: 0, curl: 0, lx: -152, ly: 372, rx: 152, ry: 372, cx: -244, cy: 372, cf: -1, vx: 0, vy: 0 }
/** Hands at rest on the arms of the chair. */
export const REST = { lx: -158, ly: 524, rx: 158, ry: 524 }

export function puppet(svg: SVGSVGElement) {
  const q = <E extends SVGElement = SVGGElement>(s: string) => svg.querySelector<E>(s)!
  const cam = q('.mf-cam'), torso = q('.mf-torso'), head = q('.mf-head'), side = q('.mf-side'), face = q('.mf-front'), o = q('.mf-o'), o2 = q('.mf-o2')
  const paper = q('.mf-paper'), board = q('.mf-board'), sole = q('.mf-sole'), slip = q('.mf-slip'), tagF = q('.mf-tagf'), shin = q('.mf-shin'), thigh = q('.mf-thigh'), carp = q('.mf-carp')
  const arm = (['L', 'R'] as const).map((s) => [q<SVGPathElement>(`.mf-arm${s}`), q<SVGPathElement>(`.mf-arm${s}2`), q(`.mf-hand${s}`)] as const)
  const toes = [...svg.querySelectorAll<SVGGElement>('.mf-toe')]
  const lids = [...svg.querySelectorAll<SVGGElement>('.mf-lid')]
  const show = (e: SVGElement, on: boolean) => void (e.style.display = on ? '' : 'none')
  const at = (e: Element, t: string) => e.setAttribute('transform', t)
  return {
    lids: (shut: boolean) => lids.forEach((l) => show(l, shut)),
    set(p: Pose) {
      at(cam, `translate(${p.vx.toFixed(1)} ${p.vy.toFixed(1)})`)
      const th = (p.lean * Math.PI) / 180
      at(torso, `rotate(${p.lean.toFixed(2)} 0 600)`)
      // the neck gives, so the head stays level until he wants it down
      at(head, `translate(0 ${(300 + p.nod).toFixed(1)}) rotate(${(p.tip - p.lean * 0.8).toFixed(2)} 0 96)`)
      const y = Math.abs(p.yaw)
      const thin = y < 0.45
      side.style.display = thin ? 'none' : ''
      face.style.display = thin ? '' : 'none'
      if (thin) at(face, `translate(${(p.yaw * 26).toFixed(1)} 0) scale(${(1 - y * 0.25).toFixed(3)} 1)`)
      else at(side, `scale(${(Math.sign(p.yaw) * y).toFixed(3)} 1)`)
      o.setAttribute('ry', (3 + p.mouth * 10).toFixed(1))
      o2.setAttribute('ry', (4 + p.mouth * 11).toFixed(1))
      const hands = [[p.lx, p.ly], [p.rx, p.ry]]
      arm.forEach(([a, b, h], i) => {
        const s = i ? 1 : -1
        const [ax, ay] = [s * 78, 432 - 600]
        const X = ax * Math.cos(th) - ay * Math.sin(th), Y = ax * Math.sin(th) + ay * Math.cos(th) + 600
        const [hx, hy] = hands[i]
        const d = Math.max(1, Math.hypot(hx - X, hy - Y)), l = Math.max(82, d / 2 + 3)
        const k = Math.sqrt(Math.max(0, l * l - (d * d) / 4))
        let nx = -(hy - Y) / d, ny = (hx - X) / d
        // elbows out, never through his chest
        if (nx * s < 0) (nx = -nx), (ny = -ny)
        const path = `M${X.toFixed(1)} ${Y.toFixed(1)}L${((X + hx) / 2 + nx * k * 0.8).toFixed(1)} ${((Y + hy) / 2 + ny * k * 0.8).toFixed(1)}L${hx.toFixed(1)} ${hy.toFixed(1)}`
        a.setAttribute('d', path)
        b.setAttribute('d', path)
        at(h, `translate(${hx.toFixed(1)} ${hy.toFixed(1)})`)
      })
      at(paper, `translate(0 ${(322 + p.paper * 292).toFixed(1)}) scale(${(1 - p.paper * 0.36).toFixed(3)} ${(1 - p.paper * 0.72).toFixed(3)}) rotate(${(p.turn * 1.6).toFixed(2)})`)
      show(board, p.board > 0.01)
      at(board, `translate(0 ${(700 - p.board * 142).toFixed(1)}) scale(${(0.6 + p.board * 0.4).toFixed(3)})`)
      const up = p.foot > 0.01
      show(sole, p.foot > 0.12)
      show(thigh, p.foot > 0.12)
      show(shin, p.foot <= 0.12)
      const z = 0.3 + p.foot * 0.75
      at(sole, `translate(${(58 + p.foot * 6).toFixed(1)} ${(790 - p.foot * 150).toFixed(1)}) scale(${z.toFixed(3)}) rotate(${(6 - p.foot * 4 + p.curl * 5).toFixed(2)})`)
      toes.forEach((e) => at(e, `translate(${e.dataset.x} ${e.dataset.y}) scale(1 ${(1 - p.curl * 0.42).toFixed(3)})`))
      for (const e of [slip, tagF]) at(e, up ? `translate(${(Math.min(1, p.foot * 2) * 66).toFixed(1)} ${(Math.min(1, p.foot * 2) * 16).toFixed(1)})` : '')
      at(carp, `translate(${p.cx.toFixed(1)} ${p.cy.toFixed(1)}) scale(${p.cf} 1)`)
    },
  }
}
export type Puppet = ReturnType<typeof puppet>
