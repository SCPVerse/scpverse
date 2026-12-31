// The digging of SCP-028: reads where the chambers fell on the page, whatever the width, and cuts one single hole through the
// earth that joins them all. Returns the drawing, and the stretches of open tunnel, for whoever walks there.
export interface Box { x: number; y: number; w: number; h: number; n: number; from: number; lump?: number; wide?: number; hard?: boolean }
export interface Walk { d: string; y: number; len: number; end: number }

const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
type P = [number, number]
const f = (v: number) => v.toFixed(1)
/** A closed line through the points, with no corners. */
const smooth = (p: P[]) => {
  const at = (i: number) => p[(i + p.length) % p.length]
  return `M${f(p[0][0])} ${f(p[0][1])}` + p.map((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    return `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }).join('') + 'Z'
}
/** The outline of a chamber: a dug hole, never smaller than its box where the words are. `inset` shrinks it. */
const blob = (b: Box, seed: number, inset: number) => {
  if (b.hard) return `M${f(b.x + inset)} ${f(b.y + inset)}H${f(b.x + b.w - inset)}V${f(b.y + b.h - inset)}H${f(b.x + inset)}Z`
  const r = rnd(seed * 97 + 11)
  const N = Math.max(18, Math.round((b.w + b.h) / 42))
  // lumps where they dug more: always outwards, so that no word loses its room
  const [p1, p2] = [r() * 6.28, r() * 6.28]
  const pts: P[] = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    const j = r() * 9 - inset + (b.lump ?? 0) * (Math.max(0, Math.sin(a * 3 + p1)) + 0.7 * Math.max(0, Math.sin(a * 5 + p2)))
    pts.push([b.x + b.w / 2 + Math.sign(c) * Math.abs(c) ** (2 / b.n) * (b.w / 2 + j), b.y + b.h / 2 + Math.sign(s) * Math.abs(s) ** (2 / b.n) * (b.h / 2 + j)])
  }
  return smooth(pts)
}
/** The middle line of a tunnel between two chambers: out of the floor of one, in through the roof of the next, or side to side. */
const line = (a: Box, b: Box, k: number) => {
  const side = b.y < a.y + a.h - 40
  if (side) {
    const right = b.x > a.x
    const [x0, x1] = right ? [a.x + a.w - 30, b.x + 30] : [a.x + 30, b.x + b.w - 30]
    const y0 = Math.min(a.y + a.h - 60, Math.max(a.y + 60, b.y + b.h * 0.4))
    const y1 = b.y + b.h * 0.55
    const m = (x0 + x1) / 2
    return `M${f(x0)} ${f(y0)}C${f(m)} ${f(y0)} ${f(m)} ${f(y1)} ${f(x1)} ${f(y1)}`
  }
  // the way out keeps to the side the next chamber is on, and always bends a little
  const lo = Math.max(a.x, b.x) + 70
  const hi = Math.min(a.x + a.w, b.x + b.w) - 70
  const bend = Math.min(120, a.w * 0.24) * (k % 2 ? -1 : 1)
  const mid = lo < hi ? (lo + hi) / 2 : (a.x + a.w / 2 + b.x + b.w / 2) / 2
  const x0 = Math.min(a.x + a.w - 80, Math.max(a.x + 80, mid - bend))
  const x1 = Math.min(b.x + b.w - 80, Math.max(b.x + 80, mid + bend))
  const y0 = a.y + a.h - 24
  const y1 = b.y + 24
  const c = (y1 - y0) * 0.62
  return `M${f(x0)} ${f(y0)}C${f(x0)} ${f(y0 + c)} ${f(x1)} ${f(y1 - c)} ${f(x1)} ${f(y1)}`
}

const wave = (w: number, y: number, seed: number) => {
  const r = rnd(seed)
  let d = `M-20 ${f(y)}`
  const step = Math.max(90, w / 9)
  for (let x = -20; x < w + 20; x += step) d += `q${f(step / 4)} ${f(-14 - r() * 26)} ${f(step / 2)} ${f(r() * 10 - 5)}t${f(step / 2)} ${f(r() * 8 - 4)}`
  return d
}

/** The middle of its tunnels, for whoever walks there. */
export const WAY = 'M150 74C150 104 80 100 74 128C70 154 160 146 160 172C160 200 116 200 116 224C116 256 66 254 66 284C66 314 160 292 160 318C160 350 100 346 100 376'
/** The tank of the last drawing: the same way down, small enough to fit on a table. */
export const mini = () => {
  const c = [[150, 74, 62, 30], [74, 128, 54, 25], [160, 172, 52, 24], [116, 224, 88, 22], [66, 284, 50, 24], [160, 318, 54, 26], [100, 376, 66, 22]]
  const cut = (col: string, g: number) => `<path d="${WAY}" fill="none" stroke="${col}" stroke-width="${17 + g * 2}"/>${c.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a + g}" ry="${b + g}" fill="${col}"/>`).join('')}`
  return cut('#f6c39c', 4) + cut('#2b0d17', 0)
}

export function dig(W: number, H: number, top: number, boxes: Box[], thick: number): { svg: string; walks: Walk[] } {
  const r = rnd(28)
  // the layers of earth, warm at the top and wine-dark at the bottom
  const TINT = ['#d9794f', '#c9613f', '#b84f3b', '#a24138', '#8a3638', '#742e38']
  const tall = (H - top) / TINT.length
  const bands = TINT.map((c, i) => { const y = top + i * tall; return `<path d="${i ? wave(W, y, 40 + i * 7) : `M-20 ${top}H${W + 20}`}L${W + 40} ${H + 20}H-40Z" fill="${c}"/>` }).join('')
  let bits = ''
  const many = Math.round((W * (H - top)) / 26000)
  for (let i = 0; i < many; i++) {
    const x = r() * W
    const y = top + 30 + r() * (H - top - 60)
    const s = 5 + r() * r() * 26
    const c = ['#f0b48c', '#8f3a33', '#5fae9d', '#f3d3ae', '#7a2b33'][Math.floor(r() * 5)]
    bits += r() < 0.36 ? `<path d="M${f(x)} ${f(y)}q${f(s)} ${f(-s * 0.4)} ${f(s * 2.4)} 0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>` : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * (0.5 + r() * 0.35))}" transform="rotate(${Math.round(r() * 60 - 30)} ${f(x)} ${f(y)})" fill="${c}" opacity="${c === '#5fae9d' ? 0.9 : 0.55}"/>`
  }
  // green veins of old copper: the mine is next door
  for (let i = 1; i < 5; i++) {
    const y = top + (H - top) * (i / 5) + 60
    bits += `<path d="${wave(W, y, 300 + i)}" fill="none" stroke="#5fae9d" stroke-width="9" stroke-linecap="round" stroke-dasharray="${90 + i * 31} ${44 + i * 13} 22 60"/>`
  }
  const lines = boxes.map((b, i) => (b.from < 0 ? '' : line(boxes[b.from], b, i)))
  const cut = (grow: number) => boxes.map((b, i) => (lines[i] ? `<path d="${lines[i]}" fill="none" stroke="currentColor" stroke-width="${(b.wide ?? thick) + grow * 2}" stroke-linecap="round"/>` : '') + `<path d="${blob(b, i + 1, -grow)}" fill="currentColor"/>`).join('')
  const g = (c: string, grow: number, dy = 0) => `<g color="${c}" transform="translate(0 ${dy})">${cut(grow)}</g>`
  const svg = `<svg class="t-cut" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${bands}${bits}${g('#7a2b33', 15)}${g('#f6c39c', 8, 3)}${g('#2b0d17', 0)}${g('#421826', -9, 5)}</svg>`

  // where a tunnel is really open: outside every chamber
  const walks: Walk[] = []
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const inside = (x: number, y: number) => boxes.some((b) => x > b.x && x < b.x + b.w && y > b.y - 4 && y < b.y + b.h + 4)
  boxes.forEach((b, i) => {
    if (!lines[i] || b.wide) return
    probe.setAttribute('d', lines[i])
    const L = probe.getTotalLength()
    const open: P[] = []
    for (let s = 0; s <= L; s += 6) {
      const q = probe.getPointAtLength(s)
      if (!inside(q.x, q.y)) open.push([q.x, q.y])
    }
    if (open.length < 8) return
    const d = 'M' + open.map((q) => `${f(q[0])} ${f(q[1])}`).join('L')
    walks.push({ d, y: open[0][1], len: open.length * 6, end: b.hard ? 0.5 : 0.9 })
  })
  return { svg, walks }
}
