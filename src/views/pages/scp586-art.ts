// SCP-586: the drawings. Everything on the shelf has a face and looks at the pencil. The piece of metal has none, and does nothing.
// A thing stands on y = 0, centred on x = 0, about 110 wide and 95 tall. The sun comes from the left.
import type { Idea, ThingId } from './scp586-lines'

export const BLUE = '#2347b5'
const K = '#3c2118', WINE = '#7d2b3a', CREAM = '#fff4dc'
const p = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
const l = (d: string, c: string, w = 3, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const c = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`
const e = (x: number, y: number, a: number, b: number, f: string, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${more}/>`
const r = (x: number, y: number, w: number, h: number, f: string, q = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${more}/>`
const g = (t: string, s: string, cls = '') => `<g${t ? ` transform="${t}"` : ''}${cls ? ` class="${cls}"` : ''}>${s}</g>`

/** Two eyes that follow the pencil, shut and pleased once the thing has its line, and two mouths. */
const face = (x: number, y: number, gap: number, q: number, o: { lid?: string; mouth?: string; my?: number } = {}) => g(`translate(${x} ${y})`,
  `<g class="ey">${[-gap, gap].map((a) => c(a, 0, q, '#fffdf6') + g('', c(a, 0.4, q * 0.5, K), 'pu') + (o.lid ? p(`M${a - q - 0.6} ${-q * 0.1}A${q + 0.6} ${q + 0.6} 0 0 1 ${a + q + 0.6} ${-q * 0.1}z`, o.lid) : '')).join('')}</g>`
  + `<g class="ey-ok">${[-gap, gap].map((a) => l(`M${a - q} ${q * 0.4}Q${a} ${-q * 1.1} ${a + q} ${q * 0.4}`, K, 2.4)).join('')}</g>`
  + l(o.mouth ?? 'M-4 0q4 2.4 8 0', K, 2.4, `class="mo" transform="translate(0 ${o.my ?? q + 7})"`) + p('M-7 -1Q0 11 7 -1z', K, `class="mo-ok" transform="translate(0 ${(o.my ?? q + 7) - 1})"`))

const checks = (x: number, y: number, w: number, h: number) => { let s = ''; for (let i = 1; i < 6; i++) s += l(`M${x + (w * i) / 6} ${y}V${y + h}`, '#e9f0cf', i % 2 ? 4 : 1.6, 'opacity=".75"'); for (let i = 1; i < h / 12; i++) s += l(`M${x} ${y + i * 12}H${x + w}`, '#e9f0cf', i % 2 ? 4 : 1.6, 'opacity=".75"'); return s }

export const THING: Record<ThingId, string> = {
  cup: e(0, -2, 42, 6, '#d9b98a') + e(0, -4, 38, 5, CREAM)
    + p('M-31 -56L-25 -13Q-23 -4 -13 -4H13Q23 -4 25 -13L31 -56z', CREAM) + p('M12 -4H13Q23 -4 25 -13L31 -56H18Q19 -24 12 -4z', '#e6cfa4') + p('M-30 -50L-29.3 -44H29.300L30 -50z', WINE) + e(0, -56, 31, 6, '#fffaf0') + e(0, -55.5, 26, 4, '#8a4f2c')
    + p('M29 -42l7 -2l-1 7l-7 2zM26 -20l7 1l-3 6l-5 0z', '#f0ddb8') + l('M41 -4q-2 -15 10 -15t11 14', '#d8bd8e', 7) + l('M41 -5q-2 -14 10 -14t11 13', CREAM, 4.5)
    + face(-2, -28, 10, 5.4, { mouth: 'M-5 2q5 -5 10 0' }),
  cloth: l('M-46 -2V-80M46 -2V-80', '#8a5231', 5) + l('M-56 -2h20M36 -2h20', '#8a5231', 6) + l('M-50 -78H50', '#a8693f', 6) + c(-52, -78, 5, '#8a5231') + c(52, -78, 5, '#8a5231')
    + p('M-36 -76Q-36 -84 -28 -84H28Q36 -84 36 -76V-14H-36z', '#4d8a4a') + checks(-36, -82, 72, 66) + p('M-36 -76Q-36 -84 -28 -84H28Q36 -84 36 -76V-72H-36z', '#74ad66') + p('M20 -72H36V-14H23z', '#2f5f33', 'opacity=".28"')
    + l(Array.from({ length: 13 }, (_, i) => `M${-33 + i * 5.5} -13v5`).join(''), '#e9f0cf', 2.6) + r(-24, -56, 48, 30, '#4d8a4a', 13) + face(0, -45, 10, 5.4, { my: 11 }),
  pastry: p('M-50 -3L-40 -9L44 -10L53 -1L40 1L-44 2z', '#e6cfa0') + e(6, -4, 30, 3.5, '#c79b55', 'opacity=".6"')
    + p('M-44 -8Q-46 -60 0 -62Q48 -60 45 -8z', '#c67f2c') + p('M-37 -14Q-36 -54 0 -56Q38 -54 38 -14z', '#e5a94a') + l('M-41 -14l7 -3M-42 -24l8 -1M-39 -36l8 2M-32 -47l6 5M-20 -56l4 6M-5 -60v7M10 -59l-2 7M24 -53l-5 6M35 -42l-7 4M41 -29l-8 2M43 -17l-8 -2', '#a8651f', 2.6)
    + c(-20, -42, 3, '#f5cd7c') + c(16, -45, 4, '#f5cd7c') + c(26, -24, 2.6, '#c98a34') + c(-29, -22, 2.4, '#c98a34')
    + l('M10 -58Q16 -74 32 -72Q46 -70 46 -84', '#9aa3a8', 5) + l('M43 -84v-10M46 -84v-11M49 -84v-10', '#9aa3a8', 1.8) + l('M4 -58l6 -8M16 -60l7 -5', '#a8651f', 2)
    + face(-2, -30, 11, 6, { lid: '#e5a94a', mouth: 'M-5 1.500q5 -3 10 0' }),
  boots: g('translate(-20 -34) rotate(-7)', boot()) + g('translate(20 -34) rotate(8) scale(-1 1)', boot()) + p('M-50 -36H50L46 0H-46z', '#d9764f') + p('M30 -36H50L46 0H32z', '#b85a38') + r(-54, -40, 108, 9, '#f0986c', 1.5) + r(-24, -26, 48, 18, CREAM, 1.5) + l('M-18 -20h22M-18 -14h14', '#b99a6a', 2) + p('M12 -13q0 -8 5 -8q3 0 3 8z', K),
  egg: p('M-20 0Q-22 -5 -7 -8V-18H7V-8Q22 -5 20 0z', '#c98a2e') + p('M-27 -38Q-25 -16 0 -16Q25 -16 27 -38z', '#e8ac3f') + p('M12 -18Q25 -22 27 -38H17Q17 -26 12 -18z', '#c98a2e')
    + p('M-24 -36Q-25 -80 0 -80Q25 -80 24 -36Q0 -28 -24 -36z', '#fff1df') + p('M12 -33Q20 -34 24 -36Q25 -72 6 -79Q20 -60 12 -33z', '#ecd3b4')
    + p('M-25 -60Q-22 -88 0 -88Q22 -88 25 -60Q0 -70 -25 -60z', WINE) + p('M-27 -58Q0 -70 27 -58L26 -66Q0 -78 -26 -66z', '#a64455') + c(0, -92, 8, '#f0d9b0') + l('M-15 -76l4 -7M-3 -78v-8M10 -77l-3 -8', '#a64455', 2.4)
    + face(-1, -47, 9, 5.2, { mouth: 'M-4 -1q5 4 9 -1', my: 11 }),
  pie: p('M-52 -24H52L40 0H-40z', '#e9e0d0') + p('M30 -24H52L40 0H26z', '#c9b99f') + p('M-54 -25Q-50 -52 0 -54Q50 -52 54 -25z', '#7fb045') + p('M22 -51Q50 -46 54 -25H30z', '#5f8c31')
    + l('M-42 -28L-14 -52M-24 -28L8 -53M-4 -28L27 -49M16 -28L42 -43M-34 -44L-18 -28M-20 -50L4 -28M0 -53L26 -28M20 -51L45 -30', '#b5d873', 4.6) + l('M-56 -25q5 -7 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0', '#5f8c31', 6)
    + l('M-14 -64q-7 -8 0 -15t0 -14M12 -64q-7 -8 0 -15t0 -14', '#fff8e6', 3.4, 'class="steam" opacity=".85"') + face(-1, -14, 10, 4.8, { my: 9 }),
  mole: l('M10 -90q3 -8 -1 -15', '#4d8a4a', 3) + g('translate(9 -107)', Array.from({ length: 7 }, (_, i) => e(0, -6, 3, 5, '#fffaf0', `transform="rotate(${i * 51})"`)).join('') + c(0, 0, 3.4, '#e8ac3f'))
    + p('M-23 -38Q-27 -92 1 -92Q28 -92 24 -38z', '#5b4a4d') + p('M12 -40Q21 -70 10 -90Q28 -84 24 -38z', '#43363a') + e(0, -58, 12, 9, '#8f7a79') + e(0, -62, 6, 4.5, '#f09a94') + c(-2, -63.5, 1.4, '#fff')
    + `<g class="ey">${[-10, 10].map((a) => c(a, -74, 7.5, '#fffdf6', `stroke="${K}" stroke-width="2.4"`) + g('', c(a, -73.5, 2.8, K), 'pu')).join('')}</g><g class="ey-ok">${[-10, 10].map((a) => c(a, -74, 7.5, '#fffdf6', `stroke="${K}" stroke-width="2.4"`) + l(`M${a - 4} -72q4 -6 8 0`, K, 2.4)).join('')}</g>` + l('M-2.5 -75h5', K, 2.4)
    + l('M-4 -51q4 2.5 8 0', K, 2.2, 'class="mo"') + p('M-6 -52Q0 -43 6 -52z', K, 'class="mo-ok"')
    + p('M-34 -42Q-20 -50 -6 -43Q8 -51 34 -42V-36H-34z', '#4a2a1a') + p('M-36 -38H36L27 0H-27z', '#c9663c') + p('M18 -38H36L27 0H16z', '#a34c28') + r(-41, -43, 82, 13, '#de7f52', 2) + r(22, -43, 19, 13, '#b95c35', 2)
    + g('translate(-21 -44)', paw()) + g('translate(21 -44)', paw()),
  clock: l('M-17 -10L-25 0M17 -10L25 0', K, 6) + l('M-22 -74a13 13 0 0 1 17 -8M22 -74a13 13 0 0 0 -17 -8', '#d9a13a', 9) + c(0, -38, 36, '#c8452e') + p('M12 -72A36 36 0 0 1 14 -5Q30 -36 12 -72z', '#9c3020') + c(0, -38, 27, '#fff8e6')
    + l('M0 -61v4M0 -19v4M-23 -38h4M19 -38h4', '#b99a6a', 3)
    + p('M-30 -62Q-20 -84 6 -80Q34 -92 47 -58Q30 -72 27 -56Q-4 -72 -30 -62z', '#f0d9b0') + l('M-14 -76l2 11M2 -80l1 12M17 -83l1 17M30 -81l-3 16', WINE, 4) + c(47, -55, 6, WINE)
    + `<g class="ey"><path d="M-14 -42q5 5 10 0M4 -42q5 5 10 0" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/></g><g class="ey-ok">${[-9, 9].map((a) => c(a, -42, 5.5, '#fffdf6', `stroke="${K}" stroke-width="2"`) + c(a, -42, 2.4, K)).join('')}</g>`
    + c(0, -29, 3, K, 'class="mo"') + e(0, -28, 5.5, 6.5, K, 'class="mo-ok"') + g('', l('M42 -88h8l-8 9h8M55 -102h6l-6 7h6', K, 2.6), 'zz'),
  pins: r(24, -34, 26, 34, '#f0d9a8', 2) + r(26, -28, 22, 22, '#e07a9a') + l('M26 -23h22M26 -17h22M26 -11h22', '#b9527a', 2) + r(22, -36, 30, 7, '#c99a5a', 2) + r(22, -6, 30, 6, '#c99a5a', 2)
    + p('M-48 -20Q-50 -48 -14 -48Q22 -48 20 -20Q18 0 -14 0Q-46 0 -48 -20z', '#d13f35') + p('M8 -44Q21 -38 20 -20Q18 0 -14 0Q14 -10 8 -44z', '#a32a28') + l('M-14 -48Q-38 -38 -36 -8M-14 -48Q9 -38 8 -6', '#a32a28', 2.4) + p('M-14 -45l-14 -7l10 0l-6 -8l10 6l4 -8l3 9l10 -5l-5 8l10 2z', '#4d8a4a')
    + l('M-34 -44l-8 -21M3 -46l9 -23M-23 -48l-3 -30', '#c4ccd0', 2) + c(-42, -66, 4, '#f3c14a') + c(12, -70, 4, CREAM) + c(-26, -79, 4, '#e07a9a')
    + l('M14 -38L38 -80', '#dfe6e8', 3.4) + e(36.5, -77, 1.5, 4, WINE, 'transform="rotate(30 36.5 -77)"') + l('M36 -77q20 -12 20 8t-12 24q-10 8 -4 16', '#e07a9a', 2) + face(-14, -23, 10, 5.4),
}
function boot() { return p('M-9 -46H11V-8Q22 0 21 10H-11z', '#6a3f28') + p('M4 -46H11V-8Q22 0 21 10H10Q12 -4 4 -8z', '#4d2b1a') + r(-11, -51, 24, 8, '#a8693f', 3) + l('M-3 -12l10 3M-4 -5l11 3', '#f3c14a', 2.6) + `<g class="ey">${[-3.5, 5.5].map((a) => c(a, -29, 4.2, '#fffdf6') + g('', c(a, -28.8, 2.1, K), 'pu')).join('')}</g><g class="ey-ok">${l('M-7 -27q3.5 -6 7 0M2 -27q3.5 -6 7 0', K, 2.2)}</g>` + l('M-2 -20q3 1.5 6 0', K, 2, 'class="mo"') + p('M-4 -21Q1 -13 6 -21z', K, 'class="mo-ok"') }
function paw() { return e(0, 0, 9, 6, '#f0b3a8') + l('M-5 1v5M0 2v5M5 1v5', '#fff4e8', 2.4) }

/** The one in question: pale green metal, two open ends, no face. */
export const it = () => l('M-38 -13Q-14 -26 4 -15T38 -19', '#6f9a6c', 25, 'style="stroke-linecap:butt"') + l('M-38 -14.500Q-14 -27.5 4 -16.500T38 -20.5', '#b7dcab', 21, 'style="stroke-linecap:butt"') + l('M-37 -20Q-14 -33 4 -22T36 -26', '#dcf0d0', 4.5, 'style="stroke-linecap:butt"')
  + e(-38, -13.5, 6, 12.5, '#8fbd87', 'transform="rotate(-27 -38 -13.5)"') + e(-38.6, -13.5, 3.8, 9, '#3f5a40', 'transform="rotate(-27 -38.6 -13.5)"') + e(38, -19.5, 5, 12.4, '#9cc893', 'transform="rotate(-6 38 -19.5)"')

/** What goes through her head, on a 120 × 84 picture. No letters in any of them. */
export function idea(k: Idea): string {
  const big = g('translate(60 62) scale(1.12)', it())
  const pen = (d: string, w = 3.4) => l(d, BLUE, w)
  const S: Record<Idea, string> = {
    cup: g('translate(52 78) scale(1.05)', THING.cup) + pen('M108 14Q100 22 92 30M92 21v10h10'),
    all: big + pen('M14 45Q8 12 62 12Q114 12 110 44Q106 72 58 73Q14 73 13 42', 3),
    feel: big + pen('M22 8v16M15 12l14 8M29 12l-14 8M98 4v14M92 8l12 7M104 8l-12 7M60 4v14M54 7.500l12 7M66 7.500l-12 7', 2.8) + pen('M52 76l-5 6M62 77v7M72 76l5 6'),
    mouths: big + c(17, 47, 17, 'none', `stroke="${BLUE}" stroke-width="3.4"`) + c(103, 40, 17, 'none', `stroke="${BLUE}" stroke-width="3.4"`),
    in: big + `<path d="M24 45Q46 33 64 43T98 39" fill="none" stroke="${BLUE}" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="1 8"/>` + pen('M60 6V30M52 22l8 9l8 -9'),
    hole: big + pen('M4 78Q2 62 10 54M1 60l10 -7l4 11'),
    ring: big + g('translate(62 30) rotate(-18)', l('M0 0V-22', '#a8693f', 5) + r(-9, -5, 18, 10, '#8c949a', 2)) + pen('M22 22q-8 -6 -6 -16M34 18q-5 -5 -4 -12M100 20q9 -6 8 -16M90 16q5 -5 4 -12'),
    through: big + p('M1 74Q9 62 19 72Q10 82 1 74z', '#fffdf6', `stroke="${BLUE}" stroke-width="2.6"`) + c(10, 73, 3.2, BLUE) + pen('M112 32l8 -3M112 39h8M111 46l8 3', 3),
    bare: big,
    go: big + pen('M16 83Q38 84 48 68M37 70l11 -3l3 11', 3.6),
  }
  return `<svg viewBox="-2 0 124 86" aria-hidden="true" focusable="false">${S[k]}</svg>`
}

/** One of the things of the shelf, for when she talks about that one. */
export const seen = (id: ThingId, ok: boolean) => `<svg viewBox="-2 0 124 86" aria-hidden="true" focusable="false"><g class="${ok ? 'is-ok' : ''}">${g('translate(58 80) scale(0.84)', THING[id])}</g></svg>`

/** The storekeeper, from the counter up: 0,0 is the middle of the counter's edge. */
export const her = () => p('M-78 2Q-80 -48 -42 -60L-16 -70H16L42 -60Q80 -48 78 2z', '#f3e3c3') + p('M40 -59Q80 -48 78 2H54Q58 -34 40 -59z', '#d9bd90')
  + p('M-15 -84H15V-62Q0 -50 -15 -62z', '#74452d') + p('M-34 2V-34Q0 -26 34 -34V2z', WINE) + l('M-32 -32L-22 -66M32 -32L22 -66', WINE, 8) + r(-17, -17, 34, 17, '#96384a', 2) + l('M-8 -17v-9M0 -17v-7', '#e8ac3f', 3)
  // bun, with the pencils she keeps there
  + g('translate(4 -152)', l('M-22 -4L26 -24', '#e8ac3f', 5) + l('M26 -24l6 -2.5', CREAM, 4) + l('M-20 -20L24 4', BLUE, 5, 'class="spare"') + c(0, 0, 17, '#b9afa6') + l('M-11 -5q11 -9 22 1M-12 4q12 -7 24 0', '#958b84', 2.4))
  + e(-33, -106, 6, 9, '#74452d') + e(33, -106, 6, 9, '#74452d') + c(-34, -94, 3, '#e8ac3f') + c(34, -94, 3, '#e8ac3f')
  + p('M-32 -112Q-34 -146 0 -146Q34 -146 32 -112Q33 -72 0 -71Q-33 -72 -32 -112z', '#8a5638') + p('M14 -73Q34 -82 32 -112Q34 -138 12 -145Q28 -112 14 -73z', '#74452d')
  + p('M-35 -108Q-40 -150 0 -150Q40 -150 35 -108Q30 -130 6 -136Q-26 -134 -35 -108z', '#cfc6bc') + l('M-24 -134Q-10 -146 6 -138M10 -138Q24 -138 31 -122', '#a79d95', 2.4)
  + g('', l('M-22 -124q8 -5 15 -2M7 -126q8 -3 15 2', '#e6ded5', 4), 'brow')
  + [-14, 14].map((a) => c(a, -109, 11.5, '#fffdf6', `stroke="${K}" stroke-width="3"`)).join('') + g('', c(-14, -108, 4.6, K) + c(14, -108, 4.6, K), 'pu') + g('', p('M-26 -109a12 12 0 0 1 24 0z', '#74452d') + p('M2 -109a12 12 0 0 1 24 0z', '#74452d'), 'lids') + [-14, 14].map((a) => c(a, -109, 11.5, 'none', `stroke="${K}" stroke-width="3"`)).join('')
  + l('M-2.5 -110q2.5 -3 5 0M-25.5 -110l-8 -2M25.5 -110l8 -2', K, 2.6) + l('M-33 -108Q-48 -76 -22 -58M33 -108Q48 -76 22 -58', '#e8ac3f', 1.8)
  + l('M-1 -101q-5 7 2 8', '#5d3522', 2.6) + l('M-9 -83h18', K, 3, 'class="m m-flat"') + p('M-9 -86Q0 -72 9 -86Q0 -89 -9 -86z', K, 'class="m m-talk"') + l('M-12 -87Q0 -74 12 -87', K, 3.4, 'class="m m-ok"') + l('M-7 -81q7 -6 14 -1', K, 3, 'class="m m-odd"')

/** The pencil: its point is at 0,0. A changed pencil is shorter, and somebody has chewed it. */
export const pencil = (kind: number) => g('rotate(54)', p('M0 0L-6.5 -20H6.500z', '#f0d3a0') + p('M0 0L-2.4 -7.500H2.400z', BLUE) + (kind
  ? r(-6.5, -84, 13, 64, '#4a74dd') + r(-6.5, -84, 4.5, 64, '#7d9df0') + r(2.5, -84, 4, 64, BLUE) + p('M-6.5 -84l3 -7l3 4l3 -5l4 8z', '#f0d3a0') + l('M-5 -74l5 3M0 -68l6 -3M-5 -60l4 2', '#1a3488', 1.8)
  : r(-6.5, -122, 13, 102, '#2f55c8') + r(-6.5, -122, 4.5, 102, '#6286ea') + r(2.5, -122, 4, 102, '#1a3488') + r(-7, -132, 14, 11, '#d9a13a') + r(-6, -141, 12, 10, '#e58a86', 4)))
/** Her hand round the pencil. The arm is drawn on the way, from her shoulder. */
export const grip = () => g('rotate(54)', e(-1, -42, 15, 12, '#8a5638') + l('M-10 -34L7 -29M-11 -41L9 -37M-10 -48L9 -45', '#8a5638', 8) + l('M-8 -36.500L8 -32.500M-9 -43.500L9 -40.5', '#74452d', 1.8) + l('M12 -47L3 -24', '#9a6443', 8))
