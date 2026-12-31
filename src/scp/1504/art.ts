// Everything drawn on the form of SCP-1504: the photograph, the photographs of a full room, the outline of the body, the cell and
// the smudge. No words inside: what must be read is text on the page. Colours are the variables of style.css (light and dark).

/** Head and shoulders for a photo space. face: him, looking at you. Without it: somebody seen from behind. */
const BUST = 'M4 190V146Q8 122 45 112V88H75V112Q112 122 116 146V190H4Z'
const HAIR = [
  'M31 62Q28 22 60 20Q92 22 89 62Q90 84 80 94Q60 101 40 94Q30 84 31 62Z',
  'M27 60Q24 16 60 15Q96 16 93 60Q98 100 96 128Q60 138 24 128Q22 100 27 60Z',
  'M31 62Q28 24 60 22Q92 24 89 62Q90 82 80 91Q60 97 40 91Q30 82 31 62ZM44 18a16 13 0 0 1 32 0a16 13 0 0 1 -32 0Z',
  'M31 74Q30 70 32 64Q46 76 60 76Q74 76 88 64Q90 70 89 74Q88 88 79 95Q60 101 41 95Q32 88 31 74Z',
]
export const behind = (i: number) => {
  const hair = HAIR[[0, 1, 3, 0, 2, 1, 0][i % 7]]
  return `<svg class="j-ph" viewBox="0 0 120 160" style="--s:var(--s${i % 3});--h:var(--h${(i * 2 + (i >> 2)) % 4});--c:var(--c${(i * 3 + (i >> 1)) % 4})" aria-hidden="true"><g transform="translate(0 ${[0, 5, -4, 3, -2][i % 5]})"><path d="M45 84H75V114Q60 126 45 114Z" fill="var(--s)"/><path d="${BUST.replace('V88H75V112', 'Q60 121 75 112')}" fill="var(--c)"/><ellipse cx="60" cy="59" rx="29" ry="37" fill="var(--s)"/><path d="M31 56q-7 0 -5 10t8 9M89 56q7 0 5 10t-8 9" fill="var(--s)"/><path d="${hair}" fill="var(--h)"/></g></svg>`
}
export const him = () => `<svg class="j-ph is-him" viewBox="0 0 120 160" aria-hidden="true"><path d="M45 84H75V118Q60 130 45 118Z" fill="var(--s0)"/><path d="M46 96Q60 108 74 96V103Q60 113 46 103Z" fill="var(--e)" opacity="0.22"/><path d="M4 160V146Q8 122 45 111L60 128L75 111Q112 122 116 146V160Z" fill="var(--c0)"/><path d="M45 110L40 118L54 134L60 127ZM75 110L80 118L66 134L60 127Z" fill="var(--c3)"/>
  <path d="M31 54q-7 0 -5 10t8 9M89 54q7 0 5 10t-8 9" fill="var(--s0)"/><path d="M32 52Q32 24 60 24Q88 24 88 52Q89 78 77 90Q60 103 43 90Q31 78 32 52Z" fill="var(--s0)"/>
  <path d="M31 60Q26 18 60 17Q94 18 89 60Q87 46 80 39Q62 45 42 37Q33 46 31 60Z" fill="var(--h1)"/>
  <g fill="none" stroke="var(--e)" stroke-width="2" stroke-linecap="round"><path d="M41 54q6 -4 12 -1M67 53q6 -3 12 1"/><path d="M60 62L57 75Q60 78 63 76" stroke-width="1.6"/><path d="M50 86Q60 87 70 86" stroke-width="2.4"/><path d="M42 61Q47 57 53 61M67 61Q73 57 78 61" stroke-width="1.6"/></g><circle cx="47.5" cy="62" r="2.7" fill="var(--e)"/><circle cx="72.5" cy="62" r="2.7" fill="var(--e)"/></svg>`

