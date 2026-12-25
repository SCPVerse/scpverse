// SCP-343: the man each person sees. One description of a face gives both the person in the chair (painted) and the
// portrait on the paper (pencil strokes), so whoever draws him always gets a good likeness of the man in front of them.
// The faces are all of an older man and have nothing else in common.
export interface Face {
  skin: string
  hair: string
  /** 0 oval, 1 square, 2 long, 3 round */
  head: 0 | 1 | 2 | 3
  /** 0 bald, 1 swept, 2 long, 3 curls, 4 thin, 5 tied up */
  top: 0 | 1 | 2 | 3 | 4 | 5
  /** 0 none, 1 full, 2 long, 3 moustache, 4 chin, 5 a few days */
  beard: 0 | 1 | 2 | 3 | 4 | 5
  /** 0 straight, 1 broad, 2 hooked, 3 small */
  nose: 0 | 1 | 2 | 3
  /** 0 open, 1 smiling, 2 narrow */
  eyes: 0 | 1 | 2
  glass?: boolean
}
const f = (skin: string, hair: string, head: Face['head'], top: Face['top'], beard: Face['beard'], nose: Face['nose'], eyes: Face['eyes'], glass = false): Face => ({ skin, hair, head, top, beard, nose, eyes, glass })
/** Who a visitor may find. One is drawn the first time and stays with that browser. */
export const MEN: Face[] = [
  f('#e9bf9c', '#f4f0e6', 0, 1, 1, 0, 1),
  f('#7a4c33', '#e4dfd6', 3, 3, 1, 1, 1),
  f('#c99366', '#d8d3ca', 2, 2, 3, 2, 0),
  f('#e6bd92', '#eceae4', 0, 5, 4, 3, 2),
  f('#f0cdb3', '#ded8cc', 1, 4, 5, 2, 0, true),
  f('#5d3a29', '#f1ede4', 2, 0, 4, 1, 1, true),
  f('#b67d54', '#a9a39b', 1, 1, 4, 1, 0),
  f('#d8a47b', '#f6f3ec', 2, 1, 2, 0, 1),
  f('#8f5e40', '#c9c4bb', 0, 3, 4, 2, 1),
  f('#eec7a4', '#f2efe8', 3, 0, 1, 3, 1),
]
/** What the others brought back: the guard, the kitchen, the infirmary, maintenance and Dr. Beck. None is in MEN. */
export const THEIRS: Face[] = [
  f('', '', 1, 3, 0, 1, 1),
  f('', '', 3, 4, 3, 3, 2),
  f('', '', 2, 1, 0, 0, 0, true),
  f('', '', 0, 0, 5, 2, 0),
  f('', '', 0, 2, 0, 0, 1, true),
]

