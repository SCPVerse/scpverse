// P15: what moves on the globe. City lights on the night side, crates travelling between Sites, the marks left by what the
// visitor decided and the rings of a call. One canvas over cobe, placed with globe.project(), on the sphere and on the flat map.
// Cities are real places; transfers, marks and calls are SCPVerse creations.
import type { World } from '../../data/realities'
import type { Tone } from '../../data/alerts'
import type { Lang } from '../../i18n'
import type { GlobeCtl } from './globe'
import { subsolar } from './globe-fx'
import { lightNow } from '../../ui/light'

type At = [number, number]
type RGB = [number, number, number]
export interface Mark { id: string; at: At; tone: Tone; label: Record<Lang, string> }

// latitude, longitude, size. Enough of them for the continents to be readable at night.
const CITIES = `40.7,-74,3 34,-118.2,3 41.9,-87.6,2 29.8,-95.4,2 33.4,-112,1 25.8,-80.2,2 43.7,-79.4,2 45.5,-73.6,1 49.3,-123.1,1 47.6,-122.3,1 37.8,-122.4,2 39.7,-105,1 32.8,-96.8,2 33.7,-84.4,2 38.9,-77,2 42.4,-71.1,2 44.9,-93.3,1 51,-114.1,1 61.2,-149.9,1 21.3,-157.9,1 19.4,-99.1,3 20.7,-103.3,1 25.7,-100.3,1 14.6,-90.5,1 23.1,-82.4,1 18.5,-69.9,1 10.5,-66.9,1 4.7,-74.1,2 6.2,-75.6,1 -.2,-78.5,1 -12,-77,2 -16.5,-68.1,1 -33.4,-70.6,2 -34.6,-58.4,3 -34.9,-56.2,1 -31.4,-64.2,1 -25.3,-57.6,1 -23.5,-46.6,3 -22.9,-43.2,3 -19.9,-43.9,2 -15.8,-47.9,2 -13,-38.5,2 -8,-34.9,2 -3.7,-38.5,2 -3.1,-60,1 -1.5,-48.5,1 -30,-51.2,2 -25.4,-49.3,2 -16.7,-49.3,1 51.5,-.1,3 53.5,-2.2,2 55.9,-3.2,1 53.3,-6.3,1 48.9,2.3,3 45.8,4.8,1 43.3,5.4,1 40.4,-3.7,2 41.4,2.2,2 38.7,-9.1,2 41.1,-8.6,1 37.4,-6,1 52.4,4.9,2 50.8,4.4,1 52.5,13.4,2 53.6,10,1 50.1,8.7,2 48.1,11.6,2 47.4,8.5,1 45.5,9.2,2 41.9,12.5,2 40.9,14.3,1 48.2,16.4,1 50.1,14.4,1 52.2,21,2 47.5,19,1 44.4,26.1,1 38,23.7,2 59.3,18.1,1 55.7,12.6,1 59.9,10.8,1 60.2,24.9,1 59.9,30.3,2 55.8,37.6,3 50.5,30.5,2 56.8,60.6,1 55,82.9,1 41,29,3 39.9,32.9,1 35.7,51.4,3 33.3,44.4,2 31.8,35.2,1 24.7,46.7,2 25.2,55.3,2 30,31.2,3 36.8,3.1,1 33.6,-7.6,2 36.8,10.2,1 14.7,-17.4,1 5.6,-.2,1 6.5,3.4,3 9.1,7.4,1 5.3,-4,1 9,38.7,2 -1.3,36.8,2 -6.8,39.3,1 -4.3,15.3,2 -8.8,13.2,2 -26.2,28,3 -33.9,18.4,2 -29.9,31,1 -26,32.6,1 24.9,67,2 28.6,77.2,3 31.5,74.3,2 19.1,72.9,3 13,77.6,2 13.1,80.3,2 17.4,78.5,2 22.6,88.4,3 23.8,90.4,3 6.9,79.9,1 16.9,96.2,1 13.7,100.5,3 10.8,106.7,2 21,105.8,2 3.1,101.7,2 1.4,103.8,2 -6.2,106.8,3 -7.3,112.7,1 14.6,121,3 22.3,114.2,3 23.1,113.3,3 25,121.5,2 31.2,121.5,3 30.6,114.3,2 30.6,104.1,2 34.3,108.9,1 39.9,116.4,3 41.8,123.4,1 45.8,126.5,1 37.6,127,3 35.2,129,1 35.7,139.7,3 34.7,135.5,3 35.2,136.9,2 43.1,141.4,1 33.6,130.4,1 43.8,87.6,1 41.3,69.2,1 43.2,76.9,1 -33.9,151.2,2 -37.8,145,2 -27.5,153,1 -32,115.9,1 -34.9,138.6,1 -36.8,174.8,1 -41.3,174.8,1`
  .split(' ').map((c) => c.split(',').map(Number) as RGB)

