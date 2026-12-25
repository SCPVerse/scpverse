// Achados e perdidos: the visitor's hand. A cream knit work glove dipped in red rubber, seen from the back, with the
// sleeve of a depot overall. (0, 0) is always the point that touches, so the hand sits exactly under the pointer.
import { clamp, ease, fill, line, lin, mix, rad, TAU, type G } from './pvachados-draw'

export type Pose = 'open' | 'point' | 'pinch' | 'flat' | 'dig'
/** thumb, index, middle, ring, little: base, joint, tip. Then where the touch is. */
type P = number[]
const POSES: Record<Pose, P> = {
  open: [-34, 104, -72, 70, -92, 34, -36, 34, -46, -16, -50, -62, -11, 22, -14, -34, -14, -86, 15, 26, 18, -26, 22, -74, 38, 42, 48, 6, 56, -34, -16, -92],
  flat: [-34, 104, -66, 78, -78, 42, -34, 34, -38, -14, -38, -60, -11, 22, -12, -32, -11, -82, 13, 26, 15, -24, 16, -70, 36, 42, 40, 6, 42, -30, -12, -50],
  point: [-34, 104, -56, 84, -40, 56, -34, 34, -38, -18, -38, -72, -11, 24, -8, -6, -10, 14, 14, 28, 17, 0, 14, 22, 36, 42, 41, 18, 36, 38, -38, -82],
  pinch: [-34, 104, -66, 58, -56, 8, -34, 34, -58, 0, -56, -14, -11, 22, -22, -22, -34, -20, 14, 26, 14, -16, 2, -6, 36, 42, 42, 12, 32, 20, -58, -6],
  dig: [-34, 104, -58, 66, -58, 30, -34, 34, -46, -8, -44, -34, -11, 22, -16, -24, -16, -52, 14, 26, 18, -18, 16, -44, 36, 42, 46, 10, 44, -16, -14, -40],
}
const KNIT = '#efe4cd', KNIT2 = '#cbb998', EDGE = 'rgba(66,42,30,.72)', RED = '#b8352c', RED2 = '#7f1d1b', COAT = '#2c4468', COAT2 = '#182740'
const WIDE = [31, 29, 30, 28, 25]

