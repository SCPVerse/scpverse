// The figure on the plate: SCP-049 from head to foot, split down the middle. One side is the X-ray, with ordinary bones and a
// beak that grows out of the face; the other is what anybody sees. Both halves are drawn once, from the middle outwards, and
// the X-ray is the mirror of the outside, so the hide seen as a shadow there is the very same hide.
const BONE = '#f6e6bd'
const INK = '#241729'
const HIDE = '#4a4358'
/** A long bone: the shaft and the two knuckles at each end. */
const bone = (a: number, b: number, c: number, d: number, w: number) => {
  const l = Math.hypot(c - a, d - b)
  const nx = (-(d - b) / l) * w * 0.55
  const ny = ((c - a) / l) * w * 0.55
  const k = (x: number, y: number) => `<circle cx="${(x + nx).toFixed(1)}" cy="${(y + ny).toFixed(1)}" r="${w * 0.72}"/><circle cx="${(x - nx).toFixed(1)}" cy="${(y - ny).toFixed(1)}" r="${w * 0.72}"/>`
  return `<path d="M${a} ${b}L${c} ${d}" stroke="${BONE}" stroke-width="${w}" stroke-linecap="round"/><g fill="${BONE}">${k(a, b)}${k(c, d)}</g>`
}
const HOOD = 'M0 38C48 40 78 84 76 142C76 172 88 194 104 206L0 260Z'
const ROBE = 'M0 190L100 204C122 226 120 300 114 400C110 560 122 760 140 934Q70 950 0 946Z'
const SLEEVE = 'M96 204C136 212 154 246 158 310C160 400 168 470 178 540Q150 560 120 552C112 470 108 400 96 330Z'
const MASK = 'M0 92C28 92 44 108 44 132C44 152 32 166 21 174C20 224 13 270 0 304Z'
const FIST = 'M126 548Q148 556 172 546C182 560 184 580 176 592C166 602 134 602 124 592C116 580 118 560 126 548Z'

const ribs = [54, 66, 74, 80, 84, 86, 85, 80, 72, 60].map((w, i) => {
  const y = 232 + i * 21
  return `<path d="M8 ${y}C${w * 1.12} ${y - 14} ${w * 1.2} ${y + 24} ${(w * 0.8).toFixed(1)} ${y + 40}${i < 7 ? `C${w * 0.5} ${y + 54} 22 ${y + 42} 5 ${y + 34}` : ''}" stroke-width="${i > 7 ? 4 : 5.5}"/>`
}).join('')
const spine = Array.from({ length: 13 }, (_, i) => `<path d="M0 ${206 + i * 23}h9q5 7 0 15h-9z"/>`).join('')
const finger = (i: number) => {
  const x = 136 + i * 8
  const n = [40, 47, 46, 38][i]
  return `<path d="M${x} 556L${x - 3 + i * 1.8} ${590}M${x - 3.4 + i * 1.9} 596L${x - 5 + i * 2.6} ${596 + n * 0.5}M${x - 5.2 + i * 2.7} ${601 + n * 0.5}L${x - 6 + i * 3} ${601 + n}"/>`
}
const xray = `<g fill="${HIDE}" stroke="#a59dba" stroke-width="2"><path d="${ROBE}"/><path d="${SLEEVE}"/><path d="${FIST}" transform="translate(148 548) scale(1.06 2.15) translate(-148 -548)"/><path d="${HOOD}"/></g>
  <path d="M100 204C122 226 120 300 114 400C110 560 122 760 140 934" fill="none" stroke="#6b6380" stroke-width="7" opacity=".6"/>
  <path d="M70 226L112 232Q104 290 84 322Q70 280 70 226Z" fill="${BONE}" opacity=".45"/>
  <g fill="none" stroke="${BONE}" stroke-linecap="round" opacity=".92">${ribs}</g><path d="M0 232h8l-2 116H0z" fill="${BONE}"/>
  <g fill="${BONE}" stroke="${INK}" stroke-width="1.5">${spine}</g>
  <path d="M0 506C22 498 52 484 80 494C92 512 82 542 62 554C60 578 42 592 22 590C14 582 10 574 0 572Z" fill="${BONE}"/><ellipse cx="36" cy="568" rx="10" ry="9" fill="${HIDE}"/><path d="M14 520Q44 506 70 508M0 530h10M0 545h8" fill="none" stroke="#9a8a6a" stroke-width="2"/>
  ${bone(12, 222, 96, 214, 6)}${bone(112, 234, 134, 378, 8)}${bone(130, 394, 142, 534, 5)}${bone(142, 392, 153, 532, 4.5)}${bone(60, 578, 50, 742, 10)}${bone(48, 764, 44, 902, 7.5)}${bone(63, 770, 58, 900, 4)}
  <circle cx="50" cy="753" r="7.5" fill="${BONE}"/><path d="M34 910H66C84 922 92 932 86 940H30Z" fill="${BONE}"/>
  <g fill="${BONE}"><circle cx="140" cy="546" r="4.5"/><circle cx="149" cy="547" r="4.5"/><circle cx="157" cy="546" r="4"/></g>
  <g fill="none" stroke="${BONE}" stroke-width="4.6" stroke-linecap="round">${[0, 1, 2, 3].map(finger).join('')}<path d="M132 554L122 576M121 582L117 598"/></g>
  <path d="M0 62C36 62 56 88 54 120C53 134 48 142 47 150C48 160 42 168 34 172L28 188C18 196 8 197 0 197Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
  <path d="M34 78Q44 92 44 106M20 72Q30 76 34 84" fill="none" stroke="#9a8a6a" stroke-width="2" stroke-linecap="round"/>
  <path d="${MASK}" fill="#b9cbb0" opacity=".42"/><circle cx="25" cy="130" r="13" fill="${INK}"/><circle cx="25" cy="130" r="16.5" fill="none" stroke="#b9cbb0" stroke-width="3"/>
  <path d="M0 146C9 146 15 152 17 162C19 216 12 266 0 304Z" fill="#cfdcc0" stroke="${INK}" stroke-width="2"/>
  <path d="M15 158Q28 152 45 154M17 168Q28 166 38 166M17 178Q24 180 30 184M10 148Q14 118 8 96M4 147Q5 118 2 98" fill="none" stroke="#cfdcc0" stroke-width="4" stroke-linecap="round"/>
  <path d="M0 176Q8 178 17 175M0 198Q8 200 17 196M0 220Q8 222 15 218M0 242Q7 244 12 240M0 264Q5 265 9 262" fill="none" stroke="#5c7560" stroke-width="2"/>`

