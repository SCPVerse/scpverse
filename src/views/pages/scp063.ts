// SCP-063, the World's Best TothBrush. A bathroom that went a day without being brushed in: everything near the cup is bent,
// the door has jammed, and the doctor is on the wrong side of it. The visitor brushes a way through the wall to him. The
// same stroke that takes brick takes shaving foam and leaves the skin, and in the end it is only a toothbrush and some teeth.
import './scp063.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { record } from '../../ui/game'
import * as A from './scp063-art'
import { RIM, type G, type Pt } from './scp063-art'
import { ABOUT, CONTAIN, DOC, HERE, OURS, SAY, T, WARN, type SayId } from './scp063-lines'

type St = 'cup' | 'wall' | 'face' | 'teeth' | 'give' | 'end'
const ORDER: St[] = ['cup', 'wall', 'face', 'teeth', 'give', 'end']
/** What is left of a night: how many there were, whether his secret is out, and the holes, one bit for each cell. */
interface Kept { n: number; bald: boolean; holes: string }
type Op = [layer: number, x0: number, y0: number, x1: number, y1: number]
/** On his face: which coat of the teeth it took, or -1 for whatever sits on the skin. */
type FaceOp = [coat: number, x0: number, y0: number, x1: number, y1: number]
/** Survives a change of language, of calm or of page: the wall does not grow back. */
let now: { st: St; ops: Op[]; face: FaceOp[]; said: string[]; doc: Pt | null; b: Pt } | null = null

