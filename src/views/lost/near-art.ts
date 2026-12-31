// The ground of /logo-ali: a dry plain in the afternoon, a post, and the gatehouse of Site-207 with nobody in it. Drawn once.
type G = CanvasRenderingContext2D
export interface Spots { wide: boolean; low: number; gy: number; k: number; post: number; top: number; gap: number; plate: number; home: number; seat: number; house: number; hk: number; note: [number, number, number] }

/** Where everything stands. `low` is where the words at the top end. */
export function spots(W: number, H: number, low: number): Spots {
  const wide = W >= 900
  const gy = H - (wide ? 104 : 92)
  const gap = wide ? 58 : 47
  // the signs hang over his head: whatever is left over them decides how tall he is
  const room = gy - (wide ? 40 : low + 12) - gap * 3
  const k = Math.max(0.6, Math.min(wide ? 1.2 : 0.95, room / 214))
  const hk = wide ? k / 1.2 : k * 0.86
  const post = Math.round(wide ? W * 0.6 : W * 0.5)
  const house = Math.round(wide ? Math.min(W - 150 * hk, W * 0.86) : W - 74 * hk)
  const edge = house - 118 * hk
  return { wide, low, gy, k, post, top: gy - 214 * k - gap * 3, gap, plate: wide ? 196 : Math.min(150, W * 0.36), home: wide ? post - 128 * k : Math.max(44, W * 0.17), seat: edge - 34 * k, house, hk, note: [house - (hk < 0.75 ? 112 : 100) * hk, gy - 87 * hk, Math.max(108, 128 * hk)] }
}

const poly = (g: G, c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.closePath(); g.fill() }
const rect = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }

export function ground(g: G, W: number, H: number, at: Spots, site: string): void {
  const { gy } = at
  const far = gy - (at.wide ? 96 : 64)
  rect(g, '#f7cf9b', 0, 0, W, H)
  rect(g, '#f3bd84', 0, far - (at.wide ? 150 : 90), W, H)
  // the sun, low, behind the post
  g.fillStyle = '#ffe9bd'
  g.beginPath(); g.arc(at.post, far - 20, at.wide ? 210 : 120, 0, 7); g.fill()
  // tables of rock, then the plain
  const mesa = (x: number, w: number, h: number, c: string) => poly(g, c, x, far + 2, x + w * 0.09, far - h * 0.55, x + w * 0.15, far - h, x + w * 0.8, far - h, x + w * 0.87, far - h * 0.5, x + w, far + 2)
  mesa(W * 0.02, W * 0.2, 62, '#dd9767')
  mesa(W * 0.7, W * 0.36, 84, '#dd9767')
  mesa(W * 0.16, W * 0.13, 38, '#cf8258')
  rect(g, '#c4724c', 0, far, W, H)
  // more of the same, far away: other posts, other signs
  for (const [x, s] of at.wide ? [[0.08, 0.5], [0.33, 0.34], [0.72, 0.4]] : [[0.1, 0.36], [0.72, 0.3]]) {
    const [px, py] = [W * x, far + 12 * s]
    rect(g, '#7b4a33', px - 2 * s, py - 70 * s, 4 * s, 72 * s)
    ;[-1, 1, -1].forEach((d, i) => poly(g, ['#a8382b', '#3c4f86', '#2f6b52'][i], px - 10 * s * d, py - (66 - i * 17) * s, px + 26 * s * d, py - (66 - i * 17) * s, px + 36 * s * d, py - (59.500 - i * 17) * s, px + 26 * s * d, py - (53 - i * 17) * s, px - 10 * s * d, py - (53 - i * 17) * s))
  }
  // the track: it comes from one side and goes to the other
  poly(g, '#8d4a38', 0, gy - 16, W, gy - 16, W, H, 0, H)
  poly(g, '#79392f', 0, gy + (at.wide ? 34 : 26), W, gy + (at.wide ? 26 : 20), W, H, 0, H)
  g.fillStyle = '#a45c45'
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < W / 9; i++) { g.beginPath(); g.ellipse(rnd() * W, gy - 12 + rnd() * 40, 1 + rnd() * 3.5, 0.8 + rnd() * 1.2, 0, 0, 7); g.fill() }
  // footprints of a whole staff, round and round the gatehouse and off to every side
  g.fillStyle = 'rgba(60,24,22,.42)'
  for (let i = 0; i < (at.wide ? 46 : 20); i++) {
    const x = at.house - 210 * at.hk + i * (at.wide ? 15 : 13) * (0.9 + rnd() * 0.2)
    g.save(); g.translate(x, gy + 13 + Math.sin(i * 0.55) * 9 + (i % 2) * 5); g.rotate(0.2 * Math.sin(i)); g.beginPath(); g.ellipse(0, 0, 4.5, 1.9, 0, 0, 7); g.fill(); g.restore()
  }
  house(g, at, site)
  // the post
  const t = at.top - 16
  g.fillStyle = 'rgba(60,24,22,.28)'
  g.beginPath(); g.ellipse(at.post + 14, gy + 1, 44, 5, 0, 0, 7); g.fill()
  rect(g, '#5a3527', at.post - 7, t, 14, gy - t, 3)
  rect(g, '#744935', at.post - 7, t, 5, gy - t, 3)
  for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(at.post - 14 + i * 7, gy + 1, 7, 4 + (i % 2) * 2, 0, 0, 7); g.fillStyle = i % 2 ? '#8a5a48' : '#6b3f33'; g.fill() }
}

