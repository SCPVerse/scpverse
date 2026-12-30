// The drawing of the plan behind the words: walls, doors, a few pieces of furniture and the inspector's arrows, one svg for each row
// of rooms. The words are laid out by the style sheet; this only reads the size of the row and draws around them.
// An arrow is rubbed out by a mask: a zigzag, a little wider than the arrow, grows along it the way a hand moves an eraser.
// x goes from 0 to 12 across the building. y: up to 1 is a part of the height, more than 1 is px from the top, less than 0 px from the bottom.
type P = [number, number]
type Thing = [kind: string, x: number, y: number, turn?: number]
interface Plan {
  /** doors in the wall above */ top?: number[]
  walls?: [number, number, number, number][]
  /** doors in the inner walls that stand up: x and y */ side?: P[]
  arrows?: P[][]
  things?: Thing[]
  /** the arrow that stays */ stays?: boolean
  /** how thick the arrow is */ thick?: number
  /** the side of the building that is missing from the plan */ torn?: boolean
}
const WIDE: Record<string, Plan> = {
  open: { arrows: [[[0.9, -250], [6, -250], [6, -36]]], thick: 1.9 },
  samples: { top: [6], arrows: [[[6, 46], [6, -120], [8.8, -120], [8.8, -30]]], things: [['shelf', 1.6, -64], ['shelf', 3.2, -64], ['shelf', 4.8, -64]] },
  rule: { top: [8.8], walls: [[9.9, 0, 9.9, 1]], arrows: [[[8.8, 44], [8.8, -96], [1.5, -96], [1.5, -30]]], things: [['stairs', 10.95, 0.5]] },
  spread: { top: [1.5], arrows: [[[1.5, 44], [1.5, -100], [6, -100], [6, -30]]], things: [['sink', 9.2, -44], ['sink', 10.2, -44], ['sink', 11.2, -44]] },
  sick: { top: [6], arrows: [[[6, 44], [6, -110], [1.2, -110], [1.2, -30]]], things: [['bed', 1.1, 0.5], ['bed', 2.9, 0.5], ['bed', 4.7, 0.5]] },
  walk: { top: [1.2], walls: [[0, 190, 10.1, 190]], arrows: [[[1.2, 40], [1.2, 100], [11.1, 100], [11.1, -36]]] },
  pair: { top: [11.1], walls: [[5.4, 0, 5.4, 1]], side: [[5.4, -76]], arrows: [[[11.1, 40], [11.1, -76], [6.1, -76]], [[4.8, -76], [0.9, -76], [0.9, -26]]], things: [['bowl', 4.6, 70]] },
  burn: { top: [0.9], walls: [[3, 118, 3, 1], [6, 118, 6, 1], [9, 118, 9, 1]], arrows: [[[0.9, 40], [0.9, -30]], [[1.6, 60], [3.6, 60], [3.6, -30]], [[4.3, 60], [6.6, 60], [6.6, -30]], [[7.3, 60], [9.6, 60], [9.6, -30]]] },
  origin: { top: [0.9, 3.6, 6.6, 9.6], arrows: [[[6.6, 40], [6.6, 128]]], things: [['round', 1.8, 0.62], ['round', 10.4, 0.62]] },
  russia: { arrows: [[[8.1, 0.5], [8.8, 0.5]]], torn: true },
  last: { things: [['desk', 1.9, -96]], arrows: [[[2.9, -96], [6, -96], [6, 1]]], stays: true },
}
const TALL: Record<string, Plan> = {
  open: { arrows: [[[0.9, -130], [10, -130], [10, -20]]], thick: 1.6 },
  samples: { top: [10], arrows: [[[10.6, 34], [10.6, -20]]] },
  rule: { top: [10.6], arrows: [[[10.6, 34], [10.6, -64], [1.4, -64], [1.4, -14]]], things: [['stairs', 4.8, -150, 90]] },
  spread: { top: [1.4], arrows: [[[1.4, 34], [1.4, -20]]] },
  sick: { top: [1.4], arrows: [[[1.4, 34], [1.4, -20]]] },
  walk: { top: [1.4], walls: [[0, 122, 9.1, 122]], arrows: [[[1.4, 26], [1.4, 66], [10.6, 66], [10.6, -20]]] },
  pair: { top: [10.6], walls: [[0, 0.5, 9.2, 0.5]], arrows: [[[10.6, 34], [10.6, 0.47]], [[10.6, 0.54], [10.6, -20]]] },
  burn: { top: [10.6], walls: [[0, 0.25, 9.2, 0.25], [0, 0.5, 9.2, 0.5], [0, 0.75, 9.2, 0.75]], arrows: [[[10.6, 34], [10.6, 0.23]], [[10.6, 0.28], [10.6, 0.48]], [[10.6, 0.53], [10.6, 0.73]], [[10.6, 0.78], [10.6, 0.96]]] },
  origin: { top: [10.6], arrows: [[[10.6, 34], [10.6, 104]]], things: [['round', 6, -84]] },
  russia: { arrows: [[[8.6, -84], [9.9, -84]]], torn: true },
  last: { things: [['desk', 2.4, -76]], arrows: [[[4.4, -76], [6, -76], [6, 1]]], stays: true },
}
for (const s of [WIDE, TALL]) for (const m of ['m1', 'm2', 'm3', 'm4']) s[m] = { top: [6], arrows: [[[6, 0], [6, 1]]], stays: true }

