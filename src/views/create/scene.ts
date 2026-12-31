// P28: the laboratory at night, drawn on one canvas. The page tells it what happened and it plays that on the table.
import { reducedMotion } from '../../ui/calm'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'

export interface Spr { c: HTMLCanvasElement; w: number; h: number; empty: boolean }
type G = CanvasRenderingContext2D
const TAU = Math.PI * 2
const K = '#1d1512'
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (v: number) => 1 - (1 - clamp(v)) ** 3
const soft = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))
/** Up, stay, down: how strong an event is at second t of d. */
const hill = (t: number, d: number, k = 0.8) => (t < 0 || t > d ? 0 : soft(Math.min(t, d - t) / k))

function box(g: G, x: number, y: number, w: number, h: number, c: string, r = 0) {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
function disc(g: G, x: number, y: number, r: number, c: string, ry = r) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, TAU)
  g.fill()
}
function poly(g: G, c: string, ...p: number[]) {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.fill()
}
function line(g: G, c: string, w: number, ...p: number[]) {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}

/** What takes a few seconds and ends; the others go on for as long as the thing has them. */
export const EVENTS: Record<string, number> = { copy: 7, sneak: 2.4, grow: 6, shrink: 6, erase: 6.5, sing: 5, rewind: 4.2, none: 2 }
const HABIT = ['float', 'hum', 'shake', 'glow', 'weep', 'breathe', 'look']

export interface Lab {
  /** Pixels at the bottom covered by the page's own controls. */
  floor(px: number): void
  /** Pixels at the top covered by the title or a note. */
  head(px: number): void
  crate(step: number): void
  thing(s: Spr | null, how?: 'rise' | 'cut'): void
  /** What it has been seen doing; played softly and for ever. */
  habits(l: string[]): void
  /** One reaction at full strength, now. */
  play(act: string | null, extra?: string | null): void
  /** Which test is on the table. */
  prop(id: string | null): void
  talk(q: string, a: string): void
  /** Nobody is looking at the table. */
  away(on: boolean): void
  /** Two on the table; then one. */
  pair(b: Spr | null): void
  fuse(s: Spr, done: () => void): void
  shelf(l: Spr[]): void
  where(): { x: number; y: number; w: number; h: number }
  poke(): void
  stop(): void
}

