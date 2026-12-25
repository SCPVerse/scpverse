// SCP-131: the corridor at night, the trolley and whoever pushes it, and the four things on the tray. All in centimetres,
// floor at y = 0 and up is negative; whoever calls has already scaled the canvas.
import { ease, lim, mix, oval, rnd, sheet, type G, type Pt } from './scp131-pods'
import type { Lang } from '../../i18n'

export const C = {
  wall: '#f4ead7', wall2: '#e9dcc2', dado: '#d9c8a6', rail: '#b59c72', skirt: '#8a7455', floor: '#d3c19e', floor2: '#b7a17a',
  ink: '#33261b', paper: '#fffaf0', steel: '#a59a86', steel2: '#7c715f', dark: '#241d18', frame: '#40362d', shoe: '#fbf4e6', cloth: '#5b4640', cloth2: '#443430', glove: '#efe3cb', brick: '#96452a',
}
const box = (g: G, f: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = f
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g: G, c: string, w: number, p: Pt[], cap: CanvasLineCap = 'round') => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = cap
  g.lineJoin = 'round'
  g.beginPath()
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)))
  g.stroke()
}
const poly = (g: G, f: string | CanvasGradient, p: Pt[]) => {
  g.fillStyle = f
  g.beginPath()
  p.forEach((q) => g.lineTo(...q))
  g.closePath()
  g.fill()
}
const word = (g: G, t: string, x: number, y: number, s: number, c: string = C.ink, w = 800, a: CanvasTextAlign = 'left') => {
  g.fillStyle = c
  g.textAlign = a
  g.font = `${w} ${s}px 'Sofia Sans', sans-serif`
  g.fillText(t, x, y)
}

