// The twelve keys of SCP-004: one list of shapes, used three ways. As rust on the old paper, as the line the writing keeps clear
// of (shape-outside), and as the keys themselves in the box at the end. All alike at a glance, no two the same. The shapes are ours.
type Pt = [number, number]
interface Key { bow: 'ring' | 'oval' | 'square' | 'trefoil' | 'heart' | 'loop'; w: number; len: number; bit: [number, number, number][]; collar: number[] }
const N = 40
const oval = (cx: number, cy: number, rx: number, ry: number): Pt[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as Pt })
const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
/** Teeth of the bit: how far down the shaft (from its foot, up), how wide, how high. */
export const KEYS: Key[] = [
  { bow: 'ring', w: 62, len: 330, bit: [[8, 58, 26], [44, 44, 22]], collar: [120, 134] },
  { bow: 'trefoil', w: 58, len: 300, bit: [[4, 50, 60]], collar: [118] },
  { bow: 'oval', w: 74, len: 350, bit: [[10, 40, 16], [34, 62, 16], [58, 40, 16]], collar: [112, 150] },
  { bow: 'heart', w: 66, len: 290, bit: [[6, 46, 24], [40, 60, 30]], collar: [128] },
  { bow: 'square', w: 60, len: 340, bit: [[12, 66, 18], [46, 30, 26]], collar: [116, 128, 140] },
  { bow: 'loop', w: 52, len: 360, bit: [[6, 54, 14], [26, 54, 14], [46, 54, 14], [66, 30, 12]], collar: [132] },
  { bow: 'oval', w: 60, len: 280, bit: [[0, 56, 40], [50, 26, 14]], collar: [104] },
  { bow: 'trefoil', w: 68, len: 370, bit: [[14, 60, 20], [52, 60, 20]], collar: [140, 156] },
  { bow: 'ring', w: 72, len: 300, bit: [[4, 34, 18], [28, 50, 18], [52, 66, 18]], collar: [142] },
  { bow: 'heart', w: 58, len: 345, bit: [[8, 64, 34]], collar: [116, 132] },
  { bow: 'square', w: 68, len: 300, bit: [[4, 40, 20], [30, 64, 12], [48, 40, 20]], collar: [136] },
  { bow: 'loop', w: 62, len: 325, bit: [[0, 62, 22], [30, 38, 30]], collar: [150, 162] },
]
/** The outline as closed loops; the ones marked hole are cut out. */
function loops(k: Key): { p: Pt[]; hole?: true }[] {
  const { w } = k
  const out: { p: Pt[]; hole?: true }[] = []
  let neck = w * 1.7
  if (k.bow === 'ring') out.push({ p: oval(0, w, w, w) }, { p: oval(0, w, w * 0.62, w * 0.62), hole: true })
  if (k.bow === 'oval') { out.push({ p: oval(0, w * 0.72, w * 1.1, w * 0.72) }, { p: oval(0, w * 0.72, w * 0.74, w * 0.4), hole: true }); neck = w * 1.3 }
  if (k.bow === 'loop') { out.push({ p: oval(0, w * 1.2, w * 0.85, w * 1.2) }, { p: oval(0, w * 1.2, w * 0.5, w * 0.84), hole: true }); neck = w * 2.2 }
  if (k.bow === 'square') { const b = w * 0.22; out.push({ p: [[-w + b, 0], [w - b, 0], [w, b], [w, w * 1.6 - b], [w - b, w * 1.6], [-w + b, w * 1.6], [-w, w * 1.6 - b], [-w, b]] }, { p: rect(-w * 0.6, w * 0.4, w * 1.2, w * 0.8), hole: true }); neck = w * 1.5 }
  if (k.bow === 'trefoil') { for (const [cx, cy] of [[0, w * 0.55], [-w * 0.62, w * 1.45], [w * 0.62, w * 1.45]]) out.push({ p: oval(cx, cy, w * 0.56, w * 0.56) }); for (const [cx, cy] of [[0, w * 0.55], [-w * 0.62, w * 1.45], [w * 0.62, w * 1.45]]) out.push({ p: oval(cx, cy, w * 0.27, w * 0.27), hole: true }) }
  if (k.bow === 'heart') { const h = (s: number): Pt[] => Array.from({ length: N }, (_, i) => { const t = (i / N) * 2 * Math.PI; return [(s * w * 16 * Math.sin(t) ** 3) / 15, w * 0.86 - (s * w * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 15] as Pt }); out.push({ p: h(1) }, { p: h(0.58), hole: true }); neck = w * 1.7 }
  out.push({ p: rect(-9.5, neck, 19, k.len + 60 - neck) })
  for (const c of k.collar) out.push({ p: rect(-17, c + 20, 34, 9) })
  for (const [up, wide, high] of k.bit) out.push({ p: rect(5, k.len + 50 - up - high, wide, high) })
  return out
}
const line = (p: Pt[]) => `M${p.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}Z`
const M = 26
export interface Cut { w: number; h: number; path: string; holes: string; edge(side: 'left' | 'right', gap: number): string }
/** Key number i, turned by deg: its box, its path, and the line the writing follows on one side of it. */
export function cut(i: number, deg: number): Cut {
  const a = (deg * Math.PI) / 180
  const turn = ([px, py]: Pt): Pt => [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)]
  const all = loops(KEYS[i]).map((l) => ({ ...l, p: l.p.map(turn) }))
  const pts = all.flatMap((l) => l.p)
  const [x0, y0] = [Math.min(...pts.map((p) => p[0])) - M, Math.min(...pts.map((p) => p[1])) - M]
  const [w, h] = [Math.max(...pts.map((p) => p[0])) + M - x0, Math.max(...pts.map((p) => p[1])) + M - y0]
  for (const l of all) l.p = l.p.map(([px, py]) => [px - x0, py - y0])
  return {
    w, h,
    path: all.filter((l) => !l.hole).map((l) => line(l.p)).join(''),
    holes: all.filter((l) => l.hole).map((l) => line(l.p)).join(''),
    edge(side, gap) {
      const rows = 36
      const far = new Array<number>(rows + 1).fill(side === 'left' ? 0 : w)
      for (const { p, hole } of all) if (!hole) p.forEach(([ax, ay], n) => {
        const [bx, by] = p[(n + 1) % p.length]
        for (let s = 0; s <= 24; s++) {
          const [qx, qy] = [ax + ((bx - ax) * s) / 24, ay + ((by - ay) * s) / 24]
          for (let r = Math.max(0, Math.floor(((qy - gap) / h) * rows)); r <= Math.min(rows, Math.ceil(((qy + gap) / h) * rows)); r++) far[r] = side === 'left' ? Math.max(far[r], qx + gap) : Math.min(far[r], qx - gap)
        }
      })
      const pc = (v: number, of: number) => `${((v / of) * 100).toFixed(1)}%`
      const run = far.map((v, r) => `${pc(v, w)} ${pc((r / rows) * h, h)}`)
      return side === 'left' ? `polygon(0 0,${run.join(',')},0 100%)` : `polygon(100% 0,${run.join(',')},100% 100%)`
    },
  }
}

