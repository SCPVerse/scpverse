// The paper of SCP-140, seen by its edges: leaves pressed together that part wherever there is something to read, the ink that ran in
// between them, and the black boards. All drawn from a fixed seed, so both languages and the calm mode get the same book.
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const f = (n: number) => n.toFixed(1)

/** Leaves between two openings. h: height at the sides. a: how deep the opening above pushes them down. b: how far the one below pushes them up. */
export function leaves(h: number, a: number, b: number, seed: number): string {
  const r = rnd(seed), n = Math.max(6, Math.round(h / 5)), P = 24
  const bow = (i: number) => { const u = Math.abs(i / P * 2 - 1); return 1 - u ** 2.6 }
  const at: number[] = [0]
  for (let k = 1; k < n; k++) at.push((k + (r() - 0.5) * 0.7) / n)
  at.push(1)
  const line = (t: number) => Array.from({ length: P + 1 }, (_, i) => { const top = a * bow(i), low = h - b * bow(i); return `${f(i / P * 1000)} ${f(top + (low - top) * t)}` })
  let s = `<path d="M${line(0).join('L')}L${line(1).reverse().join('L')}Z" fill="#f3f1ea"/>`
  at.forEach((t, k) => { const edge = k === 0 || k === n; s += `<path d="M${line(t).join('L')}" fill="none" stroke="${edge ? '#6d6a62' : r() > 0.8 ? '#8f8b80' : '#bcb8ac'}" stroke-width="${edge ? 1.6 : f(0.7 + r() * 0.9)}" vector-effect="non-scaling-stroke"/>` })
  return `<svg class="l-gap" style="height:${h}px;--a:${a}px;--b:${b}px" viewBox="0 0 1000 ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${s}</svg>`
}

/** Ink poured on the edges: a pool in the middle, and what the paper drank along each leaf. Dark, never red. */
export function stain(seed: number): string {
  const r = rnd(seed), W = 900, H = 300, cx = 430
  let s = ''
  for (let y = 26; y < H - 22; y += 5) {
    const k = Math.sqrt(Math.max(0, 1 - ((y - H / 2) / (H / 2 - 16)) ** 2)), l = k * (150 + r() * 210), q = k * (150 + r() * 250)
    s += `<path d="M${f(cx - l)} ${y}Q${cx} ${f(y - 3.4)} ${f(cx + q)} ${y}Q${cx} ${f(y + 3.4)} ${f(cx - l)} ${y}Z" opacity="${f(0.55 + r() * 0.45)}"/>`
  }
  const pts = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * Math.PI * 2, k = 0.86 + r() * 0.2; return [cx + Math.cos(t) * 205 * k, H / 2 + Math.sin(t) * 108 * k] })
  const mid = (i: number) => { const p = pts[i % 40], q = pts[(i + 1) % 40]; return `${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}` }
  s += `<path d="M${mid(0)}${pts.map((_, i) => { const p = pts[(i + 1) % 40]; return `Q${f(p[0])} ${f(p[1])} ${mid(i + 1)}` }).join('')}Z"/>`
  for (let i = 0; i < 16; i++) { const t = r() * Math.PI * 2, d = 1.1 + r() * 0.5; s += `<ellipse cx="${f(cx + Math.cos(t) * 270 * d)}" cy="${f(H / 2 + Math.sin(t) * 92 * d)}" rx="${f(2 + r() * 9)}" ry="${f(2 + r() * 5)}"/>` }
  return `<svg class="l-ink" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><g fill="#14151c">${s}</g></svg>`
}

/** The corner the missile took: the leaf underneath with its old lines, the shadow of the torn leaf on it, and the light fibre of the torn
 *  edge. Stretched to the box, so the widths that must hold on a phone are strokes that do not scale. Colours are the style sheet's. */
export function tear(seed: number): string {
  const r = rnd(seed), rough: [number, number][] = [[164, 0], [142, 36], [108, 66], [124, 99], [70, 132], [56, 168], [94, 192], [78, 222], [132, 252], [168, 279], [186, 300]]
  const edge: [number, number][] = [rough[0]]
  rough.slice(1).forEach(([x, y], i) => { const [a, b] = rough[i]; for (let k = 1; k <= 7; k++) edge.push([a + (x - a) * k / 7 + (k < 7 ? (r() - 0.5) * 17 : 0), b + (y - b) * k / 7 + (k < 7 ? (r() - 0.5) * 2.6 : 0)]) })
  const line = (p: [number, number][]) => p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')
  const band = (w: () => number) => `M${line(edge)}L${line(edge.map(([x, y]): [number, number] => [x + w(), y]).reverse())}Z`
  let words = '', hair = ''
  for (let y = 36; y < 280; y += 22) {
    const left = Math.max(...edge.filter((q) => Math.abs(q[1] - y) < 16).map((q) => q[0])) + 34
    const end = 340 + r() * 36
    for (let x = left; x < end;) { const w = Math.min(end - x, 5 + r() * 24); if (w > 4) words += `M${f(x)} ${y}h${f(w)}`; x += w + 6 }
  }
  for (const [x, y] of edge) for (let k = 0; k < 2; k++) hair += `M${f(x + 4)} ${f(y + (r() - 0.5) * 7)}l${f(8 + r() * 17)} ${f((r() - 0.5) * 9)}`
  return `<svg class="l-tear" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="tr-under" d="M${line(edge)}L400 300L400 0Z"/><path class="tr-words" d="${words}"/>`
    + [22, 44, 72].map((o) => `<path class="tr-shade" d="${band(() => o)}"/>`).join('')
    + `<path class="tr-lip" d="M${line(edge)}"/><path class="tr-hair" d="${hair}"/><path class="tr-fibre" d="${band(() => 5 + r() * 15)}"/></svg>`
}

/** The signature nobody can read. One stroke, used twice as it is: inside the cover and on the contract. */
export const sign = (): string => `<svg class="l-sign" viewBox="0 0 420 150" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="4.4" d="M18 96C34 40 62 12 71 33C78 58 42 118 28 127C52 92 84 68 96 78C107 88 82 113 92 112C108 110 118 74 130 78C142 84 122 113 134 112C150 108 156 30 176 16C190 10 178 70 163 114C176 84 196 74 202 84C208 96 190 114 204 112C222 106 232 78 246 82C258 88 236 116 252 112C274 104 300 18 318 21C332 28 298 106 281 140"/><path stroke-width="2.4" d="M281 140C300 96 340 68 402 52M44 58C96 44 150 40 214 46M46 136C140 119 270 121 404 98M344 84C356 78 362 88 352 92"/></g></svg>`