// ------------------------------------------------------------------ the corridor, a bay at a time
export const BAY = 300
/** From the left edge of a bay to the middle of its door, and how wide the hole is. */
export const DOOR = 178
export const DW = 92
export type Kind = 'plain' | 'vent' | 'pipe' | 'board' | 'safe' | 'euclid' | 'side' | 'cell' | 'lift' | 'end'
const X = (en: string, pt: string) => ({ en, 'pt-BR': pt })
const SIGN: Partial<Record<Kind, [Record<Lang, string>, Record<Lang, string>]>> = {
  safe: [X('SAFE', 'SAFE'), X('visits until/22:00', 'visitas até/as 22h')],
  euclid: [X('EUCLID', 'EUCLID'), X('nothing to/clean today', 'hoje não/tem faxina')],
  side: [X('NEXT DOOR', 'SALA AO LADO'), X('floor:/tonight', 'piso:/hoje à noite')],
  cell: [X('SCP-173', 'SCP-173'), X('floor: every/two weeks', 'piso: a cada/duas semanas')],
}
/** The leaf of a door. It slides to the right, into the wall. */
export const leaf = (g: G, k: Kind, open: number) => {
  g.save()
  g.beginPath()
  g.rect(DOOR - DW / 2, -200, DW, 200)
  g.clip()
  g.translate(DOOR + open * (DW + 6), 0)
  const c = k === 'cell' ? ['#7b6f5f', '#665b4d', '#4b4238'] : k === 'euclid' ? ['#a08d6f', '#8b7959', '#695a40'] : k === 'safe' ? ['#bfae86', '#aa9870', '#867650'] : ['#c8b792', '#b3a27c', '#8d7d5a']
  const q = g.createLinearGradient(-DW / 2, 0, DW / 2, 0)
  q.addColorStop(0, c[0])
  q.addColorStop(1, c[1])
  box(g, q, -DW / 2, -200, DW, 200)
  g.fillStyle = c[2]
  g.fillRect(-DW / 2, -200, 1.6, 200)
  // kick plate
  box(g, C.steel, -DW / 2 + 5, -25, DW - 10, 21, 1)
  box(g, 'rgb(255 255 255 / 0.25)', -DW / 2 + 5, -25, DW - 10, 1.2)
  if (k === 'cell') {
    for (const y of [-66, -118]) box(g, c[2], -DW / 2, y, DW, 7), box(g, 'rgb(255 255 255 / 0.12)', -DW / 2, y, DW, 1)
    for (let i = 0; i < 6; i++) for (const y of [-62.5, -114.5]) oval(g, c[0], -DW / 2 + 8 + i * 15.2, y, 1.4)
  } else {
    // a window at the height of an eye that has climbed up to it
    if (k === 'euclid') box(g, c[2], -26, -113, 52, 5, 1), box(g, c[2], -26, -70, 52, 5, 1), box(g, c[2], -26, -92, 52, 5, 1)
    else (box(g, c[2], -23, -118, 46, 38, 3), box(g, k === 'safe' ? '#ffe7ad' : '#efe2c6', -20, -115, 40, 32, 2))
  }
  g.restore()
}
/** The lever on the wall, right of the door. `k` is how far it has been pulled down. */
export const LEVER = DOOR + DW / 2 + 17
export const lever = (g: G, x: number, k: number, on: boolean) => {
  g.save()
  g.translate(x, -90)
  box(g, 'rgb(70 50 20 / 0.22)', -7.4, -17, 17, 40, 2)
  box(g, C.paper, -8.4, -19, 17, 40, 2)
  box(g, C.rail, -2, -13, 4, 28, 2)
  oval(g, on ? '#6f8f4a' : '#cbbd9f', 0, 17.6, 1.7)
  g.translate(0, mix(-9, 11, k))
  line(g, C.frame, 4.2, [[0, 0], [0, 3]])
  box(g, C.brick, -7, -4.2, 14, 8, 3.4)
  box(g, 'rgb(255 255 255 / 0.25)', -5, -3.2, 10, 1.4, 0.7)
  g.restore()
}
const paper = (g: G, x: number, y: number, w: number, h: number, a: number, rows = 4) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  box(g, 'rgb(70 50 20 / 0.18)', 0.8, 1, w, h)
  box(g, C.paper, 0, 0, w, h)
  g.fillStyle = 'rgb(51 38 27 / 0.34)'
  for (let i = 0; i < rows; i++) g.fillRect(2.4, 4 + i * 3.6, (w - 5) * (0.6 + rnd(i + x) * 0.4), 1)
  g.restore()
}
/** One bay, wall and floor, ready to be laid beside the next. */
export const bay = (k: Kind, L: Lang, u: number, up: number, down: number, dpr: number) => {
  const c = sheet(BAY * u * dpr + 1, (up + down) * u * dpr)
  const g = c.getContext('2d')!
  g.scale(u * dpr, u * dpr)
  g.translate(0, up)
  const w = g.createLinearGradient(0, -up, 0, 0)
  w.addColorStop(0, C.wall)
  w.addColorStop(1, C.wall2)
  g.fillStyle = w
  g.fillRect(0, -up, BAY + 1, up)
  // light from the ceiling, in the middle of each bay
  const l = g.createRadialGradient(165, -up - 30, 10, 165, -up - 30, up * 1.35)
  l.addColorStop(0, 'rgb(255 253 244 / 0.95)')
  l.addColorStop(1, 'rgb(255 253 244 / 0)')
  g.fillStyle = l
  g.fillRect(0, -up, BAY + 1, up)
  if (up > 165) {
    // the lamp itself, where the picture reaches it
    box(g, C.rail, 118, -up - 2, 94, 5.5 + (up - 165) * 0.2)
    box(g, '#fffef6', 122, -up + 2 + (up - 165) * 0.2, 86, 4, 2)
  }
  box(g, C.dado, 0, -58, BAY + 1, 58)
  box(g, C.rail, 0, -61, BAY + 1, 4)
  box(g, 'rgb(255 255 255 / 0.4)', 0, -61, BAY + 1, 1)
  box(g, C.skirt, 0, -9, BAY + 1, 9)
  box(g, 'rgb(255 255 255 / 0.18)', 0, -9, BAY + 1, 1)
  const wayIn = ['safe', 'euclid', 'side', 'cell'].includes(k)
  if (k === 'vent' || k === 'board') {
    // the way into the ducts, at the height of a wheel
    box(g, C.steel2, 72, -42, 48, 29, 2)
    box(g, '#3a3026', 75, -39, 42, 23, 1)
    for (let i = 0; i < 5; i++) box(g, C.steel, 75, -38 + i * 4.6, 42, 2.2)
  }
  if (k === 'board' || k === 'vent') {
    box(g, C.rail, 176, -118, 92, 48, 2)
    box(g, '#c9a878', 179, -115, 86, 42)
    paper(g, 184, -111, 22, 30, -0.03, 6)
    paper(g, 211, -109, 24, 18, 0.05, 3)
    paper(g, 240, -112, 20, 28, 0.02, 5)
    paper(g, 212, -88, 22, 13, -0.04, 2)
    // two of the papers know about them
    oval(g, '#d2602a', 247, -101, 2.6, 3.4)
    oval(g, '#dda62c', 253, -101, 2.6, 3.4)
  }
  if (k === 'pipe') {
    for (const [y, r] of [[-104, 5], [-90, 3.4]]) {
      box(g, '#c4b28d', 36, y, BAY - 35, r * 2)
      box(g, 'rgb(255 255 255 / 0.4)', 36, y + 1, BAY - 35, r * 0.6)
      box(g, 'rgb(90 66 30 / 0.22)', 36, y + r * 1.5, BAY - 35, r * 0.5)
      for (const x of [110, 236]) box(g, C.rail, x, y - 1.5, 7, r * 2 + 3, 1)
    }
    // a fire extinguisher on its hook
    box(g, C.brick, 172, -56, 15, 40, 6)
    box(g, 'rgb(255 255 255 / 0.2)', 175, -52, 3, 32, 1.5)
    box(g, C.ink, 176, -62, 7, 8, 1)
    line(g, C.ink, 1.8, [[183, -58], [192, -52], [191, -34]])
    box(g, C.paper, 175, -44, 9, 12, 1)
  }
  if (wayIn) {
    const [a, b] = [DOOR - DW / 2, DOOR + DW / 2]
    box(g, k === 'cell' ? '#574c40' : C.rail, a - 8, -208, DW + 16, 208)
    box(g, 'rgb(255 255 255 / 0.2)', a - 8, -208, 1.6, 208)
    const q = g.createLinearGradient(a, 0, b, 0)
    if (k === 'cell') q.addColorStop(0, '#17120f'), q.addColorStop(1, '#0d0a08')
    else q.addColorStop(0, '#f3e6c6'), q.addColorStop(1, '#d8c597')
    g.fillStyle = q
    g.fillRect(a, -200, DW, 200)
    if (k !== 'cell') box(g, '#bba77d', a, -7, DW, 7)
    const s = SIGN[k]!
    // on a narrow screen it hangs higher, over what the trolley carries and under the buttons
    const y = up < 136 ? 0 : 111 - lim(up - 62 / u, 111, 145)
    // the plate beside the door, the class on it in words. In a wide window whoever pushes stands in front of the first one
    for (const [x, cw] of k === 'cell' && up < 136 ? [[a - 66, 50], [b + 31, 44]] : [[a - 66, 50]]) {
    box(g, 'rgb(70 50 20 / 0.2)', x + 1, y - 109, cw, 40, 1.5)
    box(g, k === 'cell' ? C.dark : C.paper, x, y - 111, cw, 40, 1.5)
    const ink = k === 'cell' ? C.paper : C.ink
    const big = Math.min(10.5, (cw - 8) / (s[0][L].length * 0.56))
    word(g, s[0][L], x + 4, y - 96, big, ink, 900)
    s[1][L].split('/').forEach((q, n) => word(g, q, x + 4, y - 86.5 + n * 8, Math.min(6.4, (cw - 7) / (q.length * 0.5)), ink, 500))
    }
  }
  if (k === 'lift') {
    const [a, b] = [DOOR - 50, DOOR + 50]
    box(g, C.steel2, a - 9, -210, 118, 210)
    for (const [x, s] of [[a, 1], [DOOR + 0.6, -1]]) {
      const q = g.createLinearGradient(x, 0, x + 50, 0)
      q.addColorStop(0, s > 0 ? '#b8ac96' : '#c9beaa')
      q.addColorStop(1, s > 0 ? '#c9beaa' : '#a89c86')
      box(g, q, x, -204, 49.4, 204)
    }
    box(g, C.steel2, b + 18, -96, 13, 24, 2)
    oval(g, '#fff3cf', b + 24.5, -89, 3)
    oval(g, '#cdbf9f', b + 24.5, -79, 3)
  }
  // a pillar where each bay begins: good for looking round
  const sh = g.createLinearGradient(36, 0, 58, 0)
  sh.addColorStop(0, 'rgb(90 66 30 / 0.3)')
  sh.addColorStop(1, 'rgb(90 66 30 / 0)')
  g.fillStyle = sh
  g.fillRect(36, -up, 22, up)
  const q = g.createLinearGradient(0, 0, 36, 0)
  q.addColorStop(0, '#d8c7a4')
  q.addColorStop(0.09, '#fbf4e5')
  q.addColorStop(0.9, '#f1e6cf')
  q.addColorStop(1, '#cbb78e')
  g.fillStyle = q
  g.fillRect(0, -up, 36, up)
  box(g, C.skirt, -1, -11, 38, 11)
  box(g, 'rgb(255 255 255 / 0.18)', -1, -11, 38, 1)
  if (k === 'end') {
    box(g, '#e7d9bc', 36, -up, BAY, up)
    box(g, C.skirt, 36, -11, BAY, 11)
    box(g, '#cdb98f', 36, -up, 4, up - 11)
  }
  // ---- the floor gives the wall back
  g.fillStyle = C.floor
  g.fillRect(0, 0, BAY + 1, down)
  const px = u * dpr
  g.save()
  g.globalAlpha = 0.5
  g.scale(1, -1)
  g.drawImage(c, 0, (up - Math.min(up, down)) * px, c.width, Math.min(up, down) * px, 0, -Math.min(up, down), c.width / px, Math.min(up, down))
  g.restore()
  const f = g.createLinearGradient(0, 0, 0, down)
  f.addColorStop(0, 'rgb(211 193 158 / 0.28)')
  f.addColorStop(0.5, 'rgb(207 188 152 / 0.72)')
  f.addColorStop(1, 'rgb(183 161 122 / 0.98)')
  g.fillStyle = f
  g.fillRect(0, 0, BAY + 1, down)
  // the lamp, long and soft in the wax
  const s = g.createRadialGradient(0, 0, 1, 0, 0, 1)
  s.addColorStop(0, 'rgb(255 253 240 / 0.62)')
  s.addColorStop(1, 'rgb(255 253 240 / 0)')
  g.save()
  g.beginPath()
  g.rect(0, 0, BAY + 1, down)
  g.clip()
  g.translate(165, down * 0.36)
  g.scale(58, down * 0.62)
  g.fillStyle = s
  g.fillRect(-1, -1, 2, 2)
  g.restore()
  box(g, 'rgb(70 50 20 / 0.24)', 0, 0, BAY + 1, 0.9)
  for (const y of [down * 0.3, down * 0.72]) box(g, 'rgb(110 85 45 / 0.16)', 0, y, BAY + 1, 0.6)
  return c
}

