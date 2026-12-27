// The pieces of a three-piece suit, as a tailor cuts them in yellow paper, and the suit itself, finished: always from the neck
// down. One outline does two jobs: it cuts the paper (a clip-path in percentages, so the piece grows with its text) and it is
// printed on it as the cutting line, with the seam inside it.
export type Piece = 'left' | 'right' | 'sleeve' | 'vest' | 'pocket' | 'legA' | 'legB' | 'lining'
const flip = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${100 - +a} ${b}`)
const LEFT = 'M66 0L9 8C16 18 15 27 3 34L1 97C30 100 60 100 84 99C95 98 99 93 99 86L99 47L82 19L90 15L78 5Z'
const LEG = 'M12 0L76 1C80 14 88 20 99 23L82 100L17 99L2 26Z'
export const CUT: Record<Piece, string> = {
  left: LEFT, right: flip(LEFT), legA: LEG, legB: flip(LEG),
  sleeve: 'M3 23C14 16 20 1 45 0C72 -1 84 11 97 24L90 99L14 99Z',
  vest: 'M20 0L34 1L50 27L66 1L80 0C78 14 84 23 99 27L98 91L66 92L57 100L50 94L43 100L34 92L2 91L1 27C16 23 22 14 20 0Z',
  pocket: 'M2 2L98 1L99 80C97 94 90 99 78 99L22 99C10 99 3 94 1 80Z',
  lining: 'M1 0L99 1L98 48L100 100L0 99L2 52Z',
}
/** The outline as points, for the scissors. */
function cut(d: string): string {
  const out: string[] = []
  let at = [0, 0]
  const put = (a: number, b: number) => out.push(`${a.toFixed(2)}% ${b.toFixed(2)}%`)
  for (const [, c, rest] of d.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number)
    if (c !== 'C') { put(n[0], n[1]); at = n; continue }
    for (let i = 1; i <= 10; i++) {
      const t = i / 10, u = 1 - t
      const p = (k: 0 | 1) => u * u * u * at[k] + 3 * u * u * t * n[k] + 3 * u * t * t * n[2 + k] + t * t * t * n[4 + k]
      put(p(0), p(1))
    }
    at = [n[4], n[5]]
  }
  return `polygon(${out.join(',')})`
}
export const paper = (k: Piece): string => `<i class="u-paper" style="clip-path:${cut(CUT[k])}" aria-hidden="true"></i><svg class="u-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${CUT[k]}"/><path class="u-seam" d="${CUT[k]}" transform="translate(2.5 2) scale(.95 .96)"/></svg>`

const BLUE = '#2747c4', DARK = '#152a86', LIT = '#4467e6'
/** The finished suit on a stand, on a yellow stage of cloth scraps. The stand ends where the camera always stopped. */
export const suit = (): string => `<svg class="u-suit" viewBox="0 0 620 900" aria-hidden="true">
  <ellipse cx="310" cy="812" rx="296" ry="76" fill="#b98e08"/><path d="M14 780V812A296 76 0 0 0 606 812V780Z" fill="#b98e08"/><ellipse cx="310" cy="780" rx="296" ry="76" fill="#ffd21f"/>
  <path d="M36 756 118 610 176 768Z" fill="#17a28a"/><path d="M118 610 176 768 196 744 134 604Z" fill="#0d6f5e"/><circle cx="548" cy="676" r="58" fill="#ff8a3d"/><path d="M516 628A58 58 0 0 1 598 706A70 70 0 0 0 516 628Z" fill="#ffb27c"/><path d="M438 742H506V810H438Z" fill="#8f5bd1"/><path d="M438 742 456 726H524L506 742ZM506 742 524 726V794L506 810Z" fill="#b58ce6"/>
  <path d="M302 700H318V778H302Z" fill="#6b4a2a"/>
  <path d="M214 452 196 742H292L310 540 328 742H424L406 452Z" fill="${BLUE}"/><path d="M310 540 292 742H278L300 500ZM328 742H342L320 500 310 540Z" fill="${DARK}"/><path d="M240 480 232 740M380 480 388 740" stroke="${DARK}" stroke-width="3" fill="none"/>
  <path d="M250 96Q310 130 370 96L392 122 330 330 310 360 290 330 228 122Z" fill="#fdfdf6"/><path d="M262 132 310 236 358 132 372 170 366 470 332 456 310 474 288 456 254 470 248 170Z" fill="${DARK}"/><path d="M298 128H322L334 150 310 236 286 150Z" fill="#ffd21f"/><path d="M298 128 310 138 322 128 318 116H302Z" fill="#e0ac00"/>
  <g fill="#ffd21f"><circle cx="310" cy="276" r="7"/><circle cx="310" cy="322" r="7"/><circle cx="310" cy="368" r="7"/><circle cx="310" cy="414" r="7"/></g>
  <path d="M246 98 158 128Q134 138 128 168L112 330 98 520Q128 536 162 524L186 330 188 512Q230 536 282 516L270 300 214 158Z" fill="${BLUE}"/><path d="M374 98 462 128Q486 138 492 168L508 330 522 520Q492 536 458 524L434 330 432 512Q390 536 338 516L350 300 406 158Z" fill="${BLUE}"/>
  <path d="M246 98 270 300 214 200 226 186 202 172ZM374 98 350 300 406 200 394 186 418 172Z" fill="${LIT}"/><path d="M186 330 180 220M434 330 440 220" stroke="${DARK}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M204 402H258V416H204ZM362 402H416V416H362ZM384 248 428 242 430 254 386 260Z" fill="${DARK}"/>
  <path d="M100 506Q128 520 162 510L162 526Q128 538 98 522ZM520 506Q492 520 458 510L458 526Q492 538 522 522Z" fill="#fdfdf6"/>
  <path d="M250 96Q310 74 370 96Q310 130 250 96Z" fill="#8a6a45"/><path d="M250 96Q310 74 370 96" fill="none" stroke="#4d3820" stroke-width="3"/>
  ${wing(238, 768, 1)}${wing(382, 768, -1)}</svg>`
/** One shoe, from the front: black toe, white sides. */
const wing = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M-38-32H38Q52 0 46 26Q20 42-24 40Q-52 36-50 14Z" fill="#f8f8f4" stroke="#14141a" stroke-width="3"/><path d="M-50 14Q-30 4-14 14Q-4-2 8 14Q26 2 47 16Q50 34 34 38Q-4 46-34 40Q-52 34-50 14Z" fill="#14141a"/><path d="M-24-32H24L18-8H-18Z" fill="#14141a"/></g>`
/** The pair, seen from above, with the punched holes along the wing. */
export function shoes(): string {
  const holes = (a: [number, number][]) => a.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.400"/>`).join('')
  const one = (tx: number, m: number, r: number) => `<g transform="translate(${tx} 14) rotate(${r} 100 200) ${m < 0 ? 'translate(200 0) scale(-1 1)' : ''}">
    <path d="M100 6C158 6 178 74 172 142C168 190 158 214 160 268C162 330 146 384 98 384C52 384 40 332 42 272C44 214 26 190 26 130C26 62 48 6 100 6Z" fill="#fafaf5" stroke="#14141a" stroke-width="5"/>
    <path d="M100 6C158 6 178 74 172 142Q150 128 134 148Q118 114 102 96Q84 116 66 148Q48 128 26 130C26 62 48 6 100 6Z" fill="#17171d"/><path d="M42 286Q100 262 160 284C160 336 146 384 98 384C54 384 40 336 42 286Z" fill="#17171d"/>
    <path d="M76 190 74 268Q100 252 128 268L126 190Q100 170 76 190Z" fill="#17171d"/><path d="M80 196 122 212M122 196 80 212M80 220 122 236M122 220 80 236" stroke="#fafaf5" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="312" rx="38" ry="46" fill="#7c5a36"/>
    <g fill="#fafaf5">${holes([[40, 118], [54, 122], [66, 130], [76, 114], [86, 100], [101, 82], [116, 100], [126, 116], [136, 130], [148, 122], [160, 126]])}${holes([[100, 40], [88, 50], [112, 50], [100, 60]])}</g></g>`
  return `<svg class="u-shoes" viewBox="0 0 470 420" aria-hidden="true">${one(16, 1, -5)}${one(246, -1, 7)}</svg>`
}
export const shears = (): string => `<svg class="u-shears" viewBox="0 0 420 150" aria-hidden="true"><path d="M6 60 230 66 244 84 226 92Z" fill="#dfe5ea" stroke="#5d6670" stroke-width="2"/><path d="M6 98 228 60 246 68 238 84Z" fill="#c3ccd4" stroke="#5d6670" stroke-width="2"/><circle cx="222" cy="77" r="9" fill="#5d6670"/><path d="M236 84C280 84 290 142 340 142C390 142 412 122 408 102C402 78 330 82 300 82C276 82 262 72 240 70ZM330 100C362 96 388 98 388 108C388 122 360 126 340 124C318 120 306 104 330 100Z" fill="#17171d" fill-rule="evenodd"/><path d="M238 66C276 64 288 8 338 8C388 8 410 26 406 46C400 68 330 66 300 68C276 70 262 80 240 82ZM330 48C362 52 386 50 386 40C386 28 360 24 340 26C318 30 306 44 330 48Z" fill="#17171d" fill-rule="evenodd"/></svg>`
