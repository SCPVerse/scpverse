// P28: the drawing. A thing is a list of operations played again from the start, so undo is one pop, a save is small,
// and a merge is two lists inside a third. The space is 480 × 480; anything may be asked at any size.
import { COLORS, MATS, SHAPES, type P } from '../../data/create-lab'

export type Op =
  | { k: 's'; c: number; w: number; p: number[]; m?: 1 }
  | { k: 'e'; w: number; p: number[]; m?: 1 }
  | { k: 'f'; c: number; x: number; y: number; m?: 1 }
  | { k: 'h'; h: string; t: string; x: number; y: number; s: number; r: number; m?: 1; c?: number }
  | { k: 'u'; o: Op[]; q: Cut; x: number; y: number; s: number }
/** Which part of a drawing survives a merge. '' is all of it; 'z' is every other strip. */
export type Cut = '' | 'l' | 'r' | 't' | 'b' | 'y' | 'z'
export const S = 480

const paths = new Map<string, Path2D>()
const path = (d: string) => paths.get(d) ?? (paths.set(d, new Path2D(d)), paths.get(d)!)
const shapeOf = (id: string) => SHAPES.find((s) => s.id === id) ?? SHAPES[0]
const matOf = (id: string) => MATS.find((m) => m.id === id) ?? MATS[0]

/** What each material looks like, inside a shape that is already clipped. */
function texture(g: CanvasRenderingContext2D, id: string, line: string): void {
  g.strokeStyle = g.fillStyle = line
  g.lineWidth = 2.2
  g.lineCap = 'round'
  const l = (...p: number[]) => {
    g.beginPath()
    g.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.stroke()
  }
  if (id === 'wood') for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(-60, i * 11); g.bezierCurveTo(-20, i * 11 - 7, 15, i * 11 + 8, 60, i * 11 - 2); g.stroke() }
  else if (id === 'metal') { g.globalAlpha = 0.55; g.fillStyle = '#e8eef1'; g.fillRect(-34, -60, 14, 120); g.fillRect(-14, -60, 5, 120); g.globalAlpha = 1; g.fillStyle = line; for (const [x, y] of [[-38, -34], [38, -34], [-38, 36], [38, 36]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill() } }
  else if (id === 'glass') { g.lineWidth = 6; l(-30, 6, -8, -30); l(-20, 18, 4, -22) }
  else if (id === 'bone') { l(-12, -50, -4, -22, -14, -4, 0, 18); l(20, 50, 14, 26, 24, 10); l(-40, 24, -26, 30) }
  else if (id === 'fur') for (let i = 0; i < 46; i++) { const x = ((i * 37) % 100) - 50, y = ((i * 61) % 104) - 52; l(x, y, x + 3 + (i % 3), y + 9) }
  else if (id === 'paper') { g.lineWidth = 1.5; for (let i = -4; i < 6; i++) l(-60, i * 11, 60, i * 11); g.strokeStyle = '#e29a8d'; l(-30, -60, -30, 60) }
  else if (id === 'stone') for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(((i * 43) % 100) - 50, ((i * 71) % 100) - 50, 1.2 + (i % 3), 0, 7); g.fill() }
  else if (id === 'skin') { g.lineWidth = 1.6; g.globalAlpha = 0.6; l(-50, -10, -28, -4, -12, -16, 8, -8, 26, -20); l(-12, -16, -8, 14, 6, 30, 2, 50); l(8, -8, 30, 10, 50, 8); g.globalAlpha = 1 }
  else if (id === 'water') for (let i = -2; i < 4; i++) { g.lineWidth = 3; g.beginPath(); g.moveTo(-60, i * 19); for (let x = -60; x < 60; x += 20) g.quadraticCurveTo(x + 5, i * 19 - 8, x + 10, i * 19), g.quadraticCurveTo(x + 15, i * 19 + 8, x + 20, i * 19); g.stroke() }
  else if (id === 'cloth') { g.setLineDash([5, 5]); for (let i = -2; i < 3; i++) l(i * 24, -60, i * 24, 60), l(-60, i * 24, 60, i * 24); g.setLineDash([]) }
  else if (id === 'night') for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(((i * 47) % 100) - 50, ((i * 29) % 100) - 50, i % 7 ? 1.1 : 2.4, 0, 7); g.fill() }
}

