// SCP-035, drawn: the mask, whose face goes from comedy (0) to tragedy (1) and a little beyond comedy when it is pleased
// (-0.3), and the cell around it. Units: the mask hangs at (0, 400), the floor starts at 662, the yellow line is at 872.
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** The same commands at every k, so one face can turn into the other. */
const morph = (a: string, b: string, k: number) => {
  const to = b.match(/-?\d+(\.\d+)?/g)!.map(Number)
  let i = 0
  return a.replace(/-?\d+(\.\d+)?/g, (v) => mix(Number(v), to[i++], k).toFixed(1))
}
const FORM = {
  // laughing crescents / heavy drops
  el: ['M-62 -8Q-38 -56 -13 -12Q-38 -30 -62 -8z', 'M-64 4Q-44 -34 -14 -34Q-20 8 -64 4z'],
  er: ['M62 -8Q38 -56 13 -12Q38 -30 62 -8z', 'M64 4Q44 -34 14 -34Q20 8 64 4z'],
  bl: ['M-68 -40Q-42 -72 -12 -46', 'M-70 -30Q-46 -54 -14 -68'],
  br: ['M68 -40Q42 -72 12 -46', 'M70 -30Q46 -54 14 -68'],
  mo: ['M-54 30Q0 58 54 30Q46 86 0 88Q-46 86 -54 30z', 'M-46 86Q-28 40 0 40Q28 40 46 86Q24 64 0 64Q-24 64 -46 86z'],
  cl: ['M-60 22Q-68 32 -58 42', 'M-54 58Q-64 74 -56 92'],
  cr: ['M60 22Q68 32 58 42', 'M54 58Q64 74 56 92'],
} as const
type Part = keyof typeof FORM
export const part = (p: Part, k: number) => morph(FORM[p][0], FORM[p][1], k)
export const PARTS = Object.keys(FORM) as Part[]
const SHELL = 'M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C-46 110 -84 44 -86 -18C-88 -76 -56 -112 0 -112z'
const HALF = 'M0 -112C56 -112 88 -76 86 -18C84 44 46 110 0 116C22 70 30 -40 0 -112z'
const DARK = '#141f1d'
/** Fluid from the eyes and the mouth. It moves too slowly to be seen moving. */
const RUN = 'M-44 -14q5 40 1 84q-3 20 -8 0q-2 -44 1 -84zM-27 -16q4 24 2 48q-3 14 -6 0q0 -24 0 -48zM38 -14q5 56 0 112q-4 22 -9 0q1 -56 2 -112zM-14 78q5 30 1 62q-4 18 -9 0q0 -34 2 -62zM15 78q5 22 2 40q-4 14 -8 0q0 -20 1 -40z'

