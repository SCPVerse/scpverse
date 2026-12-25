// The cover of a file without a drawing of its own: an object from its title and subjects, one of eleven
// compositions, one of five ways to spend the class colour. Same file, same cover, always.
import { BY_TAG, BY_WORD, ICONS, PLAIN, type Tone } from '../data/emblems-icons'
import { B, C, dots, G, lines, O, P, PAL, R, S, X, type Emblem, type Ink } from './cover-ink'

export interface Subject {
  id: string
  tags: string[]
  title?: string
}
/** Endings a title may add to a word, and how much of the word must be left. */
const ENDS: [string, number][] = [['', 2], ['s', 3], ['es', 3], ['d', 4], ['ing', 4], ['ed', 4], ['y', 4]]
const word = (w: string, n: number) => {
  for (const [e, least] of ENDS) {
    const hit = w.endsWith(e) && w.length - e.length >= least && BY_WORD.get(w.slice(0, w.length - e.length))
    if (hit) {
      const l = hit.split('|')
      return l[n % l.length]
    }
  }
  return undefined
}

/** Up to two objects: the title speaks first, then the most telling subject. */
export function objects(f: Subject): string[] {
  const n = Number(f.id)
  const got = [...new Set(((f.title ?? '').toLowerCase().match(/[a-z.'-]{2,}/g) ?? []).map((w) => word(w.replace(/^[.'-]+|[.'-]+$/g, '').replace(/['’]s$/, ''), n)).filter((x): x is string => !!x))]
  // "site" and "foundation" are everywhere: any other word tells more
  got.sort((a, b) => Number(a === 'folder') - Number(b === 'folder'))
  for (const [t, l] of BY_TAG) if (got.length < 2 && f.tags.includes(t)) got.push(l[(n + (n >> 3)) % l.length])
  if (!got.length) got.push(PLAIN[n % PLAIN.length])
  return [...new Set(got)].slice(0, 2)
}

/** What happens behind the object, from a second subject. */
const BACK: [string[], (c: string, n: number) => string][] = [
  [['extraterrestrial', 'fifthist'], (c, n) => X(26, (i) => C((i * i * 37 + i * 91 + n) % 400, (i * i * 29 + i * 67 + n * 3) % 430, 2.5 + (i % 3) * 2, c))],
  [['meteorological'], (c) => S('M30 20l-26 70M110 -10l-26 70M190 20l-26 70M270 -10l-26 70M350 20l-26 70M70 130l-26 70M150 110l-26 70M230 130l-26 70M310 110l-26 70M390 130l-26 70M30 240l-26 70M110 220l-26 70M190 240l-26 70M270 220l-26 70M350 240l-26 70M70 340l-26 70M150 330l-26 70M230 340l-26 70M310 330l-26 70M390 340l-26 70', c, 8)],
  [['aquatic', 'liquid'], (c) => X(5, (i) => S(`M${-50 + (i % 2) * 40} ${250 + i * 42}q25 -24 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0`, c, 7 + i * 2))],
  [['temporal', 'loop', 'predictive'], (c) => X(24, (i) => G(`rotate(${i * 15} 200 220)`, S(`M200 ${i % 2 ? 40 : 28}V62`, c, i % 6 ? 7 : 15)))],
  [['extradimensional', 'portal', 'spatial', 'teleportation'], (c) => X(4, (i) => B(`M${18 + i * 30} ${18 + i * 24}H${382 - i * 18}V${422 - i * 14}H${18 + i * 30}z`, c, 11 - i * 2))],
  [['religious', 'light', 'reality-bending', 'k-class-scenario'], (c) => X(14, (i) => G(`rotate(${i * 25.7} 200 220)`, P('M200 220L170 -260H230z', c)))],
  [['cognitohazard', 'visual', 'hallucination', 'compulsion'], (c) => X(5, (i) => O(200, 220, 60 + i * 48, c, 17))],
  [['auditory', 'musical', 'transmission', 'memetic', 'telepathic'], (c) => X(5, (i) => O(30, 420, 90 + i * 72, c, 15))],
  [['antimemetic', 'memory-affecting'], (c) => X(9, (i) => R(((i * 71) % 160) - 40, 20 + i * 48, 190 + ((i * 53) % 130), 22, c))],
  [['document', 'meta', 'language', 'infohazard', 'media'], (c) => X(13, (i) => R(26, 20 + i * 33, 348 - ((i * 97) % 150), 12, c))],
  [['computer', 'electronic', 'online', 'game'], (c) => X(30, (i) => R(((i * 7) % 10) * 40, Math.floor(((i * 11) % 44) / 4) * 40, 40, 40, i % 3 ? 'none' : c))],
  [['subterranean', 'historical'], (c) => X(5, (i) => P(`M0 ${120 + i * 70}Q100 ${96 + i * 70 + (i % 2) * 40} 200 ${120 + i * 70}T400 ${116 + i * 70}v24Q300 ${166 + i * 70} 200 ${142 + i * 70}T0 ${144 + i * 70}z`, c))],
  [['contagion', 'parasitic', 'insect', 'self-replicating', 'biological'], (c, n) => X(20, (i) => C((i * 83 + n) % 400, (i * i * 19 + i * 61) % 430, 7 + ((i * 7) % 18), c))],
  [['plant', 'animal'], (c) => X(9, (i) => P(`M${i * 50 - 20} 440Q${i * 50 - 10} ${300 - ((i * 37) % 90)} ${i * 50 + 30 - ((i * 13) % 40)} ${220 - ((i * 53) % 90)}Q${i * 50 + 30} 330 ${i * 50 + 34} 440z`, c))],
  [['uncontained', 'hostile', 'predatory'], (c) => S('M-20 90L130 -30M-20 210L280 -30M-20 330L420 -20M-20 450L420 100M120 450L420 210M270 450L420 330', c, 17)],
]

