// The strip that is walked on keeps off the words. The points it was drawn with (in hundredths of each part) are only where it
// would like to go: its real course is found over the text as it is laid out, so it holds in every width and in both languages.
// The three ways of telling share one cell, and the hidden ones are measured too. Parts that follow one another are one road.

/** Down the page between two points of the course; how steep it may turn (across over down); what is left clear beside the words; what stays on the screen; how many times the corners are rounded. */
const STEP = 10, SLOPE = 2.2, GAP = 10, SEEN = 26, ROUND = 120
type Part = { el: HTMLElement; svg: SVGSVGElement; pts: [number, number][]; top: number; h: number }
type Box = [left: number, right: number, top: number, bottom: number]

/** The boxes of the lines of a part. A card with its own paper is left out: it lies over the road, so nothing is cut there. */
function words(part: HTMLElement, top: number): Box[] {
  const out: Box[] = [], from = part.getBoundingClientRect(), g = document.createRange()
  const card = (e: Element | null): boolean => !!e && e !== part && (!/^transparent$|, 0\)$/.test(getComputedStyle(e).backgroundColor) || card(e.parentElement))
  const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
  for (let t; (t = walk.nextNode());) {
    if (!t.textContent!.trim() || t.parentElement!.closest('svg, .sr-only') || card(t.parentElement)) continue
    g.selectNodeContents(t)
    for (const r of g.getClientRects()) if (r.width > 1) out.push([r.left - from.left, r.right - from.left, r.top - from.top + top, r.bottom - from.top + top])
  }
  return out
}

/** Where it would like to be, at this height. */
function wish(part: Part, y: number): number {
  const u = ((y - part.top) / part.h) * 100, p = part.pts
  let i = 1
  while (i < p.length - 1 && u > p[i][1]) i++
  const t = Math.max(0, Math.min(1, (u - p[i - 1][1]) / (p[i][1] - p[i - 1][1])))
  return (p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t * t * (3 - 2 * t)) / 100
}

/** The middle of the road every STEP down: as near the wish as it can be, turning softly, and never across a line. */
function course(parts: Part[], W: number, H: number, hw: number, shade: number, pinned: boolean): number[] {
  // where the style sheet gives it a lane (front.css, same width) it is never cut by the edge of the screen
  const seen = matchMedia('(max-width: 860px)').matches ? 2 * hw : SEEN
  const rows = Math.ceil(H / STEP) + 1, lo = -hw + seen, hi = W + hw - seen, dx = Math.max(4, (hi - lo) / 200), X = Math.floor((hi - lo) / dx) + 1
  const V = Math.max(1, Math.round((SLOPE * STEP) / dx)), S = 2 * V + 1
  const boxes = parts.flatMap((p) => words(p.el, p.top))
  const back = new Int8Array(rows * X * S)
  let now = new Float64Array(X * S).fill(Infinity), next = new Float64Array(X * S)
  const here = new Float64Array(X)
  for (let row = 0; row < rows; row++) {
    const y = Math.min(H, row * STEP), part = parts.reduce((a, p) => (p.top <= y ? p : a)), want = wish(part, y) * W
    const heavy = y < STEP * 3 || (pinned && y > H - STEP * 4) ? 60 : 1 // it starts, and ends, where it was drawn, if the words let it
    for (let i = 0; i < X; i++) here[i] = heavy * ((lo + i * dx - want) / W) ** 2
    for (const [l, r, t, b] of boxes) {
      if (y < t - STEP * 1.5 || y > b + STEP * 1.5) continue
      const from = l - GAP - hw - shade, to = r + GAP + hw
      for (let i = Math.max(0, Math.ceil((from - lo) / dx)); i < X && lo + i * dx < to; i++) here[i] += 100 + (100 * Math.min(lo + i * dx - from, to - lo - i * dx)) / W
    }
    next.fill(Infinity)
    for (let i = 0; i < X; i++) {
      for (let s = 0; s < S; s++) {
        const v = s - V, turn = 0.12 * ((v * dx) / (STEP * SLOPE)) ** 2
        let best = row ? Infinity : v ? Infinity : 0, step = 0
        if (row && i - v >= 0 && i - v < X) for (let a = -1; a <= 1; a++) {
          if (s - a < 0 || s - a >= S) continue
          const c = now[(i - v) * S + s - a] + Math.abs(a) * 0.02
          if (c < best) best = c, (step = a)
        }
        next[i * S + s] = best + here[i] + turn
        back[(row * X + i) * S + s] = step
      }
    }
    ;[now, next] = [next, now]
  }
  let at = now.indexOf(Math.min(...now)), i = Math.floor(at / S), s = at % S
  const x: number[] = Array(rows)
  for (let row = rows - 1; row >= 0; row--) {
    x[row] = lo + i * dx
    at = back[(row * X + i) * S + s]
    i -= s - V
    s -= at
  }
  // the grid leaves stairs and corners: they are rounded off, each point staying in the free stretch it was found in
  const room = x.map((at, row) => {
    const y = Math.min(H, row * STEP)
    let a = lo, b = hi
    for (const [l, r, t, bottom] of boxes) {
      if (y < t - STEP * 1.5 || y > bottom + STEP * 1.5) continue
      const from = l - GAP - hw - shade, to = r + GAP + hw
      if (to <= at) a = Math.max(a, to)
      else if (from >= at) b = Math.min(b, from)
    }
    return [a, b]
  })
  for (let n = 0; n < ROUND; n++) for (let row = 1; row < rows - 1; row++) x[row] = Math.max(room[row][0], Math.min(room[row][1], (x[row - 1] + 2 * x[row] + x[row + 1]) / 4))
  return x
}

