// The drawings of SCP-048: letters scratched with a steel point, one straight stroke at a time, the enamel front of the
// plate and the ledge of the workshop. Everything is code; the words come from read.ts.

/** Strokes of each letter on a grid 4 wide and 6 high: pairs of digits x y, one group for each time the point is lifted. */
const G: Record<string, string> = {
  A: '062046 1434', B: '003041323303 0006 033344453606', C: '4130100105163645', D: '003041453606 0006', E: '40000646 0333', I: '0006', L: '000646', M: '0600234046',
  N: '06004640', O: '10304145361605 0110 0501', P: '06003041423303', R: '06003041423303 1346', S: '4130100102334445361605', T: '0040 2026', U: '000516364540', V: '002640', W: '0016233640', Y: '002340 2326',
}
export type Hand = 'deep' | 'thin' | 'hard' | 'quick' | 'new'
/** How each year held the tool: width of the line, times it went over it, how much it shook, slant. */
const HAND: Record<Hand, { w: number; n: number; j: number; k: number }> = {
  deep: { w: 0.78, n: 1, j: 0.05, k: 0 }, thin: { w: 0.2, n: 3, j: 0.17, k: -9 }, hard: { w: 0.5, n: 1, j: 0.03, k: 0 }, quick: { w: 0.27, n: 2, j: 0.24, k: 7 }, new: { w: 0.36, n: 2, j: 0.1, k: -4 },
}
/** The same scratches every time the page opens. */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647 - 0.5
}
const f = (n: number) => n.toFixed(2)

/** A word cut into the metal. `gone`: with the scratches that cancel it. */
export function scratch(word: string, hand: Hand, gone: boolean): string {
  const h = HAND[hand]
  const r = dice([...word].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 2147483646 + 1)
  let x = 0
  let d = ''
  let dots = ''
  const line = (p: [number, number][]) => {
    for (let k = 0; k < h.n; k++) d += p.map(([a, b], i) => `${i ? 'L' : 'M'}${f(a + r() * h.j * 2)} ${f(b + r() * h.j * 2)}`).join('')
    if (hand === 'hard') p.forEach(([a, b]) => (dots += `<circle cx="${f(a)}" cy="${f(b)}" r=".42"/>`))
  }
  for (const c of word) {
    const [base, mark] = c.normalize('NFD')
    if (!G[base]) {
      if (import.meta.env.DEV && base !== ' ') console.warn(`SCP-048: no strokes for ${base}`)
      x += 3
      continue
    }
    let wide = 0
    for (const s of G[base].split(' ')) line(s.match(/../g)!.map((q) => { wide = Math.max(wide, +q[0]); return [x + +q[0], +q[1]] }))
    if (mark === '\u0301') line([[x + wide / 2 - 0.3, -0.9], [x + wide / 2 + 0.9, -2]])
    x += wide + 1.7
  }
  const W = x - 1.7
  let cut = ''
  if (gone) for (let k = 0; k < 4; k++) cut += `M${f(-1 + r())} ${f(2.2 + k * 0.6 + r() * 1.8)}L${f(W * (0.5 + r() * 0.2))} ${f(2.7 + r() * 1.8)}L${f(W + 1 + r())} ${f(2 + r() * 3)}`
  return `<svg class="v-w is-${hand}" viewBox="-1.4 -2.3 ${f(W + 2.8)} 9.2" style="--r:${f((W + 2.8) / 9.2)}" aria-hidden="true" focusable="false">
    <g transform="translate(0 3) skewX(${h.k}) translate(0 -3)" stroke-width="${h.w}"><path class="v-lo" d="${d}" transform="translate(.09 .13)"/><path class="v-in" d="${d}"/>${dots && `<g class="v-pt">${dots}</g>`}</g>${cut && `<path class="v-c1" d="${cut}"/><path class="v-c2" d="${cut}"/>`}</svg>`
}