const HEAD = [
  'M-44 -14C-46 -64 46 -64 44 -14C44 24 26 62 0 62C-26 62 -44 24 -44 -14z',
  'M-46 -16C-48 -64 48 -64 46 -16C47 20 41 45 25 58Q0 66 -25 58C-41 45 -47 20 -46 -16z',
  'M-40 -18C-42 -68 42 -68 40 -18C41 26 24 70 0 70C-24 70 -41 26 -40 -18z',
  'M-50 -8C-50 -60 50 -60 50 -8C50 36 30 60 0 61C-30 60 -50 36 -50 -8z',
]
const EAR = [44, 46, 40, 50]
const CHIN = [62, 61, 70, 61]
const flip = (d: string) => {
  // mirrors a path made of absolute M C Q L commands
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (v) => (i++ % 2 ? v : String(-Number(v))))
}
const two = (d: string) => [d, flip(d)]
const LID = [
  ['M-28 -5Q-18 -15 -8 -4', 'M-26 -3Q-18 2 -10 -3', 'M-28 -11Q-18 -19 -8 -10'],
  ['M-28 -3Q-18 -12 -8 -3', 'M-26 2Q-18 5 -10 2'],
  ['M-29 -7Q-17 -11 -8 -2', 'M-27 -4Q-18 0 -9 -2', 'M-29 -12Q-18 -16 -9 -9'],
]
const NOSE = ['M-4 -4L-8 17Q0 25 8 17', 'M-5 0Q-5 10 -12 15Q-10 23 0 21Q10 23 12 15', 'M-2 -8Q-10 5 -8 15Q-1 28 7 17', 'M-3 6Q-10 14 -5 19Q0 22 5 19']
const SMILE = 'M-15 35Q0 46 15 35'
const TOP: Record<number, string> = {
  1: 'M-46 -4C-58 -66 -20 -84 8 -77C42 -78 58 -44 46 -4Q42 -30 28 -42Q0 -34 -26 -48Q-40 -34 -46 -4z',
  2: 'M0 -69C-48 -73 -61 -26 -55 44Q-43 14 -40 -14Q-26 -42 0 -53Q26 -42 40 -14Q43 14 55 44C61 -26 48 -73 0 -69z',
  4: 'M-46 0C-54 -40 -44 -66 -14 -70C20 -77 54 -54 46 0Q42 -24 35 -40Q14 -60 -8 -57Q-37 -50 -46 0z',
  5: 'M-45 -8C-52 -60 -22 -73 0 -73C22 -73 52 -60 45 -8Q38 -38 0 -50Q-38 -38 -45 -8z',
}
const CURL = (() => {
  let d = 'M-46 0'
  for (let i = 0; i <= 9; i++) {
    const a = Math.PI + (i / 9) * Math.PI
    d += `A10 10 0 0 1 ${(Math.cos(a) * 54).toFixed(1)} ${(-12 + Math.sin(a) * 58).toFixed(1)}`
  }
  return `${d}A10 10 0 0 1 46 0Q42 -28 24 -42Q0 -50 -24 -42Q-42 -28 -46 0z`
})()
const topOf = (o: Face) => (o.top === 3 ? CURL : (TOP[o.top] ?? ''))
const TUFT = 'M-43 -16C-57 -14 -56 10 -45 16Q-41 2 -43 -16z'
const beardOf = (o: Face) => {
  const c = CHIN[o.head] + (o.beard === 2 ? 58 : 20)
  if (o.beard === 1 || o.beard === 2) return `M-45 -4C-48 ${c - 42} -26 ${c} 0 ${c}C26 ${c} 48 ${c - 42} 45 -4Q38 23 22 27Q0 18 -22 27Q-38 23 -45 -4z`
  if (o.beard === 4) return `M-15 48Q0 42 15 48Q18 ${c - 10} 0 ${c}Q-18 ${c - 10} -15 48z`
  return ''
}
const TACHE = 'M-26 34Q-13 21 0 26Q13 21 26 34Q13 36 0 31Q-13 36 -26 34z'
const RIM = 'M-31 -5C-31 -18 -7 -18 -7 -5C-7 9 -31 9 -31 -5z'
const p = (d: string, fill = 'none', s = '', w = 0, o = 1) => `<path d="${d}" fill="${fill}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`

