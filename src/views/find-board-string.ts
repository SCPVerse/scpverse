// The wool of the red string board: a rope that hangs between two pins, has weight, and answers the hand that brushes it.
export interface Pin { x: number; y: number }
export interface Wool {
  a: () => Pin
  b: () => Pin
  /** 'red' the visitor's; 'blue' the shortest way; 'thin' a weak link; 'loose' hangs from one pin only. */
  dye: 'red' | 'blue' | 'thin' | 'loose'
  pts: { x: number; y: number; px: number; py: number }[]
  /** Frames left of trembling. */
  shake: number
  slack: number
}
const N = 13
const DYE = { red: ['#b3261a', '#e0574a', 3.4], blue: ['#1f5f8f', '#6fb0dc', 3.4], thin: ['#b9695c', '#dba79c', 1.8], loose: ['#b3261a', '#e0574a', 3] } as const
const hang = (a: Pin, b: Pin, t: number, sag: number): Pin => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t) })

export function wool(a: () => Pin, b: () => Pin, dye: Wool['dye'] = 'red', slack = 1): Wool {
  const w: Wool = { a, b, dye, pts: [], shake: 0, slack }
  lay(w)
  return w
}
/** Where it rests, without any movement. */
export function lay(w: Wool): void {
  const a = w.a(), b = w.b()
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  w.pts = Array.from({ length: N }, (_, i) => {
    const p = hang(a, b, i / (N - 1), (8 + d * 0.07) * w.slack)
    return { ...p, px: p.x, py: p.y }
  })
}
/** One step of the rope. Returns how much it moved. */
export function swing(w: Wool): number {
  const a = w.a(), b = w.b()
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  const seg = ((d * (1 + 0.014 * w.slack) + 5 * w.slack) / (N - 1)) || 1
  let e = 0
  for (const p of w.pts) {
    const vx = (p.x - p.px) * 0.955, vy = (p.y - p.py) * 0.955
    p.px = p.x
    p.py = p.y
    p.x += vx
    p.y += vy + 0.42
  }
  if (w.shake > 0) {
    w.shake--
    const k = Math.sin(w.shake * 0.55) * Math.min(1, w.shake / 40) * 1.5
    for (let i = 3; i < N - 3; i++) w.pts[i].y += k
    e = 9
  }
  for (let n = 0; n < 9; n++) {
    Object.assign(w.pts[0], a)
    Object.assign(w.pts[N - 1], b)
    for (let i = 1; i < N; i++) {
      const p = w.pts[i - 1], q = w.pts[i]
      const dx = q.x - p.x, dy = q.y - p.y
      const l = Math.hypot(dx, dy) || 0.01
      const k = ((l - seg) / l) * 0.5
      p.x += dx * k
      p.y += dy * k
      q.x -= dx * k
      q.y -= dy * k
    }
  }
  Object.assign(w.pts[0], a)
  Object.assign(w.pts[N - 1], b)
  for (const p of w.pts) e = Math.max(e, Math.abs(p.x - p.px) + Math.abs(p.y - p.py))
  return e
}
/** A point along the rope, and how it leans there. */
export function along(w: Wool, t: number): Pin & { lean: number } {
  const f = t * (N - 1)
  const i = Math.min(N - 2, Math.floor(f))
  const p = w.pts[i], q = w.pts[i + 1]
  return { x: p.x + (q.x - p.x) * (f - i), y: p.y + (q.y - p.y) * (f - i), lean: (Math.atan2(q.y - p.y, Math.abs(q.x - p.x)) * 180) / Math.PI }
}
/** The pointer went by: the rope moves with it. */
export function brush(w: Wool, x: number, y: number, dx: number, dy: number): boolean {
  let hit = false
  for (let i = 1; i < N - 1; i++) {
    const p = w.pts[i]
    const d = Math.hypot(p.x - x, p.y - y)
    if (d > 46) continue
    const k = (1 - d / 46) * 0.35
    p.px -= Math.max(-14, Math.min(14, dx)) * k
    p.py -= Math.max(-14, Math.min(14, dy)) * k
    hit = true
  }
  return hit
}
export function draw(c: CanvasRenderingContext2D, w: Wool): void {
  const path = (dx: number, dy: number) => {
    const p = w.pts
    c.beginPath()
    c.moveTo(p[0].x + dx, p[0].y + dy)
    for (let i = 1; i < N - 1; i++) c.quadraticCurveTo(p[i].x + dx, p[i].y + dy, (p[i].x + p[i + 1].x) / 2 + dx, (p[i].y + p[i + 1].y) / 2 + dy)
    c.lineTo(p[N - 1].x + dx, p[N - 1].y + dy)
  }
  const [dark, light, size] = DYE[w.dye]
  c.lineCap = 'round'
  c.setLineDash([])
  path(3, 7)
  c.strokeStyle = 'rgb(60 28 6 / 0.28)'
  c.lineWidth = size + 1
  c.stroke()
  path(0, 0)
  c.strokeStyle = dark
  c.lineWidth = size
  c.stroke()
  // the twist of the wool
  c.setLineDash(w.dye === 'blue' ? [9, 5] : [3, 5])
  c.strokeStyle = light
  c.lineWidth = size * 0.42
  c.stroke()
  c.setLineDash([])
}
