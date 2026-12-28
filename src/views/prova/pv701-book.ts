// SCP-701: the book on the lap. It is the instrument: a finger on a word whispers it, a finger along a line reads it,
// and the pencil crosses out and writes for real. What the hand did is kept, and drawn again just as it was.
import type { Lang } from '../../i18n'
import { graphite, measure, write, type Pt } from './pv701-hand'
import { LEAVES, PAGES, ROW, UI, type PageId, type Row } from './pv701-words'
import { esc } from '../../ui/scp-page'

export interface Pen { t: string; w: number[]; l?: Lang }
export interface Marks { pen: Record<string, Pen>; cut: Record<string, number[][]> }
export interface Box { row: string; pen: boolean; i: number; t: string; x: number; y: number; w: number; h: number }
type Task = { k: 'strike'; row: string; from: number; to: number; done: () => void } | { k: 'write'; row: string; t: string; done: () => void }
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const SERIF = "'Palatino Linotype', 'Book Antiqua', Palatino, 'EB Garamond', 'Iowan Old Style', Georgia, serif"
const seedOf = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7)

export class Book {
  two = false; at = 1; boxes: Box[] = []
  finger = { down: false, x: 0, y: 0, key: false, since: 0, over: false, moved: 0, touch: false }
  task: Task | null = null
  rake = 0; rakeTo = 0; reveal = 0; revealTo = 0
  /** Lines the finger went over again, once the light shines sideways. */
  hot = new Map<string, number>()
  cur = -1; mark: Box | null = null
  w = 0; h = 0
  onDraw: (len: number) => void = () => {}
  onFlip: (page: PageId) => void = () => {}
  onKey: (b: Box) => void = () => {}
  canFlip: (d: number) => boolean = () => true
  busy = false
  private lead: HTMLCanvasElement; private g: CanvasRenderingContext2D; private D = 1
  private leaves: HTMLElement; private hl: HTMLElement; private mk: HTMLElement; private turn: HTMLElement; private ring: HTMLElement
  private dirty = true; private light: Pt = [0, 0]; private aim: Pt = [0, 0]; private live: Pt[] = []; private prog = 0; private wob: number[] = []; private last = 0; private rest = 0
  private geo = new Map<string, { y: number; x: number; k: number; b: number }>()
  constructor(readonly el: HTMLElement, readonly L: Lang, readonly m: Marks, readonly calm: boolean) {
    const q = <E extends HTMLElement>(s: string) => el.querySelector<E>(s)!
    this.leaves = q('.pt-leaves'); this.lead = q('.pt-lead'); this.hl = q('.pt-hls'); this.mk = q('.pt-mk'); this.turn = q('.pt-turn'); this.ring = q('.pt-ring')
    this.g = this.lead.getContext('2d')!
  }
  get page(): PageId { return LEAVES[this.at] }
  shown(): PageId[] { return this.two ? LEAVES.slice(this.at & ~1, (this.at & ~1) + 2) : [this.page] }
  sees(p: PageId) { return this.shown().includes(p) }
  size() {
    const w = this.el.clientWidth, h = this.el.clientHeight
    if (w < 40 || h < 40) return
    this.w = w; this.h = h; this.two = w > 760; this.D = Math.min(2, devicePixelRatio || 1)
    this.lead.width = Math.round(w * this.D); this.lead.height = Math.round(h * this.D)
    this.render()
  }
  /** What a line says today: a crossed-out word with another one under it is read as the other one. */
  words(id: string): { t: string; box?: string }[] {
    const r = ROW.get(id)!, ws = r.t[this.L].split(' ')
    if (r.sub && this.m.pen[`${id}s`]) return [...ws.slice(0, r.sub.from[this.L]).map((t) => ({ t })), ...r.sub.t[this.L].split(' ').map((t, i, a) => ({ t: i === a.length - 1 ? `${t}.` : t, box: `${id}s` }))]
    return ws.map((t) => ({ t }))
  }
  render() {
    const L = this.L
    this.leaves.innerHTML = this.shown().map((p, n) => `<div class="pt-leaf is-${n ? 'r' : this.two ? 'l' : 'r'} is-${p}" data-p="${p}"><div class="pt-ink">${PAGES[p].map((r) => this.row(r)).join('')}</div>${p === 'end' ? '' : `<i class="pt-no">${[4, 7, 21, 48, 63][LEAVES.indexOf(p)]}</i>`}</div>`).join('')
    const all = [...this.leaves.querySelectorAll<HTMLElement>('.pt-leaf')], g = this.g
    g.setTransform(1, 0, 0, 1, 0, 0)
    let fs = this.two ? 23 : 20
    const W = this.w / all.length, pad = this.two ? 42 : W < 420 ? 13 : 18
    for (const p of LEAVES) for (const r of PAGES[p]) if (r.k === 'v') { g.font = `100px ${SERIF}`; fs = Math.min(fs, ((W - pad * 2 - 4) / g.measureText(r.t[L]).width) * 100) }
    this.el.style.setProperty('--fs', `${fs.toFixed(2)}px`); this.el.style.setProperty('--pad', `${pad}px`)
    for (const leaf of all) {
      // a line that takes a pencil under it needs more room than one that does not
      const vs = [...leaf.querySelectorAll<HTMLElement>('.pt-v')]; if (!vs.length) continue
      const ink = leaf.querySelector<HTMLElement>('.pt-ink')!, min = vs.map((v) => { const q = ROW.get(v.dataset.r!)!; return q.pen || q.gap ? 50 : q.sub ? 46 : 33 }), sum = min.reduce((a, b) => a + b, 0)
      vs.forEach((v, i) => { v.style.height = `${min[i]}px` })
      const k = cl((sum + this.h - (this.two ? 36 : 26) - ink.offsetHeight) / sum, 0.8, 1.5)
      vs.forEach((v, i) => { v.style.height = `${(min[i] * k).toFixed(1)}px` })
    }
    this.boxes = []; this.geo.clear()
    const o = this.el.getBoundingClientRect()
    for (const el of this.leaves.querySelectorAll<HTMLElement>('[data-r]')) {
      const id = el.dataset.r!, r = ROW.get(id)!, q = el.getBoundingClientRect(), vh = q.height
      const ws = [...el.querySelectorAll<HTMLElement>('i[data-i]')].map((e): Box => { const b = e.getBoundingClientRect(); return { row: id, pen: false, i: +e.dataset.i!, t: e.textContent!, x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height } })
      if (r.k === 'who' || r.k === 'act') continue
      this.boxes.push(...ws)
      const k0 = fs * 0.047, cast = r.k === 'cast', last = ws[ws.length - 1]
      const room = W - pad * 2 - 14
      const base = cast ? last.y + last.h * 0.78 : Math.min(q.top - o.top + vh - 8, last.y + last.h + 18 * k0)
      const put = (key: string, t: string, x0: number, y = base) => { const free = room - (x0 - (q.left - o.left)) + 12, k = Math.min(k0 * (key === 'a7' ? 1.28 : 1), free / measure(t)); this.geo.set(key, { y, x: x0, k, b: free }); if (!this.m.pen[key]) return; for (const [i, wd] of write(t, x0, y, k, seedOf(key)).words.entries()) this.boxes.push({ row: key, pen: true, i, t: wd.t, x: wd.x, y: y - 15 * k, w: wd.w, h: 20 * k }) }
      const left = q.left - o.left + 12
      if (r.sub) { const f = ws[r.sub.from[L]]; put(`${id}s`, this.m.pen[`${id}s`]?.t ?? r.sub.t[L], f.x - 2, base + 2) }
      else if (r.k !== 'dir') put(id, this.m.pen[id]?.t ?? r.pen?.[L] ?? '-', cast ? last.x + last.w + 16 : left)
    }
    // the names of the company were there from the first day, in the same pencil
    this.cur = -1; this.ring.hidden = true; this.mark = null; this.mk.hidden = true; this.clear()
    this.dirty = true
  }
  private row(r: Row) {
    const L = this.L, cut = this.m.cut[r.id], n = cut ? (r.sub ? r.sub.from[L] : 0) : 1e9
    if (r.k === 'who' || r.k === 'act') return `<p class="pt-${r.k}" data-r="${r.id}">${esc(r.t[L])}</p>`
    return `<p class="pt-${r.k}" data-r="${r.id}">${r.t[L].split(' ').map((w, i) => `<i data-i="${i}"${i >= n ? ' class="is-cut"' : ''}>${esc(w)}</i>`).join(' ')}</p>`
  }
  box(row: string, i: number, pen = false) { return this.boxes.find((b) => b.row === row && b.pen === pen && b.i === i) ?? null }
  line(row: string, pen = false) { return this.boxes.filter((b) => b.row === row && b.pen === pen) }
  /** The word nearest to a point. Lines first, then words: a finger is rarely exact up and down. */
  hit(x: number, y: number, only?: (b: Box) => boolean): Box | null {
    let best: Box | null = null, d = 1e9
    for (const b of this.boxes) {
      if (only && !only(b)) continue
      const dy = Math.max(0, Math.abs(y - b.y - b.h / 2) - 5), dx = Math.max(0, b.x - x, x - b.x - b.w)
      const q = dy * 3 + dx * 0.7
      if (q < d) { d = q; best = b }
    }
    return d < 130 ? best : null
  }