export const mask = (k = 0, o: { flat?: boolean } = {}) => {
  const ink = o.flat ? '#26312f' : DARK
  const d = (p: Part, more: string) => `<path data-p="${p}" d="${part(p, k)}" ${more}/>`
  return `<g class="pm-face">${o.flat ? `<path d="${SHELL}" fill="#fbfaf5" stroke="${ink}" stroke-width="5"/>`
    : `<path d="${SHELL}" fill="#f7f5ee"/><path d="${HALF}" fill="#cfd3cf"/><path d="M-60 -70Q-34 -104 6 -102Q-40 -88 -58 -44z" fill="#fff"/><path d="M-2 -28Q-14 14 -13 22Q0 32 13 22Q8 0 2 -28z" fill="#e4e4de"/><path d="M2 -28Q8 0 13 22Q6 28 0 27z" fill="#b9bfbb"/><path d="M40 -108L34 -84L44 -70L38 -58M-74 40L-58 48L-54 62" fill="none" stroke="#9aa39f" stroke-width="1.6"/>`}
    ${d('bl', `fill="none" stroke="${o.flat ? ink : '#a9b0ac'}" stroke-width="${o.flat ? 5 : 6}" stroke-linecap="round"`)}${d('br', `fill="none" stroke="${o.flat ? ink : '#8f9894'}" stroke-width="${o.flat ? 5 : 6}" stroke-linecap="round"`)}
    ${o.flat ? '' : `<path d="${RUN}" fill="${DARK}"/>`}${d('el', `fill="${ink}"`)}${d('er', `fill="${ink}"`)}${d('mo', `fill="${ink}"`)}${o.flat ? '' : d('cl', 'fill="none" stroke="#a9b0ac" stroke-width="4" stroke-linecap="round"') + d('cr', 'fill="none" stroke="#8f9894" stroke-width="4" stroke-linecap="round"')}</g>`
}

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const panel = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/><path d="M${x + 1.5} ${y + h}V${y + 1.5}H${x + w}" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="3"/><path d="M${x + w - 1.5} ${y}V${y + h - 1.5}H${x}" fill="none" stroke="#5f6d6c" stroke-opacity=".55" stroke-width="3"/>${many(4, (i) => `<circle cx="${x + (i % 2 ? w - 13 : 13)}" cy="${y + (i > 1 ? h - 13 : 13)}" r="3.600" fill="#7d8a88"/>`)}`
/** Where the metal has been eaten: ragged, dark at the rim, and running down. */
const rot = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 -20Q-30 -44 -4 -34Q22 -50 44 -24Q58 0 38 14Q42 44 30 86Q24 98 20 84Q22 44 12 26Q0 34 -8 24Q-10 60 -18 74Q-25 80 -27 66Q-24 36 -32 18Q-58 10 -46 -20z" fill="#6f7b76"/><path d="M-34 -14Q-22 -32 -2 -24Q20 -36 34 -18Q44 -2 28 6Q30 34 25 58Q18 34 10 14Q-4 22 -14 12Q-16 34 -21 44Q-22 18 -27 8Q-42 2 -34 -14z" fill="#2b3a37"/><path d="M-20 -10Q-8 -20 6 -12Q18 -16 22 -6Q10 4 -4 2Q-18 4 -20 -10z" fill="#141f1d"/></g>`
const print = (x: number, y: number, s: number, i: number) => `<g class="pm-print" data-i="${i}" transform="translate(${x} ${y}) scale(${s})"><path d="M-20 14C-29 12 -30 -8 -26 -18C-22 -28 -11 -27 -9 -16C-7 -4 -11 14 -20 14zM-20 19C-13 19 -12 32 -19 32C-26 32 -27 19 -20 19z" fill="#5d6764"/><path d="M20 -4C11 -6 10 -26 14 -36C18 -46 29 -45 31 -34C33 -22 29 -4 20 -4zM20 1C27 1 28 14 21 14C14 14 13 1 20 1z" fill="#5d6764"/></g>`

export const latch = (i: number) => `<g class="pm-latch" data-i="${i}" transform="translate(${(i - 1) * 84} 566)"><rect x="-24" y="-13" width="48" height="26" rx="3" fill="#6d7a78"/><rect x="-24" y="-13" width="48" height="4" rx="2" fill="#a9b5b2"/><g class="pm-bar"><rect x="-8" y="-34" width="16" height="42" rx="7" fill="#b98a2f"/><rect x="-8" y="-34" width="6" height="42" rx="3" fill="#e3bd62"/><circle r="8" fill="#4a5553"/><circle r="3" fill="#a9b5b2"/></g></g>`

