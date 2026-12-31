// The drawing of SCP-3002: the wood behind the bench, the seats of a vote, and leaves on the boards. No person is ever drawn here.
// The wood loses trunks and colour from one stretch to the next, until only a pale light is left behind the last boards.
const rnd = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
const LEAF = 'M0 0C6-13 20-17 34-9C28 6 14 12 0 0Z'
const leaf = (px: number, py: number, turn: number, size: number, c: string) => `<g transform="translate(${px} ${py}) rotate(${turn}) scale(${size})"><path class="${c}" d="${LEAF}"/><path class="w-v" d="M-7 4L27-7M10-2L15-9M14-3L21 0"/></g>`

const TRUNKS = [17, 15, 13, 11, 8, 6, 4, 2, 0]
/** One stretch of wood, seen between two groups of boards. k: 0 at the start, 8 at the end. */
export function wood(k: number): string {
  const q = rnd(91 + k * 37), far: string[] = [], near: string[] = [], top: string[] = [], low: string[] = []
  const n = TRUNKS[k]
  for (let i = 0; i < n * 2; i++) { const a = q() * 1500 - 30, w = 7 + q() * 12; far.push(`M${a | 0} 0L${(a + q() * 14 - 7) | 0} 300h${w | 0}L${(a + w * .8) | 0} 0Z`) }
  for (let i = 0; i < n; i++) {
    const a = (i + .2 + q() * .6) * (1440 / n), w = 18 + q() * 30, d = q() * 40 - 20
    near.push(`M${(a + d) | 0} -10Q${(a + d * .3) | 0} 190 ${(a - w * .5) | 0} 380H${(a + w * 1.5) | 0}Q${(a + w + d * .3) | 0} 190 ${(a + w * .8 + d) | 0} -10Z`)
  }
  for (let i = 0; i < n * 4; i++) { const a = q() * 1440, b = q() * 80 - 28, s = 34 + q() * 62; top.push(`<ellipse cx="${a | 0}" cy="${b | 0}" rx="${(s * 1.5) | 0}" ry="${(s * .62) | 0}" class="w-${i % 3}"/>`) }
  for (let i = 0; i < 2 + n; i++) low.push(leaf(q() * 1440 | 0, 318 + q() * 40 | 0, q() * 360 | 0, .5 + q() * .5, i % 3 ? 'w-g' : 'w-y'))
  return `<svg class="b-wood" viewBox="0 0 1440 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="w-far" d="${far.join('')}"/><path class="w-floor" d="M0 300Q360 268 720 296T1440 282V380H0Z"/><path class="w-path" d="M600 380Q690 330 676 292H722Q770 330 880 380Z"/><path class="w-near" d="${near.join('')}"/>${top.join('')}${low.join('')}</svg>`
}

/** Who is still there, out of thirteen seats. The empty ones open from the middle outwards. */
const LEFT: Record<number, number[]> = { 13: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 10: [0, 1, 2, 3, 4, 8, 9, 10, 11, 12], 9: [0, 1, 2, 3, 4, 9, 10, 11, 12], 8: [0, 1, 2, 3, 9, 10, 11, 12], 4: [0, 1, 11, 12], 2: [0, 12] }
export function seats(n: number, yes: number, no: number): string {
  const at = LEFT[n], few = Math.min(yes, no), rare = new Set(Array.from({ length: few }, (_, i) => at[Math.floor((i + .5) * n / few)]))
  const g = Array.from({ length: 13 }, (_, i) => {
    const px = 40 + i * 80, here = at.includes(i), green = here && (rare.has(i) === yes <= no)
    return `<ellipse class="w-seat${here ? '' : ' is-out'}" cx="${px}" cy="40" rx="33" ry="25"/>${here ? leaf(px - 17, 46, -8 + (i * 47) % 30, 1.12, green ? 'w-yes' : 'w-no') : ''}`
  }).join('')
  return `<svg class="b-seats" data-n="${n}" viewBox="0 0 1040 80" aria-hidden="true">${g}</svg>`
}

/** One or two leaves on the empty side of a board. */
export const fallen = (i: number) => `<svg class="b-fall" viewBox="0 0 120 60" aria-hidden="true">${leaf(24, 36, (i * 53) % 90 - 40, 1, 'w-y')}${i % 2 ? leaf(78, 22, (i * 31) % 120, .7, 'w-g') : ''}</svg>`
