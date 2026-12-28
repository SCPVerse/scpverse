// The warehouse of SCP-002 on a canvas: the lump breathing, the hatch, what is carried to it and the rope that comes back.
import { CAMS, FRONT, HATCH, SPOTS, WALK_REF, eye, mix, pic, type Box, type V3, type View } from './scp002-see'

export type Carried = 'cage' | 'bed' | 'person'
type Shot = 'cage0' | 'cage1' | 'cage2' | 'bed' | 'stand' | 'walk' | 'step' | 'belt'
/** The part of the frame each cut-out covers, and where its feet were (written by tools/002/galpao.mjs). */
import CUTS from './scp002-cuts.json'
interface Cut { crop: Box; at: V3 }
const cuts = CUTS as unknown as Record<View, Record<Shot, Cut>>

interface Prop { shot: Shot; at: V3; alpha: number; flip: boolean; on: boolean; hot: number; warm: number }
const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ease = (t: number) => { t = lim(t); return t * t * (3 - 2 * t) }
const BREATHS = 9, OPEN = 9, CYCLE = 6.8
/** Up slowly, a rest, down slowly, a longer rest. */
const lungs = (t: number) => { const p = (t / CYCLE) % 1; return p < 0.4 ? ease(p / 0.4) : p < 0.47 ? 1 : p < 0.88 ? 1 - ease((p - 0.47) / 0.41) : 0 }

/** Soft edges, so that a piece laid over the still picture has no border. */
function soften(img: HTMLImageElement, edge: number, sides: [l: boolean, t: boolean, r: boolean, b: boolean]): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, w = (c.width = img.naturalWidth || 1), h = (c.height = img.naturalHeight || 1), e = Math.round(Math.min(w, h) * edge)
  if (img.naturalWidth) g.drawImage(img, 0, 0)
  g.globalCompositeOperation = 'destination-out'
  const side = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgb(0 0 0 / 0)'); g.fillStyle = q; g.fillRect(rx, ry, rw, rh) }
  if (sides[0]) side(0, 0, e, 0, 0, 0, e, h)
  if (sides[1]) side(0, 0, 0, e, 0, 0, w, e)
  if (sides[2]) side(w, 0, w - e, 0, w - e, 0, e, h)
  if (sides[3]) side(0, h, 0, h - e, 0, h - e, w, e)
  return c
}