export function lab(cv: HTMLCanvasElement, tune: number, onPoke: () => void): Lab {
  const g = cv.getContext('2d')!
  let W = 0
  let H = 0
  let dpr = 1
  let bottom = 120
  let low = 120
  let head = 120
  let roof = 120
  let step = -1
  let stepAt = 0
  let spr: Spr | null = null
  let sprAt = -9
  let second: Spr | null = null
  let secondAt = 0
  let joinAt = -1
  let habits: string[] = []
  let act: string | null = null
  let actAt = -99
  let extra = ''
  let extraAt = 0
  let prop: string | null = null
  let propAt = 0
  let said: [string, string] = ['', '']
  let away = false
  let awayAt = 0
  let moved = 0 // where on the table it stands, -1 to 1
  let goal = 0
  let dark = 0
  let marks = 0
  let shelf: Spr[] = []
  let px = 0.5

  let lift = 0 // held by the visitor, in pixels
  let vy = 0
  let hold: { x: number; y: number; m: number; far: boolean } | null = null
  let squash = 0
  let auto = 7
  let blink = -9
  let last = 0
  let raf = 0
  const calm = () => reducedMotion()
  const now = () => performance.now() / 1000
  const born = now()

  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1)
    W = cv.clientWidth
    H = cv.clientHeight
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
  }
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  size()

  const place = () => {
    const free = H - low
    const u = clamp(Math.min(W / (W < 600 ? 500 : 720), free / 520), 0.42, 1.5)
    const top = free - 74 * u
    const tw = Math.min(W * 0.92, 860 * u)
    return { u, top, x0: (W - tw) / 2, tw, free }
  }
  /** Width and height on screen of a drawing standing on the table. */
  const fitted = (s: Spr, u: number, top: number) => {
    const most = Math.max(70, Math.min(300 * u, top - roof - 8))
    const k = Math.min(most / s.h, (W * 0.44) / s.w, 1.15 * u)
    return { w: s.w * k, h: s.h * k, k }
  }
  const spot = (t: number) => {
    const { x0, tw } = place()
    const side = prop && prop !== 'yours' && prop !== 'slip' && prop !== 'alone' ? -0.4 : 0
    const inn = second ? -0.46 + 0.46 * (joinAt < 0 ? 0 : ease((t - joinAt) / 1.1)) : side
    return x0 + tw / 2 + (inn + moved * (side ? 0.18 : 0.6)) * tw * 0.5
  }

  function wall(t: number, u: number, top: number) {
    g.fillStyle = '#3a2a4d'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#322343'
    g.fillRect(0, top - 6 * u, W, H)
    // the window
    const wx = W * (W < 600 ? 0.06 : 0.09)
    const wy = Math.max(head + 14, top - (W < 600 ? 430 : 330) * u)
    const [ww, wh] = [150 * u, 186 * u]
    if (top - wy > wh + 20 * u) {
      box(g, wx - 9 * u, wy - 9 * u, ww + 18 * u, wh + 18 * u, '#251a33')
      g.save()
      g.beginPath()
      g.rect(wx, wy, ww, wh)
      g.clip()
      g.fillStyle = '#1b2547'
      g.fillRect(wx, wy, ww, wh)
      for (let i = 0; i < 14; i++) disc(g, wx + ((i * 53) % 150) * u, wy + ((i * 37) % 120) * u, (i % 4 ? 1.1 : 2) * u, '#dfe4ff')
      disc(g, wx + 106 * u, wy + 46 * u, 21 * u, '#f4e9c0')
      disc(g, wx + 97 * u, wy + 41 * u, 18 * u, '#1b2547')
      const c = calm() ? 40 : ((t * 5) % 260) - 60
      for (const [a, b, r] of [[0, 0, 18], [24, -8, 22], [50, 0, 17]]) disc(g, wx + (c + a) * u, wy + (96 + b) * u, r * u, '#2c3864')
      poly(g, '#111a33', wx, wy + wh, wx, wy + 150 * u, wx + 40 * u, wy + 132 * u, wx + 78 * u, wy + 158 * u, wx + 120 * u, wy + 136 * u, wx + ww, wy + 152 * u, wx + ww, wy + wh)
      g.restore()
      g.fillStyle = '#251a33'
      g.fillRect(wx + ww / 2 - 4 * u, wy, 8 * u, wh)
      g.fillRect(wx, wy + wh / 2 - 4 * u, ww, 8 * u)
    }
    // the shelf, with whatever was kept
    const sy = Math.max(178, top - 170 * u)
    if (W > 600 && top - sy > 90 * u) {
      const sx = W - Math.min(W * 0.34, 300 * u) - 20
      const sw = W - sx
      g.fillStyle = '#5b3c26'
      g.fillRect(sx, sy, sw, 12 * u)
      g.fillStyle = '#26182f'
      g.fillRect(sx, sy + 12 * u, sw, 6 * u)
      shelf.slice(0, 4).forEach((s, i) => {
        const k = Math.min((58 * u) / s.w, (72 * u) / s.h)
        const x = sx + (40 + i * 66) * u
        g.drawImage(s.c, x - (s.w * k) / 2, sy - s.h * k, s.w * k, s.h * k)
      })
      if (!shelf.length) {
        for (const [a, h, c] of [[24, 46, '#6a5187'], [40, 54, '#4f7f7a'], [58, 40, '#a35a48'], [74, 50, '#6a5187']] as const) box(g, sx + a * u, sy - h * u, 14 * u, h * u, c, 2)
        box(g, sx + 118 * u, sy - 30 * u, 34 * u, 30 * u, '#2a1d38', 3)
      }
    }
    if (marks) {
      const mx = W * 0.5
      const my = top - 200 * u
      g.globalAlpha = 0.75
      for (let i = 0; i < Math.min(5, marks * 5); i++) line(g, '#d9c8ea', 3.4 * u, ...(i < 4 ? [mx + i * 15 * u, my, mx + (i * 15 - 4) * u, my + 44 * u] : [mx - 12 * u, my + 34 * u, mx + 56 * u, my + 8 * u]))
      g.globalAlpha = 1
    }
  }
  function lamp(t: number, u: number, top: number) {
    const on = 1 - dark
    const x = W / 2 + (calm() ? 0 : Math.sin(t * 0.7) * 5 * u)
    const y = Math.max(W < 600 ? head * 0.9 : 60, top - 372 * u)
    line(g, '#1d1328', 3 * u, W / 2, -4, x, y)
    g.globalAlpha = 0.17 * on
    poly(g, '#ffe6a3', x - 34 * u, y + 24 * u, x + 34 * u, y + 24 * u, W / 2 + 330 * u, top + 26 * u, W / 2 - 330 * u, top + 26 * u)
    g.globalAlpha = 1
    disc(g, x, y + 24 * u, 15 * u, on > 0.5 ? '#ffeeb8' : '#6d5f7d')
    poly(g, '#c9543a', x - 13 * u, y, x + 13 * u, y, x + 40 * u, y + 25 * u, x - 40 * u, y + 25 * u)
  }
  function table(u: number, top: number, x0: number, tw: number) {
    g.fillStyle = 'rgba(20,10,28,.35)'
    g.fillRect(x0 + 20 * u, top + 52 * u, tw - 40 * u, H)
    poly(g, '#96603a', x0 + 34 * u, top - 14 * u, x0 + tw - 34 * u, top - 14 * u, x0 + tw, top + 34 * u, x0, top + 34 * u)
    poly(g, '#a56c44', x0 + 34 * u, top - 14 * u, x0 + tw - 34 * u, top - 14 * u, x0 + tw - 30 * u, top - 9 * u, x0 + 30 * u, top - 9 * u)
    line(g, '#84522f', 2 * u, x0 + 60 * u, top + 6 * u, x0 + tw * 0.55, top + 6 * u)
    line(g, '#84522f', 2 * u, x0 + tw * 0.42, top + 20 * u, x0 + tw - 70 * u, top + 20 * u)
    g.fillStyle = '#6b4024'
    g.fillRect(x0, top + 34 * u, tw, 20 * u)
    g.fillStyle = '#4c2c19'
    for (const a of [28, tw / u - 58]) g.fillRect(x0 + a * u, top + 54 * u, 30 * u, H)
  }

  function crate(t: number, u: number, top: number) {
    const x = W / 2
    const inn = calm() ? 1 : ease((t - born - 0.3) / 0.9)
    const w = 236 * u
    const h = 168 * u
    const base = top + 14 * u
    const gone = step >= 4 ? ease((t - stepAt) / 0.8) : 0
    if (gone >= 1) return
    const beat = (t - born) % 3.4
    const knock = step < 3 && step >= 0 && !calm() && t - born > 2 ? hill(beat, 0.5, 0.12) + hill(beat - 0.7, 0.4, 0.1) : 0
    g.save()
    g.translate(x + (1 - inn) * W * 0.7 + Math.sin(t * 70) * knock * 3 * u, base - knock * 5 * u)
    g.rotate(knock * 0.014)
    g.globalAlpha = 1 - gone
    disc(g, 0, 0, w * 0.56, 'rgba(20,8,20,.4)', 12 * u)
    const open = step >= 3 ? ease((t - stepAt) / 0.9) : 0
    if (open) {
      const gr = g.createLinearGradient(0, -h, 0, -h - 190 * u)
      gr.addColorStop(0, `rgba(255,226,138,${0.75 * open})`)
      gr.addColorStop(1, 'rgba(255,226,138,0)')
      poly(g, gr as unknown as string, -w / 2 + 10 * u, -h, w / 2 - 10 * u, -h, w * 0.86, -h - 190 * u, -w * 0.86, -h - 190 * u)
    }
    const side = gone * 90 * u
    box(g, -w / 2 - side, -h, w / 2 + side * 0, h, '#b98249')
    box(g, side, -h, w / 2, h, '#b98249')
    for (let i = 1; i < 4; i++) line(g, '#8d5e30', 3 * u, -w / 2 - side, -h + (h * i) / 4, w / 2 + side, -h + (h * i) / 4)
    box(g, -w / 2 - side, -h, 24 * u, h, '#cf9857')
    box(g, w / 2 - 24 * u + side, -h, 24 * u, h, '#cf9857')
    g.save()
    g.translate(-10 * u, -h * 0.46)
    g.rotate(-0.05)
    box(g, -54 * u, -30 * u, 108 * u, 60 * u, '#f6f1e2')
    g.fillStyle = '#c22f1d'
    g.font = `800 ${42 * u}px Archivo, sans-serif`
    g.textAlign = 'center'
    g.fillText('?', 0, 15 * u)
    line(g, '#c22f1d', 3 * u, -46 * u, -22 * u, 46 * u, -22 * u)
    line(g, '#c22f1d', 3 * u, -46 * u, 23 * u, 46 * u, 23 * u)
    g.restore()
    // straw over the edge
    if (open) for (let i = 0; i < 16; i++) line(g, i % 2 ? '#e8c879' : '#d3a950', 3 * u, (-100 + i * 13) * u, -h + 6 * u, (-112 + i * 14 + (i % 5) * 4) * u, -h - (10 + (i % 4) * 7) * u)
    // the lid and its nails
    g.save()
    g.translate(open * 210 * u, -h - 12 * u - Math.sin(open * Math.PI) * 130 * u + open * (h - 10 * u))
    g.rotate(open * 1.15 + knock * 0.05)
    box(g, -w / 2 - 10 * u, -12 * u, w + 20 * u, 26 * u, '#cf9857')
    line(g, '#8d5e30', 2.5 * u, -w / 2, 2 * u, w / 2, 2 * u)
    for (let i = 0; i < 2; i++) {
      const out = step > i ? ease((t - (step === i + 1 ? stepAt : 0)) / 0.5) : 0
      if (out >= 1 && step >= 3) continue
      const nx = (i ? 82 : -82) * u
      g.save()
      g.translate(nx + out * (i ? 40 : -40) * u, -14 * u - Math.sin(out * Math.PI) * 70 * u + out * (h + 20 * u))
      g.rotate(out * 1.6)
      line(g, '#5d5a66', 4 * u, 0, 0, 0, 14 * u)
      disc(g, 0, -2 * u, 9 * u, '#8f8c9c', 4.5 * u)
      g.restore()
    }
    g.restore()
    g.restore()
  }

  // ------------------------------------------------------------------ props
  function fern(t: number, x: number, y: number, u: number) {
    const e = ease((t - extraAt) / 1.8)
    const big = extra === 'plant+' ? 1 + 0.75 * e : 1
    const dry = extra === 'plant-' ? e : 0
    const c = dry > 0.5 ? '#a08448' : '#4f9a55'
    for (let i = -4; i < 5; i++) {
      const a = i * 0.32 * (1 + dry * 0.55) + (calm() ? 0 : Math.sin(t * 1.3 + i) * 0.03) + (act === 'float' && t - actAt < 6 ? 0.12 : 0)
      const l = (124 - Math.abs(i) * 9) * u * big * (1 - dry * 0.25)
      const [sx, sy] = [x + i * 3 * u, y - 58 * u]
      const [mx, my] = [sx + Math.sin(a) * l * 0.6, sy - Math.cos(a) * l * 0.8]
      const [ex, ey] = [sx + Math.sin(a * 1.6) * l, sy - Math.cos(a * 1.6) * l * 0.82 + dry * 60 * u]
      g.strokeStyle = c
      g.lineCap = 'round'
      g.lineWidth = 4 * u
      g.beginPath()
      g.moveTo(sx, sy)
      g.quadraticCurveTo(mx, my, ex, ey)
      g.stroke()
      for (let k = 2; k < 9; k++) {
        const q = k / 9
        const bx = (1 - q) ** 2 * sx + 2 * q * (1 - q) * mx + q * q * ex
        const by = (1 - q) ** 2 * sy + 2 * q * (1 - q) * my + q * q * ey
        const r = (17 - k * 1.3) * u * (0.8 + big * 0.2)
        for (const s of [-1, 1]) line(g, c, 5 * u, bx, by, bx + Math.cos(a) * r * s, by + Math.sin(a) * r * s + 6 * u)
      }
      if (extra === 'plant*' && i % 2 === 0) for (let k = 0; k < 5; k++) disc(g, ex + Math.cos((k * TAU) / 5) * 9 * u * e, ey + Math.sin((k * TAU) / 5) * 9 * u * e, 7 * u * e, i ? '#f3a5bb' : '#ffe28a')
    }
    poly(g, '#c9693f', x - 42 * u, y - 60 * u, x + 42 * u, y - 60 * u, x + 30 * u, y, x - 30 * u, y)
    box(g, x - 47 * u, y - 68 * u, 94 * u, 17 * u, '#dd7f50')
  }
  function clock(t: number, x: number, y: number, u: number) {
    const e = t - extraAt
    const d = new Date()
    let m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60
    if (extra === 'clock-' || (act === 'rewind' && t - actAt < 4)) m -= calm() ? 7 : (extra ? e : t - actAt) * 22
    if (extra === 'clock+') m += calm() ? 95 : e * 30
    if (extra === 'clock0') m = 187
    const r = 62 * u
    const cy = y - r - 16 * u
    line(g, K, 11 * u, x - 34 * u, y - 4 * u, x - 22 * u, y - 28 * u)
    line(g, K, 11 * u, x + 34 * u, y - 4 * u, x + 22 * u, y - 28 * u)
    disc(g, x - 36 * u, cy - 54 * u, 20 * u, '#e3a12c')
    disc(g, x + 36 * u, cy - 54 * u, 20 * u, '#e3a12c')
    disc(g, x, cy, r + 9 * u, '#c9341f')
    disc(g, x, cy, r - 3 * u, '#f8f1de')
    for (let i = 0; i < 12; i++) line(g, K, (i % 3 ? 3 : 6) * u, x + Math.sin((i * TAU) / 12) * 47 * u, cy - Math.cos((i * TAU) / 12) * 47 * u, x + Math.sin((i * TAU) / 12) * 53 * u, cy - Math.cos((i * TAU) / 12) * 53 * u)
    const hand = (a: number, l: number, w: number) => line(g, K, w * u, x, cy, x + Math.sin(a) * l * u, cy - Math.cos(a) * l * u)
    hand((m / 720) * TAU, 28, 8)
    hand((m / 60) * TAU, 42, 5)
    disc(g, x, cy, 6 * u, '#c9341f')
  }
  function mirror(t: number, x: number, y: number, u: number) {
    const [w, h] = [170 * u, 250 * u]
    const cy = y - h / 2 - 8 * u
    const oval = (k: number) => {
      g.beginPath()
      g.ellipse(x, cy, (w / 2) * k, (h / 2) * k, 0, 0, TAU)
    }
    line(g, '#6b4024', 12 * u, x - 40 * u, y, x + 40 * u, y)
    g.fillStyle = '#d9a441'
    oval(1.09)
    g.fill()
    g.save()
    oval(1)
    g.fillStyle = '#a9c8d6'
    g.fill()
    g.clip()
    g.fillStyle = '#8f6a52'
    g.fillRect(x - w, cy + h * 0.32, w * 2, h)
    if (spr && extra !== 'mirror0') {
      const f = fitted(spr, u, y)
      const k = Math.min(1, (w * 0.8) / f.w, (h * 0.72) / f.h)
      const late = extra === 'mirror<' ? t - 1.1 : t
      const p = pose(late, u)
      g.save()
      g.translate(x + p.x * 0.5, cy + h * 0.4 + p.y * 0.5)
      g.rotate(-p.r)
      g.scale(-1, 1)
      if (extra === 'mirror?') {
        // not the same one: a tall dark shape with two lights
        const e = ease((t - extraAt) / 1.6)
        g.globalAlpha = 1 - e * 0.9
        g.drawImage(spr.c, (-f.w * k) / 2, -f.h * k, f.w * k, f.h * k)
        g.globalAlpha = e
        disc(g, 0, -100 * u, 40 * u, '#2a1d38', 78 * u)
        disc(g, 0, -172 * u, 26 * u, '#2a1d38', 32 * u)
        for (const s of [-9, 9]) disc(g, s * u, -176 * u, 4.5 * u, '#ffe28a', (!calm() && t % 4 < 0.14 ? 0.6 : 4.5) * u)
      } else g.drawImage(spr.c, (-f.w * k * p.sx) / 2, -f.h * k * p.sy, f.w * k * p.sx, f.h * k * p.sy)
      g.restore()
    }
    g.globalAlpha = 0.35
    poly(g, '#fff', x - 60 * u, cy + 40 * u, x + 10 * u, cy - 130 * u, x + 36 * u, cy - 130 * u, x - 34 * u, cy + 40 * u)
    g.restore()
  }
  function guard(t: number, x: number, y: number, u: number) {
    const e = t - extraAt
    const quit = extra === 'guard<'
    const go = quit ? clamp(e / 3) * (W * 0.5) : 0
    const laugh = extra === 'guard+' && !calm() ? Math.abs(Math.sin(t * 8)) * 5 * hill(e % 5, 3) : 0
    const nap = extra === 'guard~' ? ease(e / 1.4) : 0
    const h = 236 * u
    g.save()
    g.translate(x + go, y - 24 * u - laugh * u + (quit && go ? Math.abs(Math.sin(t * 9)) * -4 * u : 0))
    g.scale(quit ? -1 : 1, 1)
    // behind the table: from the waist up
    g.beginPath()
    g.rect(-200 * u, -h * 2, 400 * u, h * 2 + 12 * u)
    g.clip()
    poly(g, '#31506e', -62 * u, 20 * u, -54 * u, -100 * u, -24 * u, -122 * u, 24 * u, -122 * u, 54 * u, -100 * u, 62 * u, 20 * u)
    line(g, '#27425c', 26 * u, -54 * u, -92 * u, -72 * u, -20 * u, -34 * u, 4 * u)
    line(g, '#27425c', 26 * u, 54 * u, -92 * u, 72 * u, -20 * u, 34 * u, 4 * u)
    poly(g, '#1d1512', -7 * u, -118 * u, 7 * u, -118 * u, 5 * u, -54 * u, 0, -46 * u, -5 * u, -54 * u)
    box(g, 20 * u, -84 * u, 18 * u, 20 * u, '#eebb2d', 3)
    g.translate(0, -122 * u)
    g.rotate(nap * 0.32)
    box(g, -13 * u, -16 * u, 26 * u, 26 * u, '#b57b5a')
    disc(g, 0, -44 * u, 34 * u, '#cf9470', 38 * u)
    const shut = nap > 0.5 || extra === 'guard+' || (!calm() && t % 3.7 < 0.13)
    for (const s of [-1, 1]) {
      if (shut) line(g, K, 3 * u, (s * 13 - 5) * u, -44 * u, s * 13 * u, (nap > 0.5 ? -41 : -48) * u, (s * 13 + 5) * u, -44 * u)
      else disc(g, (s * 13 - 3) * u, -44 * u, 4 * u, K)
    }
    if (extra === 'guard+') { g.fillStyle = '#7a1a1f'; g.beginPath(); g.arc(0, -30 * u, 12 * u, 0, Math.PI); g.fill() }
    else line(g, K, 3 * u, -8 * u, -25 * u, 7 * u, -25 * u)
    poly(g, '#27425c', -38 * u, -60 * u, 38 * u, -60 * u, 32 * u, -88 * u, -32 * u, -88 * u)
    box(g, -44 * u, -64 * u, 68 * u, 8 * u, '#1d1512', 4)
    g.restore()
    const text = nap > 0.6 ? 'z' : extra === 'guard?' ? '?' : ''
    if (text) for (let i = 0; i < 3; i++) {
      const k = calm() ? (i + 1) / 4 : (t * 0.35 + i / 3) % 1
      g.globalAlpha = hill(k, 1, 0.3)
      g.fillStyle = '#ffe28a'
      g.font = `800 ${(24 + i * 6) * u}px Archivo, sans-serif`
      g.fillText(text, x + (46 + k * 26 + i * 8) * u, y - (190 + k * 50) * u)
    }
    g.globalAlpha = 1
  }
  function mic(x: number, y: number, u: number) {
    disc(g, x, y, 34 * u, '#1d1512', 9 * u)
    line(g, '#1d1512', 6 * u, x, y - 4 * u, x, y - 70 * u, x - 22 * u, y - 92 * u)
    disc(g, x - 32 * u, y - 100 * u, 17 * u, '#8f8c9c', 20 * u)
    for (const k of [-8, 0, 8]) line(g, '#5d5a66', 2 * u, x - 45 * u, y + (k - 100) * u, x - 19 * u, y + (k - 100) * u)
    const [q, a] = said
    const bub = (s: string, bx: number, by: number, c: string, right: boolean) => {
      if (!s) return
      const max = Math.min(W * 0.42, 290 * u + 40)
      g.font = `700 ${Math.max(14, 17 * u)}px Archivo, sans-serif`
      const rows: string[] = []
      for (const w of s.split(/\s+/)) {
        const n = rows.length ? `${rows[rows.length - 1]} ${w}` : w
        if (rows.length && g.measureText(n).width < max) rows[rows.length - 1] = n
        else rows.push(w)
      }
      const cut = rows.slice(0, 3)
      if (rows.length > 3) cut[2] += '…'
      const lh = Math.max(18, 22 * u)
      const w = Math.min(max, Math.max(...cut.map((r) => g.measureText(r).width))) + 26
      const h = cut.length * lh + 18
      const x1 = clamp(right ? bx : bx - w, 8, W - w - 8)
      box(g, x1, by - h, w, h, c)
      poly(g, c, x1 + (right ? 24 : w - 24), by - 1, x1 + (right ? 44 : w - 44), by - 1, x1 + (right ? 18 : w - 18), by + 16)
      g.fillStyle = K
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      cut.forEach((r, i) => g.fillText(r, x1 + 13, by - h + 10 + lh * (i + 0.5), w - 20))
      g.textBaseline = 'alphabetic'
    }
    bub(q, x + 20 * u, y - 140 * u, '#fffaf0', false)
    const f = spr && fitted(spr, u, y)
    bub(a, spot(now()) - 30 * u, y - (f ? f.h : 160 * u) - 26 * u, '#ffe28a', true)
  }
  function cup(x: number, y: number, u: number) {
    poly(g, '#e9edf0', x - 30 * u, y - 4 * u, x - 34 * u, y - 40 * u, x - 18 * u, y - 28 * u, x - 8 * u, y - 44 * u, x + 4 * u, y - 24 * u, x + 4 * u, y - 2 * u)
    poly(g, '#e9edf0', x + 22 * u, y, x + 46 * u, y - 18 * u, x + 52 * u, y + 2 * u)
    disc(g, x + 20 * u, y + 6 * u, 40 * u, '#5a3018', 6 * u)
  }

  // ------------------------------------------------------------------ the thing
  const has = (id: string) => (act === id ? 1 : habits.includes(id) && !(act && EVENTS[act] && now() - actAt < EVENTS[act]) ? 0.45 : 0)
  function pose(t: number, u: number) {
    const e = act ? t - actAt : 99
    const p = { x: 0, y: 0, sx: 1, sy: 1, r: 0, a: 1 }
    const move = calm() ? 0 : 1
    const fl = has('float')
    if (fl) {
      p.y -= (act === 'float' ? ease(e / 1.6) : 0.5) * 74 * u + Math.sin(t * 1.4) * 7 * u * move
      p.r += Math.sin(t * 0.9) * 0.05 * move
    }
    if (has('hum')) p.x += Math.sin(t * 60) * 1.4 * has('hum') * move
    if (has('shake')) p.r += Math.sin(t * 34) * 0.045 * has('shake') * move * (act === 'shake' ? 1 : hill(t % 6, 1.4, 0.3))
    if (has('breathe')) {
      const b = Math.sin(t * 1.15) * 0.05 * (act === 'breathe' ? 1.5 : 1) * move
      p.sy += b
      p.sx -= b * 0.6
    }
    if (has('look')) {
      const v = clamp(px * W - spot(t), -W / 2, W / 2) / (W / 2)
      p.r += v * 0.2 * (act === 'look' ? 1 : 0.7)
      p.x += v * 10 * u
    }
    if (act === 'grow') { const k = 1 + 0.55 * hill(e, 6, 1.6); p.sx *= k; p.sy *= k }
    if (act === 'shrink') { const k = 1 - 0.68 * hill(e, 6, 1.4); p.sx *= k; p.sy *= k }
    if (act === 'sing' && e < 5) { p.r += Math.sin(t * 4) * 0.07 * move; p.sy *= 1 + Math.sin(t * 8) * 0.03 * move }
    if (act === 'rewind' && e < 4.2) p.x += Math.sin(e * 3) * 60 * u * hill(e, 4.2) * move
    p.sy *= 1 - squash
    p.sx *= 1 + squash * 0.7
    p.y -= lift
    return p
  }
  function stand(s: Spr, x: number, base: number, u: number, p: ReturnType<typeof pose>, filter = '', flip = false) {
    const f = fitted(s, u, base)
    g.save()
    g.translate(x + p.x, base + p.y)
    g.rotate(p.r)
    if (flip) g.scale(-1, 1)
    g.globalAlpha *= p.a
    if (filter) g.filter = filter
    g.drawImage(s.c, (-f.w * p.sx) / 2, -f.h * p.sy, f.w * p.sx, f.h * p.sy)
    g.restore()
    return f
  }
  function thing(t: number, u: number, base: number) {
    if (!spr) return
    const s = spr
    const e = act ? t - actAt : 99
    const x = spot(t)
    const p = pose(t, u)
    const f = fitted(s, u, base)
    const up = clamp(-p.y / (150 * u))
    const born2 = clamp((t - sprAt) / 0.9)
    if (born2 < 1 && !calm()) p.y -= (1 - ease(born2)) * 90 * u
    disc(g, x + p.x, base + 2 * u, f.w * 0.52 * p.sx * (1 - up * 0.45), `rgba(30,14,10,${0.5 - up * 0.25})`, 11 * u)
    const gl = has('glow')
    if (gl) {
      const r = Math.max(f.w, f.h) * (0.95 + (calm() ? 0 : Math.sin(t * 1.6) * 0.05))
      const gr = g.createRadialGradient(x + p.x, base + p.y - f.h / 2, 8, x + p.x, base + p.y - f.h / 2, r)
      gr.addColorStop(0, `rgba(255,240,170,${0.95 * Math.max(0.6, gl)})`)
      gr.addColorStop(1, 'rgba(255,240,170,0)')
      disc(g, x + p.x, base + p.y - f.h / 2, r, gr as unknown as string)
    }
    if (has('hum')) {
      g.globalAlpha = 0.75
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
        const q = calm() ? i / 3 : (t * 0.9 + i / 3) % 1
        g.globalAlpha = 0.8 * (1 - q) * Math.max(0.6, has('hum'))
        g.strokeStyle = '#ffcf5a'
        g.lineWidth = 4 * u
        g.beginPath()
        g.arc(x + side * f.w * 0.2, base + p.y - f.h / 2, f.w * 0.42 + q * 70 * u, side > 0 ? -0.6 : Math.PI - 0.6, side > 0 ? 0.6 : Math.PI + 0.6)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    if (act === 'rewind' && e < 4.2) for (let i = 5; i > 0; i--) {
      g.globalAlpha = 0.13 * hill(e, 4.2)
      stand(s, x, base, u, pose(t - i * 0.14, u), 'hue-rotate(170deg)')
      g.globalAlpha = 1
    }
    if (act === 'copy' && e < 7) for (let i = 0; i < 3; i++) {
      const k = ease((e - 0.5 - i * 0.7) / 0.7) * clamp((7 - e) / 0.8)
      if (k <= 0) continue
      g.globalAlpha = k
      const c = { ...p, sx: p.sx * (0.86 - i * 0.13), sy: p.sy * (0.86 - i * 0.13) }
      stand(s, x + (i === 1 ? -1 : 1) * k * (f.w * 0.7 + (i === 2 ? f.w * 0.55 : 0) + 20 * u), base + (i + 1) * 5 * u, u, c, `hue-rotate(${[24, -30, 60][i]}deg)`, i === 1)
      g.globalAlpha = 1
    }
    stand(s, x, base, u, p, gl ? 'brightness(1.16)' : '')
    if (has('weep')) {
      disc(g, x, base + 9 * u, (act === 'weep' ? 40 + Math.min(60, e * 14) : 62) * u, 'rgba(126,196,226,.75)', 9 * u)
      for (let i = 0; i < 3; i++) {
        const q = calm() ? 0.3 + i * 0.2 : (t * 0.6 + i * 0.37) % 1
        const dx = (i - 1) * f.w * 0.2
        const y0 = base + p.y - f.h * 0.45
        disc(g, x + dx, y0 + q * q * (base - y0), 5 * u, '#8fd0ea', 8 * u)
      }
    }
    if (has('breathe') && !calm()) {
      const q = (t * 1.15 - 1.2) % TAU
      if (q > 0 && q < 2.4) for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.3 * hill(q, 2.4)
        disc(g, x + f.w * 0.4 + q * 26 * u + i * 14 * u, base + p.y - f.h * 0.6 - i * 7 * u, (8 + q * 6 - i) * u, '#fff')
      }
      g.globalAlpha = 1
    }
    if (act === 'sing' || (habits.includes('sing') && t % 14 < 3.4)) for (let i = 0; i < 5; i++) {
      const q = calm() ? 0.2 + i * 0.13 : (t * 0.3 + i / 5) % 1
      g.globalAlpha = hill(q, 1, 0.25)
      const nx = x + Math.sin(i * 2.1 + q * 4) * f.w * 0.5 + (i - 2) * 26 * u
      const ny = base + p.y - f.h - q * 90 * u + 20 * u
      disc(g, nx, ny, 9 * u, '#ffcf5a', 7 * u)
      line(g, '#ffcf5a', 4 * u, nx + 7 * u, ny, nx + 7 * u, ny - 30 * u, nx + 19 * u, ny - 22 * u)
    }
    g.globalAlpha = 1
  }
  function drop(id: string, t: number, u: number, base: number, x0: number, tw: number) {
    const inn = calm() ? 1 : ease((t - propAt) / 0.6)
    const x = x0 + tw * 0.76 + (1 - inn) * W * 0.4
    const e = act ? t - actAt : 99
    const er = act === 'erase' && e < 6.5 ? ease((e - 0.8) / 2.2) * (e > 5.6 ? 1 - (e - 5.6) / 0.9 : 1) : 0
    g.save()
    if (er) {
      // holes open in it, and only its shadow is left
      disc(g, x, base + 4 * u, 60 * u, 'rgba(20,8,20,.55)', 9 * u)
      g.beginPath()
      g.rect(x - 130 * u, base - 330 * u, 260 * u, 360 * u)
      for (let i = 0; i < 9; i++) {
        const cx = x + (((i * 67) % 160) - 80) * u
        const cy = base - ((i * 97) % 250) * u
        g.moveTo(cx + 150 * u * er, cy)
        g.arc(cx, cy, 150 * u * er, 0, TAU, true)
      }
      g.clip('evenodd')
      g.globalAlpha = 1 - er * 0.97
    }
    if (id === 'plant') fern(t, x, base, u)
    else if (id === 'clock') clock(t, x, base, u)
    else if (id === 'mirror') mirror(t, x, base, u)
    else if (id === 'ask') mic(x, base, u)
    else if (id === 'slip') cup(x0 + tw * 0.84, base + 6 * u, u)
    g.restore()
  }

  function frame() {
    raf = requestAnimationFrame(frame)
    const t = now()
    const dt = Math.min(0.05, t - last)
    last = t
    low += (bottom - low) * (calm() ? 1 : 1 - Math.exp(-dt * 9))
    roof += (head - roof) * (calm() ? 1 : 1 - Math.exp(-dt * 9))
    const { u, top, x0, tw } = place()
    const wantDark = prop === 'alone' && !extra ? 0.86 : 0
    dark += (wantDark - dark) * (calm() ? 1 : 1 - Math.exp(-dt * 3.4))
    moved += (goal - moved) * (calm() ? 1 : 1 - Math.exp(-dt * 14))
    squash *= Math.exp(-dt * 9)
    if (!hold && lift > 0) {
      vy += 2600 * dt
      lift -= vy * dt
      if (lift <= 0) {
        lift = 0
        if (vy > 240) {
          squash = Math.min(0.3, vy / 3600)
          sfx('impacto', { vol: Math.min(0.5, vy / 2600), rate: 1.3 })
          vy = -vy * 0.32
          lift = 0.1
        } else vy = 0
      }
    }
    // what it does on its own, now and then
    const ev = habits.filter((h) => EVENTS[h] && h !== 'none' && h !== 'sneak')
    if (spr && !second && ev.length && (!act || t - actAt > (EVENTS[act] ?? 5)) && !prop && !calm() && (auto -= dt) < 0) {
      auto = 9 + Math.random() * 6
      start(ev[Math.floor(Math.random() * ev.length)], true)
    }
    if (away && habits.includes('sneak') && t - awayAt > 1.1) {
      awayAt = t + 5
      goal = goal > 0.2 ? -0.75 : goal < -0.2 ? 0.1 : 0.8
      sfx('cadeira', { vol: 0.16 })
    }
    if (act && EVENTS[act] && t - actAt > EVENTS[act]) act = null
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.globalAlpha = 1
    wall(t, u, top)
    lamp(t, u, top)
    const base = top + 12 * u
    if (prop === 'guard') guard(t, x0 + tw * 0.76 + (calm() ? 0 : (1 - ease((t - propAt) / 0.8)) * W * 0.4), base, u)
    table(u, top, x0, tw)
    if (prop && prop !== 'guard') drop(prop, t, u, base, x0, tw)
    if (step >= 0) crate(t, u, top)
    if (act === 'erase' && !['plant', 'clock', 'mirror', 'ask'].includes(prop ?? '')) {
      const e = hill(t - actAt, 6.5, 1.4)
      disc(g, x0 + tw * 0.8, top + 22 * u, 74 * u * e, '#241733', 30 * u * e)
    }
    if (second) {
      const k = joinAt < 0 ? 0 : ease((t - joinAt) / 1.1)
      const x = x0 + tw / 2 + (0.46 - 0.46 * k) * tw * 0.5
      const jit = !calm() && joinAt >= 0 ? Math.sin(t * 50) * 4 * k : 0
      const f = fitted(second, u, base)
      disc(g, x, base + 2 * u, f.w * 0.5, 'rgba(30,14,10,.45)', 11 * u)
      const inn = calm() ? 1 : ease((t - secondAt) / 0.7)
      stand(second, x + jit, base, u, { x: 0, y: -(1 - inn) * 80 * u, sx: 1, sy: 1, r: 0, a: inn })
    }
    thing(t, u, base)
    if (joinAt >= 0 && t - joinAt > 0.7) {
      const q = clamp((t - joinAt - 0.7) / 1.3)
      for (let i = 0; i < 16; i++) {
        g.globalAlpha = 1 - q
        disc(g, W / 2 + Math.cos(i * 2.4) * (30 + q * 190) * u, base - 110 * u + Math.sin(i * 2.4) * (20 + q * 120) * u, (46 - q * 20) * u, i % 3 ? '#d9c8ea' : '#ffe28a')
      }
      g.globalAlpha = 1
    }
    if (dark > 0.01) {
      g.fillStyle = `rgba(12,10,34,${dark})`
      g.fillRect(0, 0, W, H)
      if (spr && dark > 0.4) {
        // only its outline, against the light from the window
        g.save()
        g.globalAlpha = (dark - 0.4) * 1.5
        const p = pose(t, u)
        stand(spr, spot(t) - 2.5 * u, base, u, p, 'brightness(0) invert(.55) sepia(1) hue-rotate(190deg)')
        stand(spr, spot(t), base, u, p, 'brightness(.16)')
        g.restore()
        g.globalAlpha = dark
        g.fillStyle = '#ff6a4d'
        g.font = `700 ${Math.max(22, 40 * u)}px 'Martian Mono', monospace`
        g.textAlign = 'right'
        g.fillText('03:07', W - 24, W < 600 ? head + 34 : 130)
        g.textAlign = 'left'
        g.globalAlpha = 1
      }
    }
    const b = t - blink
    if (b >= 0 && b < 0.9) {
      const k = hill(b, 0.9, 0.36)
      g.fillStyle = '#120b1a'
      if (calm()) { g.globalAlpha = k; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
      else { g.fillRect(0, 0, W, (H / 2) * k); g.fillRect(0, H - (H / 2) * k, W, H / 2) }
    }
  }

  const timers: number[] = []
  const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, ms))
  function start(id: string, soft2 = false) {
    act = id
    actAt = now()
    const v = soft2 ? 0.4 : 1
    if (id === 'sneak') {
      blink = now()
      later(() => {
        goal = goal > 0.2 ? -0.7 : 0.75
        moved = goal
      }, 420)
      later(() => sfx('cadeira', { vol: 0.3 }), 300)
    } else if (id === 'sing') for (let i = 0; i < 9; i++) note({ f: 262 * 2 ** ([0, 2, 4, 7, 9, 12][(tune >> i % 7) % 6] / 12), dur: 0.42, vol: 0.05 * v, at: i * 0.46, type: 'triangle', attack: 0.04 })
    else if (id === 'float') note({ f: 180, to: 420, dur: 1.5, vol: 0.05 * v, attack: 0.3 })
    else if (id === 'hum') note({ f: 74, dur: 2.6, vol: 0.12 * v, attack: 0.5, type: 'sawtooth' })
    else if (id === 'copy') for (let i = 0; i < 3; i++) note({ f: 520 - i * 60, to: 700 - i * 60, dur: 0.16, vol: 0.05 * v, at: 0.5 + i * 0.7 })
    else if (id === 'grow') note({ f: 70, to: 150, dur: 2, vol: 0.1 * v, attack: 0.3 })
    else if (id === 'shrink') note({ f: 900, to: 300, dur: 1.2, vol: 0.05 * v })
    else if (id === 'erase') hush({ f: 1800, to: 120, dur: 2.2, vol: 0.12 * v, attack: 0.7 })
    else if (id === 'rewind') for (let i = 0; i < 9; i++) sfx('relogio', { at: i * 0.18, vol: 0.2 * v }), note({ f: 900 - i * 50, dur: 0.05, vol: 0.03 * v, at: i * 0.2 })
    else if (id === 'glow') note({ f: 660, dur: 1.8, vol: 0.04 * v, attack: 0.6 })
    else if (id === 'weep') sfx('agua', { vol: 0.2 * v })
    else if (id === 'shake') hush({ f: 200, dur: 0.9, vol: 0.12 * v })
    else if (id === 'breathe') hush({ f: 420, to: 260, dur: 2, vol: 0.05 * v, attack: 0.8, q: 0.6 })
  }

  const inside = (x: number, y: number) => {
    if (!spr) return false
    const { u, top } = place()
    const f = fitted(spr, u, top + 12 * u)
    return Math.abs(x - spot(now())) < f.w / 2 + 14 && y < top + 24 * u - lift && y > top - f.h - 90 * u - lift
  }
  const at = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = (e: PointerEvent) => {
    const [x, y] = at(e)
    if (!inside(x, y) || second) return
    cv.setPointerCapture(e.pointerId)
    hold = { x, y: y + lift, m: moved, far: false }
    vy = 0
  }
  const move = (e: PointerEvent) => {
    const [x, y] = at(e)
    px = x / W

    if (!hold) return void (cv.style.cursor = inside(x, y) ? 'grab' : '')
    cv.style.cursor = 'grabbing'
    if (Math.hypot(x - hold.x, y - hold.y) > 6) hold.far = true
    lift = Math.max(0, hold.y - y)
    goal = moved = clamp(hold.m + (x - hold.x) / (place().tw * 0.3), -1, 1)
  }
  const drop2 = () => {
    if (!hold) return
    if (!hold.far) api.poke(), onPoke()
    hold = null
    cv.style.cursor = ''
  }
  cv.addEventListener('pointerdown', down)
  window.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', drop2)
  cv.addEventListener('pointercancel', drop2)

  const api: Lab = {
    floor: (v) => void (bottom = v),
    head: (v) => void (head = v),
    crate(n) {
      step = n
      stepAt = now()
    },
    thing(s, how = 'cut') {
      spr = s && !s.empty ? s : null
      if (how === 'rise') sprAt = now()
    },
    habits: (l) => void (habits = l.filter((x) => HABIT.includes(x) || EVENTS[x])),
    play(id, ex) {
      if (ex !== undefined && (ex ?? '') !== extra) {
        extra = ex ?? ''
        extraAt = now()
        if (extra === 'alone#') marks = 1
        if (extra === 'alone>') goal = moved = 0.9
      }
      if (id !== act || (id && EVENTS[id] && now() - actAt > EVENTS[id])) {
        if (id) start(id)
        else act = null
      }
    },
    prop(id) {
      if (id === prop) return
      prop = id
      propAt = now()
      extra = ''
      act = null
      said = ['', '']
      goal = 0
      if (id) sfx(id === 'guard' ? 'passo-metal' : id === 'alone' ? 'botao' : 'copo', { vol: 0.3 })
      if (id === 'slip') sfx('vidro-quebra', { vol: 0.25 })
    },
    talk: (q, a) => void (said = [q, a]),
    away(on) {
      if (on !== away) awayAt = now()
      away = on
    },
    pair(s) {
      second = s && !s.empty ? s : null
      secondAt = now()
      joinAt = -1
      goal = 0
    },
    fuse(s, done) {
      joinAt = now()
      note({ f: 90, to: 300, dur: 1, vol: 0.12, attack: 0.4 })
      later(() => {
        sfx('vapor', { vol: 0.35 })
        second = null
        spr = s
        sprAt = -9
        squash = 0.25
      }, 1000)
      later(() => {
        joinAt = -1
        done()
      }, 2100)
    },
    shelf: (l) => void (shelf = l.filter((s) => !s.empty)),
    where() {
      const { u, top } = place()
      if (!spr) return { x: W / 2, y: top - 80 * u, w: 236 * u, h: 180 * u }
      const f = fitted(spr, u, top + 12 * u)
      return { x: spot(now()), y: top - f.h / 2, w: f.w, h: f.h }
    },
    poke() {
      squash = 0.22
      vy = 0
      const l = habits.filter((h) => h !== 'none')
      if (l.length) start(l[Math.floor(Math.random() * l.length)])
      else note({ f: 190, to: 120, dur: 0.12, vol: 0.08 })
    },
    stop() {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      ro.disconnect()
      window.removeEventListener('pointermove', move)
    },
  }

  frame()
  return api
}
