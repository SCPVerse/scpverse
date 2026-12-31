// A pen of our own: single-stroke letters, so that a note can be written in front of the visitor.
// Baseline at 0, x-height -10, tall letters -17. Used by the note of SCP-330 and the lid of SCP-1762.
type Glyph = [d: string, advance: number]
const A = 'M7-8C4-11 0-8 0-4S4 1 7-4M7.5-9.5C7-5 7-1 9 0'
const O = 'M5-9.5C1-10 0-7 0-4S3 .5 5 0 8-3 8-6 6-9.5 4-9'
const CA = 'M0 0 5.5-15 11 0M2-5H9'
const CO = 'M6-15C-1-15-2 0 6 0S13-15 6-15'
const G: Record<string, Glyph> = {
  a: [A, 10.5], b: ['M1-17C.5-10 .5-4 1 0M1-5C2-10 8-11 8-5S3 1 1-2', 10.5], c: ['M7-8C4-12 0-8 0-4S5 1 8-2', 9.5], d: ['M7-5C6-11 0-10 0-4S6 1 7-5M8-17C7.5-10 7.5-4 9 0', 11.5],
  e: ['M.5-5C4-4.500 8-6 6.500-9S0-9 0-4 5 1 8-2', 10], f: ['M8-15C6-18 3-17 3-12V0M0-9H7', 8.5], g: ['M7-8C4-11 0-8 0-4S5 0 7-5M7.5-9.5C7.500-2 8 6 4 6.500S0 5 0 4', 10.5], h: ['M1-17V0M1-5C3-11 7-11 7-6V0', 10],
  i: ['M1-9.5V0M1-14V-13.300', 4.5], j: ['M3-9.5C3-2 3 6 0 6M3-14V-13.300', 6], k: ['M1-17V0M7-10 1-4M3-5.500 8 0', 9.5], l: ['M1-17C.8-10 .8-4 1.600 0', 4.5], m: ['M0-9.5V0M0-5C2-11 5.500-11 5.500-6V0M5.500-5C7.500-11 11-11 11-6V0', 13.5],
  n: ['M0-9.5V0M0-5C2-11 7-11 7-6 7-3 7-1 8 0', 10.5], o: [O, 10.5], p: ['M1-9.5V7M1-6C3-11 8-10 8-5S3 1 1-2', 10.5], q: ['M7-5C6-11 0-10 0-4S6 1 7-5M7.500-9.5V7', 10.5], r: ['M1-9.5V0M1-5C2-8.500 4-10 7-9', 8],
  s: ['M7-8.500C4-11 0-9 1-6.500S7-5 6.500-2 1 .5 0-1.500', 9.5], t: ['M3-15C2.500-8 2.500 0 6 0M0-9.5H7', 8], u: ['M0-9.5C0-4 0 0 3.500 0S7-4 7-9.5M7-9.5C7-5 7-2 8.500 0', 10.5], v: ['M0-9.5 3.500 0 7-9.5', 9], w: ['M0-9.5 2.500 0 5.500-8 8 0 11-9.5', 13],
  x: ['M0-9.5 7 0M7-9.5 0 0', 9.5], y: ['M0-9.5 4-1M8-9.5 2 7', 9.5], z: ['M0-9.5H7L0 0H7.500', 9.5], à: [A + 'M3-16.500 5.500-13', 10.5], á: [A + 'M4-13 6.500-16.500', 10.5], ã: [A + 'M0-13C2-16 5-11 8-14.500', 10.5], ç: ['M7-8C4-12 0-8 0-4S5 1 8-2M4 0C6 2 5 4 3 4', 9.5],
  '0': ['M4.500-15C-1-15-1 0 4.500 0S10-15 4.500-15', 11], '1': ['M0-11 4-15V0', 7], '2': ['M0-12C2-17 9-15 7-9L0 0H9', 11], '3': ['M0-14C8-17 9-9 3-8 11-8 9 2 0-1', 10.5], '4': ['M6 0V-15L0-5H9', 11], '5': ['M8-15H1L.5-9C9-11 10 1 0 0', 10.5],
  '6': ['M7-15C1-12-1-4 2-1S9-1 8-5 1-8 0-4', 10.5], '7': ['M0-15H8.500L2 0M2-8H7', 10.5], '8': ['M4-8C-1-10 0-15 4-15S9-10 4-8-2 0 4 0 9-6 4-8', 10.5], '9': ['M8-11C7-16 0-16 0-11S8-7 8-11C8-6 8-2 5 0', 10.5],
  ',': ['M1.500-1 .2 2.800', 4], '.': ['M1-.6V0', 3.500], '!': ['M2-16 1.500-5M1.200-.7V0', 5.500], ':': ['M1-8V-7.300M1-1.200V-.5', 4.500], ' ': ['', 6.500],
  A: [CA, 13.5], B: ['M0 0V-15C8-16 8-8 0-8 11-9 11 1 0 0', 12], D: ['M0 0V-15C13-15 13 0 0 0', 13], E: ['M8-15H0V0H8.500M0-8H6.500', 11.5], G: ['M10-12C5-18 0-12 0-7S6 2 10-2V-7H6', 13.5], H: ['M0-15V0M9-15V0M0-7.500H9', 12.5],
  I: ['M0-15V0', 4], M: ['M0 0 1-15 6-5 11-15 12 0', 15.5], N: ['M0 0V-15L9.500 0V-15', 13], O: [CO, 15], Q: [CO + 'M7-5 12 2', 15], R: ['M0 0V-15C10-16 10-7 0-7.500L9 0', 12], S: ['M9-13C5-17 0-14 1-10.500S9-7 8.500-3 2 1 0-2', 12], T: ['M0-15H11M5.500-15V0', 13],
  U: ['M0-15V-5C0 2 9 2 9-5V-15', 12.5], V: ['M0-15 5 0 10-15', 12.5], W: ['M0-15 4 0 8-11 12 0 16-15', 19], Á: [CA + 'M5-18 8-22', 13.5], Õ: [CO + 'M1-18C4-21 7-16 11-20', 15], Ã: [CA + 'M1-18C4-21 7-16 11-20', 13.5],
}
export interface Ink { path: Path2D; d: string; len: number; w: number }
const seen = new Map<string, Ink>()
/** One line of writing, starting at 0,0 on its baseline. */
export function ink(s: string): Ink {
  const old = seen.get(s)
  if (old) return old
  const path = new Path2D()
  let x = 0
  let len = 0
  let d = ''
  ;[...s].forEach((c, i) => {
    const [p, adv] = G[c] ?? G[' ']
    if (p) {
      // nobody writes on a perfect line
      const y = Math.sin(i * 2.3) * 0.7
      path.addPath(new Path2D(p), new DOMMatrix([1, 0, -0.07, 1, x, y]))
      d += `<path d="${p}" transform="matrix(1 0 -.07 1 ${x.toFixed(1)} ${y.toFixed(1)})"/>`
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      e.setAttribute('d', p)
      len += e.getTotalLength()
    }
    x += adv
  })
  const out = { path, d, len, w: x }
  seen.set(s, out)
  return out
}
/** Write it, wholly or up to k (0 to 1), the pen moving letter by letter. */
export function write(g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, k = 1, weight = 1.5): number {
  const chars = [...s]
  const upto = k * chars.length
  g.save()
  g.translate(x, y)
  g.scale(size / 10, size / 10)
  g.lineCap = g.lineJoin = 'round'
  g.lineWidth = weight
  let at = 0
  chars.forEach((c, i) => {
    const [p, adv] = G[c] ?? G[' ']
    if (p && i < upto) {
      g.save()
      g.transform(1, 0, -0.07, 1, at, Math.sin(i * 2.3) * 0.7)
      const part = Math.min(1, upto - i)
      if (part < 1) g.setLineDash([part * 40, 400])
      g.stroke(new Path2D(p))
      g.restore()
    }
    at += adv
  })
  g.restore()
  return (at * size) / 10
}
