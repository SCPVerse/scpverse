// SCP-073: paper, and what is left of it. A note is painted once on a canvas, so the very sheet the visitor read is the one
// that turns brown under his fingers, comes apart cell by cell and settles on the steel as dust.
import { NOTES, type Note } from './scp073-lines'
import type { Lang } from '../../i18n'

export const HANDF = "'Segoe Print', 'Patrick Hand', 'Bradley Hand', 'Chalkboard SE', 'Fredoka', cursive"
const rnd = (i: number) => {
  const v = Math.sin(i * 78.233 + 4.1) * 43758.5453
  return v - Math.floor(v)
}
type G2 = CanvasRenderingContext2D

/** Words with their places on the sheet. `~word~` comes out crossed. */
function lay(g: G2, text: string, w: number, size: number): { t: string; x: number; y: number; cut: boolean }[] {
  const out: { t: string; x: number; y: number; cut: boolean }[] = []
  let y = 0
  for (const para of text.split('\n')) {
    let x = 0
    for (const raw of para.split(/( +)/)) {
      const cut = /^~.+~$/.test(raw)
      const t = cut ? raw.slice(1, -1) : raw
      if (!t) continue
      const ww = g.measureText(t).width
      if (x > 0 && x + ww > w && t.trim()) (x = 0), y++
      if (t.trim() || x > 0) out.push({ t, x, y: y * size * 1.5, cut })
      x += ww
    }
    y++
  }
  return out
}

export interface Sheet { cv: HTMLCanvasElement; w: number; h: number; dpr: number; img: HTMLCanvasElement | null }
export const sheet = (w: number, h: number): Sheet => {
  const cv = document.createElement('canvas')
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  cv.style.width = `${w}px`
  cv.style.height = `${h}px`
  return { cv, w, h, dpr, img: null }
}

/** Cream paper with a torn top edge, ruled in pale blue. */
function stock(g: G2, w: number, h: number, seed: number) {
  g.beginPath()
  g.moveTo(0, 5)
  for (let i = 0; i <= 26; i++) g.lineTo((w * i) / 26, 1.5 + rnd(seed + i) * 5)
  g.lineTo(w, h - 1)
  g.lineTo(0, h)
  g.closePath()
  const q = g.createLinearGradient(0, 0, w * 0.4, h)
  q.addColorStop(0, '#fff8e6')
  q.addColorStop(1, '#f1e3c2')
  g.fillStyle = q
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = 'rgb(120 84 40 / .045)'
  for (let i = 0; i < 70; i++) g.fillRect(rnd(seed + i * 3) * w, rnd(seed + i * 5 + 1) * h, 1 + rnd(i) * 9, 1)
  g.restore()
}

/** One of the three notes, in the hand and with the ink it was written with. */
export function paintNote(s: Sheet, id: 'a' | 'b' | 'c', L: Lang, size: number) {
  const n: Note = NOTES[id]
  const g = s.cv.getContext('2d')!
  g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
  g.clearRect(0, 0, s.w, s.h)
  stock(g, s.w, s.h, id.charCodeAt(0))
  const pad = size * 1.05
  let top = size * 1.75
  if (n.stamp) {
    g.save()
    g.translate(pad, size * 0.95)
    g.rotate(-0.02)
    g.font = `800 ${Math.round(size * 0.88)}px Archivo, sans-serif`
    const w = g.measureText(n.stamp[L]).width
    g.strokeStyle = g.fillStyle = 'rgb(172 36 28 / .84)'
    g.lineWidth = 2.4
    g.strokeRect(0, 0, w + size * 0.9, size * 1.55)
    g.fillText(n.stamp[L], size * 0.45, size * 1.12)
    g.restore()
    top = size * 4
  }
  g.font = `600 ${size}px ${HANDF}`
  const words = lay(g, n.t[L], s.w - pad * 2, size)
  words.forEach((q, i) => {
    const ink = n.ink[0] + ((n.ink[1] - n.ink[0]) * i) / words.length
    g.fillStyle = `rgb(28 42 88 / ${ink.toFixed(2)})`
    g.fillText(q.t, pad + q.x, top + q.y + (rnd(i) - 0.5) * 1.6)
    // the pen skips: thin scratches of paper through the strokes
    if (ink < 0.62) {
      g.strokeStyle = 'rgb(248 238 214 / .8)'
      g.lineWidth = 1.2
      const ww = g.measureText(q.t).width
      for (let k = 0; k < 3; k++) {
        const y = top + q.y - size * (0.12 + rnd(i * 9 + k) * 0.6)
        g.beginPath()
        g.moveTo(pad + q.x, y)
        g.lineTo(pad + q.x + ww, y - 2)
        g.stroke()
      }
    }
    if (q.cut) {
      const ww = g.measureText(q.t).width
      g.strokeStyle = 'rgb(28 42 88 / .95)'
      g.lineWidth = 2.2
      g.beginPath()
      g.moveTo(pad + q.x - 2, top + q.y - size * 0.24)
      g.lineTo(pad + q.x + ww + 3, top + q.y - size * 0.4)
      g.moveTo(pad + q.x, top + q.y - size * 0.44)
      g.lineTo(pad + q.x + ww, top + q.y - size * 0.18)
      g.stroke()
    }
  })
  if (n.sign) {
    g.fillStyle = `rgb(28 42 88 / ${Math.max(0.34, n.ink[1])})`
    g.font = `700 ${size * 1.3}px ${HANDF}`
    g.fillText(n.sign, s.w - pad - size * 1.7, s.h - size * 0.75)
  }
}
/** The visitor's sheet, exactly as typed. `pad`, `top` and `line` are the ones of the field over it. */
export function paintOwn(s: Sheet, text: string, size: number, pad: number, top: number, line: number) {
  const g = s.cv.getContext('2d')!
  g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
  g.clearRect(0, 0, s.w, s.h)
  stock(g, s.w, s.h, 77)
  g.strokeStyle = 'rgb(84 128 170 / .34)'
  g.lineWidth = 1
  for (let y = top + line * 0.86; y < s.h - 10; y += line) {
    g.beginPath()
    g.moveTo(pad * 0.6, y)
    g.lineTo(s.w - pad * 0.6, y)
    g.stroke()
  }
  if (!text) return
  g.font = `600 ${size}px ${HANDF}`
  g.fillStyle = 'rgb(28 42 88)'
  let y = top + line * 0.72
  for (const para of text.split('\n')) {
    let now = ''
    for (const w of para.match(/\S+\s*|\s+/g) ?? []) {
      if (now && g.measureText((now + w).trimEnd()).width > s.w - pad * 2) {
        g.fillText(now, pad, y)
        now = ''
        y += line
      }
      now += w
    }
    g.fillText(now, pad, y)
    y += line
  }
}

