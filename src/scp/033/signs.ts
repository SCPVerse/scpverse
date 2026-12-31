// SCP-033: the signs nobody can count with, and two small brushes.
import { rnd, type Pt } from './sheet'
import { type G } from './plan'

// ---------------------------------------------------------------- signs. Never a digit, nor anything that could pass for one
const SIGNS = ['M16 3c-5-3-6 2-6 6v6c0 5-2 8-6 6', 'M19 6V4H6l7 8-7 8h13v-2', 'M2 13l4-1 4 9L15 4h7', 'M4 5h16l-8 15z', 'M5 7h14M5 12h14M5 17h14', 'M4 4l8 16 8-16M7 11h10', 'M12 3v11M6 8.500h12M6 19h12', 'M3 12h17M14 6l6 6-6 6', 'M12 4v16M4 20h16', 'M19 5L5 19h15', 'M3 9q4-5 9 0t9 0M3 16q4-5 9 0t9 0', 'M19 5h-6a7 7 0 0 0 0 14h6M6 12h12', 'M15 3c-5 0-4 3-4 5s0 4-4 4c4 0 4 2 4 4s-1 5 4 5', 'M5 20v-8a7 7 0 0 1 14 0v8', 'M5 5l14 14M19 5L5 19', 'M3 20L12 4l9 16M8 13h8']
export const KINDS = SIGNS.length
const sheets = new Map<string, HTMLCanvasElement[]>()
/** The signs in chalk, in charcoal or in thin ink: rubbed, never crisp. */
export function signs(ink: string, wide = 2.4): HTMLCanvasElement[] {
  const k = ink + wide
  let a = sheets.get(k)
  if (!a) {
    a = SIGNS.map((d, n) => {
      const c = document.createElement('canvas')
      c.width = c.height = 72
      const g = c.getContext('2d')!
      g.scale(2.4, 2.4)
      g.translate(3, 3)
      g.lineCap = g.lineJoin = 'round'
      const p = new Path2D(d)
      g.strokeStyle = ink
      for (let i = 0; i < 6; i++) {
        g.save()
        g.translate((rnd(n * 9 + i) - 0.5) * 1.5, (rnd(n * 5 + i + 50) - 0.5) * 1.5)
        g.globalAlpha = i ? 0.24 : 0.62
        g.lineWidth = i ? wide * (0.5 + rnd(i) * 0.9) : wide
        g.stroke(p)
        g.restore()
      }
      // the grain of the stick
      g.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 90; i++) { g.globalAlpha = 0.5; g.fillRect(rnd(i + n) * 24, rnd(i * 3 + n) * 24, 0.7, 0.7) }
      return c
    })
    sheets.set(k, a)
  }
  return a
}
export const stamp = (g: G, a: HTMLCanvasElement[], n: number, x: number, y: number, s: number, rot: number, alpha: number) => {
  if (alpha <= 0.01) return
  g.save()
  g.globalAlpha = Math.min(1, alpha)
  g.translate(x, y)
  g.rotate(rot)
  g.drawImage(a[((n % KINDS) + KINDS) % KINDS], -s / 2, -s / 2, s, s)
  g.restore()
}

export const poly = (g: G, p: Pt[]) => {
  g.beginPath()
  p.forEach((q) => g.lineTo(q[0], q[1]))
  g.closePath()
}
export const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
