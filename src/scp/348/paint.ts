// SCP-348: what is painted on the bowl. Blue flowers, three characters cut into the side, and the words at the bottom.
import { rnd } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
export const BLUE = '#4a83bb'
const LIGHT = '#8db7dc'

/** 想着你, stroke by stroke in boxes of 100, so it looks the same on a machine with no Chinese font. */
const HAN: number[][][] = [
  [[8, 24, 47, 21], [28, 6, 28, 62], [27, 26, 20, 40, 7, 52], [30, 30, 45, 43], [57, 11, 57, 59], [57, 11, 88, 11, 88, 59], [57, 27, 87, 27], [57, 42, 87, 42], [57, 57, 87, 57], [19, 71, 11, 88], [34, 68, 36, 86, 47, 94, 69, 94, 76, 81], [50, 64, 58, 76], [78, 66, 91, 80]],
  [[33, 3, 40, 13], [67, 3, 58, 15], [16, 20, 84, 19], [24, 32, 76, 31], [7, 45, 94, 44], [50, 20, 46, 45, 31, 68, 6, 90], [38, 57, 38, 98], [38, 57, 79, 57, 79, 98], [38, 70, 78, 70], [38, 83, 78, 83], [38, 96, 78, 96]],
  [[29, 5, 21, 26, 6, 45], [20, 32, 20, 96], [53, 5, 47, 22, 36, 37], [48, 23, 92, 23, 84, 39], [66, 25, 66, 90, 55, 84], [49, 50, 45, 63, 35, 78], [79, 48, 94, 74]],
]
/** Three characters in a row; x, y is the middle, u the height of one. */
export function han(g: G, x: number, y: number, u: number, ink: string, w = 8.5) {
  g.save()
  g.translate(x - u * 1.62, y - u / 2)
  g.scale(u / 100, u / 100)
  g.strokeStyle = ink
  g.lineCap = g.lineJoin = 'round'
  HAN.forEach((c, i) => c.forEach((s) => {
    g.lineWidth = w
    g.beginPath()
    for (let k = 0; k < s.length; k += 2) g.lineTo(s[k] + i * 112, s[k + 1])
    g.stroke()
  }))
  g.restore()
}
/** One flower. */
export function flower(g: G, x: number, y: number, r: number, a: number, seed = 1) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  for (let i = 0; i < 5; i++) {
    g.save()
    g.rotate((i / 5) * Math.PI * 2 + (rnd(seed + i) - 0.5) * 0.16)
    const l = r * (0.94 + rnd(seed * 3 + i) * 0.14)
    const q = g.createLinearGradient(0, 0, 0, -l)
    q.addColorStop(0, BLUE)
    q.addColorStop(0.4, LIGHT)
    q.addColorStop(1, '#b9d5ee')
    g.fillStyle = q
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-l * 0.62, -l * 0.34, -l * 0.5, -l * 1.02, -l * 0.07, -l * 0.98)
    g.quadraticCurveTo(0, -l * 0.88, l * 0.07, -l * 0.98)
    g.bezierCurveTo(l * 0.5, -l * 1.02, l * 0.62, -l * 0.34, 0, 0)
    g.fill()
    g.strokeStyle = BLUE
    g.lineWidth = r * 0.055
    g.stroke()
    g.lineWidth = r * 0.035
    for (const d of [-0.13, 0, 0.13]) {
      g.beginPath()
      g.moveTo(d * l * 0.5, -l * 0.26)
      g.lineTo(d * l * 1.5, -l * (0.62 - Math.abs(d)))
      g.stroke()
    }
    g.restore()
  }
  g.fillStyle = '#f6fafd'
  g.beginPath()
  g.arc(0, 0, r * 0.2, 0, 7)
  g.fill()
  g.fillStyle = BLUE
  for (let i = 0; i < 7; i++) {
    g.beginPath()
    g.arc(Math.cos(i * 0.9) * r * 0.12, Math.sin(i * 0.9) * r * 0.12, r * 0.032, 0, 7)
    g.fill()
  }
  g.restore()
}
/** A stem from a to b with leaves on both sides, and a bud at its end. */
function sprig(g: G, x0: number, y0: number, x1: number, y1: number, bend: number, u: number) {
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend
  const my = (y0 + y1) / 2 + (x1 - x0) * bend
  g.strokeStyle = BLUE
  g.lineCap = 'round'
  g.lineWidth = u * 0.075
  g.beginPath()
  g.moveTo(x0, y0)
  g.quadraticCurveTo(mx, my, x1, y1)
  g.stroke()
  for (let i = 0; i < 4; i++) {
    const t = 0.22 + i * 0.2
    const px = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1
    const py = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1
    const a = Math.atan2(2 * (1 - t) * (my - y0) + 2 * t * (y1 - my), 2 * (1 - t) * (mx - x0) + 2 * t * (x1 - mx))
    g.save()
    g.translate(px, py)
    g.rotate(a + (i % 2 ? 0.85 : -0.85))
    g.fillStyle = i % 2 ? LIGHT : '#76a7d3'
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(u * 0.3, -u * 0.26, u * 0.74, 0)
    g.quadraticCurveTo(u * 0.3, u * 0.26, 0, 0)
    g.fill()
    g.restore()
  }
  g.fillStyle = BLUE
  g.beginPath()
  g.arc(x1, y1, u * 0.15, 0, 7)
  g.fill()
}
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}
/** The outside, unrolled. The characters are in the middle, which is the side that faces the visitor. */
export function outside(): HTMLCanvasElement {
  const [c, g] = canvas(2560, 512)
  g.fillStyle = '#fcfcfa'
  g.fillRect(0, 0, 2560, 512)
  g.fillStyle = LIGHT
  g.fillRect(0, 12, 2560, 7)
  g.fillRect(0, 466, 2560, 6)
  for (const [x, y, r, d] of [[720, 200, 84, 1], [300, 230, 92, -1], [2290, 220, 90, 1], [1850, 210, 84, -1]]) {
    sprig(g, x, y, x + d * 190, y + 96, 0.2 * d, 60)
    sprig(g, x, y, x - d * 176, y - 62, 0.24 * d, 54)
    sprig(g, x, y, x - d * 120, y + 150, -0.2 * d, 50)
    flower(g, x, y, r, x, x)
    flower(g, x - d * 150, y + 74, r * 0.5, x + 1, x + 9)
  }
  // cut into the glaze: a dark edge above, a bright one below
  han(g, 1280, 236, 150, '#ffffff', 11)
  g.save()
  g.translate(-2, -3)
  han(g, 1280, 236, 150, '#5b7f9f', 8.6)
  g.restore()
  han(g, 1280, 236, 150, '#86a9c6', 6)
  return c
}
/** The inside, seen from above. The middle stays white: that is where it writes. */
export function inside(): HTMLCanvasElement {
  const [c, g] = canvas(1024, 1024)
  g.fillStyle = '#fdfdfb'
  g.fillRect(0, 0, 1024, 1024)
  g.strokeStyle = LIGHT
  g.lineWidth = 7
  g.beginPath()
  g.arc(512, 512, 470, 0, 7)
  g.stroke()
  for (let i = 0; i < 5; i++) {
    g.save()
    g.translate(512, 512)
    g.rotate((i / 5) * Math.PI * 2 + 0.45)
    sprig(g, 0, -404, 124, -372, -0.12, 40)
    sprig(g, 0, -404, -112, -392, 0.12, 36)
    flower(g, 0, -406, 44, i * 1.3, i * 7 + 2)
    g.restore()
  }
  return c
}
/** The words, printed in the same blue. `worn`: years of washing have been at them. */
export function words(lines: string[], worn: boolean): HTMLCanvasElement {
  const [c, g] = canvas(1024, 1024)
  g.font = "500 100px 'Sofia Sans', sans-serif"
  const most = Math.max(...lines.map((l) => g.measureText(l).width))
  const size = Math.min(148, (100 * 800) / most)
  g.font = `500 ${size}px 'Sofia Sans', sans-serif`
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.fillStyle = g.strokeStyle = worn ? '#4479ad' : '#3a74ad'
  lines.forEach((l, i) => {
    let px = 512 - g.measureText(l).width / 2
    const y = 512 + (i - (lines.length - 1) / 2) * size * 1.12
    ;[...l].forEach((ch, k) => {
      const w = g.measureText(ch).width
      g.save()
      // a hand with a brush: nearly straight
      g.translate(px + w / 2, y + (rnd(k * 3 + i * 17) - 0.5) * size * 0.05)
      g.rotate((rnd(k * 5 + i * 11) - 0.5) * 0.05)
      g.textAlign = 'center'
      g.lineWidth = size * (0.028 + rnd(k + i * 7) * 0.03)
      g.fillText(ch, 0, 0)
      g.strokeText(ch, 0, 0)
      g.restore()
      px += w
    })
  })
  if (worn) {
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgb(0 0 0 / ${0.25 + rnd(i) * 0.6})`
      g.beginPath()
      g.ellipse(rnd(i + 0.3) * 1024, 300 + rnd(i + 0.6) * 424, 1 + rnd(i + 0.1) * 6, 1 + rnd(i + 0.8) * 3, rnd(i + 0.4) * 3, 0, 7)
      g.fill()
    }
    // where the spoon went round
    g.lineCap = 'round'
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgb(0 0 0 / ${0.3 + rnd(i + 5) * 0.4})`
      g.lineWidth = 1 + rnd(i + 2) * 3.4
      const a = rnd(i + 9) * 6.3
      g.beginPath()
      g.arc(512 + (rnd(i) - 0.5) * 200, 512 + (rnd(i + 4) - 0.5) * 200, 110 + rnd(i + 7) * 330, a, a + 0.4 + rnd(i + 3) * 0.9)
      g.stroke()
    }
  }
  return c
}
/** Broth from above: clearer at the edge, with eyes of oil and bits of herb. */
export function broth(c1: string, c2: string, herb: string, oil: number, cream = false): HTMLCanvasElement {
  const [c, g] = canvas(512, 512)
  const q = g.createRadialGradient(256, 256, 30, 256, 256, 256)
  q.addColorStop(0, c1)
  q.addColorStop(0.86, c1)
  q.addColorStop(1, c2)
  g.fillStyle = q
  g.fillRect(0, 0, 512, 512)
  if (cream) {
    g.strokeStyle = 'rgb(255 246 222 / 0.8)'
    g.lineCap = 'round'
    for (let i = 0; i < 90; i++) {
      const a = i * 0.13
      const r = 24 + i * 1.5
      g.lineWidth = 4 + Math.sin(i * 0.11) * 3
      g.beginPath()
      g.arc(256, 256, r, a, a + 0.15)
      g.stroke()
    }
  }
  for (let i = 0; i < oil; i++) {
    const r = 3 + rnd(i + 40) ** 2 * 17
    const x = 30 + rnd(i) * 452
    const y = 30 + rnd(i + 20) * 452
    g.fillStyle = 'rgb(255 236 170 / 0.2)'
    g.strokeStyle = 'rgb(255 244 205 / 0.5)'
    g.lineWidth = 1.6
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
    g.stroke()
  }
  g.fillStyle = herb
  for (let i = 0; i < 54; i++) {
    g.beginPath()
    g.ellipse(24 + rnd(i + 70) * 464, 24 + rnd(i + 90) * 464, 2 + rnd(i) * 4, 1.4 + rnd(i + 3) * 1.6, rnd(i + 8) * 3, 0, 7)
    g.fill()
  }
  return c
}
/** A soft puff. */
export function puff(): HTMLCanvasElement {
  const [c, g] = canvas(128, 128)
  const q = g.createRadialGradient(64, 64, 2, 64, 64, 62)
  q.addColorStop(0, 'rgb(255 255 255 / 0.55)')
  q.addColorStop(0.5, 'rgb(255 255 255 / 0.2)')
  q.addColorStop(1, 'rgb(255 255 255 / 0)')
  g.fillStyle = q
  g.fillRect(0, 0, 128, 128)
  return c
}
