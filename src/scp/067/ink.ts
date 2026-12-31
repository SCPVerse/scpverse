// The drawings of SCP-067: the pen itself, and the tree the hand leaves behind. Everything is a stroke of ink, grown by a rule.
/** The same tree every time. */
const dice = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
const f = (n: number) => n.toFixed(1)

/** Pale green with one straight red line, oak under it, a sharp nib. The tip is at 0,0 and the body goes to the right. */
export const pen = (cork = false) => `<svg class="k-pen${cork ? ' is-corked' : ''}" viewBox="0 -22 430 44" aria-hidden="true">
  <path d="M0 0 C20 -3 36 -9 52 -11 L62 -11 L62 11 L52 11 C36 9 20 3 0 0Z" fill="#d9b45c" stroke="#5a4316" stroke-width="1.4"/><path d="M4 0H38" stroke="#5a4316" stroke-width="1.3"/><circle cx="41" cy="0" r="2.6" fill="#5a4316"/>
  <path d="M62 -11 C80 -14 100 -15 122 -15 V15 C100 15 80 14 62 11Z" fill="#7a5836"/><path d="M70 -6H120M70 1H120M74 7H120" stroke="#5c3f24" stroke-width="1.2"/>
  <rect x="122" y="-17" width="7" height="34" fill="#d9b45c"/>
  <path d="M129 -17 H392 C412 -17 424 -9 424 0 C424 9 412 17 392 17 H129Z" fill="#b9d8ae"/><path d="M129 -17 H392 C406 -17 416 -13 421 -7 H129Z" fill="#d6ebcd"/><path d="M129 17 H392 C406 17 416 13 421 8 H129Z" fill="#94b98a"/>
  <path d="M129 1.5H423" stroke="#c4262e" stroke-width="3.4"/>
  ${cork ? '<path d="M-2 -13 L46 -16 V16 L-2 13Z" fill="#c99a66" stroke="#7d5630" stroke-width="1.4"/><path d="M8 -6h4M20 5h5M31 -4h4M14 7h3M38 6h3M26 -10h3" stroke="#7d5630" stroke-width="2"/>' : ''}
</svg>`

/** Grandmother's tree, with one crooked branch: trunk and branches by thickness, bark, leaves, the house behind. Ground at y 800 of 900. */
export function tree(): string {
  const r = dice(67), limbs: string[] = ['', '', '', '', '', '', '', ''], leaves = ['', '', ''], G = 800
  let bark = ''
  const leaf = (x: number, y: number) => {
    const a = r() * 6.28, s = 6 + r() * 8, k = y > 330 ? 2 : r() < 0.5 ? 0 : 1
    const x2 = x + Math.cos(a) * s, y2 = y + Math.sin(a) * s, w = s * 0.42
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = (x + x2) / 2, my = (y + y2) / 2
    leaves[k] += `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}`
  }
  const grow = (x: number, y: number, a: number, len: number, d: number) => {
    const bend = (r() - 0.5) * 0.5, x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len
    const cx = x + Math.cos(a + bend) * len * 0.55, cy = y + Math.sin(a + bend) * len * 0.55
    limbs[d] += `M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`
    if (d >= 5) for (let i = 0; i < 4; i++) leaf(x2 + (r() - 0.5) * 34, y2 + (r() - 0.5) * 30)
    if (d === 7) return
    const n = d < 2 ? 3 : 2
    for (let i = 0; i < n; i++) grow(x2, y2, a + (i - (n - 1) / 2) * (0.64 + r() * 0.24) + (r() - 0.5) * 0.24, len * (0.74 + r() * 0.12), d + 1)
  }
  grow(720, 600, -Math.PI / 2, 92, 0)
  // the crooked one: out to the left, down, and up again
  const crook = 'M716 640C660 590 600 574 556 600C522 620 492 612 484 566'
  for (let i = 0; i < 9; i++) grow(484 + (r() - 0.5) * 34, 566 - r() * 14, -Math.PI / 2 + (r() - 0.5) * 2, 26, 5)
  for (let i = 0; i < 74; i++) {
    const t = r(), x = 688 + t * 64, y = 572 + r() * 190, l = 14 + r() * 34
    bark += `M${f(x)} ${f(y)}q${f((r() - 0.5) * 9)} ${f(l / 2)} ${f((t - 0.5) * 8)} ${f(l)}`
  }
  let grass = '', shade = ''
  for (let i = 0; i < 260; i++) { const x = r() * 1440, h = 7 + r() * 17; grass += `M${f(x)} ${f(G + 2 + r() * 10)}q${f((r() - 0.5) * 6)} ${f(-h / 2)} ${f((r() - 0.5) * 14)} ${f(-h)}` }
  for (let i = 0; i < 46; i++) { const x = 560 + r() * 380; shade += `M${f(x)} ${f(G + 12 + r() * 46)}h${f(30 + r() * 80)}` }
  let tiles = '', wall = ''
  for (let i = 0; i < 13; i++) tiles += `M${f(985 + i * 17)} 640l${f(-26 + i * 4.2)} 58`
  for (let i = 0; i < 26; i++) wall += `M${f(1150 + r() * 34)} ${f(706 + i * 3.5)}h${f(12 + r() * 26)}`
  // thick limbs are two strokes, ink and then paper on top, so that they join into one outline
  const big = [52, 32, 20, 11], thin = [2.8, 2, 1.4, 1], body = 'M668 800C690 752 692 690 694 600H746C748 690 752 752 776 800'
  const inner = (d: string, w: number, i: number) => `<path class="k-s is-paper" pathLength="1" style="--i:${i}" stroke-width="${w}" d="${d}"/>`
  const p = (d: string, w: number, i: number) => `<path class="k-s" pathLength="1" style="--i:${i}" stroke-width="${w}" d="${d}"/>`
  return `<svg class="k-tree" viewBox="0 100 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${p(crook, 26, 1)}${big.map((w, i) => p(limbs[i], w, 1 + i * 0.45)).join('')}
    ${p(body, 3.4, 0)}${p('M668 800C650 806 634 808 612 810M776 800C796 806 814 806 836 812M712 800C716 786 724 786 728 800', 3, 0)}
    ${inner(crook, 20, 1)}${big.map((w, i) => inner(limbs[i], w - 6, 1 + i * 0.45)).join('')}${inner('M720 566V690', 46, 1)}
    ${p(bark, 1.3, 1)}${p('M700 628C654 588 600 582 562 602M690 642C660 612 620 592 584 598M736 590V520M716 600V530M727 640C722 600 726 570 722 540', 1.3, 2)}
    ${thin.map((w, i) => p(limbs[i + 4], w, 2.8 + i * 0.45)).join('')}
    ${leaves.map((d, i) => p(d, [1, 1.2, 1.5][i], 3.4 + i * 0.5)).join('')}
    <g class="k-home">${p('M948 700L985 640H1206L1246 700ZM966 700V800M1226 700V800M1010 800V728H1052V800M1100 730H1146V768H1100ZM1123 730V768M1100 749H1146M1164 640V606H1186V640M1175 598c-8 -14 12 -20 3 -36c-6 -12 8 -18 4 -30', 2, 4)}
    ${p(tiles, 1.1, 4.4)}${p(wall, 1, 4.6)}</g>${p(grass, 1.2, 4.8)}${p(shade, 1.1, 5)}
  </svg>`
}
