// SCP-990: every dream is printed in four inks, like a poster of the time his suit comes from.
// P paper · I the dark ink · A and B the two colours of the night. Drawn on a field of 1600 × 900; whatever
// matters stays between x 370 and 1230, so a phone sees all of it (fit() in scp990.ts).
export const P = 'var(--p)'
export const I = 'var(--i)'
export const A = 'var(--a)'
export const B = 'var(--b)'
export const r = (x: number, y: number, w: number, h: number, f: string, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`
export const c = (x: number, y: number, q: number, f: string, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`
export const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}" ${o}/>`
export const l = (d: string, w = 6, s = I, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
export const g = (x: number, y: number, s: string, k = 1, o = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${o}>${s}</g>`
export const words = (x: number, y: number, size: number, t: string, f: string, o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" ${o}>${t}</text>`
/** The time, as five signs that each keep to their own cell: whatever the hour or the font, it stays inside `w`. */
export const clock = (x: number, y: number, w: number, size: number, t: string, f: string, o = '') => words(0, y, size, t, f, `text-anchor="middle" font-weight="800" ${o}`).replace('x="0"', `x="${[-0.39, -0.165, 0, 0.165, 0.39].map((k) => +(x + k * w).toFixed(1)).join(' ')}"`)
/** Something to touch: a real button inside the picture. */
export const hot = (id: string, label: string, s: string, o = '') => `<g class="dm-hot" role="button" tabindex="0" data-act="${id}" aria-label="${label}" ${o}>${s}</g>`
export const DOTS = 'url(#dm-di)'
export const DOTP = 'url(#dm-dp)'
export const DOTA = 'url(#dm-da)'
export const LINES = 'url(#dm-ln)'
export const defs = `<defs>
  <pattern id="dm-di" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="5.5" cy="5.5" r="2.7" fill="${I}"/></pattern>
  <pattern id="dm-dp" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="5.5" cy="5.5" r="2.6" fill="${P}"/></pattern>
  <pattern id="dm-da" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="6.5" cy="6.5" r="3.6" fill="${A}"/></pattern>
  <pattern id="dm-ln" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="3.4" height="9" fill="${I}"/></pattern></defs>`
/** The floor every dream stands on; the words are set over it. */
export const floor = (y = 700, f = I) => r(-1000, y, 3600, 1300, f)

/** Him, side on, legs crossed, facing left. The foot of the chair is at 0,0. He is about 350 tall. */
export function him(o: { chair?: boolean; tieUp?: boolean } = {}): string {
  const skin = P
  return `<g class="dm-him-b">
    ${o.chair === false ? '' : `${l('M56 -112L70 -262', 11)}${l('M-46 -106H62', 13)}${l('M-40 -100L-54 0M56 -100L72 0', 8)}${l('M62 -240Q78 -250 74 -270', 11)}`}
    ${p('M-4 -138H-84Q-112 -136 -110 -112L-100 -14H-72L-66 -100H26Z', I)}${p('M-104 -18H-70L-68 0H-146Q-146 -12 -124 -14Z', I)}
    ${p('M50 -106Q72 -160 60 -214Q54 -246 26 -254L-8 -246Q-26 -214 -24 -170L-26 -106Z', I)}
    ${p('M-8 -248L20 -258L14 -232L-14 -176Q-24 -206 -8 -248Z', P)}
    <g class="dm-tie">${o.tieUp ? p('M-4 -240Q-40 -262 -66 -248Q-88 -238 -104 -256Q-92 -226 -66 -230Q-36 -240 -6 -226Z', A) : p('M-6 -243L4 -240L-2 -226L-10 -166L-22 -178L-12 -226Z', A)}</g>
    ${p('M60 -214Q72 -160 52 -106H24Q46 -160 38 -238Z', DOTP, 'opacity=".55"')}
    <g class="dm-leg"><path d="M34 -132Q-60 -168 -112 -166Q-136 -162 -148 -136L-176 -72L-150 -58L-112 -118L22 -100Z" fill="${I}"/><path d="M-112 -118L-150 -58L-140 -54L-100 -114Z" fill="${P}" opacity=".3"/><path d="M-178 -76L-150 -62L-158 -48Q-196 -44 -222 -62Q-216 -76 -196 -74Z" fill="${I}"/><path d="M-176 -78L-150 -64" stroke="${A}" stroke-width="7"/></g>
    <g class="dm-arm">${p('M20 -232Q46 -236 48 -206L36 -146Q30 -132 10 -136L-64 -158L-58 -176L8 -164L12 -206Z', I)}${l('M10 -164L14 -204', 3, P, 'opacity=".5"')}${p('M-58 -178L-64 -157L-74 -160L-68 -180Z', P)}${p('M-70 -181Q-92 -188 -104 -178Q-112 -168 -102 -162Q-88 -154 -74 -160Z', skin, `stroke="${I}" stroke-width="3"`)}</g>
    <g class="dm-side">${p('M0 -262L-4 -244L22 -250L30 -276Z', skin, `stroke="${I}" stroke-width="3"`)}
      ${p('M-18 -338Q-30 -326 -28 -314L-43 -294Q-42 -288 -32 -288L-35 -280L-31 -276L-33 -264Q-28 -256 -8 -258L22 -268Q38 -290 34 -320Q26 -352 4 -350Z', skin, `stroke="${I}" stroke-width="3.5"`)}
      ${p('M22 -268Q38 -290 34 -320Q30 -340 16 -346Q20 -310 2 -290Q-4 -270 -8 -258Z', DOTS, 'opacity=".75"')}
      ${p('M-24 -330Q-30 -352 -4 -360Q34 -364 40 -326Q42 -300 28 -280Q22 -290 20 -306Q12 -312 12 -322Q6 -336 -24 -330Z', I)}
      ${l('M-27 -319L-14 -321', 4)}<g class="dm-eye">${l('M-24 -309L-16 -310', 5)}</g>${l('M-32 -279L-20 -276', 3)}</g>
    <g class="dm-front" style="display:none">${p('M-18 -262L-14 -240L20 -246L24 -266Z', skin, `stroke="${I}" stroke-width="3"`)}
      ${p('M-34 -322Q-36 -274 -22 -262Q-8 -248 6 -250Q22 -252 32 -268Q42 -286 38 -326Q30 -352 2 -352Q-28 -350 -34 -322Z', skin, `stroke="${I}" stroke-width="3.5"`)}
      ${p('M4 -350Q34 -350 38 -326Q42 -286 32 -268Q22 -252 6 -250Q16 -276 6 -292Q10 -320 4 -350Z', DOTS, 'opacity=".75"')}
      ${p('M-38 -312Q-44 -356 -8 -362Q36 -368 44 -334Q46 -320 41 -306Q38 -328 28 -334Q4 -330 -16 -338Q-32 -334 -38 -312Z', I)}
      ${l('M-24 -315L-8 -317M12 -317L28 -315', 4)}<g class="dm-eye">${c(-15, -305, 3.6, I)}${c(20, -305, 3.6, I)}</g>${l('M3 -304L-1 -288L6 -286', 3)}${l('M-9 -273Q3 -270 16 -274', 3.4)}</g>
  </g>`
}
/** Him from the front, down to the table: 0,0 is where the jacket meets the edge. */
export const bust = () => `<g class="dm-him-b">${p('M-118 0Q-122 -84 -92 -112L-30 -138H30L92 -112Q122 -84 118 0Z', I)}${p('M-30 -138L0 -40L30 -138Z', P)}${p('M-9 -124H9L6 -108L14 -52L0 -34L-14 -52L-6 -108Z', A)}${p('M-34 -140L-52 -118L-6 -26L-26 -70ZM34 -140L52 -118L6 -26L26 -70Z', I)}${p('M40 -130L92 -112Q122 -84 118 0H66Q86 -70 40 -130Z', DOTP, 'opacity=".45"')}
  ${p('M-19 -168V-134L0 -118L19 -134V-168Z', P, `stroke="${I}" stroke-width="3"`)}${p('M-44 -232Q-46 -178 -28 -162Q-12 -146 0 -146Q14 -146 30 -162Q48 -180 46 -232Q38 -268 0 -268Q-36 -268 -44 -232Z', P, `stroke="${I}" stroke-width="4"`)}
  ${p('M6 -267Q38 -264 46 -232Q48 -180 30 -162Q14 -146 2 -146Q20 -172 6 -196Q14 -230 6 -267Z', DOTS, 'opacity=".75"')}${p('M-48 -220Q-56 -272 -10 -280Q44 -288 54 -244Q56 -226 50 -212Q46 -240 34 -248Q4 -242 -20 -252Q-40 -246 -48 -220Z', I)}
  ${l('M-32 -222L-12 -225M14 -225L34 -222', 5)}<g class="dm-eye">${c(-21, -210, 4.4, I)}${c(24, -210, 4.4, I)}</g>${l('M2 -208L-3 -188L6 -185', 4)}${l('M-14 -168Q2 -164 18 -169', 4)}</g>`

export const chair = `${l('M56 -112L70 -262', 11)}${l('M-46 -106H62', 13)}${l('M-40 -100L-54 0M56 -100L72 0M-52 -100L-66 -6M44 -100L54 -6', 8)}${l('M62 -240Q78 -250 74 -270', 11)}${l('M40 -226L74 -222M36 -192L68 -188', 7)}`

/** The clock that ends every one of these. */
export const alarm = `<g class="dm-bell">${l('M-26 40L-38 56M26 40L38 56', 8)}${c(0, 0, 50, A, `stroke="${I}" stroke-width="8"`)}${c(0, 0, 36, P)}${p('M-46 -34Q-52 -62 -22 -62Q-20 -48 -46 -34ZM46 -34Q52 -62 22 -62Q20 -48 46 -34Z', I)}${l('M-10 -68H10M0 -66V-54', 7)}${l('M0 0V-22M0 0L16 8', 6)}${c(0, 0, 4, I)}</g>`

/** The staff quarters: bed, lamp, clock, notebook and a chair by the wall. `near` moves the chair to the bed. */
export function bedroom(t: { poster: [string, string]; lamp: string; time: string; day: boolean; near: boolean; book: string }): string {
  const seat = t.near ? g(800, 716, `<g transform="scale(-1 1)">${chair}</g>`, 1.16) : g(585, 628, chair, 0.92)
  const jacket = t.near ? '' : g(585, 628, p('M24 -250Q30 -274 60 -282L74 -282Q104 -272 108 -250L122 -120L100 -116L98 -96Q66 -86 34 -96L34 -116L12 -120Z', A, `stroke="${I}" stroke-width="6" stroke-linejoin="round"`) + l('M34 -116L40 -210M100 -116L92 -210M67 -262V-92', 5), 0.92)
  return `${defs}${r(-1000, -900, 3600, 2600, t.day ? P : B)}${t.day ? '' : r(-1000, -900, 3600, 2600, DOTS, 'opacity=".35"')}
    ${t.day ? p('M-200 -900H500L1180 700H420Z', B, 'opacity=".55"') : ''}
    ${r(-1000, 630, 3600, 1300, t.day ? B : I, t.day ? '' : 'opacity=".55"')}${r(-1000, 620, 3600, 12, I)}
    <g>${r(205, 190, 210, 432, I)}${r(219, 204, 182, 418, t.day ? A : B)}${r(219, 204, 182, 418, LINES, 'opacity=".18"')}${r(240, 230, 140, 130, I, 'opacity=".5"')}${c(384, 430, 9, P)}</g>
    <g transform="rotate(-1.5 760 240)">${r(664, 120, 206, 262, P, `stroke="${I}" stroke-width="8"`)}${r(664, 120, 206, 262, DOTA, 'opacity=".25"')}${g(782, 304, him({ chair: false }), 0.42)}${r(664, 304, 206, 78, I)}${words(767, 336, 19, t.poster[0], P, 'font-weight="800" text-anchor="middle"')}${words(767, 366, 27, t.poster[1], A, 'font-weight="800" text-anchor="middle"')}</g>
    ${seat}${jacket}
    ${p('M930 520H1236V552H1210V760H1190V552H980V760H960V552H930Z', I)}
    <g class="dm-book0"><g transform="translate(980 512) skewX(-14)">${r(0, -18, 92, 12, P, `stroke="${I}" stroke-width="5"`)}${r(4, -30, 92, 12, A, `stroke="${I}" stroke-width="5"`)}</g></g>
    <g><rect x="1092" y="446" width="126" height="72" rx="8" fill="${I}"/><rect x="1102" y="456" width="106" height="50" fill="${t.day ? P : I}"/>${clock(1155, 493, 98, 34, t.time, t.day ? I : A, 'class="dm-time"')}</g>
    ${p('M-1000 800Q-300 700 380 742Q520 676 640 712Q700 680 800 730Q1000 772 1260 744Q1900 700 2700 800V1900H-1000Z', t.day ? P : A, `stroke="${I}" stroke-width="8" ${t.day ? '' : 'class="dm-quilt"'}`)}
    ${p('M-1000 812Q-300 712 380 754Q520 688 640 724Q700 692 800 742Q1000 784 1260 756Q1900 712 2700 812V836Q1900 736 1260 780Q1000 808 800 766Q700 716 640 748Q520 712 380 778Q-300 736 -1000 836Z', t.day ? A : P, 'opacity=".75"')}`
}
/** The lamp is the first thing to touch. */
export const lamp = (on: boolean) => `${on ? `<path class="dm-glow" d="M960 370L800 760H1300L1100 370Z" fill="${P}" opacity=".3"/>` : ''}${l('M1030 512V356', 9)}${p('M996 512H1064L1056 498H1004Z', I)}${p('M986 258H1074L1112 368H948Z', on ? P : I, `stroke="${I}" stroke-width="8" stroke-linejoin="round"`)}${on ? p('M1040 262H1070L1106 364H1060Z', DOTA) : ''}`