// how much green is left in the pencil, room by room
const LEFT: Record<string, number> = { open: 1, samples: 0.92, rule: 0.82, spread: 0.72, sick: 0.6, walk: 0.5, pair: 0.38, burn: 0.27, origin: 0.13, russia: 0.03 }
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(b[i] + (v - b[i]) * t)).join(' ')})`
const GREEN = [0, 122, 61], GREY = [140, 149, 144]

const random = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647 }
const f = (v: number) => v.toFixed(1)
const things: Record<string, string> = {
  shelf: '<rect x="-62" y="-15" width="124" height="30"/><path d="M-31-15V15M0-15V15M31-15V15"/>',
  stairs: '<path d="M-70-126H70V126H-70ZM0-126V126M-70-98H70M-70-70H70M-70-42H70M-70-14H70M-70 14H70M-70 42H70M-70 70H70M-70 98H70"/>',
  sink: '<rect x="-30" y="-22" width="60" height="44"/><ellipse cy="3" rx="19" ry="13"/><path d="M0-22V-10"/>',
  bed: '<rect x="-40" y="-74" width="80" height="148" rx="4"/><rect x="-29" y="-65" width="58" height="30" rx="6"/><path d="M-40-22H40"/>',
  bowl: '<circle r="17"/><circle r="11"/>',
  round: '<circle r="42"/><circle cx="-62" r="13"/><circle cx="62" r="13"/><circle cy="-62" r="13"/><circle cy="62" r="13"/>',
  desk: '<rect x="-56" y="-26" width="112" height="52"/><rect x="-24" y="-14" width="34" height="24" transform="rotate(-6)"/><circle cy="-46" r="14"/>',
}

/** The points of a bent line, one every `step` px, each with the way it is going. */
function walk(p: P[], step: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = []
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay, len = Math.hypot(dx, dy) || 1
    for (let d = 0; d < len; d += step) out.push([ax + (dx * d) / len, ay + (dy * d) / len, dx / len, dy / len])
  }
  return out
}

function arrow(pts: P[], w: number, name: string, seed: number, left: number, stays: boolean, open: boolean): string {
  const [ex, ey] = pts[pts.length - 1], [bx, by] = pts[pts.length - 2], len = Math.hypot(ex - bx, ey - by) || 1, ux = (ex - bx) / len, uy = (ey - by) / len
  const head = w * 1.15, nx = ex - ux * head, ny = ey - uy * head
  const line = [...pts.slice(0, -1), open ? [ex, ey + 1] : [nx + ux, ny + uy]].map((q) => q.map(f).join(' ')).join('L')
  const shape = `<path d="M${line}" fill="none" stroke-width="${w}" stroke-linejoin="miter"/>` +
    (open ? '' : `<path stroke="none" d="M${f(ex)} ${f(ey)}L${f(nx - uy * w * 1.15)} ${f(ny + ux * w * 1.15)}L${f(nx + uy * w * 1.15)} ${f(ny - ux * w * 1.15)}Z"/>`)
  const ink = stays ? 'var(--go)' : mix(GREEN, GREY, left)
  if (stays) return `<g style="stroke:${ink};fill:${ink}">${shape}</g>`
  // two passes of the eraser, leaning opposite ways: where both went, almost nothing is left
  const r = random(seed)
  const pass = (lean: number, first: number) => walk(pts, w * 0.24).map(([px, py, dx, dy], i, all) => {
    const wide = (i > all.length - 7 ? w * 1.25 : w * 0.64) + (r() - 0.4) * w * 0.36, s = i % 2 === first ? wide : -wide, k = s * lean + (r() - 0.5) * w * 0.2
    return `${f(px - dy * s + dx * k)} ${f(py + dx * s + dy * k)}`
  }).join('L')
  const one = `M${pass(0.55, 0)}`, two = `M${pass(-0.35, 1)}`
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), m = w * 2, x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, W = Math.max(...xs) + m - x0, H = Math.max(...ys) + m - y0
  const area = `x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}"`
  const crumbs = walk(pts, w * 1.7).map(([px, py, dx, dy]) => {
    const s = (r() < 0.5 ? -1 : 1) * w * (0.75 + r() * 0.5)
    return `<ellipse cx="${f(px - dy * s)}" cy="${f(py + dx * s)}" rx="${f(1.5 + r() * 3)}" ry="${f(1 + r())}" transform="rotate(${Math.round(r() * 180)} ${f(px - dy * s)} ${f(py + dx * s)})"/>`
  }).join('')
  return `<mask id="${name}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#fff"/><path class="f-rub" pathLength="1" d="${one}" stroke-opacity="${f(0.6 + (1 - left) * 0.3)}" stroke-width="${f(w * 0.3)}"/><path class="f-rub" pathLength="1" d="${two}" stroke-opacity="${f(0.7 + (1 - left) * 0.2)}" stroke-width="${f(w * 0.24)}"/></mask>
    <g mask="url(#${name})" class="f-was" style="--k:${left};stroke:${ink};fill:${ink}">${shape}</g><g class="f-crumbs" style="--k:${left};fill:${ink};stroke:${ink}"><path d="${one}" fill="none" stroke-width="${f(w * 0.34)}" stroke-opacity="0.09"/>${crumbs}</g>`
}

