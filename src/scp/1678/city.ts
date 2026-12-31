// The six houses of SCP-1678, each drawn twice inside one outline: as it stands in London and as it came out one kilometre
// below. Units: the ground is y 0 and the tallest roof is y -338. The outline belongs to both, and that is the whole point.
import { rnd } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
export const SITES = [520, 980, 1470, 1960, 2430, 2900]
export const LAMP_DX = -156
export const HEAD = -166
export const TALL = 345
/** Outlines, shared by the two cities. */
export const SHAPE: number[][] = [
  [-105, 0, -105, -160, -62, -193, -62, -226, -36, -226, -36, -206, 0, -226, 105, -160, 105, 0],
  [-92, 0, -92, -204, -74, -204, -74, -276, -48, -276, -48, -316, 0, -338, 48, -316, 48, -276, 74, -276, 74, -204, 92, -204, 92, 0],
  [-122, 0, -122, -126, -134, -126, -134, -141, 0, -196, 134, -141, 134, -126, 122, -126, 122, 0],
  [-100, 0, -100, -146, -112, -146, 0, -222, 52, -187, 52, -226, 78, -226, 78, -169, 112, -146, 100, -146, 100, 0],
  [-88, 0, -88, -236, -97, -236, -97, -249, -64, -249, -64, -276, -36, -276, -36, -249, 97, -249, 97, -236, 88, -236, 88, 0],
  [-112, 0, -112, -166, -86, -212, 86, -212, 112, -166, 112, 0],
]
export const trace = (g: G, p: number[]) => {
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
}
const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}

/** Courses of brick, a little uneven. */
function bricks(g: G, x0: number, y0: number, x1: number, y1: number, base: string, joint: string, odd: string, seed = 0) {
  box(g, x0, y0, x1 - x0, y1 - y0, base)
  let r = 0
  for (let y = y1; y > y0; y -= 7, r++) {
    for (let x = x0 - (r % 2 ? 8 : 0), i = 0; x < x1; x += 16, i++) if (rnd(seed + r * 31 + i) > 0.8) box(g, Math.max(x, x0), y - 6.4, Math.min(15, x1 - Math.max(x, x0)), 5.8, odd)
    line(g, joint, 0.9, x0, y, x1, y)
  }
}
/** A sash window with an arch. Whoever holds a light to it sees the bunks. */
function sash(g: G, x: number, y: number, w: number, h: number, lit: boolean, trim: string, bunks = true) {
  g.save()
  g.beginPath()
  g.moveTo(x, y + h)
  g.lineTo(x, y + w * 0.32)
  g.quadraticCurveTo(x + w / 2, y - w * 0.18, x + w, y + w * 0.32)
  g.lineTo(x + w, y + h)
  g.closePath()
  g.strokeStyle = trim
  g.lineWidth = 5
  g.stroke()
  g.fillStyle = lit ? '#f3eaa2' : '#1c2f28'
  g.fill()
  g.clip()
  if (lit) box(g, x, y + h * 0.7, w, h * 0.3, '#dcc977')
  if (bunks) {
    const c = lit ? '#5a4a2a' : '#4e6a58'
    const n = Math.max(2, Math.round(h / 13))
    for (let i = 0; i < n; i++) {
      const by = y + h - 3 - i * ((h - 8) / n)
      box(g, x + 3, by, w - 6, 1.8, c)
      box(g, x + 4, by - 3, w - 8, 3, lit ? '#fffbe0' : '#6f8a72')
    }
    box(g, x + 3, y, 1.6, h, c)
    box(g, x + w - 4.6, y, 1.6, h, c)
  }
  line(g, trim, 1.8, x + w / 2, y, x + w / 2, y + h)
  line(g, trim, 1.8, x, y + h * 0.5, x + w, y + h * 0.5)
  g.restore()
  box(g, x - 4, y + h, w + 8, 4, trim)
}
function door(g: G, x: number, w: number, h: number, c: string, trim: string, lit: boolean) {
  box(g, x - w / 2 - 6, -h - 8, w + 12, h + 8, trim)
  box(g, x - w / 2 - 10, -h - 13, w + 20, 6, trim)
  box(g, x - w / 2, -h, w, h, c)
  box(g, x - w / 2 + 3, -h + 3, w - 6, 13, lit ? '#f3eaa2' : '#1c2f28')
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) box(g, x - w / 2 + 4 + i * (w / 2 - 2), -h + 22 + j * (h * 0.36), w / 2 - 6, h * 0.29, 'rgb(0 0 0 / 0.22)')
  g.fillStyle = '#d9b45a'
  g.beginPath()
  g.arc(x + w / 2 - 5, -h * 0.44, 1.8, 0, 7)
  g.fill()
}
/** The name over the bank. Below, the same letters, back to front. */
function sign(g: G, t: string, y: number, size: number, c: string, back: boolean) {
  g.save()
  if (back) g.scale(-1, 1)
  g.fillStyle = c
  g.font = `800 ${size}px 'Archivo', sans-serif`
  g.textAlign = 'center'
  g.fillText(t, 0, y)
  g.restore()
}