function lay(run: Part[]): void {
  const W = run[0].el.clientWidth, w = W * 0.13
  for (const p of run) p.top = p.el.offsetTop - run[0].el.offsetTop, (p.h = p.el.offsetHeight)
  const last = run[run.length - 1]
  // a road that leads to something ends in the middle of it, and the drawing covers its end
  const goal = last.svg.dataset.to ? last.el.querySelector<HTMLElement | SVGElement>(`:scope > ${last.svg.dataset.to}`) : null
  let H = last.top + last.h, parts = run
  if (goal) {
    const a = last.el.getBoundingClientRect(), b = goal.getBoundingClientRect(), mid = b.top + b.height / 2 - a.top, u = (mid / last.h) * 100, to = ((b.left + b.width / 2 - a.left) / W) * 100
    H = last.top + mid
    parts = [...run.slice(0, -1), { ...last, pts: [...last.pts.slice(0, -1).filter((p) => p[1] < u), [to, u]] }]
  }
  const x = course(parts, W, H, w / 2, W * 0.007, !!goal)
  const mid = (y: number) => { const i = Math.max(0, Math.min(x.length - 2, Math.floor(y / STEP))), t = Math.max(0, Math.min(1, y / STEP - i)); return x[i] + (x[i + 1] - x[i]) * t }
  for (const p of run) {
    // one dot past each edge of the part, or a hairline shows where two of them meet
    const end = Math.min(p.h, H - p.top) + 1, ys = [-1]
    for (let y = 0; y < end; y += STEP) ys.push(y)
    ys.push(end)
    const band = (a: number, b: number) => `M${ys.map((y) => `${(mid(p.top + y) + a).toFixed(1)} ${y.toFixed(1)}`).join('L')}L${[...ys].reverse().map((y) => `${(mid(p.top + y) + b).toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`
    const [fill, rim] = p.svg.dataset.tone!.split(' ')
    p.svg.setAttribute('viewBox', `0 0 ${W} ${p.h}`)
    p.svg.innerHTML = `<path d="${band(-w / 2 + W * 0.005, w / 2 + W * 0.007)}" fill="#050a07" opacity=".34"/><path d="${band(-w / 2, w / 2)}" fill="${rim}"/><path d="${band(-w / 2 + w * 0.09, w / 2 - w * 0.09)}" fill="${fill}"/>`
  }
}

/** Lays the road, and lays it again when a part of the page changes size or the letters arrive. Returns how to stop. */
export function roads(tf: HTMLElement): () => void {
  const runs: Part[][] = []
  for (const svg of tf.querySelectorAll<SVGSVGElement>('.tf-strip')) {
    const el = svg.parentElement!, part: Part = { el, svg, pts: JSON.parse(svg.dataset.road!), top: 0, h: 0 }
    const run = runs[runs.length - 1]
    if (run && run[run.length - 1].el === el.previousElementSibling) run.push(part)
    else runs.push([part])
  }
  let alive = true, raf = 0
  const all = () => { raf = 0; if (alive && tf.clientWidth) runs.forEach(lay) }
  const soon = () => { raf ||= requestAnimationFrame(all) }
  const watch = new ResizeObserver(soon)
  runs.flat().forEach((p) => watch.observe(p.el))
  all()
  document.fonts.ready.then(soon)
  return () => { alive = false; cancelAnimationFrame(raf); watch.disconnect() }
}
