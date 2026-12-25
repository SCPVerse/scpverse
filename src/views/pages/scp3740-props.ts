// SCP-3740: what the visitor has in the pocket, and the corridor where it starts. Drawn on the same canvas as the hall.
import { disc, INK, mix, rosette, shape } from './scp3740-ashur'
type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, f: () => void) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  f()
  g.stroke()
}

/** `edge` −1…1: how much of its face the coin shows while it spins. */
export function coin(g: G, x: number, y: number, s: number, edge = 1) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  const w = Math.max(0.16, Math.abs(edge))
  disc(g, 0, 3, 31 * w + 5, INK, 34)
  disc(g, 0, 3, 31 * w, '#b9741c', 30)
  disc(g, 0, 0, 30 * w, '#f2b632', 30)
  if (w > 0.4) {
    g.scale(w, 1)
    line(g, '#b9741c', 3.5, () => g.arc(0, 0, 22, 0, Math.PI * 2))
    g.fillStyle = '#8a4f10'
    g.font = "900 32px 'Archivo', sans-serif"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('1', 0, 2)
    line(g, '#fff0b0', 4, () => g.arc(0, 0, 26, 3.6, 4.7))
  }
  g.restore()
}
/** Point down when a = π/2. The rubber is at the back. */
export function pencil(g: G, x: number, y: number, s: number, a: number) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(s, s)
  shape(g, 'M-86 -11H52L84 0L52 11H-86z', '#e9a92e', 8)
  shape(g, 'M-86 -11H52V-3H-86z', '#ffd36a', 0)
  shape(g, 'M52 -11L84 0L52 11Q58 0 52 -11z', '#f6dcae', 0)
  shape(g, 'M73 -4L84 0L73 4z', INK, 2)
  shape(g, 'M-72 -11H-86V11H-72z', '#b8bfca', 0)
  shape(g, 'M-86 -11H-96Q-102 0 -96 11H-86z', '#e2685f', 7)
  shape(g, 'M-86 -11H-96Q-102 0 -96 11H-86z', '#e2685f', 0)
  g.restore()
}
type Limb = [number, number, number, number, number, number]
const limb = (g: G, ls: Limb[], c: string) => {
  for (const pass of [1, 0]) for (const [a, b, r, x, y, q] of ls) {
    const th = Math.atan2(y - b, x - a)
    const w = Math.acos(Math.max(-1, Math.min(1, (r - q) / (Math.hypot(x - a, y - b) || 1))))
    g.beginPath()
    g.arc(a, b, r, th + w, th - w + Math.PI * 2)
    g.arc(x, y, q, th - w, th + w)
    g.closePath()
    g.lineJoin = 'round'
    if (pass) { g.strokeStyle = INK; g.lineWidth = 9; g.stroke() } else { g.fillStyle = c; g.fill() }
  }
}
const SK = '#c98d62'
const SK2 = '#9c6540'
const SL = '#59667a'
/** The visitor's own hands: a thumbs up, and the other hand holding the top half of that thumb. dx, dy: how far it went. */
export function hands(g: G, x: number, y: number, s: number, dx: number, dy: number) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  const crease = (f: () => void) => line(g, SK2, 4, f)
  // the left hand and the half that stays
  limb(g, [[-260, 190, 46, -134, 104, 40]], SL)
  limb(g, [[-120, 92, 32, -92, 74, 33], [-74, 52, 19, -64, 0, 15.5], [-92, 66, 36, -70, 78, 36]], SK)
  limb(g, [0, 1, 2, 3].map((i) => [-62, 44 + i * 19, 11.5, -20 - Math.abs(i - 1) * 5, 45 + i * 19, 11] as Limb), SK)
  crease(() => { g.moveTo(-74, 12); g.quadraticCurveTo(-64, 17, -54, 11); g.moveTo(-104, 60); g.quadraticCurveTo(-96, 44, -86, 40) })
  // the half that goes, held between two fingers
  g.translate(dx, dy)
  limb(g, [[-64, 0, 15.5, -61, -46, 14.5]], SK)
  shape(g, 'M-69 -48Q-69 -58 -61 -58Q-53 -58 -53 -48V-38Q-61 -33 -69 -38z', '#f0c9a6', 3, SK2)
  limb(g, [[260, 190, 46, 112, 62, 40]], SL)
  limb(g, [[96, 48, 32, 62, 14, 35], [62, 10, 34, 74, 30, 34]], SK)
  limb(g, [[40, 34, 11.5, 2, 42, 10.5], [44, 52, 11, 12, 58, 10], [44, 12, 12, -56, 10, 11], [44, -12, 12, -52, -16, 11.5]], SK)
  limb(g, [[60, -16, 15, 26, -40, 12.5]], SK)
  crease(() => { g.moveTo(-14, -8); g.lineTo(-15, -20); g.moveTo(-18, 4); g.lineTo(-18, 17) })
  g.restore()
}