  // ---- turning
  go(p: PageId, quick = false) { const i = LEAVES.indexOf(p); if (this.sees(p)) { this.at = i; this.arrows(); return } this.flip(i, quick) }
  by(d: number) { const i = this.two ? (this.at & ~1) + (d > 0 ? 2 : -1) : this.at + d; if (i < 0 || i >= LEAVES.length) return false; if (!this.canFlip(d)) return false; this.flip(i); return true }
  private flip(i: number, quick = false) {
    const d = i > this.at ? 1 : -1
    this.at = i
    // with nothing else to follow, the light rests on the page that was asked for, not on the one beside it
    this.aim = [this.w * (this.two ? (i & 1 ? 0.75 : 0.25) : 0.5), this.h * 0.45]
    if (this.calm || quick) { this.render(); this.arrows(); this.onFlip(this.page); return }
    this.busy = true
    this.turn.className = `pt-turn is-${d > 0 ? 'on' : 'back'}`
    window.setTimeout(() => { if (!this.el.isConnected) return; this.render(); this.arrows(); this.onFlip(this.page) }, 230)
    window.setTimeout(() => { this.turn.className = 'pt-turn'; this.busy = false }, 520)
  }
  arrows() { for (const [s, d] of [['.is-next', 1], ['.is-prev', -1]] as const) { const b = this.el.querySelector<HTMLButtonElement>(`.pt-cn${s}`)!, i = this.two ? (this.at & ~1) + (d > 0 ? 2 : -1) : this.at + d; b.hidden = i < 0 || i >= LEAVES.length || !this.canFlip(d) } }

