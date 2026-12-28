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
