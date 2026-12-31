// SCP-066: what it gives, and the things on the table.
import { type G, mix, oval, path, poly, type Pt, rnd, shade } from './brush'
import { through, trace } from './yarn'

// ------------------------------------------------------------------ what it gives
/** A chocolate cupcake, 100 wide, foot at 0. bites 0..3 have been taken; flame 0..1; lean is the breath on it. */
export function cupcake(g: G, bites: number, flame: number, lean: number, t: number, smoke = 0) {
  g.save()
  if (bites) {
    // each bite is a round one, and it takes the top first
    const at: [number, number, number][] = [[36, -84, 27], [-32, -80, 30], [4, -50, 26]]
    for (const [x, y, r] of at.slice(0, bites)) for (const [a, b] of [[0, 0], [r * 0.62, -r * 0.5], [-r * 0.58, -r * 0.52]]) {
      g.beginPath()
      g.rect(-90, -190, 180, 200)
      g.moveTo(x + a + r * 0.72, y + b)
      g.arc(x + a, y + b, r * 0.72, 0, Math.PI * 2, true)
      g.clip('evenodd')
    }
  }
  path(g, 'M-38 -46H38L29 0Q0 5 -29 0z', '#e9dcc3')
  for (let i = -4; i <= 4; i++) path(g, `M${i * 8.4} -45L${i * 6.5} 1`, null, i % 2 ? '#c5b08a' : '#d6c4a0', 2.6)
  path(g, 'M-44 -46Q-48 -58 -34 -62H34Q48 -58 44 -46Q22 -38 0 -40Q-22 -38 -44 -46z', '#6b3a22')
  path(g, 'M-40 -56Q-46 -74 -26 -78Q-28 -92 -8 -94Q0 -108 12 -96Q30 -94 28 -78Q46 -72 40 -56Q22 -47 0 -49Q-22 -47 -40 -56z', '#4a2415')
  path(g, 'M-33 -62Q-12 -54 30 -64M-22 -77Q-2 -70 22 -79M-6 -92Q2 -89 10 -93', null, '#7a4630', 4.5)
  path(g, 'M-30 -70Q-26 -76 -18 -76M-16 -88Q-12 -91 -6 -91', null, '#a8745a', 3)
  for (let i = 0; i < 9; i++) path(g, `M${-26 + rnd(i) * 52} ${-60 - rnd(i + 20) * 26}l${3 * (rnd(i + 3) - 0.5)} 4`, null, ['#d8a03c', '#96c8dc', '#d9758f'][i % 3], 3)
  g.restore()
  if (bites) {
    for (let i = 0; i < bites * 5; i++) oval(g, i % 2 ? '#6b3a22' : '#4a2415', (rnd(i + 60) - 0.5) * 130, 3 + rnd(i + 80) * 9, 1.6 + rnd(i) * 1.8)
    return
  }
  path(g, 'M-4.500 -98H4.500V-136H-4.500z', '#96c8dc')
  path(g, 'M-4.500 -106L4.500 -114M-4.500 -120L4.500 -128', null, '#fff8ea', 4)
  path(g, 'M0 -136V-142', null, '#3a2418', 2)
  if (flame > 0.02) {
    const w = Math.sin(t * 5) * 1.2 + lean * 15
    g.globalAlpha *= flame
    const q = g.createRadialGradient(w * 0.5, -154, 0, 0, -150, 62)
    q.addColorStop(0, 'rgb(255 214 120 / 0.55)')
    q.addColorStop(1, 'rgb(255 200 90 / 0)')
    g.fillStyle = q
    g.fillRect(-70, -216, 140, 130)
    path(g, `M0 -140C-9 -142 -9 -154 ${w * 0.6 - 2} -161C${w * 0.8} -165 ${w} -168 ${w} -${172 - Math.abs(lean) * 9}C${w + 3} -162 9 -154 7 -146Q5 -140 0 -140z`, '#f29b2e')
    path(g, `M0 -141C-5 -143 -4 -151 ${w * 0.5} -${160 - Math.abs(lean) * 6}C${w * 0.5 + 3} -152 5 -146 0 -141z`, '#ffe9a6')
    g.globalAlpha /= flame
  }
  if (smoke > 0) {
    g.globalAlpha *= smoke * 0.6
    path(g, `M0 -144C-9 -156 9 -166 ${Math.sin(t * 2) * 5} -180S${-8 + Math.sin(t * 1.6) * 6} -204 4 -${212 + (1 - smoke) * 26}`, null, '#8c8276', 3.4)
    g.globalAlpha /= smoke * 0.6
  }
}
/** A small calico kitten, about 150 high, foot at 0. */
export interface Cat { hx: number; hy: number; blink: number; tail: number; paw: number; px: number; py: number; stretch: number; happy: number; breath: number }
const FURS = { w: '#fbf4e6', wd: '#dccdb2', o: '#e0934a', od: '#b96c2a', k: '#3c3238', kd: '#231c22', p: '#eba49c' }
export function kitten(g: G, c: Cat) {
  const F = FURS
  g.save()
  g.scale(1 - c.stretch * 0.08, 1 + c.stretch * 0.13)
  // the tail, with its own opinion
  const t = c.tail
  const tl = through([[38, -14], [66, -8], [82 + t * 5, -30], [76 + t * 16, -62 - Math.abs(t) * 3]], 9)
  g.lineCap = g.lineJoin = 'round'
  for (const [col, w] of [[F.od, 17], [F.o, 14]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl), g.stroke()
  for (const [col, w] of [[F.kd, 17], [F.k, 14]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl.slice(18)), g.stroke()
  // sitting: haunches, belly, back
  const b = c.breath * 1.4
  path(g, `M-36 -4C-${54 + b} -20 -${47 + b} -58 -27 -84H27C${47 + b} -58 ${54 + b} -20 36 -4Q0 6 -36 -4z`, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(`M-36 -4C-${54 + b} -20 -${47 + b} -58 -27 -84H27C${47 + b} -58 ${54 + b} -20 36 -4Q0 6 -36 -4z`))
  path(g, 'M20 -96C10 -70 22 -48 38 -40C56 -30 60 -60 60 -90z', F.o)
  path(g, 'M-64 -34C-44 -46 -32 -32 -34 -12C-36 4 -60 6 -64 -6z', F.k)
  path(g, 'M26 -26C40 -34 58 -24 56 -4H30C22 -8 20 -20 26 -26z', F.k)
  path(g, 'M30 -84l5 7M36 -74l6 6M34 -62l7 5', null, F.od, 2.6)
  g.restore()
  path(g, 'M-31 -5Q-42 -20 -28 -34M31 -5Q42 -20 28 -34', null, F.wd, 2.4)
  // hind toes
  for (const s of [-1, 1]) path(g, `M${s * 22} -9Q${s * 45} -12 ${s * 44} 0Q${s * 34} 5 ${s * 20} 1z`, s > 0 ? F.k : F.w, s > 0 ? F.kd : F.wd, 2)
  // front legs; one of them may be busy
  const leg = (s: number, up: number) => {
    const [x0, y0] = [s * 11, -52]
    let [x1, y1] = [s * 12, -4]
    if (up > 0) {
      const d = Math.hypot(c.px - x0, c.py - y0) || 1
      const r = Math.min(62, d)
      ;[x1, y1] = [mix(x1, x0 + ((c.px - x0) / d) * r, up), mix(y1, y0 + ((c.py - y0) / d) * r, up)]
    }
    const m: Pt = [(x0 + x1) / 2 + up * s * 7, (y0 + y1) / 2 + up * 5]
    const p = through([[x0, y0], m, [x1, y1]], 7)
    for (const [col, w] of [[F.wd, 21], [F.w, 17]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, p), g.stroke()
    const a = up > 0.1 ? Math.atan2(y1 - m[1], x1 - m[0]) - Math.PI / 2 : 0
    g.save()
    g.translate(x1, y1)
    g.rotate(a)
    oval(g, F.wd, 0, 0, 12.6, 9.4)
    oval(g, F.w, 0, -0.6, 11, 8)
    path(g, 'M-3.500 1.500V7M3.500 1.500V7', null, F.wd, 2)
    g.restore()
  }
  leg(-1, 0)
  if (c.paw < 0.05) leg(1, 0)
  // the bib
  path(g, 'M-24 -80Q0 -50 24 -80L16 -58L9 -64L2 -50L-6 -63L-14 -56z', F.w)
  // head
  g.translate(c.hx * 5, -104 + c.hy * 4 - c.happy * 2)
  g.rotate(c.hx * 0.09)
  const ear = (s: number, col: string, dc: string) => {
    path(g, `M${s * 42} -12C${s * 50} -34 ${s * 47} -56 ${s * 40} -60C${s * 30} -56 ${s * 17} -42 ${s * 10} -32z`, col, dc, 2)
    path(g, `M${s * 38} -22C${s * 42} -36 ${s * 41} -46 ${s * 38} -49C${s * 32} -46 ${s * 25} -38 ${s * 21} -32z`, F.p)
  }
  ear(-1, F.o, F.od)
  ear(1, F.k, F.kd)
  const skull = 'M0 -40C30 -42 50 -24 50 0C50 10 54 14 47 20C38 36 20 40 0 40S-38 36 -47 20C-54 14 -50 10 -50 0C-50 -24 -30 -42 0 -40z'
  path(g, skull, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(skull))
  path(g, 'M-60 -50H-3C-7 -30 -13 -20 -13 -7C-16 9 -38 13 -60 5z', F.o)
  path(g, 'M60 -50H10C9 -30 15 -18 17 -5C22 11 42 15 60 5z', F.k)
  path(g, 'M-34 -40l3 9M-25 -43l2 10M-46 -4l8 2M-46 4l8 0', null, F.od, 3)
  g.restore()
  const [ex, ey] = [c.hx * 6, c.hy * 4]
  for (const s of [-1, 1]) {
    const x = s * 21 + ex
    const y = 0 + ey
    const o = Math.max(0.06, 1 - c.blink) * (1 - c.happy * 0.94)
    if (o < 0.12) {
      path(g, c.happy > 0.5 ? `M${x - 10} ${y + 3}Q${x} ${y - 8} ${x + 10} ${y + 3}` : `M${x - 10} ${y}Q${x} ${y + 5} ${x + 10} ${y}`, null, s > 0 ? '#120d11' : '#7a4517', 3.6)
      continue
    }
    oval(g, s > 0 ? '#171015' : '#6d3c14', x, y, 13.4, 14 * o + 1)
    g.save()
    g.beginPath()
    g.ellipse(x, y, 11.6, 12.4 * o, 0, 0, 7)
    g.clip()
    g.fillStyle = '#9cc26a'
    g.fillRect(x - 14, y - 14, 28, 28)
    oval(g, '#c9de93', x, y + 8, 10, 8)
    oval(g, '#17130f', x + c.hx * 4, y + c.hy * 4, 7, 9)
    oval(g, '#fff', x + c.hx * 4 - 3.4, y + c.hy * 4 - 4, 3)
    oval(g, 'rgb(255 255 255 / 0.7)', x + c.hx * 4 + 3, y + c.hy * 4 + 4, 1.4)
    g.restore()
  }
  g.translate(c.hx * 8, c.hy * 5)
  oval(g, '#fffaf0', -7.500, 20, 10, 8)
  oval(g, '#fffaf0', 7.500, 20, 10, 8)
  path(g, 'M-5.500 11H5.500L0 17z', F.p, '#c97b74', 1.4)
  path(g, 'M0 17V21M0 21Q-6 27 -12 22M0 21Q6 27 12 22', null, '#8f6a58', 2)
  path(g, 'M-20 18L-46 13M-20 22L-46 24M20 18L46 13M20 22L46 24', null, 'rgb(150 128 104 / 0.75)', 1.4)
  g.restore()
  if (c.paw >= 0.05) {
    g.save()
    g.scale(1 - c.stretch * 0.08, 1 + c.stretch * 0.13)
    leg(1, c.paw)
    g.restore()
  }
}
/** The same one, asleep in a ring. About 130 wide, foot at 0. */
export function curled(g: G, breath: number, ear = 0) {
  const F = FURS
  const b = breath * 2
  const body = `M-64 -26C-66 -${62 + b} -26 -${78 + b} 10 -${74 + b}C50 -${71 + b} 70 -48 66 -24C62 0 30 4 0 4C-34 4 -62 0 -64 -26z`
  path(g, body, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(body))
  path(g, 'M-8 -90C-20 -60 6 -50 28 -54C50 -58 54 -80 50 -96z', F.o)
  path(g, 'M80 -64C48 -62 40 -34 56 -20C66 -10 84 -8 84 -20z', F.k)
  path(g, 'M10 -72l4 9M20 -71l3 9M30 -68l2 8', null, F.od, 3)
  g.restore()
  const tl = through([[62, -20], [48, 0], [10, 3], [-26, -4]], 9)
  g.lineCap = 'round'
  for (const [col, w] of [[F.od, 20], [F.o, 16]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl), g.stroke()
  for (const [col, w] of [[F.kd, 20], [F.k, 16]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl.slice(20)), g.stroke()
  g.save()
  g.translate(-34, -28)
  g.rotate(-0.22)
  g.scale(0.68, 0.68)
  const e = ear * 5
  path(g, `M-42 -10C-50 -30 -${48 + e} -50 -40 -55C-30 -50 -18 -40 -10 -30z`, F.o, F.od, 2)
  path(g, `M42 -10C50 -30 ${48 + e} -50 40 -55C30 -50 18 -40 10 -30z`, F.k, F.kd, 2)
  const sk = 'M0 -38C30 -40 50 -24 50 0C50 26 26 38 0 38S-50 26 -50 0C-50 -24 -30 -40 0 -38z'
  path(g, sk, F.w, F.wd, 2.4)
  g.save()
  g.clip(new Path2D(sk))
  path(g, 'M-60 -50H-3C-7 -30 -13 -20 -13 -7C-16 9 -38 13 -60 5z', F.o)
  path(g, 'M60 -50H10C9 -30 15 -18 17 -5C22 11 42 15 60 5z', F.k)
  g.restore()
  path(g, 'M-32 4Q-22 12 -12 4', null, '#7a4517', 4)
  path(g, 'M12 4Q22 12 32 4', null, '#120d11', 4)
  path(g, 'M-5 13H5L0 19z', F.p)
  path(g, 'M0 19Q-6 26 -11 21M0 19Q6 26 11 21', null, '#8f6a58', 2.4)
  g.restore()
  oval(g, F.wd, -14, -3, 14, 7.500)
  oval(g, F.w, -14, -4, 12.500, 6)
}
/** A kite of the size of a stamp, middle at 0. */
export function kite(g: G, r: number, t: number, c = '#d9543a') {
  poly(g, c, [[0, -r], [r * 0.72, 0], [0, r], [-r * 0.72, 0]])
  poly(g, '#f3cd78', [[0, -r], [r * 0.72, 0], [0, 0]])
  poly(g, '#96c8dc', [[0, r], [-r * 0.72, 0], [0, 0]])
  path(g, `M0 ${-r}V${r}M${-r * 0.72} 0H${r * 0.72}`, null, '#6b3a22', Math.max(1, r * 0.05))
  // and the edge of a stamp
  g.strokeStyle = '#fff8ea'
  g.setLineDash([r * 0.1, r * 0.08])
  g.lineWidth = r * 0.09
  trace(g, [[0, -r], [r * 0.72, 0], [0, r], [-r * 0.72, 0], [0, -r]])
  g.stroke()
  g.setLineDash([])
  const tail = through([[0, r], [Math.sin(t * 2.2) * r * 0.4, r * 1.5], [Math.sin(t * 2.2 + 1) * r * 0.5, r * 2], [Math.sin(t * 2.2 + 2) * r * 0.6, r * 2.6]], 6)
  g.strokeStyle = '#6b3a22'
  g.lineWidth = Math.max(1, r * 0.05)
  trace(g, tail)
  g.stroke()
  for (const i of [6, 12, 17]) {
    const [x, y] = tail[i]
    path(g, `M${x} ${y}l${-r * 0.2} ${-r * 0.13}v${r * 0.26}zM${x} ${y}l${r * 0.2} ${-r * 0.13}v${r * 0.26}z`, i % 2 ? '#7a4aa0' : '#d8a03c')
  }
}
/** A knitted hat for one finger. The brim is at 0, `w` wide. */
export function hat(g: G, w: number) {
  const s = w / 60
  g.save()
  g.scale(s, s)
  path(g, 'M-28 -6C-28 -44 -14 -56 0 -56S28 -44 28 -6z', '#1f8f8c', '#105756', 2)
  for (let j = 0; j < 4; j++) for (let i = -3; i <= 3; i++) {
    const y = -14 - j * 10
    const x = i * (8 - j * 1.1)
    path(g, `M${x - 3} ${y - 4}L${x} ${y}L${x + 3} ${y - 4}`, null, j === 1 ? '#f3cd78' : '#5bc0bb', 2.4)
  }
  path(g, 'M-31 -9H31Q34 -9 34 -4T31 2H-31Q-34 2 -34 -4T-31 -9z', '#f3e2bd', '#b89a5c', 1.6)
  for (let i = -5; i <= 5; i++) path(g, `M${i * 5.600} -8V1`, null, '#cdb27c', 1.6)
  for (let i = 0; i < 16; i++) path(g, `M0 -60L${Math.cos(i * 0.4) * 11} ${-60 + Math.sin(i * 0.4) * 11}`, null, i % 2 ? '#d9543a' : '#f08a6a', 3)
  g.restore()
}
/** Cutting shears, seen from above. The rings are at 0, the points at -L. open 0..1. */
export function scissors(g: G, L: number, open: number, flat = '') {
  const s = L / 200
  g.save()
  g.scale(s, s)
  const a = open * 0.2
  if (flat) {
    // one colour: their shadow, or the place cut for them
    for (const m of [-1, 1]) {
      g.save()
      g.translate(0, -78)
      g.scale(m, 1)
      g.rotate(0.02 + a)
      path(g, 'M-3 -122C9 -100 13 -50 10 8L18 26C32 32 40 46 36 62C32 78 12 80 5 66C-2 52 2 40 6 30L-8 6z', flat)
      g.restore()
    }
    g.restore()
    return
  }
  for (const m of [-1, 1]) {
    g.save()
    g.translate(0, -78)
    g.scale(m, 1)
    g.rotate(a)
    path(g, 'M-3 -122C9 -100 12 -50 9 8L-8 6C-9 -40 -7 -90 -3 -122z', m > 0 ? '#cfd3d2' : '#aeb4b4', '#5f6668', 2)
    path(g, 'M-2 -112C-5 -80 -6 -40 -5 0', null, '#f6f8f7', 2.4)
    path(g, 'M-6 2L9 6C10 16 16 22 22 28L8 34C2 26 -4 16 -6 2z', '#2e3440', '#1a1e27', 2)
    g.fillStyle = '#2e3440'
    g.beginPath()
    g.ellipse(20, 52, 21, 29, -0.24, 0, Math.PI * 2)
    g.ellipse(20, 53, 11.500, 19, -0.24, 0, Math.PI * 2, true)
    g.fill('evenodd')
    path(g, 'M6 40C10 28 22 24 30 30', null, '#5a6478', 3.4)
    g.restore()
  }
  oval(g, '#6d7476', 0, -78, 6.500)
  oval(g, '#e6eae8', -1, -79.500, 4)
  path(g, 'M-3 -80.500L2 -77.500', null, '#6d7476', 1.8)
  g.restore()
}
/** The drawer of the table, from above: green felt with a place cut for each tool. */
export function drawer(g: G, x: number, y: number, w: number, h: number, L: number, lit: number, tall: boolean): Pt {
  g.fillStyle = 'rgb(58 30 12 / 0.35)'
  g.fillRect(x - 6, y - 7, w + 12, 10)
  g.fillStyle = '#b98a4d'
  g.beginPath()
  g.roundRect(x, y, w, h + 30, 6)
  g.fill()
  g.fillStyle = '#d8ac6c'
  g.fillRect(x + 4, y + 3, w - 8, 5)
  g.fillStyle = '#2f6b52'
  g.fillRect(x + 13, y + 13, w - 26, h + 20)
  g.fillStyle = 'rgb(8 30 20 / 0.45)'
  g.fillRect(x + 13, y + 13, w - 26, 9)
  g.fillRect(x + 13, y + 13, 7, h)
  g.fillStyle = 'rgb(190 228 206 / 0.15)'
  for (let i = 0; i < 90; i++) g.fillRect(x + 16 + rnd(i + 7) * (w - 34), y + 24 + rnd(i + 200) * h, 2.2, 1)
  // a tuning fork that lives here, and a reel of thread
  const my = y + 13 + (h - 13) / 2 + 3
  const place: Pt = tall ? [x + w * 0.5 + L * 0.42, my] : [x + w * 0.6 + L * 0.5, my]
  if (!tall || w > 330) {
    const fx = x + 32
    path(g, `M${fx} ${my}H${fx + 34}M${fx + 34} ${my}Q${fx + 34} ${my - 9} ${fx + 46} ${my - 9}H${fx + (tall || w < 420 ? 58 : 104)}M${fx + 34} ${my}Q${fx + 34} ${my + 9} ${fx + 46} ${my + 9}H${fx + (tall || w < 420 ? 58 : 104)}`, null, '#123a2b', 11)
    path(g, `M${fx} ${my}H${fx + 34}M${fx + 34} ${my}Q${fx + 34} ${my - 9} ${fx + 46} ${my - 9}H${fx + (tall || w < 420 ? 58 : 104)}M${fx + 34} ${my}Q${fx + 34} ${my + 9} ${fx + 46} ${my + 9}H${fx + (tall || w < 420 ? 58 : 104)}`, null, '#c9cfce', 5.500)
  }
  g.save()
  g.translate(...place)
  g.rotate(-Math.PI / 2)
  if (lit > 0) {
    g.save()
    g.shadowColor = `rgb(255 232 166 / ${lit})`
    g.shadowBlur = 26
    scissors(g, L * 1.05, 0, '#123a2b')
    g.restore()
  }
  scissors(g, L * 1.05, 0, '#123a2b')
  g.restore()
  return place
}
/** A wind-up clock for the table, r across. left is 0..17 minutes. */
export function clock(g: G, r: number, left: number, spin = 0) {
  for (const s of [-1, 1]) path(g, `M${s * r * 0.5} ${r * 0.8}L${s * r * 0.72} ${r * 1.16}`, null, '#6b4a1e', r * 0.14)
  for (const s of [-1, 1]) oval(g, '#c08a2e', s * r * 0.52, -r * 0.92, r * 0.3, r * 0.22, s * 0.6)
  path(g, `M0 ${-r}V${-r * 1.2}`, null, '#6b4a1e', r * 0.1)
  oval(g, '#8f6312', 0, 0, r * 1.04)
  oval(g, '#d8a03c', 0, -r * 0.02, r)
  oval(g, '#fff8e6', 0, 0, r * 0.84)
  // what is left of the seventeen minutes, as a slice
  const a = (left / 60) * Math.PI * 2
  g.fillStyle = '#c9b0de'
  g.beginPath()
  g.moveTo(0, 0)
  g.arc(0, 0, r * 0.74, -Math.PI / 2, -Math.PI / 2 + a)
  g.fill()
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * Math.PI * 2
    path(g, `M${Math.cos(q) * r * 0.66} ${Math.sin(q) * r * 0.66}L${Math.cos(q) * r * 0.77} ${Math.sin(q) * r * 0.77}`, null, '#4a2c12', i % 3 ? r * 0.04 : r * 0.085)
  }
  const q = -Math.PI / 2 + a + spin
  path(g, `M0 0L${Math.cos(q) * r * 0.62} ${Math.sin(q) * r * 0.62}`, null, '#33204a', r * 0.085)
  oval(g, '#33204a', 0, 0, r * 0.1)
}
/** The tray of polished steel under the scissors. */
export function tray(g: G, x: number, y: number, w: number, h: number) {
  shade(g, x + w / 2 + 6, y + h - 4, w * 0.6, h * 0.24 + 12, 0.34)
  g.fillStyle = '#8b9496'
  g.beginPath()
  g.roundRect(x, y, w, h, 16)
  g.fill()
  const q = g.createLinearGradient(x, y, x + w, y + h)
  q.addColorStop(0, '#dfe5e4')
  q.addColorStop(0.42, '#b8c1c1')
  q.addColorStop(0.55, '#d5dcdb')
  q.addColorStop(1, '#a3adae')
  g.fillStyle = q
  g.beginPath()
  g.roundRect(x + 3, y + 2, w - 6, h - 7, 14)
  g.fill()
  g.strokeStyle = 'rgb(70 80 84 / 0.4)'
  g.lineWidth = 1.6
  g.beginPath()
  g.roundRect(x + 11, y + 10, w - 22, h - 23, 9)
  g.stroke()
}
