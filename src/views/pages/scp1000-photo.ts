// SCP-1000: the evidence. Everything else on the page is cut paper; these are the only photographs, silver and blue, drawn
// once at 1200 by 900 and kept. Nothing in them ever moves or changes: whatever looks silly was put there by the visitor.
type G = CanvasRenderingContext2D
export type Shot = 'cast' | 'back' | 'front'
export const PW = 1200
export const PH = 900

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
/** Silver to night, 0 black to 1 white. */
export const silver = (v: number, a = 1) => {
  const k = lim(v)
  return `rgb(${Math.round(mix(7, 236, k ** 1.05))} ${Math.round(mix(13, 242, k ** 0.98))} ${Math.round(mix(24, 244, k ** 0.86))} / ${a})`
}
const sheet = (w = PW, h = PH) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d', { willReadFrequently: false })!] as const
}
const glow = (g: G, x: number, y: number, r: number, v: number, a: number, sy = 1) => {
  g.save()
  g.translate(x, y)
  g.scale(1, sy)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, r)
  q.addColorStop(0, silver(v, a))
  q.addColorStop(1, silver(v, 0))
  g.fillStyle = q
  g.fillRect(-r, -r, r * 2, r * 2)
  g.restore()
}
/** Film grain and the fall of light in the corners. */
const finish = (g: G, amount: number, r: () => number, edge = 0.6) => {
  const [n, ng] = sheet(300, 225)
  const d = ng.createImageData(300, 225)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = r() * 255
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v
    d.data[i + 3] = 255
  }
  ng.putImageData(d, 0, 0)
  g.save()
  g.globalCompositeOperation = 'overlay'
  g.globalAlpha = amount
  g.drawImage(n, 0, 0, PW, PH)
  g.globalAlpha = amount * 0.7
  for (let y = 0; y < PH; y += 225) for (let x = 0; x < PW; x += 300) g.drawImage(n, x, y)
  g.restore()
  const q = g.createRadialGradient(PW / 2, PH * 0.46, PH * 0.42, PW / 2, PH / 2, PH * 0.88)
  q.addColorStop(0, 'rgb(4 8 16 / 0)')
  q.addColorStop(1, `rgb(4 8 16 / ${edge})`)
  g.fillStyle = q
  g.fillRect(0, 0, PW, PH)
}

interface Coat {
  n: number
  len: number
  w: number
  /** Which way the hair lies, in radians, and how bright it is there. */
  way(x: number, y: number): number
  lit(x: number, y: number): number
  box: [number, number, number, number]
}
/** Hair by hair, inside an outline. */
const fur = (g: G, p: Path2D, o: Coat, r: () => number) => {
  g.save()
  g.lineCap = 'round'
  const m = g.getTransform()
  for (let i = 0; i < o.n; i++) {
    const x = mix(o.box[0], o.box[2], r())
    const y = mix(o.box[1], o.box[3], r())
    const q = m.transformPoint({ x, y })
    if (!g.isPointInPath(p, q.x, q.y)) continue
    const a = o.way(x, y) + (r() - 0.5) * 0.6
    const l = o.len * (0.5 + r())
    const v = o.lit(x, y) * (0.62 + r() * 0.76)
    g.strokeStyle = silver(v, 0.62)
    g.lineWidth = o.w * (0.5 + r() * 0.9)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a + 0.16) * l, y + Math.sin(a + 0.16) * l)
    g.stroke()
  }
  g.restore()
}
const trunk = (g: G, x: number, w: number, v: number, r: () => number, blur: number, lean = 0) => {
  g.save()
  if (blur) g.filter = `blur(${blur}px)`
  const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  q.addColorStop(0, silver(v * 0.35))
  q.addColorStop(0.66, silver(v * 0.8))
  q.addColorStop(0.86, silver(v * 1.5))
  q.addColorStop(1, silver(v * 0.6))
  g.fillStyle = q
  g.beginPath()
  g.moveTo(x - w * 0.46 + lean, -20)
  g.quadraticCurveTo(x - w * 0.4, 460, x - w * 0.74, 920)
  g.lineTo(x + w * 0.74, 920)
  g.quadraticCurveTo(x + w * 0.4, 460, x + w * 0.46 + lean, -20)
  g.fill()
  g.lineWidth = Math.max(1.4, w / 34)
  for (let i = 0; i < w / 3.2; i++) {
    const a = x + (r() - 0.5) * w * 0.86
    const y = r() * 900
    g.strokeStyle = silver(v * (r() > 0.55 ? 1.7 : 0.25), 0.4)
    g.beginPath()
    g.moveTo(a, y)
    g.quadraticCurveTo(a + (r() - 0.5) * 12, y + 40, a + (r() - 0.5) * 8, y + 60 + r() * 90)
    g.stroke()
  }
  g.restore()
}
const fern = (g: G, x: number, y: number, s: number, v: number, r: () => number) => {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + (r() - 0.5) * 0.2
    const l = s * (0.7 + r() * 0.5)
    for (let k = 0.12; k < 1; k += 0.075) {
      const px = x + Math.cos(a) * l * k
      const py = y + Math.sin(a) * l * k + k * k * l * 0.42
      const w = (1 - k) * s * 0.2 + 2
      g.strokeStyle = silver(v * (0.6 + r() * 0.6), 0.85)
      g.lineWidth = Math.max(1.4, s / 44)
      g.beginPath()
      g.moveTo(px - Math.sin(-a) * w * 0.2 - w * 0.8, py + w * 0.42)
      g.lineTo(px, py)
      g.lineTo(px + w * 0.8, py + w * 0.42)
      g.stroke()
    }
  }
}