// ------------------------------------------------------------------ whoever pushes
const joint = (a: Pt, b: Pt, l1: number, l2: number, s: number): Pt => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const d = Math.min(l1 + l2 - 0.1, Math.max(1, Math.hypot(dx, dy)))
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * s
  const q = Math.hypot(dx, dy) || 1
  return [a[0] + (dx / q) * m - (dy / q) * h, a[1] + (dy / q) * m + (dx / q) * h]
}
/** Where each foot is: planted while the body goes over it, then lifted to the next step. */
export const feet = (walk: number, stride: number): [Pt, Pt] => [0, 1].map((i) => {
  const t = walk / 84 + i / 2
  const f = t - Math.floor(t)
  const x = f < 0.6 ? mix(25, -25, f / 0.6) : mix(-25, 25, ease((f - 0.6) / 0.4))
  const y = f < 0.6 ? 0 : Math.sin(((f - 0.6) / 0.4) * Math.PI) * 8
  return [mix(i ? 7 : -7, x, stride), -y * stride] as Pt
}) as [Pt, Pt]
/** In a cap, minding the road. */
const head = (g: G, sh: Pt) => {
  line(g, '#a9714c', 8, [[sh[0] + 1, sh[1] - 4], [sh[0] + 4, sh[1] - 13]])
  oval(g, '#b67d56', sh[0] + 6, sh[1] - 20, 9.6, 10.6)
  g.fillStyle = '#2f221c'
  g.beginPath()
  g.arc(sh[0] + 4, sh[1] - 21, 10.6, Math.PI * 0.62, Math.PI * 1.62)
  g.fill()
  oval(g, '#2f221c', sh[0] - 7, sh[1] - 15, 6)
  g.fillStyle = C.brick
  g.beginPath()
  g.arc(sh[0] + 5, sh[1] - 24, 10.8, Math.PI * 1.02, Math.PI * 1.98)
  g.fill()
  box(g, C.brick, sh[0] + 12, sh[1] - 26.4, 11, 2.8, 1.4)
  oval(g, '#b67d56', sh[0] + 3, sh[1] - 18, 2.4, 3)
}
/** `bare`: the frame ends below the chin, so no half of a face shows. */
export interface Body { walk: number; stride: number; hand: Pt; hand2: Pt; lean?: number; bare?: boolean }
export const person = (g: G, o: Body, part: 'back' | 'front') => {
  const [f0, f1] = feet(o.walk, o.stride)
  const bob = Math.abs(Math.sin((o.walk / 84) * Math.PI * 2)) * 1.6 * o.stride
  const lean = o.lean ?? 0
  const hip: Pt = [-2, -84 + bob]
  const sh: Pt = [5 + lean, -128 + bob]
  const leg = (f: Pt, c: string, dx: number) => {
    const a: Pt = [f[0] + dx - 3, f[1] - 8]
    const h: Pt = [hip[0] + dx, hip[1]]
    const k = joint(h, a, 40, 39, -1)
    line(g, c, 16, [h, k])
    line(g, c, 13, [k, a])
    // the shoe
    g.save()
    g.translate(f[0] + dx - 4, f[1])
    if (f[1] < -0.5) g.rotate(0.02 * -f[1])
    g.fillStyle = C.shoe
    g.beginPath()
    g.moveTo(-6, -1.5)
    g.lineTo(-6, -8)
    g.quadraticCurveTo(0, -10, 4, -8)
    g.quadraticCurveTo(8, -5.6, 15, -5)
    g.quadraticCurveTo(19, -4, 18.5, -1.5)
    g.closePath()
    g.fill()
    box(g, C.ink, -6.5, -2.2, 25.5, 2.4, 1)
    line(g, C.steel2, 0.9, [[4, -8], [6.5, -5]])
    line(g, C.steel2, 0.9, [[7, -7], [9, -4.6]])
    g.restore()
  }
  const arm = (h: Pt, c: string) => {
    const e = joint(sh, h, 29, 27, 1)
    line(g, c, 11, [sh, e])
    line(g, c, 9, [e, h])
    oval(g, C.glove, h[0], h[1], 5.4, 4.8)
    line(g, C.glove, 8, [[mix(e[0], h[0], 0.72), mix(e[1], h[1], 0.72)], h])
  }
  if (part === 'back') {
    arm(o.hand2, '#4a3732')
    leg(f1, C.cloth2, 2)
    return
  }
  leg(f0, C.cloth, -1)
  // the tunic, with a pocket for gloves
  g.fillStyle = '#6d534b'
  g.beginPath()
  g.moveTo(sh[0] - 9, sh[1] - 5)
  g.quadraticCurveTo(sh[0], sh[1] - 11, sh[0] + 8, sh[1] - 4)
  g.quadraticCurveTo(sh[0] + 13, -104 + bob, 9, -76 + bob)
  g.lineTo(-13, -76 + bob)
  g.quadraticCurveTo(-15, -106 + bob, sh[0] - 9, sh[1] - 5)
  g.fill()
  box(g, '#5b433c', -9, -96 + bob, 13, 12, 2)
  if (!o.bare) head(g, sh)
  arm(o.hand, '#7d6057')
}

