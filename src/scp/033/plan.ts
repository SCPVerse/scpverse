// SCP-033: where everything is, and the colours.
import { type Pt } from './sheet'

export type G = CanvasRenderingContext2D
export interface Rect { x: number; y: number; w: number; h: number }
export interface Plan {
  W: number; H: number; tall: boolean
  /** The opening in the page, and the line where the wall meets the table. */
  f: Rect; ty: number
  s: Rect
  board: Pt[]
  me: { x: number; u: number }
  say: Rect
  stove: { x: number; y: number; u: number }
  vault: { x: number; y: number; u: number }
  clock: { x: number; y: number; r: number } | null
  glass: { x: number; y: number; u: number }
  off: Rect
  rule: Rect
  note: Rect | null
}
export const INK = '#2a1d18'
export const PAGE = '#f3ead4'
export const WALL = '#bccaa4'
export const DADO = '#7f9a72'
export const PLUM = '#7b2f4a'

export function plan(W: number, H: number): Plan {
  const tall = (W < 760 && W < H * 1.2) || W < H * 0.9
  const f: Rect = tall ? { x: 12, y: 60, w: W - 24, h: H - 72 } : { x: 28, y: 72, w: W - 56, h: H - 100 }
  const r = f.x + f.w
  const b = f.y + f.h
  if (tall) {
    const big = Math.min(1.5, Math.max(1, W / 390))
    const sayH = 77 * (W > 500 ? 1.1 : 1)
    const wall = Math.max(96, Math.min(190, (H - 480) * 0.42))
    const ty = f.y + 6 + sayH + wall
    const top = ty + 58
    const w = f.w - 44
    const h = Math.min(b - 38 - top, w * 1.02)
    const u = wall / 205
    return {
      W, H, tall, f, ty,
      s: { x: f.x + 22, y: top + (b - 34 - top - h) / 2, w, h },
      board: [[f.x + 10, ty - wall + 12], [f.x + f.w * 0.36, ty - wall + 4], [f.x + f.w * 0.375, ty - 12], [f.x + 15, ty - 6]],
      me: { x: f.x + f.w * 0.49, u }, say: { x: f.x + 14, y: f.y + 8, w: f.w - 28, h: sayH },
      stove: { x: r - Math.min(42, u * 84) * big, y: ty + 4, u: Math.min(u * 0.92, 0.55 * big) }, vault: { x: f.x + f.w * 0.715, y: ty - Math.min(wall * 0.34, 38 * big), u: Math.min(u * 0.74, 0.44 * big) },
      clock: null, glass: { x: f.x + 34, y: ty + 50, u: 0.41 },
      off: { x: r - 84, y: ty + 6, w: 66, h: 48 }, rule: { x: f.x + 26, y: b - 27, w: f.w - 52, h: 17 }, note: null,
    }
  }
  const ty = f.y + Math.max(190, Math.min(330, f.h * 0.37))
  const wall = ty - f.y
  const h = Math.min(b - 44 - ty - 22, 520)
  const w = Math.min(h * 1.34, f.w * 0.46)
  const c = f.x + f.w * 0.5
  const free = r - c - w / 2
  const ow = Math.min(142, free - 56)
  return {
    W, H, tall, f, ty,
    s: { x: c - w / 2, y: ty + 22 + (b - 44 - ty - 22 - h) / 2, w, h },
    board: [[f.x + f.w * 0.035, f.y + wall * 0.15], [f.x + f.w * 0.235, f.y + wall * 0.09], [f.x + f.w * 0.243, ty - wall * 0.12], [f.x + f.w * 0.042, ty - wall * 0.17]],
    me: { x: f.x + f.w * 0.312, u: (wall * 0.87) / 200 },
    say: { x: f.x + f.w * 0.385, y: f.y + 18, w: f.w * 0.325, h: wall - 36 },
    stove: { x: r - f.w * 0.075, y: ty + 12, u: wall / 250 }, vault: { x: r - f.w * 0.208, y: ty - wall * 0.3, u: wall / 265 },
    clock: { x: r - f.w * 0.2, y: f.y + wall * 0.2, r: wall * 0.115 }, glass: { x: f.x + Math.max(44, f.w * 0.06), y: ty + 74 * Math.max(0.6, Math.min(1, wall / 290)), u: Math.max(0.6, Math.min(1, wall / 290)) },
    off: { x: free < 340 ? r - free / 2 - ow / 2 : r - f.w * 0.135, y: ty + h * 0.32, w: ow, h: ow * 0.775 }, rule: { x: c - f.w * 0.3, y: b - 34, w: f.w * 0.6, h: 21 },
    note: { x: f.x + f.w * 0.035, y: ty + h * 0.36, w: Math.min(250, c - w / 2 - f.x - f.w * 0.035 - 34), h: 190 },
  }
}
