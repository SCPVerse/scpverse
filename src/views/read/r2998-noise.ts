// The picture of SCP-2998: grain and nothing else. Drawn once, by a fixed sum, so every visit has the same one. The page slides two
// sheets of it very slowly past each other (r2998.css); in calm mode they stand still. Never a figure in it, not even a hint.
export function grain(): string {
  const n = 256
  const c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d')
  if (!g) return ''
  const d = g.createImageData(n, n)
  let s = 2485
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let y = 0; y < n; y++) {
    // lines of an old set: some a little lighter, and the grain runs sideways
    const row = r() * 14
    for (let x = 0; x < n;) {
      const v = 34 + row + r() ** 1.7 * 108
      for (let run = 1 + Math.floor(r() * 3); run > 0 && x < n; run--, x++) {
        const i = (y * n + x) * 4
        d.data[i] = v
        d.data[i + 1] = v + 2
        d.data[i + 2] = v + 5
        d.data[i + 3] = 255
      }
    }
  }
  g.putImageData(d, 0, 0)
  return `url(${c.toDataURL()})`
}

/** What the others saw: the set, filmed with a phone. The same grain inside, bigger and duller at each copy. */
export const pirate = () => '<div class="c-phone" aria-hidden="true"><div class="c-room"><div class="c-set"></div><i></i></div></div>'

/** The version that is all black: one bar for each of the 23 notes, with its number still showing. */
export const bars = () => {
  const w = [31, 18, 44, 26, 12, 38, 22, 29, 16, 47, 20, 33, 14, 41, 24, 11, 36, 27, 19, 45, 15, 30, 39]
  return `<div class="c-bars" aria-hidden="true">${w.map((k, i) => `<b style="--w:${k}"><sup>${i + 1}</sup></b>`).join('')}</div>`
}