function draw(row: HTMLElement, key: string, n: number): void {
  const art = row.querySelector<HTMLElement>('.f-art')
  // the page was drawn again in the other language before this frame came
  if (!art) return
  const W = art.clientWidth, H = art.clientHeight, tall = innerWidth <= 900, plan = (tall ? TALL : WIDE)[key]
  if (!plan || !W || !H) return
  const u = W / 12, X = (v: number) => v * u, Y = (v: number) => (v < 0 ? H + v : v > 1 ? v : v * H)
  const w = tall ? 22 : Math.min(40, W / 32), gap = tall ? 27 : 46, wall = tall ? 7 : 11
  let solid = '', leaf = ''
  const across = (y: number, a: number, b: number, doors: number[]) => {
    let from = a
    for (const d of [...doors].sort((p, q) => p - q)) {
      solid += `M${f(from)} ${f(y)}H${f(d - gap)}`
      from = d + gap
      leaf += `M${f(d - gap)} ${f(y)}V${f(y - gap * 2)}A${gap * 2} ${gap * 2} 0 0 1 ${f(d + gap)} ${f(y)}`
    }
    solid += `M${f(from)} ${f(y)}H${f(b)}`
  }
  across(0, 0, W, (plan.top ?? []).map(X))
  for (const [ax, ay, bx, by] of plan.walls ?? []) {
    const door = plan.side?.find((d) => d[0] === ax && ax === bx)
    if (door) { const y = Y(door[1]); solid += `M${f(X(ax))} ${f(Y(ay))}V${f(y - gap)}M${f(X(ax))} ${f(y + gap)}V${f(Y(by))}`; leaf += `M${f(X(ax))} ${f(y - gap)}H${f(X(ax) - gap * 2)}A${gap * 2} ${gap * 2} 0 0 0 ${f(X(ax))} ${f(y + gap)}` }
    else solid += `M${f(X(ax))} ${f(Y(ay))}L${f(X(bx))} ${f(Y(by))}`
  }
  solid += `M0 0V${H}` + (plan.torn ? '' : `M${W} 0V${H}`)
  const stuff = (plan.things ?? []).map(([k, a, b, turn]) => `<g transform="translate(${f(X(a))} ${f(Y(b))})${turn ? ` rotate(${turn})` : ''}${tall ? ' scale(0.72)' : ''}">${things[k]}</g>`).join('')
  const torn = plan.torn ? `<path class="f-dash" d="${tall ? `M${f(X(10.6))} ${H - 150}H${W}V${H - 20}H${f(X(10.6))}Z` : `M${f(X(9.5))} 60H${W}V${H - 60}H${f(X(9.5))}Z`}"/>` : ''
  const lines = (plan.arrows ?? []).map((a, i) => arrow(a.map(([p, q]): P => [X(p), Y(q)]), w * (plan.stays ? 1.25 : (plan.thick ?? 1)), `f-m-${key}-${i}`, n * 97 + i * 31 + 7, LEFT[key] ?? 1, !!plan.stays, !!plan.stays)).join('')
  art.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g class="f-things">${stuff}</g>${torn}<path class="f-leaf" d="${leaf}"/>${lines}<path class="f-wall" stroke-width="${wall}" d="${solid}"/></svg>`
}

export function drawPlan(root: HTMLElement, still: boolean): () => void {
  const rows = [...root.querySelectorAll<HTMLElement>('[data-row]')]
  const again = (el: HTMLElement) => draw(el, el.dataset.row!, rows.indexOf(el) + 1)
  rows.forEach(again)
  const size = new ResizeObserver((all) => all.forEach((e) => again(e.target as HTMLElement)))
  rows.forEach((el) => size.observe(el))
  root.classList.toggle('is-still', still)
  if (still) return () => size.disconnect()
  // a row is rubbed out when its middle, or most of the screen, is his
  const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-rubbed'); seen.unobserve(e.target) } }), { rootMargin: '-34% 0px -34% 0px' })
  const wait = window.setTimeout(() => rows.forEach((el) => seen.observe(el)), 900)
  return () => { clearTimeout(wait); seen.disconnect(); size.disconnect() }
}
