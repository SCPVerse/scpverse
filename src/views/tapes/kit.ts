// S2: the drawing kit of the recovered tapes. Every picture is a pure function of time, so a tape can run backwards.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'

export type Beat = 0 | 1 | 2 | 3 | 4 // hook · file · evidence · incident · yours
export interface Shot {
  g: CanvasRenderingContext2D
  w: number
  h: number
  /** seconds on the tape */
  t: number
  b: Beat
  /** 0..1 inside this beat */
  k: number
  /** where the visitor's hand is, 0..1, once the picture is theirs */
  hx: number
  hy: number
  hold: boolean
  /** 0..1, how far the visitor got */
  p: number
  /** seconds since the picture stopped */
  s: number
  calm: boolean
  L: Lang
}
export interface Reel {
  id: string
  cls: string
  route: string
  /** Label ink of the cassette. */
  ink: string
  cuts?: [number, number, number, number]
  /** hook, evidence and incident; the file sheet writes itself from `file`. */
  say: [Text[], Text[], Text[], Text[]]
  ask: Text
  /** how the picture is worked: keep holding, find a point, turn, rub */
  way: 'hold' | 'find' | 'turn' | 'rub'
  spot?: [number, number]
  draw(s: Shot): void
  /** A sound when a beat starts, or when the hand works. */
  hit?(b: Beat): void
  work?(p: number): void
  /** No words at all. */
  mute?: boolean
}
export const TX = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const rgb = (c: number[], m = 1, a = 1) => `rgb(${c[0] * m} ${c[1] * m} ${c[2] * m} / ${a})`
export const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const span = (k: number, a: number, b: number) => ease((k - a) / (b - a))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export function fill(s: Shot, c: string) {
  s.g.fillStyle = c
  s.g.fillRect(0, 0, s.w, s.h)
}
export function poly(g: CanvasRenderingContext2D, c: string, p: number[]) {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
  g.fill()
}
export function oval(g: CanvasRenderingContext2D, c: string, x: number, y: number, rx: number, ry = rx, r = 0) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r, 0, 7)
  g.fill()
}
/** A soft pool of light. */
export function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: number[], a: number) {
  const q = g.createRadialGradient(x, y, 0, x, y, r)
  q.addColorStop(0, rgb(c, 1, a))
  q.addColorStop(1, rgb(c, 1, 0))
  g.fillStyle = q
  g.fillRect(x - r, y - r, r * 2, r * 2)
}
/** Everything outside a circle of light goes dark. */
export function dark(s: Shot, x: number, y: number, r: number, a = 1) {
  const q = s.g.createRadialGradient(x, y, r * 0.25, x, y, r)
  q.addColorStop(0, 'rgb(0 0 0 / 0)')
  q.addColorStop(1, `rgb(4 4 6 / ${a})`)
  s.g.fillStyle = q
  s.g.fillRect(0, 0, s.w, s.h)
}
/** A bare room in one-point perspective. */
export function cell({ g, w, h }: Shot, c: number[], m = 1, z = 0) {
  const x0 = w * mix(0.25, 0.1, z)
  const x1 = w - x0
  const y0 = h * mix(0.15, 0.02, z)
  const y1 = h * mix(0.66, 0.76, z)
  poly(g, rgb(c, 0.42 * m), [0, 0, w, 0, x1, y0, x0, y0])
  poly(g, rgb(c, 0.6 * m), [0, 0, x0, y0, x0, y1, 0, h])
  poly(g, rgb(c, 0.7 * m), [w, 0, x1, y0, x1, y1, w, h])
  poly(g, rgb(c, 0.92 * m), [x0, y0, x1, y0, x1, y1, x0, y1])
  poly(g, rgb(c, 0.5 * m), [0, h, x0, y1, x1, y1, w, h])
  g.strokeStyle = rgb(c, 0.36 * m)
  g.lineWidth = Math.max(1, w / 500)
  g.beginPath()
  for (let i = 1; i < 5; i++) {
    g.moveTo(x0, y0 + ((y1 - y0) * i) / 5)
    g.lineTo(x1, y0 + ((y1 - y0) * i) / 5)
  }
  g.stroke()
}