/** What the rust is made of: a dry rim, a mottled middle, a halo that ran into the paper. One copy for the whole page. */
export const rustDefs = `<svg class="k-defs" aria-hidden="true"><defs>
  <filter id="k4rim" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="5" seed="11"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.950" result="t"/><feComposite in="d" in2="t" operator="in"/></filter>
  <filter id="k4mid" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".028 .04" numOctaves="5" seed="21"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3" result="t"/><feComposite in="d" in2="t" operator="in"/></filter>
  <filter id="k4halo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="k4iron" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="5" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="3" result="b"/><feDiffuseLighting in="n" surfaceScale="2.600" lighting-color="#ffeede" result="l0"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting><feSpecularLighting in="b" surfaceScale="6" specularConstant=".7" specularExponent="16" lighting-color="#fff3e2" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting><feComposite in="d" in2="l0" operator="arithmetic" k1="1.250" k2=".1" result="m0"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="17"/><feColorMatrix values="0 0 0 0 .74 0 0 0 0 .36 0 0 0 0 .12 0 5 0 0 -2.500" result="o"/><feBlend in="o" in2="m0" mode="soft-light" result="m"/><feComposite in="m" in2="s" operator="arithmetic" k2="1" k3=".8"/><feComposite in2="d" operator="in"/></filter>
  <filter id="k4ink" x="-3%" y="-6%" width="106%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="4" seed="6"/><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`
/** The mark a key left. */
export function mark(i: number, deg: number): string {
  const c = cut(i, deg)
  const id = `k4h${i}`
  // loose rust fell beside the key, never far from it
  const near = [...c.path.matchAll(/[ML](\S+) ([\d.]+)/g)]
  const dust = Array.from({ length: 24 }, (_, n) => { const r = (k: number) => { const v = Math.sin((i + 3) * 91.7 + n * 12.9898 * k) * 43758.5; return v - Math.floor(v) }; const q = near[Math.floor(r(1) * near.length)]; return `<circle cx="${(+q[1] + r(2.3) * 34 - 17).toFixed(0)}" cy="${(+q[2] + r(4.7) * 34 - 17).toFixed(0)}" r="${(0.7 + r(3.1) ** 3 * 2.6).toFixed(1)}"/>` }).join('')
  return `<svg class="k-mark" viewBox="0 0 ${c.w.toFixed(0)} ${c.h.toFixed(0)}" aria-hidden="true"><mask id="${id}"><rect width="100%" height="100%" fill="#fff"/><path d="${c.holes}" fill="#000"/></mask>
    <path d="${c.path}" fill="#cf9560" opacity=".42" filter="url(#k4halo)" mask="url(#${id})"/><g fill="#9a5a24" opacity=".6">${dust}</g>
    <g filter="url(#k4rim)" opacity=".94"><g mask="url(#${id})"><path d="${c.path}" fill="none" stroke="#84430f" stroke-width="9" stroke-linejoin="round"/><path d="${c.path}" fill="#d59a62"/></g><path d="${c.holes}" fill="none" stroke="#84430f" stroke-width="3.500"/></g>
    <g filter="url(#k4mid)" opacity=".9"><path d="${c.path}" fill="#b2702f" mask="url(#${id})"/></g></svg>`
}
/** The key itself, in the box. */
export function iron(i: number, deg: number, at: string): string {
  const c = cut(i, deg)
  return `<svg class="k-iron" style="${at}" viewBox="0 0 ${c.w.toFixed(0)} ${c.h.toFixed(0)}" aria-hidden="true"><mask id="k4i${i}"><rect width="100%" height="100%" fill="#fff"/><path d="${c.holes}" fill="#000"/></mask><g filter="url(#k4iron)"><path d="${c.path}" fill="#7d5a48" mask="url(#k4i${i})"/></g></svg>`
}
