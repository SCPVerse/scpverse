// SCP-2295: fabrics, and words in cross-stitch.
export type G2 = CanvasRenderingContext2D
export type Pt = [number, number]
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const sheet = (w: number, h: number): [HTMLCanvasElement, G2] => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!]
}

// ------------------------------------------------------------------ fabrics
export type Fab = 'tartan' | 'calico' | 'gingham' | 'scarf' | 'fawn' | 'plum' | 'teal' | 'cream' | 'rust' | 'ticking' | 'moss' | 'coal' | 'red' | 'yarn'
/** The two threads of a cross that is made from each cloth. */
export const STITCH: Record<Fab, [string, string]> = {
  coal: ['#474557', '#22202c'], red: ['#e0394a', '#98202f'], yarn: ['#ff86a4', '#c9486b'], scarf: ['#ff9a47', '#c96418'], plum: ['#cf74a5', '#8b3a67'], teal: ['#4cbabb', '#236f74'], moss: ['#c6d07e', '#74853a'],
  tartan: ['#c32f3b', '#8a1f2a'], calico: ['#f3c343', '#b98a1f'], gingham: ['#7cc7a9', '#3f8d70'], fawn: ['#d9a673', '#a87848'], cream: ['#f2dfc0', '#c5ac84'], rust: ['#b8603a', '#823f22'], ticking: ['#efe6d5', '#4c6296'],
}
export const OWN: Fab[] = ['plum', 'teal', 'moss']
const tiles = new Map<Fab, HTMLCanvasElement>()
const weave = (g: G2, n: number, k = 0.12) => {
  for (let i = 0; i < n; i += 3) {
    g.fillStyle = `rgb(255 255 255 / ${k})`
    g.fillRect(0, i, n, 1)
    g.fillStyle = `rgb(20 10 40 / ${k})`
    g.fillRect(i, 0, 1, n)
  }
}
export function fabric(k: Fab): HTMLCanvasElement {
  const old = tiles.get(k)
  if (old) return old
  const N = 72
  const [c, g] = sheet(N, N)
  const r = rng(k.length * 97 + k.charCodeAt(0))
  const base = (q: string) => { g.fillStyle = q; g.fillRect(0, 0, N, N) }
  const flower = (x: number, y: number, s: number, p: string, m: string) => {
    for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) {
      g.fillStyle = p
      for (let i = 0; i < 5; i++) {
        g.beginPath()
        g.arc(x + ox + Math.cos(i * 1.257) * s, y + oy + Math.sin(i * 1.257) * s, s * 0.72, 0, 7)
        g.fill()
      }
      g.fillStyle = m
      g.beginPath()
      g.arc(x + ox, y + oy, s * 0.6, 0, 7)
      g.fill()
    }
  }
  if (k === 'tartan') {
    base('#c32f3b')
    g.fillStyle = 'rgb(30 24 66 / 0.72)'
    g.fillRect(8, 0, 20, N)
    g.fillRect(0, 8, N, 20)
    g.fillStyle = 'rgb(250 226 180 / 0.9)'
    for (const q of [48, 56]) g.fillRect(q, 0, 2.500, N), g.fillRect(0, q, N, 2.500)
  } else if (k === 'calico') {
    base('#f3c343')
    flower(16, 18, 6, '#fff7e6', '#d8462f')
    flower(52, 50, 6, '#fff7e6', '#d8462f')
    flower(50, 12, 4, '#d8462f', '#fff7e6')
    flower(14, 54, 4, '#3a7c62', '#fff7e6')
  } else if (k === 'gingham' || k === 'moss') {
    base(k === 'moss' ? '#dfe3b0' : '#f6fbf4')
    g.fillStyle = k === 'moss' ? 'rgb(94 116 42 / 0.62)' : 'rgb(38 140 110 / 0.62)'
    for (let i = 0; i < N; i += 24) g.fillRect(i, 0, 12, N), g.fillRect(0, i, N, 12)
  } else if (k === 'scarf') {
    base('#ef7f2b')
    for (let y = 0; y < N; y += 9) for (let x = 0; x < N; x += 12) {
      const pale = y >= 36 && y < 54
      for (const d of [-1, 1]) {
        g.strokeStyle = pale ? '#fff0d3' : d < 0 ? '#ff9a47' : '#dd6a1c'
        g.lineWidth = 5
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(x + 6 + d * 4.500, y - 1)
        g.lineTo(x + 6 + d * 1.200, y + 7)
        g.stroke()
      }
    }
    tiles.set(k, c)
    return c
  } else if (k === 'yarn') {
    base('#d9527a')
    for (let y = 0; y < N; y += 9) for (let x = 0; x < N; x += 12) for (const d of [-1, 1]) {
      g.strokeStyle = d < 0 ? '#ff8dab' : '#e8658a'
      g.lineWidth = 4.6
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(x + 6 + d * 4.5, y - 1)
      g.lineTo(x + 6 + d * 1.2, y + 7)
      g.stroke()
    }
    tiles.set(k, c)
    return c
  } else if (k === 'coal') {
    base('#34323f')
    g.fillStyle = 'rgb(255 255 255 / 0.12)'
    for (let i = 0; i < N; i += 9) g.fillRect(i, 0, 1.5, N)
  } else if (k === 'red') {
    base('#cf2f3e')
    g.fillStyle = 'rgb(255 214 200 / 0.16)'
    for (let i = 0; i < N; i += 12) g.fillRect(0, i, N, 4)
  } else if (k === 'fawn') base('#d9a673')
  else if (k === 'cream') base('#f2dfc0')
  else if (k === 'rust') {
    base('#b8603a')
    g.fillStyle = 'rgb(255 220 180 / 0.28)'
    for (let i = 0; i < N; i += 6) g.fillRect(i, 0, 3, N)
  } else if (k === 'ticking') {
    base('#efe6d5')
    g.fillStyle = '#4c6296'
    for (let i = 0; i < N; i += 18) g.fillRect(i, 0, 5, N), g.fillRect(i + 8, 0, 1.500, N)
  } else if (k === 'plum') {
    base('#a34d7c')
    g.fillStyle = '#ffe3ee'
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.beginPath()
      g.arc(i * 18 + (j % 2) * 9 + 5, j * 18 + 6, 3.200, 0, 7)
      g.fill()
    }
  } else if (k === 'teal') {
    base('#2f8d92')
    flower(18, 20, 5, '#d9fff2', '#f3c343')
    flower(54, 56, 5, '#d9fff2', '#f3c343')
  }
  weave(g, N)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgb(255 255 255 / ${r() * 0.16})`
    g.fillRect(r() * N, r() * N, 1 + r() * 5, 1)
  }
  tiles.set(k, c)
  return c
}
export const paint = (g: G2, k: Fab, scale = 1): CanvasPattern => {
  const p = g.createPattern(fabric(k), 'repeat')!
  p.setTransform(new DOMMatrix().scale(scale))
  return p
}

// ------------------------------------------------------------------ cross-stitch
const F: Record<string, string> = {
  A: '0E1111 1F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', K: '11121418141211', L: '1010101010101F',
  M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', W: '11111115151B11', '-': '0000001F000000', '0': '0E11111111110E', '1': '040C040404040E', '3': '1E01010E01011E', '4': '02060A121F0202', '8': '0E11110E11110E', '2': '0E11010608101F', '5': '1F101E0101110E', '9': '0E11110F01010E',
}
const rowsOf = (ch: string): [number, number][] => {
  const plain = ch.normalize('NFD')
  const hex = (F[plain[0]] ?? '').replace(/ /g, '')
  const out: [number, number][] = []
  for (let i = 0; i < 7 && hex; i++) out.push([i, parseInt(hex.slice(i * 2, i * 2 + 2), 16)])
  if (plain[1] === '\u0303') out.push([-3, 0x0d], [-2, 0x16])
  if (plain[1] === '\u0327') out.push([7, 0x04], [8, 0x0c])
  return out
}
/** One small cross: the thread below, then the thread above. */
export function cross(g: G2, x: number, y: number, u: number, c: string, c2: string) {
  const a = u * 0.16
  const b = u * 0.84
  g.lineCap = 'round'
  g.lineWidth = u * 0.34
  g.strokeStyle = 'rgb(16 18 56 / 0.4)'
  g.beginPath()
  g.moveTo(x + a, y + b + u * 0.14)
  g.lineTo(x + b, y + a + u * 0.14)
  g.stroke()
  g.strokeStyle = c2
  g.beginPath()
  g.moveTo(x + b, y + b)
  g.lineTo(x + a, y + a)
  g.stroke()
  g.strokeStyle = c
  g.beginPath()
  g.moveTo(x + a, y + b)
  g.lineTo(x + b, y + a)
  g.stroke()
}
export const stitchWidth = (s: string, u: number) => (s.length * 6 - 1) * u
export function stitchText(g: G2, s: string, x: number, y: number, u: number, c: string, c2: string) {
  ;[...s].forEach((ch, i) => rowsOf(ch).forEach(([r, bits]) => {
    for (let k = 0; k < 5; k++) if (bits & (16 >> k)) cross(g, x + (i * 6 + k) * u, y + r * u, u, c, c2)
  }))
}
/** A sampler border: hearts and a zigzag. */
export function border(g: G2, x: number, y: number, n: number, u: number, day = false) {
  const heart = [0b0110110, 0b1111111, 0b1111111, 0b0111110, 0b0011100, 0b0001000]
  for (let i = 0; i < n; i++) {
    const z = i % 6
    cross(g, x + i * u, y + (z < 3 ? z : 6 - z) * u, u, '#ffe9c9', '#d9b88a')
    if (i % 24 === 8 && i + 7 < n) heart.forEach((b, r) => { for (let k = 0; k < 7; k++) if (b & (64 >> k)) cross(g, x + (i + k) * u, y + (r + 6) * u, u, day ? '#ffd76e' : '#ff7d6b', day ? '#d99a2b' : '#c2443c') })
    else if (i % 24 === 20) for (const [a, b] of [[0, 7], [1, 8], [-1, 8], [0, 9]]) cross(g, x + (i + a) * u, y + b * u, u, '#ffe9c9', '#d9b88a')
  }
}