const D = Math.PI / 180
const vec = (la: number, lo: number): RGB => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)]
const back = (v: RGB): At => [Math.asin(Math.max(-1, Math.min(1, v[2] / Math.hypot(...v)))) / D, Math.atan2(v[1], v[0]) / D]
const dot = (a: RGB, b: RGB) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
/** Degrees between two points. */
export const apart = (a: At, b: At) => Math.acos(Math.max(-1, Math.min(1, dot(vec(...a), vec(...b))))) / D
/** A point `t` of the way from a to b, over the ground. */
export function along(a: At, b: At, t: number): At {
  const [A, B] = [vec(...a), vec(...b)]
  const w = Math.max(1e-4, Math.acos(Math.max(-1, Math.min(1, dot(A, B)))))
  const [p, q] = [Math.sin((1 - t) * w), Math.sin(t * w)]
  return back([A[0] * p + B[0] * q, A[1] * p + B[1] * q, A[2] * p + B[2] * q])
}

const TONES: Record<Tone, RGB> = { hold: [255, 181, 71], in: [126, 224, 150], log: [186, 170, 142], lost: [255, 106, 85], star: [196, 230, 255] }
/** The same marks over a pale sea. */
const INKS: Record<Tone, RGB> = { hold: [138, 72, 0], in: [18, 102, 74], log: [92, 62, 46], lost: [176, 32, 16], star: [28, 84, 140] }
let pale = false
const toneOf = (t: Tone) => (pale ? INKS : TONES)[t]
interface Trip { from: At; to: At; t0: number; ms: number; c: RGB; big: boolean; done?: () => void }
interface Ring { at: At; t0: number; c: RGB; far: number; ms: number }

export interface Live {
  /** A light that travels from a to b and calls `done` on arrival. */
  trip(from: At, to: At, o?: { ms?: number; tone?: Tone; big?: boolean; done?: () => void }): void
  ring(at: At, o?: { tone?: Tone; far?: number; ms?: number }): void
  marks(list: Mark[]): void
  /** Mark under a point of the stage, in pixels. */
  hit(x: number, y: number): Mark | null
  setWorld(w: World): void
  destroy(): void
}