// ------------------------------------------------ a footprint in plaster
const cast = (g: G) => {
  const r = seeded(77)
  g.fillStyle = silver(0.13)
  g.fillRect(0, 0, PW, PH)
  // the cloth under it
  g.lineWidth = 2
  for (let i = 0; i < 230; i++) {
    g.strokeStyle = silver(0.1 + r() * 0.14, 0.4)
    g.beginPath()
    g.moveTo(0, i * 4 + r() * 3)
    g.lineTo(PW, i * 4 + r() * 3)
    g.stroke()
  }
  glow(g, 480, 330, 760, 0.55, 0.32, 0.75)
  const slab = new Path2D('M150 300Q176 176 330 172Q520 150 700 168Q900 146 1010 196Q1096 236 1086 380Q1100 560 1030 646Q960 704 800 690Q600 716 420 694Q236 706 176 610Q130 520 150 300z')
  g.save()
  g.filter = 'blur(20px)'
  g.translate(18, 30)
  g.fillStyle = silver(0, 0.85)
  g.fill(slab)
  g.restore()
  g.fillStyle = silver(0.38)
  g.save()
  g.translate(6, 15)
  g.fill(slab)
  g.restore()
  const q = g.createLinearGradient(200, 160, 980, 720)
  q.addColorStop(0, silver(0.92))
  q.addColorStop(1, silver(0.6))
  g.fillStyle = q
  g.fill(slab)
  g.save()
  g.clip(slab)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = silver(r() > 0.5 ? 0.98 : 0.42, 0.22)
    g.beginPath()
    g.ellipse(150 + r() * 950, 150 + r() * 560, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7)
    g.fill()
  }
  // the foot stands out of the plaster: heel on the left, five toes on the right
  const foot = new Path2D('M236 446Q226 338 330 326Q420 318 520 356Q640 372 730 304Q786 262 838 290Q868 316 862 420Q866 508 838 562Q786 600 712 578Q620 552 520 552Q410 582 326 566Q240 548 236 446z')
  const toes: [number, number, number, number, number][] = [[936, 312, 63, 47, 0.06], [946, 401, 49, 31, 0], [940, 467, 45, 26, 0.03], [922, 525, 41, 23, 0.1], [894, 577, 36, 20, 0.28]]
  for (const t of toes) foot.moveTo(t[0] + Math.cos(t[4]) * t[2], t[1] + Math.sin(t[4]) * t[2]), foot.ellipse(t[0], t[1], t[2], t[3], t[4], 0, 7)
  g.save()
  g.filter = 'blur(9px)'
  g.translate(15, 18)
  g.fillStyle = silver(0.12, 0.8)
  g.fill(foot)
  g.restore()
  g.save()
  g.filter = 'blur(2px)'
  g.translate(-4, -5)
  g.fillStyle = silver(1)
  g.fill(foot)
  g.restore()
  g.fillStyle = silver(0.83)
  g.fill(foot)
  g.save()
  g.clip(foot)
  g.filter = 'blur(14px)'
  for (const [x, y, a, b, v, k] of [[330, 420, 84, 70, 1, 0.8], [360, 540, 130, 40, 0.42, 0.6], [560, 460, 120, 44, 0.5, 0.42], [790, 380, 84, 80, 1, 0.8], [830, 560, 120, 36, 0.4, 0.6], [620, 540, 130, 26, 0.4, 0.5]] as const) {
    g.fillStyle = silver(v, k)
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, 7)
    g.fill()
  }
  for (const t of toes) {
    g.fillStyle = silver(1, 0.9)
    g.beginPath()
    g.ellipse(t[0] - 10, t[1] - 10, t[2] * 0.6, t[3] * 0.5, 0, 0, 7)
    g.fill()
    g.fillStyle = silver(0.36, 0.55)
    g.beginPath()
    g.ellipse(t[0] + 12, t[1] + t[3] * 0.75, t[2] * 0.7, t[3] * 0.35, 0, 0, 7)
    g.fill()
  }
  g.restore()
  // between one toe and the next, and where they leave the ball of the foot
  g.save()
  g.clip(foot)
  g.lineCap = 'round'
  g.filter = 'blur(2px)'
  for (const [d, w, v] of [['M866 366Q920 360 1010 370', 13, 0.72], ['M868 437Q920 432 1006 440', 12, 0.72], ['M862 498Q912 495 992 502', 11, 0.7], ['M846 551Q896 550 966 556', 11, 0.7], ['M872 282Q862 330 868 372Q880 402 868 438Q876 470 862 500Q868 528 846 552Q850 580 840 604', 10, 0.5]] as const) {
    g.strokeStyle = silver(0.14, v)
    g.lineWidth = w
    g.stroke(new Path2D(d))
  }
  g.restore()
  // the lines of a living skin
  g.save()
  g.clip(foot)
  g.lineWidth = 1.5
  for (let i = 0; i < 120; i++) {
    const x = 250 + r() * 620
    const y = 330 + r() * 230
    g.strokeStyle = silver(0.35, 0.28)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + 24, y + (r() - 0.5) * 22, x + 34 + r() * 34, y + (r() - 0.5) * 30)
    g.stroke()
  }
  g.restore()
  g.restore()
  // a ruler: forty-five centimetres are not enough
  g.save()
  g.translate(170, 770)
  g.rotate(-0.012)
  g.fillStyle = silver(0, 0.6)
  g.fillRect(8, 9, 880, 66)
  g.fillStyle = silver(0.8)
  g.fillRect(0, 0, 880, 64)
  g.fillStyle = silver(0.08)
  g.font = '700 25px "Sofia Sans", sans-serif'
  for (let i = 0; i <= 45; i++) {
    g.fillRect(16 + i * 18.8, 0, 2, i % 5 ? 13 : 26)
    if (i % 10 === 0) g.fillText(String(i), i ? 5 + i * 18.8 : 12, 54)
  }
  g.fillText('cm', 838, 54)
  g.restore()
  finish(g, 0.26, r, 0.5)
}

