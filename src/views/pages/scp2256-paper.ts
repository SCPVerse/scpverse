// SCP-2256, the notebook: a loose line of pencil stays, and the hand finishes the animal around it. What is gone over
// again and again gets darker first and then leaves the paper, because detail is what the paper cannot hold.
import { ease, grain, lim, mix, rnd } from './scp2256-herd'

/** Where the horizon is ruled on the page. */
export const RULE = 0.79
/** How many times one animal may be gone over. */
const TOO = 3
export interface Mark {
  /** x0, y0, x1, y1… in parts of the page, from 0 to 1 */
  p: number[]
  tall: boolean
  /** the tall line it belongs to */
  of: number
  press: number
  /** 0 on the paper, 1 gone */
  gone: number
  /** how much of the animal the hand has filled in */
  body: number
}
export type Kept = [string, number, number, number][]

const box = (m: Mark, W: number, H: number) => {
  let [x0, y0, x1, y1] = [9, 9, -9, -9]
  for (let i = 0; i < m.p.length; i += 2) (x0 = Math.min(x0, m.p[i])), (x1 = Math.max(x1, m.p[i])), (y0 = Math.min(y0, m.p[i + 1])), (y1 = Math.max(y1, m.p[i + 1]))
  return { x0: x0 * W, y0: y0 * H, x1: x1 * W, y1: y1 * H }
}