export function cell(k = 0): string {
  const cols = many(13, (i) => many(4, (j) => {
    const nu = (i * 7 + j * 5) % 6 === 1
    return panel(-1300 + i * 200, -138 + j * 200, 200, 200, nu ? '#d5dcd8' : (i + j) % 2 ? '#b5bfbc' : '#bcc6c2')
  }))
  return `
  <defs>
    <mask id="pm-dust"><rect x="-150" y="230" width="300" height="330" fill="#fff"/><path class="pm-wiped" d="" fill="none" stroke="#000" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/></mask>
    <radialGradient id="pm-pool"><stop offset="0" stop-color="#fffbe4" stop-opacity=".95"/><stop offset=".55" stop-color="#fff6d2" stop-opacity=".38"/><stop offset="1" stop-color="#fff6d2" stop-opacity="0"/></radialGradient>
    <linearGradient id="pm-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f8b88"/><stop offset="1" stop-color="#a7b0ac"/></linearGradient>
  </defs>
  ${cols}
  ${rot(-330, 440, 1.5)}${rot(360, 96, 1.9)}${rot(232, 566, 0.9)}${rot(-760, 200, 2)}
  <rect x="-1300" y="640" width="2600" height="24" fill="#68756f"/><rect x="-1300" y="640" width="2600" height="4" fill="#93a09b"/>
  <rect x="-1300" y="662" width="2600" height="900" fill="url(#pm-floor)"/>
  ${many(9, (i) => `<path d="M${(i - 4) * 190} 662L${(i - 4) * 520} 1500" stroke="#6f7b77" stroke-width="3" opacity=".5"/>`)}<path d="M-1300 760H1300M-1300 1010H1300" stroke="#6f7b77" stroke-width="3" opacity=".5"/>
  <path class="pm-line" d="M-1300 860H1300V886H-1300z" fill="#e9b71c"/><path d="M-1300 860h2600v5h-2600zM-160 860l30 26h26l-22 -26zM300 860l-14 26h40l6 -26z" fill="#c7980c" opacity=".7"/>
  <g class="pm-prints">${print(6, 1000, 1.02, 0)}${print(-6, 915, 0.92, 1)}${print(8, 842, 0.84, 2)}${print(-4, 785, 0.74, 3)}${print(4, 742, 0.64, 4)}</g>

  <g class="pm-door"><rect x="-522" y="246" width="184" height="402" fill="#5c6968"/><rect x="-510" y="258" width="160" height="390" fill="#8d9a97"/><rect x="-470" y="300" width="80" height="62" fill="#22302f"/><path d="M-452 362v-20q0 -8 8 -10q-6 -14 6 -16q12 2 6 16q8 2 8 10v20z" fill="#51605e"/>${many(3, (i) => `<rect x="-378" y="${408 + i * 54}" width="22" height="34" rx="3" fill="#495553"/><circle cx="-367" cy="${420 + i * 54}" r="4" fill="#0f1716"/><path d="M-369 ${420 + i * 54}h4l2 14h-8z" fill="#0f1716"/>`)}</g>

  <g class="pm-pics"><g transform="translate(-216 292) rotate(-2)"><rect x="-46" y="-56" width="92" height="118" fill="#fff"/><rect x="-39" y="-49" width="78" height="86" fill="#7b8987"/><g transform="translate(0 -6) scale(.34)">${mask(k, { flat: true })}</g><path d="M-34 47h50" stroke="#66716e" stroke-width="4"/><rect x="-13" y="-65" width="26" height="15" rx="2" fill="#4d5957"/></g>
  <g transform="translate(-222 428) rotate(3)"><rect x="-38" y="-44" width="76" height="90" fill="#f5edd6"/><g transform="translate(0 0) scale(.29)">${mask(k, { flat: true })}</g></g></g>

  <g class="pm-rec"><path d="M-300 600H-172M-292 600V742M-180 600V742" stroke="#46524f" stroke-width="9"/><rect x="-306" y="592" width="140" height="12" fill="#5c6968"/>
    <rect x="-296" y="520" width="120" height="72" rx="5" fill="#2f4346"/><rect x="-296" y="520" width="120" height="6" rx="3" fill="#5b7478"/>${[-270, -238].map((cx) => `<circle cx="${cx}" cy="558" r="14" fill="#e9e4d2"/><g class="pm-reel" style="transform-origin:${cx}px 558px"><path d="M${cx} 548v20M${cx - 9} 553l18 10M${cx - 9} 563l18 -10" stroke="#2f4346" stroke-width="4"/></g>`).join('')}
    <rect x="-217" y="534" width="34" height="32" rx="2" fill="#fbf7e6"/><path d="M-213 545Q-200 534 -187 545" fill="none" stroke="#2f4346" stroke-width="2"/><g class="pm-needle"><path d="M-200 563V543" stroke="#c0341d" stroke-width="3"/></g><circle cx="-200" cy="563" r="3" fill="#2f4346"/></g>

  <circle class="pm-pool" cx="0" cy="400" r="250" fill="url(#pm-pool)"/>
  <circle class="pm-pool is-wall" cx="306" cy="330" r="150" fill="url(#pm-pool)"/>

  <ellipse cx="0" cy="742" rx="196" ry="22" fill="#4c5855" opacity=".55"/>
  <path d="M-118 596H118L128 730H-128z" fill="#77847f"/><path d="M-118 596H118L120 620H-120z" fill="#97a49f"/><path d="M60 596H118L128 730H72z" fill="#5f6c68"/><path d="M-134 728h268v16h-268z" fill="#4f5b58"/>
  <rect x="-142" y="238" width="284" height="312" fill="#dbeae4"/><rect x="-142" y="238" width="284" height="312" fill="#aac8c0" opacity=".45"/>
  <path d="M-128 528Q-60 506 -20 516Q20 500 62 514Q110 508 128 528V550H-128z" fill="#141f1d"/><path d="M-60 520q20 -7 34 0" stroke="#5c7470" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-7 470H7V532H-7z" fill="#6d7a78"/><path d="M-40 498Q0 520 40 498" fill="none" stroke="#6d7a78" stroke-width="8" stroke-linecap="round"/>
  <g class="pm-main" transform="translate(0 386)">${mask(k)}</g>
  <g mask="url(#pm-dust)"><rect class="pm-dust" x="-138" y="242" width="276" height="306" fill="#b4bcb2" opacity=".36"/>${many(16, (i) => `<circle cx="${-124 + ((i * 83) % 250)}" cy="${262 + ((i * 59) % 270)}" r="${2 + (i % 3)}" fill="#8d968f" opacity=".4"/>`)}</g>
  <path d="M-118 254L-84 254L-132 410V330z" fill="#fff" opacity=".45"/><path d="M96 540L132 430V480L112 540z" fill="#fff" opacity=".3"/>
  <g class="pm-hand" transform="translate(86 480) rotate(14)"><path d="M-17 20Q-25 -2 -18 -6Q-13 -7 -11 4L-13 -32Q-12 -40 -7 -33L-4 -4L-3 -40Q1 -47 5 -40L6 -4L11 -33Q16 -38 18 -30L15 2L22 -14Q29 -17 28 -8L19 22Q10 34 -6 32z" fill="#fbfffc" opacity=".62"/></g>
  <path d="M-150 230H150V244H-150z" fill="#6d7a78"/><path d="M-150 230H150V235H-150z" fill="#a9b5b2"/><path d="M-150 238H-138V552H-150zM138 238H150V552H138z" fill="#7d8a88"/>
  <path d="M-156 548H156V598H-156z" fill="#82908c"/><path d="M-156 548H156V554H-156z" fill="#b8c4c0"/>${many(3, latch)}

  <g class="pm-lamp"><path d="M340 470V300L262 236" fill="none" stroke="#38494b" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M326 470h28v18h-28z" fill="#38494b"/><circle cx="340" cy="300" r="10" fill="#5b7478"/>
    <g class="pm-shade"><path d="M10 -22L-50 -52Q-62 0 -50 52L10 22z" fill="#1f6f6b"/><path d="M10 -22L-50 -52Q-56 -26 -56 -8L10 -8z" fill="#3b9790"/><ellipse cx="-52" cy="0" rx="9" ry="51" fill="#fff9da"/><circle r="17" fill="#38494b"/></g></g>
  <g class="pm-fell"><ellipse cx="-86" cy="950" rx="66" ry="12" fill="#4c5855" opacity=".45"/><g transform="translate(-86 930) rotate(-8)"><path d="M-40 6C-46 -40 46 -40 40 6" fill="none" stroke="#3f5a5d" stroke-width="9"/><rect x="-54" y="-8" width="27" height="33" rx="11" fill="#22383b"/><rect x="27" y="-8" width="27" height="33" rx="11" fill="#22383b"/><path d="M-50 0q2 -5 9 -5" stroke="#6d8a8d" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-42 25Q-34 40 -10 36" fill="none" stroke="#22383b" stroke-width="4" stroke-linecap="round"/><ellipse cx="-6" cy="35" rx="9" ry="6" fill="#0f1b1d"/></g></g>`
}

