// The woods as a tunnel book: sheets of paper, each with a hole in the middle, one behind the other. Six sheets are drawn
// once into their own canvases; walking only moves and scales them, with a breath of mist laid between one and the next.
// Nothing is drawn while nobody walks.
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const dice = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
type RGB = [number, number, number]
const css = (c: RGB, a = 1) => `rgb(${c.map(Math.round).join(' ')} / ${a})`
const blend = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as RGB
/** The light at the end of the path, from the morning of the first meeting to the evening of the last. */
const SKY: RGB[] = [[222, 226, 200], [214, 220, 188], [222, 208, 166], [214, 176, 128], [150, 106, 84]]
const VEIL: RGB[] = [[138, 160, 134], [128, 152, 124], [132, 140, 108], [116, 108, 84], [52, 58, 54]]
const at = (list: RGB[], k: number) => { const q = lim(k, 0, 1) * (list.length - 1); const i = Math.min(list.length - 2, Math.floor(q)); return blend(list[i], list[i + 1], q - i) }

export const SHEETS = 6
/** How large a sheet looks at a depth. Depth 1 is where somebody stands in your way. */
export const zoom = (d: number) => 1.5 / (1 + 0.28 * d)
export interface Wood {
  /** Where the visitor is, in sheets; draws at once. */
  go(pos: number, evening: number): void
  size(): void
  plant(seed: number): void
  /** The still point everything grows from, in pixels. */
  eye(): { x: number; y: number }
  /** Where the feet of whoever stands in the way touch the path. */
  feet(): number
  free(): void
}