let heads = 0
/** The painted head, chin towards y 62. */
export function paint(o: Face): string {
  const id = `gd343h${heads++}`
  const ink = '#2b1a14'
  const line = (d: string, w = 2, a = 0.7) => p(d, 'none', ink, w, a)
  const e = EAR[o.head]
  const ear = `M${-e + 3} -10C${-e - 13} -14 ${-e - 11} 14 ${-e + 4} 14z`
  const iris = (x: number) => `<circle cx="${x}" cy="${o.eyes === 1 ? -4 : -5}" r="${o.eyes ? 3 : 3.7}" fill="#2a1c18"/><circle cx="${x + 1.2}" cy="${o.eyes === 1 ? -5.2 : -6.4}" r="1" fill="#fff"/>`
  return `${o.top === 2 ? p('M-49 -34C-66 10 -64 62 -57 92Q0 104 57 92C64 62 66 10 49 -34z', o.hair) + p('M-49 -34C-66 10 -64 62 -57 92Q0 104 57 92C64 62 66 10 49 -34z', '#201510', '', 0, 0.2) : ''}${o.top === 5 ? `<circle cx="0" cy="-80" r="15" fill="${o.hair}"/>` + p('M-12 -72Q0 -66 12 -72', 'none', ink, 2, 0.35) : ''}
    ${two(ear).map((d) => p(d, o.skin) + p(d, '#201510', '', 0, 0.14)).join('')}${p(HEAD[o.head], o.skin)}${o.top === 1 || o.top === 4 ? p('M-41 -18C-44 -80 44 -80 41 -18z', o.skin) : ''}
    <clipPath id="${id}"><path d="${HEAD[o.head]}"/></clipPath><g clip-path="url(#${id})">${p(`M10 -60C48 -56 ${e} -30 ${e} -10C${e} 26 26 ${CHIN[o.head]} 4 ${CHIN[o.head]}Q34 20 26 -20Q22 -46 10 -60z`, '#241008', '', 0, 0.13)}</g>
    ${two('M-36 14Q-28 6 -20 14Q-26 22 -36 14z').map((d) => p(d, '#d9502c', '', 0, 0.2)).join('')}
    ${beardOf(o) ? p(beardOf(o), o.hair) + p('M-26 44Q-18 62 -8 70M26 44Q18 62 8 70M-10 52Q-6 64 0 72M10 52Q8 62 4 70', 'none', '#201510', 1.6, 0.2) : ''}
    ${o.beard === 5 ? p(`M-38 24Q-28 ${CHIN[o.head] - 3} 0 ${CHIN[o.head] - 1}Q28 ${CHIN[o.head] - 3} 38 24Q22 34 0 27Q-22 34 -38 24z`, '#6b625c', '', 0, 0.3) : ''}
    ${line('M-22 -34Q0 -40 22 -34M-15 -43Q0 -47 15 -43', 1.5, 0.3)}${line('M-18 18Q-25 26 -22 34M18 18Q25 26 22 34M-33 -4L-39 -7M-33 0L-40 1M33 -4L39 -7M33 0L40 1', 1.5, 0.4)}
    <g class="gd-lids">${two('M-28 -4Q-18 -13 -8 -4Q-18 2 -28 -4z').map((d) => p(d, '#fffaf0', '', 0, 0.9)).join('')}${iris(-18)}${iris(18)}${LID[o.eyes].map((d, i) => two(d).map((q) => line(q, i ? 1.4 : 2.6, i ? 0.4 : 0.85)).join('')).join('')}</g>
    ${two('M-31 -19Q-20 -28 -8 -20').map((d) => p(d, 'none', o.hair, 6) + line(d, 1.2, 0.22)).join('')}${line(NOSE[o.nose], 2.4, 0.55)}
    ${p(SMILE, 'none', '#7a2c20', 3)}${line('M-6 45Q0 48 6 45', 1.4, 0.35)}${o.beard === 1 || o.beard === 2 || o.beard === 3 || o.beard === 4 ? p(TACHE, o.hair) + line(TACHE, 1, 0.22) : ''}
    ${o.top === 0 ? two(TUFT).map((d) => p(d, o.hair)).join('') + p('M-20 -52Q-4 -58 8 -54', 'none', '#fff', 5, 0.28) : p(topOf(o), o.hair) + (o.top === 3 ? '' : p(o.top === 2 ? 'M0 -68Q-30 -58 -46 -14M0 -68Q30 -58 46 -14' : 'M-30 -58Q0 -66 30 -54M-38 -46Q-14 -62 10 -66', 'none', '#201510', 1.6, 0.18))}
    ${o.glass ? two(RIM).map((d) => p(d, 'rgb(255 255 255 / 0.18)', '#3a2a20', 2.4)).join('') + p('M-7 -7Q0 -11 7 -7M-31 -7L-43 -10M31 -7L43 -10', 'none', '#3a2a20', 2.4) : ''}`
}