const CELL = 10
const GW = 128
const GH = RIM / CELL
const OPEN = 4
/** The bristles, seen from behind: a capsule along the handle. */
const TILT = -0.2
const AX: Pt = [Math.sin(-TILT), Math.cos(TILT)]
const HALF = 34
const RAD = 21
/** Where the finger holds the handle, so that it never covers the bristles. */
const GRIP = 128
const cupped = (): Pt => [A.CUP[0] + 13, RIM - A.BRUSH_UP - 4]
const FC = 8
const [FW, FH] = [30, 43]
const [FX, FY] = [-120, -190]
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const pack = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 6) { let v = 0; for (let k = 0; k < 6; k++) v = v * 2 + (b[i + k] ? 1 : 0); s += String.fromCharCode(48 + v) } return s }
const unpack = (s: string) => { const b = new Uint8Array(GW * GH); for (let i = 0; i < s.length; i++) { const v = s.charCodeAt(i) - 48; for (let k = 0; k < 6; k++) b[i * 6 + k] = (v >> (5 - k)) & 1 } return b }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later, onEnd } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const tb = $('.tb')
  const cv = $<HTMLCanvasElement>('.tb-cv')
  const g = cv.getContext('2d')!
  const work = $('.tb-work')
  const brush = $<SVGSVGElement>('.tb-brush')
  const plant = $<SVGSVGElement>('.tb-plant')
  const glass = $<SVGSVGElement>('.tb-glass')
  const takeB = $<HTMLButtonElement>('.tb-take')
  const giveB = $<HTMLButtonElement>('.tb-give')
  const againB = $<HTMLButtonElement>('.tb-again')
  const sayP = $('.tb-say')
  const sr = $('.tb-sr')
  const slip = $('.tb-slip')

  let last = getNote<Kept | null>('063.last', null)
  now ??= { st: 'cup', ops: [], face: [], said: [], doc: null, b: cupped() }
  let me = now
  let alive = true

  // ------------------------------------------------ the picture: layers painted once, and only ever taken from
  let W = 0
  let H = 0
  let s = 1
  let d = 1
  let hw = 200
  interface Sheet { c: HTMLCanvasElement; g: G; k: G }
  let sheets: Sheet[] = []
  let room: HTMLCanvasElement
  let base: HTMLCanvasElement
  let mould: HTMLCanvasElement
  const occ: Uint8Array[] = []
  const depth = new Uint8Array(GW * GH)
  const passAt = new Int32Array(GW * GH)
  const layerAt = new Uint8Array(GW * GH)
  /** The stroke that broke through here: it does not reach what is behind. */
  const openAt = new Int32Array(GW * GH)
  const sheet = (w: number, h: number): G => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c.getContext('2d')! }
  const unit = (q: G, k = 1) => (q.setTransform(s * d * k, 0, 0, s * d * k, (W * d * k) / 2, 0), q)

  // his face has its own sheets, in its own units
  const fs = () => s * d * 1.22
  let faceG: G
  let coats: G[] = []
  const fUnit = (q: G) => (q.setTransform(fs(), 0, 0, fs(), -FX * fs(), -FY * fs()), q)
  const small = (paint: (q: G) => void, min: number) => {
    const q = sheet(FW, FH)
    q.setTransform(1 / FC, 0, 0, 1 / FC, -FX / FC, -FY / FC)
    paint(q)
    const p = q.getImageData(0, 0, FW, FH).data
    return Uint8Array.from({ length: FW * FH }, (_, i) => (p[i * 4 + 3] > min ? 1 : 0))
  }
  let bald = !!last?.bald
  const worn = () => A.DEAD.filter((k) => k !== 'wig' || !bald)
  const wornAt = Object.fromEntries(A.DEAD.map((k) => [k, small(A.dead[k], 60)])) as Record<A.Dead, Uint8Array>
  const coatAt = [small(A.stain, 130), small(A.film, 130)]
  const goneSkin = new Uint8Array(FW * FH)
  const goneCoat = [new Uint8Array(FW * FH), new Uint8Array(FW * FH)]
  const share = (of: Uint8Array, gone: Uint8Array) => { let a = 0; let b = 0; for (let i = 0; i < of.length; i++) if (of[i]) (a++, (b += gone[i])); return a ? b / a : 1 }

  const skip = (i: number, v: number) => { while (v < OPEN && !occ[v][i]) v++; return v }
  function build() {
    W = tb.clientWidth
    H = tb.clientHeight
    s = H / 800
    hw = W / 2 / s
    A.setCup(hw)
    glass.innerHTML = A.cupPaths()
    if (me.st === 'cup') [b.x, b.y] = me.b = cupped()
    tb.style.setProperty('--cup', `${(A.CUP[0] * s).toFixed(1)}px`)
    d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1_900_000 / (W * H)))
    cv.width = Math.round(W * d)
    cv.height = Math.round(H * d)
    const patch: Pt[] = []
    if (last?.holes) unpack(last.holes).forEach((v, i) => v && patch.push([(i % GW) * CELL - 635, Math.floor(i / GW) * CELL + 5]))
    const paint = [(q: G) => A.things(q, hw), (q: G) => A.front(q, hw, L, patch), (q: G) => A.inside(q, hw), (q: G) => A.deep(q, hw)]
    const h = (RIM + 4) * s * d
    sheets = paint.map((f, n) => {
      const q = sheet(W * d, h)
      f(unit(q))
      // the same shape, dark, at half the size: the thickness of the edge and the shadow it throws
      const k = sheet((W * d) / 2, h / 2)
      k.setTransform(1, 0, 0, 1, 0, 0)
      k.drawImage(q.canvas, 0, 0, k.canvas.width, k.canvas.height)
      k.globalCompositeOperation = 'source-in'
      k.fillStyle = '#2b211b'
      k.fillRect(0, 0, k.canvas.width, k.canvas.height)
      const t = sheet(GW, GH)
      t.drawImage(q.canvas, ((-640 + hw) * s) * d, 0, 1280 * s * d, RIM * s * d, 0, 0, GW, GH)
      const px = t.getImageData(0, 0, GW, GH).data
      occ[n] = Uint8Array.from({ length: GW * GH }, (_, i) => (px[i * 4 + 3] > 120 ? 1 : 0))
      for (const z of [q, unit(k, 0.5)]) { z.globalCompositeOperation = 'destination-out'; z.fillStyle = z.strokeStyle = '#000'; z.lineWidth = RAD * 2; z.lineJoin = z.lineCap = 'round' }
      return { c: q.canvas, g: q, k }
    })
    const r = sheet(W * d, h)
    A.bedroom(unit(r), hw)
    room = r.canvas
    const f = sheet(W * d, H * d)
    A.sink(unit(f), hw, 800)
    base = f.canvas
    const m = sheet(A.POT[2] * 2 * s * d, 100 * s * d)
    m.setTransform(s * d, 0, 0, s * d, -(A.POT[0] - 36) * s * d, -(RIM - 90) * s * d)
    A.roots(m)
    mould = m.canvas
    faceG = fUnit(sheet(FW * FC * fs(), FH * FC * fs()))
    for (const k of worn()) A.dead[k](faceG)
    coats = [A.stain, A.film].map((p) => { const q = fUnit(sheet(FW * FC * fs(), FH * FC * fs())); p(q); return q })
    for (const q of [faceG, ...coats]) { q.globalCompositeOperation = 'destination-out'; q.fillStyle = q.strokeStyle = '#000'; q.lineJoin = q.lineCap = 'round' }
    // 9: off the edge of a narrow screen, where nothing can be brushed or counted
    for (let i = 0; i < depth.length; i++) depth[i] = Math.abs((i % GW) * CELL - 635) > hw - 4 ? 9 : skip(i, 0)
    passAt.fill(0)
    goneSkin.fill(0)
    goneCoat.forEach((c) => c.fill(0))
    me.ops.forEach((o) => cut(o))
    me.face.forEach((o) => wipe(o))
    if (at() >= 4) rinse()
    count()
    place()
    all()
  }

  /** Everything the bristles cover between two points. Four plain lines and a middle, fenced in: strokes this thick leave stray pixels far away. */
  const capsule = (q: G, x0: number, y0: number, x1: number, y1: number, h: number) => {
    const [a, b] = [AX[0] * h, AX[1] * h]
    const r = q.lineWidth / 2 + 2
    q.save()
    q.beginPath()
    q.rect(Math.min(x0, x1) - a - r, Math.min(y0, y1) - b - r, Math.abs(x1 - x0) + (a + r) * 2, Math.abs(y1 - y0) + (b + r) * 2)
    q.clip()
    q.beginPath()
    q.moveTo(x0 - a, y0 - b); q.lineTo(x0 + a, y0 + b)
    if (Math.hypot(x1 - x0, y1 - y0) > 0.6) {
      q.moveTo(x1 - a, y1 - b); q.lineTo(x1 + a, y1 + b)
      q.moveTo(x0 - a, y0 - b); q.lineTo(x1 - a, y1 - b)
      q.moveTo(x0 + a, y0 + b); q.lineTo(x1 + a, y1 + b)
    }
    q.stroke()
    q.beginPath()
    q.moveTo(x0 - a, y0 - b); q.lineTo(x0 + a, y0 + b); q.lineTo(x1 + a, y1 + b); q.lineTo(x1 - a, y1 - b)
    q.fill()
    q.restore()
  }
  /** Marks the cells under the bristles between two points. */
  const under = (x0: number, y0: number, x1: number, y1: number, h: number, r: number, gw: number, gh: number, cell: number, ox: number, oy: number, f: (i: number) => void) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (cell * 0.9)))
    const [a, b] = [Math.abs(AX[0] * h) + r, AX[1] * h + r]
    for (let k = 0; k <= n; k++) {
      const [cx, cy] = [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]
      for (let j = Math.max(0, Math.floor((cy - b - oy) / cell)); j <= Math.min(gh - 1, Math.floor((cy + b - oy) / cell)); j++)
        for (let i = Math.max(0, Math.floor((cx - a - ox) / cell)); i <= Math.min(gw - 1, Math.floor((cx + a - ox) / cell)); i++) {
          const [px, py] = [ox + (i + 0.5) * cell - cx, oy + (j + 0.5) * cell - cy]
          const t = lim(px * AX[0] + py * AX[1], -h, h)
          if (Math.hypot(px - AX[0] * t, py - AX[1] * t) <= r) f(j * gw + i)
        }
    }
  }
  let pass = 0
  function cut(o: Op) {
    const [n, x0, y0, x1, y1] = o
    for (let i = 0; i <= n; i++) { capsule(sheets[i].g, x0, y0, x1, y1, HALF); capsule(sheets[i].k, x0, y0, x1, y1, HALF) }
    under(x0, y0, x1, y1, HALF, RAD, GW, GH, CELL, -640, 0, (i) => {
      if (passAt[i] !== pass || !pass) { passAt[i] = pass; layerAt[i] = n }
      if (depth[i] <= n) { depth[i] = skip(i, n + 1); if (depth[i] === OPEN) openAt[i] = pass }
    })
  }
  function wipe(o: FaceOp) {
    const [n, x0, y0, x1, y1] = o
    // the skin takes the whole head, teeth only the tips
    const [h, r] = n < 0 ? [26, 15] : [17, 11]
    const q = n < 0 ? faceG : coats[n]
    q.lineWidth = r * 2
    capsule(q, x0, y0, x1, y1, h)
    const gone = n < 0 ? goneSkin : goneCoat[n]
    under(x0, y0, x1, y1, h, r, FW, FH, FC, FX, FY, (i) => (gone[i] = 1))
  }

  /** The last specks go by themselves. */
  const rinse = (only?: 0) => { goneCoat.forEach((c, i) => i !== only && only === 0 || c.fill(1)); for (const q of only === 0 ? [coats[0]] : coats) { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, q.canvas.width, q.canvas.height); q.restore() } }

  // ------------------------------------------------ putting it together, only where something changed
  let dirty: [number, number, number, number] | null = null
  const spoil = (a: number, b: number, c: number, e: number) => { dirty = dirty ? [Math.min(dirty[0], a), Math.min(dirty[1], b), Math.max(dirty[2], c), Math.max(dirty[3], e)] : [a, b, c, e] }
  const all = () => { dirty = [-hw, 0, hw, 800]; compose() }
  const doc = { x: 0, y: 330, k: 1, tx: 0, ty: 330, tk: 1, on: false }
  const f: A.Face = { look: 0, up: 0, lid: 0, talk: 0, smile: 0, arm: null }
  function compose() {
    if (!dirty) return
    const k = s * d
    // even numbers, because the shadows are drawn at half the size
    const px = lim(Math.floor(((dirty[0] + hw) * k) / 2) * 2, 0, cv.width)
    const py = lim(Math.floor((dirty[1] * k) / 2) * 2, 0, cv.height)
    const pw = lim(Math.ceil((dirty[2] + hw) * k), 0, cv.width) - px
    const low = lim(Math.ceil(dirty[3] * k), 0, cv.height)
    const ph = Math.min(low, room.height) - py
    dirty = null
    if (pw < 1 || low - py < 1) return
    g.setTransform(1, 0, 0, 1, 0, 0)
    // only his face needs a fence; the sheets are copied piece by piece, whole pixels to whole pixels
    if (ph > 0) {
      g.drawImage(room, px, py, pw, ph, px, py, pw, ph)
      if (doc.on) {
        g.save()
        g.beginPath()
        g.rect(px, py, pw, ph)
        g.clip()
        g.setTransform(k * doc.k, 0, 0, k * doc.k, (doc.x + hw) * k, doc.y * k)
        A.face(g, f)
        const z = [FX, FY, FW * FC, FH * FC] as const
        if (f.smile > 0.3) {
          g.save()
          const u = 0.62 + f.smile * 0.38
          if (f.smile < 0.99) { g.translate(0, A.MOUTH.y); g.scale(u, f.smile); g.translate(0, -A.MOUTH.y) }
          g.drawImage(coats[1].canvas, ...z)
          g.drawImage(coats[0].canvas, ...z)
          g.restore()
        }
        g.drawImage(faceG.canvas, ...z)
        g.restore()
      }
      for (let i = 3; i >= 0; i--) {
        const q = sheets[i]
        const kc = q.k.canvas
        const dim = (dy: number, dx: number, a: number) => { g.globalAlpha = a; g.drawImage(kc, px / 2 - dx * k / 2, py / 2 - (dy * k) / 2, pw / 2, ph / 2, px, py, pw, ph) }
        if (i) { dim(15, 5, 0.2); dim(8, 3, 0.26); dim(4, 1, 0.7) } else dim(5, 3, 0.18)
        g.globalAlpha = 1
        g.drawImage(q.c, px, py, pw, ph, px, py, pw, ph)
        // some drivers leave pinholes along the diagonal of a large picture: the tiles go down again, in two halves
        if (i === 1 && pw > 2) {
          const m = Math.floor(pw / 2)
          g.drawImage(q.c, px, py, m, ph, px, py, m, ph)
          g.drawImage(q.c, px + m, py, pw - m, ph, px + m, py, pw - m, ph)
        }
        // a root is alive: it hangs in front of the wall whether the pot is there or not
        if (i === 1) {
          const [mx, my] = [Math.round((A.POT[0] - 36 + hw) * k), Math.round((RIM - 90) * k)]
          const [ax, ay] = [Math.max(px, mx), Math.max(py, my)]
          const [aw, ah] = [Math.min(px + pw, mx + mould.width) - ax, Math.min(py + ph, my + mould.height) - ay]
          if (aw > 0 && ah > 0) g.drawImage(mould, ax - mx, ay - my, aw, ah, ax, ay, aw, ah)
        }
      }
    }
    const rim = Math.max(py, Math.floor((RIM - 4) * k))
    if (low > rim) g.drawImage(base, px, rim, pw, low - rim, px, rim, pw, low - rim)
  }

  // ------------------------------------------------ the brush
  const b = { x: me.b[0], y: me.b[1] }
  let held = false
  let press = false
  const place = () => {
    const u = `translate(${(W / 2 + b.x * s).toFixed(1)}px,${(b.y * s).toFixed(1)}px) scale(${(s * (held && !press ? 1.06 : 1)).toFixed(3)})`
    brush.style.transform = `${u} rotate(${held ? TILT : me.st === 'cup' ? 0.07 : 0}rad)`
    plant.style.transform = `translate(${(W / 2 + (A.POT[0] + A.POT[2] / 2) * s).toFixed(1)}px,${((A.POT[1] + 6) * s).toFixed(1)}px) scale(${s.toFixed(3)})`
    glass.style.transform = `translate(${(W / 2).toFixed(1)}px,0) scale(${s.toFixed(3)})`
    takeB.style.transform = `translate(${(W / 2 + A.CUP[0] * s).toFixed(1)}px,${((RIM - 130) * s).toFixed(1)}px)`
  }
  const HISS = [[5200, 0.05], [5600, 0.055], [2300, 0.05], [1500, 0.06]]
  let ran = 0
  let dir: Pt = [0, 0]
  let heard = 0
  const sound = (n: number) => {
    const t = performance.now()
    if (t - heard < 85) return
    heard = t
    const [q, v] = n === 9 ? [4300, 0.05] : n === 8 ? [3100, 0.028] : HISS[n]
    hush({ f: q * (0.9 + Math.random() * 0.2), to: q * 1.25, q: 1.1, dur: 0.13, vol: v, attack: 0.03, pan: lim(b.x / 640, -0.6, 0.6) })
  }
  const cellOf = (x: number, y: number) => lim(Math.floor(y / CELL), 0, GH - 1) * GW + lim(Math.floor((x + 640) / CELL), 0, GW - 1)
  const local = (x: number, y: number): Pt => [(x - doc.x) / doc.k, (y - doc.y) / doc.k]
  let coat = 0
  /** The stroke that opened the way does not land on him: he is seen first, foam and glasses and all. */
  let shy = 0
  const newPass = () => {
    pass++
    ran = 999
    const [x, y] = local(b.x, b.y)
    const i = lim(Math.floor((y - FY) / FC), 0, FH - 1) * FW + lim(Math.floor((x - FX) / FC), 0, FW - 1)
    // teeth have two coats: once most of the first is off, the strokes start on the second
    if (at() === 3 && share(coatAt[0], goneCoat[0]) > 0.86 && share(coatAt[0], goneCoat[0]) < 1) (rinse(0), spoil(doc.x - 90, doc.y + 30, doc.x + 90, doc.y + 150))
    coat = share(coatAt[0], goneCoat[0]) === 1 || (coatAt[0][i] && goneCoat[0][i]) ? 1 : 0
  }
  function stroke(x1: number, y1: number) {
    const [x0, y0] = [b.x, b.y]
    const len = Math.hypot(x1 - x0, y1 - y0)
    if (len > 2) {
      const v: Pt = [(x1 - x0) / len, (y1 - y0) / len]
      if (v[0] * dir[0] + v[1] * dir[1] < -0.25) (newPass(), (dir = v))
      else dir = [dir[0] * 0.5 + v[0] * 0.5, dir[1] * 0.5 + v[1] * 0.5]
    }
    let op: Op | null = null
    let top = -1
    const n = Math.max(1, Math.ceil(len / 16))
    const out: Op[] = []
    for (let k = 1; k <= n; k++) {
      const [ax, ay] = [x0 + ((x1 - x0) * (k - 1)) / n, y0 + ((y1 - y0) * (k - 1)) / n]
      const [bx, by] = [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]
      const i = cellOf(bx, by)
      const free = depth[i] === OPEN && (openAt[i] !== pass || !pass)
      const lay = passAt[i] === pass ? layerAt[i] : Math.min(depth[i], 3)
      if (op && op[0] === lay) (op[3] = bx), (op[4] = by)
      else out.push((op = [lay, ax, ay, bx, by]))
      cut([lay, ax, ay, bx, by])
      top = Math.max(top, lay)
      if (free && doc.on && at() >= 2 && performance.now() > shy) {
        const [p, q, r, t] = [...local(ax, ay), ...local(bx, by)]
        const o: FaceOp = [-1, p, q, r, t]
        me.face.push(o)
        wipe(o)
        const hit = Math.abs(r) < 112 && t > -170 && t < 145
        const inMouth = me.st === 'teeth' && Math.abs(r) < 74 && Math.abs(t - A.MOUTH.y) < 48
        if (inMouth) { const c: FaceOp = [coat, p, q, r, t]; me.face.push(c); wipe(c) }
        if (hit) top = inMouth ? 9 : 8
      }
    }
    for (const o of out) me.ops.push(o.map((v, i) => (i ? Math.round(v) : v)) as Op)
    spoil(Math.min(x0, x1) - 34, Math.min(y0, y1) - 60, Math.max(x0, x1) + 42, Math.max(y0, y1) + 78)
    ran += len
    if (ran > 120 && top >= 0) (ran = 0), sound(top)
    if (x1 > A.POT[0] - 20 && y1 > 420) rustle()
  }
  /** Moves the bristles, touching or not. */
  function to(x: number, y: number, touch: boolean) {
    x = lim(x, -Math.min(hw, 640) + 24, Math.min(hw, 640) - 24)
    y = lim(y, 40, RIM - 44)
    if (touch) stroke(x, y)
    b.x = x
    b.y = y
    me.b = [x, y]
    place()
    kick()
  }
  let rustled = 0
  const rustle = () => {
    const t = performance.now()
    if (t - rustled < 700) return
    rustled = t
    if (!reduced) { plant.classList.remove('is-hit'); void plant.getBoundingClientRect(); plant.classList.add('is-hit') }
    say('plant')
  }

  // ------------------------------------------------ one clock, and it stops when nothing moves
  const keys = new Set<string>()
  let shift = false
  let raf = 0
  let then = 0
  let blink = 0
  let talkTo = 0
  let changed = false
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame) }
  function frame(t: number) {
    raf = 0
    const dt = then && t - then < 80 ? (t - then) / 1000 : 0.016
    then = t
    let busy = false
    if (keys.size && held) {
      const kx = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)
      const ky = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)
      if (kx || ky) (to(b.x + kx * 430 * dt, b.y + ky * 430 * dt, !shift), (changed ||= !shift))
      busy = true
    }
    if (changed) (changed = false), count()
    if (doc.on) {
      const near = (a: number, z: number, r: number, e: number) => { if (reduced || Math.abs(z - a) < e) return z; busy = true; return a + (z - a) * (1 - Math.exp(-dt * r)) }
      const old = [doc.x, doc.y, doc.k, f.look, f.up, f.lid, f.talk, f.smile]
      doc.x = near(doc.x, doc.tx, 4, 0.3)
      doc.y = near(doc.y, doc.ty, 4, 0.3)
      doc.k = near(doc.k, doc.tk, 4, 0.002)
      const [lx, ly] = local(b.x, b.y)
      f.look = near(f.look, lim(lx / 130, -1, 1), 9, 0.02)
      f.up = near(f.up, lim((ly + 18) / 150, -1, 1), 9, 0.02)
      f.smile = near(f.smile, at() >= 3 && at() <= 4 ? 1 : at() > 4 ? 1 : 0, 6, 0.01)
      const q = (t - blink) / 190
      f.lid = blink && q < 1 ? Math.sin(q * Math.PI) : 0
      if (blink && q < 1) busy = true
      const talking = t < talkTo && f.smile < 0.3 && !reduced
      f.talk = talking ? Math.abs(Math.sin(t / 95)) * 0.8 + 0.1 : 0
      busy ||= talking
      if (old.some((v, i) => v !== [doc.x, doc.y, doc.k, f.look, f.up, f.lid, f.talk, f.smile][i])) {
        const z = Math.max(doc.k, old[2])
        // most of the time only his eyes move
        if (old[0] === doc.x && old[1] === doc.y && old[2] === doc.k && old[6] === f.talk && old[7] === f.smile) spoil(doc.x - 58 * z, doc.y - 38 * z, doc.x + 58 * z, doc.y + 2 * z)
        else spoil(Math.min(doc.x, old[0]) - 195 * z, Math.min(doc.y, old[1]) - 185 * z, Math.max(doc.x, old[0]) + 195 * z, RIM)
      }
    }
    compose()
    if (busy) kick()
    else then = 0
  }

  // ------------------------------------------------ what the wall amounts to now
  const at = () => ORDER.indexOf(me.st)
  const rect = (r: readonly [number, number, number, number], n: number) => {
    let a = 0
    let c = 0
    for (let y = Math.floor(r[1] / CELL); y < (r[1] + r[3]) / CELL && y < GH; y++)
      for (let x = Math.floor((r[0] + 640) / CELL); x < (r[0] + r[2] + 640) / CELL; x++) { const i = y * GW + x; if (occ[n][i]) (a++, (c += depth[i] > n ? 1 : 0)) }
    return a ? c / a : 0
  }
  const ajar = (x: number, y: number, rx: number, ry: number) => {
    let a = 0
    let c = 0
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (Math.hypot((i * CELL - 635 - x) / rx, (j * CELL + 5 - y) / ry) < 1) (a++, (c += depth[i + j * GW] === OPEN ? 1 : 0))
    return a ? c / a : 0
  }
  let deepest = 0
  function count() {
    let n = 0
    let sx = 0
    let sy = 0
    let most = 0
    // he goes to the hole the visitor is working on, and there can be more than one
    let c = 0
    for (let i = 0; i < depth.length; i++) {
      if (depth[i] === OPEN) {
        n++
        const [x, y] = [(i % GW) * CELL - 635, Math.floor(i / GW) * CELL + 5]
        if (Math.abs(x - b.x) < 180 && Math.abs(y - b.y) < 210) (c++, (sx += x), (sy += y))
      } else if (passAt[i] && depth[i] > most && depth[i] < OPEN) most = depth[i]
    }
    if (n > 5) most = 4
    if (at() < 1) return
    while (deepest < most) sr.textContent = T.layer[Math.min(3, deepest++)][L]
    if (at() < 5) {
      if (rect(A.MIRROR, 1) > 0.22 && n < 6 && !last?.holes) say('more')
      if (at() === 1 && rect(A.SAFE, 2) > 0.45 && rect(A.SAFE, 3) < 0.2) say('sweets')
      if (rect(A.SAFE, 3) > 0.6 && me.said.includes('sweets')) say('sweetsGone')
    }
    if (n < 5) return
    if (!doc.on) {
      if (!c && !me.doc) return
      doc.on = true
      const [x, y] = me.doc ?? [lim(sx / c, 95 - hw, hw - 95), lim(sy / c + 14, 262, 372)]
      doc.tx = x
      doc.ty = doc.y = y
      doc.x = me.doc || reduced ? x : x + (x > 0 ? -300 : 300)
      hello()
    }
    if (at() === 1) {
      if (c > 7) (doc.tx = lim(sx / c, 95 - hw, hw - 95)), (doc.ty = lim(sy / c + 14, 262, 372))
      if (n > 14) say('hole')
      if (n > 40 && ajar(doc.tx, doc.ty + 6, 92, 118) > 0.5) (me.doc = [doc.tx, doc.ty]), go('face')
    }
    if (at() >= 2 && at() < 5) {
      const off = (k: A.Dead) => (worn().includes(k) ? share(wornAt[k], goneSkin) : 0)
      if (off('glasses') > 0.55) say('glasses')
      if (off('wig') > 0.6) say('wig')
      if (off('foam') > 0.8) say('foam'), me.st === 'face' && go('teeth')
    }
    if (me.st === 'teeth') {
      if (ajar(doc.tx, doc.ty + A.MOUTH.y * doc.tk, 60, 30) < 0.85) say('block')
      if (share(coatAt[0], goneCoat[0]) > 0.86 && share(coatAt[1], goneCoat[1]) > 0.88) go('give')
    }
    kick()
  }
  const hello = () => { note({ f: 300, to: 420, type: 'sine', dur: 0.9, vol: 0.02, attack: 0.3 }) }

  // ------------------------------------------------ what he says, one thing at a time
  let line: Line | null = null
  let queue: SayId[] = []
  let busyTo = 0
  let turn = 0
  const say = (k: SayId, again = false) => {
    if (!again && me.said.includes(k)) return
    if (!me.said.includes(k)) me.said.push(k)
    // a remark waits for its turn; what he needs done does not
    if (['face', 'teeth', 'done', 'hole', 'wall', 'patch', 'list', 'again'].includes(k)) queue = queue.filter((q) => q === 'glasses' || q === 'wig' || q === 'foam')
    if (['hello', 'again', 'wall', 'patch', 'hole', 'face', 'list'].includes(k)) busyTo = 0
    queue.push(k)
    void next()
  }
  async function next() {
    if (busyTo > performance.now() || !queue.length || !alive) return
    const k = queue.shift()!
    const my = ++turn
    const len = SAY[k][L].length
    busyTo = performance.now() + (queue.length ? 900 : 1100) + len * 36
    talkTo = performance.now() + len * 42
    sayP.innerHTML = `<span>${esc(SAY[k][L])}</span>`
    sr.textContent = `${DOC[L]}: ${SAY[k][L]}`
    kick()
    line?.stop()
    const v = await voice(`063.${k}`, { through: doc.on ? 'dry' : 'far' })
    if (my !== turn || !alive) return v.stop()
    line = v
    if (v.on) (busyTo = performance.now() + v.seconds * 1000 + 150), (talkTo = busyTo - 200)
    later(Math.max(60, busyTo - performance.now() + 30), () => void next())
  }

  // ------------------------------------------------ the night
  function dress() {
    tb.dataset.st = me.st
    const taken = at() > 0
    held = taken && at() < 5
    tb.classList.toggle('is-held', held)
    tb.classList.toggle('is-done', at() >= 4)
    takeB.hidden = taken
    giveB.hidden = me.st !== 'give'
    slip.hidden = me.st !== 'end'
    sayP.hidden = me.st === 'end'
    doc.tk = at() >= 3 ? 1.22 : 1
    if (at() >= 3) { const [x, y] = me.doc ?? [0, 330]; doc.tx = lim(x, 100 - hw, hw - 100); doc.ty = lim(y - 12, 262, 356) }
    place()
  }
  function go(to: St) {
    me.st = to
    dress()
    help.ok()
    if (to === 'wall') { sr.textContent = T.held[L]; say(last?.holes ? 'patch' : 'wall') }
    if (to === 'face') shy = performance.now() + 1300
    if (to === 'teeth') shy = performance.now() + 1500
    if (to === 'face') { sr.textContent = T.near[L]; say('face') }
    if (to === 'teeth') { sr.textContent = T.smile[L]; say('teeth'); note({ f: 260, to: 330, type: 'triangle', dur: 0.25, vol: 0.02, attack: 0.05 }) }
    if (to === 'give') {
      sr.textContent = T.still[L]
      rinse()
      press = false
      ;[1318, 1760, 2093].forEach((v, i) => note({ f: v, dur: 0.5, vol: 0.022, at: i * 0.09, attack: 0.01 }))
      say('done')
      say('give')
      spoil(doc.x - 200, doc.y - 180, doc.x + 200, RIM)
      if (tb.contains(document.activeElement)) giveB.focus({ preventScroll: true })
    }
    kick()
  }
  function lost(): string[] {
    const wall = (() => { const [mx, my, mw, mh] = A.MIRROR; const [dx, dy, dw, dh] = A.DOOR; for (let i = 0, c = 0; i < depth.length; i++) { const [x, y] = [(i % GW) * CELL - 635, Math.floor(i / GW) * CELL + 5]; if (occ[1][i] && depth[i] > 1 && depth[i] < 9 && !(x > mx - 14 && x < mx + mw + 14 && y > my - 14 && y < my + mh + 14) && !(x > dx - 16 && x < dx + dw + 16 && y > dy - 16 && y < dy + dh) && ++c > 12) return true } return false })()
    const [cx] = A.CUP
    const wide = hw > 380
    const all: [boolean, keyof typeof T.item][] = [
      [rect(A.MIRROR, 1) > 0.12 && !last?.holes, 'mirror'], [wall || !!last?.holes, 'wall'], [wide && rect(A.DOOR, 1) > 0.1, 'door'], [rect(A.SAFE, 2) > 0.3, 'safe'], [rect(A.SAFE, 3) > 0.4, 'sweets'],
      [rect(A.POT, 0) > 0.45, 'pot'], [rect([cx - 27, RIM - 82, 54, 80], 0) > 0.35, 'cup'], [rect(A.TAP, 0) > 0.35, 'tap'], [hw > 300 && rect(A.TOWEL, 0) > 0.3, 'towel'], [share(wornAt.glasses, goneSkin) > 0.4, 'glasses'], [!bald && share(wornAt.wig, goneSkin) > 0.45, 'wig'],
    ]
    return all.filter((q) => q[0]).map(([, k]) => k)
  }
  function write() {
    slip.querySelector('ul')!.innerHTML = lost().map((k, i) => { const t = esc(T.item[k as keyof typeof T.item][L]); return `<li style="--i:${i}">${k === 'wig' ? `<s>${t}</s>` : t}</li>` }).join('')
  }
  function finish(quick = false) {
    const side = doc.tx > 40 ? -1 : 1
    // the hand comes round the edge of the hole, wherever the visitor left it
    const hy = lim(doc.ty + 92, 262, 470)
    let hx = doc.tx + side * 96
    while (depth[cellOf(hx + side * 16, hy + 20)] === OPEN && Math.abs(hx) < hw - 44 && Math.abs(hx - doc.tx) < 170) hx += side * CELL
    f.arm = [(hx - side * 20 - doc.tx) / 1.22, (hy + 42 - doc.ty) / 1.22]
    spoil(doc.tx - 230, 0, doc.tx + 230, RIM)
    kick()
    tb.style.setProperty('--ax', `${W / 2 + hx * s}px`)
    tb.style.setProperty('--ay', `${hy * s}px`)
    tb.style.setProperty('--as', `${side * s}`)
    tb.style.setProperty('--ak', `${s}`)
    b.x = hx + 2
    b.y = hy - 150
    me.b = [b.x, b.y]
    write()
    if (quick) return dress()
    me.st = 'end'
    const wig = !bald && share(wornAt.wig, goneSkin) > 0.45
    const holes = new Uint8Array(GW * GH)
    const old = last?.holes ? unpack(last.holes) : null
    for (let i = 0; i < holes.length; i++) {
      const [x, y] = [(i % GW) * CELL - 635, Math.floor(i / GW) * CELL + 5]
      const [dx, dy, dw, dh] = A.DOOR
      // a door is replaced, a wall is filled
      const door = hw > 380 && x > dx - 16 && x < dx + dw + 16 && y > dy - 16 && y < dy + dh
      holes[i] = !door && ((occ[1][i] && depth[i] > 1 && depth[i] < 9) || old?.[i]) ? 1 : 0
    }
    setNote('063.last', { n: (last?.n ?? 0) + 1, bald: bald || wig, holes: pack(holes) } satisfies Kept)
    record('scp-063', (last?.n ?? 0) + 1)
    say('list')
    dress()
    sayP.hidden = false
    slip.hidden = true
    hush({ f: 900, q: 0.8, dur: 0.3, vol: 0.03, attack: 0.1 })
    const show = () => { if (me.st !== 'end') return; slip.hidden = false; sayP.hidden = true; sfx('papel'); focusEnd(slip) }
    later(reduced ? 900 : 1900, show)
  }

  // ------------------------------------------------ hands
  const spot = (e: PointerEvent): Pt => {
    const r = tb.getBoundingClientRect()
    const [x, y] = [(e.clientX - r.left - W / 2) / s, (e.clientY - r.top) / s]
    // a mouse is a point; a finger holds the handle and leaves the bristles in sight
    return e.pointerType === 'mouse' ? [x, y] : [x - AX[0] * GRIP, y - AX[1] * GRIP]
  }
  const take = (kb: boolean) => {
    if (me.st !== 'cup') return
    sfx('copo', { vol: 0.35 })
    go('wall')
    if (kb) (to(0, 330, false), work.focus({ preventScroll: true }))
  }
  let id = -1
  let glide = 0
  let aim: Pt = [0, 0]
  let from: Pt | null = null
  const down = (e: PointerEvent) => {
    if (e.button || id >= 0) return
    tb.classList.add('is-hand')
    // the stroke that picks it up only starts to brush once it is away from the cup
    const fresh = me.st === 'cup'
    if (fresh) take(false)
    if (!held) return
    e.preventDefault()
    work.focus({ preventScroll: true })
    id = e.pointerId
    try { work.setPointerCapture(id) } catch { /* a finger that is already gone */ }
    aim = spot(e)
    const start = () => { glide = 0; brush.classList.remove('is-glide'); if (id < 0 || !held) return; from = fresh ? [...aim] : null; press = at() < 4 && !fresh; dir = [0, 0]; b.x = lim(aim[0], 24 - hw, hw - 24); b.y = lim(aim[1], 40, RIM - 44); newPass(); to(aim[0], aim[1], press); changed = true }
    const far = Math.hypot(aim[0] - b.x, aim[1] - b.y) > 30
    if (e.pointerType === 'mouse' || reduced || !far) return start()
    // it comes to the finger first, and only touches the wall once it is there
    brush.classList.add('is-glide')
    to(aim[0], aim[1], false)
    glide = later(120, start)
  }
  const move = (e: PointerEvent) => {
    if (!held || (id >= 0 && e.pointerId !== id) || (id < 0 && e.pointerType !== 'mouse')) return
    aim = spot(e)
    if (glide) return to(aim[0], aim[1], false)
    if (from && Math.hypot(aim[0] - from[0], aim[1] - from[1]) > 80) { to(aim[0], aim[1], false); from = null; press = id >= 0; newPass(); return }
    to(aim[0], aim[1], press)
    if (press) changed = true
  }
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return
    id = -1
    press = false
    from = null
    clearTimeout(glide)
    glide = 0
    brush.classList.remove('is-glide')
    place()
    count()
  }
  work.addEventListener('pointerdown', down)
  work.addEventListener('pointermove', move)
  work.addEventListener('pointerup', up)
  work.addEventListener('pointercancel', up)
  work.addEventListener('lostpointercapture', up)
  takeB.addEventListener('click', (e) => take(e.detail === 0))
  takeB.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); down(e) })
  giveB.addEventListener('click', () => { brush.classList.add('is-give'); finish() })
  againB.addEventListener('click', () => {
    tb.classList.add('is-night')
    later(reduced ? 60 : 700, () => {
      last = getNote<Kept | null>('063.last', null)
      bald = !!last?.bald
      now = me = { st: 'cup', ops: [], face: [], said: [], doc: null, b: cupped() }
      ;[b.x, b.y] = me.b
      doc.on = false
      f.smile = f.talk = 0
      f.arm = null
      sayP.innerHTML = ''
      doc.k = 1
      deepest = pass = 0
      brush.classList.remove('is-give')
      dress()
      build()
      takeB.focus({ preventScroll: true })
      later(reduced ? 60 : 500, () => { tb.classList.remove('is-night'); say('again') })
    })
  })
  work.addEventListener('keydown', (e) => {
    shift = e.shiftKey
    tb.classList.remove('is-hand')
    if (e.key === 'Enter' && me.st === 'cup') return e.preventDefault(), take(true)
    if (!e.key.startsWith('Arrow') || !held || at() > 3) return
    e.preventDefault()
    if (!keys.has(e.key)) (keys.add(e.key), newPass(), (dir = [0, 0]), (then = 0))
    press = !shift
    kick()
  })
  const lift = (e: KeyboardEvent) => { shift = e.shiftKey; if (keys.delete(e.key) && !keys.size) (press = false), place(), count() }
  const drop = () => { keys.clear(); press = false; id = -1 }
  window.addEventListener('keyup', lift)
  window.addEventListener('blur', drop)
  work.addEventListener('blur', () => { keys.clear(); if (id < 0) press = false })

  const help = stuck((n) => {
    if (me.st === 'cup') return void (say('hello', true), takeB.classList.add('is-hint'))
    say(me.st === 'wall' ? (n % 2 && !last?.holes ? 'more' : last?.holes ? 'patch' : 'wall') : me.st === 'face' ? (ajar(doc.tx, doc.ty + 70, 80, 50) < 0.7 ? 'block' : 'face') : me.st === 'teeth' ? 'teeth' : 'give', true)
  }, { after: 18, times: 6, when: () => me.st !== 'end' })

  let nap = 0
  const doze = () => { nap = later(2600 + Math.random() * 3200, () => { if (doc.on && !document.hidden) (blink = performance.now()), kick(); doze() }) }
  if (!reduced) doze()
  const air = loop('ventilacao', 0.1)
  let size = 0
  const ro = new ResizeObserver(() => {
    if (tb.clientWidth === W && tb.clientHeight === H) return
    clearTimeout(size)
    size = later(W ? 140 : 0, () => { build(); if (me.st === 'end') finish(true), all() })
  })

  if (me.doc) { doc.on = true; [doc.tx, doc.ty] = me.doc; [doc.x, doc.y] = me.doc }
  dress()
  if (at() >= 3) (doc.k = 1.22), (doc.x = doc.tx), (doc.y = doc.ty), (f.smile = 1)
  build()
  ro.observe(tb)
  // the stencil is painted, so it has to wait for its letters
  void document.fonts.load("800 40px 'Big Shoulders Stencil'").then(() => alive && !root.dataset.f && ((root.dataset.f = '1'), build(), me.st === 'end' && (finish(true), all())))
  if (me.st === 'end') finish(true), kick()
  else if (me.st === 'cup') void ctx.entered.then(() => later(700, () => { say(last ? 'again' : 'hello', true); cap(T.capBrush) }))
  else { const k = (me.st === 'wall' ? 'wall' : me.st === 'give' ? 'give' : me.st) as SayId; sayP.innerHTML = `<span>${esc(SAY[k][L])}</span>` }

  onEnd(() => {
    alive = false
    delete root.dataset.f
    cancelAnimationFrame(raf)
    clearTimeout(nap)
    ro.disconnect()
    help.stop()
    air.stop()
    line?.stop()
    window.removeEventListener('keyup', lift)
    window.removeEventListener('blur', drop)
    // leaving after the end is going home for the day
    if (me.st === 'end' && !main.isConnected) now = null
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '063',
    body: (L) => `<section class="tb" aria-label="SCP-063">
      <h1 class="sr-only">SCP-063, ${T.h[L]}</h1>
      <canvas class="tb-cv" aria-hidden="true"></canvas>
      <div class="tb-dust" aria-hidden="true">${'<i></i>'.repeat(5)}</div>
      ${A.plantSvg()}
      <div class="tb-work" tabindex="0" role="application" aria-label="${esc(T.stage[L])}"></div>
      ${A.armSvg('back')}${A.brushSvg()}${A.armSvg('front')}${A.cupSvg()}
      <button type="button" class="tb-take" aria-label="${T.take[L]}"></button>
      <p class="tb-say" aria-hidden="true"></p>
      <button type="button" class="tb-give" hidden>${T.give[L]}</button>
      <div class="tb-slip" hidden><h2>${T.slip[L]}</h2><ul></ul><button type="button" class="tb-again">${T.again[L]}</button></div>
      <p class="tb-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
    warn: WARN,
  })
}