function bend(g: G, p: number[], from = 0) {
  const [ax, ay, bx, by, cx, cy] = p
  g.beginPath()
  if (!from) { g.moveTo(ax, ay); g.quadraticCurveTo(bx + (bx - (ax + cx) / 2) * 0.6, by + (by - (ay + cy) / 2) * 0.6, cx, cy); return }
  const qx = bx + (bx - (ax + cx) / 2) * 0.6, qy = by + (by - (ay + cy) / 2) * 0.6
  for (let i = 0; i <= 8; i++) { const t = mix(from, 1, i / 8), u = 1 - t; const X = u * u * ax + 2 * u * t * qx + t * t * cx, Y = u * u * ay + 2 * u * t * qy + t * t * cy; i ? g.lineTo(X, Y) : g.moveTo(X, Y) }
}
/** One finger of the glove: knit up to the middle, rubber from there to the tip. */
function finger(g: G, p: number[], w: number, dip = 0.5, back = false) {
  g.lineCap = g.lineJoin = 'round'
  bend(g, p); line(g, EDGE, w + 3)
  bend(g, p); line(g, back ? KNIT2 : KNIT, w)
  g.save(); g.translate(-w * 0.16, -w * 0.06); bend(g, p); line(g, back ? 'rgba(255,250,235,.12)' : 'rgba(255,252,242,.75)', w * 0.42); g.restore()
  g.save(); g.setLineDash([1.6, 4.6]); g.lineCap = 'butt'; bend(g, p); line(g, 'rgba(120,96,64,.22)', w * 0.92); g.restore()
  bend(g, p, dip); line(g, RED2, w + 2)
  bend(g, p, dip + 0.02); line(g, back ? RED2 : RED, w - 0.6)
  if (!back) {
    g.save(); g.translate(-w * 0.2, -w * 0.12); bend(g, p, dip + 0.12); line(g, 'rgba(255,150,130,.42)', w * 0.24); g.restore()
    g.save(); g.translate(w * 0.24, w * 0.05); bend(g, p, dip + 0.05); line(g, 'rgba(80,8,14,.28)', w * 0.3); g.restore()
  }
}
function sleeve(g: G, x: number, y: number, tx: number, ty: number, w: number) {
  const a = Math.atan2(ty - y, tx - x), len = Math.hypot(tx - x, ty - y)
  g.save()
  g.translate(x, y); g.rotate(a - Math.PI / 2)
  // knitted cuff of the glove
  const c = w * 0.5
  g.beginPath(); g.moveTo(-c, -8); g.bezierCurveTo(-c - 4, 14, -c - 6, 26, -c - 7, 46); g.lineTo(c + 7, 46); g.bezierCurveTo(c + 6, 26, c + 4, 14, c, -8); g.closePath()
  fill(g, lin(g, -c, 0, c, 0, [0, '#fff8e6'], [0.4, KNIT], [1, '#b5a27d'])); line(g, EDGE, 2.4)
  g.beginPath(); for (let i = -4; i <= 4; i++) { g.moveTo(i * c * 0.2, -6); g.lineTo(i * c * 0.225, 44) } line(g, 'rgba(120,96,64,.3)', 2)
  g.beginPath(); g.moveTo(-c - 5, 33); g.quadraticCurveTo(0, 41, c + 5, 33); line(g, '#d79a2b', 5)
  // sleeve
  const s = c + 14, e = s + Math.min(70, len * 0.12)
  g.beginPath(); g.moveTo(-s, 46); g.quadraticCurveTo(0, 60, s, 46); g.lineTo(e, len + 40); g.lineTo(-e, len + 40); g.closePath()
  fill(g, lin(g, -s, 0, s * 1.1, 0, [0, '#4a6791'], [0.35, COAT], [1, COAT2])); line(g, 'rgba(10,16,28,.8)', 2.4)
  g.beginPath(); g.moveTo(-s - 2, 76); g.quadraticCurveTo(0, 92, s + 2, 76); line(g, 'rgba(12,20,36,.6)', 2)
  g.save(); g.setLineDash([5, 4]); g.beginPath(); g.moveTo(-s - 1, 70); g.quadraticCurveTo(0, 86, s + 1, 70); line(g, 'rgba(214,226,246,.4)', 1.4); g.restore()
  g.beginPath(); g.arc(s * 0.58, 64, 6.5, 0, TAU); fill(g, '#d9cfb6'); line(g, 'rgba(20,20,30,.6)', 1.4)
  for (let i = 0, yy = 120; yy < len; i++, yy += 74) { g.beginPath(); g.moveTo(i % 2 ? -s : s, yy); g.quadraticCurveTo(i % 2 ? -s * 0.2 : s * 0.2, yy + 22, i % 2 ? s * 0.25 : -s * 0.25, yy + 8); line(g, 'rgba(8,14,28,.34)', 5); g.translate(0, -5); line(g, 'rgba(150,178,220,.16)', 3); g.translate(0, 5) }
  g.restore()
}