// ------------------------------------------------------------------ rot
export interface Rot {
  /** k from 0 to 1. Calls back with the cells that have just gone, in pixels of the sheet. */
  at(k: number, gone: (x: number, y: number) => void): void
}
const CELL = 5
/** It starts where the fingers are (fx, fy, in pixels of the sheet) and runs outwards, never in a straight line. */
export function rot(s: Sheet, fx: number, fy: number): Rot {
  const img = document.createElement('canvas')
  img.width = s.cv.width
  img.height = s.cv.height
  img.getContext('2d')!.drawImage(s.cv, 0, 0)
  const nx = Math.ceil(s.w / CELL)
  const ny = Math.ceil(s.h / CELL)
  const far = Math.max(...[[0, 0], [s.w, 0], [0, s.h], [s.w, s.h]].map(([a, b]) => Math.hypot(a - fx, b - fy)))
  const when = new Float32Array(nx * ny)
  const soft = (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y)
    const u = x - ix, v = y - iy
    const q = (a: number, b: number) => rnd(a * 12.7 + b * 57.3)
    return (q(ix, iy) * (1 - u) + q(ix + 1, iy) * u) * (1 - v) + (q(ix, iy + 1) * (1 - u) + q(ix + 1, iy + 1) * u) * v
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = Math.hypot(i * CELL - fx, j * CELL - fy) / far
    when[j * nx + i] = Math.min(1, Math.max(0, d * 0.7 + soft(i / 6, j / 6) * 0.24 + rnd(j * nx + i) * 0.06))
  }
  const dead = new Uint8Array(nx * ny)
  return {
    at(k, gone) {
      const g = s.cv.getContext('2d')!
      const p = k * 1.32
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalCompositeOperation = 'source-over'
      g.clearRect(0, 0, s.cv.width, s.cv.height)
      g.drawImage(img, 0, 0)
      g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const q = j * nx + i
        const age = p - when[q]
        if (age <= 0) continue
        const [x, y] = [i * CELL, j * CELL]
        if (age > 0.3) {
          g.clearRect(x, y, CELL + 0.5, CELL + 0.5)
          if (!dead[q]) (dead[q] = 1), gone(x, y)
          continue
        }
        // cream, tea, bark
        const a = age / 0.3
        g.globalCompositeOperation = 'source-atop'
        g.fillStyle = `rgb(${Math.round(168 - a * 92)} ${Math.round(118 - a * 72)} ${Math.round(62 - a * 36)} / ${(0.2 + a * 0.74).toFixed(2)})`
        g.fillRect(x, y, CELL + 0.5, CELL + 0.5)
        g.globalCompositeOperation = 'source-over'
      }
    },
  }
}

