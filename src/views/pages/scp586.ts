// SCP-586, Inscribable Object. Any sentence about it comes out with one wrong word. A storekeeper has to fill in the inventory:
// she dictates, the visitor writes the line with a pencil and, without lifting it, pulls the line to the thing the sentence is
// about. The wrong sentences about one thing turn out to be the right ones about the rest of the shelf, so its mistakes fill in
// the whole sheet. Its own line shrinks with each try and ends up blank: only the pencil line goes to it.
// Nothing punishes: a wrong thing lets the line slip back, going over the sentence gives another wrong word, and if nobody
// touches anything the storekeeper does one line with her own hand, waits, and gets to the same end.
import './scp586.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { hush, note } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import { focusEnd, setHere } from '../../ui/here'
import { tab } from '../../store'
import { hand, penAt, type Hand } from './scp586-hand'
import { BLUE, grip, her, idea, it, pencil, seen as drawn, THING } from './scp586-art'
import { HERE, HINT, MISS, NAME, OURS, ROWS, SAY, SHELF, T, x, type ThingId } from './scp586-lines'
import { sheetBack } from './scp586-end'

type Pt = [number, number]
type Who = ThingId | 'self'
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const n = (v: number) => Math.round(v * 10) / 10
const LAST = 7

interface Lay { W: number; H: number; wide: boolean; s: number; k: number; sheet: { x: number; y: number; w: number; h: number; head: number; p: number }; shelf: { x: number; w: number; y: number[]; top: number }; spots: Pt[]; cell: Pt; her: { x: number; y: number; k: number }; him: { x: number; y: number; k: number }; bub: { x: number; y: number; w: number; h: number } }
/** Wide screens: the sheet on the left and the shelf on the right, like the school exercise. Tall ones: the shelf above the sheet. */
function lay(W: number, H: number, widest: number): Lay {
  const wide = W >= 820 && W / H > 1.1
  if (wide) {
    const sw = Math.min(W * 0.44, 700), sx = Math.max(36, W * 0.04), head = lim(H * 0.066, 48, 66)
    const p = lim((H * 0.53 - head - 36) / 7, 31, 60), h = head + p * 7 + 32, sy = H - h - 18
    const x0 = sx + sw + Math.max(26, W * 0.03), w = W - x0 - Math.max(24, W * 0.03), top = 84
    const y = [top + (H - top) * 0.33, top + (H - top) * 0.72], cell: Pt = [w / 3, (H - top) * 0.36]
    const k = Math.min(cell[0] / 132, cell[1] / 122), hk = lim((sy - 90) / 172, 0.7, 1.75)
    const hx = sx + sw - 84 * hk
    return { W, H, wide, s: Math.min(p / 26, (sw - 60) / widest), k, sheet: { x: sx, y: sy, w: sw, h, head, p }, shelf: { x: x0, w, y, top }, spots: [[0.5, 0], [1.5, 0], [2.5, 0], [0.8, 1], [2.2, 1]].map(([a, b]) => [x0 + a * cell[0], y[b]] as Pt), cell, her: { x: hx, y: sy + 5, k: hk }, him: { x: sx + sw - 54 * Math.min(1.2, k), y: sy + head * 0.86, k: Math.min(1.2, k) }, bub: { x: sx, y: 0, w: hx - 88 * hk - sx, h: sy - 14 } }
  }
  const sw = Math.min(W - 20, 660), sx = (W - sw) / 2, head = lim(H * 0.066, 43, 60), p = lim(H * 0.0475, 28, 54), h = head + p * 7 + 24, sy = H - h - 6
  const strip = lim(H * 0.135, 82, 150), top = 98 + lim((H - 664) * 0.06, 0, 30)
  const room = sy - strip - top, y = [top + room * 0.5 - 4, top + room - 6], cell: Pt = [(W - 16) / 3, room / 2]
  const k = Math.min(cell[0] / 124, cell[1] / 108), hk = strip / 150
  return { W, H, wide, s: Math.min(p / 24.5, (sw - 26) / widest), k, sheet: { x: sx, y: sy, w: sw, h, head, p }, shelf: { x: 8, w: W - 16, y, top }, spots: [[0.5, 0], [1.5, 0], [2.5, 0], [0.95, 1], [2.05, 1]].map(([a, b]) => [8 + a * cell[0], y[b]] as Pt), cell, her: { x: sx + 54 * hk + 14, y: sy + 5, k: hk }, him: { x: sx + sw - 52 * Math.min(1, k * 1.05), y: sy + head * 0.84, k: Math.min(1, k * 1.05) }, bub: { x: sx + 124 * hk + 16, y: sy - strip + 2, w: sw - 124 * hk - 16, h: strip - 10 } }
}

/** The sheet stays as it is until the tab closes: another language, a reload or a visit to another page goes on from the same line. */
interface Left { step: number; order: number[]; end: boolean }
const KEPT = 'scpverse.586'
const kept = (): Left | null => {
  try {
    const q = JSON.parse(tab.get(KEPT) ?? 'null') as Left | null
    return q && Number.isInteger(q.step) && q.step >= 0 && q.step <= LAST && Array.isArray(q.order) && [...q.order].sort().join() === '0,1,2,3,4' ? q : null
  } catch { return null }
}

