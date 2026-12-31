// Round 3 overlays drawn outside cobe, in step with its camera:
//   5  atmosphere (limb brightening, drawn in the night canvas) and a radar sweep
//   12 the real night side, from the sun's position right now (UTC)
import { sites } from '../../data/sites'
import { variant } from '../../variants'
import type { World } from '../../data/realities'
import type { GlobeCtl } from './globe'
import { lightNow } from '../../ui/light'

const RADAR = variant('radar', ['a', 'b', 'c'] as const, 'a') // a sweep with a trail · b the line only · c none
const NIGHT = variant('night', ['a', 'b', 'c'] as const, 'a') // a soft shade · b shade + glowing terminator · c none

const D = Math.PI / 180

/** Where the sun is overhead now: declination and longitude, in radians. */
export function subsolar(d = new Date()): { lat: number; lon: number } {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0)
  const day = (d.getTime() - start) / 86400000
  const lat = -23.44 * D * Math.cos(((2 * Math.PI) / 365) * (day + 10))
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600
  const lon = (12 - hours) * 15 * D
  return { lat, lon }
}

const unit = (lat: number, lon: number): [number, number, number] => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)]
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export function mountGlobeFx(stage: HTMLElement, globe: GlobeCtl, reduced: boolean) {
  const host = document.createElement('div')
  host.className = 'gfx'
  host.setAttribute('aria-hidden', 'true')
  host.innerHTML = `<canvas class="gfx-night"></canvas><div class="gfx-radar gfx-radar-${RADAR}"></div>`
  stage.querySelector('.globe-wrap')!.after(host)
  const night = host.querySelector('canvas') as HTMLCanvasElement
  const radar = host.querySelector('.gfx-radar') as HTMLElement
  if (RADAR === 'c' || reduced) radar.remove()
  const ctx = night.getContext('2d')!
  const N = 220 // night texture size; the CSS scales it to the globe's diameter
  night.width = night.height = N
  const img = ctx.createImageData(N, N)
  const data = img.data
  // Nothing about the grid itself changes: each point of the disc keeps its place, its height and its distance to the edge.
  const px: number[] = []
  const rim: number[] = []
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = ((i + 0.5) / N) * 2 - 1
      const y = 1 - ((j + 0.5) / N) * 2
      const rr = x * x + y * y
      if (rr > 1) continue
      const r = Math.sqrt(rr)
      let limb = Math.min(1, Math.max(0, (r - 0.9) / 0.095))
      limb = limb * limb * 0.3
      // soft edge at the limb so the shade never draws a hard disc
      const edge = Math.min(1, (1 - r) * 40)
      px.push((j * N + i) * 4, x, y, Math.sqrt(1 - rr))
      rim.push(limb, edge)
    }
  const GRID = Float32Array.from(px)
  const RIM = Float32Array.from(rim)
  /** How dark the ground is for each height of the sun, and the two colours: they only change with the world. */
  const DARK = new Float32Array(4097)
  const dress = () => {
    for (let i = 0; i < DARK.length; i++) {
      // civil twilight band: full night below about -10 degrees
      let a = NIGHT === 'c' || W?.mode === 'never' ? 0 : W?.mode === 'always' ? 1 : Math.min(1, Math.max(0, (0.06 - (i / 2048 - 1)) / 0.24))
      DARK[i] = a * a * (3 - 2 * a) * (W?.shade ?? (lightNow() === 'light' ? 0.2 : 0.5))
    }
    data.fill(0)
  }

  // The globe's radius, as a share of min(stage w, h) at scale 1, measured from cobe's
  // own marker anchors (orthographic: distance from centre = R sin c).
  let k = 0.4
  let samples = 0
  const calibrate = (w: number, h: number, lat0: number, lon0: number, scale: number) => {
    if (samples > 40) return
    const f = unit(lat0, lon0)
    for (const s of sites) {
      if (s.alt) continue // its marker moves between two cities
      const a = globe.anchor(s.id)
      if (!a?.visible) continue
      const cosC = dot(f, unit(s.lat * D, s.lon * D))
      const sinC = Math.sqrt(Math.max(0, 1 - cosC * cosC))
      if (cosC < 0 || sinC < 0.35) continue
      const r = Math.hypot((a.x - 0.5) * w, (a.y - 0.5) * h)
      const est = r / (sinC * 1.015) / (Math.min(w, h) * scale)
      k = samples ? k * 0.85 + est * 0.15 : est
      samples++
    }
  }

  let W: World['night']
  let frame = 0
  let shown = ''
  let wide = ''
  /** The view and the hour of the last shade: a globe that stands still is not shaded again. */
  let last = ''
  dress()
  const draw = () => {
    const v = globe.view()
    const { width: w, height: h } = globe.size()
    const lat0 = v.theta
    const lon0 = 1.5 * Math.PI - v.phi
    const on = 1 - v.flatten
    if (shown !== String(on)) host.style.opacity = shown = String(on)
    if (on <= 0.01) return
    if (v.scale < 1.05) calibrate(w, h, lat0, lon0, v.scale)
    const R = k * Math.min(w, h) * v.scale
    const size = `${(R * 2).toFixed(1)}px`
    if (size !== wide) {
      wide = size
      for (const el of [night, radar]) el.style.width = el.style.height = size
    }
    // The shade only needs redrawing every other frame; the globe turns slowly.
    if (frame++ % 2) return
    const now = `${lat0} ${lon0} ${Math.floor(Date.now() / 20000)}`
    if (now === last) return
    last = now
    const sun = subsolar()
    const S = unit(sun.lat, sun.lon)
    const f = unit(lat0, lon0)
    const e = [-Math.sin(lon0), Math.cos(lon0), 0]
    const n = [-Math.sin(lat0) * Math.cos(lon0), -Math.sin(lat0) * Math.sin(lon0), Math.cos(lat0)]
    const sx = dot(S, e)
    const sy = dot(S, n)
    const sz = dot(S, f)
    const line = NIGHT === 'b'
    const always = W?.mode === 'always'
    const [lr, lg, lb] = W?.limb ?? [255, 178, 92]
    // our own Earth is flat colour: no air glowing at its edge
    const air = W ? 1 : 0
    const [dr, dg, db] = W?.dark ?? (lightNow() === 'light' ? [110, 38, 28] : [6, 8, 24])
    for (let i = 0, k = 0; i < GRID.length; i += 4, k += 2) {
      const p = GRID[i]
      const d = GRID[i + 1] * sx + GRID[i + 2] * sy + GRID[i + 3] * sz // cos of the sun's angle above the horizon
      let a = DARK[((d + 1) * 2048 + 0.5) | 0]
      // 5: the atmosphere. Air is thickest seen edge-on, so the limb brightens (dimmer at night).
      const limb = air && RIM[k] && RIM[k] * (always ? 2.4 : 1 - a * 0.85)
      if (limb > a) {
        data[p] = lr
        data[p + 1] = lg
        data[p + 2] = lb
        a = limb
      } else {
        data[p] = dr
        data[p + 1] = dg
        data[p + 2] = db
      }
      if (line && Math.abs(d + 0.02) < 0.012) {
        const g = 1 - Math.abs(d + 0.02) / 0.012
        data[p] = 255
        data[p + 1] = 150
        data[p + 2] = 60
        a = Math.max(a, g * 0.3)
      }
      data[p + 3] = a * RIM[k + 1] * 255
    }
    ctx.putImageData(img, 0, 0)
  }
  globe.onFrame(draw)
  return {
    setLight() {
      frame = 0
      last = ''
      dress()
    },
    setWorld(w: World) {
      W = w.night
      frame = 0
      last = ''
      dress()
    },
    destroy() {
      host.remove()
    },
  }
}
