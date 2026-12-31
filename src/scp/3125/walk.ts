// SCP-3125: the street of the cover, all the way down the page. The scroll carries the visitor through the glass, holds them in the street while they
// read, and at the end takes them back out to the same window. Nothing here moves by itself: every picture is a place of the scroll.
//   F      where the street is: the place of its glass, as if the window were always there
//   R      the opening of the window on the screen. Larger than the screen, the visitor is outside
//   KEYS   how the street looks at each part of the page (`data-at`, end.ts); between two parts it is in between
import { SEGS, inkFigure, street, viewOf, wideOf, wins } from './art'

/** The glass in the picture of the cover (public/capa/3125.webp), in parts of it. */
const GLASS = { x: 192 / 1280, y: 78 / 800, w: 896 / 1280, h: 502 / 800 }, RATIO = 1280 / 800
interface Box { x: number; y: number; w: number; h: number }
/** others: lights of one row, the 400 groups · ours: lights of the other row, the Division · dusk · same: the strokes of the street in one ink · thick:
 *  the same strokes with no street in them · gone: the paint is off · room: 0 no clean place, 0.1 a speck where the five strokes meet, 1 all around */
interface Key { others: number; ours: number; dusk: number; same: number; thick: number; gone: number; room: number; near: number }
const K = (others: number, ours: number, dusk: number, same: number, thick = 0, gone = 0, room = 0, near = 1): Key => ({ others, ours, dusk, same, thick, gone, room, near })
const KEYS: Record<string, Key> = {
  street: K(1, 1, 0, 0), turn: K(0.9, 1, 0.2, 0.12, 0, 0, 0, 1.02), see: K(0.75, 1, 0.34, 0.26, 0, 0, 0, 1.04), come: K(0.6, 1, 0.44, 0.4, 0, 0, 0, 1.06), heap: K(0.52, 1, 0.5, 0.46, 0, 0, 0, 1.07),
  n0: K(0.5, 1, 0.55, 0.5, 0, 0, 0, 1.08), n1: K(0, 1, 0.6, 0.56, 0, 0, 0, 1.09), n2: K(0, 1, 0.64, 0.62, 0.06, 0, 0, 1.1), n3: K(0, 0.032, 0.7, 0.72, 0.16, 0, 0, 1.11), n4: K(0, 0.0079, 0.76, 0.82, 0.28, 0, 0, 1.12),
  deep: K(0, 0.0079, 0.8, 0.9, 0.42, 0, 0, 1.13), all: K(0, 0, 0.8, 1, 1, 1, 0.1, 1.15), white: K(0, 0, 0.8, 1, 1, 1, 1, 1.15), shut: K(0, 0, 0.8, 1, 1, 1, 0, 1.15), again: K(0, 0, 0.8, 1, 1, 1, 1, 1.15), back: K(0.5, 0.5, 0.12, 0.34),
}
/** When a part is in full: where its top is on the screen, and where its bottom is when it starts to go. The clean room opens before its words come and
 *  shuts after they have left, so its edge never crosses them. */
const HOLD: Record<string, [number, number]> = { all: [0.35, 1.4], white: [0.95, 0.25], shut: [-0.1, 1.4], again: [0.95, 0.25] }
const clamp = (v: number) => Math.min(1, Math.max(0, v)), soft = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const mid = (a: number, b: number, t: number) => a + (b - a) * t
/** From one size to another as a walk: the same share of growth at every step. */
const go = (a: Box, b: Box, t: number): Box => { const w = a.w * (b.w / a.w) ** t, u = Math.abs(b.w - a.w) < 1 ? t : (w - a.w) / (b.w - a.w); return { x: mid(a.x, b.x, u), y: mid(a.y, b.y, u), w, h: mid(a.h, b.h, u) } }

