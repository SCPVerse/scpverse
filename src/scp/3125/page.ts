// SCP-3125, The Escapee. An idea: whoever puts all of it together is seen by it and dies. One gesture from start to end, dragging.
// 1 five sheets on the window of a laboratory, and the last one is the mistake · 2 the same sheets on a desk of the Division, where
// taking a sheet down changes nothing and only the bottle does · 3 the file everybody may read, and a box to take in · 4 a white room
// where the finished figure does nothing · 5 pushing the sheets away until the room is the one clean spot in a world of strokes ·
// 6 empty hands, three minutes of gas · 7 the window again. The street outside was drawn with those strokes from the first screen on
// (art.ts), and the page never says so in words.
import './style.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { bed, note } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import { focusEnd, setHere } from '../../ui/here'
import { cameFrom } from '../../ui/history'
import { getNote, setNote } from '../../store'
import { heavy, INK, inkFigure, SEGS, street, TURN, viewOf } from './art'
import { boxArt, jarArt, lampArt, pileArt } from './things'
import { END_FILE, FILE, HERE, OURS, T, TAGS, x } from './lines'

interface Box { x: number; y: number; w: number; h: number }
interface Thing { x: number; y: number; r: number }
interface Rod { x: number; y: number; ux: number; uy: number; l: number; w: number; arm: number; late: number }
type Item = 'jar' | 'box' | 'pile'
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
/** The five sheets on a unit square. The last one is the middle, where the five strokes meet. */
const SLOT: Box[] = [{ x: 0, y: 0, w: 0.67, h: 0.35 }, { x: 0.65, y: 0, w: 0.35, h: 0.67 }, { x: 0.33, y: 0.65, w: 0.67, h: 0.35 }, { x: 0, y: 0.33, w: 0.35, h: 0.67 }, { x: 0.27, y: 0.26, w: 0.46, h: 0.48 }]
const LAST = 4
/** Which stroke turns first. */
const ORDER = [4, 0, 3, 1, 2]

