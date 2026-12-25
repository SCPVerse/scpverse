// SCP-015: what a hand feels through a pipe with the eyes shut. Every picture is a function of time, so calm mode can hold one.
import { at, lim, mix, STEP, trace, type G, type Run, type What } from './scp015-pipes'

export const LID = '#3b1118'
const WALL: Record<Run['m'], string> = { steel: '#9fb9c0', wood: '#c98f55', bone: '#f1e2bf', granite: '#c5a5ad', ash: '#8b8f95', glass: '#bfe3d9' }

/** The stretch of pipe round the hand, seen by touch. `s` is where the hand is, `R` how far it feels. */
export function inside(g: G, r: Run, s: number, R: number, t: number, what: What = r.has ?? 'dust', end = r.len) {
  const a = Math.max(0, s - R)
  const b = Math.min(end, s + R)
  const w = r.w
  const k = Math.max(0.6, w / 74)
  const stroke = (c: string, wd: number) => (trace(g, r, a, b), (g.strokeStyle = c), (g.lineWidth = wd), g.stroke())
  g.lineJoin = 'round'
  g.lineCap = 'butt'
  stroke(WALL[r.m], w + 10)
  stroke('#1a060b', w)
  /** f draws at a point of the pipe, x along it and y across. */
  const put = (q: number, v: number, f: () => void, back = false) => {
    if (q < a || q > b) return
    const [x, y, tx, ty] = at(r, q)
    g.save()
    g.translate(x - ty * v * w, y + tx * v * w)
    g.rotate(Math.atan2(ty, tx) + (back ? Math.PI : 0))
    f()
    g.restore()
  }
  const oval = (x: number, y: number, p: number, q: number, z = 0) => (g.beginPath(), g.ellipse(x, y, p, q, z, 0, 7), g.fill())
  /** Things `gap` px apart, all going by at `v` px a second; `i` stays with each of them. */
  const stream = (gap: number, v: number, f: (i: number, q: number) => void) => {
    const off = t * v
    for (let i = Math.ceil((a - off) / gap); i * gap + off <= b; i++) f(i, i * gap + off)
  }
  const wave = (c: string, wd: number, v: number, amp: number, freq: number, ph: number) => {
    g.strokeStyle = c
    g.lineWidth = wd
    g.lineCap = 'round'
    g.beginPath()
    for (let q = a, n = 0; q <= b; q += STEP * 2, n++) {
      const [x, y, tx, ty] = at(r, q)
      const o = (v + Math.sin(q * freq + ph) * amp) * w
      if (n) g.lineTo(x - ty * o, y + tx * o)
      else g.moveTo(x - ty * o, y + tx * o)
    }
    g.stroke()
  }
  const one = (i: number, n = 0) => { const v = Math.sin(i * 127.1 + n * 311.7 + 4.2) * 43758.5453; return v - Math.floor(v) }

  if (what === 'sea') {
    const tide = Math.sin(t * 0.7) * 150
    stroke('#1f6f7c', w * 0.92)
    stroke('#2c8f98', w * 0.6)
    for (let j = 0; j < 5; j++) wave(j % 2 ? '#79cfca' : '#d9f6ec', (j % 2 ? 4 : 2.6) * k, (j - 2) * 0.17, 0.05, 0.028 + j * 0.004, -tide * 0.03 + j * 1.7)
    const gap = 11
    for (let i = Math.ceil((a - tide) / gap); i * gap + tide <= b; i++) put(i * gap + tide, one(i) * 0.8 - 0.4, () => { g.fillStyle = '#f2fffa'; oval(0, 0, (1.3 + one(i, 1) * 3.2) * k, (1.3 + one(i, 1) * 3.2) * k) })
  } else if (what === 'rats') {
    stream(56 * k, 132, (i, q) => put(q + one(i) * 20, (one(i, 2) - 0.5) * 0.5, () => {
      const z = k * (0.82 + one(i, 3) * 0.35)
      g.scale(z, z)
      const run = Math.sin(t * 15 + i * 2)
      g.strokeStyle = '#e8a58f'; g.lineWidth = 3.2; g.lineCap = 'round'
      g.beginPath(); g.moveTo(-19, 2); g.bezierCurveTo(-32, 8 + run * 2, -38, -7 - run * 3, -52, 1); g.stroke()
      g.lineWidth = 3.6
      for (const [x, d] of [[-10, 1], [9, -1]] as const) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + run * d * 6, 14); g.moveTo(x, -8); g.lineTo(x - run * d * 6, -14); g.stroke() }
      g.fillStyle = i % 3 ? '#f0dfc2' : '#b99478'
      oval(-3, 0, 19, 10.5)
      g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(24, -7, 31, 0); g.quadraticCurveTo(24, 7, 8, 9); g.fill()
      g.fillStyle = '#e8a58f'; oval(14, -8, 4.6, 5.4); oval(14, 8, 4.6, 5.4); oval(31, 0, 2.4, 2.2)
      g.fillStyle = '#1a060b'; oval(22, -3.4, 1.7, 1.7); oval(22, 3.4, 1.7, 1.7)
    }))
  } else if (what === 'dust') {
    stroke('#3b2a35', w * 0.94)
    stream(6.4, 26, (i, q) => put(q, one(i) * 0.86 - 0.43, () => {
      const z = (2.4 + one(i, 1) * 6) * k
      g.rotate(one(i, 2) * 6 + t * (one(i, 3) - 0.5) * 1.6)
      g.fillStyle = ['#e6fbf4', '#9fd8cf', '#6aa6a3', '#c4b0d2'][Math.floor(one(i, 4) * 4)]
      g.beginPath(); g.moveTo(-z, -z * 0.6); g.lineTo(z, -z * 0.2); g.lineTo(-z * 0.2, z); g.fill()
    }))
  } else if (what === 'iron') {
    stroke('#8e1f0c', w * 0.98); stroke('#d64a12', w * 0.84); stroke('#ff8b1f', w * 0.58); stroke('#ffd45a', w * 0.28)
    stream(46, 20, (i, q) => put(q, one(i) * 0.72 - 0.36, () => {
      const z = (9 + one(i, 1) * 15) * k
      g.fillStyle = 'rgb(92 20 8 / 0.82)'
      g.beginPath(); g.moveTo(-z, 0); g.lineTo(-z * 0.4, -z * 0.46); g.lineTo(z * 0.7, -z * 0.34); g.lineTo(z, z * 0.2); g.lineTo(z * 0.1, z * 0.5); g.fill()
    }))
  } else if (what === 'mercury') {
    stream(82 * k, 24, (i, q) => {
      const z = w * (0.22 + one(i) * 0.2)
      const v = (0.44 * w - z) / w
      put(q, v, () => {
        g.fillStyle = '#5d6b78'; oval(0, 0, z * 1.18, z)
        g.fillStyle = '#a7b6c1'; oval(-z * 0.08, -z * 0.08, z * 0.98, z * 0.8)
        g.fillStyle = '#e4edf1'; oval(-z * 0.2, -z * 0.26, z * 0.56, z * 0.36)
        g.fillStyle = '#ffffff'; oval(-z * 0.36, -z * 0.36, z * 0.18, z * 0.12)
      })
      put(q + z * 1.7, 0.36, () => { g.fillStyle = '#c4d0d8'; oval(0, 0, 5 * k, 5 * k) })
      put(q - z * 1.6, 0.39, () => { g.fillStyle = '#93a3af'; oval(0, 0, 3.4 * k, 3.4 * k) })
    })
  } else if (what === 'insects') {
    for (const [v, d] of [[46, 1], [-34, -1]] as const) stream(43 * k, v, (i, q) => put(q + one(i, d + 2) * 16, d * 0.2 + (one(i, 5) - 0.5) * 0.24, () => {
      const z = k * (0.7 + one(i, 6) * 0.45)
      g.scale(z, z)
      g.strokeStyle = '#b9d08a'; g.lineWidth = 2.2; g.lineCap = 'round'
      g.beginPath()
      // seven legs, four on one side
      for (let n = 0; n < 7; n++) {
        const e = n % 2 ? -1 : 1
        const x = -11 + n * 3.7
        const m = Math.sin(t * 11 + n * 1.8 + i) * 3
        g.moveTo(x, e * 5); g.lineTo(x + m, e * 12); g.lineTo(x + m * 1.8 + 2, e * 16)
      }
      g.moveTo(17, 0); g.quadraticCurveTo(26, -8, 25, -14); g.stroke()
      g.fillStyle = i % 2 ? '#dbe8a4' : '#8fae6b'
      oval(-9, 0, 9, 7.5); oval(3, 0, 6.5, 6); oval(13, 0, 6, 5)
      g.fillStyle = '#3f5a33'; oval(-10, 0, 4, 1.4); oval(3, 0, 2.4, 1.2)
      g.fillStyle = '#ff8a6e'; oval(16, 0, 1.8, 1.8)
    }, d < 0))
  } else if (what === 'oil') {
    stroke('#0b0710', w * 0.96)
    const c = ['#5b3f86', '#2d7a7e', '#a8823c', '#7a3a5c']
    for (let j = 0; j < 4; j++) wave(c[j], (5 - j * 0.6) * k, (j - 1.5) * 0.2, 0.09, 0.013 + j * 0.003, -t * (0.7 + j * 0.13) + j * 2)
    stream(118, 30, (i, q) => put(q, one(i) * 0.4 - 0.2, () => { g.strokeStyle = '#8d77a8'; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(0, 0, 9 * k, 8 * k, 0, 0, 7); g.stroke() }))
  } else if (what === 'knock') {
    stream(47, 9, (i, q) => put(q, one(i) * 0.7 - 0.35, () => { g.fillStyle = 'rgb(241 226 191 / 0.5)'; oval(0, 0, 1.8, 1.8) }))
  }
}