// ------------------------------------------------ somebody tall, from behind, standing among the trees
/** Where a zip would run: nape to waist. */
export const SPINE = (t: number): [number, number, number] => {
  const p = [[607, 268], [642, 384], [566, 500], [594, 660]]
  const q = 1 - t
  const b = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t]
  const d = [-3 * q * q, 3 * q * q - 6 * q * t, 6 * q * t - 3 * t * t, 3 * t * t]
  const f = (w: number[], i: number) => p.reduce((s, v, k) => s + v[i] * w[k], 0)
  return [f(b, 0), f(b, 1), Math.atan2(f(d, 1), f(d, 0))]
}
const back = (g: G) => {
  const r = seeded(1213)
  const sky = g.createLinearGradient(0, 0, 0, PH)
  sky.addColorStop(0, silver(0.2))
  sky.addColorStop(0.5, silver(0.32))
  sky.addColorStop(1, silver(0.06))
  g.fillStyle = sky
  g.fillRect(0, 0, PW, PH)
  glow(g, 700, 250, 560, 0.86, 0.62)
  for (const [x, w, v] of [[60, 20, 0.3], [262, 26, 0.26], [352, 15, 0.36], [470, 18, 0.34], [752, 15, 0.42], [842, 22, 0.34], [1120, 26, 0.26]] as const) trunk(g, x, w, v, r, 6, (r() - 0.5) * 60)
  glow(g, 640, 420, 520, 0.92, 0.42, 0.9)
  // mist along the ground, and one low branch
  glow(g, 600, 800, 760, 0.66, 0.4, 0.2)
  trunk(g, 172, 118, 0.17, r, 3.5, 30)
  trunk(g, 978, 128, 0.25, r, 1.6, -26)
  g.save()
  g.filter = 'blur(4px)'
  g.strokeStyle = silver(0.1)
  g.lineWidth = 17
  g.lineCap = 'round'
  g.stroke(new Path2D('M190 236Q300 176 420 188M286 190Q330 130 372 118'))
  g.restore()
  const [c, f] = sheet()
  // standing still, one hand on the tree
  const body = new Path2D('M452 330Q500 262 606 256Q716 262 772 330Q800 400 790 500Q776 610 770 700Q768 800 786 900H424Q444 800 440 700Q436 610 420 500Q410 400 452 330z')
  const head = new Path2D('M606 92Q662 104 682 172Q698 236 686 286Q658 322 606 326Q554 322 526 286Q514 236 530 172Q550 104 606 92z')
  const shoulders = new Path2D('M536 222Q496 272 420 308Q386 340 392 396Q470 420 606 424Q742 420 822 396Q826 340 792 308Q716 272 676 222z')
  const arm = new Path2D('M744 286Q806 296 866 338Q902 352 930 342L944 398Q904 428 852 416Q790 404 744 412z')
  const left = new Path2D('M430 304Q376 340 364 460Q350 590 372 712Q382 762 412 758Q440 746 440 700Q436 590 462 470z')
  const lit = (x: number, y: number) => {
    const rim = lim((x - 590) / 190) ** 1.5 * 0.56
    const spine = Math.exp(-(((x - SPINE(lim((y - 268) / 392))[0]) / 34) ** 2)) * 0.05
    return lim(0.3 + rim + lim((420 - y) / 330) * 0.2 - spine - lim((y - 560) / 500) * 0.12, 0.05, 0.92)
  }
  // each part over the last, with a little dark between them, so that it is a back and not a cloak
  const part = (p: Path2D, o: Omit<Coat, 'len' | 'w'> & { len?: number }) => {
    f.save()
    f.filter = 'blur(12px)'
    f.fillStyle = silver(0, 0.6)
    f.translate(0, 9)
    f.fill(p)
    f.restore()
    f.fillStyle = silver(0.13)
    f.fill(p)
    fur(f, p, { len: 36, w: 2.9, ...o }, r)
  }
  const fall = (x: number) => Math.PI / 2 + (x - 606) * 0.0015
  part(left, { n: 3600, way: () => 1.66, lit: (x, y) => lim(0.3 + (x - 380) / 420 - (y - 300) / 2600, 0.08, 0.6), box: [345, 295, 465, 765] })
  part(arm, { n: 3200, way: () => 0.62, lit: (_, y) => lim(0.62 - (y - 290) * 0.0032, 0.14, 0.72), box: [740, 280, 990, 435] })
  part(body, { n: 9500, way: (x, y) => fall(x) - Math.sign(x - SPINE(lim((y - 268) / 392))[0]) * 0.32 * lim(1 - Math.abs(x - 606) / 190), lit, box: [405, 250, 805, 900] })
  part(shoulders, { n: 6400, way: (x) => (x < 606 ? 2.1 : 1.04), lit: (x, y) => lit(x, y) + 0.05, box: [385, 220, 830, 430] })
  part(head, { n: 5200, len: 30, way: (x, y) => Math.atan2(y - 54, (x - 610) * 1.25), lit: (x, y) => lit(x, y) + 0.06 + lim((x - 630) / 50) * 0.2, box: [510, 90, 702, 328] })
  // fingers round the trunk
  for (let i = 0; i < 4; i++) {
    f.fillStyle = silver(0.04, 0.8)
    f.beginPath()
    f.roundRect(918, 339 + i * 17, 62 - i * 5, 17, 9)
    f.fill()
    f.fillStyle = silver(0.34 - i * 0.04)
    f.beginPath()
    f.roundRect(916, 336 + i * 17, 60 - i * 5, 14, 7)
    f.fill()
  }
  // the hollow between the shoulders
  f.save()
  f.globalCompositeOperation = 'source-atop'
  f.filter = 'blur(20px)'
  for (const [x, y, a, b] of [[528, 452, 46, 80], [688, 452, 44, 80], [606, 338, 70, 13]] as const) {
    f.fillStyle = silver(0.03, 0.3)
    f.beginPath()
    f.ellipse(x, y, a, b, x < 600 ? 0.2 : -0.2, 0, 7)
    f.fill()
  }
  f.restore()
  // shaky hands
  g.save()
  g.filter = 'blur(1.2px)'
  g.globalAlpha = 0.26
  g.drawImage(c, 13, -5)
  g.globalAlpha = 0.9
  g.drawImage(c, 0, 0)
  g.restore()
  g.save()
  g.filter = 'blur(5px)'
  for (let i = 0; i < 16; i++) fern(g, 40 + i * 78 + r() * 40, 930, 150 + r() * 130, 0.1 + r() * 0.2, r)
  trunk(g, 20, 150, 0.07, r, 9)
  g.restore()
  finish(g, 0.19, r, 0.55)
}

