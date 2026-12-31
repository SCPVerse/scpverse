// The fireplace, at the size of the screen: where one goes in, and where one comes back to. Paper again, but at night.
const n = (q: number) => Math.round(q * 10) / 10
const SH = 'transform="translate(2 5)" fill="rgb(3 8 6 / .5)"'
const cut = (d: string, f: string, more = '') => `<path d="${d}" ${SH}/><path d="${d}" fill="${f}" ${more}/>`
const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`
const rnd = (i: number) => { const q = Math.sin(i * 127.1 + 11.7) * 43758.5453; return q - Math.floor(q) }

export interface Mouth { x: number; y: number; w: number; h: number; floor: number }
export const mouth = (W: number, H: number, tall: boolean): Mouth => {
  const floor = tall ? H - Math.max(170, H * 0.235) : H * 0.83
  const w = tall ? Math.min(W * 0.64, 460) : Math.min(H * 0.46, W * 0.32)
  const h = tall ? Math.min(w * 1.02, floor - 256 - w * 0.26) : w * 1.02
  return { w, h, x: tall ? (W - w) / 2 : W * 0.68 - w / 2, y: floor - h, floor }
}
const arch = (m: Mouth, k = 0) => `M${n(m.x - k)} ${n(m.floor)}V${n(m.y + m.w * 0.24)}Q${n(m.x + m.w / 2)} ${n(m.y - m.w * 0.13 - k * 1.6)} ${n(m.x + m.w + k)} ${n(m.y + m.w * 0.24)}V${n(m.floor)}z`

/** One tongue of flame, w wide, its foot at 0,0. */
const tongue = (w: number, h: number, lean: number) => `M${n(-w / 2)} 0C${n(-w * 0.72)} ${n(-h * 0.36)} ${n(-w * 0.1)} ${n(-h * 0.5)} ${n(lean)} ${n(-h)}C${n(lean + w * 0.12)} ${n(-h * 0.62)} ${n(w * 0.76)} ${n(-h * 0.42)} ${n(w / 2)} 0Q0 ${n(w * 0.16)} ${n(-w / 2)} 0z`
export const flames = (w: number) => {
  const rows: [string, number, number[][]][] = [
    ['#a8361a', 1, [[-0.3, 0.34, 0.5, -10], [0.02, 0.42, 0.78, 8], [0.31, 0.32, 0.46, 12]]],
    ['#d9582b', 0.92, [[-0.22, 0.32, 0.42, 9], [0.08, 0.38, 0.62, -9], [0.29, 0.24, 0.32, -5]]],
    ['#f2a23a', 0.8, [[-0.14, 0.27, 0.32, -6], [0.1, 0.28, 0.44, 7]]],
    ['#ffe7ad', 0.6, [[-0.04, 0.2, 0.2, 4], [0.13, 0.15, 0.26, -4]]],
  ]
  return rows.map(([c, k, list], i) => `<g class="fl fl-${i}">${list.map(([x, a, b, l]) => `<path transform="translate(${n(x * w)} 0)" d="${tongue(a * w * k, b * w, l)}" fill="${c}"/>`).join('')}</g>`).join('')
}
export const hearth = (W: number, H: number, tall: boolean) => {
  const m = mouth(W, H, tall)
  const cx = m.x + m.w / 2
  const side = m.w * (tall ? 0.24 : 0.3)
  const L = m.x - side, bw = m.w + side * 2
  const top = m.y - m.w * 0.16
  const bh = m.w * 0.088
  let bricks = ''
  for (let r = 0, y = m.floor - bh; y > top - bh * 0.4; r++, y -= bh) {
    const k = 7
    for (let i = -1; i < k; i++) {
      const w = bw / k
      const x0 = Math.max(L, L + (i + (r % 2 ? 0.5 : 0)) * w), x1 = Math.min(L + bw, L + (i + 1 + (r % 2 ? 0.5 : 0)) * w)
      if (x1 - x0 < 6) continue
      bricks += `<path d="${box(x0 + 1.5, y + 1.5, x1 - x0 - 3, bh - 3)}" fill="${['#3d5344', '#46604d', '#354a3d', '#4d6853'][Math.floor(rnd(r * 13 + i * 5) * 4)]}"/>`
    }
  }
  let wall = ''
  const st = Math.max(46, W / 22)
  for (let x = cx % (st * 2) - st * 2; x < W; x += st * 2) wall += `<path d="${box(x, 0, st, m.floor)}" fill="#16291f"/>`
  let boards = ''
  const fl = H - m.floor
  for (let i = 0; i < 4; i++) boards += `<path d="M0 ${n(m.floor + fl * [0.02, 0.2, 0.46, 0.8][i])}H${W}" stroke="#1d130c" stroke-width="${2 + i}"/>`
  const slab = m.w * 0.1
  // a frame somebody left empty, with nothing engraved on its plate
  const fr = Math.min(m.w * 0.34, (top - slab) * 0.62)
  const frame = !tall && fr > 40 ? cut(`M${n(cx - fr * 0.42)} ${n(top - slab - fr * 1.12)}h${n(fr * 0.84)}v${n(fr)}h${n(-fr * 0.84)}z`, '#6e5637') + `<path d="${box(cx - fr * 0.33, top - slab - fr * 1.03, fr * 0.66, fr * 0.82)}" fill="#c9b88f"/><path d="${box(cx - fr * 0.14, top - slab - fr * 0.185, fr * 0.28, fr * 0.055)}" fill="#eadfc6"/>` : ''
  const rail = (s: number) => box(cx + s * m.w * 0.17 - m.w * 0.02, m.y - m.h * 0.6, m.w * 0.04, m.h * 1.62)
  const ladder = `<g class="hz-ladder">${cut(rail(-1), '#b9a77e')}${cut(rail(1), '#b9a77e')}${Array.from({ length: 10 }, (_, i) => cut(box(cx - m.w * 0.2, m.y - m.h * 0.5 + i * m.h * 0.15, m.w * 0.4, m.w * 0.036), '#eadfc6')).join('')}</g>`
  const leaves = Array.from({ length: 9 }, (_, i) => `<path transform="translate(${n(cx + (rnd(i) - 0.5) * m.w * 2.1)} ${n(m.floor + fl * (0.1 + rnd(i + 20) * 0.22))}) rotate(${n(rnd(i + 40) * 360)})" d="M0 0C-7 -4 -7 -14 0 -20C7 -14 7 -4 0 0z" fill="${['#8a6a43', '#a5855a', '#6f5233'][i % 3]}"/>`).join('')
  return `<rect width="${W}" height="${H}" fill="#132219"/>${wall}
    <path d="${box(0, m.floor, W, fl)}" fill="#33231a"/>${boards}<path class="hz-pool" d="M${n(cx - m.w * 0.5)} ${n(m.floor)}L${n(cx - m.w * 1.15)} ${H}H${n(cx + m.w * 1.15)}L${n(cx + m.w * 0.5)} ${n(m.floor)}z" fill="#d9582b" opacity=".2"/>
    ${cut(box(L + side * 0.3, 0, bw - side * 0.6, top), '#1f3829')}${frame}
    ${cut(box(L, top - 4, bw, m.floor - top + 4), '#22322a')}${bricks}
    ${cut(`M${n(L - side * 0.24)} ${n(top - slab)}h${n(bw + side * 0.48)}l${n(-side * 0.18)} ${n(slab)}h${n(-bw - side * 0.12)}z`, '#d8caa6')}
    <g class="hz-mouth" style="transform-origin:${n(cx)}px ${n(m.floor)}px"><path d="${arch(m, m.w * 0.05)}" fill="#c9b88f"/><path d="${arch(m)}" fill="#0b0705"/><path class="hz-lit" d="${arch(m, -m.w * 0.06)}" fill="#5a1d0e" opacity=".55"/>
      <clipPath id="tb-arch"><path d="${arch(m)}"/></clipPath><g clip-path="url(#tb-arch)">${ladder}<g transform="translate(${n(cx)} ${n(m.floor - m.w * 0.07)})"><g class="hz-seat">${flames(m.w)}</g></g></g>
      <path d="${box(cx - m.w * 0.34, m.floor - m.w * 0.085, m.w * 0.62, m.w * 0.06)}" fill="#2a1a10" transform="rotate(-3 ${n(cx)} ${n(m.floor)})"/><path d="${box(cx - m.w * 0.26, m.floor - m.w * 0.075, m.w * 0.6, m.w * 0.058)}" fill="#3a2415" transform="rotate(4 ${n(cx)} ${n(m.floor)})"/></g>${leaves}`
}

/** The old well: the way in and the way out, the only thing in there that keeps its place. */
export const WELL = (() => {
  /** How far down the round front wall hangs at x. */
  const sag = (x: number) => 30 * Math.sqrt(Math.max(0, 1 - ((x - 150) / 116) ** 2))
  let b = ''
  for (let r = 0; r < 4; r++) for (let i = -1; i < 7; i++) {
    const x0 = Math.max(38, 38 + (i + (r % 2) * 0.5) * 32), x1 = Math.min(262, 70 + (i + (r % 2) * 0.5) * 32)
    if (x1 - x0 < 5) continue
    const y0 = 240 + r * 21 + sag(x0), y1 = 240 + r * 21 + sag(x1)
    b += `<path d="M${n(x0 + 1)} ${n(y0)}L${n(x1 - 1)} ${n(y1)}V${n(y1 + 19)}L${n(x0 + 1)} ${n(y0 + 19)}z" fill="${['#8f8a72', '#a59f84', '#7b7863', '#b3ad92'][Math.floor(rnd(r * 9 + i * 7) * 4)]}"/>`
  }
  const moss = Array.from({ length: 9 }, (_, i) => `<path transform="translate(${n(48 + rnd(i) * 200)} ${n(272 + rnd(i + 5) * 60)}) rotate(${n(150 + rnd(i + 9) * 60)})" d="M0 0C-7 -4 -7 -14 0 -20C7 -14 7 -4 0 0z" fill="#4f7350"/>`).join('')
  return `<svg class="tb-well" viewBox="0 0 300 360" aria-hidden="true"><path d="M34 232h232v94q-116 48 -232 0z" ${SH}/><path d="M34 232h232v94q-116 44 -232 0z" fill="#3a3d32"/>${b}<ellipse cx="150" cy="232" rx="118" ry="30" fill="#0b0705"/><path d="M32 232a118 30 0 0 1 236 0" fill="none" stroke="#8f8a72" stroke-width="11"/><path d="M126 262V198M174 262V198M121 212h58M123 230h54" stroke="#c9b88f" stroke-width="6" stroke-linecap="round"/><path d="M32 232a118 30 0 0 0 236 0" fill="none" stroke="#c4bd9f" stroke-width="13" stroke-linecap="round"/>${moss}</svg>`
})()

/** A hand made of paper, the left one; the other is its mirror. */
export const HAND = `<svg viewBox="0 0 160 220" aria-hidden="true"><path d="M30 220C28 170 34 150 48 130C40 108 36 84 46 80C56 78 62 96 68 112L74 60C76 48 90 48 91 61L92 104L104 52C108 40 121 44 119 57L112 108L128 68C133 58 145 63 142 75L128 122C146 112 158 116 152 128C140 146 124 160 116 176L114 220z" fill="rgb(3 8 6 / .45)" transform="translate(3 7)"/><path d="M30 220C28 170 34 150 48 130C40 108 36 84 46 80C56 78 62 96 68 112L74 60C76 48 90 48 91 61L92 104L104 52C108 40 121 44 119 57L112 108L128 68C133 58 145 63 142 75L128 122C146 112 158 116 152 128C140 146 124 160 116 176L114 220z" fill="#2e5039"/><path d="M68 112q6 12 4 22M92 104l-1 16M112 108l-5 14" stroke="#1c3327" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 220l4 -34q46 10 92 -2l4 36z" fill="#eadfc6"/></svg>`