/** The same man in pencil: three goes, each a list of strokes. [path, width] */
export function pencil(o: Face): [string, number][][] {
  const e = EAR[o.head]
  const c = CHIN[o.head]
  const b = beardOf(o)
  const ear = [`M${-e + 3} -10C${-e - 13} -14 ${-e - 11} 14 ${-e + 4} 14`, `M${-e - 1} -5C${-e - 7} -5 ${-e - 5} 6 ${-e} 8`]
  const rim = o.glass ? [...two(RIM), 'M-7 -7Q0 -11 7 -7', 'M-31 -7L-43 -10', 'M31 -7L43 -10'] : []
  const hair: [string, number][] = []
  if (o.top === 0) two(TUFT).forEach((d) => hair.push([d, 1.6]))
  else hair.push([topOf(o), 2])
  if (o.top === 1 || o.top === 4 || o.top === 5) for (let i = 0; i < 6; i++) hair.push([`M${-36 + i * 13} ${-50 + Math.abs(i - 2.5) * 5}Q${-30 + i * 13} ${-66 + Math.abs(i - 2.5) * 4} ${-18 + i * 12} ${-65 + Math.abs(i - 2.5) * 4}`, 1.2])
  if (o.top === 3) for (let i = 0; i < 7; i++) hair.push([`M${-38 + i * 12} ${-46 - Math.sin((i / 6) * 3.1) * 11}Q${-32 + i * 12} ${-57 - Math.sin((i / 6) * 3.1) * 11} ${-26 + i * 12} ${-47 - Math.sin((i / 6) * 3.1) * 11}`, 1.3])
  if (o.top === 5) hair.push(['M-14 -74C-22 -100 22 -100 14 -74', 1.8])
  if (o.top === 2) hair.push(['M-56 34Q-62 66 -56 92', 1.8], ['M56 34Q62 66 56 92', 1.8], ['M-51 40Q-54 66 -49 88', 1.2], ['M51 40Q54 66 49 88', 1.2], ['M-4 -66Q-34 -54 -48 -6', 1.2], ['M4 -66Q34 -54 48 -6', 1.2], ['M-6 -60Q-28 -50 -44 -20', 1], ['M6 -60Q28 -50 44 -20', 1])
  if (b) {
    hair.push([b, 1.9])
    const w = o.beard === 4 ? 9 : 26
    const end = c + (o.beard === 2 ? 52 : 15)
    for (let i = -3; i <= 3; i++) hair.push([`M${(i / 3) * w} ${o.beard === 4 ? 52 : 42 + Math.abs(i) * -2}Q${(i / 3) * w * 0.9} ${(end + 46) / 2} ${(i / 3) * w * 0.45} ${end - Math.abs(i) * 3}`, 1.2])
  }
  if (o.beard && o.beard !== 5) hair.push([TACHE, 1.4], ['M-18 32Q-8 26 -2 28', 1], ['M18 32Q8 26 2 28', 1])
  if (o.beard === 5) for (let i = -5; i <= 5; i++) hair.push([`M${i * 6.4} ${c - 14 - Math.abs(i) * 4}L${i * 6.4 + 2} ${c - 8 - Math.abs(i) * 4.6}`, 1.1])
  return [
    [[HEAD[o.head], 2], [ear[0], 1.8], [flip(ear[0]), 1.8], [ear[1], 1.1], [flip(ear[1]), 1.1], [`M-17 ${c - 6}Q-18 ${c + 18} -30 ${c + 26}Q-78 ${c + 34} -92 ${c + 78}`, 2], [`M17 ${c - 6}Q18 ${c + 18} 30 ${c + 26}Q78 ${c + 34} 92 ${c + 78}`, 2]],
    [...LID[o.eyes].flatMap((d, i) => two(d).map((q) => [q, i ? 1.1 : 2.2] as [string, number])), ...two('M-21 -5C-21 -9 -15 -9 -15 -5C-15 -1 -21 -1 -21 -5z').map((d) => [d, 2.4] as [string, number]), ...two('M-31 -19Q-20 -28 -8 -20').map((d) => [d, 2.4] as [string, number]), ...two('M-29 -21Q-19 -30 -10 -23').map((d) => [d, 1.4] as [string, number]), [NOSE[o.nose], 1.8], ...rim.map((d) => [d, 1.8] as [string, number]), ['M-22 -34Q0 -40 22 -34', 1], ['M-15 -43Q0 -47 15 -43', 0.9], ['M-33 -4L-39 -7', 1], ['M33 -4L39 -7', 1], ['M-33 0L-40 1', 1], ['M33 0L40 1', 1]],
    [[SMILE, 2.2], ['M-6 45Q0 48 6 45', 1.2], ['M-18 18Q-25 26 -22 34', 1.2], ['M18 18Q25 26 22 34', 1.2], ...hair, [`M-30 ${c + 26}Q-14 ${c + 50} 0 ${c + 56}Q14 ${c + 50} 30 ${c + 26}`, 1.6], [`M0 ${c + 56}L0 ${c + 82}`, 1.3], ...[0, 1, 2, 3, 4].map((i) => [`M${28 + i * 11} ${c + 40 + i * 3}L${22 + i * 12} ${c + 76}`, 1] as [string, number])],
  ]
}
/** A finished sheet as an SVG, for the board. `n`: how many of the three goes were done. */
export const sheet = (o: Face, ink = '#3b3a3d', n = 3, tight = false) => `<svg viewBox="${tight ? '44 14 212 282' : '0 0 300 360'}" aria-hidden="true"><g transform="translate(150 142) scale(1.42)">${pencil(o).slice(0, n).flat().map(([d, w]) => p(d, 'none', ink, w * 1.15)).join('')}</g></svg>`