// ------------------------------------------------ somebody grey, facing the camera
/** The palm he is holding up, and its size. */
export const PALM: [number, number, number] = [372, 322, 74]
/** The three rows of twigs on the ground: left, right and height of each. */
export const ROWS: [number, number, number][] = [[80, 470, 690], [64, 482, 757], [44, 496, 830]]
export const twig = (g: G, x0: number, y0: number, x1: number, y1: number, w: number, r: () => number) => {
  const mx = (x0 + x1) / 2 + (r() - 0.5) * w * 1.6
  const my = (y0 + y1) / 2 + (r() - 0.5) * w * 1.6
  const go = (c: string, k: number, dx = 0, dy = 0) => {
    g.strokeStyle = c
    g.lineWidth = w * k
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x0 + dx, y0 + dy)
    g.quadraticCurveTo(mx + dx, my + dy, x1 + dx, y1 + dy)
    g.stroke()
  }
  go(silver(0.01, 0.75), 1.25, w * 0.45, w * 0.6)
  go(silver(0.4), 1)
  go(silver(0.86, 0.9), 0.42, -w * 0.14, -w * 0.2)
}
const front = (g: G) => {
  const r = seeded(40961)
  const sky = g.createLinearGradient(0, 0, 0, PH)
  sky.addColorStop(0, silver(0.09))
  sky.addColorStop(0.6, silver(0.17))
  sky.addColorStop(1, silver(0.1))
  g.fillStyle = sky
  g.fillRect(0, 0, PW, PH)
  glow(g, 780, 200, 600, 0.6, 0.42)
  for (let i = 0; i < 12; i++) trunk(g, 20 + i * 106 + r() * 50, 22 + r() * 34, 0.13 + r() * 0.09, r, 5, (r() - 0.5) * 30)
  trunk(g, 1052, 170, 0.24, r, 1.2, -16)
  trunk(g, 122, 104, 0.16, r, 2.5, 20)
  // the ground, swept clean where the twigs are
  const soil = g.createLinearGradient(0, 610, 0, PH)
  soil.addColorStop(0, silver(0.1, 0))
  soil.addColorStop(0.2, silver(0.17))
  soil.addColorStop(1, silver(0.3))
  g.fillStyle = soil
  g.fillRect(0, 600, PW, 300)
  for (let i = 0; i < 2600; i++) {
    const y = 640 + r() ** 0.8 * 260
    g.fillStyle = silver(r() > 0.5 ? 0.5 : 0.05, 0.26)
    g.beginPath()
    g.ellipse(r() * PW, y, 1 + r() * 5 * (y / 900), 1 + r() * 1.7, 0, 0, 7)
    g.fill()
  }
  glow(g, 280, 770, 330, 0.72, 0.4, 0.42)
  for (let i = 0; i < 9; i++) fern(g, 1190 - i * 38, 700 - (i % 3) * 14, 90 + r() * 60, 0.24, r)

  const lx = -0.62, ly = -0.5
  const mass = (cx: number, cy: number, rx: number, ry: number, base: number, k: number) => (x: number, y: number) => {
    const a = (x - cx) / rx, b = (y - cy) / ry
    return lim(base + (a * lx + b * ly) * k - Math.max(0, a * a + b * b - 0.72) * 0.16, 0.05, 0.98)
  }
  const drop = (p: Path2D, dx: number, dy: number, b: number, a: number) => {
    g.save()
    g.filter = `blur(${b}px)`
    g.translate(dx, dy)
    g.fillStyle = silver(0, a)
    g.fill(p)
    g.restore()
  }
  // kneeling: folded legs, then the trunk, then the arms and the head
  const legs = new Path2D('M560 760Q560 676 700 668Q860 660 946 720Q1010 772 984 838Q930 878 780 872Q600 882 540 838Q522 800 560 760z')
  drop(legs, 14, 22, 18, 0.8)
  const torso = new Path2D('M560 420Q610 372 706 372Q820 372 880 424Q956 500 950 640Q946 760 880 800Q720 838 588 794Q520 730 516 610Q512 480 560 420z')
  const coat = (p: Path2D, box: [number, number, number, number], n: number, lit: (x: number, y: number) => number, way: (x: number, y: number) => number, len = 34, w = 2.5, under = 0.2) => {
    g.fillStyle = silver(under)
    g.fill(p)
    fur(g, p, { n, len, w, way, lit, box }, r)
  }
  coat(legs, [520, 660, 1010, 885], 4600, mass(730, 750, 260, 120, 0.34, 0.24), (x) => 0.35 + (x - 560) * 0.0016, 30)
  drop(torso, 8, 14, 12, 0.5)
  coat(torso, [510, 365, 960, 840], 9500, mass(710, 580, 240, 250, 0.43, 0.3), (x, y) => Math.PI / 2 + (x - 712) * -0.0021 + (y - 600) * 0.0004, 40, 2.6)
  // his left arm, at rest on the knee
  const rest = new Path2D('M862 420Q952 452 984 570Q1002 660 948 726Q908 772 850 772Q808 768 812 736Q824 712 868 696Q900 650 880 584Q852 510 838 470z')
  drop(rest, 8, 12, 12, 0.6)
  coat(rest, [800, 410, 1005, 780], 3600, mass(900, 590, 110, 190, 0.38, 0.26), (_, y) => (y < 640 ? 1.35 : 2.3), 34)
  const knuckle = (x: number, y: number, a: number, l: number, w: number) => {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.fillStyle = silver(0.03, 0.7)
    g.beginPath()
    g.roundRect(-w / 2 + 3, 3, w, l, w / 2)
    g.fill()
    const q = g.createLinearGradient(-w / 2, 0, w / 2, 0)
    q.addColorStop(0, silver(0.5))
    q.addColorStop(1, silver(0.22))
    g.fillStyle = q
    g.beginPath()
    g.roundRect(-w / 2, 0, w, l, w / 2)
    g.fill()
    g.strokeStyle = silver(0.1, 0.5)
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(-w * 0.3, l * 0.45)
    g.quadraticCurveTo(0, l * 0.5, w * 0.3, l * 0.45)
    g.stroke()
    g.restore()
  }
  ;[[868, 752, 0.62, 56, 26], [842, 760, 0.5, 60, 27], [816, 758, 0.62, 58, 26], [796, 744, 0.9, 50, 24]].forEach((k) => knuckle(k[0], k[1], k[2], k[3], k[4]))

  // his right arm, raised
  const raised = new Path2D('M566 430Q500 474 470 560Q452 590 430 560Q408 500 418 424Q412 398 372 398Q330 398 326 426Q318 540 356 640Q392 712 462 700Q540 680 596 590z')
  drop(raised, 12, 14, 14, 0.62)
  coat(raised, [310, 394, 600, 714], 5200, mass(440, 550, 170, 170, 0.47, 0.32), (x, y) => (x < 440 ? Math.PI / 2 + 0.1 : 2.5) + (y - 550) * 0.0006, 34)
  // the open hand
  const skin = (v0: number, v1: number, x: number, y: number, rr: number) => {
    const q = g.createRadialGradient(x - rr * 0.3, y - rr * 0.35, rr * 0.1, x, y, rr * 1.25)
    q.addColorStop(0, silver(v0))
    q.addColorStop(1, silver(v1))
    return q
  }
  const finger = (x: number, y: number, a: number, l: number, w: number) => {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    const tip = new Path2D()
    tip.roundRect(-w / 2, -l, w, l + 26, w * 0.48)
    g.save()
    g.filter = 'blur(5px)'
    g.translate(6, 5)
    g.fillStyle = silver(0, 0.65)
    g.fill(tip)
    g.restore()
    const q = g.createLinearGradient(-w / 2, 0, w / 2, 0)
    q.addColorStop(0, silver(0.5))
    q.addColorStop(0.36, silver(0.74))
    q.addColorStop(1, silver(0.36))
    g.fillStyle = q
    g.fill(tip)
    g.lineWidth = 2.2
    for (const k of [0.36, 0.68]) {
      g.strokeStyle = silver(0.14, 0.55)
      g.beginPath()
      g.moveTo(-w * 0.36, -l * k)
      g.quadraticCurveTo(0, -l * k + 5, w * 0.36, -l * k)
      g.stroke()
    }
    g.fillStyle = silver(0.88, 0.5)
    g.beginPath()
    g.ellipse(-w * 0.08, -l * 0.86, w * 0.25, w * 0.32, 0, 0, 7)
    g.fill()
    g.restore()
  }
  finger(430, 356, 0.86, 92, 36)
  finger(322, 276, -0.24, 92, 31)
  finger(352, 262, -0.07, 118, 33)
  finger(386, 262, 0.07, 122, 33)
  finger(418, 276, 0.23, 104, 32)
  const palm = new Path2D('M308 270Q330 248 372 250Q416 250 434 274Q448 330 432 388Q414 428 372 428Q332 428 314 388Q298 330 308 270z')
  g.fillStyle = skin(0.82, 0.42, 366, 330, 78)
  g.fill(palm)
  g.save()
  g.clip(palm)
  g.filter = 'blur(7px)'
  for (const [x, y, a, b, v, k] of [[412, 366, 24, 46, 0.86, 0.6], [330, 372, 18, 40, 0.8, 0.45], [372, 336, 30, 26, 0.36, 0.45], [372, 418, 60, 16, 0.2, 0.6]] as const) {
    g.fillStyle = silver(v, k)
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, 7)
    g.fill()
  }
  g.restore()
  g.lineCap = 'round'
  for (const [d, w] of [['M428 300Q386 318 376 356Q372 386 384 414', 4], ['M424 316Q386 322 352 348Q330 362 320 366', 3.2], ['M414 296Q386 306 354 302Q334 298 322 288', 3.2], ['M362 398Q356 370 358 344', 2.2], ['M338 330Q346 340 344 354', 2]] as const) {
    g.strokeStyle = silver(0.12, 0.62)
    g.lineWidth = w
    g.stroke(new Path2D(d))
  }
  fur(g, new Path2D('M300 392H446V470H300z'), { n: 520, len: 40, w: 2.6, way: () => -Math.PI / 2, lit: mass(372, 440, 100, 60, 0.5, 0.25), box: [318, 408, 428, 466] }, r)

  // the head
  const head = new Path2D('M704 106Q742 112 766 164Q812 214 822 296Q834 372 790 436Q756 474 704 476Q650 474 616 434Q574 372 584 296Q594 212 642 164Q664 112 704 106z')
  drop(head, 10, 20, 16, 0.7)
  coat(head, [575, 100, 840, 480], 7600, mass(700, 280, 130, 190, 0.56, 0.32), (x, y) => (y < 250 ? -Math.PI / 2 + (x - 704) * 0.007 : Math.PI / 2 - (x - 704) * 0.006) , 34, 2.3, 0.26)
  const face = new Path2D('M704 208Q764 204 780 256Q790 306 766 350Q772 398 742 420Q704 436 666 420Q636 398 642 350Q618 306 628 256Q644 204 704 208z')
  g.save()
  g.filter = 'blur(7px)'
  g.fillStyle = silver(0.05, 0.6)
  g.fill(face)
  g.restore()
  g.fillStyle = skin(0.56, 0.24, 690, 300, 104)
  g.fill(face)
  g.save()
  g.clip(face)
  const soft = (list: readonly (readonly [number, number, number, number, number, number, number])[], b: number) => {
    g.save()
    g.filter = `blur(${b}px)`
    for (const [x, y, rx, ry, a, v, k] of list) {
      g.fillStyle = silver(v, k)
      g.beginPath()
      g.ellipse(x, y, rx, ry, a, 0, 7)
      g.fill()
    }
    g.restore()
  }
  // brow, sockets, cheeks, muzzle
  soft([[704, 226, 82, 17, 0, 0.74, 0.75], [664, 270, 31, 23, 0.06, 0.03, 0.8], [744, 270, 31, 23, -0.06, 0.02, 0.85], [648, 324, 24, 34, 0.2, 0.62, 0.5], [758, 326, 22, 34, -0.2, 0.42, 0.45], [704, 372, 56, 38, 0, 0.6, 0.62], [704, 300, 13, 40, 0, 0.64, 0.6], [704, 410, 48, 12, 0, 0.1, 0.55]], 8)
  soft([[704, 334, 33, 14, 0, 0.5, 0.9], [704, 352, 32, 6, 0, 0.05, 0.65], [690, 338, 7, 5, -0.4, 0.01, 0.95], [718, 338, 7, 5, 0.4, 0.01, 0.95]], 2.4)
  g.restore()
  // the eyes: large, wet, looking at whoever holds the camera
  for (const [x, s] of [[666, 1], [742, -1]] as const) {
    const eye = new Path2D(`M${x - 23} ${272 - s * -1}Q${x - 2} 254 ${x + 23} ${272 - s}Q${x + 2} 290 ${x - 23} ${272 + s}z`)
    g.fillStyle = silver(0.44)
    g.fill(eye)
    g.save()
    g.clip(eye)
    const q = g.createRadialGradient(x, 271, 3, x, 271, 15)
    q.addColorStop(0, silver(0))
    q.addColorStop(0.5, silver(0.04))
    q.addColorStop(0.62, silver(0.32))
    q.addColorStop(0.92, silver(0.2))
    q.addColorStop(1, silver(0.02))
    g.fillStyle = q
    g.beginPath()
    g.arc(x, 271, 15.5, 0, 7)
    g.fill()
    g.fillStyle = silver(0, 0.4)
    g.fillRect(x - 24, 252, 48, 11)
    g.fillStyle = silver(1)
    g.beginPath()
    g.arc(x - 5, 266, 3.6, 0, 7)
    g.fill()
    g.fillStyle = silver(1, 0.45)
    g.beginPath()
    g.arc(x + 5, 277, 2.2, 0, 7)
    g.fill()
    g.restore()
    g.strokeStyle = silver(0.02, 0.9)
    g.lineWidth = 3.6
    g.stroke(new Path2D(`M${x - 25} 273Q${x - 2} 252 ${x + 25} 272`))
    g.lineWidth = 1.8
    g.strokeStyle = silver(0.62, 0.6)
    g.stroke(new Path2D(`M${x - 20} 281Q${x + 2} 295 ${x + 21} 280`))
    // years
    g.strokeStyle = silver(0.05, 0.42)
    for (let i = 0; i < 4; i++) g.stroke(new Path2D(`M${x - s * (28 + i)} ${268 + i * 7}q${-s * 12} ${1 + i * 3} ${-s * (19 - i)} ${4 + i * 6}`))
    g.stroke(new Path2D(`M${x - 18} 293Q${x + 2} 305 ${x + 20} 292`))
  }
  g.strokeStyle = silver(0.05, 0.5)
  g.lineWidth = 2
  for (const d of ['M646 234Q676 224 700 236', 'M764 234Q734 224 710 236', 'M664 216Q704 206 746 216', 'M699 240v14', 'M709 240v14', 'M668 344Q654 362 658 386', 'M740 344Q754 362 750 386']) g.stroke(new Path2D(d))
  g.strokeStyle = silver(0.02, 0.86)
  g.lineWidth = 3.4
  g.stroke(new Path2D('M664 386Q684 393 704 390Q724 393 744 385'))
  g.strokeStyle = silver(0.72, 0.4)
  g.lineWidth = 4
  g.stroke(new Path2D('M680 402Q704 409 728 401'))
  // grey beard and brows, over the skin
  const rim = (x0: number, y0: number, x1: number, y1: number, n: number, way: number, v: number, len: number) => {
    for (let i = 0; i < n; i++) {
      const k = r()
      const x = mix(x0, x1, k) + (r() - 0.5) * 12
      const y = mix(y0, y1, k) + (r() - 0.5) * 12
      const a = way + (r() - 0.5) * 0.7
      g.strokeStyle = silver(v * (0.6 + r() * 0.7), 0.7)
      g.lineWidth = 1 + r() * 1.7
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, x + Math.cos(a + 0.2) * len, y + Math.sin(a + 0.2) * len)
      g.stroke()
    }
  }
  rim(652, 420, 756, 420, 330, Math.PI / 2, 0.78, 40)
  rim(640, 350, 654, 420, 190, 2.1, 0.74, 34)
  rim(768, 350, 754, 420, 190, 1.05, 0.5, 34)
  rim(628, 250, 640, 350, 170, 2.5, 0.72, 28)
  rim(780, 250, 768, 350, 170, 0.64, 0.46, 28)
  rim(636, 220, 772, 220, 260, -Math.PI / 2, 0.78, 30)

  // the twigs
  ROWS.forEach(([x0, x1, y], i) => {
    const n = 11 + i
    const h = 34 + i * 7
    let was = -1
    for (let k = 0; k < n; k++) {
      const x = mix(x0, x1, k / (n - 1))
      let m = Math.floor(r() * 6)
      if (m === was) m = (m + 1 + Math.floor(r() * 4)) % 6
      was = m
      const w = 7 + i
      if (m === 0) twig(g, x - 8, y - h / 2, x + 9, y + h / 2, w, r)
      else if (m === 1) twig(g, x, y - h / 2, x - 2, y + h / 2, w, r)
      else if (m === 2) twig(g, x + 9, y - h / 2, x - 9, y + h / 2, w, r)
      else if (m === 3) twig(g, x - 13, y - 5, x + 13, y - 7, w, r), twig(g, x - 12, y + 11, x + 13, y + 10, w, r)
      else if (m === 4) twig(g, x - 1, y - h / 2, x, y + h / 2, w, r), twig(g, x - 12, y - 3, x + 13, y + 1, w, r)
      else twig(g, x - 10, y + h / 2, x + 1, y - h / 2, w, r), twig(g, x + 1, y - h / 2, x + 12, y + h / 2, w, r)
    }
  })
  finish(g, 0.2, r, 0.42)
}