/** One kilometre below. */
export function below(g: G, i: number, lit: boolean, bank: string) {
  g.save()
  trace(g, SHAPE[i])
  g.clip()
  if (i === 0) {
    bricks(g, -110, -240, 110, 0, '#9a553a', '#6f3a28', '#b0684a')
    // slate roof
    g.fillStyle = '#5a6a6a'
    trace(g, [-110, -160, -110, -240, 110, -240, 110, -160])
    g.fill()
    for (let y = -218; y < -160; y += 8) line(g, '#46565a', 1, -110, y, 110, y)
    bricks(g, -62, -230, -36, -180, '#9a553a', '#6f3a28', '#b0684a', 5)
    box(g, -64, -226, 30, 5, '#d8c49a')
    box(g, -110, -162, 220, 7, '#d8c49a')
    box(g, -110, -86, 220, 5, '#d8c49a')
    for (const k of [-84, -16, 52]) sash(g, k, -146, 32, 48, lit, '#d8c49a')
    for (const k of [-84, -30]) sash(g, k, -70, 34, 46, lit, '#d8c49a')
    door(g, 62, 34, 62, '#2f5a48', '#d8c49a', lit)
    box(g, 38, -5, 48, 5, '#c8b88e')
  } else if (i === 1) {
    bricks(g, -95, -340, 95, 0, '#8a4a38', '#623024', '#a35c44', 3)
    for (const [x0, y] of [[-95, -204], [-76, -276], [-50, -316]]) box(g, x0, y, -x0 * 2, 7, '#cdb88a')
    g.fillStyle = '#4c6a60'
    trace(g, [-50, -316, 0, -340, 50, -316])
    g.fill()
    // eleven floors of sash windows where the glass should be
    for (let f = 0; f < 11; f++) {
      const y = -56 - f * 23.4
      const half = y > -200 ? 82 : y > -272 ? 64 : 38
      const n = Math.floor((half * 2) / 24)
      for (let k = 0; k < n; k++) sash(g, -half + (half * 2 - n * 24) / 2 + 4 + k * 24, y, 15, 15, lit, '#cdb88a', false)
      if (f % 3 === 2) box(g, -95, y + 20, 190, 3, '#cdb88a')
    }
    for (const k of [-60, -22, 60]) sash(g, k - 12, -28 - 6, 24, 26, lit, '#cdb88a')
    door(g, 24, 28, 38, '#5a2c2a', '#cdb88a', lit)
    for (const k of [-92, 88]) box(g, k, -204, 5, 204, '#cdb88a')
  } else if (i === 2) {
    bricks(g, -125, -130, 125, 0, '#b9ab88', '#94876a', '#c7ba98', 7)
    g.fillStyle = '#c9bc98'
    trace(g, [-138, -141, 0, -198, 138, -141])
    g.fill()
    g.strokeStyle = '#8f8262'
    g.lineWidth = 4
    trace(g, [-112, -145, 0, -190, 112, -145])
    g.stroke()
    box(g, -138, -143, 276, 19, '#ddd0a8')
    box(g, -138, -125, 276, 3, '#8f8262')
    sign(g, bank, -128, 17, '#3a3222', true)
    for (const k of [-70, 40]) sash(g, k, -100, 30, 70, lit, '#8f8262', false)
    door(g, 0, 40, 84, '#37503f', '#8f8262', lit)
    for (const k of [-108, -44, 44, 108]) {
      const q = g.createLinearGradient(k - 9, 0, k + 9, 0)
      q.addColorStop(0, '#978a69'); q.addColorStop(0.35, '#e9ddb8'); q.addColorStop(1, '#8a7d5e')
      g.fillStyle = q
      g.fillRect(k - 8, -116, 16, 108)
      box(g, k - 12, -122, 24, 7, '#ddd0a8')
      box(g, k - 12, -10, 24, 7, '#ddd0a8')
    }
    box(g, -138, -4, 276, 4, '#8f8262')
  } else if (i === 3) {
    // pipes, all of it: the walls stand, the roof leans, and there are taps where a mason would have put corners
    box(g, -115, -230, 230, 230, '#4a2416')
    const pipe = (x0: number, y0: number, x1: number, y1: number, w: number, hue = 0) => {
      const c = [['#7a3a1e', '#d98a56', '#f3bd8e'], ['#5f4a2c', '#b08f52', '#dcc48a'], ['#2f5c4e', '#5f9c84', '#9fd0b6']][hue]
      line(g, c[0], w, x0, y0, x1, y1)
      line(g, c[1], w * 0.62, x0, y0, x1, y1)
      line(g, c[2], w * 0.16, x0 - (x0 === x1 ? w * 0.14 : 0), y0 - (y0 === y1 ? w * 0.14 : 0), x1 - (x0 === x1 ? w * 0.14 : 0), y1 - (y0 === y1 ? w * 0.14 : 0))
    }
    for (let k = 0; k < 15; k++) pipe(-98 + k * 14, 0, -98 + k * 14, -150, 13, k % 7 === 3 ? 2 : k % 5 === 1 ? 1 : 0)
    for (let k = 0; k < 8; k++) pipe(-118 + k * 14.6, -148 - k * 9.6, 118 - k * 14.6, -148 - k * 9.6, 10, k % 4 === 2 ? 1 : 0)
    pipe(58, -160, 58, -230, 12); pipe(71, -160, 71, -230, 12, 1)
    for (const y of [-142, -78, -8]) pipe(-115, y, 115, y, 9, 1)
    for (const [a, b] of [[-70, -124], [30, -124], [-70, -60]]) {
      box(g, a - 5, b - 5, 46, 48, '#7a3a1e')
      box(g, a - 2, b - 2, 40, 42, '#f0b27c')
      sash(g, a + 3, b + 3, 30, 32, lit, '#8a4524')
    }
    door(g, 48, 32, 58, '#7c4a2c', '#e09a66', lit)
    for (const [a, b] of [[-28, -110], [84, -100], [8, -40]]) {
      line(g, '#e2b04e', 3, a - 9, b, a + 9, b)
      line(g, '#e2b04e', 3, a, b - 9, a, b + 9)
      g.strokeStyle = '#a9782a'
      g.lineWidth = 2.4
      g.beginPath()
      g.arc(a, b, 9, 0, 7)
      g.stroke()
    }
  } else if (i === 4) {
    // a front, and nothing behind it: through every opening one sees the same back wall and beds with no floor under them
    bricks(g, -100, -280, 100, 0, '#6f6a58', '#514d40', '#827c66', 11)
    box(g, -100, -249, 200, 14, '#b8ac88')
    const hole = (px: number, py: number, w: number, h: number) => {
      box(g, px - 4, py - 4, w + 8, h + 8, '#b8ac88')
      g.save()
      g.beginPath()
      g.rect(px, py, w, h)
      g.clip()
      const q = g.createLinearGradient(0, -240, 0, 0)
      q.addColorStop(0, lit ? '#c9cf86' : '#2c4438')
      q.addColorStop(1, lit ? '#53663f' : '#0c1613')
      g.fillStyle = q
      g.fillRect(px, py, w, h)
      // a stair that goes up past all three floors and touches none
      for (let s = 0; s < 22; s++) box(g, -76 + s * 7, -10 - s * 10, 9, 3.4, lit ? '#3d4a2c' : '#6f8a72')
      for (const [bx, by] of [[-58, -196], [28, -150], [-36, -96], [40, -52], [30, -214]]) {
        box(g, bx, by, 34, 3, lit ? '#3d4a2c' : '#6f8a72')
        box(g, bx + 1, by - 6, 32, 6, lit ? '#fffbe0' : '#8fa88e')
        box(g, bx, by - 14, 2, 17, lit ? '#3d4a2c' : '#6f8a72')
      }
      g.restore()
    }
    for (const y of [-222, -156]) for (const k of [-72, -18, 36]) hole(k, y, 36, 50)
    for (const k of [-72, -18]) hole(k, -84, 36, 50)
    hole(40, -78, 32, 78)
    bricks(g, -64, -280, -36, -249, '#6f6a58', '#514d40', '#827c66', 2)
  } else {
    // solid
    bricks(g, -115, -214, 115, 0, '#5c4f49', '#443a36', '#6a5c54', 17)
    g.fillStyle = '#4a4f4c'
    trace(g, [-116, -166, -88, -214, 88, -214, 116, -166])
    g.fill()
    for (let y = -208; y < -166; y += 8) line(g, '#3a403e', 1, -116, y, 116, y)
    box(g, -116, -168, 232, 6, '#7b6d60')
    box(g, -116, -84, 232, 4, '#6d6056')
  }
  g.restore()
}

