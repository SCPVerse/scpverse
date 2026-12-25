// SCP-458: Cida behind the counter and the three at table three. Cut paper with soft light and no outline, one drawing for all.
import type { Who } from './scp458-lines'
type G = CanvasRenderingContext2D
const TAU = Math.PI * 2
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); g.fill() }
const path = (g: G, c: string, d: string) => { g.fillStyle = c; g.fill(new Path2D(d)) }
const line = (g: G, c: string, w: number, d: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)) }

export type Mood = 'rest' | 'say' | 'smile' | 'laugh' | 'caught' | 'sure' | 'soft' | 'look' | 'wow'
/** brow: down to up. lid: eyes closed to open. mouth: corners. open: the jaw. tilt, bob. */
interface Face { brow: number; lid: number; mouth: number; open: number; tilt: number; bob: number; red: number }
const FACE: Record<Mood, Face> = {
  rest: { brow: 0, lid: 1, mouth: 0.35, open: 0, tilt: 0, bob: 0, red: 0.2 },
  say: { brow: 0.35, lid: 1, mouth: 0.4, open: 0.2, tilt: 0.03, bob: 0, red: 0.2 },
  smile: { brow: 0.3, lid: 0.82, mouth: 0.95, open: 0, tilt: 0.05, bob: 0, red: 0.45 },
  laugh: { brow: 0.7, lid: 0, mouth: 1, open: 0.8, tilt: -0.07, bob: 1, red: 0.6 },
  caught: { brow: 0.95, lid: 1.15, mouth: -0.35, open: 0, tilt: 0, bob: 0, red: 1 },
  sure: { brow: -0.6, lid: 0.72, mouth: -0.15, open: 0, tilt: -0.05, bob: 0, red: 0.15 },
  soft: { brow: 0.55, lid: 0.55, mouth: 0.7, open: 0, tilt: 0.08, bob: 0, red: 0.5 },
  look: { brow: 0.2, lid: 0.9, mouth: 0.25, open: 0, tilt: 0.02, bob: 0, red: 0.2 },
  wow: { brow: 1, lid: 1.15, mouth: 0.5, open: 0.45, tilt: 0, bob: 0, red: 0.4 },
}
const SKIN: Record<Who, [string, string, string]> = { cida: ['#b06f47', '#8e5232', '#c9875c'], dalva: ['#744528', '#58311b', '#8d5a37'], ivo: ['#f0c3a0', '#d79a76', '#fbd8bb'], nestor: ['#d59a6c', '#b27547', '#e7b387'] }