function house(g: G, at: Spots, site: string): void {
  g.save()
  g.translate(at.house, at.gy)
  g.scale(at.hk, at.hk)
  g.fillStyle = 'rgba(60,24,22,.3)'
  g.beginPath(); g.ellipse(4, 3, 142, 8, 0, 0, 7); g.fill()
  rect(g, '#f2e4c6', -115, -184, 230, 185)
  rect(g, '#dfcba4', 84, -184, 31, 185)
  rect(g, '#b9a37d', -115, -12, 230, 13)
  // the door was left open
  rect(g, '#2b1d2c', 44, -150, 52, 150)
  poly(g, '#3f6a58', 96, -150, 122, -142, 122, 8, 96, 0)
  g.fillStyle = '#e8c15c'; g.beginPath(); g.arc(116, -70, 3, 0, 7); g.fill()
  // the window: a lamp still on, a chair pushed back, a mug on the counter
  rect(g, '#2f4a3f', -104, -168, 132, 76, 2)
  rect(g, '#33253a', -98, -162, 120, 64)
  poly(g, 'rgba(255,214,122,.3)', -44, -146, -22, -146, 6, -98, -80, -98)
  rect(g, '#1c1420', -34.5, -162, 3, 12)
  poly(g, '#e8c15c', -46, -146, -20, -146, -27, -154, -39, -154)
  rect(g, '#6d5a78', -88, -132, 24, 34, 4)
  rect(g, '#4d3d57', -83, -127, 14, 20, 2)
  rect(g, '#f4eddd', -8, -114, 13, 16, 2)
  g.strokeStyle = '#f4eddd'; g.lineWidth = 2.6
  g.beginPath(); g.arc(7, -106, 4.500, -1.4, 1.4); g.stroke()
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.8
  for (const x of [-4, 1]) { g.beginPath(); g.moveTo(x, -118); g.bezierCurveTo(x - 5, -124, x + 5, -129, x, -136); g.stroke() }
  rect(g, '#c9a566', -110, -98, 144, 8, 2)
  // the roof and the name
  poly(g, '#2f4a3f', -134, -184, 134, -184, 122, -200, -122, -200)
  rect(g, '#26241f', -112, -226, 144, 34, 3)
  g.fillStyle = '#fff3dc'
  g.font = '800 25px Archivo, sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(site, -40, -208)
  // weeds have had time to grow
  g.strokeStyle = '#5d7a3c'; g.lineWidth = 3; g.lineCap = 'round'
  for (const [x, h] of [[-118, 20], [-110, 13], [34, 15], [100, 24], [109, 16], [118, 22]]) for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + s * 2, -h * 0.6, x + s * 8, -h); g.stroke() }
  g.restore()
}