export function mountGlobeLive(stage: HTMLElement, globe: GlobeCtl, reduced: boolean): Live {
  const host = document.createElement('div')
  host.className = 'gfx-live'
  host.setAttribute('aria-hidden', 'true')
  const cv = document.createElement('canvas')
  host.append(cv)
  ;(stage.querySelector('.gfx') ?? stage.querySelector('.globe-wrap')!).after(host)
  const g = cv.getContext('2d')!
  const cities = CITIES.map(([la, lo, n], i) => ({ la, lo, n, v: vec(la, lo), k: i * 1.7 }))
  /** The cities where it is night, and how lit each one is. The sun moves slowly: once a second is plenty. */
  let dusk: { c: (typeof cities)[number]; a: number }[] = []
  let duskAt = -1e9
  let sun: RGB = [1, 0, 0]
  // one soft light, drawn once and stamped everywhere
  const glow = document.createElement('canvas')
  glow.width = glow.height = 32
  const gg = glow.getContext('2d')!
  const gr = gg.createRadialGradient(16, 16, 0, 16, 16, 16)
  gr.addColorStop(0, 'rgb(255 226 170 / 1)')
  gr.addColorStop(0.22, 'rgb(255 196 110 / 0.55)')
  gr.addColorStop(1, 'rgb(255 170 70 / 0)')
  gg.fillStyle = gr
  gg.fillRect(0, 0, 32, 32)
  // the flat map's night, a small picture stretched over it
  const NW = 120
  const NH = 60
  const shade = document.createElement('canvas')
  shade.width = NW
  shade.height = NH
  const sg = shade.getContext('2d')!
  const img = sg.createImageData(NW, NH)

  let W: World | null = null
  let marks: Mark[] = []
  const trips: Trip[] = []
  const rings: Ring[] = []
  let n = 0
  const css = (c: RGB, a: number) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`

  const frame = () => {
    const { width: w, height: h } = globe.size()
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    const now = performance.now()
    const v = globe.view()
    const flat = v.flatten > 0.98
    const mid = v.flatten > 0.02 && !flat // unrolling: the lights wait
    if (now - duskAt > 1000) {
      duskAt = now
      const S = subsolar()
      sun = vec(S.lat / D, S.lon / D)
      dusk = cities.map((c) => ({ c, a: Math.min(1, (0.05 - dot(c.v, sun)) / 0.18) })).filter((o) => o.a >= 0)
    }
    pale = !W && lightNow() === 'light'
    const real = !W?.night
    if (flat && real) night(w, h, sun)
    if (real && !mid) {
      g.globalCompositeOperation = 'lighter'
      const k = Math.min(w, h) / 620
      for (const { c, a: lit } of dusk) {
        const p = globe.project(c.la, c.lo)
        if (!p.visible) continue
        const a = lit * (reduced ? 0.8 : 0.72 + 0.28 * Math.sin(now / 1400 + c.k))
        const s = (3 + c.n * 2.3) * Math.max(0.6, k) * Math.min(2, v.scale)
        g.globalAlpha = a * 0.85
        g.drawImage(glow, p.x * w - s / 2, p.y * h - s / 2, s, s)
      }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
    if (mid) return
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      const t = (now - r.t0) / r.ms
      if (t >= 1) { rings.splice(i, 1); continue }
      if (t < 0) continue
      circle(r.at, r.far * (1 - (1 - t) ** 2), css(r.c, (1 - t) * 0.9), 1.8, w, h)
    }
    for (const m of marks) mark(m, now, w, h)
    for (let i = trips.length - 1; i >= 0; i--) {
      const p = trips[i]
      const t = (now - p.t0) / p.ms
      if (t >= 1) {
        trips.splice(i, 1)
        rings.push({ at: p.to, t0: now, c: p.c, far: 5, ms: 1400 })
        p.done?.()
        continue
      }
      travel(p, t, w, h)
    }
  }
  /** A circle on the ground, `deg` degrees wide, so it bends with the sphere. */
  function circle(at: At, deg: number, color: string, width: number, w: number, h: number) {
    const c = vec(...at)
    const e: RGB = [-Math.sin(at[1] * D), Math.cos(at[1] * D), 0]
    const u: RGB = [-Math.sin(at[0] * D) * Math.cos(at[1] * D), -Math.sin(at[0] * D) * Math.sin(at[1] * D), Math.cos(at[0] * D)]
    const [cr, sr] = [Math.cos(deg * D), Math.sin(deg * D)]
    g.strokeStyle = color
    g.lineWidth = width
    g.beginPath()
    let pen = false
    let px = 0
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2
      const [ca, sa] = [Math.cos(a) * sr, Math.sin(a) * sr]
      const p = globe.project(...back([c[0] * cr + e[0] * ca + u[0] * sa, c[1] * cr + e[1] * ca + u[1] * sa, c[2] * cr + e[2] * ca + u[2] * sa]))
      const far = Math.abs(p.x - px) > 0.5
      px = p.x
      if (!p.visible) { pen = false; continue }
      if (pen && !far) g.lineTo(p.x * w, p.y * h)
      else g.moveTo(p.x * w, p.y * h)
      pen = true
    }
    g.stroke()
  }
  function mark(m: Mark, now: number, w: number, h: number) {
    const p = globe.project(...m.at)
    if (!p.visible) return
    const [x, y] = [p.x * w, p.y * h]
    const c = toneOf(m.tone)
    const beat = reduced ? 0.5 : (Math.sin(now / 700) + 1) / 2
    if (m.tone === 'star') {
      g.globalCompositeOperation = 'lighter'
      g.fillStyle = css(c, 0.16 + beat * 0.16)
      g.beginPath()
      g.arc(x, y, 9 + beat * 4, 0, 7)
      g.fill()
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = css(c, 1)
      g.beginPath()
      g.arc(x, y, 3, 0, 7)
      return g.fill()
    }
    g.fillStyle = css(c, m.tone === 'log' ? 0.75 : 1)
    g.beginPath()
    if (m.tone === 'in') g.rect(x - 3.5, y - 3.5, 7, 7)
    else if (m.tone === 'lost') { g.moveTo(x, y - 5); g.lineTo(x + 5, y + 4); g.lineTo(x - 5, y + 4) }
    else g.arc(x, y, m.tone === 'log' ? 2.4 : 3, 0, 7)
    g.fill()
    if (m.tone === 'log') return
    circle(m.at, 3.4, css(c, m.tone === 'hold' ? 0.9 : 0.35 + beat * 0.5), m.tone === 'hold' ? 1.8 : 1.3, w, h)
    if (m.tone === 'hold') circle(m.at, 4.6, css(c, 0.35), 1, w, h)
  }
  function travel(p: Trip, t: number, w: number, h: number) {
    const far = apart(p.from, p.to)
    const high = Math.min(0.3, 0.02 + far / 420) * (globe.view().flatten > 0.5 ? 0 : 1)
    const spot = (u: number) => globe.project(...along(p.from, p.to, u), Math.sin(u * Math.PI) * high)
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
    if (reduced) {
      // no running light: the whole road is drawn while the crate is on it
      for (let i = 0; i < 24; i++) line(spot(i / 24), spot((i + 1) / 24), css(p.c, 0.7), 1.5, w, h)
      return
    }
    for (let i = 0; i < 30; i++) if (i % 2) line(spot(i / 30), spot((i + 1) / 30), css(p.c, 0.16), 1, w, h)
    const tail = 0.16
    for (let i = 0; i < 12; i++) {
      const a = Math.max(0, e - tail * (1 - i / 12))
      line(spot(a), spot(Math.max(0, e - tail * (1 - (i + 1) / 12))), css(p.c, (i / 12) ** 1.5), p.big ? 3 : 2, w, h)
    }
    const q = spot(e)
    if (!q.visible) return
    g.globalCompositeOperation = 'lighter'
    const s = p.big ? 30 : 20
    g.drawImage(glow, q.x * w - s / 2, q.y * h - s / 2, s, s)
    g.globalCompositeOperation = 'source-over'
    g.fillStyle = pale ? '#7d2f22' : '#fff8e8'
    g.beginPath()
    g.arc(q.x * w, q.y * h, p.big ? 3.2 : 2.2, 0, 7)
    g.fill()
  }
  function line(a: ReturnType<GlobeCtl['project']>, b: ReturnType<GlobeCtl['project']>, color: string, width: number, w: number, h: number) {
    if (!a.visible || !b.visible || Math.abs(a.x - b.x) > 0.4) return
    g.strokeStyle = color
    g.lineWidth = width
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(a.x * w, a.y * h)
    g.lineTo(b.x * w, b.y * h)
    g.stroke()
  }
  function night(w: number, h: number, sun: RGB) {
    const lon0 = globe.center().lon
    if (n++ % 6 === 0) {
      for (let j = 0; j < NH; j++)
        for (let i = 0; i < NW; i++) {
          const up = dot(vec(90 - ((j + 0.5) / NH) * 180, lon0 - 180 + ((i + 0.5) / NW) * 360), sun)
          let a = Math.min(1, Math.max(0, (0.06 - up) / 0.24))
          a = a * a * (3 - 2 * a) * (pale ? 0.2 : 0.5)
          const p = (j * NW + i) * 4
          img.data[p] = pale ? 110 : 6
          img.data[p + 1] = pale ? 38 : 8
          img.data[p + 2] = pale ? 28 : 24
          img.data[p + 3] = a * 255
        }
      sg.putImageData(img, 0, 0)
    }
    const a = globe.project(89.9, lon0 - 179.9)
    const b = globe.project(-89.9, lon0 + 179.9)
    g.drawImage(shade, a.x * w, a.y * h, (b.x - a.x) * w, (b.y - a.y) * h)
  }

  globe.onFrame(frame)
  return {
    trip: (from, to, o = {}) => void trips.push({ from, to, t0: performance.now(), ms: o.ms ?? 7000, c: toneOf(o.tone ?? 'hold'), big: !!o.big, done: o.done }),
    ring(at, o = {}) {
      const t0 = performance.now()
      for (let i = 0; i < (reduced ? 1 : 2); i++) rings.push({ at, t0: t0 + i * 320, c: toneOf(o.tone ?? 'hold'), far: o.far ?? 14, ms: o.ms ?? 1800 })
    },
    marks: (list) => void (marks = list),
    hit(x, y) {
      let best: Mark | null = null
      let near = 20
      for (const m of marks) {
        const p = globe.project(...m.at)
        const d = Math.hypot(p.x * globe.size().width - x, p.y * globe.size().height - y)
        if (p.visible && d < near) [best, near] = [m, d]
      }
      return best
    },
    setWorld(w) {
      W = w.id === 'ours' ? null : w
      trips.length = rings.length = 0
    },
    destroy: () => host.remove(),
  }
}