  // ---- marks of the voice and of the whisper
  say(b: Box | null) { this.mark = b; this.mk.hidden = !b; if (b) { this.mk.style.transform = `translate(${b.x}px, ${b.y + b.h - (b.pen ? 0 : 3)}px)`; this.mk.style.width = `${b.w}px` } }
  glow(b: Box, how: 'now' | 'said') {
    const id = `${b.row}|${b.pen}|${b.i}`
    let e = [...this.hl.children].find((q) => (q as HTMLElement).dataset.k === id) as HTMLElement | undefined
    if (!e) { e = document.createElement('b'); e.dataset.k = id; e.style.cssText = `left:${b.x - 4}px;top:${b.y - 2}px;width:${b.w + 8}px;height:${b.h + 4}px`; this.hl.append(e) }
    e.className = `is-${how}`
  }
  clear() { this.hl.replaceChildren() }

  // ---- the pencil
  want(t: Task) {
    const g = this.geo.get(t.row); if (t.k === 'write' && g) g.k = Math.min(g.k, g.b / measure(t.t))
    this.task = t; this.live = []; this.prog = 0; this.wob = []; this.finger.down = false; this.rest = 0; this.dirty = true; this.el.classList.add('has-pencil')
  }
  private strikeBox(row: string, from: number, to: number) { const b = this.line(row).filter((q) => q.i >= from && q.i <= to), x = b[0].x, l = b[b.length - 1]; return { x, y: b[0].y, w: l.x + l.w - x, h: b[0].h } }
  /** Where the hand should start, and where it ends. */
  span(): { x: number; y: number; w: number; h: number } | null {
    const t = this.task; if (!t) return null
    if (t.k === 'strike') { const b = this.strikeBox(t.row, t.from, t.to); return { ...b, y: b.y + b.h * 0.55 } }
    const g = this.geo.get(t.row); if (!g) return null
    return { x: g.x, y: g.y - 5 * g.k, w: measure(t.t) * g.k, h: 20 * g.k }
  }
  private finish() { const t = this.task!; this.task = null; this.live = []; this.el.classList.remove('has-pencil'); this.render(); t.done() }
  /** The hand moved: the pencil follows it at once, however slow the frames are. */
  hand() { if (this.task && this.finger.down && !this.finger.key) this.pencil(0) }
  private pencil(dt: number) {
    const t = this.task!, s = this.span(), f = this.finger; if (!s) return
    if (!f.down) this.rest += dt
    if (f.down) this.rest = 0
    if (f.down && f.key) { f.x = this.last ? this.last + dt * Math.max(150, s.w * 0.8) : s.x; f.y = s.y + Math.sin(f.x * 0.06) * 2.4 + Math.sin(f.x * 0.021) * 2 }
    if (t.k === 'strike') {
      if (f.down) { const p = this.live[this.live.length - 1]; const d = p ? Math.hypot(f.x - p[0], f.y - p[1]) : 9; if (d > 3) { this.live.push([f.x, f.y]); if (p) this.onDraw(d); this.dirty = true } this.last = f.x }
      const xs = this.live.filter(([, y]) => Math.abs(y - s.y) < s.h * 1.1).map((p) => p[0])
      const got = xs.length ? (Math.min(s.x + s.w, Math.max(...xs)) - Math.max(s.x, Math.min(...xs))) / s.w : 0
      // he says "the throne": whoever crosses out that one word, and not the small one before it, has done it
      const all = this.line(t.row), end = t.from > 0 ? all[all.length - 1] : null, word = !!end && !f.down && xs.length > 0 && Math.min(...xs) < end.x + end.w * 0.25 && Math.max(...xs) > end.x + end.w * 0.7
      if (word || (got > 0.8 && (!f.down || got > 0.97))) {
        const st = Math.max(1, Math.ceil(this.live.length / 44))
        this.m.cut[t.row] = [this.live.filter((_, i, a) => i % st === 0 || i === a.length - 1).map(([a, b]) => [Math.round(((a - s.x) / s.w) * 1000), Math.round(((b - s.y) / s.h) * 100)]).flat()]
        f.down = false; this.last = 0; this.finish()
      } else if (!f.down && this.live.length) { if (this.rest > 0.5) { this.live = []; this.last = 0; this.dirty = true } }
      return
    }
    if (!f.down) { if (!f.key) this.last = 0; return }
    // the letters come out as the hand goes along, and they stray where the hand strays
    const x = cl(f.x - s.x, 0, s.w), was = this.prog
    // a slow frame sees the hand jump: what counts is that it came from where the writing had got to
    const reach = was + Math.max(70, s.w * 0.3), from = this.last ? this.last - s.x : x
    if (f.key || Math.abs(f.y - s.y) < 74) this.prog = x > was && Math.min(x, from) < reach ? x : was
    this.last = f.x
    if (this.prog > was) {
      const n = Math.floor((this.prog / s.w) * 23), dy = cl((f.y - s.y) * 0.34, -7, 7)
      for (let i = this.wob.length; i <= n; i++) this.wob.push(Math.round((i ? this.wob[i - 1] * 0.45 + dy * 0.55 : dy) * 10) / 10)
      this.onDraw(this.prog - was); this.dirty = true
    }
    if (this.prog > s.w * 0.96) { this.m.pen[t.row] = { t: t.t, w: this.wob, l: this.L }; f.down = false; this.last = 0; this.finish() }
  }