/** The same six, up in London tonight. */
export function above(g: G, i: number, bank: string) {
  const on = (s: number) => rnd(s + i * 40) > 0.52
  const pane = (x: number, y: number, w: number, h: number, s: number, frame = '#e9eef4') => {
    box(g, x - 2, y - 2, w + 4, h + 4, frame)
    box(g, x, y, w, h, on(s) ? '#ffdf9a' : '#33507c')
    if (on(s)) box(g, x, y, w * 0.34, h, '#ffeec4')
    line(g, frame, 1.6, x + w / 2, y, x + w / 2, y + h)
  }
  g.save()
  trace(g, SHAPE[i])
  g.clip()
  if (i === 0) {
    box(g, -110, -240, 220, 240, '#c8d2e2')
    g.fillStyle = '#56668c'
    trace(g, [-110, -160, -110, -240, 110, -240, 110, -160])
    g.fill()
    box(g, -62, -230, 26, 50, '#a8806f')
    for (const k of [-84, -16, 52]) pane(k, -140, 32, 40, k + 100)
    for (const k of [-84, -30]) pane(k, -66, 34, 42, k + 300)
    box(g, 44, -64, 36, 64, '#e8edf4'); box(g, 48, -60, 28, 60, '#c0394a'); box(g, 53, -54, 18, 14, '#ffdf9a')
    box(g, -110, -88, 220, 3, '#e9eef4')
  } else if (i === 1) {
    const q = g.createLinearGradient(-95, 0, 95, 0)
    q.addColorStop(0, '#5f8fc4'); q.addColorStop(0.5, '#9cc6e8'); q.addColorStop(0.52, '#4a78b0'); q.addColorStop(1, '#335a92')
    g.fillStyle = q
    g.fillRect(-95, -340, 190, 340)
    for (let y = -330, r = 0; y < -24; y += 13, r++) for (let k = 0; k < 16; k++) if (rnd(r * 17 + k) > 0.74) box(g, -94 + k * 12, y, 10.6, 9, '#ffe7ae')
    for (let k = -94; k < 96; k += 12) line(g, 'rgb(20 44 88 / 0.5)', 1, k, -340, k, 0)
    for (let y = -333; y < 0; y += 13) line(g, 'rgb(20 44 88 / 0.5)', 1.4, -95, y, 95, y)
    box(g, -95, -24, 190, 24, '#fbe9bd'); box(g, -8, -24, 3, 24, '#335a92'); box(g, 12, -24, 3, 24, '#335a92')
  } else if (i === 2) {
    box(g, -138, -200, 276, 200, '#aebdd4')
    g.fillStyle = '#c3cfe2'
    trace(g, [-138, -141, 0, -198, 138, -141])
    g.fill()
    box(g, -138, -143, 276, 19, '#f4f7fb')
    sign(g, bank, -127, 18, '#1d3f7c', false)
    for (const k of [-114, -62, 24, 76]) box(g, k, -108, 40, 98, '#ffe9b4')
    box(g, -18, -100, 36, 100, '#5f8fc4'); line(g, '#f4f7fb', 2, 0, -100, 0, 0)
    box(g, 82, -70, 26, 40, '#1d3f7c'); box(g, 86, -65, 18, 13, '#9fe0ff')
  } else if (i === 3) {
    box(g, -115, -230, 230, 230, '#b06a5a')
    for (let y = -140; y < 0; y += 8) line(g, '#995848', 1, -115, y, 115, y)
    g.fillStyle = '#4a5a80'
    trace(g, [-116, -146, -116, -230, 116, -230, 116, -146])
    g.fill()
    box(g, 50, -230, 30, 60, '#b06a5a')
    for (const [a, b] of [[-70, -124], [30, -124], [-70, -60]]) pane(a, b, 38, 40, a + b + 400)
    box(g, 30, -64, 36, 64, '#e9eef4'); box(g, 34, -60, 28, 60, '#2f7a6a')
    box(g, -112, -20, 60, 20, '#3d7a5a')
  } else if (i === 4) {
    box(g, -100, -280, 200, 280, '#dcd6cc')
    box(g, -100, -249, 200, 14, '#f4f1ea')
    for (const y of [-222, -156]) for (const k of [-72, -18, 36]) pane(k, y, 36, 50, k + y + 700, '#8c93a4')
    for (const k of [-72, -18]) pane(k, -84, 36, 50, k + 900, '#8c93a4')
    box(g, 38, -80, 36, 80, '#f4f1ea'); box(g, 42, -76, 28, 76, '#24407a')
    box(g, -100, -96, 200, 4, '#b8b2a6'); box(g, -100, -166, 200, 4, '#b8b2a6')
  } else {
    box(g, -115, -214, 230, 214, '#93a6c4')
    g.fillStyle = '#48587e'
    trace(g, [-116, -166, -88, -214, 88, -214, 116, -166])
    g.fill()
    for (const k of [-90, -34, 22, 64]) pane(k, -146, 28, 40, k + 1200)
    // a corner shop, open late, selling nothing we can name
    box(g, -115, -82, 230, 82, '#2f7a6a'); box(g, -104, -66, 130, 54, '#ffe9b4'); box(g, 48, -70, 42, 70, '#ffe9b4'); line(g, '#2f7a6a', 3, -40, -66, -40, -12)
    for (let k = 0; k < 11; k++) box(g, -104 + k * 12, -26 - rnd(k) * 6, 9, 14, ['#c0394a', '#e8a23c', '#4a8a4a'][k % 3])
    for (let k = 0; k < 10; k++) box(g, -115 + k * 23, -84, 12, 12, '#f4f7fb')
  }
  g.restore()
}