export function drawShape(g: CanvasRenderingContext2D, id: string, material: string, color?: number): void {
  const s = shapeOf(id)
  const p = path(s.d)
  const ink = '#1d1a16'
  g.save()
  g.lineJoin = g.lineCap = 'round'
  if (id === 'eye') {
    g.fillStyle = '#fffaf0'
    g.fill(p)
    g.save()
    g.clip(p)
    g.fillStyle = color === undefined ? '#3f8f4f' : COLORS[color].c
    g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill()
    g.fillStyle = ink
    g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill()
    g.fillStyle = '#fff'
    g.beginPath(); g.arc(8, -8, 5, 0, 7); g.fill()
    g.restore()
  } else if (id === 'mouth') {
    g.fillStyle = color === undefined ? '#7a1a1f' : COLORS[color].c
    g.fill(p)
    g.save()
    g.clip(p)
    g.fillStyle = '#fffaf0'
    for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(i * 12 - 6, -34); g.lineTo(i * 12 + 6, -34); g.lineTo(i * 12, -6); g.fill() }
    g.restore()
  } else {
    const m = matOf(material)
    g.globalAlpha = material === 'glass' ? 0.62 : material === 'water' ? 0.82 : 1
    g.fillStyle = color === undefined ? m.base : COLORS[color].c
    g.fill(p)
    g.globalAlpha = 1
    g.save()
    g.clip(p)
    texture(g, m.id, m.line)
    g.restore()
    if (s.extra) {
      g.strokeStyle = material === 'night' ? m.line : ink
      g.lineWidth = 3
      g.stroke(path(s.extra))
    }
  }
  g.strokeStyle = ink
  g.lineWidth = 4
  g.stroke(p)
  g.restore()
}

const trace = (g: CanvasRenderingContext2D, p: number[]) => {
  g.beginPath()
  g.moveTo(p[0], p[1])
  if (p.length === 2) g.lineTo(p[0] + 0.1, p[1])
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}

/** Paint bucket. Returns false, and paints nothing, when the paint would run off the sheet. */
function flood(g: CanvasRenderingContext2D, x0: number, y0: number, color: string, k: number): boolean {
  const W = g.canvas.width
  const H = g.canvas.height
  const img = g.getImageData(0, 0, W, H)
  const d = new Uint32Array(img.data.buffer)
  const b = img.data
  const x = Math.round(x0 * k)
  const y = Math.round(y0 * k)
  if (x < 0 || y < 0 || x >= W || y >= H) return false
  const at = (y * W + x) * 4
  const [r, gr, bl, a] = [b[at], b[at + 1], b[at + 2], b[at + 3]]
  const near = (i: number) => {
    const j = i * 4
    if (a < 90) return b[j + 3] < 150
    return b[j + 3] > 90 && Math.abs(b[j] - r) + Math.abs(b[j + 1] - gr) + Math.abs(b[j + 2] - bl) < 70
  }
  const done = new Uint8Array(W * H)
  const heap = [y * W + x]
  done[heap[0]] = 1
  const out: number[] = []
  while (heap.length) {
    const i = heap.pop()!
    const cx = i % W
    const cy = (i / W) | 0
    if (a < 90 && (cx === 0 || cy === 0 || cx === W - 1 || cy === H - 1)) return false
    out.push(i)
    if (cx > 0 && !done[i - 1] && near(i - 1)) done[i - 1] = 1, heap.push(i - 1)
    if (cx < W - 1 && !done[i + 1] && near(i + 1)) done[i + 1] = 1, heap.push(i + 1)
    if (cy > 0 && !done[i - W] && near(i - W)) done[i - W] = 1, heap.push(i - W)
    if (cy < H - 1 && !done[i + W] && near(i + W)) done[i + W] = 1, heap.push(i + W)
  }
  const n = parseInt(color.slice(1), 16)
  const v = 0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)
  for (const i of out) d[i] = v
  // one pixel under the line, so no pale edge shows
  for (const i of out) for (const j of [i - 1, i + 1, i - W, i + W]) if (!done[j] && b[j * 4 + 3] < 250) d[j] = v
  g.putImageData(img, 0, 0)
  return true
}