/** What the flap is cut from, with its lower corner pulled by (x, y). */
export const flap = (x: number, y: number) => `M3 330Q50 338 93 330C90 480 ${92 + x * 0.4} 700 ${102 + x} ${848 + y}Q${50 + x * 0.5} ${860 + y * 0.4} 3 856Z`
/** The hide stretching behind the corner: it comes along, because it is the same hide. */
export const tug = (x: number, y: number) => [0, 1, 2, 3].map((i) => `M${102 + x} ${848 + y}Q${112 + x * 0.6} ${800 + i * 34} ${124 + i * 4} ${770 + i * 44}`).join('')

const hatch = Array.from({ length: 17 }, (_, i) => `M${122 + i * 0.6} ${600 + i * 18}l-17 11`).join('')
const seen = `<path d="M-6 946Q90 968 214 950" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M150 956l22 8M176 954l22 8M120 958l20 8M88 958l18 8" stroke="${INK}" stroke-width="1.8"/>
  <path d="M26 936h54q18 8 14 18H22z" fill="${INK}"/>
  <g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="${ROBE}" fill="${HIDE}"/></g>
  <path d="${hatch}" stroke="${INK}" stroke-width="1.8" opacity=".75"/><path d="M112 880l22 -8M114 896l22 -8M116 912l22 -8M102 360l8 -10M102 378l8 -10M102 396l8 -10" stroke="${INK}" stroke-width="1.8"/>
  <path d="M44 260Q50 292 40 326M74 246Q88 286 82 328M20 270Q24 300 20 328M30 862L34 936M64 858L74 938M96 856L108 934" fill="none" stroke="${INK}" stroke-width="2"/>
  <g class="pl-flap"><path class="pl-tug" d="${tug(0, 0)}" fill="none" stroke="#fbf0d2" stroke-width="2" opacity="0"/><path class="pl-tab" d="M36 842l74 -5l9 46l-80 7z" fill="#fbf0d2" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path class="pl-cutout" d="${flap(0, 0)}" fill="#5a5169" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M28 350Q40 560 24 838M56 350Q70 580 58 840M78 346Q82 560 84 820" fill="none" stroke="${INK}" stroke-width="2"/><path d="M34 420l10 6M36 440l11 6M37 460l11 6M62 560l10 6M63 580l10 6M63 600l10 6M30 700l12 7M29 720l12 7M28 740l12 7" stroke="${INK}" stroke-width="1.8"/></g>
  <g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M112 632C112 604 124 598 148 598S186 604 186 632" fill="none" stroke-width="7"/><path d="M80 636Q148 624 216 636L222 760Q148 772 76 760Z" fill="#33293a"/><path d="M78 672Q148 662 219 672" fill="none"/><path d="M138 660h20v24h-20z" fill="#efcf8c"/><path d="M92 690v58M100 690v60M206 688v58M198 690v60" fill="none" stroke="#6b5f73" stroke-width="2"/></g>
  <g stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="${FIST}" fill="${HIDE}"/><path d="${SLEEVE}" fill="${HIDE}"/></g>
  <path d="M136 596V572M149 599V572M162 597V572M126 572Q148 566 178 572" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M126 549Q148 553 172 547" fill="none" stroke="${HIDE}" stroke-width="5"/>
  <path d="M130 240Q142 330 140 420M118 300Q126 420 134 538M150 400Q154 470 164 536M146 300l8 -4M147 316l9 -4M148 332l9 -4M149 348l9 -4M151 440l12 -4M152 456l13 -4M154 472l13 -4" fill="none" stroke="${INK}" stroke-width="2"/>
  <path d="${HOOD}" fill="${HIDE}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 74C38 74 58 100 56 138C54 170 38 190 22 214L0 230Z" fill="${INK}"/>
  <path d="M62 92Q70 120 68 150M46 74l8 -4M53 86l9 -4M58 100l10 -3M62 166l12 6M68 180l13 6" fill="none" stroke="${INK}" stroke-width="2"/>
  <path d="${MASK}" fill="#f3e2b4" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="25" cy="130" r="14" fill="${INK}" stroke="#8a6a35" stroke-width="4"/><path d="M19 125q4 -6 10 -4" fill="none" stroke="#fbf0d2" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M8 152Q9 220 4 284M14 176l-6 5M15 190l-7 5M15 204l-7 5M15 218l-7 5M14 232l-7 5M12 246l-6 5M10 260l-5 5M36 116l5 -3M39 126l4 -1M39 140l4 1" fill="none" stroke="#7a5a3a" stroke-width="1.8" stroke-linecap="round"/>`