export function walk(page: HTMLElement, calm: boolean): () => void {
  const root = page.closest<HTMLElement>('.fr-3125')!, at = <E extends HTMLElement>(q: string) => root.querySelector<E>(q)!
  const cover = at('.fr-h'), pic = at('.fr-pic'), words = at('.fr-t'), end = at('.fr-end'), c = at<HTMLCanvasElement>('.cl-street'), g = c.getContext('2d')
  if (!g) return () => {}
  // the way out is the same picture, so it is the same room
  const out = document.createElement('div'); out.className = 'cl-window'; out.setAttribute('aria-hidden', 'true'); out.append(pic.querySelector('img')!.cloneNode()); end.prepend(out)
  let W = 0, H = 0, D = 1, raf = 0, ended = false, full: Box = { x: 0, y: 0, w: 1, h: 1 }, area = full, view = viewOf(1, 1, 'lab'), keys: [number, Key][] = [], span = [0, 1]
  const lit = document.createElement('canvas'), dark = document.createElement('canvas'), same = document.createElement('canvas'), thick = document.createElement('canvas')
  // each row of houses goes out in an order of its own; what is left at the end stands where nothing hides it
  const row = (side: 0 | 1, seed: number) => {
    let n = seed; const r = () => (n = (n * 16807) % 2147483647) / 2147483647
    return wins.filter((o) => o.side === side).map((o) => ({ o, k: r() - (side || o.p[0][1] < 0.1 || o.z < 19 || o.z > 27 ? 0 : o.z > 23 ? 2 : 1) })).sort((a, b) => a.k - b.k).map((e) => e.o)
  }
  const ours = row(0, 41), others = row(1, 167)

  /** The whole picture behind a box that shows it as object-fit: cover, and the glass in it. */
  const wholeIn = (b: Box, at: number): Box => { const w = Math.max(b.w, b.h * RATIO), h = w / RATIO; return { x: b.x + (b.w - w) * 0.5, y: b.y + (b.h - h) * at, w, h } }
  const glassIn = (p: Box): Box => ({ x: p.x + p.w * GLASS.x, y: p.y + p.h * GLASS.y, w: p.w * GLASS.w, h: p.h * GLASS.h })
  const rest = (e: HTMLElement): Box => { const p = e.parentElement!.getBoundingClientRect(); return { x: p.left + e.offsetLeft, y: p.top + e.offsetTop, w: e.offsetWidth, h: e.offsetHeight } }

  const paint = (e: HTMLCanvasElement, w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) => { e.width = w; e.height = h; fn(e.getContext('2d')!) }
  const size = () => {
    const w = root.clientWidth, h = innerHeight
    if (Math.abs(h - H) < 130 && w === W) return // the bar of a phone comes and goes
    W = w; H = h; D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5); c.width = Math.round(W * D); c.height = Math.round(H * D)
    // how large the street is once outside: on a phone, far enough to see both rows of houses. The glass is the measure of it
    const a = (GLASS.w * RATIO) / GLASS.h, g1 = viewOf(1000, 1000 / a, 'lab'), wide = 1000 / g1.s, unit = Math.max(W / (wide * 0.98), Math.min(H / ((wide / a) * 0.96), W / 4.8)), gw = unit * wide, gh = gw / a, tall = W < 900
    full = { x: W * (tall ? 0.5 : 0.68) - (g1.cx / 1000) * gw, y: H * 0.4 - ((g1.cy * a) / 1000) * gh, w: gw, h: gh }
    if (!tall) { full.x = Math.min(-W * 0.01, Math.max(W * 1.01 - gw, full.x)); full.y = Math.min(-H * 0.01, Math.max(H * 1.01 - gh, full.y)) }
    // what is painted: all that the glass or the screen ever shows, in parts of the glass
    let x0 = 0, y0 = 0, x1 = 1, y1 = 1
    for (const way of [0, 1]) for (let i = 0; i <= 14; i++) {
      const t = i / 14, q = glassIn(way ? wholeIn({ ...rest(out), y: H * (0.96 - 0.9 * (1 - t)) }, 0.04) : wholeIn({ ...rest(pic), y: 0 }, 0.4)), f = go(q, full, t), r = go(q, { x: -2, y: -2, w: W + 4, h: H + 4 }, t)
      x0 = Math.min(x0, (r.x - f.x) / f.w); y0 = Math.min(y0, (r.y - f.y) / f.h); x1 = Math.max(x1, (r.x + r.w - f.x) / f.w); y1 = Math.max(y1, (r.y + r.h - f.y) / f.h)
    }
    area = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
    const k0 = Math.min(D * 1.08, Math.sqrt(5e6 / (gw * area.w * gh * area.h))), bw = Math.round(gw * area.w * k0), bh = Math.round(gh * area.h * k0), u = unit * k0
    view = { cx: ((g1.cx / 1000) - x0) * gw * k0, cy: ((g1.cy * a) / 1000 - y0) * gh * k0, s: u, flip: true }
    paint(lit, bw, bh, (k) => street(k, bw, bh, 'lab', 'all', view)); paint(dark, bw, bh, (k) => street(k, bw, bh, 'lab', 'none', view))
    // the strokes exactly over the boughs and the wires they were, as thick as those are, and then all of one hand
    paint(same, bw, bh, (k) => { k.translate(view.cx, view.cy); k.scale(-view.s, view.s); k.lineCap = 'round'; k.strokeStyle = '#17183c'; for (const s of SEGS) { k.lineWidth = Math.max(0.012, wideOf(s)); k.beginPath(); k.moveTo(s.a, s.b); k.lineTo(s.c, s.d); k.stroke() } })
    paint(thick, bw, bh, (k) => { k.translate(view.cx, view.cy); k.scale(-1, 1); inkFigure(k, view.s, { turn: 0, colour: '#17183c', thick: view.s / 62 }) })
  }
  /** Which part of the page is where: again after every opening, since the page grows. */
  const plan = () => {
    const y = (e: Element) => e.getBoundingClientRect().top + scrollY
    span = [Math.max(0, y(words) + words.offsetHeight - H * 0.72), Math.max(1, y(cover) + cover.offsetHeight - H)]
    if (W >= 900) span[0] = Math.max(0, y(words) + words.offsetHeight - H)
    keys = []
    for (const e of page.querySelectorAll<HTMLElement>('[data-at]')) {
      const k = KEYS[e.dataset.at!]; if (!k || !e.offsetHeight) continue
      const [in0, out0] = HOLD[e.dataset.at!] ?? [0.4, 0.82], a = y(e) - H * in0, b = Math.max(a + 1, y(e) + e.offsetHeight - H * out0), l = keys.at(-1)?.[0] ?? -1
      keys.push([Math.max(l + 1, a), k], [Math.max(l + 2, b), k])
    }
    keys.push([Math.max((keys.at(-1)?.[0] ?? 0) + 1, y(end) - H * 0.95), KEYS.back])
  }
  const now = (y: number): Key => {
    const i = keys.findIndex(([k]) => k > y); if (i === 0) return keys[0][1]; if (i < 0) return keys.at(-1)![1]
    const [ya, a] = keys[i - 1], [yb, b] = keys[i], t = soft((y - ya) / (yb - ya)), o = {} as Key
    for (const k in a) o[k as keyof Key] = mid(a[k as keyof Key], b[k as keyof Key], t)
    return o
  }
  /** Puts the picture where its glass is the opening, and says which part of the screen the picture reaches. `more`: how much of what its box cuts is seen. */
  const place = (e: HTMLElement, b: Box, at: number, r: Box, more: number): Box => {
    const p = wholeIn(b, at), q = glassIn(p), sx = r.w / q.w, sy = r.h / q.h, img = e.querySelector('img')!
    Object.assign(img.style, { left: `${p.x - b.x}px`, top: `${p.y - b.y}px`, width: `${p.w}px`, height: `${p.h}px`, objectFit: 'fill' })
    e.style.transform = `translate(${r.x - b.x - (q.x - b.x) * sx}px, ${r.y - b.y - (q.y - b.y) * sy}px) scale(${sx}, ${sy})`
    const l = (b.x - p.x) * more, u = (b.y - p.y) * more, d = (p.y + p.h - b.y - b.h) * more; e.style.clipPath = `inset(${-u}px ${-l}px ${-d}px ${-l}px)`
    return { x: r.x + (b.x - l - q.x) * sx, y: r.y + (b.y - u - q.y) * sy, w: (b.w + 2 * l) * sx, h: (b.h + u + d) * sy }
  }
  const lay = (e: HTMLElement) => { e.style.transform = e.style.clipPath = ''; e.querySelector('img')!.removeAttribute('style') }

  const draw = () => {
    raf = 0
    if (ended) return
    const y = scrollY, t = clamp((y - span[0]) / (span[1] - span[0])), eb = rest(out), u = clamp((H * 0.96 - eb.y) / (H * 0.9)), k = now(y)
    c.hidden = t <= 0 || u >= 1; pic.style.visibility = t >= 1 ? 'hidden' : ''
    const screen: Box = { x: -2, y: -2, w: W + 4, h: H + 4 }, walkOf = (v: number) => soft(v) * 0.5 + v * 0.5
    let f = full, r = screen, seen = screen, alpha = soft((t - 0.05) / 0.5)
    if (!calm) {
      if (t > 0 && t < 1) { const b = rest(pic); b.y = Math.max(b.y, 0); const q = glassIn(wholeIn(b, 0.4)); f = go(q, full, walkOf(t)); r = go(q, screen, walkOf(t)); seen = place(pic, b, 0.4, r, soft(t * 1.8)) } else lay(pic)
      if (u > 0 && u < 1) { const q = glassIn(wholeIn(eb, 0.04)); f = go(full, q, walkOf(u)); r = go(screen, q, walkOf(u)); seen = place(out, eb, 0.04, r, 1); alpha = 1 - soft((u - 0.5) / 0.5) } else lay(out)
    } else if (u > 0) alpha = 1 - soft(u)
    // what rests on the desk comes with the desk
    end.style.setProperty('--desk', String(u <= 0 ? 0 : soft((u - 0.72) / 0.28)))
    if (c.hidden) return
    c.style.opacity = String(alpha)
    // a slow step towards the end of the street, where the five strokes meet
    const b: Box = { x: f.x + area.x * f.w, y: f.y + area.y * f.h, w: f.w * area.w, h: f.h * area.h }, vx = view.cx / dark.width, vy = view.cy / dark.height, n = calm ? 1 : k.near, px = b.x + b.w * vx, py = b.y + b.h * vy
    const q: Box = { x: px - b.w * vx * n, y: py - b.h * vy * n, w: b.w * n, h: b.h * n }, m = q.w / dark.width
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(seen.x, seen.y, seen.w, seen.h); g.clip(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip()
    if (k.room < 0.995) {
      if (k.gone < 1) {
        g.drawImage(dark, q.x, q.y, q.w, q.h)
        if (k.dusk) { g.fillStyle = `rgb(20 18 48 / ${k.dusk * 0.72})`; g.fillRect(0, 0, W, H) }
        for (const [list, share] of [[others, k.others], [ours, k.ours]] as const) {
          const on = share * list.length, whole = Math.floor(on + 0.001)
          const lights = (from: number, to: number, a: number) => {
            if (to <= from || a <= 0) return
            g.save(); g.beginPath()
            for (let i = from; i < to; i++) list[i].p.forEach((p, j) => { const X = px - p[0] * view.s * m, Y = py + p[1] * view.s * m; if (j) g.lineTo(X, Y); else g.moveTo(X, Y) })
            g.globalAlpha = a; g.save(); g.clip(); g.drawImage(lit, q.x, q.y, q.w, q.h); g.restore()
            if (to - from < 24 && k.dusk > 0.3) { g.shadowColor = 'rgb(255 196 90 / 0.9)'; g.shadowBlur = 34 * D; g.fillStyle = 'rgb(255 206 106 / 0.16)'; g.fill() }
            g.restore()
          }
          lights(0, whole, 1); lights(whole, Math.min(list.length, whole + 1), on - whole)
        }
      }
      if (k.gone) { g.globalAlpha = k.gone; const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#3a4672'); s.addColorStop(0.55, '#8a7391'); s.addColorStop(1, '#d99a6c'); g.fillStyle = s; g.fillRect(0, 0, W, H) }
      if (k.same) { g.globalAlpha = k.same; g.drawImage(same, q.x, q.y, q.w, q.h) }
      if (k.thick) { g.globalAlpha = k.thick; g.drawImage(thick, q.x, q.y, q.w, q.h) }
      g.globalAlpha = 1
    }
    if (k.room > 0) {
      const dot = Math.max(30, Math.min(W, H) * 0.05), a = clamp(k.room / 0.1), z = clamp((k.room - 0.1) / 0.9), far = Math.max(px, W - px, (py * 3) / 2, ((H - py) * 3) / 2) * 2.1
      const w = dot * a * (far / dot) ** z, h = (w * 2) / 3
      g.shadowColor = 'rgb(255 255 255 / 0.8)'; g.shadowBlur = 26 * D * a; g.fillStyle = '#fafbfb'; g.fillRect(px - w / 2, py - h / 2, w, h)
    }
    g.restore()
  }
  const ask = () => { raf ||= requestAnimationFrame(draw) }
  const fit = () => { if (ended) return; size(); plan(); ask() }
  const ro = new ResizeObserver(fit); ro.observe(page); ro.observe(cover); ro.observe(root)
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', fit)
  fit()
  return () => { ended = true; lay(pic); end.style.removeProperty('--desk'); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('scroll', ask); removeEventListener('resize', fit) }
}
