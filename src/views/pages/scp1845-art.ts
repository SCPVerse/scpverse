// SCP-1845 in code: a wet forest under a glass roof, a bank of pale clay with ochre drawings on it, and the court. Every animal
// stands on (0, 0) and has loose parts the page can move: head, ears, tail, arms (.arm), open eyes (.eo) and shut ones (.es).
import type { Ask, Gift } from './scp1845-lines'

export type Actor = 'fox' | 'tiger' | 'duck' | 'raccoon' | 'bear' | 'crow'
const n = (v: number) => String(Math.round(v * 10) / 10)
const P = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}"${more ? ` ${more}` : ''}/>`
const S = (d: string, c: string, w = 3, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more ? ` ${more}` : ''}/>`
const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${more ? ` ${more}` : ''}/>`
const E = (x: number, y: number, a: number, b: number, f: string, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${more ? ` ${more}` : ''}/>`
const G = (c: string, s: string, o = '') => `<g class="${c}"${o ? ` style="transform-origin:${o}"` : ''}>${s}</g>`
const many = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')
const both = (f: (s: 1 | -1) => string) => f(-1) + f(1)

const INK = '#1c1a17', CREAM = '#f6e8c8', RED = '#b8281f', DEEP = '#861a16', WOOL = '#f3ecdc'
/** Tufts of wool in a row: the edge of every cape. */
const wool = (p: number[][], r = 4) => p.map(([a, b]) => C(a, b, r, WOOL)).join('')
const eye = (x: number, y: number, a: number, b: number, iris: string, r: number) => E(x, y, a, b, iris) + `<g class="pu">${C(x, y, r, INK)}${C(x - r * 0.35, y - r * 0.4, r * 0.32, '#fff')}</g>`
const shut = (x: number, y: number, a: number, w = 2.6) => S(`M${n(x - a)} ${n(y)}q${n(a)} ${n(a * 0.9)} ${n(a * 2)} 0`, INK, w)
const lids = (open: string, closed: string) => G('eo', open) + G('es', closed)

const tigerHead = () => {
  const O = '#dd7f28'
  return G('head', G('ear', both((s) => C(s * 30, -132, 12, O) + C(s * 30, -131, 6.5, INK) + C(s * 29, -127, 3.5, CREAM)), '0 -118px')
      + P('M-42 -106Q-44 -138 0 -138Q44 -138 42 -106Q48 -88 34 -82Q20 -68 0 -68Q-20 -68 -34 -82Q-48 -88 -42 -106z', O)
      + both((s) => P(`M${s * 46} -96L${s * 30} -104L${s * 24} -78Q${s * 34} -76 ${s * 48} -80L${s * 41} -86L${s * 50} -90z`, CREAM) + E(s * 17, -113, 10, 6, CREAM) + S(`M${s * 43} -108l${-s * 9} 0M${s * 41} -119l${-s * 9} 2`, INK, 4.4))
      + S('M0 -136v11M-9 -135l2 9M9 -135l-2 9', INK, 4.6)
      + E(0, -86, 20, 14, CREAM) + P('M-8 -98H8Q7 -89 0 -88Q-7 -89 -8 -98z', '#a34d3c') + S('M0 -88v5M-10 -81q5 5 10 -2q5 7 10 2', INK, 2.6)
      + lids(both((s) => eye(s * 18, -106, 8, 7, '#f3c24a', 4)), both((s) => shut(s * 18, -106, 8)))
      + S('M-24 -87l-15 -2M-24 -83l-14 3M24 -87l15 -2M24 -83l14 3', '#fff8e6', 1.6) + G('tongue', P('M-6 -80q6 5 12 0v9q-6 7 -12 0z', '#d8626a')), '0 -78px')
}
const tiger = () => {
  const O = '#dd7f28', D = '#b85f18'
  return G('tail', S('M34 -10Q84 -2 74 -44Q70 -62 56 -56', O, 13) + S('M58 -9l5 -11M72 -22l12 -3M73 -40l11 2M66 -56l4 -9', INK, 4.5) + S('M58 -57l-3 1', INK, 12), '40px -10px')
    + P('M-46 0Q-58 -46 -32 -88H32Q58 -46 46 0z', O) + P('M-20 -80Q-26 -30 -15 -4H15Q26 -30 20 -80z', CREAM)
    + both((s) => S(`M${s * 47} -30l${-s * 15} 3M${s * 48} -44l${-s * 17} 2M${s * 44} -58l${-s * 15} 0M${s * 39} -71l${-s * 11} -3`, INK, 5))
    + both((s) => P(`M${s * 8} -34Q${s * 5} -6 ${s * 5} 0H${s * 31}Q${s * 33} -14 ${s * 28} -38z`, D) + E(s * 19, -4, 16, 8, O) + S(`M${s * 14} -3v-5M${s * 24} -3v-5`, INK, 2.2) + S(`M${s * 30} -18l${-s * 11} 1M${s * 29} -28l${-s * 10} 1`, INK, 4))
    + tigerHead()
}
const bear = () => {
  const B = '#2f2826', H = '#463b36', M = '#b07a48'
  return P('M-54 0Q-68 -58 -36 -98H36Q68 -58 54 0z', B) + P('M-30 -2Q-40 -52 -20 -80H20Q40 -52 30 -2z', H) + P('M-15 -84Q0 -74 15 -84L0 -66z', M)
    + both((s) => E(s * 33, -7, 22, 13, B) + E(s * 34, -7, 12, 8, '#6a5449') + many(3, (i) => C(s * (27 + i * 7), -17 + Math.abs(i - 1) * 2, 2.6, '#6a5449')))
    + G('arm', both((s) => P(`M${s * 42} -88Q${s * 64} -60 ${s * 40} -36Q${s * 30} -30 ${s * 24} -40Q${s * 40} -58 ${s * 32} -84z`, '#231d1c') + S(`M${s * 27} -37l${-s * 4} 6M${s * 33} -34l${-s * 2} 7M${s * 39} -35l0 7`, CREAM, 2.4)), '0 -80px')
    + G('head', G('ear', both((s) => C(s * 31, -137, 12, B) + C(s * 31, -136, 6, '#7a5a48')), '0 -120px')
      + P('M-40 -112Q-38 -146 0 -146Q38 -146 40 -112Q40 -84 0 -82Q-40 -84 -40 -112z', B) + E(0, -101, 20, 15, M) + E(0, -110, 8, 5.4, INK) + C(-2, -112, 1.6, '#fff') + S('M0 -104v5M-9 -97q5 4 9 -2q4 6 9 2', INK, 2.6)
      + lids(both((s) => eye(s * 17, -119, 5.4, 5.6, '#e9dcc4', 3.6)), both((s) => shut(s * 17, -119, 6, 0) + S(`M${s * 17 - 6} -119q6 5 12 0`, '#d8c3a4', 2.6)))
      + both((s) => S(`M${s * 11} -129q${s * 6} -4 ${s * 12} 0`, '#8a6a52', 3)) + G('tongue', P('M-6 -96q6 5 12 0v9q-6 7 -12 0z', '#d8626a')), '0 -86px')
}
const raccoon = () => {
  const A = '#8f918b', D = '#5f625e', L = '#d9d8cc'
  return G('tail', S('M14 -8Q46 -4 42 -36', A, 15) + S('M27 -13l3 9M38 -20l9 5M36 -33l13 0', INK, 5) + S('M42 -37v-1', INK, 14), '14px -8px')
    + P('M-20 0Q-30 -32 -15 -52H15Q30 -32 20 0z', A) + E(0, -23, 13, 21, L) + both((s) => E(s * 11, -2, 10, 5, D))
    + G('head', G('ear', both((s) => P(`M${s * 11} -80L${s * 27} -93L${s * 27} -70z`, D) + P(`M${s * 16} -79L${s * 24} -87L${s * 24} -73z`, L)), '0 -72px')
      + P('M-28 -64Q-24 -86 0 -86Q24 -86 28 -64Q18 -46 0 -45Q-18 -46 -28 -64z', A) + P('M-28 -64Q-14 -76 0 -66Q14 -76 28 -64Q20 -52 6 -58H-6Q-20 -52 -28 -64z', INK)
      + both((s) => S(`M${s * 5} -74q${s * 9} -5 ${s * 17} 1`, L, 4)) + E(0, -53, 9, 7, L) + E(0, -57, 4, 3, INK)
      + lids(both((s) => eye(s * 12, -64, 4.6, 4.6, '#fff5dc', 2.9)), both((s) => S(`M${s * 12 - 5} -64q5 4 10 0`, '#fff5dc', 2.4))) + G('tongue', P('M-4 -50q4 3 8 0v6q-4 5 -8 0z', '#d8626a'))
      // the quill he writes with waits behind the ear
      + S('M18 -72L36 -104', '#fff', 2.2) + P('M24 -84Q24 -104 40 -112Q42 -96 30 -84z', '#fff') + S('M27 -88L37 -106', '#b9b4a4', 1.4), '0 -52px')
    + G('arm', both((s) => S(`M${s * 17} -42Q${s * 24} -28 ${s * 8} -27`, D, 7.5) + C(s * 7, -27, 4.6, INK)), '0 -42px')
}
/** He looks to the right; the page turns him round when it has to. */
const duck = () => {
  const V = '#1f6b4a'
  return both((s) => S(`M${s * 8 - 2} -16v13`, '#e88a1f', 4.4) + P(`M${s * 8 - 8} 0l6 -6l12 6z`, '#e88a1f'))
    + G('tail', P('M-24 -36L-48 -46L-37 -30z', '#efe7d4') + S('M-33 -43q-7 -10 2 -13', INK, 3.4), '-24px -34px')
    + P('M-32 -36Q-26 -10 4 -10Q30 -12 28 -38Q26 -54 8 -52Q-12 -50 -32 -36z', '#a9a79b') + P('M12 -52Q32 -50 29 -34Q26 -15 8 -11Q16 -30 12 -52z', '#7b4327')
    + G('head', P('M10 -52Q8 -66 13 -76Q18 -88 30 -86Q43 -83 40 -70Q36 -60 28 -50z', V) + S('M10 -54q9 5 19 0', '#fff', 4.4) + P('M14 -80q8 -8 18 -5q-10 1 -14 9z', '#3c9468')
      + G('bill', P('M38 -76Q50 -76 58 -69Q48 -64 37 -67z', '#f0b32c') + S('M40 -70h13', '#a86c10', 1.8)) + G('dab', E(56, -70, 6, 4.4, '#c79a68') + C(53, -73, 3, '#dcb688'))
      + lids(eye(30, -77, 4.4, 4.6, '#fff5dc', 2.9), S('M26 -77q4 4 8 0', '#fff5dc', 2.4)) + S('M25 -84l9 1', '#0f4630', 2.6), '18px -52px')
}
/** Looks to the right too. */
const crow = () => {
  const B = '#22242d', H = '#3d4356'
  return S('M-4 -16v13M7 -16v13', '#5a5247', 3.6) + S('M-11 0h12M1 0h13M-4 -3l5 3M7 -3l6 3', '#5a5247', 3)
    + G('tail', P('M-24 -30L-56 -18L-50 -11L-20 -18z', B) + S('M-26 -24L-48 -15', H, 2), '-22px -24px')
    + P('M-30 -32Q-22 -12 4 -14Q26 -18 26 -40Q24 -56 8 -56Q-12 -54 -30 -32z', B)
    + G('wing', P('M10 -46Q-14 -48 -46 -16Q-20 -14 -2 -22Q12 -30 10 -46z', H) + S('M2 -38Q-14 -32 -32 -20M4 -31Q-8 -26 -18 -20', B, 2.4), '6px -42px')
    + G('head', P('M8 -54Q4 -78 24 -80Q42 -80 41 -64Q40 -52 26 -48z', B) + P('M39 -72Q58 -70 66 -58Q50 -56 38 -61z', '#14151b') + S('M41 -64q10 0 18 5', '#565d73', 1.8) + S('M12 -72l-5 -5M15 -77l-3 -6', B, 4) + S('M18 -76q8 -3 15 0', H, 2.6)
      + lids(eye(30, -68, 4.6, 4.8, '#f2e6c6', 3), S('M26 -68q4 4 8 0', '#f2e6c6', 2.4)), '18px -52px')
}
/** The tub, from the middle. .top is the ice cream, .drip what the warm air does to it. */
export const TUB = `<svg viewBox="-24 -34 48 56" aria-hidden="true" focusable="false">${S('M-17 -9Q-15 -31 0 -31Q15 -31 17 -9', '#e9eef0', 2.6)}${G('top', C(-7, -14, 9.5, '#bd8c5b') + C(8, -14, 9, '#a97747') + C(0, -20, 9.5, '#cfa273') + C(-3, -23, 2.6, '#e6c79f') + C(9, -17, 2.4, '#5b3a22') + C(-10, -11, 2, '#5b3a22'))}${G('low', E(0, -11, 14, 4, '#5b3a22') + E(1, -10, 11, 2.8, '#bd8c5b'))}${G('none', E(0, -11, 14, 4, '#4a3526'))}${P('M-18 -12H18L14 19Q0 23 -14 19z', '#f3e6cb')}${P('M-16.500 1H16.500L15.200 11H-15.200z', '#6b4226')}${E(-1, 6, 4.4, 3.2, '#f3e6cb', 'transform="rotate(-28 -1 6)"')}${S('M-4 8q3 -1 6 -4', '#6b4226', 1.4)}${P('M-20 -14H20V-9H-20z', '#fff8e6')}${G('drip', P('M-15 -11H-6Q-6 -3 -8 -3Q-10 -3 -10 -7Q-12 -8 -13 -1Q-16 -1 -15 -11zM5 -11H13Q13 2 10 2Q8 2 8 -5Q6 -5 5 -11z', '#cfa273'))}</svg>`

const fern = (x: number, y: number, s: number, c: string) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${many(7, (i) => { const a = (i - 3) * 0.38, r = 62 - Math.abs(i - 3) * 6, X = Math.sin(a) * r, Y = -Math.cos(a) * r; return S(`M0 0Q${n(X * 0.3)} ${n(Y * 0.8)} ${n(X)} ${n(Y)}`, c, 3) + many(5, (q) => { const f = 0.35 + q * 0.13; return S(`M${n(X * f)} ${n(Y * f)}l${n(-9 + q)} ${n(-4)}M${n(X * f)} ${n(Y * f)}l${n(9 - q)} -4`, c, 3.4) }) })}</g>`
const sheep = (x: number, y: number, s: number) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${S('M-18 -14v13M-8 -14v13M10 -14v13M18 -14v13', '#3a3029', 5)}${P('M-6 -46Q26 -50 28 -28Q28 -12 6 -12H-6z', '#e8c9a8')}${[[-26, -34], [-18, -46], [-6, -48], [-26, -22], [-12, -16], [-2, -26], [-14, -32], [-2, -38]].map(([a, b]) => C(a, b, 12, WOOL)).join('')}${E(-40, -42, 9, 13, '#3a3029', 'transform="rotate(24 -40 -42)"')}${E(-30, -49, 8, 3.6, '#3a3029')}${C(-41, -45, 2.4, '#f6e8c8')}</g>`
const pigeon = (x: number, y: number, s: number, f = 1) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s * f)} ${n(s)})">${S('M-2 -5v5M4 -5v5', '#c4553f', 2.4)}${P('M-28 -10Q-10 -26 8 -24Q18 -16 8 -6Q-6 -2 -28 -10z', '#8f9db0')}${P('M-24 -11Q-8 -19 4 -14Q-6 -7 -24 -11z', '#5d6a80')}${P('M4 -20Q4 -34 13 -35Q21 -33 18 -24Q15 -16 8 -14z', '#5a7a78')}${P('M19 -30l8 3l-8 2z', '#3a3029')}${C(14, -29, 1.8, '#f39a3d')}</g>`


const O = '#d9531e', OD = '#a93a12', PALE = '#fff6e2'
/** The king, small, at his keyboard: he sits, and looks up to the right, where the screen is. */
const fox = () => G('tail', P('M-22 -6Q-62 6 -72 -30Q-76 -58 -54 -72Q-58 -50 -48 -38Q-38 -26 -20 -26z', O) + P('M-72 -34Q-75 -58 -54 -72Q-58 -56 -52 -44Q-62 -46 -72 -34z', PALE), '-22px -14px')
  + P('M-30 0Q-40 -34 -20 -58Q-6 -74 10 -72Q22 -64 21 -46Q18 -20 24 0z', O) + P('M10 -72Q24 -62 21 -44Q18 -30 15 -24Q8 -44 8 -70z', PALE) + P('M6 -24L12 0H26Q26 -8 20 -10L18 -34z', OD) + P('M10 -7H27Q30 0 26 1H11z', INK)
  + E(-12, -17, 20, 18, O) + S('M-28 -28Q-12 -44 5 -26', OD, 2.6) + P('M-22 -6H10Q15 -1 10 1H-24z', INK)
  + P('M16 -70Q-6 -80 -24 -58Q-44 -32 -48 2Q-30 12 -14 5Q-16 -28 18 -56z', RED) + P('M-24 -58Q-44 -32 -48 2Q-40 6 -33 7Q-30 -28 -10 -56Q-2 -66 4 -72Q-12 -72 -24 -58z', DEEP) + wool([[-47, 3], [-39, 7], [-30, 8], [-21, 7], [-14, 4]], 4.8) + wool([[-4, -72], [3, -68], [10, -64], [17, -60], [22, -54]], 4.8)
  + G('arm', S('M12 -48Q28 -28 46 -38', O, 8.5) + S('M42 -37L51 -36', INK, 8), '12px -48px') + G('arm', S('M8 -46Q26 -22 52 -34', OD, 8.5) + S('M48 -33L57 -32', INK, 8), '8px -46px')
  + G('head', G('ear', P('M20 -104L31 -132L38 -102z', OD), '28px -102px') + P('M-6 -86Q-4 -108 20 -110Q38 -110 47 -98L68 -88Q72 -85 68 -81L46 -73Q30 -64 12 -68Q-4 -72 -6 -86z', O)
    + P('M68 -81L46 -73Q30 -64 12 -68Q2 -70 -3 -76Q12 -76 22 -84Q36 -92 52 -86Q62 -84 68 -81z', PALE) + C(68, -86, 4.4, INK) + S('M62 -80Q52 -74 44 -76', INK, 2.4)
    + G('ear', P('M-3 -98L4 -131L25 -108z', O) + P('M3 -106L6 -123L17 -110z', INK), '10px -102px')
    + lids(E(33, -95, 5, 5.2, '#f6d264') + C(34.5, -96, 3.2, INK) + C(33.4, -97.2, 1, '#fff'), S('M28 -95q5 5 10 0', INK, 2.6)) + S('M28 -104q6 -3 12 0', OD, 2.6), '10px -72px')

/** Lying down, with his head up. */
const tigerLie = () => { const T = '#dd7f28', D = '#b85f18'
  return G('tail', S('M78 -12Q112 -8 104 -38Q98 -52 86 -46', T, 13) + S('M92 -14l2 -10M103 -28l-11 -1M100 -46l-6 7', INK, 4.5) + S('M87 -46h-2', INK, 12), '80px -10px')
    + P('M-60 0Q-72 -52 -20 -62Q30 -70 66 -54Q92 -38 88 0z', T) + S('M2 -64l4 18M22 -66l3 20M42 -62l0 19M60 -54l-5 17M76 -40l-11 11M84 -22l-13 4', INK, 5.5)
    + P('M34 0Q36 -34 62 -34Q90 -32 88 0z', D) + E(48, -5, 24, 9, T) + S('M38 -4v-6M50 -3v-6', INK, 2.4)
    + E(-48, -6, 24, 10, T) + E(-4, -6, 24, 10, T) + S('M-58 -4v-6M-47 -3v-6M-13 -4v-6M-2 -3v-6', INK, 2.4) + `<g transform="translate(-26 52) scale(.94)">${tigerHead()}</g>` }

interface Body { w: number; h: number; grip: [number, number]; faces?: 1; draw: () => string }
export const BODY: Record<Actor, Body> = {
  fox: { w: 144, h: 134, grip: [40, 0], draw: fox },
  tiger: { w: 200, h: 146, grip: [0, -44], draw: () => G('up', tiger()) + G('down', tigerLie()) },
  duck: { w: 84, h: 90, grip: [0, 0], faces: 1, draw: duck },
  raccoon: { w: 72, h: 112, grip: [0, -20], draw: raccoon },
  bear: { w: 118, h: 150, grip: [0, -30], draw: bear },
  crow: { w: 90, h: 86, grip: [0, 0], faces: 1, draw: crow },
}
const svg = (w: number, h: number, s: string) => `<svg viewBox="${n(-w / 2)} ${n(-h)} ${n(w)} ${n(h)}" aria-hidden="true" focusable="false"><g class="turn"><g class="all">${s}</g></g></svg>`
export const figure = (id: Actor) => svg(BODY[id].w, BODY[id].h, BODY[id].draw())

// ------------------------------------------------ what comes into the forest
const bough = (y: number, w: number, h: number, c: string) => P(`M0 ${y - h}Q${n(w * 0.4)} ${n(y - h * 0.3)} ${w} ${y}Q${n(w * 0.74)} ${y - 5} ${n(w * 0.6)} ${y + 5}Q${n(w * 0.34)} ${y - 4} 0 ${y + 8}Q${n(-w * 0.34)} ${y - 4} ${n(-w * 0.6)} ${y + 5}Q${n(-w * 0.74)} ${y - 5} ${-w} ${y}Q${n(-w * 0.4)} ${n(y - h * 0.3)} 0 ${y - h}z`, c)
export const TREE_BOX = { w: 200, h: 270 }
export const TREE = `<svg viewBox="-100 -270 200 270" aria-hidden="true" focusable="false">${P('M-10 -40H10L13 0H-13z', '#5a3c22')}${P('M-26 -6H26V2H-26z', '#6f4a28')}${bough(-36, 92, 100, '#1d5a3c')}${bough(-88, 76, 90, '#24694a')}${bough(-138, 58, 80, '#1d5a3c')}${bough(-186, 40, 70, '#2a7552')}</svg>`
/** Where the lamps hang, in the box of the tree. */
export const LAMPS: [number, number][] = [[0, -246], [-20, -204], [22, -196], [-6, -172], [-40, -152], [36, -146], [4, -124], [-56, -102], [54, -98], [-22, -88], [24, -74], [-72, -52], [72, -50], [-36, -40], [40, -38], [2, -34]]
const hay = many(9, (i) => S(`M${-34 + i * 8} -34l${(i % 3) * 5 - 5} -${9 + (i % 4) * 3}`, '#e7c05a', 3))
const crib = S('M-34 -4L18 -34M34 -4L-18 -34M-26 -4L-26 -30M26 -4L26 -30', '#6f4a28', 6) + hay + P('M-44 -36H44L34 -14H-34z', '#8a5f35') + S('M-40 -28H40M-37 -20H37', '#6f4a28', 2.4)
export const MANGER = `<svg viewBox="-60 -60 150 62" aria-hidden="true" focusable="false">${crib}${P('M52 -20Q68 -28 84 -20L82 0H54z', '#7f6a4c')}${P('M54 -21Q58 -36 68 -28Q78 -38 83 -20z', '#efe4cc')}${P('M58 -22Q64 -30 70 -24L72 -4H60z', '#3f6f8f')}${S('M53 -12H83M54 -6H83', '#5d4c34', 2)}</svg>`

// ------------------------------------------------ the drawings, in ochre: one colour, one brush, whatever the answer will be
const b = (d: string, w = 6) => `<path d="${d}" stroke-width="${w}"/>`, f = (d: string) => `<path class="fl" d="${d}"/>`
const DRAW: Record<Ask | Gift, string> = {
  beans: f('M22 34Q34 12 52 24Q60 42 42 52Q24 54 22 34z') + f('M54 62Q64 38 84 50Q92 70 72 80Q54 82 54 62z') + f('M14 76Q20 56 38 64Q48 80 32 90Q16 92 14 76z') + '<path class="cut" d="M27 45Q38 38 50 27M59 74Q70 66 84 54M19 84Q28 78 40 68" stroke-width="4"/>',
  plant: b('M50 92Q48 58 52 20') + f('M50 66Q26 70 14 50Q38 40 50 60z') + f('M51 62Q74 64 88 44Q64 36 51 56z') + f('M51 42Q34 42 24 22Q46 20 51 38z') + f('M52 38Q68 36 76 16Q56 14 52 32z') + f('M44 74a6 6 0 1 0 .1 0zM58 72a6 6 0 1 0 .1 0zM57 48a5 5 0 1 0 .1 0z') + b('M26 93Q50 86 76 93', 5),
  ice: b('M24 52H78L70 90Q50 95 32 90z') + f('M26 46Q22 28 38 28Q40 12 54 16Q68 14 66 30Q80 32 76 46z') + b('M70 24L86 8', 5) + b('M36 68H66', 4),
  tree: f('M50 8L70 34H60L80 60H66L88 82H12L34 60H20L40 34H30z') + b('M50 82V95', 7),
  life: b('M8 40L50 12L92 40') + b('M18 36V92M82 36V92', 5) + f('M32 46a7 7 0 1 0 .1 0zM22 92Q24 60 33 62Q44 62 44 92z') + f('M68 44a7 7 0 1 0 .1 0zM58 92Q58 58 68 60Q79 60 79 92z') + b('M46 78H56M46 78L55 92M56 78L47 92', 4),
  manger: b('M20 50H80L70 74H30z') + b('M32 74L62 94M68 74L38 94', 6) + b('M28 46l-6 -14M38 46l-2 -18M48 46l2 -20M58 46l5 -17M68 46l9 -13', 4.6),
  crown: f('M16 80L10 32L32 52L50 18L68 52L90 32L84 80z') + '<path class="cut" d="M20 68H80M50 40a5 5 0 1 0 .1 0M30 58a3 3 0 1 0 .1 0M70 58a3 3 0 1 0 .1 0" stroke-width="4"/>' + b('M16 88H84', 5),
  plow: b('M8 24Q24 28 36 48L56 70') + b('M20 14Q34 24 46 44', 5) + b('M36 50L92 38', 6) + f('M44 58L66 66Q60 86 30 90Q46 78 44 58z') + b('M10 94H88', 4),
  stone: f('M12 88Q4 54 24 34Q36 12 60 16Q86 22 90 54Q96 80 88 88z') + '<path class="cut" d="M36 78V38H62V60H78V78" stroke-width="4.5" stroke-dasharray="9 6"/>',
  tractor: b('M70 46a22 22 0 1 0 .1 0M70 60a8 8 0 1 0 .1 0', 6) + b('M22 66a12 12 0 1 0 .1 0', 6) + f('M10 46H46V66H34Q22 54 10 64z') + b('M46 48V18H74V42', 5) + b('M20 46V28', 5),
  meet: f('M66 20a10 10 0 1 0 .1 0M52 92Q52 44 67 44Q84 44 84 92z') + f('M12 92Q10 70 22 66L18 54L26 60L32 54L33 63L42 68L33 74Q36 82 34 92z') + b('M41 60L50 52', 4),
  letter: b('M10 28H90V78H10z') + b('M12 30L50 60L88 30', 5) + f('M50 54a10 10 0 1 0 .1 0z'),
  wool: f('M20 60Q8 48 22 38Q22 22 40 26Q52 12 64 26Q82 22 82 40Q94 52 80 62Q82 80 62 78Q50 90 38 78Q20 80 20 60z') + '<path class="cut" d="M34 52a8 8 0 1 1 10 8M58 46a8 8 0 1 1 8 10M46 72a6 6 0 1 1 8 2" stroke-width="4"/>',
  fruit: f('M34 46Q12 44 16 68Q22 90 40 86Q58 88 60 68Q62 44 34 46z') + b('M36 46Q36 32 46 26', 5) + f('M72 34a9 9 0 1 0 .1 0M84 52a9 9 0 1 0 .1 0M70 60a9 9 0 1 0 .1 0') + b('M74 36Q74 22 62 16', 4),
  wood: b('M20 34H80M20 34L26 84M80 34L74 84M30 60H70', 7) + b('M38 34Q40 14 50 14Q60 14 62 34', 5) + f('M50 44a5 5 0 1 0 .1 0z'),
}
export const ochre = (id: Ask | Gift) => `<svg class="oc" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${DRAW[id]}</svg>`

// ------------------------------------------------ the place
export interface Lay { W: number; H: number; k: number; tall: boolean; base: number; mon: { x: number; y: number; w: number; h: number }; wall: { x: number; y: number; w: number; h: number }; at: Record<Actor | 'tree' | 'manger' | 'tub', [number, number]>; tree: number; manger: number }
export const lay = (W: number, H: number): Lay => {
  const tall = W < 820 || W / H < 1.1, k = tall ? Math.min(W / 392, H / 664, 1.8) * 0.76 : Math.min(W / 1440, H / 900) * 1.3, p = (a: number, c: number): [number, number] => [W * a, H * c]
  if (tall) {
    const base = H * 0.612, fx = W * 0.2, wy = H * 0.686
    return { W, H, k, tall, base, mon: { x: 12, y: H * 0.28, w: W - 24, h: H * 0.178 }, wall: { x: 0, y: wy, w: W, h: H - wy }, tree: Math.min(H * 0.17, W * 0.34), manger: W * 0.2,
      at: { fox: [fx, base], tub: [fx + 62 * k, base + 16 * k], tiger: p(0.52, 0.668), duck: p(0.76, 0.672), raccoon: p(0.3, 0.682), bear: p(0.7, 0.62), crow: p(0.56, 0.62), tree: p(0.86, 0.622), manger: p(0.635, 0.586) } }
  }
  const base = H * 0.7, fx = W * 0.475
  return { W, H, k, tall, base, mon: { x: W * 0.54, y: H * 0.15, w: Math.min(W * 0.33, 620), h: H * 0.25 }, wall: { x: W * 0.035, y: H * 0.46, w: W * 0.335, h: H * 0.5 }, tree: H * 0.36, manger: 124 * k,
    at: { fox: [fx, base], tub: [fx + 62 * k, base + 20 * k], tiger: p(0.72, 0.87), duck: p(0.6, 0.89), raccoon: p(0.415, 0.94), bear: p(0.82, 0.8), crow: p(0.7, 0.78), tree: p(0.915, 0.79), manger: p(0.775, 0.72) } }
}

/** The keyboard, on a low plank beside his paws; the box is 70 wide. */
export const KEYS = `<svg viewBox="-35 -14 70 50" aria-hidden="true" focusable="false">${P('M-34 4H34V11H-34z', '#7a5432')}${P('M-28 11H-20V36H-28zM20 11H28V36H20z', '#5a3c22')}${P('M-28 -6H26L31 5H-32z', '#e9e3d2')}${many(3, (r) => many(8, (i) => `<rect class="kk" x="${n(-26 - r * 1.2 + i * (6.3 + r * 0.25))}" y="${n(-4.6 + r * 3)}" width="4.800" height="2.100" rx=".5" fill="#5b574d"/>`))}</svg>`

const smear = (x: number, y: number, r: number, i: number) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${(i * 47) % 40 - 20})">${S(`M${n(-r)} ${n(-r * 0.2)}Q0 ${n(-r * 0.7)} ${n(r * 0.9)} ${n(-r * 0.1)}M${n(-r * 0.8)} ${n(r * 0.25)}Q${n(r * 0.1)} ${n(-r * 0.2)} ${n(r)} ${n(r * 0.3)}`, '#a5391c', r * 0.36, 'opacity=".13"')}</g>`
export const smears = (l: Lay, at: [number, number, number][]) => `<svg viewBox="0 0 ${n(l.W)} ${n(l.H)}" width="${n(l.W)}" height="${n(l.H)}" aria-hidden="true" focusable="false">${at.map(([x, y, r], i) => smear(x, y, r, i + 1)).join('')}</svg>`

