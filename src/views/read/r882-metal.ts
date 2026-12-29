// The metal of SCP-882: the things of the house, drawn in the line of text, the pale mark each one leaves on the boards once it is
// given, and the heap they go into. The heap is one drawing in seven steps, always the same pieces in the same places, so whoever
// looks can find the spoon and the key again. It never moves and never shakes.
export type Thing = 'spoon' | 'kettle' | 'pan' | 'scissors' | 'key' | 'bell' | 'nail' | 'pipe'
/** o: the outline, which is also the mark left behind. d: what is drawn over it. */
const THINGS: Record<Thing, { o: string; d: string; w?: number }> = {
  spoon: { w: 130, o: 'M4 30C4 12 22 6 38 8C54 10 62 20 66 26L122 27Q128 30 122 34L66 35C60 44 52 52 38 53C20 54 4 47 4 30Z', d: '<path class="m-l" d="M12 30C14 19 26 15 38 17M66 30.500H118"/>' },
  kettle: { w: 120, o: 'M26 54C28 36 42 30 60 30S92 36 94 54L112 34L118 40L97 70C96 86 90 94 82 94H38C28 94 22 84 26 54ZM52 30Q52 22 60 22T68 30ZM30 40C24 8 96 8 90 40L82 38C84 18 36 18 38 38Z', d: '<path class="m-l" d="M34 58Q36 44 48 40M30 78H92"/>' },
  pan: { w: 140, o: 'M8 50A34 34 0 1 1 75 44L130 45Q137 50 130 55L75 56A34 34 0 0 1 8 50Z', d: '<circle class="m-l" cx="42" cy="50" r="25"/><circle class="m-h" cx="125" cy="50" r="2.500"/>' },
  scissors: { w: 130, o: 'M6 30A17 14 0 1 1 38 36L62 46L122 20Q124 26 118 30L78 52L118 74Q124 78 122 84L62 58L38 68A17 14 0 1 1 6 74A17 14 0 0 1 32 60L50 52L32 44A17 14 0 0 1 6 30Z', d: '<ellipse class="m-h" cx="22" cy="31" rx="9" ry="6.500"/><ellipse class="m-h" cx="22" cy="73" rx="9" ry="6.500"/><circle class="m-h" cx="64" cy="52" r="2.500"/>' },
  key: { w: 120, o: 'M6 40A22 22 0 1 1 48 36L112 36V44H106V58H98V50H92V62H82V44H48A22 22 0 0 1 6 40Z', d: '<circle class="m-h" cx="25" cy="40" r="10"/><path class="m-l" d="M50 40H104"/>' },
  bell: { w: 100, o: 'M50 6Q58 6 58 15C76 20 78 38 79 54Q81 68 90 76V82H60A10 10 0 0 1 40 82H10V76Q19 68 21 54C22 38 24 20 42 15Q42 6 50 6Z', d: '<path class="m-l" d="M31 60Q32 36 42 27M20 74H80"/>' },
  nail: { w: 100, o: 'M6 38H13V46L88 48L96 51L88 54L13 56V64H6Z', d: '<path class="m-l" d="M20 51H84"/>' },
  pipe: { w: 150, o: 'M4 38H16V42H134V38H146V62H134V58H16V62H4Z', d: '<path class="m-l" d="M20 47H130M16 42V58M134 42V58"/>' },
}
/** In the line of text. how: 'on' is there, 'off' is the mark on the wood, 'give' is there until the line is read (still page: the mark). */
export function thing(k: Thing, how: 'on' | 'off' | 'give'): string {
  const { o, d, w = 100 } = THINGS[k]
  return `<svg class="m-thing is-${how}" data-k="${k}" viewBox="0 0 ${w} 100" style="aspect-ratio:${w}/100" aria-hidden="true"><path class="m-mark" d="${o}"/><g class="m-metal"><path class="m-o" fill-rule="evenodd" d="${o}"/>${d}</g></svg>`
}

