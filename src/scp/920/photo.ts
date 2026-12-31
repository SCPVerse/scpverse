// What the satellite sees at the end: the walk the visitor really made, bent the way a walk with him bends, and the green
// dot that goes on by itself, off one side of the photo and in again by another.
type G = CanvasRenderingContext2D
type Pt = [number, number]
const GREEN = '#7fd05c'

/** `trail`: one signed step for every stretch of ground covered. Turning back turns the line back too. */
function path(trail: number[]): Pt[] {
  const out: Pt[] = [[0, 0]]
  let a = -0.7
  let [px, py, was] = [0, 0, 1]
  const n = Math.max(trail.length, 60)
  for (let i = 0; i < n; i++) {
    const d = trail[i] ?? 1
    if (Math.sign(d) !== was) { was = Math.sign(d); a += 2.7 }
    const u = (i / n) * 9
    a += Math.sin(u * 1.15 + 0.3) * (30 / n) + Math.sin(u * 0.45 + 1) * (9 / n)
    px += Math.cos(a)
    py += Math.sin(a)
    out.push([px, py])
  }
  return out
}
const inside = (p: Pt[], x: number, y: number, w: number, h: number): Pt[] => {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1])
  const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min(w / Math.max(1, b - a), h / Math.max(1, d - c))
  return p.map(([u, v]) => [x + w / 2 + (u - (a + b) / 2) * k, y + h / 2 + (v - (c + d) / 2) * k])
}

export function photo(cv: HTMLCanvasElement, trail: number[], still: boolean): () => void {
  const g = cv.getContext('2d')!
  let [W, H, R] = [0, 0, 1]
  let both: Pt[] = []
  let his: Pt[] = []
  let raf = 0
  let at = -1
  let from = 0
  const base = document.createElement('canvas')
  const ground = (b: G) => {
    b.fillStyle = '#4f8fbd'
    b.fillRect(0, 0, W, H)
    b.fillStyle = '#5c9ac4'
    for (let i = 0; i < 60; i++) { const x = ((i * 137.5) % 100) / 100, y = ((i * 61.8) % 100) / 100; b.fillRect(x * W, y * H, 22 + (i % 5) * 9, 3) }
    // the sandbar runs under the end of the walk
    const e = both[both.length - 1]
    const bar = (grow: number, c: string) => { b.strokeStyle = c; b.lineWidth = R * 74 + grow; b.lineCap = 'round'; b.beginPath(); b.moveTo(-60, e[1] + R * 74); b.bezierCurveTo(W * 0.3, e[1] + R * 130, e[0] - R * 120, e[1] - R * 24, e[0], e[1]); b.bezierCurveTo(e[0] + R * 130, e[1] + R * 26, W * 0.9, e[1] - R * 90, W + 70, e[1] - R * 66); b.stroke() }
    bar(R * 26, '#a9d4e4'); bar(0, '#f3dfb6')
    b.save()
    b.translate(e[0], e[1])
    b.rotate(-0.06)
    b.fillStyle = 'rgb(42 32 54 / 0.2)'; b.fillRect(-R * 62, -R * 40, R * 52, R * 34)
    b.fillStyle = '#ece5dc'; b.fillRect(-R * 66, -R * 46, R * 52, R * 34)
    b.fillStyle = '#c4512f'; b.fillRect(-R * 66, -R * 19, R * 52, R * 7)
    b.fillStyle = '#a86f45'; b.fillRect(-R * 9, -R * 11, R * 18, R * 5)
    b.restore()
  }
  const stroke = (p: Pt[], n: number, c: string, dx: number) => {
    if (n < 2) return
    const draw = (col: string, wide: number) => { g.strokeStyle = col; g.lineWidth = wide; g.beginPath(); p.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dx) : g.moveTo(x + dx, y + dx))); g.stroke() }
    g.lineCap = g.lineJoin = 'round'
    draw('rgb(42 32 54 / 0.4)', 4.6)
    g.setLineDash([7, 5.5])
    draw(c, 2.8)
    g.setLineDash([])
  }
  const dot = (p: Pt, c: string, r = 7) => { g.fillStyle = '#2a2036'; g.beginPath(); g.arc(p[0], p[1], r + 2.5, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill() }
  const draw = (k: number, m: number) => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(base, 0, 0)
    const q = Math.min(2, devicePixelRatio || 1)
    g.setTransform(q, 0, 0, q, 0, 0)
    const n = Math.round(both.length * k)
    stroke(both, n, '#ffb48c', 2.6)
    stroke(both, n, GREEN, -2.6)
    const e = both[Math.max(0, Math.min(both.length, n) - 1)]
    const h = Math.min(his.length, Math.round(m))
    stroke(his, h, GREEN, -2.6)
    dot([e[0] + 3, e[1] + 3], '#ff8a5c')
    dot(k < 1 || h < 1 ? [e[0] - 5, e[1] - 5] : his[h - 1], GREEN)
    // the finder of the photo
    g.strokeStyle = '#fffdf7'; g.lineWidth = 3
    for (const [x, y, a, b] of [[18, H - 18, 1, -1], [W - 18, H - 18, -1, -1], [W - 18, 18, -1, 1]]) { g.beginPath(); g.moveTo(x + a * 26, y); g.lineTo(x, y); g.lineTo(x, y + b * 26); g.stroke() }
  }
  const size = () => {
    if (!cv.clientWidth) return
    const q = Math.min(2, devicePixelRatio || 1)
    ;[W, H] = [cv.clientWidth, cv.clientHeight]
    cv.width = base.width = W * q
    cv.height = base.height = H * q
    R = Math.max(0.62, Math.min(1.3, Math.min(W, H) / 420))
    const top = W < 760 ? 74 : 92
    both = inside(path(trail), 34, top, W * 0.66 - 34, H - top - 44 - R * 40)
    // from the bench he makes a loop, crosses the way they came, and leaves
    const [ex, ey] = both[both.length - 1]
    his = []
    const N = 150
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), r = Math.min(W, H) * 0.17, a = u * 7.6 - 1.57
      his.push([ex + Math.sin(u * 7.6) * r * (0.55 + u * 0.5) + (W + 30 - ex) * u ** 1.9, ey + (Math.cos(a + 1.57) - 1) * -r * 0.7 * (1 - u * 0.4) - (ey * 0.42) * u ** 1.6])
    }
    const b = base.getContext('2d')!
    b.setTransform(q, 0, 0, q, 0, 0)
    ground(b)
    draw(still ? 1 : Math.min(1, Math.max(0, at)), still ? his.length : 0)
  }
  size()
  const eye = new ResizeObserver(size)
  eye.observe(cv)
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    from ||= t
    const s = (t - from) / 1000
    if (s - at < 0.05 && s > 0.1) return
    at = s
    const m = Math.max(0, s - 3.2) * 13
    draw(Math.min(1, s / 2.8), m)
    // once he is off the edge there is nothing left to draw
    if (m > his.length + 2) cancelAnimationFrame(raf)
  }
  if (!still) raf = requestAnimationFrame(frame)
  return () => { cancelAnimationFrame(raf); eye.disconnect() }
}