/** Everything that stays still: the trees, the glass over them, the clay bank, the den with its canvas, the posts of the screen. */
export const forest = (l: Lay) => {
  const { W, H, k, tall, base, mon } = l, hz = base - 60 * k, [fx] = l.at.fox
  const trunk = (x: number, w: number, c: string, d: string) => P(`M${n(x - w / 2)} -10H${n(x + w / 2)}Q${n(x + w * 0.46)} ${n(hz * 0.7)} ${n(x + w * 0.86)} ${n(hz + 14 * k)}H${n(x - w * 0.86)}Q${n(x - w * 0.46)} ${n(hz * 0.7)} ${n(x - w / 2)} -10z`, c) + S(`M${n(x - w * 0.2)} 0V${n(hz * 0.5)}M${n(x + w * 0.16)} ${n(hz * 0.24)}V${n(hz * 0.9)}`, d, 3 * k)
  const m = tall ? 9 : 17, far = many(m, (i) => { const x = ((i + 0.35 + ((i * 7) % 5) * 0.09) / m) * W, w = (13 + ((i * 5) % 4) * 5) * k; return P(`M${n(x)} 0h${n(w)}l${n(w * 0.12)} ${n(hz + 8)}h${n(-w * 1.24)}z`, i % 2 ? '#5f8a5a' : '#4e7a53') })
  // the bank: on a wide screen it is the whole left side, on a phone the ground at the bottom
  const den = (x: number, y: number, s: number) => P(`M${n(x - 66 * s)} ${n(y)}Q${n(x - 74 * s)} ${n(y - 104 * s)} ${n(x)} ${n(y - 108 * s)}Q${n(x + 60 * s)} ${n(y - 100 * s)} ${n(x + 58 * s)} ${n(y)}z`, '#2a1c12') + P(`M${n(x - 62 * s)} ${n(y - 96 * s)}Q${n(x)} ${n(y - 134 * s)} ${n(x + 58 * s)} ${n(y - 92 * s)}Q${n(x + 62 * s)} ${n(y - 76 * s)} ${n(x + 48 * s)} ${n(y - 78 * s)}Q${n(x)} ${n(y - 104 * s)} ${n(x - 54 * s)} ${n(y - 76 * s)}z`, '#8c8a68') + S(`M${n(x - 40 * s)} ${n(y - 90 * s)}V${n(y - 74 * s)}M${n(x + 36 * s)} ${n(y - 90 * s)}V${n(y - 72 * s)}`, '#5f5d45', 3 * s) + P(`M${n(x - 60 * s)} ${n(y - 92 * s)}Q${n(x - 40 * s)} ${n(y - 96 * s)} ${n(x - 34 * s)} ${n(y - 88 * s)}Q${n(x - 42 * s)} ${n(y - 40 * s)} ${n(x - 36 * s)} ${n(y - 4 * s)}Q${n(x - 54 * s)} ${n(y + 4 * s)} ${n(x - 74 * s)} ${n(y - 2 * s)}Q${n(x - 72 * s)} ${n(y - 60 * s)} ${n(x - 60 * s)} ${n(y - 92 * s)}z`, '#a3a07c') + S(`M${n(x - 54 * s)} ${n(y - 82 * s)}Q${n(x - 62 * s)} ${n(y - 40 * s)} ${n(x - 58 * s)} ${n(y - 6 * s)}`, '#7d7a5b', 2.6 * s)
  const bank = tall
    ? P(`M0 ${n(base - 62 * k)}Q${n(W * 0.16)} ${n(base - 150 * k)} ${n(W * 0.36)} ${n(base - 40 * k)}L${n(W * 0.4)} ${n(base + 8 * k)}H0z`, '#c79a66') + den(fx - 22 * k, base + 4 * k, k * 0.8)
    : P(`M0 ${n(H * 0.085)}Q${n(W * 0.2)} ${n(H * 0.04)} ${n(W * 0.36)} ${n(H * 0.13)}Q${n(W * 0.43)} ${n(H * 0.22)} ${n(W * 0.455)} ${n(base - 150 * k)}Q${n(W * 0.5)} ${n(base - 60 * k)} ${n(W * 0.488)} ${n(base + 10 * k)}Q${n(W * 0.42)} ${n(H * 0.86)} ${n(W * 0.4)} ${n(H)}H0z`, '#e3c190') + P(`M${n(W * 0.36)} ${n(H * 0.13)}Q${n(W * 0.43)} ${n(H * 0.22)} ${n(W * 0.455)} ${n(base - 150 * k)}Q${n(W * 0.5)} ${n(base - 60 * k)} ${n(W * 0.488)} ${n(base + 10 * k)}Q${n(W * 0.42)} ${n(H * 0.86)} ${n(W * 0.4)} ${n(H)}H${n(W * 0.375)}Q${n(W * 0.42)} ${n(H * 0.5)} ${n(W * 0.36)} ${n(H * 0.13)}z`, '#c79a66')
      + den(fx - 34 * k, base + 6 * k, k * 1.36)
      + many(9, (i) => S(`M${n(W * (0.02 + i * 0.042))} ${n(H * (0.075 + Math.abs(i - 4) * 0.004))}q-4 -14 2 -22M${n(W * (0.028 + i * 0.042))} ${n(H * 0.08)}q4 -12 10 -18`, '#3f6d3c', 3.4))
  const front = tall ? P(`M0 ${n(l.wall.y)}Q${n(W * 0.2)} ${n(l.wall.y - 10 * k)} ${n(W * 0.46)} ${n(l.wall.y + 2 * k)}T${n(W)} ${n(l.wall.y - 4 * k)}V${n(H)}H0z`, '#e3c190') + S(`M0 ${n(l.wall.y)}Q${n(W * 0.2)} ${n(l.wall.y - 10 * k)} ${n(W * 0.46)} ${n(l.wall.y + 2 * k)}T${n(W)} ${n(l.wall.y - 4 * k)}`, '#4c7a43', 8 * k) : ''
  const posts = tall ? '' : S(`M${n(mon.x + mon.w * 0.14)} ${n(mon.y + mon.h - 4)}V${n(base + 6 * k)}M${n(mon.x + mon.w * 0.86)} ${n(mon.y + mon.h - 4)}V${n(base - 14 * k)}`, '#3a2c20', 8 * k)
  // panes of glass and one row of lamps: the sky of a habitat closed on every side
  const roof = `<g opacity=".34">${S(`M0 ${n(hz * 0.1)}H${n(W)}${many(tall ? 5 : 9, (i) => { const q = (i + 0.5) / (tall ? 5 : 9); return `M${n(W * q)} -4L${n(W * (0.5 + (q - 0.5) * 0.86))} ${n(hz * 0.3)}` })}M0 ${n(hz * 0.3)}H${n(W)}`, '#dfe9d6', 2.4)}</g>`
  return `<svg viewBox="0 0 ${n(W)} ${n(H)}" width="${n(W)}" height="${n(H)}" aria-hidden="true" focusable="false"><defs><linearGradient id="ak-air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9a72"/><stop offset=".55" stop-color="#9db560"/><stop offset="1" stop-color="#ecc765"/></linearGradient><linearGradient id="ak-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c9a48"/><stop offset=".45" stop-color="#4c7a43"/><stop offset="1" stop-color="#24523a"/></linearGradient><filter id="ak-brush" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="5"/></filter></defs>
  <rect width="${n(W)}" height="${n(hz + 30)}" fill="url(#ak-air)"/>${far}${P(`M0 0H${n(W)}V${n(hz * 0.3)}Q${n(W * 0.86)} ${n(hz * 0.46)} ${n(W * 0.74)} ${n(hz * 0.2)}Q${n(W * 0.6)} ${n(hz * 0.3)} ${n(W * 0.5)} ${n(hz * 0.14)}Q${n(W * 0.36)} ${n(hz * 0.4)} ${n(W * 0.24)} ${n(hz * 0.2)}Q${n(W * 0.1)} ${n(hz * 0.5)} 0 ${n(hz * 0.3)}z`, '#2c5a43', 'opacity=".9"')}${roof}
  ${trunk(W * (tall ? 0.03 : 0.52), 34 * k, '#2d5442', '#224336')}${trunk(W * (tall ? 0.97 : 0.985), 50 * k, '#24473a', '#1a352c')}${tall ? '' : trunk(W * 0.88, 30 * k, '#2d5442', '#224336')}
  ${tall ? P(`M0 0H${n(W)}V${n(mon.y + mon.h * 0.4)}Q${n(W * 0.5)} ${n(mon.y + mon.h)} 0 ${n(mon.y + mon.h * 0.5)}z`, '#183a2e') : ''}
  ${P(`M0 ${n(hz)}Q${n(W * 0.25)} ${n(hz - 14 * k)} ${n(W * 0.5)} ${n(hz - 4 * k)}T${n(W)} ${n(hz - 4 * k)}V${n(H)}H0z`, 'url(#ak-floor)')}
  ${many(tall ? 16 : 34, (i) => { const x = ((i * 137) % 100) / 100 * W, y = hz + 20 * k + (((i * 61) % 100) / 100) * (H - hz - 30 * k); return S(`M${n(x)} ${n(y)}l-3 ${n(-8 * k)}M${n(x + 5)} ${n(y)}l1 ${n(-10 * k)}M${n(x + 10)} ${n(y)}l4 ${n(-7 * k)}`, i % 3 ? '#8fae55' : '#2c5b3b', 2.4) })}
  ${tall ? '' : sheep(W * 0.95, hz + 24 * k, k * 0.6) + pigeon(W * 0.69, hz + 26 * k, k * 0.7) + pigeon(W * 0.655, hz + 34 * k, k * 0.7, -1)}
  ${posts}${bank}${front}${fern(W * (tall ? 0.985 : 0.985), (tall ? l.wall.y : H) + 4 * k, k * (tall ? 0.6 : 1.3), '#2c6040')}${tall ? '' : fern(W * 0.56, H + 10 * k, k * 1.1, '#2c6040')}</svg>`
}

