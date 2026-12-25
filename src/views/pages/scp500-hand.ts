// SCP-500: what a pen leaves in the book. Ten figures drawn as strokes, and the visitor's own signature, kept as a line.
const DIGIT = [
  'M11 3C4 3 3 12 3 17C3 24 6 28 10 28C16 28 18 20 18 14C18 7 15 3 10 3.5', 'M5 9.5L12 3V28', 'M4 9C5 4 9 2.5 12 3C17 4 17 10 14 15C11 20 7 24 3.5 27.5H18',
  'M4 5C8 2 15 2 15.5 8C15.5 13 11 14.5 8.5 14.5C13 14 17.5 17 17 21.5C16.5 27.5 9 29.5 3.5 25.5', 'M13 3C10 9 6 14 3 19H18M13.5 12V28.5', 'M16.5 3.5H7L5.5 13.5C9 11.5 16.5 12 16.5 19.5C16.5 27 9 29.5 3.5 26',
  'M15 3C8 6 3.5 13 3.5 20C3.5 26 7 28.5 10.5 28.5C15 28.5 17.5 25 17 21C16.5 16.5 12 15 8.5 16.5C6 17.5 4 20 4 22', 'M3.5 4H17.5C13 11 10 19 9 28.5M6 16H15.5',
  'M14.5 6C12 2 5 3 5 8C5 13 16.5 15 16.5 21.5C16.5 29.5 4 29.5 4 22C4 16 14 13 15 8C15.3 5.5 13 3.5 10.5 3.5', 'M16 9C15 4 5.5 2 5 10C5 17 14 16.5 16 9.5C16.5 16 14 24 9 28.5',
]
/** A number in pen. `fresh`: it is being written now. `out`: somebody has struck it through. */
export const figures = (n: string, o: { fresh?: boolean; out?: boolean } = {}) => {
  const w = Math.max(1, n.length) * 20 + 4
  const pen = [...n].map((c, i) => `<path transform="translate(${2 + i * 20} ${i % 2 ? 0.8 : 0}) rotate(${i % 2 ? 1.5 : -1} 10 15)" d="${DIGIT[+c]}" pathLength="1"${o.fresh && i === n.length - 1 ? ' class="is-pen"' : ''}/>`).join('')
  return `<svg class="pc-n${o.out ? ' is-out' : ''}" viewBox="0 0 ${w} 32" style="--w:${w}" aria-hidden="true">${pen}${o.out ? `<path class="pc-cut" d="M0 21L${w} 9M1 25L${w - 2} 14" pathLength="1"/>` : ''}</svg>`
}
export const SIGN = [300, 90] as const
/** The keeper's own, already in the book. */
export const KEEPER = 'M58 58C70 20 92 14 88 40C84 66 62 74 66 50C72 30 104 30 108 48C110 60 122 40 130 44C138 48 130 62 142 56C156 48 160 36 170 44C178 52 168 62 184 56C204 48 220 50 246 42'
export const CROSS = 'M124 18L172 72M170 16L126 74'
export const signature = (d: string, cls = '') => `<svg class="pc-s ${cls}" viewBox="0 0 300 90" aria-hidden="true"><path d="${d}"/></svg>`
/** Only what a pen can write: whatever else is found in the visitor's storage is not drawn. */
export const cleanPath = (d: unknown) => (typeof d === 'string' && d.length < 4000 && /^[ML\d .-]+$/.test(d) ? d : CROSS)

/** A line to sign on. Follows the mouse, the finger or the pen, one to one. */
export function pad(svg: SVGSVGElement, scratch: () => void, change: () => void) {
  const path = svg.querySelector('path')!
  let d = ''
  let last: [number, number] | null = null
  let id = -1
  let ink = 0
  const at = (e: PointerEvent): [number, number] => {
    const b = svg.getBoundingClientRect()
    return [Math.round(Math.max(2, Math.min(298, ((e.clientX - b.left) / b.width) * 300))), Math.round(Math.max(2, Math.min(88, ((e.clientY - b.top) / b.height) * 90)))]
  }
  const down = (e: PointerEvent) => {
    if (id >= 0 || d.length > 3400) return
    id = e.pointerId
    svg.setPointerCapture(id)
    last = at(e)
    d += `M${last[0]} ${last[1]}L${last[0]} ${last[1]}`
    path.setAttribute('d', d)
    scratch()
  }
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id || !last || d.length > 3800) return
    const p = at(e)
    const far = Math.hypot(p[0] - last[0], p[1] - last[1])
    if (far < 2.5) return
    ink += far
    d += `L${p[0]} ${p[1]}`
    last = p
    path.setAttribute('d', d)
    if (ink > 26 && ink - far <= 26) change()
    if (Math.random() < 0.12) scratch()
  }
  const up = (e: PointerEvent) => {
    if (e.pointerId === id) (id = -1), (last = null)
  }
  svg.addEventListener('pointerdown', down)
  svg.addEventListener('pointermove', move)
  svg.addEventListener('pointerup', up)
  svg.addEventListener('pointercancel', up)
  return {
    get d() { return ink > 26 ? d : '' },
    clear() { d = ''; ink = 0; last = null; id = -1; path.setAttribute('d', ''); change() },
  }
}