export class Person {
  f: Face = { ...FACE.rest }
  mood: Mood = 'rest'
  look: [number, number] = [0, 0.4]
  talking = false
  /** 0: hands on the table. 1: hands on the box in front. */
  hold = 0
  holdTo = 0
  private eye: [number, number] = [0, 0.4]
  private jaw = 0
  private t: number
  constructor(public who: Who, public calm: boolean) { this.t = who.length * 3.7 }
  be(m: Mood) { this.mood = m }
  step(dt: number) {
    this.t += dt
    const e = this.calm ? 1 : 1 - Math.exp(-dt * 10)
    const to = FACE[this.mood]
    for (const k in to) this.f[k as keyof Face] += (to[k as keyof Face] - this.f[k as keyof Face]) * e
    this.eye[0] += (this.look[0] - this.eye[0]) * e
    this.eye[1] += (this.look[1] - this.eye[1]) * e
    this.hold += (this.holdTo - this.hold) * e
    const j = this.talking ? 0.22 + 0.55 * Math.abs(Math.sin(this.t * 8.5) * Math.sin(this.t * 3.1 + 1)) : 0
    this.jaw += (j - this.jaw) * (this.calm ? 0.5 : 0.45)
  }
  /** x, y: the middle of the face. u: one unit is a hundredth and a bit of a head. Box: where the hands go, from there. */
  draw(g: G, x: number, y: number, u: number, box: { w: number; y: number }, part: 'all' | 'body' | 'arms' = 'all') {
    const { f, t } = this
    const [skin, shade, lit] = SKIN[this.who]
    const breath = this.calm ? 0 : Math.sin(t * 1.5) * 1.6
    const bob = this.calm ? 0 : Math.abs(Math.sin(t * 9)) * 7 * f.bob
    g.save()
    g.translate(x, y)
    g.scale(u, u)
    const cloth = { cida: ['#c93f2d', '#a53022'], dalva: ['#f6f4ec', '#d8d6ca'], ivo: ['#3e5566', '#2c3f4e'], nestor: ['#dba43a', '#b9832a'] }[this.who]
    if (part !== 'arms') this.body(g, cloth, [skin, shade, lit], breath, bob)
    if (part !== 'body') this.arms(g, cloth, [skin, shade], u, box)
    g.restore()
  }
  private body(g: G, cloth: string[], [skin, shade, lit]: string[], breath: number, bob: number) {
    const { f, t } = this
    path(g, cloth[1], `M-128 330Q-138 ${150 + breath} -92 ${108 + breath}Q-58 92 -34 86H34Q58 92 92 ${108 + breath}Q138 ${150 + breath} 128 330z`)
    path(g, cloth[0], `M-118 330Q-128 ${152 + breath} -86 ${112 + breath}Q-56 94 -34 88H34Q50 92 72 ${102 + breath}Q104 ${150 + breath} 100 330z`)
    path(g, shade, 'M-30 44H30V88Q0 122 -30 88z')
    if (this.who === 'cida') {
      path(g, '#fffaf0', 'M-34 90Q0 132 34 90L46 96Q40 128 58 150V330H-58V150Q-40 128 -46 96z'); path(g, '#e8e0cf', 'M58 150V330H34V160z')
      path(g, '#2f6b3c', 'M-34 178h38v18h-38z'); line(g, '#fffaf0', 2.5, 'M-28 187h26')
    } else if (this.who === 'dalva') {
      path(g, '#2f7a58', 'M-32 88Q0 126 32 88L22 330H-22z'); path(g, '#e6e4d8', 'M-34 86L-60 128L-20 210L-14 330H-34zM34 86L60 128L20 210L14 330H34z'); line(g, '#c2bfb0', 3, 'M52 196h34v28')
    } else if (this.who === 'ivo') {
      path(g, '#2c3f4e', 'M-34 86L-10 122L-46 134zM34 86L10 122L46 134z'); line(g, '#2c3f4e', 3, 'M0 124V330'); path(g, '#e2b93b', 'M40 158l12 -6 12 6v14q-4 12 -12 16q-8 -4 -12 -16z')
    } else {
      path(g, '#4d6a86', 'M-34 86Q0 124 34 86L40 110Q0 150 -40 110z'); path(g, '#b9832a', 'M-74 108h22l8 120h-30zM74 108h-22l-8 120h30z'); path(g, '#dba43a', 'M-52 196H52V330H-52z'); line(g, '#b9832a', 3, 'M-30 216h60v34h-60z'); oval(g, '#f3e2b6', -58, 204, 6); oval(g, '#f3e2b6', 58, 204, 6)
    }
    // the head
    g.save()
    g.translate(0, -bob + breath * 0.5)
    g.rotate(f.tilt + (this.calm ? 0 : Math.sin(t * 0.7) * 0.012))
    const back = { cida: '#241812', dalva: '#2a211f', ivo: '#a5532a', nestor: '#e8e4da' }[this.who]
    if (this.who === 'cida') { oval(g, back, 0, -20, 62, 60); path(g, '#e9f2ea', 'M-66 -8Q-72 -84 0 -88Q72 -84 66 -8Q0 -44 -66 -8z') }
    if (this.who === 'dalva') { for (const [a, b, r] of [[-52, -24, 30], [-42, -58, 32], [0, -76, 36], [42, -58, 32], [52, -24, 30], [-56, 8, 22], [56, 8, 22]]) oval(g, back, a, b, r); for (const [a, b] of [[-30, -78], [-22, -86], [-12, -90]]) line(g, '#a9a19a', 4, `M${a} ${b}q-10 10 -12 26`) }
    if (this.who === 'ivo') oval(g, back, 0, -24, 57, 50)
    for (const q of [-1, 1]) { oval(g, shade, q * 53, 6, 11, 16); oval(g, skin, q * 52, 5, 9, 13) }
    path(g, shade, 'M-52 -20Q-54 40 -26 62Q0 78 26 62Q54 40 52 -20Q48 -66 0 -66Q-48 -66 -52 -20z')
    path(g, skin, 'M-52 -20Q-54 38 -28 58Q-4 72 18 58Q46 40 47 -20Q44 -64 -2 -65Q-48 -66 -52 -20z')
    oval(g, lit, -20, -36, 24, 14, -0.4)
    g.globalAlpha = 0.15 + 0.35 * f.red
    const red = this.who === 'dalva' ? '#a83a26' : '#d6402a'
    oval(g, red, -31, 22, 15, 10); oval(g, red, 31, 22, 15, 10)
    g.globalAlpha = 1
    if (this.who === 'ivo') path(g, '#a5532a', 'M-52 -6Q-56 46 -30 68Q0 88 30 68Q56 46 52 -6Q46 24 30 26Q0 12 -30 26Q-46 24 -52 -6z')
    const hair = { cida: 'M-50 -22Q-42 -56 0 -58Q42 -56 50 -22Q28 -42 0 -42Q-28 -42 -50 -22z', dalva: 'M-54 -14Q-54 -66 0 -68Q54 -66 54 -14Q42 -44 8 -46Q-34 -46 -54 -14z', ivo: 'M-54 -16Q-60 -74 -6 -78Q58 -80 54 -14Q46 -40 22 -42Q-10 -28 -40 -42Q-50 -34 -54 -16z', nestor: 'M-54 0Q-64 -30 -48 -46Q-44 -24 -47 0zM54 0Q64 -30 48 -46Q44 -24 47 0z' }[this.who]
    path(g, back, hair)
    if (this.who === 'cida') { line(g, '#c9dccd', 2, 'M-58 -26L-26 -82M-36 -36L6 -86M-10 -42L40 -76M22 -42L60 -50M58 -26L26 -82M36 -36L-6 -86M10 -42L-40 -76M-22 -42L-60 -50'); line(g, '#ffffff', 7, 'M-64 -12Q0 -48 64 -12'); for (const q of [-1, 1]) oval(g, '#ffcf4a', q * 54, 27, 6.5) }
    // the eyes
    const ex = this.eye[0] * 5
    const ey = this.eye[1] * 4
    const wink = !this.calm && Math.sin(t * 0.83) > 0.992 ? 0.05 : 1
    const lid = Math.max(0, f.lid) * wink
    for (const q of [-1, 1]) {
      if (lid < 0.16) line(g, '#2a1a14', 5, `M${q * 21 - 9} -5q9 ${f.mouth > 0 ? -9 : 5} 18 0`)
      else { oval(g, '#fffaf2', q * 21, -5, 12, 11.5 * Math.min(1.1, lid)); oval(g, '#2a1a14', q * 21 + ex, -5 + ey * 0.8, 6.8, 7.6 * Math.min(1, lid)); oval(g, '#fff', q * 21 + ex - 2, -8 + ey * 0.8, 2) ; if (lid < 0.95) path(g, skin, `M${q * 21 - 14} -20h28v${(1 - lid) * 20 + 3}q-14 -6 -28 0z`) }
      const by = -23 - f.brow * 7
      line(g, this.who === 'nestor' ? '#f4f0e6' : back, 6, `M${q * 32} ${by + 3 + f.brow * 2}Q${q * 22} ${by - 4} ${q * 11} ${by + (f.brow < 0 ? -f.brow * 9 : -f.brow * 3)}`)
    }
    if (this.who === 'dalva') { for (const q of [-1, 1]) { g.strokeStyle = '#e2b93b'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(q * 21, -4, 17, 16, 0, 0, TAU); g.stroke() } line(g, '#e2b93b', 3.5, 'M-5 -6q5 -4 10 0M-38 -6l-12 -3M38 -6l12 -3') }
    path(g, shade, 'M-3 0Q-14 20 -8 23Q0 28 9 22Q11 18 5 8z'); path(g, lit, 'M-3 2Q-9 18 -6 20Q0 23 5 19z')
    // the mouth
    const o = Math.max(f.open, this.jaw * 0.75)
    const w = 19 + f.mouth * 5 - o * 3
    const c = f.mouth * 9
    if (o > 0.06) {
      path(g, '#5a1c18', `M${-w} ${38 - c * 0.35}Q0 ${40 + c * 0.3} ${w} ${38 - c * 0.35}Q${w * 0.8} ${42 + o * 27} 0 ${43 + o * 28}Q${-w * 0.8} ${42 + o * 27} ${-w} ${38 - c * 0.35}z`)
      if (f.mouth > 0.2) path(g, '#fffaf2', `M${-w * 0.8} ${39 - c * 0.2}Q0 ${41 + c * 0.3} ${w * 0.8} ${39 - c * 0.2}Q0 ${46 + c * 0.4} ${-w * 0.8} ${39 - c * 0.2}z`)
      if (o > 0.3) oval(g, '#d6604a', 0, 41 + o * 23, w * 0.5, o * 7)
    } else line(g, '#5a241c', 5, `M${-w} ${40 - c * 0.5}Q0 ${40 + c} ${w} ${40 - c * 0.5}`)
    if (this.who === 'nestor') path(g, '#f4f0e6', `M0 27Q-12 22 -34 ${38 - c * 0.3}Q-18 ${40 - c * 0.2} 0 35Q18 ${40 - c * 0.2} 34 ${38 - c * 0.3}Q12 22 0 27z`)
    g.restore()
  }
  /** From the shoulders to whatever they hold. */
  private arms(g: G, cloth: string[], [skin, shade]: string[], u: number, box: { w: number; y: number }) {
    const hx = 78 + (box.w / 2 / u - 78) * this.hold
    const hy = box.y / u + (1 - this.hold) * 14
    for (const q of [-1, 1]) {
      const sx = q * 104
      line(g, cloth[1], 52, `M${sx} 156Q${q * Math.max(142, hx + 44)} ${(156 + hy) / 2 + 34} ${q * hx} ${hy}`)
      line(g, cloth[0], 42, `M${sx - 5} 154Q${q * Math.max(140, hx + 42) - 5} ${(156 + hy) / 2 + 32} ${q * hx - 3} ${hy}`)
    }
    for (const q of [-1, 1]) this.hand(g, q * hx, hy, q, this.who === 'cida' ? ['#f2f6ee', '#cfd9cc'] : [skin, shade])
  }
  private hand(g: G, x: number, y: number, q: number, [a, b]: string[]) {
    oval(g, b, x - q * 6, y + 5, 25, 20)
    oval(g, a, x - q * 6, y + 2, 23, 18)
    for (let i = 0; i < 4; i++) { oval(g, b, x - q * (22 - i * 3), y + 13 - i * 8, 15, 5.6, q * (0.1 - i * 0.05)); oval(g, a, x - q * (22 - i * 3), y + 11.500 - i * 8, 14, 5, q * (0.1 - i * 0.05)) }
  }
}