function mount(ctx: PageCtx): void {
  const { root, L } = ctx, calm = ctx.reduced
  const stage = root.querySelector<HTMLElement>('.e3')!, cv = stage.querySelector('canvas')!, g = cv.getContext('2d')!
  const q = <E extends HTMLElement>(s: string) => stage.querySelector<E>(s)!
  const glass = q('.e3-g'), cap = q('.e3-t'), next = q<HTMLButtonElement>('.e3-nx'), file = q('.e3-file'), end = q('.e3-end'), size = q('.e3-size'), tags = [...stage.querySelectorAll<HTMLElement>('.e3-tag')]
  const sheetB = [...stage.querySelectorAll<HTMLButtonElement>('.e3-sh')], itemB = Object.fromEntries([...stage.querySelectorAll<HTMLButtonElement>('.e3-it')].map((b) => [b.dataset.i, b])) as Record<Item, HTMLButtonElement>

  // ------------------------------------------------ where things are
  let W = 0, H = 0, D = 1, slim = false, win: Box = { x: 0, y: 0, w: 1, h: 1 }, asm: Box = win, deskY = 0
  const was = document.createElement('canvas'), roomC = document.createElement('canvas'), roomDark = document.createElement('canvas')
  let sheetC: HTMLCanvasElement[] = [], rods: Rod[][] = [], field: HTMLCanvasElement | null = null
  let step = 1, trial = 0
  // what the hand did shows and stays: warm paper, lit strokes, tape on the four corners. A sheet the clock brought has none of it
  const hand = SLOT.map(() => false)
  let flash: { i: number; t: number } | null = null, lit: HTMLCanvasElement | null = null
  /** How much light the desk of step 2 has lost, a part for each stroke that turned without the bottle. */
  let dim = 0, dimTo = 0
  /** The lamp turned on the bottle, once the strokes begin to turn; and the loose sheet swaying, to call whoever waits. */
  let spot = 0, spotTo = 0, sway = 0
  const pos: Thing[] = SLOT.map(() => ({ x: 0, y: 0, r: 0 })), placed = SLOT.map(() => false)
  const item: Record<Item, Thing> = { jar: { x: 0, y: 0, r: 0 }, box: { x: 0, y: 0, r: 0 }, pile: { x: 0, y: 0, r: 0 } }
  let shown: Item | null = null
  const slot = (i: number): Thing => ({ x: asm.x + (SLOT[i].x + SLOT[i].w / 2) * asm.w, y: asm.y + (SLOT[i].y + SLOT[i].h / 2) * asm.h, r: 0 })
  const wide = () => asm.w > asm.h
  /** Where a loose sheet waits: the second is a finger away from its place, and each one after it is farther. */
  const waits = (i: number): Thing => {
    const s = slot(i)
    if (i === 1) return { x: Math.min(s.x + 34, win.x + win.w - (SLOT[1].w * asm.w) / 2 - 12), y: s.y + (slim ? 42 : 30), r: 0.1 }
    const [fx, fy, r] = (wide() ? [[0.88, 0.86, -0.12], [0.1, 0.84, 0.14], [0.9, 0.24, -0.16]] : [[0.62, 0.93, -0.1], [0.24, 0.9, 0.12], [0.5, 0.13, -0.13]])[i - 2]
    const hw = (SLOT[i].w * asm.w) / 2, hh = (SLOT[i].h * asm.h) / 2
    return { x: lim(win.x + win.w * fx, win.x + hw + 4, win.x + win.w - hw - 4), y: lim(win.y + win.h * fy, win.y + hh + 6, win.y + win.h - hh - 8), r }
  }
  const home = (i: Item): Thing => i === 'jar' ? (trial > 1 ? { x: W * (slim ? 0.8 : 0.72), y: deskY + (H - deskY) * (slim ? 0.5 : 0.52), r: 0 } : { x: W * (slim ? 0.66 : 0.72), y: deskY + (slim ? 44 : 52), r: 0 }) : i === 'box' ? { x: slim ? W * 0.27 : W * 0.4, y: H - (slim ? 70 : 74), r: 0 } : { x: slim ? W * 0.74 : W * 0.8, y: slim ? H - 176 : H * 0.79, r: -0.05 }
  const goal = (i: Item): Thing => i === 'jar' ? { x: home('jar').x, y: H - 14, r: 0 } : i === 'box' ? { x: door().x + door().w / 2, y: door().y + door().h + 12, r: 0 } : { x: table().x + table().w * 0.55, y: table().y + 4, r: 0 }
  const door = (): Box => step === 6 ? (slim ? { x: W * 0.5 - 74, y: 110, w: 148, h: 250 } : { x: W * 0.5 - 120, y: 118, w: 240, h: H * 0.72 - 118 }) : slim ? { x: W - 150, y: H - 268, w: 122, h: 186 } : { x: W * 0.66, y: 130, w: Math.min(290, W * 0.22), h: H - 130 - 118 }
  const table = (): Box => slim ? { x: -20, y: H - 226, w: W * 0.52, h: 70 } : { x: W * 0.05, y: H * 0.68, w: W * 0.26, h: 70 }
  const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * D)); c.height = Math.max(1, Math.round(h * D)); const k = c.getContext('2d')!; k.scale(D, D); return [c, k] as const }

  function layout(): void {
    slim = W < 700
    deskY = slim ? H - 238 : H - Math.max(176, Math.min(230, H * 0.25))
    win = slim ? { x: 14, y: 76, w: W - 28, h: deskY - 76 - 16 } : { x: W * 0.15, y: 78, w: W * 0.7, h: deskY - 78 - 20 }
    const area = step === 4 || step === 5 ? { x: slim ? 8 : W * 0.1, y: slim ? 84 : 84, w: slim ? W - 16 : W * 0.8, h: slim ? H - 84 - 170 : H - 84 - 150 } : win
    if (step === 4 || step === 5) win = area
    const land = area.w > area.h * 1.15, w = land ? Math.min(area.w * 0.62, area.h * 0.9 * 1.45) : area.w * (step === 4 ? 0.98 : 0.9), h = land ? w / 1.45 : Math.min(area.h * (step === 4 ? 0.9 : 0.72), w * 1.2)
    asm = { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) / 2, w, h }
  }
  /** The middle of the figure and its scale, in the frame of the joined sheets. */
  const figure = () => ({ cx: asm.w * 0.49, cy: asm.h * 0.5, k: Math.max(asm.w / 11.5, asm.h / 8) })

  function sheets(): void {
    const f = figure(), c = Math.cos(TURN), s = Math.sin(TURN)
    // long strokes go in pieces, because a piece is what turns
    const all: Rod[] = []
    for (const o of SEGS) {
      const x0 = f.cx + (o.a * c - o.b * s) * f.k, y0 = f.cy + (o.a * s + o.b * c) * f.k, x1 = f.cx + (o.c * c - o.d * s) * f.k, y1 = f.cy + (o.c * s + o.d * c) * f.k
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 24)); if (!len) continue
      for (let i = 0; i < n; i++) { const X = x0 + ((x1 - x0) * i) / n, Y = y0 + ((y1 - y0) * i) / n; if (X < -20 || Y < -20 || X > asm.w + 20 || Y > asm.h + 20) continue; all.push({ x: X, y: Y, ux: (x1 - x0) / len, uy: (y1 - y0) / len, l: len / n, w: heavy(o.lvl), arm: o.arm, late: lim(Math.hypot(X - f.cx, Y - f.cy) / Math.hypot(asm.w, asm.h) * 1.6) }) }
    }
    rods = SLOT.map((o) => { const a = o.x * asm.w - 16, b = o.y * asm.h - 16, w = o.w * asm.w + 32, h = o.h * asm.h + 32; return all.filter((r) => r.x > a && r.y > b && r.x < a + w && r.y < b + h) })
    const [lc, lk] = canvas(asm.w, asm.h); lk.translate(f.cx, f.cy); inkFigure(lk, f.k, { colour: '#ffb21f', thick: 3.4 }); lit = lc
    sheetC = SLOT.map((o) => {
      const [cc, k] = canvas(o.w * asm.w, o.h * asm.h)
      k.translate(f.cx - o.x * asm.w, f.cy - o.y * asm.h); inkFigure(k, f.k)
      return cc
    })
  }

  // ------------------------------------------------ the rooms, painted once for each size
  const WALL = { lab: ['#2c4650', '#223840', '#d8c39c', '#8b5f3e'], desk: ['#4b4560', '#3a354d', '#cbb8a2', '#6d4334'] } as const
  const isDesk = () => step === 1 || step === 2 || step === 7
  const lampAt = () => ({ x: slim ? W * 0.14 : W * 0.085, y: deskY + (slim ? 40 : 46), k: slim ? 0.74 : 1.15 })
  /** The desks beside this one, by their lamps. */
  const others = () => slim ? [{ x: W * 0.93, y: deskY + 20, k: 0.5 }] : [{ x: W * 0.925, y: deskY + 26, k: 0.72 }, { x: W * 0.02, y: deskY + 14, k: 0.6 }]
  function rooms(): void {
    for (const [c, dark] of [[roomC, false], [roomDark, true]] as const) {
      c.width = cv.width; c.height = cv.height
      const k = c.getContext('2d')!; k.setTransform(D, 0, 0, D, 0, 0)
      if (isDesk()) deskRoom(k, step === 1 ? 'lab' : 'desk', dark)
      else if (!dark) step === 3 ? hall(k) : white(k)
    }
  }
  const box = (k: CanvasRenderingContext2D, b: Box, c: string | CanvasGradient) => { k.fillStyle = c; k.fillRect(b.x, b.y, b.w, b.h) }
  function deskRoom(k: CanvasRenderingContext2D, kind: 'lab' | 'desk', dark: boolean): void {
    const [a, b, frame, wood] = WALL[kind]
    const wall = k.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, a); wall.addColorStop(1, b); box(k, { x: 0, y: 0, w: W, h: H }, wall)
    k.save(); k.beginPath(); k.rect(win.x, win.y, win.w, win.h); k.clip(); k.translate(win.x, win.y); street(k, win.w, win.h, kind); k.restore()
    // the frame: a sash window, and the light it lets in on its own edges
    const t = slim ? 9 : 15
    k.strokeStyle = frame; k.lineWidth = t; k.strokeRect(win.x - t / 2, win.y - t / 2, win.w + t, win.h + t)
    k.strokeStyle = 'rgb(255 214 150 / 0.55)'; k.lineWidth = 2; k.strokeRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2)
    box(k, { x: win.x - t * 2, y: win.y + win.h + t, w: win.w + t * 4, h: 9 }, frame)
    // the desk
    const d = k.createLinearGradient(0, deskY, 0, H); d.addColorStop(0, wood); d.addColorStop(1, '#3a2220'); box(k, { x: 0, y: deskY, w: W, h: H - deskY }, d)
    const sh = k.createLinearGradient(0, deskY, 0, deskY + 60); sh.addColorStop(0, 'rgb(255 205 140 / 0.3)'); sh.addColorStop(1, 'rgb(255 205 140 / 0)'); box(k, { x: win.x, y: deskY, w: win.w, h: 60 }, sh)
    k.strokeStyle = 'rgb(20 10 14 / 0.16)'; k.lineWidth = 1.5
    for (let i = 1; i < 6; i++) { const y = deskY + ((H - deskY) * i * i) / 30; k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(W * 0.3, y + 6, W * 0.6, y - 5, W, y + 3); k.stroke() }
    if (dark) { k.fillStyle = 'rgb(12 12 26 / 0.62)'; k.beginPath(); k.rect(0, 0, W, H); k.rect(win.x, win.y, win.w, win.h); k.fill('evenodd') }
  }
  function hall(k: CanvasRenderingContext2D): void {
    const f = slim ? H - 82 : H - 118, wall = k.createLinearGradient(0, 0, 0, f)
    wall.addColorStop(0, '#5a5a72'); wall.addColorStop(1, '#7b7a8c'); box(k, { x: 0, y: 0, w: W, h: f }, wall)
    box(k, { x: 0, y: f, w: W, h: H - f }, '#3f3c4e'); box(k, { x: 0, y: f - 12, w: W, h: 12 }, '#4d4b60')
    const d = door(); box(k, { x: d.x - 18, y: d.y - 18, w: d.w + 36, h: d.h + 18 }, '#b9bcc6'); box(k, { x: d.x - 8, y: d.y - 8, w: d.w + 16, h: d.h + 8 }, '#6d7180')
  }
  function white(k: CanvasRenderingContext2D): void {
    const f = H - (slim ? 150 : H * 0.17); box(k, { x: 0, y: 0, w: W, h: H }, '#f4f6f7')
    box(k, { x: 0, y: f, w: W, h: H - f }, '#e9ecee'); k.strokeStyle = '#d3d8dc'; k.lineWidth = 2; k.beginPath(); k.moveTo(0, f); k.lineTo(W, f); k.stroke()
    if (step === 6) {
      const d = door(), t = table(); box(k, { x: d.x - 14, y: d.y - 14, w: d.w + 28, h: d.h + 14 }, '#d9dee2')
      // on a phone the legs stop at the floor, above the caption
      const leg = slim ? f - t.y - 12 : H - t.y - 60
      box(k, { x: t.x, y: t.y, w: t.w, h: 12 }, '#cfd5da'); box(k, { x: t.x + 16, y: t.y + 12, w: 10, h: leg }, '#dbe0e4'); box(k, { x: t.x + t.w - 28, y: t.y + 12, w: 10, h: leg }, '#dbe0e4')
      // what the others left
      const col = ['#eceef4', '#dfe3ee', '#e9e4d6', '#e3e8ea']
      for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j * 2; i++) { k.save(); k.translate(t.x + t.w * (0.2 + j * 0.27) + (j ? 0 : 8), t.y - 3 - i * 5); k.rotate(Math.sin(i * 5 + j) * 0.05); box(k, { x: -t.w * 0.12, y: -4, w: t.w * 0.24, h: 5 }, col[(i + j) % 4]); k.strokeStyle = '#b9c0c8'; k.lineWidth = 1; k.strokeRect(-t.w * 0.12, -4, t.w * 0.24, 5); k.restore() }
    }
  }

  // ------------------------------------------------ what moves
  const turn = [0, 0, 0, 0, 0], turnTo = [0, 0, 0, 0, 0]
  let lampOn = 1, lampTo = 1, near = 1, nearTo = 1, blank = 0, blankTo = 0, zoom = 0, zoomTo: number | null = null, open = 0, openTo = 0, trace = 0, traceTo = 0
  let trans: { how: 'pan' | 'doors' | 'fog' | 'fade'; t: number; dur: number } | null = null
  let fly: { o: Thing; from: Thing; to: Thing; t: number; dur: number; then: () => void } | null = null
  let raf = 0, last = 0, busy = false
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  const toward = (v: number, to: number, by: number) => (calm ? to : v < to ? Math.min(to, v + by) : Math.max(to, v - by))
  function frame(now: number): void {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    let on = false
    const go2 = (v: number, to: number, by: number) => { const n = toward(v, to, by * dt); if (n !== to) on = true; return n }
    for (let i = 0; i < 5; i++) turn[i] = go2(turn[i], turnTo[i], 0.42)
    if (flash) { flash.t += dt / 1.1; if (flash.t >= 1 || calm) flash = null; else on = true }
    spot = go2(spot, spotTo, 1.4); if (sway) { sway = Math.max(0, sway - dt / 1.6); on = true }
    dim = go2(dim, dimTo, 0.5); lampOn = go2(lampOn, lampTo, 1.1); near = go2(near, nearTo, 0.8); blank = go2(blank, blankTo, 0.75); open = go2(open, openTo, 1); trace = go2(trace, traceTo, 0.15)
    if (zoomTo !== null) { zoom = go2(zoom, zoomTo, zoomTo ? 0.24 : 0.8); if (zoom === zoomTo) { zoomTo = null; onZoom() } else words() }
    if (fly) { fly.t = calm ? 1 : Math.min(1, fly.t + dt / fly.dur); const e = ease(fly.t), f = fly; f.o.x = f.from.x + (f.to.x - f.from.x) * e; f.o.y = f.from.y + (f.to.y - f.from.y) * e; f.o.r = f.from.r + (f.to.r - f.from.r) * e; if (f.t === 1) { fly = null; f.then() } else on = true }
    if (trans) { trans.t += dt / trans.dur; if (trans.t >= 1) { trans = null; stage.classList.remove('is-moving'); arrived() } else on = true }
    draw(); seat()
    if (on || trans || fly) raf = requestAnimationFrame(frame)
  }

  function rodsOf(i: number): void {
    const f = figure(), h = Math.max(asm.w, asm.h) * 0.3, long = slim ? 26 : 38
    g.fillStyle = INK; g.beginPath()
    for (const r of rods[i]) {
      const t = ease(lim(turn[r.arm] * 1.7 - r.late * 0.7))
      if (!t) { const nx = -r.uy * r.w * 0.5, ny = r.ux * r.w * 0.5, X = r.x + r.ux * r.l, Y = r.y + r.uy * r.l; g.moveTo(r.x + nx, r.y + ny); g.lineTo(X + nx, Y + ny); g.lineTo(X - nx, Y - ny); g.lineTo(r.x - nx, r.y - ny); g.closePath(); continue }
      // a rod in space: its foot stays on the sheet and its free end comes round to whoever is standing in front of the glass
      const ex = f.cx - r.x, ey = f.cy - r.y, m = Math.hypot(ex, ey, h)
      let dx = r.ux * (1 - t) + (ex / m) * t, dy = r.uy * (1 - t) + (ey / m) * t, dz = (h / m) * t
      const n = Math.hypot(dx, dy, dz) || 1; dx /= n; dy /= n; dz /= n
      const l = r.l + (Math.max(long, r.l * 1.5) - r.l) * t, X = r.x + dx * l, Y = r.y + dy * l
      const a = Math.atan2(Y - r.y, X - r.x), w0 = r.w * (0.5 - t * 0.28), w1 = r.w * (0.5 + t * 0.2) + t * (0.2 + (slim ? 0.5 : 0.9) * dz * dz), sx = -Math.sin(a), sy = Math.cos(a)
      g.moveTo(r.x + sx * w0, r.y + sy * w0); g.lineTo(X + sx * w1, Y + sy * w1); g.arc(X, Y, w1, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(r.x - sx * w0, r.y - sy * w0); g.closePath()
    }
    g.fill()
  }
  const tapes = (w: number, h: number, i: number) => { g.fillStyle = 'rgb(244 226 170 / 0.72)'; const t = Math.min(34, w * 0.2); for (const [X, Y, r] of [[t * 0.35, t * 0.25, -0.7], [w - t * 0.35, t * 0.25, 0.7], ...(i === LAST ? [[t * 0.35, h - t * 0.25, 0.7], [w - t * 0.35, h - t * 0.25, -0.7]] : [])]) { g.save(); g.translate(X, Y); g.rotate(r); g.fillRect(-t / 2, -t * 0.19, t, t * 0.38); g.restore() } }
  const flat = () => blank < 1 && !turn.some((v) => v > 0)
  function sheet(i: number): void {
    if (few && i > few) return
    const o = SLOT[i], w = o.w * asm.w, h = o.h * asm.h, p = pos[i], paper = step === 4 || step === 5
    // the press of the fingers, as it takes hold
    const press = flash?.i === i ? 1 + 0.06 * lim(1 - flash.t * 4) : 1
    // only the loose one has a corner come unstuck, and a shadow: it is told apart before anybody touches it
    const free = i === loose(), c = free ? Math.min(54, w * 0.24, h * 0.3) : 0
    g.save(); g.translate(p.x, p.y); g.rotate(p.r + (free ? Math.sin(sway * Math.PI * 7) * 0.06 * sway : 0)); g.scale(press, press); g.translate(-w / 2, -h / 2)
    if (held?.what === i || lifted === i || free) { g.shadowColor = 'rgb(20 16 40 / 0.6)'; g.shadowBlur = 18 * D; g.shadowOffsetY = 8 * D }
    const outline = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(w - c, 0); g.lineTo(w, c); g.lineTo(w, h); g.lineTo(0, h); g.closePath() }
    g.fillStyle = paper ? 'rgb(226 232 244 / 0.72)' : `rgb(233 238 250 / ${0.62 + blank * 0.36})`; outline(); g.fill(); g.shadowColor = 'transparent'
    if (hand[i] && !paper && blank < 1) { g.fillStyle = `rgb(255 208 120 / ${0.3 * (1 - blank)})`; g.fillRect(0, 0, w, h) }
    g.strokeStyle = paper ? 'rgb(150 162 190 / 0.8)' : 'rgb(255 255 255 / 0.8)'; g.lineWidth = 1.4; if (free) { outline(); g.stroke() } else g.strokeRect(0.7, 0.7, w - 1.4, h - 1.4)
    outline(); g.clip()
    if (blank < 1) {
      if (hand[i] && !paper && flat() && lit) { g.globalAlpha = 0.75 * (1 - blank); g.drawImage(lit, -o.x * asm.w, -o.y * asm.h, asm.w, asm.h) }
      g.globalAlpha = 1 - blank
      if (turn.some((v) => v > 0)) { g.translate(-o.x * asm.w, -o.y * asm.h); rodsOf(i); g.translate(o.x * asm.w, o.y * asm.h) } else g.drawImage(sheetC[i], 0, 0, w, h)
      g.globalAlpha = 1
    }
    if (hand[i]) tapes(w, h, LAST)
    else if (free) {
      g.save(); g.beginPath(); g.rect(0, 0, w / 2, h); g.clip(); tapes(w, h, 0); g.restore()
      // the corner folded back over the sheet
      g.shadowColor = 'rgb(20 16 40 / 0.5)'; g.shadowBlur = 9 * D; g.shadowOffsetX = -4 * D; g.shadowOffsetY = 5 * D
      g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(w - c, 0); g.lineTo(w, c); g.lineTo(w - c * 0.92, c * 0.92); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#b9ae98'; g.lineWidth = 1.2; g.stroke()
    } else if (placed[i] || i > active()) tapes(w, h, i)
    else tapes(w, h, i === LAST ? 0 : i)
    g.restore()
  }
  /** While a loose sheet is in the hand, its place shows, and lights up as the hand gets near. */
  function place(): void {
    const i = held?.what
    if (typeof i !== 'number' || placed[i] || (step === 2 && fitted)) return
    const o = SLOT[i], s = slot(i), w = o.w * asm.w, h = o.h * asm.h, k = lim(1 - near2(pos[i], s) / (reach() * 5))
    g.save(); g.fillStyle = `rgb(255 196 80 / ${0.1 + 0.3 * k})`; g.fillRect(s.x - w / 2, s.y - h / 2, w, h); g.strokeStyle = '#ffb21f'; g.lineWidth = 2 + 2 * k; g.setLineDash([9, 7]); g.strokeRect(s.x - w / 2, s.y - h / 2, w, h); g.restore()
  }
  /** The hand's sheet takes hold: light runs from it along the strokes, into the sheets around. */
  function run(): void {
    if (!flash || !lit || !flat() || step === 4) return
    const s = slot(flash.i), r = 30 + Math.hypot(asm.w, asm.h) * ease(flash.t)
    g.save(); g.beginPath(); SLOT.forEach((o, i) => { if (placed[i]) g.rect(asm.x + o.x * asm.w, asm.y + o.y * asm.h, o.w * asm.w, o.h * asm.h) }); g.clip()
    g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.clip()
    g.globalAlpha = lim((1 - flash.t) * 1.8); g.drawImage(lit, asm.x, asm.y, asm.w, asm.h); g.drawImage(lit, asm.x, asm.y, asm.w, asm.h)
    g.strokeStyle = '#ffe7a8'; g.lineWidth = 10; g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.stroke(); g.restore()
  }
  /** The loose sheet whose turn it is. */
  const active = () => placed.findIndex((v) => !v)
  const loose = () => (step === 1 || step === 4 || (step === 2 && !fitted) ? active() : -1)
  function lamps(): void {
    const k = step === 1 ? '#3d7f78' : '#8a4b3a'
    others().forEach((o) => lampArt(g, o.x, o.y, o.k, near, k)); const m = lampAt(); lampArt(g, m.x, m.y, m.k, lampOn * (1 - dim * 0.45), k)
  }
  function doors(d: Box, o: number, c: [string, string], label = true): void {
    const w = d.w / 2
    g.save(); g.beginPath(); g.rect(d.x, d.y, d.w, d.h); g.clip()
    g.fillStyle = '#fbfcfc'; g.fillRect(d.x, d.y, d.w, d.h)
    for (const s of [-1, 1]) { const X = s < 0 ? d.x - w * o : d.x + w + w * o, gr = g.createLinearGradient(X, 0, X + w, 0); gr.addColorStop(0, s < 0 ? c[0] : c[1]); gr.addColorStop(1, s < 0 ? c[1] : c[0]); g.fillStyle = gr; g.fillRect(X, d.y, w, d.h); g.strokeStyle = 'rgb(40 44 60 / 0.3)'; g.lineWidth = 2; g.strokeRect(X, d.y, w, d.h); if (label) { g.fillStyle = 'rgb(40 44 60 / 0.35)'; g.fillRect(s < 0 ? X + w - 18 : X + 11, d.y + d.h * 0.46, 7, d.h * 0.14) } }
    g.restore()
  }
  /** How large the clean room is on the screen, from more than all of it to a card in the middle. */
  const clean = () => { const h = Math.min(W, H) * (slim ? 0.4 : 0.26), w = (h * 10) / 15, s0 = Math.max(W / w, H / h) * 1.25, k = s0 ** (1 - zoom); return { w: w * k, h: h * k, s0, k } }
  function world(): void {
    const c = clean(), X = W / 2, Y = H * 0.46
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6c82ab'); sky.addColorStop(0.6, '#c3a6a4'); sky.addColorStop(1, '#eebb7c'); box(g, { x: 0, y: 0, w: W, h: H }, sky)
    if (!field) { const [f, k] = canvas(1500 / D, 1500 / D); k.translate(750 / D, 750 / D); inkFigure(k, 108 / D, { turn: 0, thick: 1.5 / D }); field = f }
    // the same figure inside itself, from the walls of the building out to the horizon, coming round as it goes
    const u = Math.max(W, H)
    for (let n = 0; n < 11; n++) {
      const s = u * 0.16 * 2.3 ** n * 3 ** -(zoom * 5 - 1.2); if (s < c.h * 0.5 || s > u * 14) continue
      g.save(); g.translate(X, Y); g.rotate(TURN * (1 - zoom) + n * 1.9 * (1 - (n === 3 ? 1 : 0))); g.globalAlpha = lim(1.15 - s / (u * 9)) * lim(s / (c.h * 0.9) - 0.4); g.drawImage(field, -s, -s, s * 2, s * 2); g.restore()
    }
    g.save(); g.shadowColor = 'rgb(255 255 255 / 0.9)'; g.shadowBlur = 24 * D * zoom; box(g, { x: X - c.w / 2, y: Y - c.h / 2, w: c.w, h: c.h }, '#f7f9f9'); g.restore()
    // the first push starts from the room as it was
    if (zoom < 0.12) { g.globalAlpha = 1 - zoom / 0.12; g.drawImage(roomC, 0, 0, W, H); g.globalAlpha = 1 }
    // the sheets go faster than the walls: they are gone before the first edge shows
    const s = c.s0 ** (-zoom * 2.4)
    if (s > 0.02) { g.save(); g.globalAlpha = lim(s * 6); g.translate(X, Y); g.scale(s, s); g.translate(-(asm.x + asm.w / 2) + shift.x, -(asm.y + asm.h / 2) + shift.y); for (let i = 0; i < 5; i++) sheet(i); g.restore() }
  }
  const shift = { x: 0, y: 0 }
  /** Only for the picture of the cover: two sheets still on their way out of it. */
  let few = 0

  /** The loose sheet is drawn over the others: none of those still waiting may hide its corner. */
  const order = () => { const l = loose(); return [0, 1, 2, 3, 4].sort((a, b) => Number(a === l) - Number(b === l)) }
  function scene(): void {
    if (isDesk()) {
      g.drawImage(roomC, 0, 0, W, H)
      if (trace > 0) drawTrace()
      if (dim > 0) { g.fillStyle = `rgb(12 12 26 / ${dim * 0.45})`; g.fillRect(win.x, win.y, win.w, win.h) }
      if (step !== 7) { order().forEach((i) => { if (i !== held?.what && i !== lifted && i !== (fly ? flying : -1)) sheet(i) }); run(); place(); const top = typeof held?.what === 'number' ? held.what : lifted ?? (fly ? flying : null); if (typeof top === 'number' && top >= 0) sheet(top) }
      const night = Math.max(1 - lampOn, dim)
      if (night > 0) { g.globalAlpha = night; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(win.x, win.y, win.w, win.h); g.clip('evenodd'); g.drawImage(roomDark, 0, 0, W, H); g.restore(); g.globalAlpha = 1 }
      lamps(); if (spot > 0 && shown === 'jar') lampOnJar()
    } else if (step === 3) { g.drawImage(roomC, 0, 0, W, H); doors(door(), open, ['#8e93a3', '#a4a9b7']) }
    else if (step === 5 || zoom > 0) world()
    else { g.drawImage(roomC, 0, 0, W, H); if (step === 6) doors(door(), open, ['#e3e8eb', '#eef1f3']); else { const h = typeof held?.what === 'number' ? held.what : -1; order().forEach((i) => { if (i !== h) sheet(i) }); run(); place(); if (h >= 0) sheet(h) } }
  }
  function lampOnJar(): void {
    const m = lampAt(), j = item.jar, [, h] = dims('jar'), X = m.x + 20 * m.k, Y = m.y - 92 * m.k, mid = j.y - h / 2
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = spot
    const beam = g.createLinearGradient(X, Y, j.x, mid); beam.addColorStop(0, 'rgb(255 205 125 / 0.3)'); beam.addColorStop(1, 'rgb(255 190 100 / 0.1)')
    g.fillStyle = beam; g.beginPath(); g.moveTo(X, Y - 5); g.lineTo(j.x, j.y - h); g.lineTo(j.x, j.y + 8); g.lineTo(X, Y + 16); g.fill()
    const pool = g.createRadialGradient(j.x, mid, 0, j.x, mid, h * 1.15); pool.addColorStop(0, 'rgb(255 214 140 / 0.6)'); pool.addColorStop(0.55, 'rgb(255 190 100 / 0.22)'); pool.addColorStop(1, 'rgb(255 170 80 / 0)')
    g.fillStyle = pool; g.fillRect(j.x - h * 1.2, mid - h * 1.2, h * 2.4, h * 2.4); g.restore()
  }
  /** Step 7: over the street, and exactly on its strokes, the ink of the sheets, from the far end out. */
  let inkC: HTMLCanvasElement | null = null
  function drawTrace(): void {
    const v = viewOf(win.w, win.h, 'desk')
    if (!inkC) { const [c, k] = canvas(win.w, win.h); k.translate(v.cx, v.cy); inkFigure(k, v.s, { turn: 0, thick: slim ? 1.15 : 1.5, colour: '#1d2266' }); inkC = c }
    const r = Math.hypot(win.w, win.h) * trace ** 1.4
    g.save(); g.beginPath(); g.rect(win.x, win.y, win.w, win.h); g.clip()
    // the paint pales a little where the ink has been, as it did behind the sheets
    g.beginPath(); g.arc(win.x + v.cx, win.y + v.cy, r, 0, 7); g.clip()
    g.fillStyle = `rgb(233 238 250 / ${0.42 * lim(trace * 3)})`; g.fillRect(win.x, win.y, win.w, win.h); g.drawImage(inkC, win.x, win.y, win.w, win.h); g.restore()
  }
  function draw(): void {
    g.setTransform(D, 0, 0, D, 0, 0)
    if (!trans) return scene()
    const t = lim(trans.t), e = ease(t), old = () => { g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(was, 0, 0, W, H) }
    if (trans.how === 'fade') { scene(); g.globalAlpha = 1 - e; old(); g.globalAlpha = 1 }
    else if (trans.how === 'pan') { g.save(); g.translate(W * (1 - e), 0); scene(); g.restore(); g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(was, -W * e, 0, W, H); g.fillStyle = '#14121f'; g.fillRect(W * (1 - e) - 9, 0, 18, H) }
    else if (trans.how === 'doors') { if (t < 0.5) old(); else scene(); doors({ x: 0, y: 0, w: W, h: H }, 1 - lim(1.25 - Math.abs(t - 0.5) * 2.5), ['#dfe4e8', '#f0f3f5']) }
    else { if (t < 0.45) old(); else scene(); g.fillStyle = `rgb(250 252 252 / ${lim(1.45 - Math.abs(t - 0.45) * 3.4)})`; g.fillRect(0, 0, W, H) }
  }

  // ------------------------------------------------ things in the hand
  interface Held { what: number | Item | 'all'; id: number; x0: number; y0: number; from: Thing; moved: number; lx: number; ly: number; at: number }
  let held: Held | null = null, lifted: number | null = null, flying = -1
  const near2 = (a: Thing, b: Thing) => Math.hypot(a.x - b.x, a.y - b.y)
  const reach = () => Math.max(40, Math.min(64, asm.w * 0.1))
  function put(el: HTMLElement, b: Box, r = 0): void { el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${r.toFixed(3)}rad)`; el.style.width = `${b.w.toFixed(1)}px`; el.style.height = `${b.h.toFixed(1)}px` }
  /** The buttons lie over what is drawn, so that a keyboard and a screen reader find the same things. */
  function seat(): void {
    const a = active()
    sheetB.forEach((b, i) => {
      const some = !trans && !busy && (step === 1 || step === 2 || step === 4) && (i === a || (step === 2 && fitted && !gone))
      b.hidden = !some; if (!some) return
      const o = SLOT[i]; put(b, { x: pos[i].x - (o.w * asm.w) / 2, y: pos[i].y - (o.h * asm.h) / 2, w: o.w * asm.w, h: o.h * asm.h }, pos[i].r)
      b.setAttribute('aria-label', `${placed[i] ? T.stuckOn[L] : T.sheet[L]} ${i + 1}`)
    })
    const all = q<HTMLButtonElement>('.e3-all'); all.hidden = !(step === 5 && !trans && zoom < 1 && zoomTo === null && !next.matches(':not([hidden])'))
    if (!all.hidden) put(all, { x: asm.x, y: asm.y, w: asm.w, h: asm.h })
    for (const k of ['jar', 'box', 'pile'] as Item[]) {
      const b = itemB[k]; b.hidden = !(shown === k); if (shown !== k) continue
      const p = item[k], [w, h] = dims(k); put(b, { x: p.x - w / 2, y: p.y - h, w, h }, p.r); b.style.pointerEvents = trans || busy ? 'none' : ''
      b.style.visibility = trans ? 'hidden' : ''
    }
    glass.hidden = !!trans || !(step === 1 || step === 2 || step === 4 || step === 5)
    const gl = step === 5 ? { x: 0, y: 70, w: W, h: H - 70 - (slim ? 150 : 130) } : win
    put(glass, gl)
  }
  const dims = (k: Item): [number, number] => k === 'jar' ? (slim ? [78, 108] : [96, 132]) : k === 'box' ? (slim ? [150, 112] : [200, 150]) : slim ? [130, 92] : [190, 128]

  let fitted = false, gone = false, tries = 0, touched = false, over = false
  /** A loose sheet stays inside the window: below it are the words. */
  function inWindow(i: number): void {
    const o = SLOT[i], p = pos[i], c = Math.abs(Math.cos(p.r)), s = Math.abs(Math.sin(p.r)), hw = (c * o.w * asm.w + s * o.h * asm.h) / 2, hh = (s * o.w * asm.w + c * o.h * asm.h) / 2
    p.x = lim(p.x, win.x + hw, win.x + win.w - hw); p.y = lim(p.y, win.y + hh, win.y + win.h - hh)
  }
  function snapSound() { sfx('papel', { vol: 0.5 }); note({ f: 240, to: 170, type: 'triangle', dur: 0.07, vol: 0.09 }) }
  function fit(i: number, byHand: boolean): void {
    placed[i] = true; Object.assign(pos[i], slot(i)); snapSound(); keep(); stir()
    if (byHand) { hand[i] = true; flash = { i, t: 0 }; note({ f: 620, to: 930, type: 'sine', dur: 0.28, vol: 0.07 }); stage.dataset.mao = hand.map((v, j) => (v ? j + 1 : '')).join('') }
    if (placed.every(Boolean)) complete()
    else if (step === 1) focusNext()
    wake()
  }
  function send(o: Thing, to: Thing, then: () => void, dur = 0.75): void { fly = { o, from: { ...o }, to, t: 0, dur, then }; wake() }
  function bring(i: number, byHand = false): void { if (fly || busy) return; flying = i; send(pos[i], slot(i), () => fit(i, byHand), byHand ? 0.45 : 1.6) }
  let byKey = false
  const focusNext = () => { if (byKey) requestAnimationFrame(() => { seat(); const a = active(); if (a >= 0) sheetB[a].focus({ preventScroll: true }); else if (!next.hidden) next.focus({ preventScroll: true }) }) }

  /** The last sheet is in. */
  function complete(): void {
    if (step === 1) { say(null); busy = true; street1(0, 5); ORDER.forEach((a, n) => ctx.later(calm ? 0 : 500 + n * 620, () => { turnTo[a] = 1; wake() })); ctx.later(calm ? 900 : 5600, () => lightsOut(() => { say(T.dark, T.nobody); go(T.toDesk) })) }
    else if (step === 2) { fitted = true; say(T.seen); spotTo = 1; stage.classList.add('is-seen'); turnTo[ORDER[0]] = 0.34; street1(0.8, 2); if (byKey) requestAnimationFrame(() => itemB.jar.focus({ preventScroll: true })) }
    else if (step === 4) { busy = true; say(T.still); ctx.later(calm ? 300 : 2600, tagsIn) }
    wake()
  }
  function lightsOut(then: () => void): void {
    busy = true; lampTo = 0; sfx('lampada', { vol: 0.25 }); street1(0, 1); wake()
    ctx.later(calm ? 300 : 1500, () => { nearTo = 0; wake() }); ctx.later(calm ? 700 : 3000, then)
  }
  /** One touch: something was picked up and let go. */
  function touch(): void {
    if (step !== 2 || !fitted || gone) return
    touched = true; tries++; idle = 0; dimTo = Math.max(dimTo, Math.min(0.8, tries * 0.22))
    ORDER.slice(0, tries).forEach((a) => (turnTo[a] = 1)); if (tries < 5) turnTo[ORDER[tries]] = Math.max(turnTo[ORDER[tries]], 0.34)
    street1(Math.max(0, 0.8 - tries * 0.16), 1.5)
    itemB.jar.style.setProperty('--lit', String(Math.min(1, tries / 3)))
    if (tries >= 5) lose()
    wake()
  }
  /** The desk is lost, by five touches or by waiting: it goes dark, and there is another one. */
  function lose(): void {
    gone = true; busy = true
    ctx.later(calm ? 600 : 3200, () => { shown = null; spotTo = 0; lightsOut(() => { say(T.lost); trial++; go(T.toDesk) }) })
  }
  /** The third desk, and nobody moves: somebody left the bottle open. Nobody forgot in time, so the line stays as it was. */
  function leftOpen(): void {
    gone = over = true; busy = true; dimTo = 0
    itemB.jar.classList.add('is-open'); sfx('copo', { vol: 0.35 })
    ctx.later(calm ? 600 : 1800, () => { blankTo = 1; street1(1, 3); wake() })
    ctx.later(calm ? 1100 : 3600, () => { for (let i = 0; i < 5; i++) { turn[i] = turnTo[i] = 0 } go(T.toOrder); wake() })
    wake()
  }
  function forget(): void {
    if (gone || over) return
    over = true; gone = true; dimTo = 0; spotTo = 0; const late = fitted
    sfx('copo', { vol: 0.35 }); say(null)
    ctx.later(calm ? 0 : 500, () => { shown = null; blankTo = 1; busy = true; street1(1, 3); wake() })
    ctx.later(calm ? 500 : 2200, () => { for (let i = 0; i < 5; i++) { turn[i] = turnTo[i] = 0 } say(late ? T.saved : T.early); go(T.toOrder); wake() })
  }
  async function tagsIn(): Promise<void> {
    const at = (i: number) => { const s = SLOT[i], c = slot(i), el = tags[i]; el.style.left = `${c.x}px`; el.style.top = `${c.y}px`; el.style.width = `${Math.min(s.w * asm.w - 12, slim ? 210 : 250)}px`; el.hidden = false; requestAnimationFrame(() => el.classList.add('is-in')) }
    const list = [0, 1, 3, 2, 4]
    list.forEach((i, n) => ctx.later(calm ? 0 : n * 1100, () => step === 4 && at(i)))
    ctx.later(calm ? 1200 : 6400, () => { if (step !== 4) return; say(T.allGone); busy = false; step = 5; keep(); idle = 0; stage.dataset.step = '5'; seat(); if (byKey) q('.e3-all').focus({ preventScroll: true }); stage.classList.add('is-loose'); wake() })
  }
  function push(by: number): void {
    if (step !== 5 || zoomTo !== null || zoom >= 1) return
    stage.classList.remove('is-loose'); tags.forEach((t) => t.classList.remove('is-in'))
    zoom = lim(zoom + by); words(); if (zoom >= 1) onZoom(); wake()
  }
  let word = ''
  function words(): void { const t = zoom > 0.9 ? 'rest' : zoom > 0.68 ? 'city' : zoom > 0.42 ? 'building' : ''; if (step === 5 && t !== word) { word = t; say(t ? T[t] : null) } }
  function onZoom(): void {
    if (zoom >= 1) { idle = 0; ctx.later(calm ? 500 : 1400, () => { size.hidden = false; const c = clean(); size.style.top = `${H * 0.46 + c.h / 2 + 14}px`; say(T.every); go(T.back) }) }
    else if (step === 5) { size.hidden = true; enter(6, 'pan') }
  }
  function boxIn(): void { busy = true; openTo = 1; sfx('porta-metal', { vol: 0.35 }); shown = 'box'; ctx.later(calm ? 200 : 900, () => { shown = null; enter(4, 'doors') }); wake() }
  function emptied(): void { busy = true; snapSound(); openTo = 1; sfx('porta-metal', { vol: 0.3 }); say(T.gas); go(T.leave); wake() }
  const LAND: Record<Item, () => void> = { jar: forget, box: boxIn, pile: emptied }
  // the bottle counts at the edge of the desk on this side, and also carried all the way into the window, to the sheets
  const landed = (k: Item) => { const a = item[k], b = goal(k); return k === 'jar' ? a.y > H - (slim ? 54 : 48) || (a.y < win.y + win.h && a.x > win.x && a.x < win.x + win.w) : k === 'box' ? Math.abs(a.x - b.x) < door().w * 0.72 && a.y > door().y : near2(a, b) < (slim ? 88 : 130) || (a.x < table().x + table().w && Math.abs(a.y - b.y) < 90) }
  const flyItem = (k: Item) => { if (!fly) { flying = -1; send(item[k], goal(k), LAND[k], k === 'jar' ? 0.7 : 0.9) } }

  // ------------------------------------------------ the pointer
  const local = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const inside = (i: number, X: number, Y: number) => { const o = SLOT[i], c = Math.cos(-pos[i].r), s = Math.sin(-pos[i].r), dx = X - pos[i].x, dy = Y - pos[i].y; return Math.abs(dx * c - dy * s) < (o.w * asm.w) / 2 && Math.abs(dx * s + dy * c) < (o.h * asm.h) / 2 }
  function grab(what: Held['what'], e: PointerEvent, el: HTMLElement): void {
    const [X, Y] = local(e), from = what === 'all' ? { x: 0, y: 0, r: 0 } : typeof what === 'number' ? { ...pos[what] } : { ...item[what] }
    held = { what, id: e.pointerId, x0: X, y0: Y, from, moved: 0, lx: X, ly: Y, at: zoom }
    byKey = false; idle = 0; try { el.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ }
    stage.classList.add('is-held'); if (typeof what === 'number') sfx('papel', { vol: 0.16 }); wake()
  }
  stage.addEventListener('pointerdown', (e) => {
    stir()
    if (held || fly || trans || busy || (e.pointerType === 'mouse' && e.button)) return
    const el = e.target as HTMLElement, it = el.closest<HTMLElement>('.e3-it')
    if (it) { e.preventDefault(); return grab(it.dataset.i as Item, e, it) }
    if (!el.closest('.e3-g, .e3-sh, .e3-all')) return
    e.preventDefault()
    const [X, Y] = local(e), cap2 = el.closest<HTMLElement>('.e3-g, .e3-sh, .e3-all')!
    if (step === 5) return grab('all', e, cap2)
    if (step === 2 && fitted) { for (let i = LAST; i >= 0; i--) if (inside(i, X, Y)) return grab(i, e, cap2); return }
    // anywhere on the glass picks up the one that is loose
    const a = active(); if (a >= 0) grab(a, e, cap2)
  })
  stage.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return
    const [X, Y] = local(e), h = held
    h.moved = Math.max(h.moved, Math.hypot(X - h.x0, Y - h.y0)); idle = 0
    if (h.what === 'all') { push(Math.hypot(X - h.lx, Y - h.ly) / (slim ? 620 : 1000)); shift.x = (X - h.x0) * 0.5; shift.y = (Y - h.y0) * 0.5; h.lx = X; h.ly = Y; return }
    const o = typeof h.what === 'number' ? pos[h.what] : item[h.what]
    o.x = lim(h.from.x + X - h.x0, 10, W - 10); o.y = lim(h.from.y + Y - h.y0, 60, H - 6)
    if (typeof h.what === 'number') {
      const s = slot(h.what), d = near2(o, s)
      if (h.moved > 6 && placed[h.what] && step === 2) placed[h.what] = false
      // it straightens as it gets there, and takes hold by itself
      o.r = h.from.r * lim((d - reach() * 0.6) / (reach() * 2.4))
      inWindow(h.what)
      if (!(step === 2 && fitted) && d < reach() * 0.6) { const i = h.what; drop(); Object.assign(pos[i], s); return fit(i, true) }
    } else stage.classList.toggle('is-there', landed(h.what))
    wake()
  })
  const drop = () => { held = null; stage.classList.remove('is-held', 'is-there') }
  const up = (e: PointerEvent, lost: boolean) => {
    if (!held || e.pointerId !== held.id) return
    const h = held; drop(); idle = 0
    if (h.what === 'all') return wake()
    if (typeof h.what === 'number') {
      const i = h.what, d = near2(pos[i], slot(i))
      if (step === 2 && fitted) { if (d < reach()) { placed[i] = true; Object.assign(pos[i], slot(i)) } if (!lost) touch(); return wake() }
      if (d < reach()) return fit(i, true)
      if (h.moved < 7 && !lost) { taps++; if (taps > 1) return bring(i, true); pos[i].r += pos[i].r > 0 ? -0.05 : 0.05 } // a tap makes it tremble, a second one takes it there
      return wake()
    }
    const k = h.what
    if (landed(k)) return LAND[k]()
    if (h.moved < 7 && !lost) return flyItem(k)
    send(item[k], home(k), () => {}, 0.35)
  }
  let taps = 0
  stage.addEventListener('pointerup', (e) => up(e, false)); stage.addEventListener('pointercancel', (e) => up(e, true))
  stage.addEventListener('dragstart', (e) => e.preventDefault())

  // ------------------------------------------------ the keyboard
  stage.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!el) return
    if (el === next) { byKey = e.detail === 0; return advance() }
    if (el.classList.contains('e3-again')) { setNote('3125.at', null); byKey = e.detail === 0; return enter(1, 'pan') }
    // a real pointer has already been answered above
    if (e.detail !== 0 || busy || trans || fly) return
    byKey = true; idle = 0
    if (el.classList.contains('e3-it')) return flyItem(el.dataset.i as Item)
    if (el.classList.contains('e3-all')) { zoomTo = 1; tags.forEach((t) => t.classList.remove('is-in')); stage.classList.remove('is-loose'); return wake() }
    const i = sheetB.indexOf(el as HTMLButtonElement); if (i < 0) return
    if (step === 2 && fitted) { release(i, true); return }
    bring(i, true)
  })
  /** In step 2 a sheet carried with the arrows counts as one touch, when it is let go. */
  function release(i: number, enterKey = false): void {
    if (lifted === null && !enterKey) return
    lifted = null
    if (near2(pos[i], slot(i)) < reach()) { placed[i] = !enterKey || placed[i]; if (enterKey && placed[i]) { placed[i] = false; pos[i].x += 46; pos[i].y -= 34; pos[i].r = 0.1; inWindow(i) } else { placed[i] = true; Object.assign(pos[i], slot(i)) } }
    else if (enterKey) { placed[i] = true; Object.assign(pos[i], slot(i)) }
    touch()
  }
  stage.addEventListener('keydown', (e) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key], el = document.activeElement as HTMLElement
    if (!d || e.altKey || e.ctrlKey || e.metaKey || !stage.contains(el) || busy || trans || fly) return
    const by = e.shiftKey ? 8 : 30
    if (el.classList.contains('e3-all')) { e.preventDefault(); byKey = true; return push(0.09) }
    if (el.classList.contains('e3-it')) { e.preventDefault(); byKey = true; const k = el.dataset.i as Item; item[k].x = lim(item[k].x + d[0] * by, 20, W - 20); item[k].y = lim(item[k].y + d[1] * by, 90, H - 8); wake(); if (landed(k)) LAND[k](); return }
    const i = sheetB.indexOf(el as HTMLButtonElement); if (i < 0) return
    e.preventDefault(); byKey = true
    pos[i].x = lim(pos[i].x + d[0] * by, 20, W - 20); pos[i].y += d[1] * by; inWindow(i)
    if (step === 2 && fitted) { placed[i] = false; lifted = i } else { const far = near2(pos[i], slot(i)); pos[i].r *= far < reach() * 2 ? 0.5 : 0.95; inWindow(i); if (far < reach()) return fit(i, true) }
    wake()
  })
  sheetB.forEach((b, i) => b.addEventListener('blur', () => { if (lifted === i) release(i) }))

  // ------------------------------------------------ words and the way on
  function say(...t: ((typeof T)['lab'] | null)[]): void {
    const w = t.filter(Boolean).map((v) => `<span${v === T.hint || v === T.seen ? ' class="e3-do"' : ''}>${v![L]}</span>`).join(' ')
    if (cap.innerHTML === w) return
    cap.classList.remove('is-in'); ctx.later(calm ? 0 : cap.textContent ? 260 : 0, () => { cap.innerHTML = w; if (w) requestAnimationFrame(() => cap.classList.add('is-in')) })
  }
  function go(t: (typeof T)['lab'] | null): void {
    next.hidden = !t; if (t) { next.textContent = t[L]; idle = 0; if (byKey) requestAnimationFrame(() => next.focus({ preventScroll: true })) }
  }
  function advance(): void {
    if (next.hidden || trans) return
    go(null); idle = 0
    if (step === 1) return enter(2, 'pan')
    if (step === 2) return over ? enter(3, 'pan') : enter(2, 'pan')
    if (step === 5) { say(null); size.hidden = true; zoomTo = 0; return wake() }
    if (step === 6) return enter(7, 'fog')
  }
  function keep(): void { setNote('3125.at', { s: step === 5 ? 4 : step, n: step === 1 ? placed.filter(Boolean).length % 5 : 0, t: trial }) }
  /** Everything as it is at the start of a step. */
  function setup(s: number, n = 0): void {
    const from = step
    step = s; stage.dataset.step = String(s); stage.classList.toggle('is-near', s === 2 && trial > 1); fly = null; held = null; lifted = null; busy = false; fitted = gone = over = touched = false; tries = 0; taps = 0; word = ''; idle = 0; flying = -1
    turn.fill(0); turnTo.fill(0); spot = spotTo = sway = 0; watched = 0; stir(); itemB.jar.classList.remove('is-open'); stage.classList.remove('is-seen'); lampOn = lampTo = near = nearTo = 1; blank = blankTo = 0; zoom = 0; zoomTo = null; open = openTo = 0; trace = traceTo = 0; shift.x = shift.y = 0; shown = null
    hand.fill(false); flash = null; dim = dimTo = 0; delete stage.dataset.mao
    stage.classList.remove('is-held', 'is-there', 'is-loose'); tags.forEach((t) => { t.hidden = true; t.classList.remove('is-in') }); size.hidden = true; end.hidden = true; go(null)
    layout(); sheets(); rooms(); inkC = null
    const ready = s === 1 ? Math.max(1, n) : s === 2 || s === 4 ? 4 : 5
    for (let i = 0; i < 5; i++) { placed[i] = i < ready; Object.assign(pos[i], placed[i] ? slot(i) : waits(i)) }
    if (s === 2) { shown = 'jar'; itemB.jar.style.setProperty('--lit', '0') } else if (s === 3) shown = 'box'; else if (s === 6) shown = 'pile'
    if (shown) Object.assign(item[shown], home(shown))
    file.hidden = s !== 3
    street1(isDesk() ? 1 : 0, from === s ? 0 : 1.2); hum?.set(isDesk() ? 0.05 : s === 3 ? 0.12 : 0.2, 1.5)
    keep()
  }
  function enter(s: number, how: 'pan' | 'doors' | 'fog'): void {
    was.width = cv.width; was.height = cv.height; was.getContext('2d')!.drawImage(cv, 0, 0)
    say(null); setup(s); trans = { how: calm ? 'fade' : how, t: 0, dur: calm ? 0.6 : how === 'pan' ? 1.25 : how === 'doors' ? 2.4 : 3.6 }
    if (how === 'doors') sfx('porta-pesada', { vol: 0.4 }); if (how === 'fog') sfx('vapor', { vol: 0.16 })
    stage.classList.add('is-moving'); seat(); wake()
  }
  /** The scene has come to rest. */
  function arrived(): void {
    seat()
    if (step === 1) say(T.lab, T.hint)
    else if (step === 2) say(trial ? T.other : T.desk)
    else if (step === 3) say(T.unknowing)
    else if (step === 4) say(T.door)
    else if (step === 6) say(T.hands)
    else if (step === 7) { say(T.same); ctx.later(calm ? 2600 : 5200, () => { traceTo = 1; wake() }); ctx.later(calm ? 4200 : 12600, finish) }
    if (byKey) { const f = active() >= 0 ? sheetB[active()] : shown ? itemB[shown] : null; f?.focus({ preventScroll: true }) }
  }
  function finish(): void { if (step !== 7) return; end.hidden = false; stage.classList.add('is-end'); setNote('3125.at', { s: 7, n: 0, t: 0 }); focusEnd(end) }

  // ------------------------------------------------ nobody touches anything
  let idle = 0, seen = true
  /** A touch or a key: the place waits all over again. */
  function stir(): void { idle = 0; delete stage.dataset.sinal; stage.classList.remove('is-late') }
  addEventListener('keydown', stir)
  // whoever does not move is waited for: the loose sheet calls twice before it goes by itself
  const asked = Number(new URLSearchParams(location.search).get('stuck')), wait = asked || 30
  const still = window.setInterval(() => {
    if (!seen || document.hidden || held || fly || trans || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return
    idle++
    if (!next.hidden) { if (idle >= wait) advance(); return }
    if (busy) return void (idle = 0)
    // at the second desk waiting does not save it. Who has only watched sees the strokes turn one by one until the desk goes dark
    if (step === 2 && fitted) {
      if (gone) return
      if (idle < wait) { if (!touched && watched < 4 && idle % Math.max(1, Math.round(wait / 5)) === 0) { watched++; dimTo = watched * 0.16; ORDER.slice(0, watched).forEach((a) => (turnTo[a] = 1)); turnTo[ORDER[watched]] = 0.34; street1(0.8 - watched * 0.16, 1.5); wake() } return }
      idle = 0
      if (trial > 1) return leftOpen()
      turnTo.fill(1); dimTo = 0.8; street1(0, 1.5); lose(); return wake()
    }
    if (idle < wait) { const n = idle === Math.round(wait / 3) ? 1 : idle === Math.round((wait * 2) / 3) ? 2 : 0; if (n && loose() >= 0) { stage.dataset.sinal = String(n); if (calm) stage.classList.add('is-late'); else sway = 1; wake() } return }
    stir()
    if (step === 1 || step === 2 || step === 4) { const a = active(); if (a >= 0) bring(a) }
    else if (step === 5) { if (zoom < 1 && zoomTo === null) { zoomTo = 1; tags.forEach((t) => t.classList.remove('is-in')); stage.classList.remove('is-loose'); wake() } }
    else if (shown) flyItem(shown)
  }, 1000)
  let watched = 0

  // ------------------------------------------------ sound: the street is what goes quiet
  let hum: Layer | null = null, road: GainNode | null = null, stopBed: (() => void) | null = null, roadAt = 1
  function street1(v: number, s: number): void { roadAt = v; const c = road?.context; if (road && c) { road.gain.cancelScheduledValues(c.currentTime); road.gain.setTargetAtTime(v * 0.05, c.currentTime, Math.max(0.05, s / 3)) } }
  void ctx.entered.then(() => {
    if (!stage.isConnected) return
    hum = loop('escritorio', isDesk() ? 0.05 : 0.16)
    stopBed = bed((c, out, noise) => {
      // tyres on the asphalt, far down, that come and go
      const n = noise(), f = c.createBiquadFilter(), k = c.createGain(), o = c.createOscillator(), a = c.createGain(); road = k
      f.type = 'lowpass'; f.frequency.value = 420; k.gain.value = roadAt * 0.05; o.frequency.value = 0.09; a.gain.value = 170
      o.connect(a).connect(f.frequency); n.connect(f).connect(k).connect(out); n.start(); o.start()
      return { nodes: [n, o] }
    })
  })

  // ------------------------------------------------ size, start, end
  function fitTo(): void {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || (w === W && h === H)) return
    const first = !W; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D)
    if (first) return
    if (trans) { trans = null; stage.classList.remove('is-moving'); arrived() }
    const was2 = placed.slice(); layout(); sheets(); rooms(); inkC = null; field = null
    was2.forEach((p, i) => Object.assign(pos[i], p ? slot(i) : waits(i))); if (shown) Object.assign(item[shown], home(shown))
    tags.forEach((t, i) => { if (!t.hidden) { const c = slot(i); t.style.left = `${c.x}px`; t.style.top = `${c.y}px`; t.style.width = `${Math.min(SLOT[i].w * asm.w - 12, slim ? 210 : 250)}px` } })
    draw(); seat()
  }
  const kept = getNote<{ s: number; n: number; t: number } | null>('3125.at', null), asks = Number(new URLSearchParams(location.search).get('passo'))
  const fresh = kept?.s === 7 && cameFrom() === '/scp/3125'
  fitTo()
  trial = asks ? 0 : kept?.t ?? 0
  setup(asks || (fresh || !kept ? 1 : lim(kept.s, 1, 7)), asks || fresh ? 0 : kept?.n ?? 0)
  draw(); seat(); arrived()
  const ro = new ResizeObserver(fitTo); ro.observe(stage)
  const io = new IntersectionObserver((e) => { seen = e[0].intersectionRatio > 0.4 }, { threshold: [0, 0.4, 0.7] }); io.observe(stage)
  // where a sheet goes, for the photo tests
  if (import.meta.env.DEV) (window as unknown as { __e3?: (i: number) => [number, number] }).__e3 = (i) => { const o = stage.getBoundingClientRect(), a = slot(i); return [a.x + o.left, a.y + o.top] }
  if (import.meta.env.DEV) (window as unknown as { __e3n?: () => number }).__e3n = () => tries
  if (import.meta.env.DEV) (window as unknown as { __e3capa?: () => void }).__e3capa = () => { few = 2; stage.classList.add('is-capa'); Object.assign(pos[0], { x: win.x + win.w * 0.3, y: win.y + win.h * 0.27, r: -0.07 }); Object.assign(pos[1], { x: win.x + win.w * 0.68, y: win.y + win.h * 0.42, r: 0.09 }); Object.assign(pos[2], { x: win.x + win.w * 0.4, y: win.y + win.h * 0.76, r: 0.05 }); say(null); wake() }
  ctx.onEnd(() => { cancelAnimationFrame(raf); raf = 1; clearInterval(still); removeEventListener('keydown', stir); ro.disconnect(); io.disconnect(); hum?.stop(0.4); stopBed?.() })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '3125',
    body: (L) => `<section class="e3" aria-label="${T.h[L]}" data-step="1">
      <canvas class="e3-c" aria-hidden="true"></canvas>
      <h1 class="sr-only">${T.h[L]}</h1>
      <div class="e3-g"></div>
      <div class="e3-file" hidden><h2>SCP-3125 <small>Keter</small></h2><h3>${T.order[L]}</h3>${FILE.map((p) => `<p>${p[L]}</p>`).join('')}<p class="e3-eof">${END_FILE[L]}</p></div>
      ${SLOT.map(() => '<button type="button" class="e3-sh" hidden></button>').join('')}
      <button type="button" class="e3-all" aria-label="${T.all[L]}" hidden></button>
      ${TAGS.map((t) => `<p class="e3-tag" hidden>${t[L]}</p>`).join('')}
      <p class="e3-size" hidden>${T.size[L]}</p>
      <p class="e3-t" role="status"></p>
      <button type="button" class="e3-it is-jar" data-i="jar" aria-label="${T.jarAria[L]}" hidden>${jarArt}<span aria-hidden="true">${T.jar[L]}</span></button>
      <button type="button" class="e3-it is-box" data-i="box" aria-label="${T.box[L]}: ${T.boxSay[L]}" hidden>${boxArt}<span aria-hidden="true">${T.boxSay[L]}</span></button>
      <button type="button" class="e3-it is-pile" data-i="pile" aria-label="${T.stack[L]}" hidden>${pileArt}</button>
      <button type="button" class="e3-nx" hidden></button>
      <div class="e3-end" role="group" aria-label="${T.same[L]}" hidden><div><a href="/scp/3125">${T.read[L]}</a><button type="button" class="e3-again">${T.again[L]}</button></div></div>
      <span class="e3-more" aria-hidden="true"></span>
    </section>`,
    mount,
    file: {
      about: [
        x('A vast and aggressive idea that comes from outside our reality and has already come partly into it. Whoever puts together the whole picture of it is seen by it, attacked and killed.', 'Uma ideia enorme e agressiva, que veio de fora da nossa realidade e já entrou em parte nela. Quem monta a imagem inteira dela na cabeça é visto por ela, atacado e morto.'),
        x('Those who think like that person are attacked too, and the world forgets both the idea and the attack.', 'Quem pensa parecido com essa pessoa também é atacado, e o mundo esquece a ideia e o ataque.'),
      ],
      // only what both versions of the file say: where the thing really is belongs to the page
      contain: [
        x('A room of 10 metres by 15, and 3 metres high, lined with lead, soundproofing and a shield against telepathy. One person goes in at a time.', 'Uma sala de 10 metros por 15, e 3 de altura, forrada de chumbo, com isolamento de som e proteção contra telepatia. Entra uma pessoa por vez.'),
        x('Nothing that makes sense may leave it. On the way out, three minutes of gas erase the memory of whoever went in.', 'Nada que faça sentido pode sair dali. Na saída, três minutos de gás apagam a memória de quem entrou.'),
      ],
    },
    ours: OURS,
  })
}
