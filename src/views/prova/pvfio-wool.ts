// The red string, the investigation: the wool. A rope with weight between two points that may move, one of them often a finger.
export interface Pt { x: number; y: number }
export interface Wool {
  a: () => Pt
  b: () => Pt
  /** How much longer than the straight line it is: 0 taut, 1 hangs loose. It eases towards `want`. */
  slack: number
  want: number
  p: (Pt & { ox: number; oy: number })[]
  /** Thread, strand and edge, when it is not the red wool. */
  ink?: string[]
}
const N = 15

export function wool(a: () => Pt, b: () => Pt, slack = 0.5): Wool {
  const w: Wool = { a, b, slack, want: slack, p: [] }
  lay(w)
  return w
}
/** Where it rests: calm mode uses only this. */
export function lay(w: Wool): void {
  const a = w.a(), b = w.b()
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  w.slack = w.want
  w.p = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1)
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t + (4 + d * 0.16 + 26 * w.want) * w.want * 4 * t * (1 - t)
    return { x, y, ox: x, oy: y }
  })
}
/** One step. Gives back how much it moved. */
export function swing(w: Wool): number {
  const a = w.a(), b = w.b()
  w.slack += (w.want - w.slack) * 0.14
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  const seg = (d * (1 + 0.05 * w.slack) + 34 * w.slack) / (N - 1) || 1
  for (const q of w.p) {
    const vx = (q.x - q.ox) * 0.95, vy = (q.y - q.oy) * 0.95
    q.ox = q.x
    q.oy = q.y
    q.x += vx
    q.y += vy + 0.5
  }
  const last = w.p[N - 1]
  for (let k = 0; k < 12; k++) {
    w.p[0].x = a.x
    w.p[0].y = a.y
    last.x = b.x
    last.y = b.y
    for (let i = 1; i < N; i++) {
      const p = w.p[i - 1], q = w.p[i]
      const dx = q.x - p.x, dy = q.y - p.y
      const l = Math.hypot(dx, dy) || 0.01
      const f = ((l - seg) / l) * 0.5
      p.x += dx * f
      p.y += dy * f
      q.x -= dx * f
      q.y -= dy * f
    }
  }
  w.p[0].x = a.x
  w.p[0].y = a.y
  last.x = b.x
  last.y = b.y
  let e = Math.abs(w.want - w.slack) * 4
  for (const q of w.p) e = Math.max(e, Math.abs(q.x - q.ox) + Math.abs(q.y - q.oy))
  return e
}
/** The hand went by, and the wool with it. */
export function brush(w: Wool, x: number, y: number, dx: number, dy: number): boolean {
  let hit = false
  const cut = (v: number) => Math.max(-12, Math.min(12, v))
  for (const q of w.p.slice(1, -1)) {
    const d = Math.hypot(q.x - x, q.y - y)
    if (d > 40) continue
    q.ox -= cut(dx) * (1 - d / 40) * 0.4
    q.oy -= cut(dy) * (1 - d / 40) * 0.4
    hit = true
  }
  return hit
}
/** The twist of the wool is drawn over it, strand by strand, so that it reads as yarn and not as a line. */
function draw(c: CanvasRenderingContext2D, w: Wool, size = 4): void {
  const ink = w.ink ?? ['#a3211a', '#e2594a', '#6d110c']
  const line = (dx: number, dy: number) => {
    const p = w.p
    c.beginPath()
    c.moveTo(p[0].x + dx, p[0].y + dy)
    for (let i = 1; i < N - 1; i++) c.quadraticCurveTo(p[i].x + dx, p[i].y + dy, (p[i].x + p[i + 1].x) / 2 + dx, (p[i].y + p[i + 1].y) / 2 + dy)
    c.lineTo(p[N - 1].x + dx, p[N - 1].y + dy)
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  line(3, 7)
  c.strokeStyle = 'rgb(56 26 6 / 0.26)'
  c.lineWidth = size + 1
  c.stroke()
  line(0, 0)
  c.strokeStyle = ink[2]
  c.lineWidth = size + 0.8
  c.stroke()
  c.strokeStyle = ink[0]
  c.lineWidth = size - 0.6
  c.stroke()
  // strands across the thread
  let left = 0
  c.beginPath()
  for (let i = 1; i < N; i++) {
    const p = w.p[i - 1], q = w.p[i]
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 0.01
    const ux = (q.x - p.x) / l, uy = (q.y - p.y) / l
    for (; left < l; left += 5) {
      const x = p.x + ux * left, y = p.y + uy * left
      c.moveTo(x - ux * 1.9 - uy * size * 0.34, y - uy * 1.9 + ux * size * 0.34)
      c.lineTo(x + ux * 1.9 + uy * size * 0.34, y + uy * 1.9 - ux * size * 0.34)
    }
    left -= l
  }
  c.strokeStyle = ink[1]
  c.lineWidth = size * 0.36
  c.stroke()
}
/** All the wool of a scene, on a canvas as large as the scene. */
export function paintAll(c: CanvasRenderingContext2D, box: HTMLElement, l: Wool[], size: number): void {
  const k = Math.min(2, devicePixelRatio || 1), w = Math.round(box.clientWidth * k), h = Math.round(box.clientHeight * k)
  if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h }
  c.setTransform(k, 0, 0, k, 0, 0)
  c.clearRect(0, 0, w, h)
  for (const r of l) draw(c, r, size)
}