export class Hand {
  private now: P = [...POSES.open]
  private to: Pose = 'open'
  pose(p: Pose) { this.to = p }
  tick(dt: number) { const t = POSES[this.to], k = 1 - Math.exp(-dt * 16); for (let i = 0; i < t.length; i++) this.now[i] = mix(this.now[i], t[i], k) }
  /** Lean of the whole hand, from where the arm comes from. */
  private static lean(x: number, y: number, W: number, H: number) { const bx = mix(x, W * 0.62, 0.45), by = H + 190; return { bx, by, a: clamp(Math.atan2(bx - x, by - y), -0.7, 0.7) } }
  /** The back of the hand, touching (x, y). */
  draw(g: G, x: number, y: number, s: number, W: number, H: number, pose = this.now) {
    const { bx, by, a } = Hand.lean(x, y, W, H), p = pose
    g.save()
    g.translate(x, y); g.scale(s, s); g.rotate(-a * 0.82); g.translate(-p[30], -p[31])
    const c = Math.cos(a * 0.82), n = Math.sin(a * 0.82)
    // where the shoulder is, in the hand's own space
    const dx = (bx - x) / s, dy = (by - y) / s
    sleeve(g, 2, 138, dx * c - dy * n + p[30], dx * n + dy * c + p[31], 78)
    for (const f of [4, 3, 2, 1]) finger(g, p.slice(f * 6, f * 6 + 6), WIDE[f])
    finger(g, p.slice(0, 6), WIDE[0], 0.42)
    // back of the hand
    g.beginPath(); g.moveTo(-50, 40); g.bezierCurveTo(-44, 16, -28, 20, -12, 12); g.bezierCurveTo(4, 8, 20, 14, 30, 24); g.bezierCurveTo(46, 30, 52, 40, 51, 58); g.bezierCurveTo(52, 92, 46, 116, 40, 138); g.lineTo(-36, 138); g.bezierCurveTo(-44, 118, -56, 100, -54, 72); g.closePath()
    fill(g, rad(g, 0, 70, 10, 96, [[0, '#fff9ea'], [0.55, KNIT], [1, '#c7b48f']], -14, 50)); line(g, EDGE, 2.2)
    g.save(); g.clip()
    g.beginPath(); for (let r = 0; r < 13; r++) for (let q = -5; q < 6; q++) { const X = q * 11 + (r % 2) * 5.5, Y = 18 + r * 10; g.moveTo(X - 4, Y); g.lineTo(X, Y + 5); g.lineTo(X + 4, Y) } line(g, 'rgba(126,100,66,.2)', 1.5)
    for (const [X, Y] of [[-34, 36], [-11, 26], [14, 30], [36, 44]]) { g.beginPath(); g.arc(X, Y, 16, 0.2, Math.PI - 0.2); line(g, 'rgba(120,92,58,.2)', 4) }
    g.beginPath(); g.moveTo(52, 30); g.quadraticCurveTo(64, 90, 40, 140); line(g, 'rgba(96,70,44,.22)', 20)
    g.restore()
    g.restore()
  }
  /** Holding something by its right side: the fingers go behind the thing, the thumb stays in front. */
  static back(g: G, x: number, y: number, s: number) {
    g.save(); g.translate(x, y); g.scale(s, s)
    for (const [i, q] of [[52, 52, 10, 66, -36, 56], [54, 30, 6, 34, -48, 30], [52, 6, 6, 4, -46, 2], [44, -16, 8, -24, -32, -24]].entries()) finger(g, q, 27 - (i === 0 ? 3 : 0), 0.4, true)
    g.restore()
  }
  static front(g: G, x: number, y: number, s: number, W: number, H: number, press = 1) {
    const { bx, by } = Hand.lean(x, y, W, H)
    g.save(); g.translate(x, y); g.scale(s, s)
    sleeve(g, 66, 104, (bx - x) / s + 90, (by - y) / s, 74)
    g.beginPath(); g.moveTo(26, -26); g.bezierCurveTo(48, -40, 74, -26, 82, 6); g.bezierCurveTo(94, 40, 104, 70, 104, 100); g.lineTo(32, 116); g.bezierCurveTo(24, 92, 18, 70, 20, 40); g.bezierCurveTo(16, 14, 14, -14, 26, -26); g.closePath()
    fill(g, rad(g, 56, 36, 8, 92, [[0, '#fff9ea'], [0.5, KNIT], [1, '#c2ae88']], 40, 14)); line(g, EDGE, 2.2)
    g.save(); g.clip()
    g.beginPath(); for (let r = 0; r < 14; r++) for (let q = 0; q < 10; q++) { const X = 16 + q * 10 + (r % 2) * 5, Y = -30 + r * 10; g.moveTo(X - 4, Y); g.lineTo(X, Y + 5); g.lineTo(X + 4, Y) } line(g, 'rgba(126,100,66,.2)', 1.5)
    g.beginPath(); g.moveTo(96, -20); g.quadraticCurveTo(112, 60, 106, 120); line(g, 'rgba(96,70,44,.22)', 22)
    g.restore()
    finger(g, [52, 36, 18, 14, mix(-14, -24, press), mix(-14, -8, press)], 33, 0.36)
    g.restore()
  }
  static k = ease
}
