// SCP-8000 to read: the body. One path from her neck to the edge of the page, measured from the page as it stands: beside every
// passage on a wide screen, out past the edge on a narrow one, and across the gaps on both. It never goes under a word.
type P = [x: number, y: number]
/** The same coat every time the page is drawn again. */
const dice = (n: number) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296 }

/** Walks along a path made of M, C and S. The browser can do it (getPointAtLength), but it starts from the beginning every time, and the
 *  spots of her coat ask thousands of times: a phone stopped for seven seconds. Here the path is measured once and then looked up. */
function walk(d: string): { L: number; at: (s: number) => { x: number; y: number } } {
  const xs: number[] = [], ys: number[] = [], far: number[] = [], N = 64
  let cur: P = [0, 0], out: P = [0, 0]
  const add = (x: number, y: number) => { const i = xs.length; far.push(i ? far[i - 1] + Math.hypot(x - xs[i - 1], y - ys[i - 1]) : 0); xs.push(x); ys.push(y) }
  for (const [, k, rest] of d.matchAll(/([MCS])([^MCS]+)/g)) {
    const n = rest.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)!.map(Number)
    if (k === 'M') { cur = out = [n[0], n[1]]; add(...cur); continue }
    // S leaves on the line the last curve came in by
    const [ax, ay, bx, by, x, y] = k === 'S' ? [2 * cur[0] - out[0], 2 * cur[1] - out[1], ...n] : n
    for (let i = 1; i <= N; i++) { const u = i / N, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u; add(a * cur[0] + b * ax + c * bx + e * x, a * cur[1] + b * ay + c * by + e * y) }
    out = [bx, by]
    cur = [x, y]
  }
  const L = far[far.length - 1]
  return { L, at: (s) => {
    const q = Math.max(0, Math.min(L, s))
    let lo = 0, hi = far.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= q) lo = m; else hi = m }
    const u = (q - far[lo]) / (far[hi] - far[lo] || 1)
    return { x: xs[lo] + (xs[hi] - xs[lo]) * u, y: ys[lo] + (ys[hi] - ys[lo]) * u }
  } }
}

