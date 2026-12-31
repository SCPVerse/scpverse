// What came off the clothes: calico hair (orange, brown, white), a scrap of giant ivy, red earth, crumbs, salt and grass.
// All of it is drawn from a seed, so the same turn always holds the same things.
type Rnd = () => number
const seeded = (n: number): Rnd => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646 }
const f = (v: number) => v.toFixed(1)
const COAT = ['#c4611b', '#d9792c', '#a94c12', '#3e2718', '#5a3a24', '#2c1b11']

/** One hair: a thin curve with a taper made of two strokes; the white ones carry their shadow so that the paper shows them. */
function hair(x: number, y: number, len: number, a: number, bend: number, ink: string, w = 1.7): string {
  const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len
  const mx = x + Math.cos(a + bend) * len * 0.55, my = y + Math.sin(a + bend) * len * 0.55
  const d = `M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`
  return ink === '#fff' ? `<path d="${d}" stroke="#a79f92" stroke-width="${w + 1.3}"/><path d="${d}" stroke="#fff" stroke-width="${w}"/>` : `<path d="${d}" stroke="${ink}" stroke-width="${w}"/>`
}
const box = (w: number, h: number, inner: string) => `<svg class="k-art" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g fill="none" stroke-linecap="round">${inner}</g></svg>`
const many = (n: number, one: (i: number) => string) => Array.from({ length: n }, (_, i) => one(i)).join('')
const coat = (r: Rnd) => (r() < 0.2 ? '#fff' : COAT[Math.floor(r() * COAT.length)])

/** A tuft that landed all at once: thick in the middle, loose at the rim. */
export function tuft(): string {
  const r = seeded(77)
  return box(340, 250, many(190, () => {
    const t = r() * 6.283, d = Math.sqrt(r()) * (r() < 0.8 ? 74 : 122)
    return hair(170 + Math.cos(t) * d * 1.15, 125 + Math.sin(t) * d * 0.74, 34 + r() * 44, 0.35 + Math.sin(t) * 0.7 + (r() - 0.5) * 1.5, (r() - 0.5) * 1.3, coat(r), 1.2 + r())
  }))
}
/** The hair of the goodbye: a few, side by side, the way a hand leaves them. */
export function few(): string {
  const r = seeded(19)
  return box(420, 150, many(15, (i) => hair(26 + i * 21 + r() * 14, 88 + Math.sin(i * 0.7) * 18 + r() * 12, 66 + r() * 44, -0.32 + r() * 0.3, 0.5 + r() * 0.35, i % 3 === 0 ? COAT[0] : i % 3 === 1 ? COAT[3] : '#fff', 2.3)))
}
/** Torn from a leaf so large that this is only the space between two of its veins. */
export const leaf = (): string => `<svg class="k-art" viewBox="0 0 340 250" aria-hidden="true">
  <path d="M-60 236 -60 40 -8 28 14 8 58 22 92 2 148 14 190 -6 236 20 288 8 302 44 330 58 316 104 336 132 304 158 312 190 262 200 246 232 200 222 176 246 118 230 82 252 30 236 -10 250Z" fill="#2f7a45"/>
  <path d="M-60 60 -60 40 -8 28 14 8 58 22 92 2 148 14 190 -6 236 20 288 8 302 44 330 58 325 74 294 58 284 24 236 34 190 9 148 28 94 17 58 36 16 24 -4 42Z" fill="#8cbf74"/>
  <path d="M-60 214C70 176 200 120 320 62" stroke="#c6e29b" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M12 190C18 212 30 230 44 238M106 154C116 184 138 212 160 236M196 118C212 150 236 180 262 196M40 180C30 140 30 80 46 26M136 142C128 104 132 56 146 18M226 106C220 76 226 44 240 24M262 90C278 110 298 124 322 130" stroke="#a9d07f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M116 176l34-6M130 200l38-8M206 144l38-12M222 166l42-14M32 116l40-6M34 80l46-2M130 100l36-6M132 66l40-6M222 70l30-6M-20 128l44-10M-24 90l48-6" stroke="#8fc06d" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>`