const rnd = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
const f1 = (n: number) => +n.toFixed(1)
function gear(cx: number, cy: number, r: number, teeth: number, c: string, turn = 0): string {
  const step = Math.PI * 2 / teeth, at = (a: number, q: number) => `${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}`, r0 = r * .84
  let p = ''
  for (let i = 0; i < teeth; i++) { const a = turn + i * step; p += `${i ? 'L' : 'M'}${at(a - step * .29, r0)}L${at(a - step * .17, r)}L${at(a + step * .17, r)}L${at(a + step * .29, r0)}` }
  const arms = r > 30 ? Array.from({ length: 5 }, (_, i) => { const a = turn + i * Math.PI * .4; return `M${at(a, r * .24)}L${at(a, r * .62)}` }).join('') : ''
  return `<path class="${c}" d="${p}Z"/>${arms ? `<circle class="m-in" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * .64)}"/><path class="m-arm" style="stroke-width:${f1(r * .14)}" d="${arms}"/><circle class="${c}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * .24)}"/>` : ''}<circle class="m-in" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * .1 + 1.5)}"/>`
}
const screw = (px: number, py: number, len: number, w: number, turn: number, c: string) => {
  const n = Math.floor(len / (w * .5)), th = Array.from({ length: n }, (_, i) => `M${f1(i * w * .5 + 4)} ${f1(-w / 2 - 4)}L${f1(i * w * .5 + w * .36)} ${f1(w / 2 + 4)}`).join('')
  return `<g transform="translate(${px} ${py}) rotate(${turn})"><rect class="${c}" x="0" y="${-w / 2}" width="${len}" height="${w}"/><path class="m-th" d="${th}"/></g>`
}
/** A thing that has become a piece: the same outline, larger, with teeth cut along it. */
const eaten = (k: Thing, px: number, py: number, s: number, turn: number) => {
  const { o, d } = THINGS[k]
  return `<g class="m-eaten" data-k="${k}" transform="translate(${px} ${py}) rotate(${turn}) scale(${s})"><path class="m-teeth" d="${o}"/><path class="m-o" fill-rule="evenodd" d="${o}"/>${d}</g>`
}
/** Height and half width of the heap at each step, in the units of the drawing (600 wide, 1000 tall, feet at the bottom). */
const SIZE = [[0, 0], [150, 170], [215, 205], [310, 232], [440, 258], [570, 278], [730, 292], [965, 300]]
const METAL = ['c-0', 'c-1', 'c-2', 'c-3', 'c-4']
const HEAP = (() => {
  const q = rnd(8821), steps: string[] = []
  for (let s = 1; s < SIZE.length; s++) {
    const [h, w] = SIZE[s], [h0] = SIZE[s - 1], g: string[] = []
    const half = (y: number) => w * Math.sqrt(Math.max(0, 1 - (y / h) ** 1.9)) // how wide the heap is at a height
    // the dark inside, so that no light passes between the pieces
    const edge = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14, y = Math.sin(a) * h * .93; return `${f1(300 - Math.cos(a) * w * .9 + (q() - .5) * 16)} ${f1(1000 - y)}` })
    g.push(`<path class="m-core" d="M${300 - w * .92 | 0} 1000L${edge.join('L')}L${300 + w * .92 | 0} 1000Z"/>`)
    for (let i = 0; i < 3 + s; i++) { const y = h0 * .5 + q() * (h * .8 - h0 * .5), b = half(y) * .8; g.push(`<path class="m-cable ${METAL[i % 5]}" d="M${300 - b | 0} ${1000 - y + 30 | 0}Q${300 + (q() - .5) * 200 | 0} ${1000 - y - 60 + q() * 170 | 0} ${300 + b | 0} ${1000 - y + q() * 50 | 0}"/>`) }
    // pieces from the ground up, row over row, until hardly any dark is left between them
    const row = 46 + s * 2.5
    for (let y = 22, k = 0; y < h * .97; y += row * .8, k++) {
      const b = half(y), many = Math.max(1, Math.round(b * 2 / row))
      for (let i = 0; i < many; i++) {
        const r = row * (.34 + q() * q() * .62), px = 300 - b + (i + .5 + (q() - .5) * .7) * (b * 2 / many)
        g.push(gear(px, Math.min(1000 - r * .55, 1000 - y + (q() - .5) * row * .6), r, Math.max(8, Math.round(r * .42)), METAL[Math.floor(q() * 5)], q() * 3))
      }
    }
    g.push(screw(300 - half(h * .4) * .7, 1000 - h * .42, 90 + s * 8, 15, -24 + q() * 60, METAL[s % 5]))
    // a belt between two pulleys
    const bx = 300 + half(h * .55) * .25, by = 1000 - h * .55
    g.push(`<path class="m-belt" d="M${f1(bx - 40)} ${f1(by - 17)}L${f1(bx + 44)} ${f1(by - 9)}M${f1(bx - 40)} ${f1(by + 17)}L${f1(bx + 44)} ${f1(by + 9)}"/>${gear(bx - 40, by, 17, 24, 'c-2')}${gear(bx + 44, by, 10, 18, 'c-3')}`)
    steps.push(g.join(''))
  }
  return steps
})()
const GIVEN: [number, string][] = [
  [2, screw(150, 930, 250, 34, -17, 'c-1')],
  [3, eaten('spoon', 232, 742, 1.15, -28)],
  [4, eaten('kettle', 330, 590, 1.05, 12)],
  [5, eaten('pan', 140, 520, 1.05, -58) + eaten('scissors', 330, 470, 1, 20)],
  [6, eaten('bell', 226, 300, 1.2, -9)],
  [7, eaten('nail', 170, 330, .8, 40) + eaten('nail', 420, 380, .8, -50) + eaten('nail', 330, 190, .8, 80) + eaten('key', 262, 118, 1.15, 24)],
]
const top = (s: number) => 1000 - SIZE[s][0] - 46
/** Inside a <use> the rules of the page, which begin at its root, do not reach: the paint goes with each piece, and only the colours come from outside. */
const EDGE = 'stroke:#20150e;stroke-width:2;stroke-linejoin:round', LINE = 'fill:none;stroke:#20150e'
const PAINT: Record<string, string> = {
  ...Object.fromEntries(METAL.map((c, i) => [c, `fill:var(--c${i});${EDGE}`])), ...Object.fromEntries(METAL.map((c) => [`m-cable ${c}`, 'fill:none;stroke:var(--cab);stroke-width:7'])),
  'm-core': 'fill:#2a1c13', 'm-in': 'fill:#20150e', 'm-belt': `${LINE};stroke-width:6`, 'm-th': `${LINE};stroke-width:3`, 'm-teeth': `${LINE};stroke-width:17;stroke-dasharray:7 6`,
  'm-o': `fill:var(--new);${EDGE}`, 'm-l': 'fill:none;stroke:var(--shine);stroke-width:4;stroke-linecap:round', 'm-h': 'fill:#4a3a2c',
}
const paint = (d: string) => d.replace(/class="m-arm" style="/g, 'style="fill:none;stroke:var(--arm);').replace(/class="([^"]+)"/g, (was, c: string) => (PAINT[c] ? `style="${PAINT[c]}"` : was))
/** Every step, drawn once, hidden. heap() shows one of them; the colours come from the svg that shows it. */
export const heaps = () => `<svg class="m-defs" width="0" height="0" aria-hidden="true">${HEAP.map((d, i) => `<g id="m882-${i + 1}">${paint(d + GIVEN.filter(([s]) => s <= i + 1).map(([, e]) => e).join(''))}</g>`).join('')}</svg>`
/** The heap at a step, 1 to 7. */
export const heap = (s: number, cls = '') => `<svg class="m-heap ${cls}" data-step="${s}" viewBox="-10 ${top(s)} 620 ${1000 - top(s)}" aria-hidden="true"><use href="#m882-${s}"/></svg>`