/** Five lamps, each one further from right. k is how much of it is burning. There is no sixth. */
export function lamp(g: G, i: number, k: number) {
  if (i > 4) return
  const iron = k > 0 ? '#3f5a50' : '#30463e'
  const edge = k > 0 ? '#8fa878' : '#4f6a5c'
  g.save()
  g.lineCap = 'round'
  if (i === 4) {
    // a rod, a gap, and the light by itself
    line(g, '#6f7d70', 4, 0, 0, 0, -136)
    line(g, edge, 1.2, -1, 0, -1, -136)
    g.fillStyle = `rgb(238 240 176 / ${0.3 + k * 0.7})`
    g.beginPath()
    g.arc(0, HEAD, 11, 0, 7)
    g.fill()
    g.strokeStyle = `rgb(220 226 160 / ${0.55 + k * 0.4})`
    g.lineWidth = 1.4
    g.stroke()
    return g.restore()
  }
  g.rotate([0, 0.02, -0.045, 0][i])
  if (i === 3) {
    // plumbing
    for (const [c, w] of [['#7a3a1e', 9], ['#d98a56', 5.4], ['#f3bd8e', 1.4]] as const) {
      g.lineJoin = 'round'
      line(g, c, w, 0, 0, 0, -46, 13, -46, 13, -92, -9, -92, -9, -126, 0, -126, 0, -147)
    }
    for (const y of [-20, -70, -110]) box(g, y === -70 ? 7 : y === -110 ? -15 : -6, y, 12, 5, '#b8683c')
    line(g, '#e2b04e', 3, 13, -78, 25, -78)
    line(g, '#e2b04e', 3, 25, -84, 25, -72)
  } else {
    box(g, -9, -14, 18, 14, iron); box(g, -6, -30, 12, 16, iron)
    line(g, iron, 6, 0, -14, 0, -148)
    line(g, edge, 1.2, -2, -30, -2, -146)
    for (const y of [-34, -100, -140]) box(g, -6, y, 12, 4, iron)
    // where the ladder leans; the second one has too many, the third has them on one side
    line(g, iron, 3.4, i === 2 ? 0 : -16, -132, 16, -132)
    if (i === 1) line(g, iron, 3.4, -13, -118, 13, -118), line(g, iron, 3.4, -10, -106, 10, -106)
    if (i === 2) line(g, iron, 3.4, 0, -84, 15, -90), line(g, iron, 3.4, 0, -60, -14, -56)
  }
  // the head
  const y = HEAD
  g.fillStyle = k > 0 ? `rgb(246 240 176 / ${0.25 + 0.75 * k})` : 'rgb(120 150 130 / 0.22)'
  trace(g, [-9, y + 18, 9, y + 18, 14, y - 14, -14, y - 14])
  g.fill()
  g.strokeStyle = i === 3 ? '#b8683c' : iron
  g.lineWidth = 2.6
  g.stroke()
  line(g, i === 3 ? '#b8683c' : iron, 1.6, 0, y + 18, 0, y - 14)
  g.fillStyle = i === 3 ? '#b8683c' : iron
  trace(g, [-18, y - 13, 18, y - 13, 7, y - 26, -7, y - 26])
  g.fill()
  box(g, -2, y - 33, 4, 8, i === 3 ? '#b8683c' : iron)
  if (k > 0) flame(g, 0, y + 9, 0.8 * k)
  g.restore()
}
export function flame(g: G, x: number, y: number, k: number, lean = 0) {
  for (const [c, s] of [['#f0b64a', 1], ['#fff6c8', 0.62], ['#9fd0d8', 0.26]] as const) {
    g.fillStyle = c
    const h = 21 * k * s
    const w = 6.4 * k * s
    g.beginPath()
    g.moveTo(x + lean * h, y - h)
    g.bezierCurveTo(x + w * 0.5 + lean * h * 0.5, y - h * 0.55, x + w * 1.2, y - h * 0.2, x, y)
    g.bezierCurveTo(x - w * 1.2, y - h * 0.2, x - w * 0.5 + lean * h * 0.5, y - h * 0.55, x + lean * h, y - h)
    g.fill()
  }
}
/** A copper pigeon with a camera where the head should be. turn: -1 looks left, 1 right. */
export function pigeon(g: G, x: number, y: number, turn: number, lit: number) {
  g.save()
  g.translate(x, y)
  g.fillStyle = lit > 0.3 ? '#b8744a' : '#5c6a58'
  g.beginPath()
  g.ellipse(0, -8, 11, 6.5, -0.25, 0, 7)
  g.fill()
  trace(g, [-8, -8, -20, -3, -9, -4])
  g.fill()
  line(g, '#d9a070', 1.2, -8, -10, 0, -13, 8, -10)
  line(g, '#d9a070', 1.2, -2, -2, -2, 0); line(g, '#d9a070', 1.2, 2, -2, 2, 0)
  g.fillStyle = lit > 0.3 ? '#8a5636' : '#46564a'
  g.fillRect(2, -16, 5, 7)
  g.fillStyle = lit > 0.3 ? '#a9b0a0' : '#74867a'
  g.fillRect(-2, -23, 13, 9)
  g.fillRect(4.5 + turn * 7 - 2.5, -21, 5, 5)
  g.fillStyle = lit > 0.3 ? '#f6f0b0' : '#7d9484'
  g.beginPath()
  g.arc(4.5 + turn * 9, -18.5, 1.9, 0, 7)
  g.fill()
  g.restore()
}
/** Two iron horns on a pole. */
export function horns(g: G, x: number, y: number, talk: number) {
  g.save()
  g.translate(x, y)
  line(g, '#30463e', 5, 0, 0, 0, 210)
  for (const d of [-1, 1]) {
    g.fillStyle = talk ? '#c9b678' : '#5b7266'
    trace(g, [d * 4, -4, d * 30, -15, d * 30, 13, d * 4, 4])
    g.fill()
    box(g, d * 30 - 1.5, -16, 3, 30, talk ? '#f0e2a6' : '#7d9484')
    if (talk) for (const r of [12, 20]) {
      g.strokeStyle = `rgb(240 226 166 / ${0.75 - r * 0.02})`
      g.lineWidth = 2
      g.beginPath()
      g.arc(d * 30, -1, r, d > 0 ? -0.7 : Math.PI - 0.7, d > 0 ? 0.7 : Math.PI + 0.7)
      g.stroke()
    }
  }
  g.restore()
}
/** Whoever is visiting. low: crouched, with the light put away. */
export function walker(g: G, x: number, dir: number, step: number, low: number, lit: number) {
  g.save()
  g.translate(x, 0)
  g.scale(dir, 1 - low * 0.26)
  const [coat, dark, skin] = lit > 0.3 ? ['#4f7a74', '#23332f', '#e2b48c'] : ['#38544c', '#1c2a26', '#8a8a72']
  g.lineCap = 'round'
  const s = Math.sin(step) * 11 * (1 - low)
  line(g, dark, 7, 0, -34, s * 0.6, -18, s, -2)
  line(g, dark, 7, 0, -34, -s * 0.6 + (low ? 5 : 0), -18, -s, -2)
  line(g, dark, 5, s, -2, s + 6, -2); line(g, dark, 5, -s, -2, -s + 6, -2)
  g.fillStyle = coat
  g.beginPath()
  g.moveTo(-8, -66)
  g.quadraticCurveTo(2, -72, 9, -64)
  g.lineTo(12, -28)
  g.lineTo(-12, -26)
  g.closePath()
  g.fill()
  // a satchel, and the cap of whoever does night work
  box(g, -13, -46, 11, 13, '#8a6a3c'); line(g, '#8a6a3c', 2, -8, -46, 6, -65)
  g.fillStyle = skin
  g.beginPath()
  g.arc(3, -76, 7.4, 0, 7)
  g.fill()
  g.fillStyle = dark
  g.beginPath()
  g.arc(2, -78.500, 8, Math.PI, 0)
  g.fill()
  box(g, 2, -79.5, 13, 3, dark)
  g.restore()
}