/** Tally marks: groups of five, `n` in all, the ones past `from` cut brighter. */
export function tally(n: number, from: number): string {
  const r = dice(n * 7919)
  let a = ''
  let b = ''
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5) * 6.6
    const k = i % 5
    const s = k < 4 ? `M${f(g + k * 1.15 + r() * 0.3)} ${f(0.2 + r() * 0.5)}L${f(g + k * 1.15 + r() * 0.4)} ${f(6 + r() * 0.5)}` : `M${f(g - 0.9)} ${f(4.7 + r())}L${f(g + 4.4)} ${f(1.4 + r())}`
    i < from ? (a += s) : (b += s)
  }
  return `<svg class="v-t" viewBox="-1.2 -.4 20.6 7.4" aria-hidden="true" focusable="false"><path class="v-lo" d="${a}${b}" transform="translate(.09 .13)"/><path class="v-in" d="${a}"/><path class="v-in is-x" d="${b}"/></svg>`
}

let n = 0
/** The enamel side: cream over steel, ink-blue figures, four real holes. `wire`: hanging from its nail. */
export function enamel(num: string, wire = true): string {
  const id = `v${++n}`
  const holes = [[84, 134], [516, 134], [84, 346], [516, 346]]
  return `<svg class="v-e" viewBox="${wire ? '0 0 600 410' : '30 84 540 312'}" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${id}g" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fffdf2"/><stop offset=".55" stop-color="#f7efd8"/><stop offset="1" stop-color="#e6d9b8"/></linearGradient>
      <mask id="${id}m"><rect x="0" y="0" width="600" height="410" fill="#fff"/>${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</mask></defs>
    ${wire ? '<path d="M84 134 300 26 516 134" fill="none" stroke="#5d6468" stroke-width="4"/>' : ''}
    <g mask="url(#${id}m)"><rect x="40" y="90" width="520" height="300" rx="26" fill="#1f3c88"/><rect x="51" y="101" width="498" height="278" rx="18" fill="url(#${id}g)"/>
      <rect x="62" y="112" width="476" height="256" rx="11" fill="none" stroke="#1f3c88" stroke-width="5"/>
      <text x="300" y="322" text-anchor="middle" textLength="356" lengthAdjust="spacingAndGlyphs" font-family="Archivo" font-weight="850" font-size="228" fill="#1f3c88">${num}</text>
      ${wire ? '<path d="M193 390C198 383 207 387 214 381 221 381 220 387 225 390Z" fill="#8d969a"/>' : ''}
      <path d="M62 101h250L150 379H60z" fill="#fff" opacity=".28"/></g>
    ${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10.500" fill="none" stroke="#33393c" stroke-width="3"/>`).join('')}
    ${wire ? '<circle cx="300" cy="24" r="13" fill="#d3301f"/><path d="M292 19a10 10 0 0 1 9-5" fill="none" stroke="#ff9c86" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`
}

/** What lies on the ledge under the plate: the point that did the scratching, hammer, punches, the pot of blue. */
export const tools = () => `<svg class="v-tl" viewBox="0 0 620 150" aria-hidden="true" focusable="false">
  <g transform="translate(6 134) rotate(-3)"><rect x="0" y="-9" width="92" height="12" rx="5" fill="#8a4b22"/><rect x="92" y="-7" width="16" height="8" fill="#c9a24a"/><path d="M108-7l92 3-92 5z" fill="#6d757a"/></g>
  <g transform="translate(236 0)"><rect x="0" y="134" width="150" height="13" rx="6" fill="#a8622e"/><path d="M142 146V96q0-8 8-8h16q8 0 8 8v50z" fill="#4a5256"/><path d="M147 142V100" stroke="#97a1a5" stroke-width="4" stroke-linecap="round"/><ellipse cx="158" cy="88" rx="14" ry="9" fill="#5d666a"/></g>
  <g fill="#737c81"><path d="M444 147V74h16v73zM466 147V66h16v81zM488 147V78h16v69z"/><path d="M444 86h16M466 78h16M488 90h16" stroke="#424a4e" stroke-width="3"/><path d="M448 82v62M470 74v70M492 86v58" stroke="#b5bec2" stroke-width="3"/></g>
  <g transform="translate(528 0)"><path d="M58 86 84 6" stroke="#a8622e" stroke-width="7" stroke-linecap="round"/><path d="M4 84h72l-5 63H9z" fill="#dfe3e0"/><path d="M13 92l4 48" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="40" cy="84" rx="36" ry="8" fill="#1f3c88"/><path d="M24 90c0 12 1 24 6 24s4-14 5-23z" fill="#1f3c88"/></g></svg>`
