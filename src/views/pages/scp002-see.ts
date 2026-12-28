// Where things are, for SCP-002. The pictures were made by tools/002 with two cameras; the same arithmetic puts a cage, a
// person or a rope in the right place on them. Metres: x to the right, y up, z towards us; the lump stands at 0, 0.
import type { Thing } from './scp002-lines'

export type V3 = [number, number, number]
export type Box = [x0: number, y0: number, x1: number, y1: number]
export type View = 'wide' | 'tall'
interface Cam { at: V3; to: V3; fov: number; w: number; h: number; lump: Box; door: Box }
/** Copied from tools/002/hall.mjs and galpao.mjs: a change there is a change here. */
export const CAMS: Record<View, Cam> = {
  wide: { at: [0.35, 1.85, 11.2], to: [-0.72, 1.62, 0], fov: 33, w: 1600, h: 1000, lump: [0.255, 0.115, 0.895, 0.815], door: [0.315, 0.38, 0.6, 0.86] },
  tall: { at: [-0.35, 2.3, 15.5], to: [0.05, 2.35, 0], fov: 40, w: 1080, h: 1872, lump: [0, 0.345, 0.985, 0.745], door: [0.115, 0.5, 0.56, 0.87] },
}
export const SPOTS: Record<View, Record<'cage' | 'bed' | 'person' | 'belt', V3>> = {
  wide: { cage: [-1.42, 0, 4.55], bed: [-2.95, 0, 4.25], person: [1.95, 0, 4.35], belt: [0.16, 0, 3.42] },
  tall: { cage: [0.62, 0, 5.2], bed: [-1, 0, 5.75], person: [1.62, 0, 4.6], belt: [0.2, 0, 3.5] },
}
/** The middle of the hatch, which way it looks (radians), its radius, and the floor in front of it. */
export const HATCH = { at: [-0.777, 1.14, 2.511] as V3, az: -0.3, r: 0.66 }
export const FRONT: V3 = [-0.957, 0, 3.256]
export const WALK_REF: V3 = [0.55, 0, 3.6]

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l] }
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** The camera of one view: a point of the world → where on the frame (0..1) and how far. */
export function eye(v: View) {
  const c = CAMS[v], f = unit(sub(c.to, c.at)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = Math.tan((c.fov * Math.PI) / 360), asp = c.w / c.h
  return {
    see(p: V3): [x: number, y: number, far: number] { const d = sub(p, c.at), z = dot(d, f); return [0.5 + dot(d, r) / (2 * z * k * asp), 0.5 - dot(d, u) / (2 * z * k), z] },
    /** The floor under a point of the frame. */
    floor(x: number, y: number): V3 { const a = (x * 2 - 1) * k * asp, b = (1 - y * 2) * k, d: V3 = [f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b], t = d[1] < -0.02 ? -c.at[1] / d[1] : 40; return [c.at[0] + d[0] * t, 0, c.at[2] + d[2] * t] },
    /** Heights of the frame per metre, at that distance. */
    size: (far: number) => 1 / (2 * far * k),
  }
}

/** Each thing in the photographs of the room, in percent of the picture (tools/002/caixas.mjs). */
export const PLACE: Record<Thing, Box> = {
  curtain: [16.3, 29.4, 47.2, 57.6], window: [23, 31, 40.5, 51.5], sofa: [45, 52.1, 79.7, 69.8], table: [0, 56.2, 25.8, 79.2], chair: [18.8, 55.2, 34.5, 78.9], lampA: [77.6, 40.4, 86.5, 68.3],
  lampB: [8.5, 47, 16.4, 57.4], rug: [19.5, 71.7, 91.5, 85.5], tv: [76.8, 49.4, 98.2, 79.8], radio: [8.2, 47.8, 17.7, 59.9], books: [16.9, 54.8, 21.7, 57.7], bean: [15.4, 69.4, 39.6, 86.3], toys: [43.2, 70.4, 73.5, 81.2], plant: [25.3, 44.6, 32.1, 50.5],
}
/** The part of each thing that can be touched: the radio stands in front of the foot of the second lamp. */
export const HIT: Record<Thing, Box> = { ...PLACE, lampB: [8.5, 47, 16.4, 53.4], radio: [8.2, 53.4, 17, 59.9] }
/** These stand in front of what is behind them. */
const AHEAD: Thing[] = ['tv', 'bean']
/** The thing at a point of the picture: the smallest one there wins, or the one in front. `min` is the smallest target, in percent: small things reach
    a little further than they look, but never over a thing of their own size. */
export function under(x: number, y: number, among: Thing[], pad = 1.5, min: [number, number] = [0, 0]): Thing | null {
  let best: Thing | null = null, cost = 1e9
  for (const t of among) {
    const [a, b, c, d] = HIT[t], dx = Math.max(a - x, x - c, 0), dy = Math.max(b - y, y - d, 0)
    if (dx > Math.max(pad, (min[0] - c + a) / 2) || dy > Math.max(pad, (min[1] - d + b) / 2)) continue
    const k = (c - a) * (d - b) + 60 * Math.hypot(dx, dy) - (!dx && !dy && AHEAD.includes(t) ? 450 : 0); if (k < cost) { cost = k; best = t }
  }
  return best
}

const FILES = import.meta.glob<string>('./scp002-fotos/*.webp', { eager: true, query: '?url', import: 'default' })
export const src = (n: string) => FILES[`./scp002-fotos/${n}.webp`] ?? ''
const got = new Map<string, Promise<HTMLImageElement>>()
/** A picture, loaded once and ready to be drawn. One that fails stays empty and nothing stops. */
export function pic(n: string): Promise<HTMLImageElement> {
  let p = got.get(n)
  if (!p) got.set(n, (p = new Promise((ok) => { const i = new Image(); i.decoding = 'async'; i.onload = () => void i.decode().catch(() => {}).then(() => ok(i)); i.onerror = () => { got.delete(n); ok(i) }; i.src = src(n) })))
  return p
}