export function wood(canvas: HTMLCanvasElement): Wood {
  const g = canvas.getContext('2d', { alpha: false })!
  let W = 1, H = 1, R = 1
  let seed = 7
  let pos = 0, eve = 0
  let sheets: HTMLCanvasElement[] = []
  const tall = () => W < 760 || W < H
  const eye = () => ({ x: W / 2, y: H * (tall() ? 0.36 : 0.47) })
  const soil = () => H * (tall() ? 0.52 : 0.69)

  const sheet = (i: number): HTMLCanvasElement => {
    const c = document.createElement('canvas')
    c.width = Math.round(W * R)
    c.height = Math.round(H * R)
    const q = c.getContext('2d')!
    q.scale(R, R)
    const r = dice(seed * 97 + i * 1013 + 5)
    r(); r()
    const ink = ['#1b3226', '#18291f', '#213a2b', '#172c25', '#1e3322', '#1a2d2a'][i % 6]
    const lite = ['#2c4a38', '#294334', '#345640', '#284239', '#304b33', '#2b4541'][i % 6]
    const open = Math.min(W * 0.34, H * 0.4)
    const mid = W / 2
    const paper = (on: boolean) => { q.shadowColor = on ? 'rgb(6 14 10 / 0.5)' : 'transparent'; q.shadowBlur = on ? 9 * R : 0; q.shadowOffsetY = on ? 4 * R : 0 }
    const u = H / 100
    // the ground, with the path cut into it
    const gy = soil()
    paper(true)
    q.fillStyle = ink
    q.beginPath()
    q.moveTo(-9, H + 9)
    q.lineTo(-9, gy - u * 5)
    const bumps = 7
    for (let k = 0; k < bumps; k++) {
      const x0 = (W * k) / bumps, x1 = (W * (k + 1)) / bumps
      const up = Math.abs((x0 + x1) / 2 - mid) / mid
      q.quadraticCurveTo((x0 + x1) / 2, gy - u * (up * 9 + r() * 3), x1, gy - u * up * 5 * (k + 1 === bumps ? 1 : 0.8))
    }
    q.lineTo(W + 9, H + 9)
    q.fill()
    paper(false)
    const pw = Math.min(W * 0.17, H * 0.13)
    const sway = (r() - 0.5) * pw * 0.5
    q.fillStyle = i % 2 ? '#b9a77e' : '#c3b28a'
    q.beginPath()
    q.moveTo(mid - pw + sway, gy + u * 0.6)
    q.quadraticCurveTo(mid + sway, gy - u * 1.6, mid + pw + sway, gy + u * 0.6)
    q.bezierCurveTo(mid + pw * 1.25 + sway, gy + u * 10, mid + pw * 1.15, H * 0.9, mid + pw * 1.75, H + 9)
    q.lineTo(mid - pw * 1.75, H + 9)
    q.bezierCurveTo(mid - pw * 1.15, H * 0.9, mid - pw * 1.25 + sway, gy + u * 10, mid - pw + sway, gy + u * 0.6)
    q.fill()
    q.fillStyle = 'rgb(70 54 32 / 0.34)'
    for (let k = 0; k < 9; k++) {
      q.beginPath()
      q.ellipse(mid + sway + (r() - 0.5) * pw * 1.7, gy + u * (2 + r() * 26), u * (0.5 + r()), u * (0.25 + r() * 0.3), 0, 0, 7)
      q.fill()
    }
    // trunks, thicker towards the edge
    const side = (s: -1 | 1) => {
      const room = mid - open
      const k = Math.max(2, Math.round(room / (H * 0.105)))
      for (let t = 0; t < k; t++) {
        const from = open + room * ((t + 0.25 + r() * 0.5) / k)
        const x = mid + s * from
        const w = H * (0.02 + r() * 0.018 + (from / mid) * 0.02)
        const lean = s * -u * (r() * 9 - 2)
        // a branch reaching over the path
        if (t === 0) {
          const y = H * (0.2 + r() * 0.12), l = open * (0.35 + r() * 0.35)
          paper(true)
          q.strokeStyle = ink
          q.lineWidth = w * 0.62
          q.beginPath()
          q.moveTo(x + lean * 0.5, y + u * 6)
          q.quadraticCurveTo(x - s * l * 0.4, y + u * 2, x - s * l, y - u * 7)
          q.stroke()
          q.lineWidth = w * 0.3
          q.beginPath()
          q.moveTo(x - s * l * 0.42, y + u * 1.2)
          q.quadraticCurveTo(x - s * l * 0.6, y + u * 5, x - s * l * 0.86, y + u * 5)
          q.stroke()
          q.fillStyle = ink
          for (let b = 0; b < 7; b++) blade(x - s * l * (0.36 + b * 0.1), y + u * (1 - b * 1.1), (s > 0 ? -1 : 1) * (1.9 + r() * 1.5), u * (4.5 + r() * 2.5), u * 1.5)
          paper(false)
        }
        paper(true)
        q.fillStyle = ink
        q.beginPath()
        q.moveTo(x - w * 1.9, gy + u * 7)
        q.quadraticCurveTo(x - w * 0.9, gy - u * 4, x - w * 0.8 + lean * 0.4, H * 0.36)
        q.lineTo(x - w * 0.62 + lean, -9)
        q.lineTo(x + w * 0.62 + lean, -9)
        q.lineTo(x + w * 0.8 + lean * 0.4, H * 0.36)
        q.quadraticCurveTo(x + w * 0.9, gy - u * 4, x + w * 1.9, gy + u * 7)
        q.fill()
        paper(false)
        q.strokeStyle = lite
        q.lineCap = 'round'
        q.lineWidth = Math.max(1.2, u * 0.26)
        for (let b = 0; b < 5; b++) {
          const y = H * (0.12 + r() * 0.5), l = u * (4 + r() * 9), xx = x + (r() - 0.5) * w + lean * 0.4
          q.beginPath()
          q.moveTo(xx, y)
          q.quadraticCurveTo(xx + (r() - 0.5) * w * 0.5, y + l / 2, xx, y + l)
          q.stroke()
        }
      }
    }
    const blade = (x: number, y: number, a: number, len: number, w: number) => {
      q.save()
      q.translate(x, y)
      q.rotate(a)
      q.beginPath()
      q.moveTo(0, 0)
      q.bezierCurveTo(-w, -len * 0.3, -w * 0.8, -len * 0.75, 0, -len)
      q.bezierCurveTo(w * 0.8, -len * 0.75, w, -len * 0.3, 0, 0)
      q.fill()
      q.restore()
    }
    side(-1)
    side(1)
    // leaves overhead, in lobes, lower at the sides
    paper(true)
    q.fillStyle = ink
    const lobes = Math.max(7, Math.round(W / (H * 0.12)))
    for (let k = 0; k <= lobes; k++) {
      const x = (W * k) / lobes
      const far = lim((Math.abs(x - mid) - open * 0.35) / (mid - open * 0.35), 0, 1)
      const y = H * (-0.03 + far * 0.13 + r() * 0.05)
      q.beginPath()
      q.arc(x, y, H * (0.075 + r() * 0.035), 0, 7)
      q.fill()
      for (let b = 0; b < 4; b++) blade(x + (b - 1.5) * u * 4, y + H * 0.05, Math.PI + (r() - 0.5) * 0.9, u * (6 + r() * 5), u * 1.7)
    }
    // ferns and grass by the path
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const x = mid + s * (pw * 1.5 + (mid - pw) * (k + r() * 0.7) / 5)
        const y = gy + u * (3 + r() * 9)
        q.fillStyle = k % 2 ? ink : lite
        for (let b = -3; b <= 3; b++) blade(x, y, b * 0.36 + (r() - 0.5) * 0.2, u * (9 + r() * 5 - Math.abs(b)), u * 1.1)
      }
    }
    paper(false)
    // a few mushrooms the colour of bone
    for (let k = 0; k < 2 + (i % 2); k++) {
      const s = r() > 0.5 ? 1 : -1
      const x = mid + s * pw * (1.5 + r() * 1.6), y = gy + u * (7 + r() * 8), z = u * (0.9 + r() * 0.7)
      q.fillStyle = '#d8caa6'
      q.fillRect(x - z * 0.3, y - z * 1.6, z * 0.6, z * 1.9)
      q.fillStyle = k ? '#eadfc6' : '#c8562c'
      q.beginPath()
      q.arc(x, y - z * 1.4, z * 1.25, Math.PI, 0)
      q.fill()
    }
    return c
  }
  const make = () => (sheets = Array.from({ length: SHEETS }, (_, i) => sheet(i)))

  const draw = () => {
    const { x: ex, y: ey } = eye()
    const sky = at(SKY, eve), veil = at(VEIL, eve)
    g.setTransform(R, 0, 0, R, 0, 0)
    const l = g.createRadialGradient(ex, ey, 0, ex, ey, Math.max(W, H) * 0.42)
    l.addColorStop(0, css(sky))
    l.addColorStop(1, css(veil))
    g.fillStyle = l
    g.fillRect(0, 0, W, H)
    const first = Math.ceil(pos - 1.15)
    for (let i = first + 6; i >= first; i--) {
      const d = i - pos
      if (d > 5.2) continue
      const z = zoom(d)
      const bend = Math.sin(i * 1.7 + seed) * W * 0.055 * lim(d / 5, 0, 1)
      g.globalAlpha = lim((5.2 - d) / 0.8, 0, 1)
      g.drawImage(sheets[((i % SHEETS) + SHEETS) % SHEETS], ex - (W / 2) * z + bend, ey - ey * z, W * z, H * z)
      g.globalAlpha = 1
      const a = 0.23 * lim(d + 0.3, 0, 1)
      if (a > 0.004) {
        // flat on purpose: a gradient laid six times over itself shows its rings
        g.fillStyle = css(blend(veil, sky, 0.3), a)
        g.fillRect(0, 0, W, H)
      }
    }
  }
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const r = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.5 : 1.25)
    if (w === W && h === H && r === R && sheets.length) return
    ;[W, H, R] = [w, h, r]
    canvas.width = Math.round(W * R)
    canvas.height = Math.round(H * R)
    make()
    draw()
  }
  return {
    size,
    eye,
    feet: () => eye().y + (soil() - eye().y) * zoom(1) + H * 0.035,
    go(p, e) { pos = p; eve = e; if (sheets.length) draw() },
    plant(s) { seed = s; if (W > 1) make() },
    free() { sheets.forEach((c) => (c.width = c.height = 0)); sheets = []; canvas.width = canvas.height = 0 },
  }
}
