// SCP-529: the corridor of a lower level, the visitor's hand and the lunch box.
type G = CanvasRenderingContext2D
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }

/** The wall and the floor. `floor` is where they meet. */
export function corridor(c: HTMLCanvasElement, W: number, H: number, floor: number, dpr: number): void {
  c.width = Math.max(1, W * dpr)
  c.height = Math.max(1, H * dpr)
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const phone = W < 820
  g.fillStyle = '#f2c95c'
  g.fillRect(0, 0, W, H)
  // the lower part of the wall wears a darker, washable paint
  const dado = floor - (phone ? 96 : 168)
  g.fillStyle = '#e2a93c'
  g.fillRect(0, dado, W, floor - dado)
  g.fillStyle = '#fff2cf'
  g.fillRect(0, dado - 5, W, 5)
  // warm light from a lamp above her
  const l = g.createRadialGradient(W * 0.6, H * 0.2, 0, W * 0.6, H * 0.2, Math.max(W, H) * 0.62)
  l.addColorStop(0, 'rgb(255 247 214 / 0.8)')
  l.addColorStop(0.45, 'rgb(255 236 170 / 0.26)')
  l.addColorStop(1, 'rgb(150 82 10 / 0.24)')
  g.fillStyle = l
  g.fillRect(0, 0, W, floor)
  // skirting, then cream linoleum with flecks
  g.fillStyle = '#7b4a24'
  g.fillRect(0, floor - (phone ? 13 : 20), W, phone ? 13 : 20)
  g.fillStyle = '#9b6232'
  g.fillRect(0, floor - (phone ? 13 : 20), W, 4)
  const f = g.createLinearGradient(0, floor, 0, H)
  f.addColorStop(0, '#d9c79f')
  f.addColorStop(0.2, '#ecdfc0')
  f.addColorStop(1, '#dfcda4')
  g.fillStyle = f
  g.fillRect(0, floor, W, H - floor)
  for (let i = 0; i < W * (H - floor) / 420; i++) {
    const y = floor + rnd(i + 900) * (H - floor)
    const k = (y - floor) / (H - floor)
    g.fillStyle = ['rgb(140 98 52 / 0.26)', 'rgb(255 252 236 / 0.6)', 'rgb(176 128 70 / 0.24)'][i % 3]
    g.fillRect(rnd(i) * W, y, mix(3, 9, k), mix(1, 3, k))
  }
  // two seams run away from us
  g.strokeStyle = 'rgb(120 82 40 / 0.35)'
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(W * 0.3, floor)
  g.lineTo(W * 0.08, H)
  g.moveTo(W * 0.86, floor)
  g.lineTo(W * 1.02, H)
  g.stroke()
  g.fillStyle = 'rgb(70 36 8 / 0.2)'
  g.fillRect(0, floor, W, 5)
}

export interface Hand { /** 0 to 1: how much of the scratch is there. */ mark: number; /** Seconds, and how fast it goes. */ t: number; go: number; cheese: boolean; calm: boolean; /** Where the arm comes from, in degrees: 126 from above, more from the side. */ from: number }
const SKIN = '#b87a52', LINE = '#7a4629'
/** A right hand seen from its back, coming down from the upper right. The finger pads are at 0, 0. */
export function drawHand(g: G, x: number, y: number, u: number, h: Hand): void {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.rotate((h.from * Math.PI) / 180)
  g.lineCap = g.lineJoin = 'round'
  // the sleeve of a wool jumper, all the way out of the picture
  g.fillStyle = '#a63f2c'
  g.beginPath()
  g.moveTo(-150, -34)
  g.quadraticCurveTo(-420, -52, -1500, -70)
  g.lineTo(-1500, 66)
  g.quadraticCurveTo(-420, 50, -150, 32)
  g.fill()
  g.fillStyle = 'rgb(255 190 150 / 0.16)'
  g.beginPath()
  g.moveTo(-150, 8)
  g.quadraticCurveTo(-420, 22, -1500, 34)
  g.lineTo(-1500, 66)
  g.quadraticCurveTo(-420, 50, -150, 32)
  g.fill()
  // forearm and palm
  const palm = () => {
    g.beginPath()
    g.moveTo(-170, -23)
    g.quadraticCurveTo(-122, -21, -104, -30)
    g.quadraticCurveTo(-78, -40, -46, -35)
    g.lineTo(-40, 32)
    g.quadraticCurveTo(-78, 38, -104, 27)
    g.quadraticCurveTo(-124, 20, -170, 21)
    g.closePath()
  }
  const stick = (p: number[], r: number) => {
    for (const [c, w] of [[LINE, r * 2 + 4], [SKIN, r * 2]] as const) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.moveTo(p[0], p[1])
      g.quadraticCurveTo(p[2], p[3], p[4], p[5])
      g.stroke()
    }
  }
  if (h.cheese) slice(g, 14, -10, 1, 0.5)
  stick([-92, -26, -70, -56, -40, -52], 10.5) // thumb
  g.strokeStyle = LINE
  g.lineWidth = 4
  palm()
  g.stroke()
  g.fillStyle = SKIN
  g.fill()
  const F = [[-25, 0, -30], [-8, 9, -10], [9, 4, 9], [25, -11, 29]]
  F.forEach(([y0, tip, y1], i) => {
    const w = h.calm ? 0 : Math.sin(h.t * 7 + i * 0.8) * 2.4 * Math.min(1, h.go)
    stick([-52, y0, -26, y0 * 1.12, tip + w, y1], i === 3 ? 8 : 9.3)
  })
  // the palm runs into the fingers, with a knuckle over each
  g.fillStyle = SKIN
  g.beginPath()
  g.ellipse(-58, -1, 21, 32, 0, 0, 7)
  g.fill()
  g.strokeStyle = 'rgb(122 70 41 / 0.55)'
  g.lineWidth = 2
  g.beginPath()
  F.forEach(([y0]) => { g.moveTo(-49, y0 - 5); g.quadraticCurveTo(-45, y0, -49, y0 + 5) })
  g.stroke()
  // nails
  g.fillStyle = '#e8b896'
  F.forEach(([, tip, y1], i) => { g.beginPath(); g.ellipse(tip + 2, y1, 5.5, i === 3 ? 4.2 : 5, 0, 0, 7); g.fill() })
  g.fillStyle = 'rgb(255 222 188 / 0.2)'
  g.beginPath()
  g.ellipse(-84, 13, 40, 11, 0.06, 0, 7)
  g.fill()
  if (h.mark > 0) {
    // three thin lines, the kind any cat leaves
    g.strokeStyle = '#ffd2bd'
    g.lineWidth = 2.6
    g.beginPath()
    for (let i = 0; i < 3; i++) g.moveTo(-104 + i * 3, -13 + i * 11), g.quadraticCurveTo(-90, -10 + i * 11, -104 + i * 3 + 38 * h.mark, -7 + i * 11)
    g.stroke()
  }
  // the ribbed cuff
  g.fillStyle = '#c0533c'
  g.beginPath()
  g.roundRect(-182, -37, 42, 73, 9)
  g.fill()
  g.strokeStyle = 'rgb(90 24 14 / 0.4)'
  g.lineWidth = 2
  g.beginPath()
  for (let i = -28; i < 34; i += 9) g.moveTo(-178, i), g.lineTo(-145, i)
  g.stroke()
  g.restore()
}