export interface Rope { on: boolean; /** Where the far end is. */ end: V3; /** Metres gone through the hand. */ run: number; /** 0 loose, 1 tight. */ tight: number; shake: number }
export function makeHall(cv: HTMLCanvasElement, calm: boolean) {
  const g = cv.getContext('2d')!
  let view: View = 'wide', E = eye(view), W = 1, H = 1, dpr = 1, k = 1, ox = 0, oy = 0, dead = false
  let plate: HTMLImageElement | null = null, grown: HTMLImageElement | null = null, breaths: HTMLCanvasElement[] = [], doors: HTMLCanvasElement[] = [], wheels: HTMLCanvasElement[] = []
  const shots: Partial<Record<Shot, HTMLImageElement>> = {}
  const S = { t: 0, breath: 1, door: OPEN, wheel: 0, leak: 0, /** How close we have come to the belt on the floor. */ near: 0, /** The room behind the hatch once it has gained something. */ grown: 0, shown: 0 }
  const props: Record<Carried, Prop> = { cage: prop('cage0'), bed: prop('bed'), person: prop('stand') }
  const belt: Prop = { ...prop('belt'), on: false }
  const rope: Rope = { on: false, end: [0, 0, 0], run: 0, tight: 0, shake: 0 }
  function prop(shot: Shot): Prop { return { shot, at: [0, 0, 0], alpha: 1, flip: false, on: true, hot: 0, warm: 0 } }
  const home = () => { for (const n of ['cage', 'bed', 'person'] as const) props[n].at = [...SPOTS[view][n]] as V3 }

  const load = async (v: View) => {
    const p = await pic(`${v}-plate`); if (dead || v !== view) return
    plate = p
    const all = ['cage0', 'cage1', 'cage2', 'bed', 'stand', 'walk', 'step', 'belt'] as Shot[]
    await Promise.all(all.map(async (n) => { const i = await pic(`${v}-${n}`); if (v === view) shots[n] = i }))
    const rim: [boolean, boolean, boolean, boolean] = [v === 'wide', true, v === 'wide', true]
    const ds = await Promise.all(Array.from({ length: OPEN }, (_, i) => pic(`${v}-d${i}`))), ws = await Promise.all([1, 2, 3, 4].map((i) => pic(`${v}-w${i}`)))
    if (dead || v !== view) return
    doors = ds.map((i) => soften(i, 0.1, [true, true, true, true])); wheels = ws.map((i) => soften(i, 0.1, [true, true, true, true]))
    void pic(`${v}-after`).then((i) => { if (v === view) grown = i })
    if (calm) return
    const bs = await Promise.all(Array.from({ length: BREATHS }, (_, i) => pic(`${v}-b${i + 1}`)))
    if (!dead && v === view) breaths = bs.map((i) => soften(i, 0.05, rim))
  }
  const size = (w: number, h: number, ratio: number) => {
    const v: View = w / h < 1.05 ? 'tall' : 'wide', turned = v !== view || !plate
    W = w; H = h; dpr = Math.min(ratio || 1, v === 'tall' ? 2 : 1.5); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
    if (turned) { view = v; E = eye(v); plate = grown = null; breaths = []; doors = []; wheels = []; for (const n of Object.keys(shots) as Shot[]) delete shots[n]; home(); void load(v) }
    const c = CAMS[v]
    if (v === 'wide') { k = Math.max(w / c.w, h / c.h); ox = (w - c.w * k) * 0.42; oy = (h - c.h * k) * 0.72 } else { k = w / c.w; ox = 0; oy = h - c.h * k * (h < 720 ? 1 : 0.965) }
    return turned
  }
  /** A point of the world, on the stage. */
  const on = (p: V3): [number, number, number] => { const q = E.see(p), c = CAMS[view]; return [ox + q[0] * c.w * k, oy + q[1] * c.h * k, E.size(q[2]) * c.h * k] }
  const floor = (x: number, y: number): V3 => { const c = CAMS[view]; return E.floor((x - ox) / (c.w * k), (y - oy) / (c.h * k)) }
  const lay = (im: CanvasImageSource, b: Box) => { const c = CAMS[view]; g.drawImage(im, ox + b[0] * c.w * k, oy + b[1] * c.h * k, (b[2] - b[0]) * c.w * k, (b[3] - b[1]) * c.h * k) }
  /** The rectangle of a cut-out standing at another place, on the stage. */
  const rect = (shot: Shot, at: V3): [number, number, number, number] => {
    const q = cuts[view][shot], a = E.see(q.at), b = E.see(at), s = a[2] / b[2], c = CAMS[view]
    return [ox + (b[0] + (q.crop[0] - a[0]) * s) * c.w * k, oy + (b[1] + (q.crop[1] - a[1]) * s) * c.h * k, (q.crop[2] - q.crop[0]) * s * c.w * k, (q.crop[3] - q.crop[1]) * s * c.h * k]
  }
  const put = (p: Prop) => {
    const im = shots[p.shot]; if (!im || !p.on || p.alpha <= 0) return
    const [x, y, w, h] = rect(p.shot, p.at); g.save(); g.globalAlpha = p.alpha
    if (p.flip) { const m = on(p.at)[0]; g.translate(2 * m, 0); g.scale(-1, 1) }
    if (p.hot > 0.01) g.filter = `brightness(${1 + 0.32 * p.hot})`
    g.drawImage(im, x, y, w, h); g.restore()
  }

  /** The rope: from its far end down to the floor, along it, and up to the hand that holds it. */
  const line = (): V3[] => {
    const e = rope.end, hand: V3 = view === 'wide' ? [0.24, 0.98, 8.3] : [-0.3, 1.1, 11.4], f0 = SPOTS[view].belt, tg = rope.tight, out: V3[] = []
    const near: V3 = [hand[0] - 0.02, 0.02 + 0.4 * tg, hand[2] - 1.5], drop: V3 = [e[0] + (f0[0] - e[0]) * 0.16, e[1] * 0.1 * (1 - tg) + e[1] * 0.72 * tg, e[2] + (f0[2] - e[2]) * 0.16 + 0.12 * (1 - tg)], mid: V3 = [mix(e, near, 0.55)[0], 0.015 + 0.3 * tg * lim(e[1]), mix(e, near, 0.55)[2]]
    const P = [e, e, drop, mid, near, hand, hand], n = 26
    for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < n; j++) {
      const t = j / n, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], q = [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)) as V3, u = (i - 1 + t) / 4, slack = (1 - tg) * Math.sin(Math.PI * lim(u * 1.1)) * 0.2
      out.push([q[0] + slack * Math.sin(u * 15 + 0.6) + rope.shake * 0.03 * Math.sin(u * 40 + S.t * 50), Math.max(0.012, q[1]), q[2] + slack * 0.3 * Math.sin(u * 9)])
    }
    out.push(hand); return out
  }
  const strands = () => {
    const all = line(), at = all.map(on), out = at.findIndex((q) => q[1] > H + 30), WD = out < 0 ? all : all.slice(0, out + 1), P = WD.map(on), R = 0.0135; let s = -rope.run
    g.lineCap = 'round'; g.lineJoin = 'round'
    // its shadow on the floor
    g.strokeStyle = 'rgb(0 0 0 / 0.42)'
    for (let i = 1; i < P.length; i++) { const a = on([WD[i - 1][0] + 0.02, 0, WD[i - 1][2]]), b = on([WD[i][0] + 0.02, 0, WD[i][2]]), hi = WD[i][1]; if (hi > 0.5) continue; g.globalAlpha = 1 - hi * 2; g.lineWidth = a[2] * R * 2.6; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() }
    g.globalAlpha = 1
    for (const [c, m] of [['#1c150b', 2.35], ['#8a6f3f', 1.95]] as const) for (let i = 1; i < P.length; i++) { g.strokeStyle = c; g.lineWidth = Math.max(1.2, P[i][2] * R * m); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke() }
    // three strands laid round each other: slanting marks that travel with the rope
    const pitch = 0.034
    for (let i = 1; i < P.length; i++) {
      const L = Math.hypot(WD[i][0] - WD[i - 1][0], WD[i][1] - WD[i - 1][1], WD[i][2] - WD[i - 1][2]); if (L < 1e-5) continue
      const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy) || 1, r = Math.max(0.6, P[i][2] * R), step = (pitch / L) * l
      if (step < 2.4) { s += L; continue }
      const nx = -dy / l, ny = dx / l, ux = dx / l, uy = dy / l
      let a = pitch - (((s % pitch) + pitch) % pitch); if (a >= pitch) a = 0
      for (; a < L; a += pitch) {
        const t = a / L, x = P[i - 1][0] + dx * t, y = P[i - 1][1] + dy * t, h = step * 0.46
        g.strokeStyle = '#d3b67c'; g.lineWidth = r * 0.62; g.beginPath(); g.moveTo(x - nx * r * 0.62 - ux * h, y - ny * r * 0.62 - uy * h); g.quadraticCurveTo(x, y, x + nx * r * 0.62 + ux * h, y + ny * r * 0.62 + uy * h); g.stroke()
        g.strokeStyle = 'rgb(40 28 12 / 0.75)'; g.lineWidth = r * 0.2; g.beginPath(); g.moveTo(x - nx * r * 0.9 + ux * h * 0.1, y - ny * r * 0.9 + uy * h * 0.1); g.quadraticCurveTo(x + ux * h, y + uy * h, x + nx * r * 0.9 + ux * h * 2, y + ny * r * 0.9 + uy * h * 2); g.stroke()
      }
      s += L
    }
  }

  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.fillStyle = '#07090c'; g.fillRect(0, 0, W, H)
    if (!plate?.naturalWidth) return
    if (S.near > 0) { const [bx, y] = on(belt.at), x = view === 'wide' ? bx : bx + (on(HATCH.at)[0] - bx) * 0.62, z = 1 + (view === 'wide' ? 0.55 : 1) * ease(S.near); g.translate(x, y); g.scale(z, z); g.translate(-x, -y) }
    const c = CAMS[view]; lay(plate, [0, 0, 1, 1])
    const b = calm ? 0 : lungs(S.t) * S.breath * BREATHS, i = Math.floor(b), f = b - i
    if (breaths.length) { if (i > 0) lay(breaths[i - 1], c.lump); if (f > 0.004 && i < BREATHS) { g.globalAlpha = f; lay(breaths[i], c.lump); g.globalAlpha = 1 } }
    if (S.door < OPEN - 0.001 && doors.length) {
      const d = Math.floor(S.door), q = S.door - d
      if (d === 0 && S.wheel > 0) { const w = ((S.wheel % 1) + 1) % 1 * 5, a = Math.floor(w); lay(a ? wheels[a - 1] : doors[0], c.door) } else lay(doors[d], c.door)
      if (q > 0.01) { if (doors[d + 1]) { g.globalAlpha = q; lay(doors[d + 1], c.door) } else { g.globalAlpha = q; lay(plate, [0, 0, 1, 1]) } g.globalAlpha = 1 }
    }
    if (S.grown > 0 && grown?.naturalWidth) {
      g.save(); g.beginPath(); const [sx, cx] = [Math.sin(HATCH.az), Math.cos(HATCH.az)], R = HATCH.r - 0.045
      for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, [x, y] = on([HATCH.at[0] + cx * Math.cos(a) * R + sx * 0.1, HATCH.at[1] + Math.sin(a) * R, HATCH.at[2] - sx * Math.cos(a) * R + cx * 0.1]); g.lineTo(x, y) }
      g.clip(); g.globalAlpha = S.grown; lay(grown, c.door); g.restore()
    }
    // the light of the room comes out over the floor for a moment
    if (S.leak > 0) { const [x, y, m] = on(HATCH.at), r = m * 1.9; g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y + r * 0.1, 0, x, y + r * 0.1, r); q.addColorStop(0, `rgb(255 186 96 / ${0.5 * S.leak})`); q.addColorStop(0.36, `rgb(255 170 84 / ${0.24 * S.leak})`); q.addColorStop(1, 'rgb(255 160 70 / 0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2.2); g.globalCompositeOperation = 'source-over' }
    const far = Object.values(props).filter((p) => p.on).sort((p, q) => p.at[2] - q.at[2])
    if (rope.on && rope.end[1] < 1.05 && !props.person.on) strands()
    if (belt.on) put(belt)
    for (const p of far) { put(p); if (rope.on && p === props.person) strands() }
    if (S.shown < 1) { g.fillStyle = `rgb(7 9 12 / ${1 - S.shown})`; g.fillRect(0, 0, W, H) }
  }
  home()
  return { S, props, belt, rope, size, draw, on, floor, rect, home, ready: () => !!plate?.naturalWidth && !!shots.step && doors.length > 0, half: () => !!plate?.naturalWidth, view: () => view, OPEN, FRONT, WALK_REF, /** The lump is only now beginning to fill. */ starts: () => (S.t / CYCLE) % 1 < 0.02, stop: () => { dead = true } }
}
export type Hall = ReturnType<typeof makeHall>