/** Three knocks and then quiet. Seconds from the start of a round; the page makes the sound at the same times. */
export const BEATS = [0, 0.46, 0.92]
export const ROUND = 3.7
/** The knock on its way along the pipe, from its far end to the hand. `t` is the second of the round. */
export function ripple(g: G, r: Run, s: number, t: number, calm: boolean) {
  const far = Math.max(1, r.len - s)
  const go = Math.min(0.62, 0.22 + far / 1500)
  g.lineCap = 'round'
  // its mouth, and close to it the knock coming out into the room
  const [ex, ey, ux, uy] = at(r, r.len)
  g.save()
  g.translate(ex, ey)
  g.rotate(Math.atan2(uy, ux))
  const near = lim(1 - (far - 40) / 260)
  g.globalAlpha *= 0.35 + near * 0.65
  g.fillStyle = '#0d0306'
  g.strokeStyle = '#f1e2bf'
  g.lineWidth = 4
  g.beginPath(); g.ellipse(0, 0, r.w * 0.24, r.w * 0.55, 0, 0, 7); g.fill(); g.stroke()
  if (near > 0) for (const b of BEATS) {
    const q = calm ? 0.25 + b * 0.7 : (t - b) / 0.95
    if (q < 0 || q > 1) continue
    g.strokeStyle = `rgb(255 236 190 / ${((1 - q) * near * 0.9).toFixed(3)})`
    g.lineWidth = 6 - q * 3
    g.beginPath(); g.ellipse(r.w * 0.2, 0, r.w * (0.35 + q * 1.1), r.w * (0.6 + q * 1.3), 0, -1.35, 1.35); g.stroke()
  }
  g.restore()
  for (const b of BEATS) {
    const q = calm ? (b / 0.92) * 0.8 + 0.1 : (t - b) / go
    if (q < 0 || q > 1.5) continue
    const p = lim(r.len - q * (far + 60), 2, r.len - 2)
    const [x, y, tx, ty] = at(r, p)
    const al = calm ? 0.85 : 1 - lim((q - 1) * 2)
    for (let j = 0; j < 3; j++) {
      const [e, c] = [r.w * (0.42 - j * 0.07), j * 11]
      g.strokeStyle = `rgb(255 236 190 / ${(al * (1 - j * 0.3)).toFixed(3)})`
      g.lineWidth = 7 - j * 1.6
      g.beginPath()
      // an arc that bends the way it is going
      g.moveTo(x - ty * e + tx * c, y + tx * e + ty * c)
      g.quadraticCurveTo(x - tx * (14 - c), y - ty * (14 - c), x + ty * e + tx * c, y - tx * e + ty * c)
      g.stroke()
    }
  }
}
/** The pipe that knocks, far from the hand: two pale lines all the way to where it ends. */
export function outline(g: G, r: Run, al: number) {
  for (const [c, wd] of [[`rgb(241 226 191 / ${al})`, r.w + 6], [LID, r.w]] as const) (trace(g, r), (g.strokeStyle = c), (g.lineWidth = wd), g.stroke())
}
/** Through any other pipe, the knock is only a push from that side. */
export function push(g: G, x: number, y: number, hx: number, hy: number, t: number, calm: boolean) {
  const an = Math.atan2(hy - y, hx - x)
  const d = Math.hypot(hx - x, hy - y)
  for (const b of BEATS) {
    const q = calm ? 0.4 + b * 0.4 : (t - b) / 0.8
    if (q < 0 || q > 1) continue
    const p = mix(24, Math.max(60, d - 110), q)
    g.strokeStyle = `rgb(255 214 170 / ${((1 - q) * 0.8 + 0.12).toFixed(3)})`
    g.lineWidth = 7
    g.lineCap = 'round'
    g.beginPath()
    g.arc(x, y, p, an - 0.3, an + 0.3)
    g.stroke()
  }
}