// ------------------------------------------------------------------ dust
interface Mote { x: number; y: number; vx: number; vy: number; r: number; c: number; w: number }
const TONE = ['#b59465', '#a5835a', '#c4a677', '#8f6f48']
const BINS = 90
/** The heap lives in units of the man: x from -360 to 90, and it stays for the whole visit. */
export const X0 = -360
export const X1 = 90
export function dust(cv: HTMLCanvasElement) {
  let W = 1, H = 1, dpr = 1
  let map = { cx: 0, ty: 0, s: 1 }
  const heap = new Float32Array(BINS)
  let from: Float32Array | null = null
  let to: Float32Array | null = null
  let motes: Mote[] = []
  let dirty = true
  const LOW = 30
  const bx = (i: number) => X0 + ((X1 - X0) * (i + 0.5)) / BINS
  const draw = () => {
    const g = cv.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const { cx, ty, s } = map
    let top = 0
    for (const v of heap) top = Math.max(top, v)
    if (top > 0.3) {
      const y = ty + LOW * s
      g.save()
      // only where there is something: a flat bottom elsewhere would draw a line across the table
      let lo = 0
      let hi = BINS - 1
      while (lo < hi && heap[lo] < 0.2) lo++
      while (hi > lo && heap[hi] < 0.2) hi--
      // its shadow on the steel
      g.fillStyle = 'rgb(30 48 66 / .2)'
      g.beginPath()
      for (let i = lo; i <= hi; i++) g.lineTo(cx + bx(i) * s + 5 * s, y + Math.min(7, heap[i] * 0.45) * s + 2 * s)
      for (let i = hi; i >= lo; i--) g.lineTo(cx + bx(i) * s, y - Math.min(3, heap[i] * 0.2) * s)
      g.fill()
      const q = g.createLinearGradient(0, y - top * s, 0, y + 6 * s)
      q.addColorStop(0, '#cdb083')
      q.addColorStop(1, '#8f6f48')
      g.fillStyle = q
      g.beginPath()
      for (let i = lo; i <= hi; i++) g.lineTo(cx + bx(i) * s, y - heap[i] * s - (heap[i] > 0.5 ? rnd(i * 3) * 1.6 * s : 0))
      for (let i = hi; i >= lo; i--) g.lineTo(cx + bx(i) * s, y + Math.min(5, heap[i] * 0.34) * s)
      g.fill()
      for (let i = 0; i < 170; i++) {
        const b = Math.floor(rnd(i * 7) * BINS)
        if (heap[b] < 0.35) continue
        g.fillStyle = TONE[i % 4]
        const r = (0.7 + rnd(i) * 1.1) * s
        g.fillRect(cx + (bx(b) + (rnd(i * 5) - 0.5) * 6) * s, y - (heap[b] * rnd(i * 11) - 2.5) * s, r * 1.5, r)
      }
      g.restore()
    }
    for (const m of motes) {
      g.fillStyle = TONE[m.c]
      g.fillRect(m.x, m.y, m.r, m.r * 0.8)
    }
  }
  const land = (x: number, a: number) => {
    const i = Math.round(((x - map.cx) / map.s - X0) / ((X1 - X0) / BINS) - 0.5)
    for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k < BINS) heap[i + k] += a * [0.12, 0.22, 0.32, 0.22, 0.12][k + 2]
  }
  return {
    size(w: number, h: number, m: typeof map) {
      W = w
      H = h
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      map = m
      motes = []
      dirty = true
    },
    /** A crumb of paper leaves the sheet at x, y on the screen. */
    drop(x: number, y: number, still: boolean) {
      if (still) land(x + (rnd(x * 3 + y) - 0.5) * 60 * map.s, 0.5)
      else motes.push({ x, y, vx: (Math.random() - 0.5) * 34, vy: -8 + Math.random() * 26, r: 1.1 + Math.random() * 2.3, c: Math.floor(Math.random() * 4), w: Math.random() * 7 })
      dirty = true
    },
    busy: () => motes.length > 0,
    any: () => heap.some((v) => v > 0.3),
    /** Brush everything into one small heap at `at`; k from 0 to 1. */
    sweep(at: number, k: number) {
      if (!from) {
        from = heap.slice()
        const sum = heap.reduce((a, v) => a + v, 0)
        to = new Float32Array(BINS)
        let q = 0
        for (let i = 0; i < BINS; i++) q += to[i] = Math.exp(-(((bx(i) - at) / 34) ** 2)) + 0.4 * Math.exp(-(((bx(i) - at - 9) / 52) ** 2))
        for (let i = 0; i < BINS; i++) to[i] = Math.min(34, (to[i] / q) * sum)
      }
      for (let i = 0; i < BINS; i++) heap[i] = from[i] + (to![i] - from[i]) * k
      if (k >= 1) from = to = null
      dirty = true
    },
    step(dt: number, t: number) {
      if (motes.length) {
        const y1 = map.ty + LOW * map.s
        motes = motes.filter((m) => {
          m.vy += (64 - m.vy) * dt * 1.5
          m.vx += Math.sin(t * 2.4 + m.w) * 26 * dt - m.vx * dt * 1.2
          m.x += m.vx * dt
          m.y += m.vy * dt
          if (m.y < y1 - 1) return true
          land(m.x, 0.5)
          return false
        })
        dirty = true
      }
      if (dirty) (dirty = false), draw()
    },
  }
}