/** One slice of cheese lying flat. `left` goes down as it is eaten. */
export function slice(g: G, x: number, y: number, left = 1, rot = 0, k = 1): void {
  if (left <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.rotate(rot)
  g.fillStyle = '#c97a14'
  g.beginPath()
  g.roundRect(-24, -13, 48 * left, 30, 4)
  g.fill()
  g.fillStyle = '#ffb52e'
  g.beginPath()
  g.roundRect(-24, -17, 48 * left, 30, 4)
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = '#e08f17'
  for (const [a, b, r] of [[-12, -7, 5], [4, 3, 6.5], [16, -9, 4], [-15, 7, 3]]) { g.beginPath(); g.ellipse(a, b, r, r * 0.8, 0, 0, 7); g.fill() }
  g.restore()
  g.restore()
}

/** A tin lunch box on the floor. `lid` 1 is open, 0 shut. x, y: the middle of its foot. */
export function lunch(g: G, x: number, y: number, k: number, slices: number, lid: number): void {
  g.save()
  g.translate(x, y)
  g.scale(k, k)
  g.fillStyle = 'rgb(40 22 10 / 0.3)'
  g.beginPath()
  g.ellipse(4, 0, 98, 11, 0, 0, 7)
  g.fill()
  // the lid stands behind, or lies on top
  const h = mix(-9, -74, lid)
  g.fillStyle = lid > 0.5 ? '#1c5558' : '#2f7f80'
  g.beginPath()
  g.moveTo(-84, -48)
  g.lineTo(-84 + lid * 7, -48 + h)
  g.quadraticCurveTo(-82 + lid * 7, -56 + h, -72 + lid * 7, -56 + h)
  g.lineTo(72 - lid * 7, -56 + h)
  g.quadraticCurveTo(82 - lid * 7, -56 + h, 84 - lid * 7, -48 + h)
  g.lineTo(84, -48)
  g.fill()
  if (lid > 0.3) {
    g.fillStyle = '#143f42'
    g.fillRect(-84, -60, 168, 16)
    // waxed paper, half a sandwich and the cheese
    g.fillStyle = '#fdf6e4'
    g.beginPath()
    g.moveTo(-78, -40)
    g.lineTo(-70, -68)
    g.lineTo(-46, -60)
    g.lineTo(-20, -70)
    g.lineTo(10, -61)
    g.lineTo(44, -70)
    g.lineTo(76, -42)
    g.fill()
    g.fillStyle = '#d99f58'
    g.beginPath()
    g.moveTo(-66, -44)
    g.lineTo(-44, -84)
    g.quadraticCurveTo(-38, -90, -32, -84)
    g.lineTo(-10, -44)
    g.fill()
    g.fillStyle = '#fbe6bd'
    g.beginPath()
    g.moveTo(-58, -46)
    g.lineTo(-38, -80)
    g.lineTo(-18, -46)
    g.fill()
    for (let i = 0; i < slices; i++) slice(g, 34 + i * 3, -58 - i * 9, 1, -0.08 + i * 0.05)
  }
  g.fillStyle = '#2f7f80'
  g.beginPath()
  g.roundRect(-86, -48, 172, 48, [3, 3, 11, 11])
  g.fill()
  g.fillStyle = '#4fa3a0'
  g.fillRect(-86, -48, 172, 6)
  g.fillStyle = '#f4ead0'
  g.beginPath()
  g.roundRect(-13, -50, 26, 17, 3)
  g.fill()
  g.restore()
}