/** Where each number points, from the middle of the figure, and where the number sits when there is no room beside it. The fifth has no place to point at. */
export const AT: { to?: [number, number]; n: [number, number] }[] = [
  { to: [13, 208], n: [210, 120] },
  { to: [132, 268], n: [212, 262] },
  { to: [170, 574], n: [214, 470] },
  { to: [204, 726], n: [206, 838] },
  { n: [206, 906] },
]
export const figure = (label: string, pull: string) => `<svg class="pl-fig" viewBox="0 0 480 990" role="img" aria-label="${label}">
  <defs><clipPath id="pl-l"><path d="M14 12H240V978H14z"/></clipPath><clipPath id="pl-r"><path d="M240 0H480V990H240z"/></clipPath></defs>
  <path d="M14 12H240V978H14z" fill="${INK}"/><g clip-path="url(#pl-l)"><g transform="translate(240) scale(-1 1)">${xray}</g></g>
  <g clip-path="url(#pl-r)"><g transform="translate(240)">${seen}</g></g>
  <path d="M240 12V978" stroke="#8f2a1b" stroke-width="2.5" stroke-dasharray="14 7"/>
  <text x="318" y="874" text-anchor="middle" class="pl-pull" transform="rotate(-4 318 874)">${pull}</text>
  <g class="pl-small">${AT.map((a, i) => `${a.to ? `<path class="is-halo" d="M${240 + a.to[0]} ${a.to[1]}L${240 + a.n[0]} ${a.n[1]}"/><path d="M${240 + a.to[0]} ${a.to[1]}L${240 + a.n[0]} ${a.n[1]}"/><circle class="is-dot" cx="${240 + a.to[0]}" cy="${a.to[1]}" r="5"/>` : ''}<circle cx="${240 + a.n[0]}" cy="${a.n[1]}" r="20"/><text x="${240 + a.n[0]}" y="${a.n[1] + 8.5}" text-anchor="middle">${i + 1}</text>`).join('')}</g></svg>`