/** What a word grows when it is used a second time. From the left edge to the right one, at height y. */
export const bramble = (W: number, y: number) => {
  const c = [[-30, 50], [W * 0.14, 60], [W * 0.2, -40], [W * 0.4, -6], [W * 0.6, 28], [W * 0.62, 50], [W * 0.76, 4], [W * 0.88, -38], [W * 0.95, -62], [W + 40, -50]].map(([a, b]) => [a, b + y])
  const d = `M${c[0].map(n).join(' ')}C${c.slice(1).map((q) => q.map(n).join(' ')).join(' ')}`
  /** A point of the branch, 0 to 1. */
  const on = (t: number) => {
    const s = Math.min(2, Math.floor(t * 3))
    const k = t * 3 - s
    const w = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3]
    return [0, 1].map((a) => w.reduce((q, v, i) => q + v * c[s * 3 + i][a], 0))
  }
  const k = Math.max(10, Math.round(W / 52))
  const lf = Array.from({ length: k }, (_, i) => {
    const t = (i + 0.7) / (k + 0.4)
    const [px, py] = on(t)
    const up = i % 2
    return `<g transform="translate(${n(px)} ${n(py + (up ? -9 : 9))}) rotate(${n(up ? 8 + rnd(i) * 44 : 128 + rnd(i) * 44)})"><path class="br-l" style="--d:${n(120 + t * 700)}ms" d="M0 0C-14 -9 -13 -32 0 -48C13 -32 14 -9 0 0z" fill="${i % 3 ? '#4f7350' : '#8fae6a'}"/></g>`
  }).join('')
  return `${lf}<path d="${d}" class="br br-s" pathLength="100"/><path d="${d}" class="br" pathLength="100"/>`
}