export function swim(sea: HTMLElement, still: boolean): () => void {
  const host = sea.querySelector<SVGSVGElement>('.s-body')!, motes = sea.querySelector<HTMLElement>('.s-motes')!
  let last = ''
  const draw = () => {
    const box = sea.getBoundingClientRect(), W = box.width, H = Math.round(box.height), key = `${W}x${H}`
    if (key === last || !W) return
    last = key
    const wide = W > 820, T = wide ? Math.min(196, Math.max(112, W * 0.135)) : Math.max(88, W * 0.17)
    const at = (e: Element) => { const r = e.getBoundingClientRect(); return { t: r.top - box.top, b: r.bottom - box.top, l: r.left - box.left, r: r.right - box.left } }
    const ring = at(sea.querySelector('.s-face')!), R = ring.b - ring.t
    const parts = [...sea.querySelectorAll<HTMLElement>('[data-side]')]
    // the lanes
    let d = '', cur: P = [(ring.l + ring.r) / 2, ring.t + R * 0.62]
    const to = (x: number, y: number, k = 0.5) => { const h = (y - cur[1]) * k; d += `C${cur[0].toFixed(1)} ${(cur[1] + h).toFixed(1)} ${x.toFixed(1)} ${(y - h).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; cur = [x, y] }
    d = `M${cur[0]} ${cur[1]}`
    if (wide) to(cur[0], ring.b + 10)
    else { const y = ring.t + R * 0.7; d += `C${cur[0] + 20} ${y + 40} ${W * 0.8} ${y + 46} ${W + T} ${y + 30}`; cur = [W + T, y + 30] }
    parts.forEach((e, i) => {
      const { t, b } = at(e), right = e.dataset.side === 'r'
      if (e.dataset.side === 'out') { const h = b - t; d += `C${cur[0]} ${t + h * 0.5} ${W * 0.42} ${t + h * 0.62} ${W * 0.62} ${t + h * 0.56}S${W * 0.9} ${t + h * 0.34} ${W + T * 1.500} ${t + h * 0.36}`; return }
      const lane = wide ? W * (right ? 0.835 : 0.165) : right ? W + T * 0.72 : -T * 0.72
      to(lane, t + (wide ? 20 : 4), 0.78)
      if (!wide) { to(lane, b - 4); return }
      const n = Math.max(1, Math.round((b - t) / 430)), step = (b - t - 40) / n
      for (let k = 1; k <= n; k++) to(lane + (k === n ? 0 : (k % 2 ? 1 : -1) * (right ? -1 : 1) * W * 0.018 * (1 + (i % 2) * 0.4)), t + 20 + step * k)
    })
    const { L, at: along } = walk(d), rnd = dice(8000), seen = (p: { x: number }) => p.x > -T && p.x < W + T
    let dark = '', pale = ''
    for (let s = T * 0.9; s < L; s += T * 0.105) {
      const p = along(s), q = along(s + 2)
      if (!seen(p)) continue
      const a = Math.atan2(q.y - p.y, q.x - p.x), u = rnd() * 2 - 1, off = Math.sin(u * 1.38) * T * 0.47, thin = Math.cos(u * 1.38)
      const x = p.x - Math.sin(a) * off, y = p.y + Math.cos(a) * off, big = (0.022 + rnd() ** 2 * 0.062) * T, deg = ((a * 180) / Math.PI + (rnd() - 0.5) * 50).toFixed(0)
      const oval = (rx: number, ry: number) => `M${(x - Math.cos(a) * rx).toFixed(1)} ${(y - Math.sin(a) * rx).toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} ${deg} 1 0 ${(Math.cos(a) * rx * 2).toFixed(1)} ${(Math.sin(a) * rx * 2).toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} ${deg} 1 0 ${(-Math.cos(a) * rx * 2).toFixed(1)} ${(-Math.sin(a) * rx * 2).toFixed(1)}z`
      dark += oval(big * 1.250, big * (0.3 + 0.7 * thin))
      if (big > T * 0.05 && thin > 0.5) pale += oval(big * 0.5, big * 0.36 * thin)
    }
    // the front flippers: at the first bend on a wide screen, in the first crossing on a narrow one
    let s0 = R * 0.5
    if (wide) while (s0 < L && along(s0).y < ring.b + T * 0.95) s0 += 8
    else { const g = at(sea.querySelector('.s-gap')!), mid = (g.t + g.b) / 2; while (s0 < L && (along(s0).y < mid - 2 || !seen(along(s0)))) s0 += 8 }
    const f = along(s0), g = along(s0 + 3), turn = (Math.atan2(g.y - f.y, g.x - f.x) * 180) / Math.PI
    const fin = (m: number) => `<g transform="translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${(T / 100).toFixed(3)} ${((m * T) / 100).toFixed(3)})"><path d="M-26 34C-20 62 10 88 46 108C62 116 78 112 74 98C66 72 44 52 30 32Z" fill="#6c7074" stroke="#1d1b1f" stroke-width="4"/><path d="M50 108l5 10M60 110l7 8M69 107l9 5" stroke="#1d1b1f" stroke-width="4" stroke-linecap="round"/><path d="M-4 52Q22 82 54 102M12 46Q36 70 64 96" fill="none" stroke="#4b4e53" stroke-width="3"/></g>`
    // the light of each place falls on her too
    const lights = [...sea.querySelectorAll<HTMLElement>('[data-dim]')].flatMap((e) => { const { t, b } = at(e); return [t, b].map((y) => `<stop offset="${(y / H).toFixed(4)}" stop-color="#0b090c" stop-opacity="${e.dataset.dim}"/>`) }).join('')
    const coat = [[1, '#53565b'], [0.94, '#5f6267'], [0.86, '#6c6f73'], [0.76, '#797c7f'], [0.64, '#86888a'], [0.5, '#929494'], [0.34, '#9d9e9c'], [0.17, '#a6a6a2']] as const
    const run = (c: string, w: number) => `<path d="${d}" stroke="${c}" stroke-width="${w.toFixed(1)}"/>`
    host.setAttribute('viewBox', `0 0 ${W} ${H}`)
    host.style.height = `${H}px`
    host.innerHTML = `<defs><linearGradient id="s8000-dim" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">${lights}</linearGradient></defs>${fin(1)}${fin(-1)}<g fill="none">${run('#1d1b1f', T + 8)}${coat.map(([w, c]) => run(c, T * w)).join('')}</g><path d="${dark}" fill="#34363b" opacity="0.62"/><path d="${pale}" fill="#9b9c9a" opacity="0.75"/><g fill="none">${run('url(#s8000-dim)', T + 9)}</g>`
    // small lights in the air: many in the library, none in the dark, all of them back at the end. Never over a word or over her
    const words = [...sea.querySelectorAll('p, h1, svg:not(.s-body)')].map(at), track: P[] = [], hung: P[] = []
    for (let s = 0; s < L; s += 60) { const p = along(s); track.push([p.x, p.y]) }
    let out = ''
    for (const e of sea.querySelectorAll<HTMLElement>('[data-motes]')) {
      const { t, b } = at(e), n = Math.round((+e.dataset.motes! * (b - t) * W) / 1440 / 1000)
      for (let k = 0, tries = 0; k < n && tries < n * 12; tries++) {
        const x = 16 + rnd() * (W - 32), y = t + rnd() * (b - t), r = 3 + rnd() * 5
        if (y < 96 || words.some((w) => x > w.l - 26 && x < w.r + 26 && y > w.t - 22 && y < w.b + 22) || track.some(([a, c]) => Math.hypot(a - x, c - y) < T * 0.66) || hung.some(([a, c]) => Math.hypot(a - x, c - y) < 74)) continue
        k++
        hung.push([x, y])
        out += `<i${/is-day/.test(e.className) ? ' class="is-noon"' : ''} style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--r:${r.toFixed(1)}px;--w:${(rnd() * -9).toFixed(1)}s"></i>`
      }
    }
    motes.innerHTML = out
  }
  draw()
  const eye = new ResizeObserver(draw)
  eye.observe(sea)
  void document.fonts?.ready.then(() => draw())
  // she looks at whoever moves
  const look = (e: PointerEvent) => {
    const r = sea.querySelector('.s-face')!.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height * 0.52), m = Math.hypot(x, y) || 1, k = Math.min(1, m / 260) * 7
    sea.style.setProperty('--ex', `${((x / m) * k).toFixed(1)}px`)
    sea.style.setProperty('--ey', `${((y / m) * k).toFixed(1)}px`)
  }
  if (!still) addEventListener('pointermove', look, { passive: true })
  return () => { eye.disconnect(); removeEventListener('pointermove', look) }
}