// ------------------------------------------------------------------ the trolley, 76 cm of it
export const CART = 76
export const TRAY = -66
export const SHELF = -24
/** Middle of each thing on the tray. */
export const slot = (i: number) => 9.5 + i * 19
const cartC: { c: HTMLCanvasElement | null; k: number } = { c: null, k: 0 }
const paintCart = (g: G) => {
  // the mop stands in its ring
  line(g, '#a9793f', 3, [[-1, -150], [-1, -30]], 'butt')
  // handle, posts, tray
  line(g, C.frame, 4, [[6, -10], [6, -84], [0, -90], [-7, -90]])
  line(g, C.frame, 4, [[71, -10], [71, TRAY + 2]])
  line(g, C.brick, 5, [[-1.5, -90], [-8, -90]])
  box(g, C.frame, 3, TRAY, CART - 5, 5, 2)
  box(g, C.shoe, 1, TRAY - 2.5, CART - 1, 4.5, 2)
  box(g, '#cbbd9f', 1, TRAY + 0.6, CART - 1, 1.4, 0.7)
  // a rubbish bag on the back half, folded
  g.fillStyle = '#cdbf9f'
  g.beginPath()
  g.moveTo(9, TRAY + 5)
  g.lineTo(29, TRAY + 5)
  g.quadraticCurveTo(33, -44, 28, SHELF - 2)
  g.lineTo(11, SHELF - 2)
  g.quadraticCurveTo(6, -44, 9, TRAY + 5)
  g.fill()
  line(g, '#af9f7c', 1, [[15, TRAY + 8], [13, SHELF - 6]])
  line(g, '#af9f7c', 1, [[22, TRAY + 8], [24, SHELF - 6]])
  box(g, C.frame, 3, SHELF, CART - 5, 5, 2)
  // the bucket below
  g.fillStyle = C.brick
  g.beginPath()
  g.moveTo(40, -18)
  g.lineTo(66, -18)
  g.lineTo(63, -5)
  g.lineTo(43, -5)
  g.fill()
  // the radio, with its little light
  box(g, C.ink, 9, -86, 11, 17.5, 2)
  line(g, C.ink, 1.4, [[17, -86], [17, -97]])
  for (let i = 0; i < 3; i++) box(g, '#8f806a', 11, -77 + i * 2.6, 7, 1.1, 0.5)
}
export const cart = (g: G, turn: number, k: number, on: boolean) => {
  if (!cartC.c || cartC.k !== k) {
    cartC.k = k
    cartC.c = sheet(110 * k, 160 * k)
    const q = cartC.c.getContext('2d')!
    q.scale(k, k)
    q.translate(18, 156)
    paintCart(q)
  }
  g.drawImage(cartC.c, -18, -156, 110, 160)
  oval(g, on ? '#ffd27a' : '#6a5136', 14.5, -82, 1.7)
  for (const x of [12, 65]) {
    oval(g, C.frame, x, -5.4, 5.4)
    oval(g, '#cbbd9f', x, -5.4, 2.7)
    for (let i = 0; i < 3; i++) line(g, C.frame, 0.9, [[x, -5.4], [x + Math.cos(turn + i * 2.1) * 4, -5.4 + Math.sin(turn + i * 2.1) * 4]])
  }
}
/** A pile of folded rags. `sink` is how much somebody has gone into it. */
export const rags = (g: G, sink = 0, side = 1) => {
  const cs = ['#f7efe0', '#e8dbc1', '#fbf6ea', '#dfcfb0']
  for (let i = 0; i < 4; i++) {
    const y = -i * 3.6 * (1 - sink * 0.25)
    const w = 15 + sink * 5 - i * 0.7
    const d = sink * (i + 1) * 1.3
    g.fillStyle = cs[i]
    g.beginPath()
    g.moveTo(-w, y)
    g.quadraticCurveTo(-w - 2.4, y - 2, -w, y - 3.8)
    g.quadraticCurveTo(side * 5, y - 3.8 + d * 1.5, w, y - 3.8)
    g.quadraticCurveTo(w + 2.4, y - 2, w, y)
    g.closePath()
    g.fill()
    g.strokeStyle = 'rgb(90 66 30 / 0.28)'
    g.lineWidth = 0.5
    g.stroke()
    if (i === 1 || i === 3) line(g, C.brick, 0.9, [[-w + 5, y - 3.4], [-w + 5, y - 0.5]])
  }
}
/** One rag, thrown over a head. */
export const rag = (g: G, k: number) => {
  g.globalAlpha *= k
  g.fillStyle = '#fbf6ea'
  g.beginPath()
  g.moveTo(-9, 3)
  g.quadraticCurveTo(-7, -6, 0, -7)
  g.quadraticCurveTo(8, -6, 10, 5)
  g.quadraticCurveTo(6, 1, 3, 5)
  g.quadraticCurveTo(-2, 0, -4, 5)
  g.quadraticCurveTo(-6, 2, -9, 3)
  g.fill()
  g.strokeStyle = 'rgb(90 66 30 / 0.35)'
  g.lineWidth = 0.6
  g.stroke()
}