/** The visitor's hands, coming from below. x, y: the middle of the box front. half: half the width between the thumbs. */
export function mine(g: G, x: number, y: number, half: number, k: number, u: number) {
  if (k <= 0.01) return
  g.save()
  g.translate(x, y + (1 - k) * 240 * u)
  for (const q of [-1, 1]) {
    g.save()
    g.translate(q * half, 0)
    g.scale(q * u, u)
    // sleeve, wrist, palm under the box and the thumb over its edge
    path(g, '#27563a', 'M22 78Q60 60 100 92L178 330H40z'); path(g, '#2f6b3c', 'M22 78Q50 66 84 88L150 330H40z')
    path(g, '#b9794f', 'M-14 -4Q34 -26 58 8Q82 44 92 92Q58 112 22 94Q-2 54 -22 34Q-32 12 -14 -4z')
    path(g, '#cf8f63', 'M-14 -4Q30 -24 52 10Q74 46 80 90Q54 104 26 90Q4 52 -18 32Q-30 12 -14 -4z')
    path(g, '#b9794f', 'M30 8Q4 -34 -40 -38Q-58 -36 -54 -22Q-24 -12 -4 24z'); path(g, '#dba077', 'M28 2Q4 -36 -40 -40Q-56 -38 -52 -26Q-22 -16 0 18z'); path(g, '#f0c3a4', 'M-52 -30Q-50 -38 -38 -38Q-30 -36 -30 -30Q-42 -24 -52 -30z')
    g.restore()
  }
  g.restore()
}