export function notebook(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!
  const ink = document.createElement('canvas')
  const k = ink.getContext('2d')!
  let W = 300
  let H = 300
  let R = 1
  let marks: Mark[] = []
  let live: number[] | null = null
  let sheet: HTMLCanvasElement | null = null
  let dirty = true
  /** 0..1: the whole page a few days later */
  let old = 0

  const size = (w: number, h: number, r: number) => {
    if (w === W && h === H && r === R) return
    ;[W, H, R] = [w, h, r]
    cv.width = ink.width = Math.round(w * r)
    cv.height = ink.height = Math.round(h * r)
    sheet = null
    dirty = true
  }
  const page = () => {
    if (sheet) return sheet
    sheet = document.createElement('canvas')
    sheet.width = cv.width
    sheet.height = cv.height
    const s = sheet.getContext('2d')!
    s.scale(R, R)
    const q = s.createLinearGradient(0, 0, W, H)
    q.addColorStop(0, '#eceeea')
    q.addColorStop(1, '#dfe2de')
    s.fillStyle = q
    s.fillRect(0, 0, W, H)
    s.globalAlpha = 0.16
    s.fillStyle = s.createPattern(grain(), 'repeat')!
    s.fillRect(0, 0, W, H)
    s.globalAlpha = 1
    // the shadow of the fold
    const f = s.createLinearGradient(0, 0, 0, 16)
    f.addColorStop(0, 'rgb(60 74 84 / .3)')
    f.addColorStop(1, 'rgb(60 74 84 / 0)')
    s.fillStyle = f
    s.fillRect(0, 0, W, 16)
    // she ruled the horizon, and put the boat on it
    const y = RULE * H
    s.strokeStyle = '#46535d'
    s.lineCap = 'round'
    for (const [o, a, lw] of [[0, 0.62, 1.1], [0.9, 0.25, 0.8]]) {
      s.globalAlpha = a
      s.lineWidth = lw
      s.beginPath()
      for (let i = 0; i <= 40; i++) s.lineTo(mix(8, W - 8, i / 40), y + o + Math.sin(i * 0.7) * 0.5)
      s.stroke()
    }
    s.globalAlpha = 0.8
    s.fillStyle = '#46535d'
    s.fillRect(W * 0.9, y - 2, 4, 2)
    s.fillRect(W * 0.9 + 1.4, y - 4, 1, 2)
    return sheet
  }

  // ------------------------------------------------ graphite
  const line = (pts: [number, number][], w: number, a: number, seed: number, to = 1) => {
    const n = Math.max(1, Math.floor((pts.length - 1) * to))
    if (n < 1 || pts.length < 2) return
    k.strokeStyle = '#2e3a44'
    k.lineJoin = 'round'
    k.lineCap = 'round'
    k.globalAlpha = a * 0.74
    k.lineWidth = w * 0.86
    k.beginPath()
    for (let i = 0; i <= n && i < pts.length; i++) k.lineTo(pts[i][0], pts[i][1])
    k.stroke()
    // the hand presses here and there
    k.lineCap = 'butt'
    for (let i = 0; i < n && i < pts.length - 1; i += 3) {
      const q = (Math.sin(i * 0.23 + seed) + rnd(seed + i)) * 0.5
      if (q < 0.12) continue
      k.globalAlpha = a * q * 0.6
      k.lineWidth = w * (0.8 + q * 0.6)
      k.beginPath()
      for (let j = i; j <= Math.min(i + 3, n, pts.length - 1); j++) k.lineTo(pts[j][0], pts[j][1])
      k.stroke()
    }
  }
  /** The same line with its points at even distances. */
  const even = (p: number[], gap = 5): [number, number][] => {
    const out: [number, number][] = [[p[0] * W, p[1] * H]]
    let [x, y] = out[0]
    let left = gap
    for (let i = 2; i < p.length; i += 2) {
      const [a, b] = [p[i] * W, p[i + 1] * H]
      let d = Math.hypot(a - x, b - y)
      while (d >= left && d > 0) {
        x += ((a - x) * left) / d
        y += ((b - y) * left) / d
        d -= left
        left = gap
        out.push([x, y])
      }
      left -= d
      ;[x, y] = [a, b]
    }
    if (out.length < 2 || left < gap) out.push([x, y])
    return out
  }
  const arc = (a: [number, number], c: [number, number], b: [number, number], n = 12): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]] })
  /** Three more legs, a body and a head, hung on the line somebody drew: it is a front leg and the neck. */
  const finish = (m: Mark, a: number, seed: number) => {
    const b = box(m, W, H)
    const pts = even(m.p)
    const h = b.y1 - b.y0
    const at = (u: number) => { const y = b.y1 - h * u; let best = pts[0]; for (const p of pts) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p; return best }
    const s = ease(m.body)
    const part = (i: number) => lim(s * 5.2 - i, 0, 1)
    const sh = at(0.6)
    const hip: [number, number] = [sh[0] - h * 0.075, sh[1] + h * 0.022]
    const foot = at(0.01)
    const legs: [[number, number], number, number][] = [[[sh[0] - h * 0.004, sh[1]], -0.036, 0], [hip, -0.085, 1], [[hip[0] + h * 0.012, hip[1]], -0.12, 2]]
    legs.forEach(([o, dx, i]) => {
      const f: [number, number] = [foot[0] + dx * h, b.y1 + (i === 1 ? 0 : -1)]
      if (part(i) > 0) line(arc(o, [mix(o[0], f[0], 0.5) + (i ? 1 : -1) * h * 0.02, mix(o[1], f[1], 0.5)], f, 16), i === 1 ? 1.2 : 0.95, a * 0.8, seed + i * 50, part(i))
      if (part(i) >= 1) line(arc([f[0] - h * 0.022, f[1] + 0.6], [f[0], f[1] - 2.4], [f[0] + h * 0.022, f[1] + 0.6], 5), 1.2, a * 0.85, seed + 9)
    })
    if (part(3) > 0) {
      line(arc(hip, [mix(hip[0], sh[0], 0.4), hip[1] - h * 0.03], [sh[0], sh[1] - h * 0.02], 9), 1.6, a * 0.9, seed + 200, part(3))
      line(arc(hip, [mix(hip[0], sh[0], 0.5), hip[1] + h * 0.026], [sh[0], sh[1] + h * 0.012], 9), 1.6, a * 0.9, seed + 210, part(3))
      line(arc(hip, [hip[0] - h * 0.02, hip[1] + h * 0.03], [hip[0] - h * 0.014, hip[1] + h * 0.09], 7), 0.8, a * 0.7, seed + 230, part(3))
      line(arc([foot[0] - h * 0.022, b.y1 + 1], [foot[0], b.y1 - 2.4], [foot[0] + h * 0.022, b.y1 + 1], 5), 1.3, a * 0.9, seed + 240)
    }
    // no head when the neck went over the edge of the page
    if (part(4) > 0 && b.y0 > 5) {
      const t = at(1)
      line(arc(t, [t[0] + h * 0.02, t[1] - h * 0.008], [t[0] + h * 0.04, t[1] + h * 0.012], 6), 1.8, a, seed + 260, part(4))
    }
  }
  const render = () => {
    dirty = false
    k.setTransform(R, 0, 0, R, 0, 0)
    k.globalAlpha = 1
    k.clearRect(0, 0, W, H)
    marks.forEach((m, i) => {
      const lead = m.of >= 0 && marks[m.of] ? marks[m.of] : m
      const a = (1 - lead.gone * 0.94) * mix(0.84, 1, Math.min(1, lead.press / 2)) * (1 - old)
      if (a < 0.03) return
      line(even(m.p), 1.55 + Math.min(2, lead.press) * 0.55, a, i * 37)
      if (m.tall && m.body > 0) finish(m, a * 0.86, i * 91)
    })
    if (live && live.length > 3) line(even(live), 1.55, 0.86, marks.length * 37)
    // the pencil only touches the top of the grain
    k.setTransform(1, 0, 0, 1, 0, 0)
    k.globalAlpha = 0.95
    k.globalCompositeOperation = 'destination-out'
    k.fillStyle = k.createPattern(grain(), 'repeat')!
    k.fillRect(0, 0, ink.width, ink.height)
    k.globalCompositeOperation = 'source-over'
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(page(), 0, 0)
    g.drawImage(ink, 0, 0)
  }

  /** What a finished stroke is: a new animal, more of one that is there, or only a mark. */
  const add = (p: number[], quick = false): { kind: 'tall' | 'more' | 'mark'; mark: Mark; faded: boolean } | null => {
    const pts = even(p)
    let len = 0
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (len < 7) return null
    const m: Mark = { p, tall: false, of: -1, press: 0, gone: 0, body: 0 }
    const b = box(m, W, H)
    const tall = b.y1 - b.y0 > H * 0.3 && b.y1 - b.y0 > (b.x1 - b.x0) * 0.9
    const mx = (b.x0 + b.x1) / 2
    // near which animal was it?
    let who = -1
    let far = Infinity
    marks.forEach((o, i) => {
      if (!o.tall || o.gone > 0) return
      const q = box(o, W, H)
      const h = q.y1 - q.y0
      const r = tall ? [q.x0 - Math.max(5, h * 0.03), q.x1 + Math.max(5, h * 0.03)] : [q.x0 - h * 0.13, q.x1 + h * 0.07]
      const d = Math.abs(mx - (q.x0 + q.x1) / 2)
      if (mx > r[0] && mx < r[1] && b.y0 < q.y1 + 8 && b.y1 > q.y0 - 8 && d < far) (who = i), (far = d)
    })
    if (marks.length >= 44) marks = marks.filter((_, i) => i !== marks.findIndex((o) => !o.tall)).map((o) => ({ ...o, of: -1 }))
    dirty = true
    if (who >= 0) {
      m.of = who
      const o = marks[who]
      o.press += 1
      marks.push(m)
      return { kind: 'more', mark: o, faded: o.press >= TOO }
    }
    m.tall = tall
    if (quick) m.body = 1
    marks.push(m)
    // one line that never stops correcting itself
    const knot = len > Math.max(b.x1 - b.x0, b.y1 - b.y0) * 4.2 && len > 190
    if (tall && knot) m.press = TOO
    return { kind: tall ? 'tall' : 'mark', mark: m, faded: tall && knot }
  }
  return {
    size,
    draw: (p: number[] | null) => ((live = p), (dirty = true)),
    add,
    /** Animals that are still on the paper. */
    count: () => marks.filter((m) => m.tall && m.press < TOO).length,
    marks: () => marks,
    clear: () => ((marks = []), (old = 0), (dirty = true)),
    age: (v: number) => ((old = lim(v, 0, 1)), (dirty = true)),
    /** Advances what fades and what is being filled in. True while there is something to see. */
    step(dt: number, calm: boolean): boolean {
      for (const m of marks) {
        if (m.tall && m.body < 1 && m.gone === 0) (m.body = calm ? 1 : Math.min(1, m.body + dt / 2.1)), (dirty = true)
        if (m.press >= TOO && m.gone < 1) (m.gone = Math.min(1, m.gone + dt / 3.4)), (dirty = true)
      }
      if (!dirty) return false
      render()
      return true
    },
    redraw: () => (dirty = true),
    /** Small enough to keep for a week: at most fourteen points a line. */
    save: (): Kept => marks.map((m) => {
      const n = m.p.length / 2
      const c = Math.min(14, n)
      const q: string[] = []
      for (let i = 0; i < c; i++) { const j = Math.round((i / Math.max(1, c - 1)) * (n - 1)); for (const v of [m.p[j * 2], m.p[j * 2 + 1]]) q.push(String(lim(Math.round((v + 0.1) * 800), 0, 999)).padStart(3, '0')) }
      return [q.join(''), m.tall ? 1 : 0, m.of, m.press]
    }),
    load(v: Kept) {
      marks = (Array.isArray(v) ? v : []).filter((m) => Array.isArray(m) && /^(\d{6}){2,}$/.test(String(m[0]))).slice(0, 60).map(([s, tall, of, press]) => ({ p: (s.match(/\d{3}/g) ?? []).map((q) => Number(q) / 800 - 0.1), tall: !!tall, of: Number(of), press: Number(press) || 0, gone: (Number(press) || 0) >= TOO ? 1 : 0, body: 1 }))
      dirty = true
    },
  }
}