// ------------------------------------------------------------------ the four things
export type Thing = 0 | 1 | 2 | 3
/** Drawn around its middle. `glass` paints what the mirror has in front of it. */
export const thing = (g: G, i: Thing, held: boolean, glass?: (g: G) => void, on = false) => {
  if (i === 0) {
    if (!held) {
      box(g, '#e6d8bb', -5, -5, 10, 13, 2)
      box(g, C.brick, -5, -1, 10, 5)
      box(g, C.paper, -5.8, -7, 11.6, 3, 1)
      line(g, C.frame, 1.5, [[2, -7], [4, -14]])
      g.strokeStyle = C.frame
      g.lineWidth = 1.4
      g.beginPath()
      g.arc(4.6, -17, 2.8, 0, 7)
      g.stroke()
      return
    }
    line(g, C.frame, 1.8, [[0, 5], [0, 15]])
    const q = g.createLinearGradient(-5, -5, 5, 5)
    q.addColorStop(0, 'rgb(255 255 255 / 0.75)')
    q.addColorStop(0.5, 'rgb(255 214 170 / 0.4)')
    q.addColorStop(1, 'rgb(255 255 255 / 0.55)')
    oval(g, q, 0, 0, 5)
    g.strokeStyle = C.frame
    g.lineWidth = 1.7
    g.beginPath()
    g.arc(0, 0, 5.2, 0, 7)
    g.stroke()
  } else if (i === 1) {
    line(g, C.brick, 3.6, [[0, 8], [0, held ? 17 : 12]])
    oval(g, C.brick, 0, 0, 8.4)
    oval(g, '#ddd2bb', 0, 0, 7)
    if (glass) {
      g.save()
      g.beginPath()
      g.arc(0, 0, 7, 0, 7)
      g.clip()
      glass(g)
      g.restore()
    }
    line(g, 'rgb(255 255 255 / 0.8)', 1.2, [[-4.4, -1], [-1, -4.8]])
  } else if (i === 2) {
    // real holes: whoever puts an eye to one is seen through it
    g.fillStyle = '#9fb07f'
    g.beginPath()
    g.roundRect(-9, -6, 18, 12, 2.6)
    for (const [x, y, r] of [[-3.8, -1.2, 2.5], [3.4, 1, 2.8], [0, -4, 0.9], [-6.6, 3.2, 1], [6.8, -3.6, 1], [-1, 4, 1.1], [7, 4, 0.7]]) g.moveTo(x + r, y), g.arc(x, y, r, 0, 7, true)
    g.fill('evenodd')
    g.strokeStyle = 'rgb(56 68 36 / 0.5)'
    g.lineWidth = 0.6
    g.stroke()
    box(g, 'rgb(255 255 255 / 0.22)', -7, -5.2, 14, 1, 0.5)
  } else {
    box(g, C.ink, -8.5, -2.4, 13, 4.8, 1.4)
    poly(g, C.ink, [[3.5, -2.4], [8, -4.2], [8, 4.2], [3.5, 2.4]])
    box(g, on ? '#fff6d2' : '#cbbd9f', 7.6, -3.8, 1.8, 7.6, 0.8)
    box(g, C.brick, -4, -3.3, 4, 1.5, 0.7)
  }
}
/** Light from the torch, on to the floor in front of it. */
export const beam = (g: G, x: number, y: number, to: number) => {
  const q = g.createLinearGradient(x, y, to, 0)
  q.addColorStop(0, 'rgb(255 238 178 / 0.7)')
  q.addColorStop(1, 'rgb(255 238 178 / 0.12)')
  poly(g, q, [[x, y - 3], [x, y + 3], [to - 17, 3], [to + 17, 3]])
  oval(g, 'rgb(255 244 200 / 0.75)', to, 5, 18, 4.6)
  oval(g, 'rgb(255 252 232 / 0.8)', to, 5, 10, 2.6)
}
export const bubble = (g: G, x: number, y: number, r: number, a = 1) => {
  g.globalAlpha = a
  const q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r)
  q.addColorStop(0, 'rgb(255 255 255 / 0.1)')
  q.addColorStop(0.72, 'rgb(255 236 214 / 0.16)')
  q.addColorStop(0.93, 'rgb(236 160 110 / 0.5)')
  q.addColorStop(1, 'rgb(255 255 255 / 0.9)')
  oval(g, q, x, y, r)
  oval(g, 'rgb(255 255 255 / 0.95)', x - r * 0.4, y - r * 0.45, r * 0.2, r * 0.13, -0.6)
  g.globalAlpha = 1
}

