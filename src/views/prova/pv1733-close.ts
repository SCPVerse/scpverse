// SCP-1733: the only time the camera comes near. In 044 nobody plays, and a reporter goes up into the stand to ask
// people what they dreamt. Drawn from t alone, like the rest.
import { clamp, ease, hash, lerp, mix, type G } from './pv1733-folk'
import type { Hit, Show } from './pv1733-show'

/** Who is talking, from when to when: the same seconds as the words (pv1733-words.ts). */
export const TALK: [number, number, 'press' | 'nora' | 'lia'][] = [[35, 38.4, 'press'], [39, 45.4, 'nora'], [46, 48, 'lia'], [48.8, 54.6, 'nora'], [55.4, 57.4, 'press'], [58, 59.2, 'nora'], [59.6, 61.6, 'nora']]
const dot = (g: G, x: number, y: number, a: number, b = a, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill() }
const speak = (who: string, t: number) => { const on = TALK.some(([a, b, w]) => w === who && t >= a && t <= b); return on ? clamp(0.32 + 0.42 * Math.sin(t * 13.1) + 0.3 * Math.sin(t * 7.7 + 1)) : 0 }

interface Face { skin: string; deep: string; brow: string; iris: string; lip: string; old: boolean; glasses: boolean }
function face(g: G, F: Face, x: number, y: number, r: number, lx: number, ly: number, mouth: number, blink: number, sad: number) {
  g.fillStyle = F.deep
  dot(g, x - r * 0.84 - lx * r * 0.16, y + r * 0.12, r * 0.14, r * 0.24); dot(g, x + r * 0.84 - lx * r * 0.16, y + r * 0.12, r * 0.14, r * 0.24)
  g.fillStyle = F.skin
  g.beginPath()
  g.moveTo(x - r * 0.84, y - r * 0.25)
  g.bezierCurveTo(x - r * 0.88, y + r * 0.62, x - r * 0.52, y + r * 1.08, x, y + r * 1.1)
  g.bezierCurveTo(x + r * 0.52, y + r * 1.08, x + r * 0.88, y + r * 0.62, x + r * 0.84, y - r * 0.25)
  g.bezierCurveTo(x + r * 0.8, y - r * 1.15, x - r * 0.8, y - r * 1.15, x - r * 0.84, y - r * 0.25)
  g.fill()
  const cx = x + lx * r * 0.2, cy = y + ly * r * 0.14
  // the side away from the light
  g.save(); g.clip()
  g.fillStyle = 'rgb(90 30 40 / 0.13)'; g.beginPath(); g.ellipse(x + r * 0.95, y + r * 0.2, r * 0.7, r * 1.5, 0.1, 0, 7); g.fill()
  g.fillStyle = 'rgb(226 84 78 / 0.2)'; dot(g, cx - r * 0.45, cy + r * 0.36, r * 0.2, r * 0.14); dot(g, cx + r * 0.45, cy + r * 0.36, r * 0.2, r * 0.14)
  g.restore()
  const gap = r * 0.34, ey = cy - r * 0.02
  g.lineCap = 'round'; g.lineJoin = 'round'
  for (const s of [-1, 1]) {
    const ex = cx + s * gap
    const h = r * 0.115 * (1 - blink)
    if (h > r * 0.02) {
      g.fillStyle = '#fdf8f0'; g.beginPath(); g.ellipse(ex, ey, r * 0.17, h, 0, 0, 7); g.fill()
      g.save(); g.clip()
      g.fillStyle = F.iris; dot(g, ex + lx * r * 0.075, ey + ly * r * 0.05, r * 0.092)
      g.fillStyle = '#160f14'; dot(g, ex + lx * r * 0.075, ey + ly * r * 0.05, r * 0.05)
      g.fillStyle = '#fff'; dot(g, ex + lx * r * 0.075 - r * 0.03, ey + ly * r * 0.05 - r * 0.035, r * 0.02)
      g.restore()
    }
    g.strokeStyle = '#2b1820'; g.lineWidth = r * 0.034
    g.beginPath(); g.moveTo(ex - r * 0.18, ey + r * 0.01); g.quadraticCurveTo(ex, ey - h * 1.5 - r * 0.012 + blink * r * 0.1, ex + r * 0.18, ey + r * 0.01); g.stroke()
    g.strokeStyle = F.brow; g.lineWidth = r * 0.062
    g.beginPath(); g.moveTo(ex - s * r * 0.17, ey - r * (0.25 + sad * 0.09)); g.quadraticCurveTo(ex + s * r * 0.02, ey - r * 0.32, ex + s * r * 0.2, ey - r * (0.25 - sad * 0.05)); g.stroke()
    if (F.old) {
      g.strokeStyle = F.deep; g.lineWidth = r * 0.02
      g.beginPath(); g.arc(ex, ey + r * 0.1, r * 0.17, 0.5, 2.5); g.stroke()
      for (const q of [-0.05, 0.03]) { g.beginPath(); g.moveTo(ex + s * r * 0.23, ey + q * r); g.lineTo(ex + s * r * 0.32, ey + q * r * 1.9); g.stroke() }
      g.beginPath(); g.moveTo(cx + s * r * 0.17, cy + r * 0.3); g.quadraticCurveTo(cx + s * r * 0.36, cy + r * 0.46, cx + s * r * 0.33, cy + r * 0.66); g.stroke()
    }
    if (F.glasses) { g.strokeStyle = '#2456b8'; g.lineWidth = r * 0.045; g.beginPath(); g.ellipse(ex, ey + r * 0.03, r * 0.265, r * 0.235, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(ex + s * r * 0.26, ey); g.lineTo(x + s * r * 0.85, ey - r * 0.02); g.stroke(); g.fillStyle = 'rgb(255 255 255 / 0.14)'; g.beginPath(); g.ellipse(ex - r * 0.08, ey - r * 0.06, r * 0.11, r * 0.06, -0.6, 0, 7); g.fill() }
  }
  if (F.glasses) { g.strokeStyle = '#2456b8'; g.lineWidth = r * 0.045; g.beginPath(); g.moveTo(cx - gap + r * 0.26, ey); g.quadraticCurveTo(cx, ey - r * 0.08, cx + gap - r * 0.26, ey); g.stroke() }
  g.strokeStyle = F.deep; g.lineWidth = r * 0.045
  g.beginPath(); g.moveTo(cx + lx * r * 0.05 + r * 0.02, cy + r * 0.08); g.quadraticCurveTo(cx + lx * r * 0.14 + r * 0.13, cy + r * 0.34, cx + lx * r * 0.08 - r * 0.02, cy + r * 0.36); g.stroke()
  const my = cy + r * 0.63
  if (mouth > 0.08) {
    g.fillStyle = '#5b1826'; g.beginPath(); g.ellipse(cx + lx * r * 0.04, my + mouth * r * 0.05, r * (0.2 - mouth * 0.03), r * (0.03 + mouth * 0.12), 0, 0, 7); g.fill()
    g.fillStyle = '#fbf2ea'; g.beginPath(); g.ellipse(cx + lx * r * 0.04, my - r * 0.02 * mouth, r * 0.13, r * 0.03, 0, 0, 7); g.fill()
  }
  g.strokeStyle = F.lip; g.lineWidth = r * 0.055
  g.beginPath(); g.ellipse(cx + lx * r * 0.04, my + mouth * r * 0.05, r * (0.205 - mouth * 0.03), Math.max(0.5, r * (0.02 + mouth * 0.12)), 0, sad > 0.5 && mouth < 0.08 ? Math.PI : 0, sad > 0.5 && mouth < 0.08 ? Math.PI * 2 : mouth > 0.08 ? 7 : Math.PI); g.stroke()
}

const NORA: Face = { skin: '#e3ad84', deep: '#b97a58', brow: '#cfc6ba', iris: '#5b4636', lip: '#b8584f', old: true, glasses: true }
const LIA: Face = { skin: '#d79c70', deep: '#a96b48', brow: '#2a1712', iris: '#3d2418', lip: '#b14a4e', old: false, glasses: false }

export function close(g: G, s: Show, t: number, px: number) {
  void px
  const bg = g.createLinearGradient(0, 0, 0, 900)
  bg.addColorStop(0, '#16203f'); bg.addColorStop(1, '#33457a')
  g.fillStyle = bg; g.fillRect(-10, -10, 1620, 920)
  // the rest of the stand, out of focus
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(i / 12), x = (i % 12) * 150 - 40 + (row % 2) * 70 + hash(i, 50) * 40, y = 90 + row * 150 + Math.sin(t * 0.5 + i) * 4
    const c = ['#3566c4', '#cfc8b6', '#6b738a', '#357a60', '#74478a', '#85553a', '#2b3350'][Math.floor(hash(i, 51) * 7)], sk = ['#c49a7a', '#a77754', '#7f5a42', '#d8b394'][Math.floor(hash(i, 52) * 4)]
    const soft = (cx: number, cy: number, r: number, col: string, a: number) => { const q = g.createRadialGradient(cx, cy, r * 0.35, cx, cy, r); q.addColorStop(0, col); q.addColorStop(1, `${col}00`); g.globalAlpha = a; g.fillStyle = q; g.fillRect(cx - r, cy - r, r * 2, r * 2) }
    soft(x, y + 105, 96, mix(c, '#1b2647', 0.42 - row * 0.05), 0.95)
    soft(x, y, 54, mix(sk, '#1b2647', 0.42 - row * 0.05), 1)
  }
  g.globalAlpha = 1
  const zoom = 1 + 0.07 * ease((t - 47) / 8)
  g.save()
  g.translate(720, 430); g.scale(zoom, zoom); g.translate(-720, -430)
  const breath = Math.sin(t * 1.5) * 3
  const blink = (k: number) => { const q = (t + k) % 3.7; return q < 0.16 ? Math.sin((q / 0.16) * Math.PI) : 0 }
  const toLia = ease((t - 45.6) / 0.5) * ease((48.8 - t) / 0.5)
  const down = ease((t - 51.4) / 0.6) * ease((56 - t) / 0.6)

  // ---- Lia, a step behind her
  {
    const x = 1070, y = 372 + breath * 0.8, r = 134
    const lx = lerp(-0.6, -0.95, ease((t - 49) / 0.8)), ly = 0.1 + down * 0.4
    g.fillStyle = '#1f110d'; g.beginPath(); g.ellipse(x + 8, y - 16, r * 1.02, r * 1.16, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(x - r * 0.9, y - 20, r * 1.76, r * 1.24, 46); g.fill()
    g.fillStyle = '#a96b48'; g.fillRect(x - 48, y + 98, 96, 110)
    g.fillStyle = '#e5325c'; g.beginPath(); g.moveTo(x - 60, y + 168); g.quadraticCurveTo(x - 260, y + 210, x - 292, y + 620); g.lineTo(x + 330, y + 620); g.quadraticCurveTo(x + 290, y + 214, x + 60, y + 168); g.quadraticCurveTo(x, y + 226, x - 60, y + 168); g.fill()
    g.fillStyle = '#b91f47'; g.beginPath(); g.moveTo(x - 64, y + 160); g.lineTo(x - 104, y + 262); g.lineTo(x - 6, y + 238); g.lineTo(x + 92, y + 262); g.lineTo(x + 62, y + 160); g.quadraticCurveTo(x, y + 226, x - 64, y + 160); g.fill()
    g.strokeStyle = '#b91f47'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 4, y + 240); g.lineTo(x - 2, y + 620); g.stroke()
    g.fillStyle = '#ffd9df'; for (let i = 0; i < 3; i++) dot(g, x + 18, y + 300 + i * 78, 9)
    face(g, LIA, x, y, r, lx, ly, speak('lia', t), blink(1.3), 0.5 + down * 0.5)
    g.fillStyle = '#2f1a14'
    g.beginPath(); g.moveTo(x - 118, y + 6); g.bezierCurveTo(x - 140, y - 190, x + 130, y - 206, x + 122, y + 10); g.bezierCurveTo(x + 104, y - 78, x + 40, y - 96, x - 34, y - 108); g.bezierCurveTo(x - 74, y - 88, x - 104, y - 52, x - 118, y + 6); g.fill()
    g.strokeStyle = '#4a2c20'; g.lineWidth = 5; for (const k of [0, 26, 52]) { g.beginPath(); g.moveTo(x - 34, y - 112); g.quadraticCurveTo(x + 40 + k * 0.6, y - 140 + k * 0.4, x + 104, y - 50 + k * 0.2); g.stroke() }
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#2f1a14' : '#3f251b'; dot(g, x + 122 + (i % 2) * 12 - i * 3, y + 96 + i * 40, 31, 28, i % 2 ? 0.5 : -0.5) }
    g.fillStyle = '#ffd9df'; dot(g, x + 104, y + 376, 20, 13)
  }
  // ---- Nora
  {
    const x = 640, y = 400 + breath, r = 156
    const lx = lerp(-0.32, 0.95, toLia), ly = 0.02 + down * 0.75
    g.fillStyle = '#b97a58'; g.fillRect(x - 54, y + 112, 108, 110)
    g.fillStyle = '#ffc21f'; g.beginPath(); g.moveTo(x - 66, y + 186); g.quadraticCurveTo(x - 310, y + 226, x - 356, y + 620); g.lineTo(x + 356, y + 620); g.quadraticCurveTo(x + 316, y + 226, x + 66, y + 186); g.fill()
    g.fillStyle = '#e09f0c'; g.beginPath(); g.moveTo(x + 150, y + 250); g.quadraticCurveTo(x + 210, y + 400, x + 200, y + 620); g.lineTo(x + 356, y + 620); g.quadraticCurveTo(x + 330, y + 300, x + 150, y + 250); g.fill()
    // the scarf of the house
    g.fillStyle = '#2456b8'; g.beginPath(); g.moveTo(x - 112, y + 168); g.quadraticCurveTo(x, y + 262, x + 112, y + 168); g.quadraticCurveTo(x + 134, y + 230, x + 60, y + 262); g.quadraticCurveTo(x, y + 286, x - 66, y + 262); g.quadraticCurveTo(x - 136, y + 226, x - 112, y + 168); g.fill()
    g.save(); g.translate(x + 28, y + 244); g.rotate(0.06); g.fillRect(0, 0, 84, 290); g.fillStyle = '#fff3d0'; g.fillRect(0, 60, 84, 22); g.fillRect(0, 116, 84, 22); g.fillRect(0, 172, 84, 22); g.restore()
    const curl = (list: number[][], c: string) => { g.fillStyle = c; for (const [a, d, q] of list) dot(g, x + Math.cos(a) * r * d - lx * 14, y - r * 0.1 + Math.sin(a) * r * d, r * q) }
    curl(Array.from({ length: 13 }, (_, i) => [Math.PI * (0.9 + i * 0.1), 0.99, 0.29]), '#d9d2c8')
    face(g, NORA, x, y, r, lx, ly, speak('nora', t), blink(0), 0.35 + down * 0.6)
    curl(Array.from({ length: 11 }, (_, i) => [Math.PI * (1.0 + i * 0.1), 0.94, 0.25]), '#f4f0ea')
    curl(Array.from({ length: 7 }, (_, i) => [Math.PI * (1.16 + i * 0.113), 0.7, 0.2]), '#fffdf8')
  }
  // ---- the microphone, and the hand that asks
  {
    const q = ease((t - 34.2) / 0.6), to = speak('press', t) > 0 || TALK.some(([a, b, w]) => w === 'press' && t > a - 0.3 && t < b) ? 1 : 0
    const lia = TALK.some(([a, b, w]) => w === 'lia' && t > a - 0.5 && t < b + 0.2)
    const k = lia ? ease((t - 45.5) / 0.4) * ease((48.2 - t) / 0.4) : 0
    const x = lerp(lerp(-160, 430, q), 860, k) - to * 90, y = 740 - k * 40 + to * 26 + breath
    g.save(); g.translate(x, y); g.rotate(-0.86 + k * 0.2)
    g.fillStyle = '#20554c'; g.beginPath(); g.roundRect(-620, -62, 470, 128, 40); g.fill()
    g.fillStyle = '#c98d63'; g.beginPath(); g.roundRect(-190, -52, 124, 104, 44); g.fill()
    g.fillStyle = '#16192a'; g.beginPath(); g.roundRect(-150, -24, 236, 48, 20); g.fill()
    g.fillStyle = '#c98d63'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-158 + i * 26, -46 + (i % 2) * 2, 24, 92, 12); g.fill() }
    g.fillStyle = '#e8622c'; g.beginPath(); g.roundRect(24, -34, 52, 68, 8); g.fill()
    g.fillStyle = '#3a4056'; dot(g, 116, 0, 48, 42)
    g.strokeStyle = '#596079'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(80, i * 14); g.lineTo(156, i * 12); g.stroke() }
    g.restore()
  }
  g.restore()
  // the station's strip
  g.fillStyle = 'rgb(9 14 32 / 0.9)'; g.fillRect(64, 812, 300, 46); g.fillStyle = '#ffd27a'; g.fillRect(64, 812, 8, 46)
  g.fillStyle = '#fff'; g.font = "700 28px 'Sofia Sans Extra Condensed', sans-serif"; g.textAlign = 'left'; g.textBaseline = 'middle'
  g.fillText(s.L === 'en' ? 'IN THE STAND' : 'NA ARQUIBANCADA', 88, 837)
}
export function closeHit(s: Show, x: number, y: number): Hit[] {
  if (x > 330 && x < 900 && y > 160) return [{ k: 'per', p: s.nora }]
  if (x >= 900 && x < 1360 && y > 160) return [{ k: 'per', p: s.lia }]
  return []
}