/** The earpiece while it is worn: only its edge is ever seen. */
export const earpiece = '<svg viewBox="0 0 96 150" aria-hidden="true"><path d="M96 2Q74 8 72 44" fill="none" stroke="#3f5a5d" stroke-width="13"/><path d="M60 98Q50 128 18 126" fill="none" stroke="#22383b" stroke-width="6" stroke-linecap="round"/><rect x="2" y="115" width="26" height="21" rx="10" fill="#0f1b1d"/><rect x="50" y="32" width="70" height="78" rx="30" fill="#22383b"/><path d="M56 62Q58 40 80 38H96" fill="none" stroke="#6d8a8d" stroke-width="5" stroke-linecap="round"/><rect x="70" y="48" width="50" height="46" rx="18" fill="#0f1b1d"/></svg>'

/** From behind the porcelain: two holes, and in them everything that was done for it. */
export const inside = (lamp: boolean, ear: boolean) => {
  const L = 'M22 150Q88 44 190 128Q190 196 118 208Q42 210 22 150z'
  const R = 'M378 150Q312 44 210 128Q210 196 282 208Q358 210 378 150z'
  return `<svg viewBox="0 0 400 300" aria-hidden="true"><defs><clipPath id="pm-holes"><path d="${L}"/><path d="${R}"/></clipPath></defs>
  <path d="M-900 -900H1300V1200H-900z" fill="#33131d"/>${many(5, (i) => `<path d="M${-20 - i * 60} 150Q200 ${-150 - i * 90} ${420 + i * 60} 150Q200 ${430 + i * 90} ${-20 - i * 60} 150z" fill="none" stroke="#4a1f2b" stroke-width="10" opacity="${0.9 - i * 0.16}"/>`)}
  <g clip-path="url(#pm-holes)"><path d="M0 0H400V300H0z" fill="#bcc6c2"/><path d="M0 60H400M0 112H400M60 0V150M130 0V150M270 0V150M340 0V150" stroke="#8b9895" stroke-width="2"/><path d="M0 146H400V300H0z" fill="#97a39f"/><path d="M0 152H400V158H0z" fill="#e9b71c"/>
    ${many(6, (i) => `<g fill="#5d6764"><ellipse cx="${54 + i * 23}" cy="${168 + i * 4}" rx="${5 + i * 0.7}" ry="${2.4 + i * 0.4}"/><ellipse cx="${66 + i * 23}" cy="${164 + i * 4}" rx="${5 + i * 0.7}" ry="${2.4 + i * 0.4}"/></g>`)}
    ${ear ? '<g transform="translate(92 184)"><path d="M-15 4C-17 -14 17 -14 15 4" fill="none" stroke="#1d2a2c" stroke-width="4"/><rect x="-21" y="-1" width="11" height="13" rx="4" fill="#1d2a2c"/><rect x="10" y="-1" width="11" height="13" rx="4" fill="#1d2a2c"/></g>' : ''}
    <path d="M228 300Q226 172 268 158Q277 154 277 144Q262 130 265 106Q270 82 296 82Q322 83 325 108Q327 131 313 145Q313 155 322 159Q364 172 364 300z" fill="#22383b"/><path d="M277 144Q262 130 265 106Q270 82 296 82Q284 90 280 110Q278 132 288 150Q282 156 277 144z" fill="#4f7074"/>
    <path d="M228 214Q234 184 254 186Q272 190 278 214zM318 214Q326 186 346 184Q366 184 372 214z" fill="#4f7074"/></g>
  <path d="${L}" fill="none" stroke="#e9dcd2" stroke-width="3" opacity=".7"/><path d="${R}" fill="none" stroke="#e9dcd2" stroke-width="3" opacity=".7"/>${lamp ? '' : '<path d="M22 150Q88 44 190 128" fill="none" stroke="#fff9da" stroke-width="6"/><path d="M378 150Q312 44 210 128" fill="none" stroke="#fff9da" stroke-width="6"/>'}</svg>`
}