export interface Door { x: number; y: number; w: number; h: number }
/** The corridor: a real cell door behind a painted cardboard gate. `open` 0…1, `glow` what shines from inside. */
export function corridor(g: G, W: number, H: number, d: Door, open: number, t: number, calm: boolean) {
  const fy = d.y + d.h
  g.fillStyle = '#aab3b8'
  g.fillRect(0, 0, W, fy)
  g.fillStyle = '#939da3'
  for (let x = (d.x % 190) - 190; x < W; x += 190) g.fillRect(x, 0, 3, fy)
  g.fillStyle = '#5f7f97'
  g.fillRect(0, fy - d.h * 0.32, W, d.h * 0.32)
  g.fillStyle = '#e8c33d'
  g.fillRect(0, fy - d.h * 0.34, W, d.h * 0.024)
  g.fillStyle = '#6d777d'
  g.fillRect(0, fy, W, H)
  g.fillStyle = '#7b868c'
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.33
    g.beginPath()
    g.moveTo(d.x + d.w / 2 + a * W * 0.4, fy)
    g.lineTo(d.x + d.w / 2 + a * W * 1.7, H)
    g.lineTo(d.x + d.w / 2 + a * W * 1.7 + 4, H)
    g.lineTo(d.x + d.w / 2 + a * W * 0.4 + 2, fy)
    g.fill()
  }
  g.fillStyle = '#4f585e'
  g.fillRect(0, fy - 7, W, 9)
  // the frame and what is behind the door
  const { x, y, w, h } = d
  g.fillStyle = INK
  g.fillRect(x - 16, y - 16, w + 32, h + 16)
  g.fillStyle = '#6a7278'
  g.fillRect(x - 11, y - 11, w + 22, h + 11)
  const q = g.createLinearGradient(0, y, 0, fy)
  q.addColorStop(0, '#ffcf6a')
  q.addColorStop(1, '#f0782a')
  g.fillStyle = q
  g.fillRect(x, y, w, h)
  // the leaf
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.translate(-open * w * 1.02, 0)
  g.fillStyle = '#c3cbd0'
  g.fillRect(x, y, w, h - 5)
  g.fillStyle = '#aab4ba'
  g.fillRect(x + w * 0.08, y + h * 0.05, w * 0.84, h * 0.86)
  g.fillStyle = '#c3cbd0'
  g.fillRect(x + w * 0.11, y + h * 0.07, w * 0.78, h * 0.82)
  g.fillStyle = '#5f6a72'
  g.font = `800 ${Math.round(w * 0.2)}px 'Big Shoulders Stencil', sans-serif`
  g.textAlign = 'center'
  g.fillText('3740', x + w / 2, y + h * 0.23)
  // a lion with a ring in its mouth, screwed on
  const kx = x + w / 2
  const ky = y + h * 0.46
  const r = w * 0.15
  disc(g, kx, ky, r * 1.5, INK)
  for (let i = 0; i < 12; i++) disc(g, kx + Math.cos(i * 0.5236) * r * 1.13, ky + Math.sin(i * 0.5236) * r * 1.13, r * 0.33, i % 2 ? '#b9741c' : '#d8932a')
  disc(g, kx, ky, r, '#f2b632')
  for (const s of [-1, 1]) disc(g, kx + s * r * 0.4, ky - r * 0.18, r * 0.14, INK)
  shape(g, `M${kx - r * 0.24} ${ky + r * 0.1}H${kx + r * 0.24}L${kx} ${ky + r * 0.38}z`, INK, 1)
  const sw = calm ? 0 : Math.sin(t * 1.2) * 0.04
  g.save()
  g.translate(kx, ky + r * 0.52)
  g.rotate(sw)
  line(g, INK, r * 0.44, () => g.arc(0, r * 0.7, r * 0.72, 0, Math.PI * 2))
  line(g, '#f2b632', r * 0.24, () => g.arc(0, r * 0.7, r * 0.72, 0, Math.PI * 2))
  g.restore()
  g.restore()
  // light under the door
  g.fillStyle = `rgb(255 176 70 / ${mix(0.55, 0.9, open)})`
  g.beginPath()
  g.moveTo(x, fy - 4)
  g.lineTo(x + w, fy - 4)
  g.lineTo(x + w * 1.16, fy + 26)
  g.lineTo(x - w * 0.16, fy + 26)
  g.fill()
  // the cardboard gate: two towers and a beam, held with tape
  const tw = w * 0.3
  for (const s of [-1, 1]) {
    const tx = s < 0 ? x - 14 - tw : x + w + 14
    shape(g, `M${tx} ${fy}V${y - 6}H${tx - 5}V${y - 30}H${tx + tw * 0.22}V${y - 18}H${tx + tw * 0.39}V${y - 30}H${tx + tw * 0.61}V${y - 18}H${tx + tw * 0.78}V${y - 30}H${tx + tw + 5}V${y - 6}H${tx + tw}V${fy}z`, '#2459bb', 6)
    for (let i = 0; i < 4; i++) rosette(g, tx + tw / 2, y + h * (0.12 + i * 0.235), tw * 0.27, '#fff3d2', '#e9a92e')
    line(g, '#e9a92e', 5, () => { g.moveTo(tx + 5, y + 10); g.lineTo(tx + 5, fy - 6); g.moveTo(tx + tw - 5, y + 10); g.lineTo(tx + tw - 5, fy - 6) })
  }
  shape(g, `M${x - 20} ${y - 6}V${y - 62}Q${x + w / 2} ${y - 104} ${x + w + 20} ${y - 62}V${y - 6}z`, '#e9a92e', 6)
  shape(g, `M${x - 8} ${y - 15}V${y - 55}Q${x + w / 2} ${y - 90} ${x + w + 8} ${y - 55}V${y - 15}z`, '#14335f', 3)
  for (let i = 0; i < 5; i++) rosette(g, x + w * (0.1 + i * 0.2), y - 38 - (2 - Math.abs(i - 2)) * 4, w * 0.072, '#fff3d2', '#c8372d')
  g.save()
  g.fillStyle = 'rgb(233 222 180 / 0.92)'
  for (const [a, b, r2] of [[x - 14 - tw * 0.1, y + h * 0.3, -0.3], [x + w + 14 + tw * 0.86, y + h * 0.58, 0.25], [x + w + 8, y - 60, 0.7]]) {
    g.save()
    g.translate(a, b)
    g.rotate(r2)
    g.fillRect(-tw * 0.34, -8, tw * 0.68, 16)
    g.restore()
  }
  g.restore()
  // the strip light of any corridor
  g.fillStyle = INK
  const lw = Math.min(260, W * 0.4)
  g.fillRect(W / 2 - lw / 2 - 4, 0, lw + 8, 15)
  g.fillStyle = '#f7fff8'
  g.fillRect(W / 2 - lw / 2, 0, lw, 10)
}
