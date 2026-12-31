// SCP-920, drawn with bones: a man in a green hoodie, a white t-shirt and jeans. Nothing here knows about a page.
// Units: he is about 200 tall and stands on y = 0. `h` is where he faces: 0 the visitor, 90 the right, 180 away.
type G = CanvasRenderingContext2D

export type Item = 'leaf' | 'snow' | 'badge' | 'weed'
export interface Pose {
  h: number
  /** head: turned on top of `h` (degrees), tilted (radians), looking down (0 to 1) */
  turn: number
  tilt: number
  nod: number
  lean: number
  /** arms, screen left and screen right: upper and lower angle in radians, 0 straight down, positive to the right */
  la: number
  lb: number
  ra: number
  rb: number
  /** how much of the arms belongs to the walk (1) and how much to the pose above (0) */
  sl: number
  sr: number
  /** 0 standing, 1 walking */
  go: number
  sit: number
  lid: number
  /** 0 a small smile, 1 mouth open */
  say: number
  brow: number
  /** index finger of the right arm out */
  point: number
  /** the paper: size in his hand (0 none), its angle, and 1 when the written side is ours to see */
  paper: number
  pr: number
  front: number
}
export const STAND: Pose = { h: 0, turn: 0, tilt: 0, nod: 0, lean: 0, la: -0.12, lb: 0.02, ra: 0.12, rb: -0.02, sl: 1, sr: 1, go: 0, sit: 0, lid: 0, say: 0, brow: 0, point: 0, paper: 1, pr: 0.1, front: 0 }

const C = { green: '#4f9b37', dark: '#3a7827', deep: '#2c5e1d', light: '#66b04b', jean: '#4a6b94', jeanD: '#385272', cuff: '#93abc6', skin: '#dba77d', skinD: '#c48c62', hair: '#2b2220', hairD: '#1b1513', shirt: '#fffdf6', shoe: '#2f2c31', sole: '#fbf6e9', ink: '#1d1a16', paper: '#fffaf0' }
const R = Math.PI / 180
const L = 42 // thigh and shin
const FOOT = 7
const A = 0.42 // how far a leg swings
/** Units walked in one whole cycle: with this the foot on the ground does not slide. */
export const STRIDE = 4 * A * L * 1.93
const ease = (s: number) => s * s * (3 - 2 * s)
const mix = (a: number, b: number, k: number) => a + (b - a) * k

interface Leg { th: number; kn: number; up: boolean }
const leg = (u: number, p: Pose): Leg => {
  u = ((u % 1) + 1) % 1
  const up = u >= 0.5
  const s = (u - 0.5) * 2
  const th = (up ? A * (-1 + 2 * ease(s)) : A * (1 - 4 * u)) * p.go
  const kn = 0.05 + (up ? 0.95 * Math.sin(Math.PI * s ** 0.85) ** 1.2 : 0.05) * p.go
  return { th: mix(th, 2.5, p.sit), kn: mix(kn, 2.3, p.sit), up }
}

const path = (g: G, fill: string, d: (g: G) => void) => { g.beginPath(); d(g); g.fillStyle = fill; g.fill() }
const line = (g: G, color: string, w: number, ...pts: number[]) => {
  g.beginPath()
  g.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  g.strokeStyle = color
  g.lineWidth = w
  g.stroke()
}
const oval = (g: G, fill: string, x: number, y: number, rx: number, ry: number, r = 0) => path(g, fill, () => g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, 7))

function shoe(g: G, x: number, y: number, dir: number, wide: number, rot: number, dim: boolean) {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.scale(dir * wide, 1)
  path(g, dim ? '#232126' : C.shoe, () => { g.moveTo(-8, 6); g.lineTo(-8, -3); g.quadraticCurveTo(-7, -7, 0, -7); g.lineTo(5, -6); g.quadraticCurveTo(8, -1, 15, 0); g.quadraticCurveTo(18, 2, 18, 6); g.closePath() })
  path(g, dim ? '#d9d1bf' : C.sole, () => g.roundRect(-9, 3.6, 27.5, 3.6, 1.6))
  line(g, dim ? '#d9d1bf' : C.sole, 1.3, 4, -4.6, 7.4, -5.4, 6, -2.4, 9.6, -3)
  g.restore()
}