/** What lies on the tray and in the suitcase, each on 120 x 100. */
export const THINGS: Record<string, string> = {
  ice: `<g transform="translate(60 60) scale(1.7)">${TUB.replace(/<\/?svg[^>]*>/g, '')}</g>`,
  cape: P('M40 14Q60 24 80 14L106 82Q60 96 14 82z', RED) + P('M40 14L14 82Q24 86 34 87L50 18zM80 14L106 82Q96 86 86 87L70 18z', DEEP) + wool(Array.from({ length: 12 }, (_, i) => [15 + i * 8.2, 83 + Math.sin((i / 11) * Math.PI) * 7]), 5.5) + wool([[40, 14], [47, 18], [54, 20], [61, 20.500], [68, 19.500], [74, 17.500], [80, 14]], 5) + C(60, 25, 4.5, '#e2ab3b'),
  paint: P('M22 46H98L88 86Q60 94 32 86z', '#7a5432') + S('M27 62Q60 70 93 62', '#5a3c22', 3) + E(60, 46, 38, 11, '#5a3c22') + E(60, 47, 33, 8, RED) + E(50, 45, 12, 2.6, '#dc5a48') + S('M72 44L98 10', '#83592f', 5) + S('M72 44l-5 5', DEEP, 9) + P('M84 53q3 14 -1 20q-6 -4 -3 -19z', RED),
  quill: S('M44 74L92 10', '#fff', 3) + P('M54 58Q58 22 98 4Q100 38 66 60z', '#fff') + S('M58 56L92 12M66 44l-1 -16M74 34l1 -15M70 40l15 -1M78 28l13 -2', '#b9b4a4', 1.8) + P('M20 64H52V84Q36 92 20 84z', '#2b3a4a') + E(36, 64, 16, 5, '#48607a') + E(36, 64, 11, 3, '#10161d') + P('M20 72H52V80H20z', '#f3e6cb'),
  spice: many(3, (i) => { const x = 28 + i * 32, c = ['#a5582a', '#2b2622', '#5e3520'][i]; return P(`M${x - 13} 40H${x + 13}V84Q${x} 90 ${x - 13} 84z`, '#dfe6e2') + P(`M${x - 13} ${52 + i * 3}H${x + 13}V84Q${x} 90 ${x - 13} 84z`, c) + `<rect x="${x - 14}" y="28" width="28" height="13" rx="2" fill="#b8281f"/>` + S(`M${x - 8} 46v32`, '#fff', 3, 'opacity=".5"') }),
}