/** Plays the list on a context whose canvas is a square of `k * 480`. */
export function play(g: CanvasRenderingContext2D, ops: Op[], k: number): void {
  for (const o of ops) step(g, o, k)
}
export function step(g: CanvasRenderingContext2D, o: Op, k: number): boolean {
  g.save()
  g.setTransform(k, 0, 0, k, 0, 0)
  g.lineCap = g.lineJoin = 'round'
  let ok = true
  if (o.k === 's' || o.k === 'e') {
    if (o.k === 'e') g.globalCompositeOperation = 'destination-out'
    g.strokeStyle = o.k === 's' ? COLORS[o.c].c : '#000'
    g.lineWidth = o.w
    trace(g, o.p)
    if (o.m) trace(g, o.p.map((v, i) => (i % 2 ? v : S - v)))
  } else if (o.k === 'f') {
    g.setTransform(1, 0, 0, 1, 0, 0)
    ok = flood(g, o.x, o.y, COLORS[o.c].c, k)
    if (o.m) ok = flood(g, S - o.x, o.y, COLORS[o.c].c, k) || ok
  } else if (o.k === 'h') {
    for (const side of o.m ? [1, -1] : [1]) {
      g.save()
      g.translate(side > 0 ? o.x : S - o.x, o.y)
      g.scale(side, 1)
      g.rotate((o.r * Math.PI) / 180)
      g.scale(o.s / 100, o.s / 100)
      drawShape(g, o.h, o.t, o.c)
      g.restore()
    }
  } else {
    const c = sheet(o.o, k)
    if (o.q) {
      g.beginPath()
      if (o.q === 'l') g.rect(0, 0, S / 2, S)
      else if (o.q === 'r') g.rect(S / 2, 0, S / 2, S)
      else if (o.q === 't') g.rect(0, 0, S, S / 2)
      else if (o.q === 'b') g.rect(0, S / 2, S, S / 2)
      else for (let i = o.q === 'z' ? 1 : 0; i < 12; i += 2) g.rect(0, (i * S) / 12, S, S / 12)
      g.clip()
    }
    g.translate(o.x, o.y)
    g.scale(o.s / 100, o.s / 100)
    g.drawImage(c, 0, 0, S, S)
  }
  g.restore()
  return ok
}
/** A new canvas with the drawing on it. */
export function sheet(ops: Op[], k = 1.25): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = Math.round(S * k)
  play(c.getContext('2d', { willReadFrequently: ops.some((o) => o.k === 'f') })!, ops, k)
  return c
}
/** The painted part, cut close, with where its centre and its feet were. */
export function sprite(ops: Op[], k = 1.25): { c: HTMLCanvasElement; w: number; h: number; x: number; y: number; empty: boolean } {
  const all = sheet(ops, k)
  const W = all.width
  const b = all.getContext('2d')!.getImageData(0, 0, W, W).data
  let [x0, y0, x1, y1] = [W, W, -1, -1]
  for (let y = 0; y < W; y += 2) for (let x = 0; x < W; x += 2) if (b[(y * W + x) * 4 + 3] > 30) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  if (x1 < 0) return { c: all, w: S, h: S, x: 0, y: 0, empty: true }
  x0 = Math.max(0, x0 - 3)
  y0 = Math.max(0, y0 - 3)
  const w = Math.min(W, x1 + 5) - x0
  const h = Math.min(W, y1 + 5) - y0
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  c.getContext('2d')!.drawImage(all, -x0, -y0)
  return { c, w: w / k, h: h / k, x: x0 / k, y: y0 / k, empty: false }
}