function mount(ctx: PageCtx) {
  const { main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.st'), back = $<SVGSVGElement>('.st-back'), front = $<SVGSVGElement>('.st-front'), pad = $('.st-pad'), lineB = $<HTMLButtonElement>('.st-line'), bub = $('.st-bub'), words = $('.st-say'), pic = $('.st-pic'), heard = $('.st-heard'), again = $<HTMLButtonElement>('.st-again')
  const rows = ROWS[L]
  const been = kept()
  let order = been?.order ?? [0, 1, 2, 3, 4]
  let step = been?.step ?? 0
  let over = !!been?.end
  const keep = (at: number, end = false) => { tab.set(KEPT, JSON.stringify({ step: at, order, end })) }
  /** Which word came out, for each row. */
  let word = 0
  let phase: 'write' | 'pull' | 'wait' | 'end' = 'write'
  const textOf = (i: number, w = 0) => rows[i].a + rows[i].words[w] + rows[i].b
  const hands: Hand[] = rows.map((_, i) => hand(textOf(i)))
  const widest = Math.max(...hands.map((h) => h.w), hands[5].w + hands[6].w + 14) + 8
  let l = lay(391, 664, widest)
  let sized = false

  // ------------------------------------------------ where things are
  const slotOf = (id: ThingId) => order[SHELF[L].indexOf(id)]
  const centre = (id: Who): Pt => (id === 'self' ? [l.him.x, l.him.y - 18 * l.him.k] : [l.spots[slotOf(id)][0], l.spots[slotOf(id)][1] - 40 * l.k])
  const ring = (id: Who): Pt => (id === 'self' ? [55 * l.him.k, 27 * l.him.k] : [Math.min(66 * l.k, l.cell[0] * 0.5), 57 * l.k])
  const rowOf = (i: number) => (i < 5 ? i : i < 7 ? 5 : 6)
  const base = (i: number): Pt => [l.sheet.x + 16 + (i === 6 ? (hands[5].w + 14) * l.s : 0), l.sheet.y + l.sheet.head + (rowOf(i) + 0.76) * l.sheet.p]
  /** Where the blank line stops being the sheet's and starts being the pencil's. */
  const blankTo = () => Math.min(l.sheet.w - 60, l.W - l.sheet.x - 24 - 78 * penK())
  const wide = (i: number) => (i === LAST ? blankTo() : hands[i].w * l.s)
  const linked = (id: Who) => (id === 'self' ? over : rows.findIndex((q) => q.to === id) < step || over)
  const tag = (i: number) => T.line[L].replace('{n}', String(rowOf(i) + 1))

  // ------------------------------------------------ the still picture
  const edge = (id: Who, from: Pt): Pt => { const [a, b] = centre(id), [u, v] = ring(id); const t = Math.atan2((from[1] - b) / v, (from[0] - a) / u); return [a + Math.cos(t) * u, b + Math.sin(t) * v] }
  const loopD = (id: Who, from: Pt) => {
    const [a, b] = centre(id), [u, v] = ring(id), t0 = Math.atan2((from[1] - b) / v, (from[0] - a) / u)
    let d = ''
    for (let i = 0; i <= 34; i++) { const t = t0 + (i / 34) * Math.PI * 2.16, q = 1 + 0.035 * Math.sin(i * 0.9 + a) + (i / 34) * 0.05; d += `${i ? 'L' : 'M'}${n(a + Math.cos(t) * u * q)} ${n(b + Math.sin(t) * v * q)}` }
    return d
  }
  /** The way her own hand takes from the end of a sentence to a thing. */
  const way = (i: number, id: Who): Pt[] => {
    const [bx, by] = base(i), from: Pt = [bx + wide(i), by - 2], to = edge(id, i === LAST ? from : id === 'self' ? [l.him.x - 200, l.him.y + 90] : l.wide ? [from[0], from[1] - 60] : [centre(id)[0] * 0.7 + l.W * 0.15, l.sheet.y])
    if (!l.wide && id !== 'self') {
      // on a tall screen the line goes up the margin, clear of the sentences above it
      const mx = l.sheet.x + l.sheet.w - 7 - (4 - i) * 5, top = l.sheet.y + 4, bend: Pt = [mx, top]
      const curve = (a: Pt, b: Pt, c: Pt, d: Pt, m: number) => Array.from({ length: m }, (_, k) => { const t = k / (m - 1), q = 1 - t; return [0, 1].map((j) => q ** 3 * a[j] + 3 * q * q * t * b[j] + 3 * q * t * t * c[j] + t ** 3 * d[j]) as Pt })
      return [...curve(from, [mx + 2, from[1] + 3], [mx, from[1] - 4], bend, 20), ...curve(bend, [mx, top - 50], [to[0] + (mx - to[0]) * 0.3, to[1] + (top - to[1]) * 0.5], to, 21).slice(1)]
    }
    const c1: Pt = l.wide && id !== 'self' ? [from[0] + (to[0] - from[0]) * 0.55, from[1] + 6] : [Math.min(l.W - 14, Math.max(from[0], to[0]) + 34), from[1] - 16]
    const c2: Pt = l.wide && id !== 'self' ? [to[0] - (to[0] - from[0]) * 0.3, to[1] + 30] : [to[0] + (from[0] - to[0]) * 0.22, to[1] + (from[1] - to[1]) * 0.42]
    return Array.from({ length: 41 }, (_, k) => { const t = k / 40, q = 1 - t; return [q ** 3 * from[0] + 3 * q * q * t * c1[0] + 3 * q * t * t * c2[0] + t ** 3 * to[0] + Math.sin(k * 0.8 + i) * 1.2 * Math.sin(t * Math.PI), q ** 3 * from[1] + 3 * q * q * t * c1[1] + 3 * q * t * t * c2[1] + t ** 3 * to[1] + Math.cos(k * 0.7) * 1.2 * Math.sin(t * Math.PI)] as Pt })
  }
  const pathOf = (pts: Pt[]) => pts.length < 2 ? '' : pts.reduce((d, q, i) => (i === 0 ? `M${n(q[0])} ${n(q[1])}` : i === pts.length - 1 ? `${d}L${n(q[0])} ${n(q[1])}` : `${d}Q${n(q[0])} ${n(q[1])} ${n((q[0] + pts[i + 1][0]) / 2)} ${n((q[1] + pts[i + 1][1]) / 2)}`), '')
  const lineG = (i: number, h = hands[i], cls = '') => { const [a, b] = base(i); return `<g class="ink ${cls}" data-i="${i}" transform="translate(${n(a)} ${n(b)}) scale(${n(l.s * 100) / 100})">${h.pens.map((q) => `<path d="${q.d}" transform="${penAt(q)}"/>`).join('')}</g>` }
  const strike = (i: number, cls = '') => { const [a, b] = base(i), w = wide(i), y = b - 5 * l.s; return `<path class="cut ${cls}" pathLength="1" d="M${n(a + w + 4)} ${n(y - 2)}Q${n(a + w * 0.6)} ${n(y + 4)} ${n(a - 3)} ${n(y - 1)}Q${n(a + w * 0.4)} ${n(y - 6)} ${n(a + w)} ${n(y + 4)}"/>` }
  const wood = (y: number) => `<rect x="${n(l.shelf.x - 6)}" y="${n(y)}" width="${n(l.shelf.w + 12)}" height="${n(11 + 3 * l.k)}" fill="#a9663a"/><rect x="${n(l.shelf.x - 6)}" y="${n(y)}" width="${n(l.shelf.w + 12)}" height="4" fill="#dca063"/><rect x="${n(l.shelf.x)}" y="${n(y + 11 + 3 * l.k)}" width="${n(l.shelf.w)}" height="${n(15 * l.k)}" fill="#5a2f1a" opacity=".2"/>`
  function room() {
    const { W, H, sheet: q, shelf: f } = l
    const rail = l.wide ? H : q.y
    const boxes = () => { // the shelf below, for wide screens: closed boxes, tins and rolls
      const y = H - 6, x0 = f.x + 8, w = f.w - 16, h = Math.min(H - f.y[1] - 40, 150)
      const crate = (a: number, b: number, k: number, c: string, d: string) => `<rect x="${n(x0 + a * w)}" y="${n(y - h * k)}" width="${n(b * w)}" height="${n(h * k)}" fill="${c}"/><rect x="${n(x0 + (a + b * 0.82) * w)}" y="${n(y - h * k)}" width="${n(b * 0.18 * w)}" height="${n(h * k)}" fill="${d}"/><rect x="${n(x0 + a * w)}" y="${n(y - h * k)}" width="${n(b * w)}" height="${n(h * 0.14)}" fill="#fff" opacity=".16"/><rect x="${n(x0 + (a + b * 0.3) * w)}" y="${n(y - h * k * 0.6)}" width="${n(b * 0.34 * w)}" height="${n(h * k * 0.24)}" fill="#fbf3df"/>`
      return h < 30 ? '' : crate(0.01, 0.27, 0.86, '#c98a55', '#a56c3c') + crate(0.3, 0.17, 0.56, '#9c5a4a', '#7c4236') + crate(0.3, 0.15, 0.96, 'none', 'none').slice(0, 0) + [0.5, 0.56, 0.62].map((a, i) => `<rect x="${n(x0 + a * w)}" y="${n(y - h * (0.62 + i * 0.09))}" width="${n(w * 0.05)}" height="${n(h * (0.62 + i * 0.09))}" fill="${['#6d7f5c', '#d9a13a', '#7d2b3a'][i]}"/><rect x="${n(x0 + (a + 0.012) * w)}" y="${n(y - h * 0.5)}" width="${n(w * 0.026)}" height="${n(h * 0.2)}" fill="#fbf3df"/>`).join('') + crate(0.7, 0.28, 0.72, '#d6a06a', '#b07d49')
    }
    const slant = (a: number, w: number, c: string, o: number) => `<path d="M${n(a)} 0h${n(w)}L${n(a + w + H * 0.62)} ${H}h${n(-w)}z" fill="${c}" opacity="${o}"/>`
    const [u, v] = [l.her, l.him]
    // the printed words start where the resting pencil ends
    const fx = 40 + 122 * penK()
    back.setAttribute('viewBox', `0 0 ${W} ${H}`); front.setAttribute('viewBox', `0 0 ${W} ${H}`)
    back.innerHTML = `<rect width="${W}" height="${H}" fill="#eecb91"/>${slant(-H * 0.5, W * 0.16, '#fbe6b4', 1)}${slant(-H * 0.5 + W * 0.2, W * 0.2, '#fbe6b4', 1)}${slant(W * 0.42, W * 0.2, '#fbe6b4', 1)}
      <rect x="${n(f.x)}" y="${n(f.top - 6)}" width="${n(f.w)}" height="${n(rail - f.top + 6)}" fill="#d29a5e"/><path d="M${n(f.x + f.w * 0.33)} ${n(f.top)}V${n(rail)}M${n(f.x + f.w * 0.67)} ${n(f.top)}V${n(rail)}" stroke="#bd8348" stroke-width="2"/>
      <rect x="${n(f.x)}" y="${n(f.top - 6)}" width="${n(f.w)}" height="${n(15 * l.k)}" fill="#5a2f1a" opacity=".2"/><rect x="${n(f.x - 6)}" y="${n(f.top - 14)}" width="${n(f.w + 12)}" height="10" fill="#a9663a"/><rect x="${n(f.x - 6)}" y="${n(f.top - 14)}" width="${n(f.w + 12)}" height="3" fill="#dca063"/>
      ${l.wide ? boxes() : ''}${f.y.map(wood).join('')}<rect x="${n(f.x - 8)}" y="${n(f.top - 8)}" width="8" height="${n(rail - f.top + 8)}" fill="#a9663a"/><rect x="${n(f.x + f.w)}" y="${n(f.top - 8)}" width="8" height="${n(rail - f.top + 8)}" fill="#7d4726"/>
      <g class="things">${SHELF[L].map((id) => { const [a, b] = l.spots[slotOf(id)]; return `<g class="th" data-id="${id}" transform="translate(${n(a)} ${n(b)}) scale(${n(l.k * 100) / 100})"><ellipse cx="8" cy="0" rx="50" ry="5" fill="#5a2f1a" opacity=".28"/><g class="th-in">${THING[id]}</g></g>` }).join('')}</g>
      <g class="sun" style="pointer-events:none">${l.wide ? slant(W * 0.42, W * 0.2, '#fff1c2', 0.2) + slant(W * 0.42 + W * 0.215, W * 0.045, '#fff1c2', 0.2) : slant(-H * 0.1, W * 0.5, '#fff1c2', 0.2)}</g>
      <g class="her" transform="translate(${n(u.x)} ${n(u.y)}) scale(${n(u.k * 100) / 100})">${her()}</g>
      ${l.wide ? `<path d="M0 ${n(q.y - 4)}H${n(f.x - 14)}V${H}H0z" fill="#8a4c2f"/><path d="M0 ${n(q.y - 4)}H${n(f.x - 14)}v7H0z" fill="#b87048"/>` : `<rect y="${n(q.y - 4)}" width="${W}" height="${n(H - q.y + 4)}" fill="#8a4c2f"/><rect y="${n(q.y - 4)}" width="${W}" height="6" fill="#b87048"/>`}
      <path d="M${n(q.x + 5)} ${n(q.y + 8)}h${n(q.w)}v${n(q.h)}h${n(-q.w)}z" fill="#4a2415" opacity=".4"/><path d="M${n(q.x)} ${n(q.y + 3)}h${n(q.w)}v${n(q.h - 14)}l-14 12h${n(-q.w + 14)}z" fill="#fbf3df"/><path d="M${n(q.x + q.w)} ${n(q.y + q.h - 11)}l-14 12l2 -11z" fill="#dcc89d"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M${n(q.x)} ${n(q.y + q.head + i * q.p + (i ? 2 : 0))}h${n(q.w)}" stroke="${i ? '#dccba4' : '#b99a6a'}" stroke-width="${i ? 1.2 : 2}"/>`).join('')}
      <g class="form"><text x="${n(q.x + fx)}" y="${n(q.y + q.head * 0.66)}" font-size="${l.wide ? 22 : 18}" font-weight="700">${T.form[L]}</text>${q.w - 112 * v.k - fx > (l.wide ? 190 : 130) ? `<text x="${n(q.x + fx + (l.wide ? 124 : 94))}" y="${n(q.y + q.head * 0.66)}" font-size="${l.wide ? 18 : 16}">${T.when[L]}</text>` : ''}</g>
      <g class="rows"></g><g class="links"></g><ellipse cx="${n(v.x + 5)}" cy="${n(v.y)}" rx="${n(46 * v.k)}" ry="${n(5 * v.k)}" fill="#8a6a3a" opacity=".32"/><g transform="translate(${n(v.x)} ${n(v.y)}) scale(${n(v.k * 100) / 100})">${it()}</g><g class="loops"></g>`
    front.innerHTML = `<path class="live"/><g class="sign"></g><g class="arm"><path class="arm-a"/><path class="arm-b"/></g><g class="pen"><g class="pen-in"><g class="lean"><g class="grip">${grip()}</g><g class="pen-body"></g></g></g></g>`
    const put = (el: HTMLElement, a: number, b: number, w: number, h: number) => Object.assign(el.style, { left: `${n(a)}px`, top: `${n(b)}px`, width: `${n(w)}px`, height: `${n(h)}px` })
    put(pad, q.x - 10, q.y, q.w + 20, H - q.y)
    if (l.wide) { put(bub, l.bub.x, 0, l.bub.w, 0); bub.style.height = 'auto'; bub.style.top = 'auto'; bub.style.bottom = `${n(H - q.y + 16)}px` } else { put(bub, l.bub.x, l.bub.y, l.bub.w, l.bub.h); bub.style.bottom = 'auto' }
    put(again, q.x + 10, q.y + 3 + (q.head - 44) / 2, Math.min(250, q.w - 112 * v.k - 18), 44)
    for (const b of things()) { const id = b.dataset.id as Who, [a, y] = centre(id), [w, h] = ring(id); const bw = Math.max(48, w * 2 - 4), bh = Math.max(44, h * 2 - 4); put(b, a - bw / 2, y - bh / 2, bw, bh) }
    inkAll()
  }
  const things = () => [...stage.querySelectorAll<HTMLButtonElement>('.st-th')]

  /** Everything already written and joined, drawn at once. */
  function inkAll() {
    const until = over ? LAST + 1 : step
    const rowsG = back.querySelector('.rows')!, links = back.querySelector('.links')!, loops = back.querySelector('.loops')!
    rowsG.innerHTML = Array.from({ length: Math.min(until, LAST) }, (_, i) => lineG(i) + (i > 4 ? strike(i) : '')).join('')
    links.innerHTML = loops.innerHTML = ''
    for (let i = 0; i < until; i++) { const id = i === LAST ? 'self' : rows[i].to; if (id) { const w = way(i, id); links.insertAdjacentHTML('beforeend', `<path d="${pathOf(w)}"/>`); loops.insertAdjacentHTML('beforeend', `<path d="${loopD(id, w[w.length - 1])}"/>`) } }
    marks()
    if (over) sign(false)
    else begin(false)
  }
  const marks = () => {
    things().forEach((b) => { const id = b.dataset.id as Who, on = linked(id); b.classList.toggle('is-ok', on); b.setAttribute('aria-label', (id === 'self' ? T.self : NAME[id])[L] + (on ? `, ${T.linked[L]}` : '')) })
    back.querySelectorAll<SVGGElement>('.th').forEach((g) => g.classList.toggle('is-ok', linked(g.dataset.id as ThingId)))
  }

  // ------------------------------------------------ the line being written
  let h: Hand = hands[0]
  let paths: SVGPathElement[] = []
  let lens: number[] = []
  /** Length written before each letter, and in all. */
  let acc: number[] = [0]
  let total = 1
  let P = 0
  let tip: Pt = [0, 0]
  let trail: Pt[] = []
  let penKind = -1
  function ready() {
    const rowsG = back.querySelector('.rows')!
    rowsG.querySelector('.is-now')?.remove()
    rowsG.insertAdjacentHTML('beforeend', lineG(step, h, 'is-now'))
    paths = [...rowsG.querySelectorAll<SVGPathElement>('.is-now path')]
    lens = paths.map((q) => Math.max(0.6, q.getTotalLength()))
    acc = h.x.slice(0, -1).map((_, i) => h.pens.reduce((a, q, j) => (q.at < i ? a + lens[j] : a), 0))
    total = lens.reduce((a, b) => a + b, 0) || 100
    acc.push(total)
  }
  /** Shows the first P units of the writing, and moves the point of the pencil there. */
  function reveal() {
    const [bx, by] = base(step)
    if (step === LAST) return void (tip = [bx + (P / total) * blankTo(), by - 3])
    let a = 0, at: Pt | null = null
    paths.forEach((q, j) => {
      const got = lim(P - a, 0, lens[j]); a += lens[j]
      q.style.visibility = got > 0 ? 'visible' : 'hidden'
      q.style.strokeDasharray = got >= lens[j] ? '' : `${got} ${lens[j] + 9}`
      if (got > 0) { const w = h.pens[j], z = q.getPointAtLength(got), t = (w.r * Math.PI) / 180; at = [bx + (w.tx + (z.x * Math.cos(t) - z.y * Math.sin(t)) * w.k) * l.s, by + (w.ty + (z.x * Math.sin(t) + z.y * Math.cos(t)) * w.k) * l.s] }
    })
    tip = at ?? [bx, by - 10 * l.s]
  }
  /** How much is written when the pencil is over this place of the line. It never goes back. */
  const under = (px: number) => {
    const u = (px - base(step)[0]) / l.s
    if (u >= h.w - 6) return total
    const i = h.x.findIndex((q, j) => u >= q && u < h.x[j + 1])
    return i < 0 ? 0 : acc[i] + ((u - h.x[i]) / (h.x[i + 1] - h.x[i])) * (acc[i + 1] - acc[i])
  }
  const live = () => front.querySelector<SVGPathElement>('.live')!.setAttribute('d', pathOf(trail))
  const grow = (q: Pt) => {
    const z = trail[trail.length - 1]
    if (z && Math.hypot(q[0] - z[0], q[1] - z[1]) < 3.5) return
    // going back over the line takes the loop out of it
    for (let i = 0; i < trail.length - 14; i++) if (Math.hypot(trail[i][0] - q[0], trail[i][1] - q[1]) < 9) { trail.length = i + 1; break }
    trail.push(q)
  }

  // ------------------------------------------------ words, faces and sounds
  const mood = (m: 'flat' | 'talk' | 'ok' | 'odd') => { stage.dataset.mood = m }
  const say = (t: string, m: Parameters<typeof mood>[0] = 'talk') => { if (!t) return; words.textContent = t; mood(m); if (!calm) { bub.classList.remove('is-new'); void bub.offsetWidth; bub.classList.add('is-new') } }
  const tim = () => { note({ f: 1244, dur: 1.5, vol: 0.05 }); note({ f: 3310, dur: 0.8, vol: 0.022 }); note({ f: 5230, dur: 0.4, vol: 0.01 }) }
  let scratch = 0
  const rub = (dt: number, much: number) => { scratch -= dt * much; if (scratch < 0) { scratch = 0.07 + Math.random() * 0.05; hush({ f: 2600 + Math.random() * 1500, q: 1.1, dur: 0.07, vol: 0.03 }) } }
  const FEEL: Partial<Record<ThingId, () => void>> = { clock: () => sfx('sino-mao', { vol: 0.25, rate: 1.5 }), cup: () => sfx('copo', { vol: 0.35 }), boots: () => { sfx('passo-madeira', { vol: 0.4 }); sfx('passo-madeira', { vol: 0.4, at: 0.2 }) }, cloth: () => sfx('tecido', { vol: 0.5 }) }
  let clockS: Layer | null = null
  void ctx.entered.then(() => { if (main.isConnected) clockS = loop('relogio', 0.09) })
  let gazeAt: Pt | null = null
  function gaze() {
    const [a, b] = gazeAt ?? tip
    const turn = (el: SVGGElement, cx: number, cy: number, r: number) => { const d = Math.hypot(a - cx, b - cy) || 1, k = r * Math.min(1, d / 60); el.style.setProperty('--gx', `${n(((a - cx) / d) * k)}px`); el.style.setProperty('--gy', `${n(((b - cy) / d) * k)}px`) }
    back.querySelectorAll<SVGGElement>('.th').forEach((g) => { const [cx, cy] = centre(g.dataset.id as ThingId); turn(g, cx, cy, 2.6) })
    turn(back.querySelector<SVGGElement>('.her')!, l.her.x, l.her.y - 108 * l.her.k, 5.6)
  }
  /** She looks somewhere for a moment, then goes back to following the pencil. */
  const look = (q: Pt, ms: number) => { gazeAt = q; gaze(); ctx.later(ms, () => { gazeAt = null; gaze() }) }

  // ------------------------------------------------ the hand
  /** What the pencil is doing by itself: writing the rest of the line, going to a thing, sliding back, or resting. */
  interface Run { kind: 'write' | 'go' | 'slip'; t: number; for: number; mine: boolean; way?: Pt[]; to?: Who; then?: () => void; from?: number }
  let run: Run | null = null
  let down: { id: number; x0: number; y0: number; at: number; moved: number; kind: 'write' | 'pull' | 'tap' | 'spent' } | null = null
  let finger: Pt = [0, 0]
  let raf = 0, last = 0, rest: Pt = [0, 0]
  const loc = (e: PointerEvent): Pt => { const q = stage.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top] }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }

  function penK() { return lim(l.k * 0.8, 0.62, 1.1) }
  function drawPen() {
    const k = penK()
    front.querySelector('.pen')!.setAttribute('transform', `translate(${n(tip[0])} ${n(tip[1])}) scale(${n(k * 100) / 100})`)
    const kind = step >= 2 ? 1 : 0
    // near the edge of the screen the pencil stands up, so that all of it stays in sight
    const a = Math.min(54, (Math.asin(lim((l.W - 8 - 7 * k - tip[0]) / ((kind ? 92 : 142) * k), -0.8, 1)) * 180) / Math.PI), turn = (a * Math.PI) / 180
    front.querySelector('.lean')!.setAttribute('transform', `rotate(${n(a - 54)})`)
    if (kind !== penKind || !front.querySelector('.pen-body')!.firstChild) { penKind = kind; front.querySelector('.pen-body')!.innerHTML = pencil(kind) }
    const mine = !!run?.mine
    stage.classList.toggle('is-hers', mine)
    stage.classList.toggle('is-busy', !!run || !!down || (step === LAST ? phase !== 'pull' : phase !== 'write' || P > 0))
    if (mine) {
      const u = l.her, a: Pt = [u.x + 58 * u.k, u.y - 40 * u.k], z: Pt = [tip[0] + 45 * k * Math.sin(turn), tip[1] - 45 * k * Math.cos(turn)], c: Pt = [(a[0] + z[0]) / 2 + 30, Math.min(a[1], z[1]) + Math.abs(a[1] - z[1]) * 0.34 - 10]
      const m = (t: number): Pt => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * z[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * z[1]]
      const seg = (p0: number, p1: number) => Array.from({ length: 13 }, (_, i) => m(p0 + ((p1 - p0) * i) / 12)).map((q, i) => `${i ? 'L' : 'M'}${n(q[0])} ${n(q[1])}`).join('')
      const A = front.querySelector<SVGPathElement>('.arm-a')!, B = front.querySelector<SVGPathElement>('.arm-b')!
      A.setAttribute('d', seg(0, 1)); B.setAttribute('d', seg(0, 0.42)); A.style.strokeWidth = String(n(15 * k)); B.style.strokeWidth = String(n(24 * k))
    }
  }

  /** A row begins: a clean stretch of paper, the pencil at its start, and the next thing on her mind. */
  function begin(talk = true) {
    word = 0; P = 0; trail = []; live()
    for (const b of [lineB, ...things()]) b.hidden = false
    phase = 'write'
    h = hands[step]; ready(); reveal()
    rest = [base(step)[0], base(step)[1] - 3]
    keep(step)
    pic.innerHTML = idea(rows[step].idea)
    stage.dataset.step = String(step)
    lineB.setAttribute('aria-label', `${tag(step)}. ${T.write[L]}`)
    if (talk || !words.textContent) say(SAY.go[L][step], 'talk')
    const [a, b] = base(step), q = l.sheet
    Object.assign(lineB.style, { left: `${n(q.x + 4)}px`, top: `${n(b - q.p * 0.76)}px`, width: `${n(q.w - 8)}px`, height: `${n(Math.max(44, q.p))}px` })
    front.querySelector('.guides')?.remove()
    const pen = front.querySelector<SVGGElement>('.pen')!
    if (step === LAST) {
      // nothing to write here: the pencil waits at the end of the empty line, and the dots lead from it to the one on the sheet
      P = total; reveal(); phase = 'pull'; trail = [[...tip]]; rest = [...tip]
      lineB.setAttribute('aria-label', `${tag(step)}. ${T.blank[L]}`)
      const w = way(LAST, 'self'), z = w[w.length - 1], y = w[w.length - 6], t = Math.atan2(z[1] - y[1], z[0] - y[0]), wing = (u: number) => `${n(z[0] - Math.cos(t + u) * 13)} ${n(z[1] - Math.sin(t + u) * 13)}`
      front.insertAdjacentHTML('afterbegin', `<g class="guides"><path class="guide to" d="${pathOf(w)}"/><path class="guide head" d="M${wing(0.6)}L${n(z[0])} ${n(z[1])}L${wing(-0.6)}"/></g>`)
      const d = Math.hypot(z[0] - tip[0], z[1] - tip[1]) || 1, far = Math.min(46, d * 0.6) / penK()
      pen.style.setProperty('--nx', `${n(((z[0] - tip[0]) / d) * far)}px`); pen.style.setProperty('--ny', `${n(((z[1] - tip[1]) / d) * far)}px`)
    } else {
      pen.style.removeProperty('--nx'); pen.style.removeProperty('--ny')
      front.insertAdjacentHTML('afterbegin', `<g class="guides"><path class="guide" d="M${n(a + 10)} ${n(b + 1)}H${n(a + Math.max(wide(step), l.sheet.w * 0.5))}"/></g>`)
    }
    drop(); wake()
  }
  const drop = () => { if (!down) { tip = [...rest]; } drawPen(); gaze() }
  /** The sentence is all on the paper. */
  function written() {
    P = total; reveal(); phase = 'pull'
    trail = [[...tip]]; rest = [...tip]
    front.querySelector('.guides')?.remove()
    const t = textOf(step, word)
    heard.textContent = t ? T.wrote[L].replace('{s}', t) : T.blank[L]
    lineB.setAttribute('aria-label', `${tag(step)}. ${t || T.blank[L]} ${step > 4 ? '' : T.over[L]}`)
    say(word ? `${rows[step].words[word][0].toUpperCase()}${rows[step].words[word].slice(1)}?` : SAY.done[L][step], step === 0 ? 'talk' : 'odd')
    if (step === 1 && !word) { look([base(1)[0] + 60, base(1)[1]], 900); ctx.later(950, () => phase === 'pull' && step === 1 && look([l.him.x, l.him.y], 1100)) }
    wake()
  }
  /** The pencil goes over the sentence once more, and another wrong word comes out. */
  function anew(p: number) {
    if (step === 0 || step > 4) return
    word = (word + 1) % rows[step].words.length
    h = hand(textOf(step, word))
    phase = 'write'; trail = []; live(); ready()
    P = Math.min(p, acc[rows[step].a.length]); reveal(); idle = 0
  }

  function check(id: Who) {
    if (phase !== 'pull') return
    const row = rows[step]
    idle = 0
    if (id === 'self' ? step === LAST : row.to === id && !word) return join(id)
    if (id === 'self' && step > 4) { tim(); return slip(() => { back.querySelector('.rows')!.insertAdjacentHTML('beforeend', strike(step, 'is-new')); hush({ f: 1900, dur: 0.3, vol: 0.05 }); phase = 'wait'; keep(step + 1); ctx.later(calm ? 400 : 480, () => advance()) }) }
    if (id === 'self') tim()
    else { hush({ f: 900, to: 300, dur: 0.2, vol: 0.06 }); back.querySelector(`.th[data-id="${id}"]`)?.classList.add('is-no'); ctx.later(620, () => back.querySelector('.is-no')?.classList.remove('is-no')) }
    say((id === 'self' ? MISS.self : linked(id) ? MISS.taken : word ? MISS.none : MISS.odd)[L], 'odd')
    // she talks about the thing that was touched, so that is the one in her drawing
    if (id !== 'self' && (linked(id) || !word)) pic.innerHTML = drawn(id, linked(id))
    slip()
    // after the remark, her drawing and what to do come back
    if (word && !linked(id)) return
    const at = step, told = words.textContent
    ctx.later(2600, () => { if (step !== at || phase !== 'pull' || words.textContent !== told) return; pic.innerHTML = idea(rows[step].idea); remind() })
  }
  /** What to do now, once more. */
  const remind = () => say(step === LAST ? SAY.go[L][LAST] : step > 4 ? HINT.last[L] : step ? HINT.pull[L] : SAY.done[L][0])
  /** The line does not hold: it slides back to the end of the sentence, and the sentence stays. */
  function slip(then?: () => void) {
    if (calm || trail.length < 3) { trail = trail.slice(0, 1); live(); then?.(); if (!then) drop(); return wake() }
    run = { kind: 'slip', t: 0, for: 0.42, mine: !!run?.mine, from: trail.length, then }
    wake()
  }
  function join(id: Who) {
    // the line stops at the ring, not on somebody's face
    const [a, b] = centre(id), [u, v] = ring(id)
    while (trail.length > 2 && Math.hypot((trail[trail.length - 1][0] - a) / u, (trail[trail.length - 1][1] - b) / v) < 1) trail.pop()
    if (!l.wide && id !== 'self') trail = way(step, id)
    const z = edge(id, trail[trail.length - 1] ?? tip)
    trail.push(z)
    back.querySelector('.links')!.insertAdjacentHTML('beforeend', `<path d="${pathOf(trail)}"/>`)
    back.querySelector('.loops')!.insertAdjacentHTML('beforeend', `<path class="is-new" pathLength="1" d="${loopD(id, z)}"/>`)
    trail = []; live(); tip = z
    rub(1, 1); hush({ f: 2300, dur: 0.42, vol: 0.05, attack: 0.05 })
    const was = step
    phase = 'wait'
    front.querySelector('.guides')?.remove()
    keep(Math.min(LAST, was + 1), was === LAST)
    if (id !== 'self') { FEEL[id]?.(); const g = back.querySelector(`.th[data-id="${id}"]`)!; g.classList.add('is-ok', 'is-glad') }
    say(SAY.ok[L][was], 'ok'); heard.textContent = SAY.ok[L][was]
    if (was === LAST) { over = true; marks(); return void ctx.later(calm ? 600 : 800, finish) }
    waitT = ctx.later(was < 2 ? 1500 : 1000, () => advance())
    pendingT = true
    drawPen(); gaze(); wake()
  }
  let waitT = 0, pendingT = false
  function advance() {
    clearTimeout(waitT); pendingT = false
    if (over || phase !== 'wait') return
    // the sentence goes on being there; the next one gets its own paper
    back.querySelector('.is-now')?.classList.remove('is-now')
    const key = focusIn && stage.contains(document.activeElement)
    step++; idle = 0; run = null
    marks(); begin()
    if (key) (step === LAST ? things().find((t) => t.dataset.id === 'self')! : lineB).focus({ preventScroll: true })
  }
  function finish() {
    phase = 'end'
    pic.innerHTML = ''
    say(T.end[L], 'ok'); sign(true)
    ctx.later(calm ? 100 : 500, () => { again.hidden = false; focusEnd(words) })
  }
  /** Her signature, at the foot of the sheet. */
  function sign(fresh: boolean) {
    phase = 'end'
    const q = l.sheet, a = q.x + q.w * (l.wide ? 0.56 : 0.42), b = q.y + q.h - 13, k = q.w * 0.36 / 120
    front.querySelector('.guides')?.remove()
    front.querySelector('.sign')!.innerHTML = `<path class="${fresh ? 'is-new' : ''}" pathLength="1" transform="translate(${n(a)} ${n(b)}) scale(${n(k * 100) / 100} ${n(Math.min(k, 1.1) * 100) / 100})" d="M2 2C10 -16 18 -20 17 -10C16 2 8 4 10 -4C14 -12 24 -10 26 -4C28 2 32 -8 36 -8C42 -8 34 4 42 0C50 -4 48 -18 54 -16C58 -14 48 4 56 1C62 -2 62 -9 68 -7C72 -5 64 3 72 1C84 -3 96 -9 118 -8M20 8C50 4 84 4 112 5"/>`
    tip = [a + 116 * k, b - 8]; P = 0
    if (!fresh) { say(T.end[L], 'ok'); pic.innerHTML = ''; again.hidden = false }
    stage.dataset.end = '1'
    for (const b of [lineB, ...things()]) b.hidden = true
    marks(); drawPen(); gaze()
  }
  again.addEventListener('click', () => {
    const next = [...order]
    do next.sort(() => Math.random() - 0.5); while (next.every((v, i) => v === order[i]))
    order = next
    step = 0; over = false; run = null; delete stage.dataset.end; again.hidden = true; words.textContent = ''; words.removeAttribute('tabindex')
    sfx('papel-grande', { vol: 0.5 }); phase = 'write'; idle = 0
    room(); lineB.focus({ preventScroll: true })
  })

  // ------------------------------------------------ every frame, while something moves
  function tick(now: number) {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    let busy = false
    if (run) {
      const w = run
      w.t += dt / w.for; busy = true
      if (w.kind === 'write') {
        P = Math.max(P, calm ? total : lim(w.from! + (total - w.from!) * w.t, 0, total)); reveal(); rub(dt, 1)
        if (P >= total) { run = null; written(); w.then?.() }
      } else if (w.kind === 'go') {
        const t = calm ? 1 : lim(w.t), q = t * t * (3 - 2 * t), i0 = w.from ?? 0, i = Math.round(i0 + q * (w.way!.length - 1 - i0))
        trail = w.way!.slice(0, i + 1); tip = w.way![i]; live(); rub(dt, 0.8)
        if (t >= 1) { run = null; if (calm) live(); const hers = w.mine; const done = () => check(w.to!); calm ? ctx.later(350, done) : done(); if (hers && run) (run as Run).mine = true }
      } else {
        trail.length = Math.max(1, Math.round(w.from! * (1 - lim(w.t)) ** 1.4)); tip = trail[trail.length - 1]; live()
        if (w.t >= 1) { run = null; trail.length = 1; live(); w.then?.(); if (!w.then) drop() }
      }
    } else if (down && down.kind === 'write') {
      busy = true
      const off = finger[1] < l.sheet.y || finger[0] > l.sheet.x + l.sheet.w
      const want = Math.max(P, off || calm ? total : under(finger[0]))
      if (want > P) { P = calm ? total : Math.min(want, P + (total * dt) / 0.5); reveal(); rub(dt, 1.2) }
      if (P >= total) { written(); if (down) down.kind = 'pull' }
    } else if (down && down.kind === 'pull') {
      busy = true
      const d = Math.hypot(finger[0] - tip[0], finger[1] - tip[1])
      if (d > 0.6) { const q = 1 - Math.exp(-dt * 26); tip = [tip[0] + (finger[0] - tip[0]) * q, tip[1] + (finger[1] - tip[1]) * q]; if (d > 3) { grow([...tip]); live(); rub(dt, 0.8) } }
      const near = hit(finger)
      back.querySelectorAll<SVGGElement>('.th').forEach((g) => g.classList.toggle('is-near', g.dataset.id === near && !linked(near as Who)))
    }
    drawPen(); gaze(); tell()
    if (busy || run) wake()
  }
  const hit = (q: Pt): Who | null => {
    let best: Who | null = null, d0 = 1
    for (const id of [...SHELF[L], 'self'] as Who[]) { const [a, b] = centre(id), [u, v] = ring(id); const d = Math.hypot((q[0] - a) / (u * 1.08), (q[1] - b) / (v * (id === 'self' ? 1.1 : 1.05))); if (d < d0) (d0 = d), (best = id) }
    return best
  }
  const tell = () => { if (import.meta.env.DEV) { const [a, b] = base(step); stage.dataset.now = JSON.stringify({ phase, step, word, p: n(P / total), over, run: run?.kind ?? null, mine: !!run?.mine, tip: tip.map(n), row: [n(a), n(b - 6 * l.s), n(wide(step))], at: Object.fromEntries(([...SHELF[L], 'self'] as Who[]).map((id) => [id, centre(id).map(n)])), to: step === LAST ? 'self' : rows[step].to ?? 'self', s: n(l.s * 10) / 10 }) } }

  // ------------------------------------------------ the pointer
  const lineAt = (q: Pt) => Math.abs(q[1] - (base(step)[1] - 5 * l.s)) < Math.max(26, l.sheet.p * 0.62)
  const letGo = () => { const g = run; run = null; if (g?.kind === 'slip' || g?.kind === 'go') { trail.length = Math.min(trail.length, 1); live(); if (g.kind === 'slip' && g.then) g.then() } }
  pad.addEventListener('contextmenu', (e) => e.preventDefault())
  pad.addEventListener('pointerdown', (e) => {
    if (down || e.button > 0 || phase === 'end') return
    idle = 0; focusIn = false
    const q = loc(e)
    finger = q
    if (phase === 'wait') { if (!pendingT) return; advance() }
    if (run) letGo()
    if ((phase as string) === 'wait') return
    try { pad.setPointerCapture(e.pointerId) } catch { /* already gone */ }
    down = { id: e.pointerId, x0: q[0], y0: q[1], at: performance.now(), moved: 0, kind: 'tap' }
    if (e.pointerType === 'mouse') stage.classList.add('is-held')
  })
  pad.addEventListener('pointermove', (e) => {
    const q = loc(e)
    if (!down) { pad.style.cursor = phase !== 'end' && lineAt(q) ? 'pointer' : ''; return }
    if (e.pointerId !== down.id) return
    finger = q
    down.moved = Math.max(down.moved, Math.hypot(q[0] - down.x0, q[1] - down.y0))
    if (down.kind === 'tap' && down.moved > 7) {
      if (phase === 'write') down.kind = 'write'
      else if (phase === 'pull') {
        // from the beginning of a finished sentence, the pencil goes over it again; from anywhere else, it goes on
        const from: Pt = [down.x0, down.y0]
        if (step === LAST) { down.kind = 'pull'; front.querySelector('.guides')?.setAttribute('visibility', 'hidden'); trail = [from]; tip = [...from] }
        else if (step && step < 5 && lineAt(from) && down.x0 < base(step)[0] + wide(step) * 0.62 && q[0] > down.x0 && Math.abs(q[1] - down.y0) < 9) { anew(under(down.x0)); down.kind = 'write' } else down.kind = 'pull'
      }
    }
    wake()
  })
  const up = (e: PointerEvent, kept: boolean) => {
    if (!down || e.pointerId !== down.id) return
    const d = down
    down = null
    stage.classList.remove('is-held')
    back.querySelectorAll('.is-near').forEach((g) => g.classList.remove('is-near'))
    front.querySelector('.guides')?.removeAttribute('visibility')
    if (kept) { if (phase === 'pull') { trail.length = 1; live(); tip = [...rest] } return wake() }
    if (d.kind === 'tap') {
      const q: Pt = [d.x0, d.y0]
      if (phase === 'write') auto()
      else if (phase === 'pull' && hit(q) === 'self') go('self')
      else if (phase === 'pull' && lineAt(q)) { if (step > 4) remind(); else { anew(0); auto() } }
    } else if (d.kind === 'write') {
      // pulled straight to something before the line was over: the line finishes, and goes there
      const to = hit(finger)
      if (to && (to !== 'self' || finger[1] < l.sheet.y + l.sheet.head)) auto(() => go(to))
    } else if (d.kind === 'pull' && phase === 'pull') {
      const to = hit(finger)
      if (to && (to !== 'self' || step !== LAST)) { grow(finger); check(to) }
      else if (step === LAST) {
        // along the empty line, from the pencil, or from anywhere to about where it is: all of them sign the sheet
        const k = penK(), [cx, cy] = centre('self'), [u, v] = ring('self'), s: Pt = [d.x0, d.y0]
        const pen = s[0] > rest[0] - 24 && s[0] < rest[0] + 90 * k && s[1] > rest[1] - 100 * k && s[1] < rest[1] + 24
        if (to || (d.moved > 24 && (lineAt(s) || pen)) || Math.hypot((finger[0] - cx) / (u * 1.9), (finger[1] - cy) / (v * 2.4)) < 1) onward()
        else { slip(); remind() }
      } else slip()
    }
    wake()
  }
  pad.addEventListener('pointerup', (e) => up(e, false))
  pad.addEventListener('pointercancel', (e) => up(e, true))

  /** Writes what is left of the line. */
  const auto = (then?: () => void, mine = false) => { if (phase !== 'write') return; run = { kind: 'write', t: 0, for: (mine ? 1.3 : step > 2 ? 0.6 : 0.8) * Math.max(0.25, 1 - P / total), from: P, mine, then }; wake() }
  const go = (id: Who, mine = false) => {
    if (phase !== 'pull') return
    if (trail.length > 1) trail.length = 1
    const w = way(step, id)
    run = { kind: 'go', t: 0, for: mine ? 1 : 0.55, way: w, to: id, mine }
    wake()
  }
  /** The rest of the way to the one on the sheet, from wherever the pencil was left. */
  const onward = () => {
    const a: Pt = [...finger], z = edge('self', a), w = trail.length ? [...trail] : [a], m = w.length
    for (let i = 1; i <= 16; i++) w.push([a[0] + ((z[0] - a[0]) * i) / 16, a[1] + ((z[1] - a[1]) * i) / 16])
    if (calm) { trail = w; return check('self') }
    run = { kind: 'go', t: 0, for: 0.35, way: w, to: 'self', mine: false, from: m }
    wake()
  }
  const pick = (id: Who) => {
    idle = 0
    if (phase === 'wait' && pendingT) advance()
    if (phase === 'end' || phase === 'wait' || down) return
    if (run) letGo()
    if (phase === 'write') auto(() => go(id))
    else go(id)
  }
  let focusIn = false
  stage.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.st-th, .st-line')
    if (!b) return
    focusIn = e.detail === 0
    if (b !== lineB) return pick(b.dataset.id as Who)
    idle = 0
    if (phase === 'wait' && pendingT) advance()
    if (run || down) return
    const on = () => { if (focusIn && document.activeElement === lineB) things().find((t) => !linked(t.dataset.id as Who))?.focus({ preventScroll: true }) }
    if (phase === 'pull') { if (step === 0 || step > 4) { if (step > 4) remind(); return on() } anew(0) }
    auto(on)
  })
  stage.addEventListener('keydown', (e) => {
    idle = 0
    const list = things(), i = list.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Escape' && i >= 0) { lineB.focus({ preventScroll: true }); e.stopPropagation(); return }
    if (!/^Arrow/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || phase === 'end') return
    if (i < 0 && document.activeElement !== lineB) return
    e.preventDefault()
    const by = /Right|Down/.test(e.key) ? 1 : -1
    list[i < 0 ? (by > 0 ? 0 : list.length - 1) : (i + by + list.length) % list.length].focus({ preventScroll: true })
  })

  // ------------------------------------------------ nobody touches anything
  let idle = 0, seen = true
  const asked = Number(new URLSearchParams(location.search).get('stuck'))
  /** Seconds of nothing before she says what to do, and before she does it herself. */
  const first = () => asked || (step > 2 ? 9 : 14), hint = () => (asked ? Math.ceil(asked / 2) : phase === 'pull' ? 3 : 6)
  const still = window.setInterval(() => {
    if (!seen || document.hidden || down || run || phase === 'end' || phase === 'wait' || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return void (idle = Math.min(idle, first() / 2))
    idle++
    if (idle === hint()) { if (phase === 'write') say(HINT.write[L]); else if (step && step < LAST && !word) remind() }
    if (idle < first()) return
    idle = Math.floor(first() / 2)
    const to = step === LAST ? 'self' : rows[step].to ?? 'self'
    const finishIt = () => { if (word && step < 5) { anew(0); auto(finishIt, true) } else ctx.later(calm ? 900 : 700, () => { if (!down && !run) go(to, true) }) }
    phase === 'write' ? auto(finishIt, true) : finishIt()
  }, 1000)
  const alive = () => { idle = 0 }
  addEventListener('keydown', alive)

  // ------------------------------------------------ size
  const size = () => { const w = stage.clientWidth, H = stage.clientHeight; if (!w || (sized && w === l.W && H === l.H)) return; sized = true; const was = { P: P / total, phase, word }; l = lay(w, H, widest); stage.classList.toggle('is-wide', l.wide); run = null; down = null; if (phase === 'wait') { clearTimeout(waitT); pendingT = false; if (!over) step++ } room(); if (!over && was.phase === 'pull' && step < LAST) { word = was.word; if (word) { h = hand(textOf(step, word)); ready() } written() } else if (!over && was.phase === 'write' && was.P) { P = was.P * total; reveal(); drawPen() } tell() }
  const ro = new ResizeObserver(size)
  size(); ro.observe(stage)
  const io = new IntersectionObserver((q) => { seen = q[0].intersectionRatio > 0.35; stage.classList.toggle('is-off', !q[0].isIntersecting) }, { threshold: [0, 0.35, 0.6] })
  io.observe(stage)
  const offEnd = sheetBack(ctx)
  ctx.onEnd(() => { cancelAnimationFrame(raf); clearInterval(still); removeEventListener('keydown', alive); ro.disconnect(); io.disconnect(); clockS?.stop(0.4); offEnd() })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '586',
    body: (L) => `<section class="st" aria-label="${T.stage[L]}" data-mood="talk">
      <svg class="st-back" aria-hidden="true" focusable="false" fill="none"></svg>
      <div class="st-head"><p>SCP-586</p><h1>${T.h[L]}</h1></div>
      <div class="st-bub"><span class="st-pic" aria-hidden="true"></span><p class="st-say" role="status"></p></div>
      <div class="st-pad" aria-hidden="true"></div>
      <button type="button" class="st-line"></button>
      ${[...SHELF[L], 'self'].map((id) => `<button type="button" class="st-th" data-id="${id}"></button>`).join('')}
      <button type="button" class="st-again" hidden>${T.again[L]}</button>
      <svg class="st-front" aria-hidden="true" focusable="false" fill="none" style="--blue:${BLUE}"></svg>
      <p class="st-heard sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: [x('', '')], contain: [x('', '')] },
    ours: OURS,
    scene: (c, out, noise) => {
      // an afternoon: air, and nothing else
      const a = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0.028
      a.connect(f).connect(g).connect(out); a.start()
      return { nodes: [a] }
    },
  })
}