/** Red earth, from falling over backwards. */
export function earth(): string {
  const r = seeded(4041)
  const ink = ['#9a4a25', '#7c3819', '#b7673a', '#5c2a14']
  return box(340, 250, many(230, () => {
    const t = r() * 6.283, d = Math.sqrt(r()) * 118, s = 1 + r() * r() * 9
    const x = 170 + Math.cos(t) * d * 1.3, y = 128 + Math.sin(t) * d * 0.78
    return `<path d="M${f(x - s)} ${f(y + s * 0.3)}L${f(x - s * 0.3)} ${f(y - s * 0.8)}L${f(x + s * 0.9)} ${f(y - s * 0.4)}L${f(x + s * 0.7)} ${f(y + s * 0.7)}Z" fill="${ink[Math.floor(r() * 4)]}" stroke="none"/>`
  }))
}
/** Pizza, wiped off on a trouser leg: crust, a thread of cheese and the round mark of the oil. */
export function crumbs(): string {
  const r = seeded(618)
  const ink = ['#d9a441', '#b97f2c', '#e8c071', '#8d5a1f']
  return box(340, 250, `<ellipse cx="190" cy="138" rx="112" ry="74" fill="#e9d9a4" opacity=".7"/><ellipse cx="190" cy="138" rx="112" ry="74" stroke="#cfb86f" stroke-width="2"/>
    ${many(46, () => {
      const s = 3 + r() * r() * 17, x = 60 + r() * 230, y = 60 + r() * 140
      const p = Array.from({ length: 7 }, (_, k) => { const q = (k / 7) * 6.283, l = s * (0.7 + r() * 0.5); return `${f(x + Math.cos(q) * l)} ${f(y + Math.sin(q) * l * 0.8)}` })
      return `<path d="M${p.join('L')}Z" fill="${ink[Math.floor(r() * 4)]}" stroke="#6f4414" stroke-width="1" stroke-linejoin="round"/>`
    })}<path d="M92 92C130 70 150 128 196 104S250 84 262 112" stroke="#b98a24" stroke-width="9"/><path d="M92 92C130 70 150 128 196 104S250 84 262 112" stroke="#f4d67c" stroke-width="6"/>`)
}
/** Dried sea: grains, each with a lit side. */
export function salt(): string {
  const r = seeded(909)
  return box(340, 250, many(70, () => {
    const s = 2.5 + r() * 5.5, x = 40 + r() * 260, y = 36 + r() * 178, a = Math.round(r() * 90)
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})" stroke="#6d8791" stroke-width="1.3" stroke-linejoin="round"><path d="M${f(-s)} ${f(-s)}H${f(s)}V${f(s)}H${f(-s)}Z" fill="#e4f0f2"/><path d="M${f(-s)} ${f(-s)}L${f(s)} ${f(s)}H${f(-s)}Z" fill="#a9c3cb" stroke="none"/></g>`
  }))
}
/** Blades of grass, still damp. */
export function grass(): string {
  const r = seeded(31)
  const ink = ['#3f7d2e', '#5f9a36', '#2f6428', '#86ad45']
  return box(340, 250, many(17, () => {
    const x = 60 + r() * 200, y = 60 + r() * 150, a = -0.9 + r() * 1.5, l = 70 + r() * 70, w = 3 + r() * 3
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, mx = x + Math.cos(a - 0.35) * l * 0.5, my = y + Math.sin(a - 0.35) * l * 0.5
    return `<path d="M${f(x)} ${f(y)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}Q${f(mx + w)} ${f(my + w * 1.6)} ${f(x + w * 0.4)} ${f(y + w)}Z" fill="${ink[Math.floor(r() * 4)]}"/>`
  }) + many(6, () => { const x = 80 + r() * 180, y = 70 + r() * 110; return `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#dcebf0" stroke="#7d9aa4" stroke-width="1.500"/><circle cx="${f(x - 2)}" cy="${f(y - 2)}" r="1.800" fill="#fff"/>` }))
}
/** Nothing stuck here: only the pen, going round an empty place. */
export const empty = (): string => `<svg class="k-art" viewBox="0 0 340 250" aria-hidden="true"><path d="M92 74C146 26 268 40 284 112C298 182 206 220 128 200C52 180 44 104 112 66" fill="none" stroke="#1f3f8f" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/></svg>`
/** Cat hair gets everywhere: single ones along both edges of the strip, from the first turn to the last but one. */
export function strays(): string {
  const r = seeded(512)
  return `<div class="k-strays" aria-hidden="true">${many(34, (i) => `<svg viewBox="0 0 90 60" style="top:${f(3 + i * 2.46 + r())}%;${i % 2 ? 'left' : 'right'}:${f(r() * 1.2 - 1)}%"><g fill="none" stroke-linecap="round">${hair(12 + r() * 20, 12 + r() * 34, 34 + r() * 22, (r() - 0.5) * 1.8, (r() - 0.5) * 1.5, coat(r), 1.7)}</g></svg>`)}</div>`
}
/** Hair still on the cloth, on both sides of the roller. */
export function loose(n: number): string {
  const r = seeded(n)
  return `<svg class="k-loose" viewBox="0 0 260 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke-linecap="round">${many(46, () => hair(r() * 250, r() * 890, 26 + r() * 34, r() * 6.283, (r() - 0.5) * 1.4, r() < 0.4 ? '#f3e9da' : ['#d9792c', '#e08d49', '#1f130c'][Math.floor(r() * 3)], 1.6))}</g></svg>`
}

