// Two photographs of the same room in the same place. Holding the picture, sliding it, the two buttons or the arrows swap them;
// a short tap points at something. In the calm mode both lie side by side and nothing swaps.
import { esc } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
import { sfx } from '../../audio/samples'
import { NAME, T, type Thing } from './scp002-lines'
import { HIT, pic, src, under, type Box } from './scp002-see'

export type Side = 'a' | 'b'
const one = (k: Side) => `<figure class="vq-print" data-k="${k}"><div class="vq-pic"><img alt="" draggable="false" decoding="async" width="1040" height="1144"></div><figcaption><b></b><i></i></figcaption></figure>`
export const PRINTS = `<div class="vq-prints">${one('a')}${one('b')}<div class="vq-over"><div class="vq-area"><svg class="vq-ink" viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true"></svg><div class="vq-spots"></div></div></div><p class="vq-back" aria-hidden="true"></p></div>`

/** A ring drawn by hand round a box, in percent of the picture: two loose turns of a pencil. */
export function ring([x0, y0, x1, y1]: Box, seed = 1): string {
  const sy = 1.1, cx = (x0 + x1) / 2, cy = ((y0 + y1) / 2) * sy, rx = Math.max(6, (x1 - x0) / 2 + 2.6), ry = Math.max(6, ((y1 - y0) / 2) * sy + 2.6), pts: string[] = []
  for (let i = 0; i <= 44; i++) { const a = -2.2 + (i / 44) * Math.PI * 2.35, w = 1 + 0.035 * Math.sin(a * 2.3 + seed) + 0.05 * (i / 44) - 0.02; pts.push(`${Math.min(99, Math.max(1, cx + Math.cos(a) * rx * w)).toFixed(2)} ${Math.min(109, Math.max(1, cy + Math.sin(a) * ry * w)).toFixed(2)}`) }
  return `<path pathLength="1" d="M${pts.join('L')}"/>`
}

export interface Pair { a: string; b: string; things: Thing[]; bw?: boolean; notes?: [string, string]; /** The two names under the pictures, when they are not before and after. */ names?: [string, string]; single?: boolean }
export function makePhotos(host: HTMLElement, L: Lang, calm: boolean, on: { point(t: Thing | null): void; swap(s: Side, own: boolean): void }) {
  const $ = <E extends Element = HTMLElement>(q: string) => host.querySelector<E>(q)!
  const prints = $('.vq-prints'), fig = { a: $('.vq-print[data-k="a"]'), b: $('.vq-print[data-k="b"]') }, ink = $<SVGElement>('.vq-ink'), spots = $('.vq-spots'), area = $('.vq-area')
  let side: Side = 'a', pair: Pair = { a: '', b: '', things: [] }, timers: number[] = [], live = false, kept: Thing[] = []
  const paint = () => { prints.dataset.side = side; host.querySelectorAll<HTMLElement>('.vq-ab button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === side))) }
  /** own: the visitor did it, and not the page. */
  const swap = (s: Side, own = true) => { if (s === side || pair.single || calm) return; side = s; paint(); if (own) sfx('botao', { vol: 0.22, rate: s === 'a' ? 0.92 : 1.05 }); on.swap(s, own) }
  const quiet = () => { timers.forEach(clearTimeout); timers = [] }
  /** The page swaps them by itself, slowly: two or three changes, never more than one a second. */
  const show = (n = 4, ms = 1050) => { quiet(); if (calm || pair.single) return; for (let i = 0; i < n; i++) timers.push(window.setTimeout(() => swap(side === 'a' ? 'b' : 'a', false), 900 + i * ms)) }
  /** A hint is only for a moment: the next touch takes it away and leaves what was found. */
  const rings = (list: Thing[], hint = false) => { if (!hint) kept = list; ink.classList.toggle('is-hint', hint); ink.innerHTML = list.map((t, i) => ring(HIT[t], i + 1)).join('') }
  const set = async (p: Pair, first: Side = 'a') => {
    quiet(); pair = p; side = p.single ? 'b' : first; live = true
    prints.classList.toggle('is-bw', !!p.bw); prints.classList.toggle('is-one', !!p.single); rings([])
    for (const k of ['a', 'b'] as const) { const i = fig[k].querySelector('img')!; if (p[k]) i.src = src(p[k]); else i.removeAttribute('src'); fig[k].querySelector('b')!.textContent = p.names ? p.names[k === 'a' ? 0 : 1] : p.single ? '' : (k === 'a' ? T.before : T.after)[L]; fig[k].querySelector('i')!.textContent = p.notes?.[k === 'a' ? 0 : 1] ?? '' }
    const by = p.things.slice().sort((x, y) => HIT[x][0] - HIT[y][0])
    spots.innerHTML = by.map((t) => { const [a, b, c, d] = HIT[t]; return `<button type="button" class="vq-spot" data-t="${t}" aria-label="${esc(NAME[t][L])}" style="left:${a}%;top:${b}%;width:${c - a}%;height:${d - b}%"></button>` }).join('')
    paint(); await Promise.all([p.a, p.b].filter(Boolean).map(pic))
  }

  // ------------------------------------------------ the hand on the picture
  let from: { x: number; y: number; id: number; was: Side } | null = null, held = 0, peek = false, slid = false
  const down = (e: PointerEvent) => {
    if (!live || e.button > 0 || (e.target as HTMLElement).closest('.vq-glass')) return
    quiet(); if (ink.classList.contains('is-hint')) rings(kept)
    from = { x: e.clientX, y: e.clientY, id: e.pointerId, was: side }; peek = slid = false; clearTimeout(held)
    if (!pair.single && !calm) held = window.setTimeout(() => { if (from && !slid) { peek = true; swap(from.was === 'a' ? 'b' : 'a') } }, 200)
  }
  const move = (e: PointerEvent) => {
    if (!from || e.pointerId !== from.id) return
    const dx = e.clientX - from.x
    if (Math.abs(dx) > 20 && !calm) { slid = true; peek = false; swap(dx > 0 ? 'b' : 'a'); from.x = e.clientX - Math.sign(dx) * 20 }
  }
  const up = (e: PointerEvent) => {
    if (!from || e.pointerId !== from.id) return
    const f = from; from = null; clearTimeout(held)
    if (e.type === 'pointercancel') { if (peek) swap(f.was); return }
    if (peek) return swap(f.was)
    if (slid || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 14) return
    const box = [area, ...(calm ? [fig.a.querySelector('.vq-pic')!] : [])].map((q) => q.getBoundingClientRect()).find((q) => e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom)
    if (!box) return
    const x = ((e.clientX - box.left) / box.width) * 100, y = ((e.clientY - box.top) / box.height) * 100
    on.point(under(x, y, pair.things, Math.max(1.5, 900 / box.width), [4400 / box.width, 4400 / box.height]))
  }
  const menu = (e: Event) => e.preventDefault()
  prints.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); prints.addEventListener('contextmenu', menu)
  // the buttons are for the keyboard and for screen readers; a finger or a mouse goes through the picture itself
  spots.addEventListener('click', (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>('.vq-spot'); if (t && live && (e as MouseEvent).detail === 0) { if (side === 'a') swap('b'); on.point(t.dataset.t as Thing) } })
  host.querySelector('.vq-ab')?.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-s]'); if (b) { quiet(); swap(b.dataset.s as Side) } })
  return { set, swap, show, quiet, rings, prints, area, side: () => side, freeze: () => { live = false; quiet() }, stop() { quiet(); clearTimeout(held); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) } }
}
export type Photos = ReturnType<typeof makePhotos>