/** Half of a body, from the neck to between the legs; the other half is the same, turned over. */
const HALF = [[9, 60], [10, 74], [30, 82], [45, 92], [51, 118], [55, 158], [61, 200], [64, 226], [58, 242], [51, 230], [48, 204], [41, 164], [36, 122], [34, 158], [33, 188], [38, 226], [38, 280], [31, 330], [30, 380], [24, 432], [37, 448], [10, 449], [9, 428], [10, 380], [7, 330], [6, 280], [0, 238]]
const smooth = (p: number[][]) => {
  const n = p.length, at = (i: number) => p[(i + n) % n], r = (v: number) => v.toFixed(1)
  return `M${p[0].join(' ')}` + p.map((a, i) => { const z = at(i - 1), b = at(i + 1), c = at(i + 2); return `C${r(a[0] + (b[0] - z[0]) / 7)} ${r(a[1] + (b[1] - z[1]) / 7)} ${r(b[0] - (c[0] - a[0]) / 7)} ${r(b[1] - (c[1] - a[1]) / 7)} ${b[0]} ${b[1]}` }).join('') + 'Z'
}
/** The printed outline with a height rule. His right shoulder is on our left, and that is where the only mark goes. */
export const body = () => {
  const d = smooth([...HALF, ...HALF.slice(0, -1).reverse().map(([a, b]) => [-a, b])])
  const rule = Array.from({ length: 21 }, (_, i) => `M0 ${450 - i * 22.4}h${i % 5 ? 9 : 20}`).join('')
  return `<svg class="j-body" viewBox="0 0 250 462" aria-hidden="true"><path d="M6 2V450${rule.replace(/M0/g, 'M6')}" class="j-ln"/><path d="M6 450H244" class="j-ln"/><path d="M26 13H150" class="j-ln" stroke-dasharray="4 6"/><g transform="translate(150 0)"><path d="${d}" class="j-out"/><ellipse cx="0" cy="38" rx="21" ry="26" class="j-out"/><path d="M-37 91q4 -4 6 0t-3 6t-3 -6Z" fill="var(--e)"/><path d="M-42 88L-72 62" class="j-ln"/><circle cx="-34" cy="93" r="9" class="j-ln"/></g></svg>`
}
/** Three metres by three by three, with nothing in it. */
export const cell = () => `<svg class="j-cube" viewBox="0 0 220 210" aria-hidden="true"><path d="M20 60L100 20L200 50V150L120 195L20 160Z" class="j-out"/><path d="M20 60L120 95L200 50M120 95V195" class="j-out" style="fill:none"/><path d="M100 20V120L20 160M100 120L200 150" class="j-ln" stroke-dasharray="4 6"/></svg>`
export const locks = () => `<svg class="j-lock" viewBox="0 0 210 130" aria-hidden="true"><path d="M26 62V40a24 24 0 0 1 48 0V62" class="j-out" style="fill:none"/><path d="M12 62H88V118H12Z" class="j-out"/><path d="M50 82a6 6 0 1 1 .1 0M50 88V102" class="j-ln"/><path d="M136 58V38a24 24 0 0 1 48 0V58" class="j-out" style="fill:none"/><circle cx="160" cy="88" r="34" class="j-out"/><circle cx="160" cy="88" r="17" class="j-ln"/><path d="M160 71V80${[45, 90, 135, 180, 225, 270, 315].map((a) => { const s = Math.sin((a * Math.PI) / 180), c = -Math.cos((a * Math.PI) / 180); return `M${(160 + 25 * s).toFixed(1)} ${(88 + 25 * c).toFixed(1)}L${(160 + 30 * s).toFixed(1)} ${(88 + 30 * c).toFixed(1)}` }).join('')}" class="j-ln"/></svg>`
/** Two lines of handwriting somebody's sleeve went over. They were never words. */
export const smudge = () => {
  const line = (y: number, k: number) => { let s = `M8 ${y}`; for (let i = 0; i < 46; i++) s += i % (6 + k) === 5 ? 'm9 0' : `q3 ${-7 - ((i * 7 + k * 5) % 9)} 6 0t5 ${((i * k) % 3) - 1}`; return s }
  return `<svg class="j-smudge" viewBox="0 0 560 74" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><defs><filter id="j-blur" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="7 2.2"/></filter></defs><g fill="none" stroke="var(--ink-h)" stroke-linecap="round"><path d="${line(26, 1)}${line(60, 2)}" stroke-width="2.6" filter="url(#j-blur)"/><path d="M30 40Q260 18 540 34M60 54Q280 34 520 52" stroke-width="22" opacity="0.13" filter="url(#j-blur)"/></g></svg>`
}