  // ---- each frame
  tick(dt: number, now: number) {
    if (!this.w) return
    if (this.task) this.pencil(dt)
    const f = this.finger, s = this.span()
    // the light goes where the hand is; if the hand rests, it goes where the voice is
    const to: Pt = f.down || (f.over && now - f.moved < 1600 && !this.task) ? [f.x, f.y] : s ? [s.x + (this.task!.k === 'write' ? this.prog : s.w * 0.4), s.y] : this.cur >= 0 && this.boxes[this.cur] ? [this.boxes[this.cur].x + this.boxes[this.cur].w / 2, this.boxes[this.cur].y + 10] : this.mark ? [this.mark.x + this.mark.w / 2, this.mark.y + 10] : this.aim[0] ? this.aim : [this.w * (this.two ? 0.72 : 0.5), this.h * 0.45]
    this.aim = to
    const e = this.calm ? 1 : 1 - Math.exp(-dt * (f.down ? 26 : 9)), mx = (to[0] - this.light[0]) * e, my = (to[1] - this.light[1]) * e
    this.light = [this.light[0] + mx, this.light[1] + my]
    const r0 = this.rake, v0 = this.reveal
    this.rake += (this.rakeTo - this.rake) * Math.min(1, dt * 3.2); if (Math.abs(this.rakeTo - this.rake) < 0.004) this.rake = this.rakeTo
    this.reveal += ((f.down || f.over || this.cur >= 0 ? this.revealTo : this.revealTo * 0.35) - this.reveal) * Math.min(1, dt * 6)
    const st = this.el.style, moved = Math.abs(mx) + Math.abs(my) > 0.15
    if (moved || r0 !== this.rake || Math.abs(v0 - this.reveal) > 0.003 || this.dirty) {
      st.setProperty('--lx', `${this.light[0].toFixed(1)}px`); st.setProperty('--ly', `${this.light[1].toFixed(1)}px`)
      st.setProperty('--rk', this.rake.toFixed(3)); st.setProperty('--rv', this.reveal.toFixed(3))
      if (this.rake > 0.01) { this.leaves.querySelectorAll<HTMLElement>('.pt-leaf').forEach((l) => l.style.setProperty('--mx', `${(this.light[0] - l.offsetLeft).toFixed(1)}px`)); this.dirty = true }
    }
    if (this.dirty) { this.dirty = false; this.paint() }
  }
  get lamp(): Pt { return [-70, this.h * 0.64 + (this.light[1] - this.h / 2) * 0.32] }
  lit() { return this.light }
  private paint() {
    const g = this.g, D = this.D
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.lead.width, this.lead.height); g.setTransform(D, 0, 0, D, 0, 0)
    const look = { rake: this.rake, lamp: this.lamp, hand: this.reveal > 0.05 ? { x: this.light[0], y: this.light[1], r: 130 * this.reveal } : null }
    for (const [key, q] of this.geo) {
      const p = this.m.pen[key]; if (!p) continue
      const t = write(p.t, q.x, q.y, q.k, seedOf(key), p.w), hot = this.hot.get(key)
      const S = t.strokes.map((s) => s.p)
      graphite(g, S, { ...look, w: Math.max(1.3, q.k * 1.4) })
      if (hot !== undefined && this.rake > 0.4) graphite(g, S, { ...look, w: Math.max(1.7, q.k * 2), upTo: hot, hot: 0.8 })
    }
    for (const [key, list] of Object.entries(this.m.cut)) {
      const r = ROW.get(key); if (!r || !this.box(key, 0)) continue
      const b = this.strikeBox(key, r.sub?.from[this.L] ?? 0, 99)
      for (const c of list) { const p: Pt[] = []; for (let i = 0; i < c.length; i += 2) p.push([b.x + (c[i] / 1000) * b.w, b.y + b.h * 0.55 + (c[i + 1] / 100) * b.h]); graphite(g, [p], { ...look, w: 2.3 }) }
    }
    const t = this.task, s = this.span()
    if (t?.k === 'strike' && this.live.length > 1) graphite(g, [this.live], { ...look, w: 2.3 })
    if (t?.k === 'strike' && s && !this.live.length) { g.setLineDash([2, 7]); g.strokeStyle = 'rgba(70,74,92,.5)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + s.w, s.y); g.stroke(); g.setLineDash([]) }
    if (t?.k === 'write') { const q = this.geo.get(t.row); if (q) { const S = write(t.t, q.x, q.y, q.k, seedOf(t.row), this.wob).strokes.map((x) => x.p); graphite(g, S, { rake: 0, lamp: [0, 0], ghost: true, w: q.k * 1.4 }); if (this.prog) graphite(g, S, { rake: 0, lamp: [0, 0], w: Math.max(1.3, q.k * 1.4), upTo: q.x + this.prog }) } }
  }
  again() { this.dirty = true }
  tip(): Pt { const s = this.span(), f = this.finger; if (f.down) return [f.x, f.y]; if (!s) return [0, 0]; return this.task!.k === 'write' ? [s.x + this.prog, s.y + s.h * 0.25 + 4] : [s.x, s.y] }