function drawPaper(g: G, x: number, y: number, p: Pose) {
  if (p.paper < 0.02) return
  g.save()
  g.translate(x, y)
  g.rotate(p.pr)
  g.scale(p.paper, p.paper)
  path(g, C.paper, () => { g.moveTo(-13, -30); g.lineTo(13, -30); g.lineTo(13, 4); g.lineTo(-13, 4); g.closePath() })
  g.strokeStyle = C.ink
  g.lineWidth = 1.5
  g.stroke()
  line(g, 'rgba(29,26,22,.22)', 1, -13, -13, 13, -13)
  if (p.front > 0.5) line(g, C.ink, 2, -8, -22, -4, -22, -2, -23, 2, -22, 7, -22.4)
  if (p.front > 0.5) line(g, C.ink, 2, -8, -18, 1, -18)
  g.restore()
}

function head(g: G, p: Pose, item: Item | null) {
  const H = ((p.h + p.turn + 540) % 360) - 180
  const s = Math.sin(H * R)
  const at = (az: number, r = 15.4) => r * Math.sin((az + H) * R)
  const see = (az: number) => Math.cos((az + H) * R)
  const ny = p.nod * 4.5
  const chin = s * 3
  const skull = () => { g.moveTo(-16.4, -3); g.bezierCurveTo(-17, -25, 17, -25, 16.4, -3); g.bezierCurveTo(16.4, 9, 9 + chin, 18, chin, 18); g.bezierCurveTo(-9 + chin, 18, -16.4, 9, -16.4, -3) }
  // tufts that never lie down
  path(g, C.hair, () => { for (const [az, y, w, up] of [[-40, -17, 6, 5], [5, -19, 6, 6.5], [40, -17, 6, 4.4], [110, -16, 6, 5], [180, -18, 7, 4], [250, -16, 6, 5]] as const) { const x = at(az, 11); g.moveTo(x - w, y + 4); g.lineTo(x + 2.2, y - up); g.lineTo(x + w, y + 4) } })
  g.save()
  g.beginPath()
  skull()
  g.clip()
  g.fillStyle = C.hair
  g.fillRect(-24, -30, 48, 60)
  const lo = Math.max(-74, -90 - H, H > 90 ? 999 : -999)
  const hi = Math.min(74, 90 - H, H < -90 ? -999 : 999)
  if (hi > lo) {
    // the skin starts under the fringe, and the fringe turns with the head
    const F = [[-90, 2], [-74, 2], [-66, -7], [-46, -5.5], [-34, -10], [-12, -5.5], [2, -10.5], [22, -7], [34, -11], [52, -6], [64, -8.5], [74, 2], [90, 2]]
    const fy = (az: number) => { const i = F.findIndex((f) => f[0] >= az); if (i < 1) return F[0][1]; const [a, b] = [F[i - 1], F[i]]; return mix(a[1], b[1], (az - a[0]) / (b[0] - a[0])) }
    path(g, C.skin, () => {
      g.moveTo(at(lo, 17), fy(lo) + ny)
      for (const [az, y] of F) if (az > lo && az < hi) g.lineTo(at(az, 17), y + ny)
      g.lineTo(at(hi, 17), fy(hi) + ny)
      g.lineTo(hi < 74 ? 24 : at(hi, 17), 30)
      g.lineTo(lo > -74 ? -24 : at(lo, 17), 30)
      g.closePath()
    })
  }
  g.restore()
  for (const az of [-84, 84]) if (see(az) > -0.12) { oval(g, C.skin, at(az, 16.6), 1 + ny * 0.5, 2.4 + 1.6 * Math.max(0, see(az)), 4.6); oval(g, C.skinD, at(az, 16.6), 1.4 + ny * 0.5, 1 + 0.8 * Math.max(0, see(az)), 2.4) }
  if (hi <= lo) { if (item === 'snow') oval(g, '#ffffff', 0, -20, 10, 3.4); return }
  g.lineCap = 'round'
  for (const az of [-25, 25]) {
    const k = see(az)
    if (k < 0.12) continue
    const x = at(az)
    const y = -1 + ny
    if (p.lid > 0.75) line(g, C.ink, 1.7, x - 3 * k, y + 0.6, x, y + 1.5, x + 3 * k, y + 0.6)
    else oval(g, C.ink, x, y, 2.1 * Math.max(0.45, k), 2.7 * (1 - p.lid))
    const b = -7.4 + ny - p.brow * 2.6
    line(g, C.hair, 1.9, x - 3.6 * k, b + (az < 0 ? p.brow * 0.9 : -p.brow * 0.6), x + 3.6 * k, b + (az < 0 ? -p.brow * 0.6 : p.brow * 0.9))
  }
  if (see(0) > -0.05) {
    const x = at(0)
    const side = s < 0 ? -1 : 1
    line(g, C.skinD, 1.8, x + side * 0.6, 1.4 + ny, x + side * (1.4 + 1.6 * Math.abs(s)), 5 + ny, x - side * 1.2, 5.6 + ny)
    const m = at(2, 13.4)
    const w = 4.6 * Math.max(0.35, see(0))
    if (p.say > 0.12) oval(g, '#6d2f28', m, 10.6 + ny * 0.7, w * 0.72, 0.8 + p.say * 2.5)
    else { g.beginPath(); g.moveTo(m - w, 9.8 + ny * 0.7); g.quadraticCurveTo(m, 12.8 + ny * 0.7, m + w, 9.4 + ny * 0.7); g.strokeStyle = '#7a4030'; g.lineWidth = 1.7; g.stroke() }
  }
  if (item === 'snow') path(g, '#ffffff', () => { g.moveTo(-12, -16); g.quadraticCurveTo(-8, -24, 0, -23); g.quadraticCurveTo(9, -24, 12, -16); g.quadraticCurveTo(6, -14, 3, -17); g.quadraticCurveTo(-3, -13, -12, -16) })
}