/** The four ways two of them become one. */
export function join(a: Op[], b: Op[]): Op[][] {
  const put = (o: Op[], q: Cut, size = 380, dy = 0): Op => {
    const s = sprite(o, 0.5)
    const f = Math.min(size / s.h, size / s.w)
    return { k: 'u', o, q, x: Math.round(S / 2 - (s.x + s.w / 2) * f), y: Math.round(S / 2 + dy - (s.y + s.h / 2) * f), s: Math.round(f * 100) }
  }
  return [[put(a, 'l'), put(b, 'r')], [put(b, 't'), put(a, 'b')], [put(a, ''), put(b, '', 170, 20)], [put(a, 'y'), put(b, 'z')]]
}

/** The topmost shape under a point, or -1. A stroke on top of it hides it. */
export function shapeAt(ops: Op[], x: number, y: number): { i: number; mirrored: boolean } {
  const g = document.createElement('canvas').getContext('2d')!
  for (let i = ops.length - 1; i >= 0; i--) {
    const o = ops[i]
    if (o.k !== 'h') continue
    for (const m of o.m ? [false, true] : [false]) {
      const dx = (m ? S - x : x) - o.x
      const dy = y - o.y
      const a = (-o.r * Math.PI) / 180
      const f = 100 / o.s
      if (g.isPointInPath(path(shapeOf(o.h).d), (dx * Math.cos(a) - dy * Math.sin(a)) * f, (dx * Math.sin(a) + dy * Math.cos(a)) * f)) return { i, mirrored: m }
    }
  }
  return { i: -1, mirrored: false }
}

/** Keeps the drawing the same with far fewer points (Ramer, Douglas and Peucker). */
export function thin(p: number[], e = 0.6): number[] {
  const n = p.length / 2
  if (n < 3) return p.map((v) => Math.round(v))
  const keep = new Uint8Array(n)
  keep[0] = keep[n - 1] = 1
  const stack: [number, number][] = [[0, n - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()!
    const [ax, ay, bx, by] = [p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1]]
    const len = Math.hypot(bx - ax, by - ay) || 1
    let far = 0
    let at = -1
    for (let i = a + 1; i < b; i++) {
      const d = len === 1 ? Math.hypot(p[i * 2] - ax, p[i * 2 + 1] - ay) : Math.abs((by - ay) * p[i * 2] - (bx - ax) * p[i * 2 + 1] + bx * ay - by * ax) / len
      if (d > far) [far, at] = [d, i]
    }
    if (far > e) {
      keep[at] = 1
      stack.push([a, at], [at, b])
    }
  }
  const out: number[] = []
  for (let i = 0; i < n; i++) if (keep[i]) out.push(Math.round(p[i * 2]), Math.round(p[i * 2 + 1]))
  return out
}