// ------------------------------------------------------------------ the other side of the door
/** Something tall under a shadow. Nobody here has seen it properly, and it is drawn that way: an edge that will not settle. */
export const bulk = (g: G, h: number, c: string, a = 1) => {
  const n = 13
  for (let i = 0; i <= n; i++) {
    const k = 1 + (n - i) * 0.017
    g.globalAlpha = a * (i === n ? 0.6 : 0.075)
    g.fillStyle = c
    g.beginPath()
    g.moveTo(-h * 0.17 * k, 0)
    g.bezierCurveTo(-h * 0.22 * k, -h * 0.34, -h * 0.2 * k, -h * 0.62, -h * 0.12 * k, -h * 0.77)
    g.bezierCurveTo(-h * 0.11 * k, -h * 0.95 * k, -h * 0.05, -h * k, h * 0.01, -h * k)
    g.bezierCurveTo(h * 0.08, -h * k, h * 0.12 * k, -h * 0.93, h * 0.12 * k, -h * 0.78)
    g.bezierCurveTo(h * 0.23 * k, -h * 0.6, h * 0.19 * k, -h * 0.3, h * 0.18 * k, 0)
    g.fill()
  }
  g.globalAlpha = 1
}
/** The cell cut open: a lit corridor on the left, the wall and its door in section, and then the dark. */
export const cellBack = (L: Lang, u: number, up: number, down: number, dpr: number) => {
  const wide = 430
  const c = sheet(wide * u * dpr, (up + down) * u * dpr)
  const g = c.getContext('2d')!
  g.scale(u * dpr, u * dpr)
  g.translate(0, up)
  const w = g.createLinearGradient(0, 0, wide, 0)
  w.addColorStop(0, '#75695a')
  w.addColorStop(0.24, '#51483e')
  w.addColorStop(0.55, '#2b2520')
  w.addColorStop(1, '#0f0c0a')
  g.fillStyle = w
  g.fillRect(0, -up, wide, up)
  g.fillStyle = 'rgb(0 0 0 / 0.16)'
  for (let i = 0; i < 9; i++) g.fillRect(i * 52 + 20, -up, 0.8, up)
  for (const y of [-52, -104, -156]) g.fillRect(0, y, wide, 0.8)
  // what is at the end of it does not move
  g.save()
  g.translate(338, 0)
  bulk(g, 176, '#080605', 0.9)
  g.restore()
  const f = g.createLinearGradient(0, 0, wide, 0)
  f.addColorStop(0, '#8d7e69')
  f.addColorStop(0.3, '#5a5045')
  f.addColorStop(0.62, '#2d2721')
  f.addColorStop(1, '#100d0b')
  g.fillStyle = f
  g.fillRect(0, 0, wide, down)
  const px = u * dpr
  const m = Math.min(up, down)
  g.save()
  g.globalAlpha = 0.42
  g.scale(1, -1)
  g.drawImage(c, 0, (up - m) * px, c.width, m * px, 0, -m, wide, m)
  g.restore()
  // the light that gets in through the door
  const l = g.createLinearGradient(0, 0, 210, 0)
  l.addColorStop(0, 'rgb(255 240 205 / 0.6)')
  l.addColorStop(1, 'rgb(255 240 205 / 0)')
  poly(g, l, [[0, 0], [150, 0], [225, down], [0, down]])
  box(g, 'rgb(0 0 0 / 0.4)', 0, 0, wide, 1)
  void L
  return c
}
export const lerpPt = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)]
export const line2 = line
export const box2 = box
export const word2 = word
export const far = (v: number) => lim(v)