/** Draws him with his feet at the origin of `g`. `ph` counts steps: one is a whole cycle. */
export function drawMan(g: G, p: Pose, ph: number, item: Item | null = null): void {
  const s = Math.sin(p.h * R)
  const c = Math.cos(p.h * R)
  const as = Math.abs(s)
  const away = c < -0.02
  const face = s < 0 ? -1 : 1
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const two = [leg(ph, p), leg(ph + 0.5, p)]
  const reach = (l: Leg) => L * Math.cos(l.th) + L * Math.cos(l.th - l.kn)
  const hip = -Math.max(reach(two[0]) + FOOT, reach(two[1]) + FOOT, 13 * p.sit)
  // whichever side is turned to us goes on top
  const near = (s > 0 ? 1 : 0) ^ 1 // leg and arm 0 are on the left of the screen while he faces us
  const deep = as > 0.35
  const drawLeg = (i: number) => {
    const l = two[i]
    const dim = deep && i !== near
    const hx = (i ? 1 : -1) * mix(8.6, 2.2, as) * (deep || !away ? 1 : 1)
    const kx = hx + Math.sin(l.th) * L * s
    const ky = hip + Math.cos(l.th) * L
    const ax = kx + Math.sin(l.th - l.kn) * L * s
    const ay = ky + Math.cos(l.th - l.kn) * L
    const side = as > 0.3 ? face : i ? 1 : -1
    shoe(g, ax, ay, side, mix(0.62, 1, as), l.up ? side * as * l.kn * 0.5 * (1 - p.sit) : 0, dim)
    line(g, dim ? C.jeanD : C.jean, 15.5, hx, hip + 2, kx, ky)
    line(g, dim ? C.jeanD : C.jean, 13.6, kx, ky, ax + (kx - ax) * 0.12, ay + (ky - ay) * 0.12 - 1)
    const [ux, uy] = [(kx - ax) / L, (ky - ay) / L]
    line(g, C.cuff, 3, ax + ux * 5 - uy * 6, ay + uy * 5 + ux * 6, ax + ux * 5 + uy * 6, ay + uy * 5 - ux * 6)
  }
  drawLeg(near ^ 1)
  drawLeg(near)

  g.translate(0, hip)
  g.rotate(p.lean + (away ? -1 : 1) * s * 0.045 * p.go - s * 0.16 * p.sit)
  const sw = mix(23, 16, as)
  const hw = mix(19.5, 15, as)
  const arm = (i: number, part: 'arm' | 'hand') => {
    const swing = -two[i].th * 0.95 * s * (1 - p.sit)
    const k = i ? p.sr : p.sl
    const out = (i ? 1 : -1) * mix(0.13, 0.02, as)
    const a = mix(i ? p.ra : p.la, out + swing, k)
    const b = mix(i ? p.rb : p.lb, out * 0.2 + swing + s * 0.34, k)
    const sx = (i ? 1 : -1) * mix(20, 2, as)
    const ex = sx + Math.sin(a) * 29
    const ey = -55 + Math.cos(a) * 29
    const wx = ex + Math.sin(b) * 23
    const wy = ey + Math.cos(b) * 23
    const dim = deep && i !== near
    const [hx, hy] = [ex + Math.sin(b) * 29, ey + Math.cos(b) * 29]
    if (part === 'arm') {
      line(g, dim ? C.deep : C.dark, 14.6, sx, -55, ex, ey, wx, wy)
      line(g, dim ? C.dark : C.green, 12, sx, -55, ex, ey, wx, wy)
      line(g, dim ? C.deep : C.dark, 11.4, wx - Math.sin(b) * 1.5, wy - Math.cos(b) * 1.5, wx + Math.sin(b) * 0.5, wy + Math.cos(b) * 0.5)
    } else {
      const skin = dim ? C.skinD : C.skin
      const holds = i === 0 && p.paper > 0.3
      // the fist is behind the sheet and the thumb lies across its edge: a straight one going up reads as a rude finger
      if (holds) oval(g, C.skinD, hx, hy + 1.5, 6.4, 5.4)
      if (i === 0) drawPaper(g, hx, hy, p)
      if (i && p.point > 0.3) { line(g, skin, 3.8, hx, hy, hx + Math.sin(b) * 11 * p.point, hy + Math.cos(b) * 11 * p.point); line(g, skin, 3.4, hx, hy, hx + Math.cos(b) * 6, hy - Math.sin(b) * 6) }
      if (holds) line(g, skin, 5, hx + 4.5, hy + 4.5, hx - 2.5, hy + 1.2)
      else oval(g, skin, hx, hy, 5.7, 5.7)
    }
  }
  const behind = as > 0.45 || away
  // the far arm, the hood behind the neck
  if (behind) { arm(near ^ 1, 'arm'); arm(near ^ 1, 'hand'); if (away && !deep) { arm(near, 'arm'); arm(near, 'hand') } }
  if (!away) oval(g, C.dark, -s * 9, -66, mix(20, 14, as), 9.5)
  if (!away) oval(g, C.deep, -s * 7, -68, mix(15, 10, as), 5.6)
  // jeans at the hip, shirt under the hem, hoodie
  path(g, C.jean, () => g.roundRect(-hw + 2, -8, hw * 2 - 4, 15, 6))
  path(g, C.shirt, () => { g.moveTo(-hw + 1, -4); g.lineTo(hw - 1, -4); g.lineTo(hw - 1.5, 5); g.quadraticCurveTo(0, 9, -hw + 1.5, 5); g.closePath() })
  const body = () => { g.moveTo(-sw * 0.5, -66); g.quadraticCurveTo(-sw, -65, -sw - 2, -52); g.quadraticCurveTo(-hw - 3.5, -22, -hw - 1.5, -1); g.quadraticCurveTo(0, 4.5, hw + 1.5, -1); g.quadraticCurveTo(hw + 3.5, -22, sw + 2, -52); g.quadraticCurveTo(sw, -65, sw * 0.5, -66); g.closePath() }
  path(g, C.green, body)
  g.save()
  g.beginPath()
  body()
  g.clip()
  path(g, C.dark, () => { g.moveTo(-30, -7); g.quadraticCurveTo(0, -2.5, 30, -7); g.lineTo(30, 10); g.lineTo(-30, 10); g.closePath() })
  if (!away) {
    const px = s * 9
    const pw = mix(13, 8, as)
    path(g, '#468c30', () => { g.moveTo(px - pw * 0.62, -27); g.lineTo(px + pw * 0.62, -27); g.lineTo(px + pw, -15); g.lineTo(px + pw, -7.5); g.lineTo(px - pw, -7.5); g.lineTo(px - pw, -15); g.closePath() })
    line(g, C.dark, 1.5, px - pw * 0.62, -27, px - pw, -15)
    line(g, C.dark, 1.5, px + pw * 0.62, -27, px + pw, -15)
    line(g, C.dark, 1.5, px - pw * 0.62, -27, px + pw * 0.62, -27)
  } else line(g, C.dark, 1.4, 0, -40, 0, -9)
  g.restore()
  if (!away) {
    const nx = s * 5
    oval(g, C.deep, nx, -64, mix(11.5, 8.5, as), 6.6)
    oval(g, C.shirt, nx, -65, mix(9.6, 7, as), 5.8)
    path(g, C.skinD, () => g.roundRect(s * 3 - 6.6, -78, 13.2, 15.5, 6))
    for (const k of [-1, 1]) line(g, '#dff0d3', 1.7, nx + k * 6 * (1 - as * 0.5), -59.5, nx + k * 6.6 * (1 - as * 0.5) - p.lean * 14, -46 + (k > 0 ? 3 : 0))
  } else path(g, C.skinD, () => g.roundRect(-6.4, -78, 12.8, 14, 5))
  if (item === 'badge' && !away) {
    const bx = s * 8 + 9 * (1 - as * 0.6)
    g.save()
    g.translate(bx, -47)
    g.rotate(0.07 - p.lean)
    path(g, C.ink, () => g.roundRect(-3, -5, 6, 6, 1))
    path(g, '#fffdf6', () => g.roundRect(-7.5, -1, 15, 19, 1.6))
    g.strokeStyle = C.ink
    g.lineWidth = 1.1
    g.stroke()
    path(g, '#b3261a', () => g.rect(-7, 1.5, 14, 5))
    g.fillStyle = C.ink
    g.font = '800 8px Archivo, sans-serif'
    g.textAlign = 'center'
    g.fillText('43', 0, 15)
    g.restore()
  }

  g.save()
  g.translate(s * 4.2, -88 + p.nod * 1.5)
  g.rotate(p.tilt)
  head(g, p, item)
  g.restore()
  if (away) {
    path(g, C.dark, () => { g.moveTo(-19, -70); g.quadraticCurveTo(-22, -44, 0, -38); g.quadraticCurveTo(22, -44, 19, -70); g.quadraticCurveTo(0, -60, -19, -70) })
    path(g, C.deep, () => { g.moveTo(-16, -68.5); g.quadraticCurveTo(0, -52, 16, -68.5); g.quadraticCurveTo(0, -60, -16, -68.5) })
  }
  if (item === 'snow') for (const k of [-1, 1]) path(g, '#ffffff', () => { const x = k * (sw - 5); g.moveTo(x - 9, -62); g.quadraticCurveTo(x - 4, -70, x + 1, -67.5); g.quadraticCurveTo(x + 8, -68, x + 9, -60); g.quadraticCurveTo(x, -62, x - 9, -62) })
  if (item === 'leaf') { g.save(); g.translate(away ? 8 : -s * 9 - 14 * (1 - as) - 5 * s, away ? -58 : -71); g.rotate(-0.75); path(g, '#c8701f', () => { g.moveTo(0, 5); g.quadraticCurveTo(-9, -4, 0, -17); g.quadraticCurveTo(9, -4, 0, 5) }); line(g, '#7d3f0c', 1.3, 0, 9, 0, -12); line(g, '#7d3f0c', 1, 0, -2, 4, -6, 0, -2, -4, -6); g.restore() }
  if (item === 'weed') {
    for (const [x, len] of [[-15, 26], [-11, 36], [-19, 17]]) { g.beginPath(); g.moveTo(x * (1 - as * 0.5), -66); g.bezierCurveTo(x - 6, -58, x + 5, -50, x - 1, -66 + len); g.strokeStyle = '#6b5a1d'; g.lineWidth = 3.6; g.stroke() }
    oval(g, '#8a7526', -14, -50, 2.4, 2.4)
  }
  if (!behind) for (const i of [0, 1]) { arm(i, 'arm'); arm(i, 'hand') }
  else if (deep) { arm(near, 'arm'); arm(near, 'hand') }
  g.restore()
}
