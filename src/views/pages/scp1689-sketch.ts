// SCP-1689: what a quick pen makes of the things in there, for whoever would rather not draw. Points from 0 to 100.
import type { Stroke } from './scp1689-store'

const ring = (x: number, y: number, a: number, b: number, t = 0): Stroke => {
  const s: Stroke = []
  for (let i = 0; i <= 18; i++) {
    const q = (i / 17) * Math.PI * 2
    const [u, v] = [Math.cos(q) * a, Math.sin(q) * b]
    s.push(Math.round((x + u * Math.cos(t) - v * Math.sin(t)) * 10) / 10, Math.round((y + u * Math.sin(t) + v * Math.cos(t)) * 10) / 10)
  }
  return s
}
const branch = (x: number, y: number, a: number, len: number, n: number): Stroke[] => {
  const [ex, ey] = [Math.round((x + Math.sin(a) * len * 0.62) * 10) / 10, Math.round((y - Math.cos(a) * len) * 10) / 10]
  return [[x, y, ex, ey], ...(n ? [...branch(ex, ey, a - Math.PI / 6, len * 0.72, n - 1), ...branch(ex, ey, a + Math.PI / 6, len * 0.72, n - 1)] : [])]
}
const spud = (x: number, y: number, k = 1): Stroke[] => [ring(x, y, 7 * k, 7.5 * k, 0.3), [x - 2 * k, y - 2 * k, x - k, y - 2.6 * k], [x + 2 * k, y + 2 * k, x + 3 * k, y + 1.4 * k]]

export const SKETCH: Record<'wall' | 'tree' | 'bike' | 'spud', Stroke[]> = {
  wall: [[20, 90, 20, 10, 40, 10, 40, 30], [40, 74, 40, 90, 20, 90], [40, 30, 34, 38, 42, 50, 35, 62, 40, 74], [26, 24, 31, 24], [27, 48, 30, 48], [25, 76, 31, 76], ...spud(54, 82), ...spud(66, 80, 1.1), ...spud(60, 62), ...spud(76, 64), [44, 92, 92, 92]],
  tree: [[30, 92, 70, 92], [44, 92, 48, 80, 48, 72], [56, 92, 52, 80, 52, 72], ...branch(50, 74, 0, 24, 3)],
  bike: [ring(30, 66, 13, 20, 0.1), ring(70, 60, 8, 24, 0.5), [30, 66, 46, 64, 60, 34, 38, 36, 46, 64], [30, 66, 38, 36, 36, 28], [31, 27, 42, 27], [60, 34, 64, 48, 70, 60], [60, 34, 58, 22, 50, 17], [58, 22, 69, 20, 71, 28]],
  spud: [ring(50, 52, 24, 30, 0.35), [38, 40, 43, 37], [54, 58, 60, 55], [44, 66, 48, 65], [60, 38, 64, 40], [70, 34, 76, 24, 73, 18], [74, 27, 81, 25]],
}