/** The title, made of nothing but hair: the letters are painted dark, then covered by thousands of hairs that lie one way. */
export function fur(h1: HTMLElement, canvas: HTMLCanvasElement): void {
  const R = h1.getBoundingClientRect()
  const pad = Math.round(R.width * 0.09)
  const k = Math.min(2, devicePixelRatio || 1)
  const W = R.width + pad * 2, H = R.height + pad * 2
  const mask = document.createElement('canvas')
  for (const c of [canvas, mask]) { c.width = Math.round(W * k); c.height = Math.round(H * k) }
  canvas.style.cssText = `width:${W}px;height:${H}px;left:${-pad}px;top:${-pad}px`
  const m = mask.getContext('2d', { willReadFrequently: true })!
  const css = getComputedStyle(h1)
  m.scale(k, k)
  m.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`
  m.textBaseline = 'alphabetic'
  h1.querySelectorAll('span').forEach((s) => {
    const q = s.getBoundingClientRect()
    const t = m.measureText(s.textContent!)
    const up = t.fontBoundingBoxAscent, down = t.fontBoundingBoxDescent
    m.fillText(s.textContent!, q.left - R.left + pad, q.top - R.top + pad + q.height / 2 + (up - down) / 2)
  })
  if (!mask.width || !mask.height) return
  const data = m.getImageData(0, 0, mask.width, mask.height).data
  const inside = (x: number, y: number) => data[(Math.round(y * k) * mask.width + Math.round(x * k)) * 4 + 3] > 120
  const g = canvas.getContext('2d')!
  g.drawImage(mask, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = '#6d3512'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.globalCompositeOperation = 'source-over'
  g.scale(k, k)
  g.lineCap = 'round'
  const r = seeded(2024)
  const size = parseFloat(css.fontSize)
  // the coat of a calico comes in patches
  const patch = (x: number, y: number) => Math.sin(x / size * 2.7 + 1) + Math.sin(y / size * 3.4 + x / size * 1.3) + Math.sin((x - y) / size * 1.9)
  const total = Math.min(15000, Math.round((W * H) / 11))
  for (let i = 0; i < total; i++) {
    const x = r() * W, y = r() * H
    if (!inside(x, y)) continue
    const p = patch(x, y)
    const deep = [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b]) => inside(x + a * size * 0.055, y + b * size * 0.055))
    const l = size * (0.07 + r() * 0.1)
    const a = 0.5 + Math.sin(x / size) * 0.5 + (r() - 0.5) * 1.1
    g.strokeStyle = p > 1.05 ? (deep ? (r() < 0.8 ? '#fbf4e6' : '#d8c4a6') : '#7a4a26') : p < -0.5 ? ['#2c1b11', '#4a2d1a', '#3e2718'][i % 3] : ['#c4611b', '#b4540f', '#a94c12', '#ce6c22'][i % 4]
    g.lineWidth = 0.8 + r() * 0.9
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.cos(a + 0.5) * l * 0.5, y + Math.sin(a + 0.5) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
}