const made: Partial<Record<Shot, HTMLCanvasElement>> = {}
export const photo = (k: Shot): HTMLCanvasElement => {
  const old = made[k]
  if (old) return old
  const [c, g] = sheet()
  ;({ cast, back, front })[k](g)
  made[k] = c
  return c
}
/** The picture, in a canvas of the page. `cut` takes only a part of it. */
export const show = (to: HTMLCanvasElement, k: Shot, w = PW, h = PH, cut: [number, number, number, number] = [0, 0, PW, PH]) => {
  to.width = w
  to.height = h
  to.getContext('2d')!.drawImage(photo(k), ...cut, 0, 0, w, h)
}

// ------------------------------------------------ later: a clearing, photographed in five strips
/** Letters made of straight twigs, on a grid 4 wide and 6 tall. */
const ABC: Record<string, string> = { A: '0620,2046,1434', D: '0006,0032,3234,3406', E: '0006,0040,0333,0646', H: '0006,4046,0343', I: '2026', L: '0006,0646', M: '0600,0023,2340,4046', N: '0600,0046,4640', O: '0141,4145,4505,0501', P: '0600,0040,4043,4303', R: '0600,0040,4043,4303,0346', S: '4000,0003,0343,4346,4606', T: '0040,2026', Á: '0620,2046,1434' }
export const SW = 1200
export const SH = 700
const strips: Record<string, HTMLCanvasElement> = {}
/** All five strips at once, one above the other. Each is 1200 by 140. */
export const clearing = (rows: [string, string]): HTMLCanvasElement => {
  const id = rows.join('/')
  if (strips[id]) return strips[id]
  const [c, g] = sheet(SW, SH)
  const r = seeded(909)
  g.fillStyle = silver(0.2)
  g.fillRect(0, 0, SW, SH)
  glow(g, 560, 330, 720, 0.6, 0.45, 0.7)
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = silver(r() > 0.5 ? 0.52 : 0.05, 0.24)
    g.beginPath()
    g.ellipse(r() * SW, r() * SH, 1 + r() * 5, 1 + r() * 2.4, r() * 3, 0, 7)
    g.fill()
  }
  rows.forEach((t, i) => {
    const [A, I, B] = t.length > 9 ? [82, 26, 34] : [104, 34, 50]
    const gap = t.length > 9 ? 40 : t.length > 6 ? 46 : 52
    const wide = [...t].reduce((s, ch) => s + (ch === ' ' ? B : ch === 'I' ? I : A) + gap, -gap)
    let x = SW / 2 - wide / 2
    const y = 62 + i * 322
    for (const ch of t) {
      if (ch === ' ') { x += B + gap; continue }
      const w = ch === 'I' ? I : A
      for (const s of ABC[ch].split(',')) {
        const q = [...s].map(Number)
        const at = (a: number, b: number): [number, number] => [x + (ch === 'I' ? w / 2 : (a / 4) * w) + (r() - 0.5) * 7, y + (b / 6) * 250 + (r() - 0.5) * 7]
        twig(g, ...at(q[0], q[1]), ...at(q[2], q[3]), 15, r)
      }
      if (ch === 'Á') twig(g, x + w * 0.54, y - 14, x + w * 0.8, y - 46, 13, r)
      x += w + gap
    }
  })
  const [n, ng] = sheet(300, 175)
  for (let i = 0; i < 9000; i++) (ng.fillStyle = silver(r(), 0.5)), ng.fillRect(r() * 300, r() * 175, 1, 1)
  g.save()
  g.globalCompositeOperation = 'overlay'
  g.globalAlpha = 0.3
  g.drawImage(n, 0, 0, SW, SH)
  g.restore()
  return (strips[id] = c)
}