  // ---- keys
  key(d: 'left' | 'right' | 'up' | 'down') {
    const B = this.boxes; if (!B.length) return
    if (this.cur < 0) { const m = this.mark; this.cur = m ? Math.max(0, B.indexOf(m)) : Math.max(0, B.findIndex((b) => ROW.get(b.row)?.k === 'v')) }
    else if (d === 'left' || d === 'right') this.cur = cl(this.cur + (d === 'right' ? 1 : -1), 0, B.length - 1)
    else {
      const c = B[this.cur], s = d === 'down' ? 1 : -1, yy = (b: Box) => b.y + b.h / 2
      const same = (b: Box) => (this.two ? b.x > this.w / 2 === c.x > this.w / 2 : true)
      const rows = B.filter((b) => same(b) && (yy(b) - yy(c)) * s > 7); if (!rows.length) return
      const y = rows.reduce((a, b) => (Math.abs(yy(b) - yy(c)) < Math.abs(yy(a) - yy(c)) ? b : a)), near = rows.filter((b) => Math.abs(yy(b) - yy(y)) < 6)
      this.cur = B.indexOf(near.reduce((a, b) => (Math.abs(b.x + b.w / 2 - c.x - c.w / 2) < Math.abs(a.x + a.w / 2 - c.x - c.w / 2) ? b : a)))
    }
    this.sit(B[this.cur]); this.onKey(B[this.cur])
  }
  /** The word the keys are on. */
  sit(b: Box) {
    this.cur = this.boxes.indexOf(b); this.ring.hidden = false
    this.ring.style.cssText = `transform:translate(${b.x - 5}px, ${b.y - 3}px);width:${b.w + 10}px;height:${b.h + 6}px`
  }
  unring() { this.cur = -1; this.ring.hidden = true }
  static html = (L: Lang) => `<div class="pt-book" tabindex="0" role="application" aria-label="${esc(UI.book[L])}"><div class="pt-leaves"></div><div class="pt-hls" aria-hidden="true"></div><i class="pt-mk" hidden aria-hidden="true"></i><i class="pt-ring" hidden aria-hidden="true"></i><canvas class="pt-lead" aria-hidden="true"></canvas><div class="pt-shade" aria-hidden="true"></div><div class="pt-beam" aria-hidden="true"></div><div class="pt-turn" aria-hidden="true"></div><button type="button" class="pt-cn is-prev" aria-label="${esc(UI.prev[L])}" title="${esc(UI.prev[L])}" hidden></button><button type="button" class="pt-cn is-next" aria-label="${esc(UI.next[L])}" title="${esc(UI.next[L])}" hidden></button></div>`
}