const flat = (ops: Op[]): Op[] => ops.flatMap((o) => (o.k === 'u' ? flat(o.o) : [o]))
const NUM: [string[], string[], string[]] = [['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'], ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito']]
const FEM = new Set(['bottle', 'door', 'key', 'chair', 'screen', 'gear', 'house', 'leaf', 'leg', 'hand', 'wing', 'mouth'])
const list = (l: string[], and: string) => (l.length < 2 ? (l[0] ?? '') : `${l.slice(0, -1).join(', ')}${and}${l[l.length - 1]}`)

/** What a clerk would write after looking at the drawing: size, material, parts, colour. True to what is there. */
export function describe(ops: Op[]): P[] {
  const all = flat(ops)
  const sp = sprite(ops, 0.5)
  if (sp.empty) return []
  const cm = (v: number) => Math.max(5, Math.round(v / 40) * 5)
  const out: P[] = []
  const shapes = all.filter((o) => o.k === 'h')
  const mats = [...new Set(shapes.filter((o) => !shapeOf(o.h).own).map((o) => o.t))].slice(0, 3).map(matOf)
  const [h, w] = [cm(sp.h), cm(sp.w)]
  const size: P = [`It is about ${h} centimetres tall and ${w} wide`, `Tem cerca de ${h} centímetros de altura por ${w} de largura`]
  out.push(mats.length ? [`${size[0]}, made of ${list(mats.map((m) => m.of[0]), ' and ')}.`, `${size[1]}, em ${list(mats.map((m) => m.of[1]), ' e ')}.`] : [`${size[0]}. The laboratory could not name the material.`, `${size[1]}. O laboratório não soube dizer de que material é feito.`])
  const parts = new Map<string, number>()
  shapes.forEach((o) => shapeOf(o.h).one && parts.set(o.h, (parts.get(o.h) ?? 0) + (o.m ? 2 : 1)))
  const say = [...parts].slice(0, 4).map(([id, n]): P => {
    const s = shapeOf(id)
    return n === 1 ? s.one! : [`${NUM[0][n] ?? n} ${s.more![0]}`, `${NUM[FEM.has(id) ? 2 : 1][n] ?? n} ${s.more![1]}`]
  })
  // half of a drawing may be hidden in a merge: then nobody counts legs
  if (say.length && !ops.some((o) => o.k === 'u')) out.push([`Staff can make out ${list(say.map((x) => x[0]), ' and ')}.`, `Dá para reconhecer ${list(say.map((x) => x[1]), ' e ')}.`])
  const ink = new Map<number, number>()
  all.forEach((o) => {
    if (o.k === 's') ink.set(o.c, (ink.get(o.c) ?? 0) + o.w * o.p.length)
    if (o.k === 'f') ink.set(o.c, (ink.get(o.c) ?? 0) + 4000)
  })
  const top = [...ink].filter(([c]) => c !== 0).sort((a, b) => b[1] - a[1])[0]
  if (top) out.push([`The colour people remember afterwards is ${COLORS[top[0]].name[0]}.`, `A cor de que as pessoas se lembram depois é ${COLORS[top[0]].name[1]}.`])
  else if (ink.has(0) && !shapes.length) out.push(['It is black, and it stays black under every light we tried.', 'É preto, e continua preto com qualquer luz que testamos.'])
  return out
}

const pick = <X,>(l: readonly X[]): X => l[Math.floor(Math.random() * l.length)]
/** For who would rather not draw: a thing made of a few shapes that make sense together. */
export function conjure(): Op[] {
  const m = pick(MATS).id
  const m2 = pick(MATS).id
  const body = pick(['box', 'egg', 'blob', 'tube', 'bottle', 'house', 'book', 'door', 'screen', 'ball', 'chair', 'cone'])
  const tall = 150 + Math.floor(Math.random() * 90)
  const cy = 250
  const r = tall / 2
  const o: Op[] = []
  const add = (h: string, t: string, x: number, y: number, s: number, rot = 0, mir = false) => o.push({ k: 'h', h, t, x: Math.round(x), y: Math.round(y), s: Math.round(s), r: rot, ...(mir ? { m: 1 as const } : {}) })
  const back = pick(['wing', 'horn', 'leaf', 'hand', 'tail', ''])
  if (back === 'wing') add('wing', m2, 240 + r * 1.15, cy - 30, tall * 0.62, -8, true)
  if (back === 'leaf') add('leaf', m2, 240 + r * 0.6, cy - r - 14, tall * 0.4, -30, true)
  if (back === 'horn') add('horn', m2, 240 + r * 0.55, cy - r - 8, tall * 0.36, 0, true)
  if (back === 'hand') add('hand', m2, 240 + r * 1.2, cy + 10, tall * 0.44, 62, true)
  if (back === 'tail') add('tail', m2, 240 + r * 1.25, cy + r * 0.5, tall * 0.55)
  if (Math.random() < 0.55) add('leg', m2, 240 + r * 0.42, cy + r + 18, tall * 0.36, 0, true)
  add(body, m, 240, cy, tall)
  const eyes = pick([1, 1, 2, 2, 3, 0])
  if (eyes !== 2 && eyes) add('eye', m, 240, cy - r * 0.2, tall * 0.34)
  if (eyes >= 2) add('eye', m, 240 + r * (eyes === 3 ? 0.56 : 0.36), cy - r * (eyes === 3 ? 0.5 : 0.18), tall * 0.24, 0, true)
  if (Math.random() < 0.4) add('mouth', m, 240, cy + r * 0.42, tall * 0.34)
  return o
}
