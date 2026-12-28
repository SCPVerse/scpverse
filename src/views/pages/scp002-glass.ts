// The magnifying glass over the photograph of SCP-002. It enlarges what is under it; held over the lamp or the rug it opens wide
// and shows the thing from a hand away.
import { pic, src, under } from './scp002-see'
import type { Thing } from './scp002-lines'

type Near = 'lampA' | 'rug'
/** Where the photograph from a hand away was taken, in percent of the picture: the stem of the lamp, the middle of the rug. */
const SPOT: Record<Near, { x: number; y: number; img: string }> = { lampA: { x: 82.3, y: 57, img: 'perto-lamp' }, rug: { x: 55, y: 78.5, img: 'perto-rug' } }
const ROOM: Thing[] = ['curtain', 'window', 'sofa', 'table', 'chair', 'lampA', 'rug']

export function makeGlass(area: HTMLElement, photo: string, calm: boolean, on: { /** Told only once the glass is open and the close picture is what it shows. */ near(t: Near): void; /** Something else under the glass, or nothing. */ over(t: Thing | null): void }) {
  const el = document.createElement('div'); el.className = 'vq-glass'
  el.innerHTML = `<div class="vq-lens"><img class="vq-l0" alt="" draggable="false" src="${src(photo)}"><img class="vq-l1" alt="" draggable="false"><span></span></div><u></u>`
  area.append(el)
  const lens = el.querySelector<HTMLElement>('.vq-lens')!, far = el.querySelector<HTMLImageElement>('.vq-l0')!, close = el.querySelector<HTMLImageElement>('.vq-l1')!
  Object.values(SPOT).forEach((s) => void pic(s.img))
  let x = 50, y = 38, tx = x, ty = y, open = 0, at: Near | null = null, last: Near = 'lampA', told: Near | null = null, other: Thing | null = null, rest = 0, raf = 0, hand: { dx: number; dy: number; id: number; x: number; y: number; far: number } | null = null, dead = false
  const Z = 2.3
  const lay = () => {
    const W = area.clientWidth, H = area.clientHeight, big = Math.min(W * 0.78, 460), small = Math.min(W * 0.36, 190), d = small + (big - small) * open
    // the wide glass is kept inside the picture
    const cx = Math.max(Math.min((x / 100) * W, W - d * 0.46), d * 0.46), cy = Math.max(Math.min((y / 100) * H, H - d * 0.46), d * 0.46), px = open ? (x / 100) * W + (cx - (x / 100) * W) * open : (x / 100) * W, py = open ? (y / 100) * H + (cy - (y / 100) * H) * open : (y / 100) * H
    el.style.transform = `translate(${px - d / 2}px,${py - d / 2}px)`; el.style.width = el.style.height = `${d}px`; el.style.setProperty('--d', `${d}px`)
    // as it opens it slides to the part that is shown up close: the shade of the lamp gives way to its stem
    const m = Math.min(1, open * 2.4), fx = x + (SPOT[last].x - x) * m, fy = y + (SPOT[last].y - y) * m
    far.style.width = `${W * Z}px`; far.style.height = `${H * Z}px`; far.style.transform = `translate(${d / 2 - (fx / 100) * W * Z}px,${d / 2 - (fy / 100) * H * Z}px)`
    close.style.opacity = String(open < 0.35 ? 0 : Math.min(1, (open - 0.35) / 0.4)); lens.dataset.open = String(open > 0.9)
  }
  const step = () => {
    raf = 0; if (dead) return
    const k = calm ? 1 : 0.22, o = at ? 1 : 0
    x += (tx - x) * k; y += (ty - y) * k; open += (o - open) * (calm ? 1 : 0.13)
    if (Math.abs(o - open) < 0.004) open = o
    lay(); if (at && open > 0.8 && told !== at) { told = at; on.near(at) }
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.02 || open !== o) raf = requestAnimationFrame(step)
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(step) }
  const look = () => {
    // the whole lamp and the whole rug count, and one already open is not lost by a trembling hand
    const near = at && under(tx, ty, [at], 3.5), t = near || under(tx, ty, ROOM, 0.6), hit = t === 'lampA' || t === 'rug' ? t : null
    if (hit && hit !== at) { close.src = src(SPOT[hit].img); at = last = hit } else if (!hit && at) { at = told = null; other = null; clearTimeout(rest); on.over(null) }
    if (!hit && t !== other) { other = t; clearTimeout(rest); rest = window.setTimeout(() => { if (!dead && !at) on.over(t) }, 220) } else if (hit) { other = null; clearTimeout(rest) }
  }
  const pt = (e: PointerEvent) => { const b = area.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100] }
  const down = (e: PointerEvent) => { if (e.button > 0) return; const [px, py] = pt(e), inside = el.contains(e.target as Node); hand = { dx: inside ? tx - px : 0, dy: inside ? ty - py : 0, id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; e.preventDefault(); move(e) }
  const move = (e: PointerEvent) => { if (!hand || e.pointerId !== hand.id) return; const [px, py] = pt(e); hand.far = Math.max(hand.far, Math.hypot(e.clientX - hand.x, e.clientY - hand.y)); tx = Math.min(98, Math.max(2, px + hand.dx)); ty = Math.min(98, Math.max(2, py + hand.dy)); look(); wake() }
  // dragged, it follows the hand; a short tap on the glass itself sends it to that place
  const up = (e: PointerEvent) => { if (!hand || e.pointerId !== hand.id) return; const tap = hand.far < 8 && e.type !== 'pointercancel'; hand = null; if (tap) { [tx, ty] = pt(e).map((q) => Math.min(98, Math.max(2, q))); look(); wake() } }
  area.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  const size = new ResizeObserver(() => lay()); size.observe(area)
  area.classList.add('has-glass'); lay()
  return {
    to(t: Near) { tx = SPOT[t].x; ty = SPOT[t].y; look(); wake() },
    key(dx: number, dy: number) { tx = Math.min(98, Math.max(2, tx + dx)); ty = Math.min(98, Math.max(2, ty + dy)); look(); wake() },
    stop() { dead = true; clearTimeout(rest); cancelAnimationFrame(raf); size.disconnect(); area.classList.remove('has-glass'); area.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.remove() },
  }
}
export type Glass = ReturnType<typeof makeGlass>
export type { Thing }