/** Wide, low objects: cut by the horizon they would lose their shape. */
const FLAT = ['bed', 'saucer', 'tank', 'car', 'bus', 'knife', 'fish', 'pad', 'gun', 'loop', 'mouth', 'eye', 'rat', 'turtle', 'coin', 'hole', 'bridge', 'island', 'bike', 'shoe']
export const LAYOUTS = 11
/** Neighbours in the list never share a composition nor a tone. */
export const layoutOf = (n: number) => (n * 4 + Math.floor(n / 11) * 3) % LAYOUTS
export const toneOf = (n: number) => (n * 2 + Math.floor(n / 5) + Math.floor(n / 25)) % 5
/** Classes whose wall is pale enough for black ink. */
const PALE = [1, 6, 7, 9]

export function generic(f: Subject, c: Ink): Emblem {
  const n = Number(f.id) || 0
  const [one, two] = objects(f)
  const pale = PALE.includes(PAL.indexOf(c))
  const black = c === PAL[4]
  const tone = toneOf(n)
  const [k, s] = pale ? [c.d, c.l] : [c.l, c.d]
  // ground of the drawing, the inks on it, and the shade for what is behind
  const [g, t, b]: [string, Tone, string] = [
    [c.w, { k, s: black ? c.m : s, a: c.a, w: c.w }, c.m],
    [c.d, { k: black ? c.a : c.w, s: c.l, a: black ? c.l : c.a, w: c.d }, black ? c.m : tint(c.d, c.w, 0.2)],
    [c.l, { k: c.d, s: c.l, a: black || !pale ? (black ? c.a : c.w) : c.a, w: c.l }, black ? '#dccda6' : tint(c.l, c.w, 0.36)],
    [c.m, { k: c.l, s: c.d, a: c.a, w: c.m }, black ? c.d : tint(c.m, c.w, 0.7)],
    [c.d, { k: c.l, s: c.d, a: black ? c.a : c.w, w: c.d }, tint(c.d, black ? c.m : c.w, 0.3)],
  ][tone] as [string, Tone, string]
  const flip: Tone = { k: t.a, s: t.s, a: t.k, w: t.w }
  const I = (name: string, x: number, y: number, z: number, r = 0, q = t) => G(`translate(${x} ${y}) rotate(${r}) scale(${z})`, ICONS[name](q))
  const back = (BACK.find(([l]) => l.some((x) => f.tags.includes(x)))?.[1] ?? (() => dots(10, 16, 390, 420, 30, 6 + (n % 4) * 2, b)))(b, n % 97)
  const j = (n >> 2) % 3 // small variation inside a composition
  const draw = [
    // on its disc
    () => C(200, 220, 184, b) + I(one, 200, 222, 1.24),
    // so close that it leaves the page
    () => back + I(one, [262, 130, 210][j], [250, 262, 300][j], 2.25, [-12, 14, 0][j]),
    // far away, on a plain
    () => C([290, 110, 200][j], 130, 74, t.a) + P('M0 318Q200 288 400 318V440H0z', b) + P(`M150 356h100l${[90, -190, 40][j]} 84h-140z`, t.w) + I(one, 200, 282, 0.68),
    // many, and one that is not like the others
    () => X(9, (i) => I(one, 74 + (i % 3) * 126, 76 + Math.floor(i / 3) * 142, 0.44, i === n % 9 ? 180 : 0, i === n % 9 ? flip : t)),
    // what it is, and what the water shows
    () => I(one, 200, 118, 0.8) + R(0, 228, 400, 212, b) + `<g transform="translate(200 336) scale(.8 -.8)" opacity=".85">${ICONS[one]({ k: t.a, s: b, a: t.k, w: b })}</g>` + lines(0, 262, 400, 170, 34, 5, b),
    // behind the arch
    () => P('M44 440V200Q44 26 200 26Q356 26 356 200V440z', t.a) + P('M70 440V204Q70 54 200 54Q330 54 330 204V440z', b) + I(one, 200, 262, 0.98),
    // rising from below
    () => X(13, (i) => G(`rotate(${-90 + i * 15} 200 440)`, P('M200 440L182 -120H218z', b))) + (FLAT.includes(one) ? I(one, 200, 270, 1.36) : I(one, 200, 330, 1.68)),
    // tilted, over its subject
    () => back + I(one, 200, 222, 1.26, [-16, 12, 20][j]),
    // coming closer
    () => I(one, 84, 92, 0.42, 0, { ...t, k: b }) + I(one, 168, 190, 0.68, 0, flip) + I(one, 262, 318, 1.06),
    // half and half
    () => R(0, 0, 200, 440, b) + `<svg width="200" height="440" viewBox="0 0 200 440">${I(one, 200, 222, 1.3, 0, { k: t.a, s: b, a: t.k, w: b })}</svg><svg x="200" width="200" height="440" viewBox="200 0 200 440">${I(one, 200, 222, 1.3)}</svg>`,
    // through the frame, with something in the corner
    () => R(34, 30, 332, 380, b) + R(56, 52, 288, 336, t.a) + R(68, 64, 264, 312, t.w) + I(one, 200, 222, 0.98),
  ][layoutOf(n)]
  // the second object keeps the first one company where there is room for it
  const pal = two && { 0: [334, 372, 0.4], 2: [[80, 250, 330][j] === 80 ? 74 : 330, 352, 0.34], 5: [200, 92, 0.24], 6: [[72, 328][j % 2], 84, 0.4], 7: [[70, 330, 66][j], 366, 0.42], 8: [314, 96, 0.46], 10: [330, 376, 0.42] }[layoutOf(n)]
  const small = pal ? C(pal[0], pal[1], pal[2] * 168, t.w) + I(two, pal[0], pal[1], pal[2], 0, { k: t.a, s: t.w, a: t.k, w: t.w }) : ''
  const num: keyof Ink = black ? 'a' : pale ? 'd' : 'l'
  return ['w', num, () => (g === c.w ? '' : R(0, 0, 400, 440, g)) + draw() + small + P('M0 440h400v160H0z', c.w)]
}

/** Two colours mixed, `t` of the second. */
export function tint(a: string, b: string, t: number): string {
  return `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`
}
