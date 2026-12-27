// SCP-1296 away from its page: the car finds the visitor wherever they went. It needs what the file says it needs, room to
// stop, so it measures the bottom edge of the page and takes a place with nothing in it, or drives on to the next page.
// Whoever starts the site calls bindDelivery() once. It is the last in line: any other trace goes first (data/traces.ts).
import { pageAt } from '../../address'
import { anyTrace, straying } from '../../data/traces'
import { freq } from '../../data/alerts'
import { getLang } from '../../i18n'
import { note } from '../../audio/sound'
import { cap } from '../../ui/captions'
import { isCalm, reducedMotion } from '../../ui/calm'
import { due, following, openOrder, sign } from './scp1296-herd'

type Box = [left: number, top: number, right: number, bottom: number]
/** How long it stays, and how long after the page opened it may come. */
const STAY = 20_000
const FIRST = 4200
/** A part of the page this many pixels away from the car is not read. */
const FAR = 400
const USED = 'a[href],button,input,select,textarea,summary,label,iframe,[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
/** SCP pages, trials and tapes never see it. Neither do the rooms where somebody is listening or deciding something. */
const NOT_HERE = /^\/(scp|prova|tape|tapes|dispatch|shift|taste|cameras)(\/|\?|$)/

const may = () => due() && !isCalm() && freq() !== 'none' && !anyTrace() && !straying() && !NOT_HERE.test(pageAt()) && !document.hidden
  && !document.querySelector('[data-trace]:not([data-trace="1296"]), .gate:not([hidden]), dialog[open], .mn-p:not([hidden])') && !document.activeElement?.matches('input, textarea, select')

/** The lowest line it can stand on: the bottom of the window, or the tabs of a phone. */
const ground = () => {
  const r = document.querySelector('.tabs')?.getBoundingClientRect()
  return r && r.height > 1 && r.bottom > innerHeight - 4 ? r.top : innerHeight
}
/** Everything there is to read, press, drag or look at in a band of the window. Parts of the page far from it are skipped whole. */
function taken(top: number, bottom: number, me: Element | null): Box[] {
  const out: Box[] = []
  const add = (r: DOMRect) => { if (r.width > 1 && r.height > 1 && r.bottom > top - 6 && r.top < bottom - 1) out.push([r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]) }
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  const range = document.createRange()
  const done = new Set<Element>()
  const read = (e: Element) => {
    if (e === me || done.has(e) || /^(SCRIPT|STYLE|TEMPLATE)$/i.test(e.tagName)) return
    const r = e.getBoundingClientRect()
    if (r.height > 1 && (r.bottom < top - FAR || r.top > bottom + FAR)) return
    done.add(e)
    if (r.bottom > top - 6 && r.top < bottom && e.matches(USED) && shown(e)) add(r)
    for (let n = e.firstChild; n; n = n.nextSibling) {
      if (n instanceof Element) read(n)
      else if (n.nodeType === 3 && n.nodeValue?.trim()) {
        range.selectNodeContents(n)
        const q = range.getBoundingClientRect()
        if (q.height > 1 && q.bottom > top - 6 && q.top < bottom + 6 && shown(e)) for (const k of range.getClientRects()) add(k)
      }
    }
  }
  read(document.body)
  // pictures, and scenes to click that have no tag of their own: the pointer gives those away
  const seen = new Set<Element>()
  for (let x = 6; x < innerWidth; x += 20) for (const k of [0.04, 0.35, 0.66, 0.97]) for (const e of document.elementsFromPoint(x, top + (bottom - top) * k)) {
    if (seen.has(e) || me?.contains(e)) continue
    seen.add(e)
    // something pinned to the window, inside a part that was skipped
    if (!done.has(e)) read(e)
    if (e.matches('img, canvas, video, svg, svg *') || /(pointer|grab|grabbing|move|resize|crosshair|none)$/.test(getComputedStyle(e).cursor)) add(e.getBoundingClientRect())
  }
  return out
}
const free = (b: Box, all: Box[]) => !all.some((q) => q[2] > b[0] && q[0] < b[2] && q[3] > b[1] && q[1] < b[3])

/** For the tests: the widest free stretch of the bottom edge, for the height of the car. */
export const gaps = (h = 94) => {
  const base = ground()
  const all = taken(base - h, base, null)
  let [best, run] = [0, 0]
  for (let x = 10; x < innerWidth - 10; x += 4) run = free([x, base - h, x + 4, base], all) ? run + 4 : ((best = Math.max(best, run)), 0)
  return Math.max(best, run)
}

let out: (() => void) | null = null
/** One stop on this page. It stays put for a while, and is gone as soon as the page moves. */
async function stopBy(done: () => void): Promise<void> {
  const page = pageAt()
  const base = ground()
  // the full size where there is room for it, and the size of a phone where there is not
  let [big, w, h, k, left] = [innerWidth >= 760, 244, 142, 0.64, -1]
  for (;;) {
    if (!big) [w, h, k] = [164, 94, 0.43]
    const all = taken(base - h, base, null)
    for (let x = innerWidth - w - 10; x >= 6 && left < 0; x -= 14) if (free([x, base - h, x + w, base], all)) left = x
    if (left >= 0 || !big) break
    big = false
  }
  if (left < 0) return
  const { car, llama } = await import('./scp1296-art')
  const o = openOrder()
  // the page may have changed while the drawing was on its way
  if (out || !o || pageAt() !== page || !may()) return
  const L = getLang()
  const t = (en: string, pt: string) => (L === 'en' ? en : pt)
  const still = reducedMotion()

  const el = document.createElement('div')
  el.dataset.trace = '1296'
  el.style.cssText = `position:fixed;left:${left}px;top:${base - h}px;width:${w}px;height:${h}px;z-index:4;overflow:hidden;filter:drop-shadow(0 0 1px #fffdf2) drop-shadow(0 0 1px #fffdf2)`
  el.innerHTML = `<button type="button" style="position:absolute;inset:0;width:100%;height:100%;padding:0;background:none;border:0;cursor:pointer;outline-offset:-4px" aria-label="${t('A car full of llamas has stopped here. One is yours: sign for it', 'Um carro cheio de lhamas parou aqui. Uma é sua: assinar')}"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block" aria-hidden="true"><g transform="translate(6 ${h - 7}) scale(${k})">${car({ d: o.d, n: o.n, brand: t('DIAL-A-LLAMA', 'DISQUE-LHAMA'), ad: t('WHEREVER YOU GO', 'AONDE VOCÊ FOR') })}</g></svg><span style="position:absolute;left:2px;top:${big ? 30 : 8}px;padding:${big ? '6px 9px' : '4px 6px'};background:#fbe3da;color:#23262c;box-shadow:inset 0 0 0 2px #23262c;font:700 ${big ? 16 : 14}px/1.1 'Sofia Sans',sans-serif;text-align:left">${t('Sign<br>here', 'Assine<br>aqui')}</span></button><span class="sr-only" role="status"></span>`
  document.body.append(el)
  const btn = el.querySelector('button')!
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => void timers.push(window.setTimeout(fn, ms))
  const stop = () => {
    if (out !== stop) return
    out = null
    timers.forEach(clearTimeout)
    clearInterval(beat)
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    el.remove()
    removeEventListener('scpverse:go', stop)
    removeEventListener('scroll', moved, true)
    removeEventListener('resize', moved)
    removeEventListener('scpverse:trace', stop)
  }
  /** The page moved under it: gone at once. Unless it was already signed, it looks for another place later. */
  const moved = () => stop()
  const drive = (e: Element, from: string, to: string, ms: number, end?: () => void) => {
    if (still) return void end?.()
    const a = e.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }], { duration: ms, easing: from === '0' ? 'ease-in' : 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' })
    a.onfinish = () => end?.()
  }
  const beat = window.setInterval(() => {
    const now = taken(base - h, base, el)
    if (ground() !== base || !free([left, base - h, left + w, base], now) || document.querySelector('dialog[open], .mn-p:not([hidden])')) stop()
  }, 4000)
  out = stop
  addEventListener('scpverse:go', stop)
  addEventListener('scroll', moved, { capture: true, passive: true })
  addEventListener('resize', moved)
  addEventListener('scpverse:trace', stop)

  // a short horn, never louder than the page
  const beep = (dur: number) => { for (const f of [392, 494]) note({ f, type: 'triangle', dur, vol: 0.022, attack: 0.04, pan: 0.3 }) }
  beep(0.12)
  later(240, () => beep(0.28))
  cap({ en: 'car horn', 'pt-BR': 'buzina' }, 0.3)
  drive(btn, '105%', '0', 1100)
  el.querySelector('[role=status]')!.textContent = t('A car horn. A car full of llamas has stopped at the bottom of the page.', 'Uma buzina. Um carro cheio de lhamas parou na borda de baixo da página.')
  // nobody signed: it drives off, and tries again on another page
  const off = () => {
    if (el.contains(document.activeElement)) return later(4000, off)
    done()
    drive(btn, '0', '-105%', 700, stop)
  }
  later(STAY, off)
  btn.addEventListener('click', () => {
    const mine = openOrder()
    if (!mine || btn.disabled) return stop()
    timers.forEach(clearTimeout)
    btn.disabled = true
    done()
    const got = sign(mine)
    const focused = document.activeElement === btn
    drive(btn, '0', '-105%', 700, () => {
      if (out !== stop) return
      btn.remove()
      const a = document.createElement('a')
      a.href = '/scp/1296'
      a.addEventListener('click', (e) => (following.on = !(e.metaKey || e.ctrlKey || e.shiftKey)))
      a.style.cssText = 'position:absolute;inset:0;display:block;color:#23262c;outline-offset:-4px'
      const say = got.length > 1 ? t('See them in the field', 'Ver no pasto') : t('See her in the field', 'Ver no pasto')
      a.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block" aria-hidden="true">${got.map((g, i) => `<g transform="translate(${w * (got.length > 1 ? 0.18 + i * 0.27 : 0.68)} ${h - 5}) scale(${((h - 12) / 200) * (got.length > 1 ? 0.62 : 1) * (g.w.includes('small') && !g.w.includes('big') ? 0.55 : 1)})">${llama(g)}</g>`).join('')}</svg><span style="position:absolute;${got.length > 1 ? 'right' : 'left'}:2px;top:4px;padding:5px 8px;background:#23262c;color:#fff;font:700 ${big ? 16 : 14}px/1.1 'Sofia Sans',sans-serif">${say}</span>`
      el.append(a)
      if (focused) a.focus({ preventScroll: true })
      el.querySelector('[role=status]')!.textContent = t('Signed. Your llama is here, and then she goes to the field behind the parking lot.', 'Assinado. A sua lhama está aqui, e depois vai para o pasto atrás do estacionamento.')
      const walk = () => {
        if (el.contains(document.activeElement)) return later(4000, walk)
        drive(a, '0', '105%', 1400, stop)
      }
      later(12_000, walk)
    })
  })
}

export function bindDelivery(): void {
  let page = ''
  let since = 0
  let been = false
  let tries = 0
  const arrive = () => { page = pageAt(); since = performance.now(); been = false; tries = 0 }
  arrive()
  addEventListener('scpverse:go', arrive)
  let last = 0
  let looked = 0
  addEventListener('scroll', () => (last = performance.now()), { capture: true, passive: true })
  // most of the time this is one look at the notes: there is no order
  window.setInterval(() => {
    const now = performance.now()
    if (out || been || page !== pageAt() || now - since < FIRST || now - last < 1500 || !may()) return
    // measuring reads the whole page: with nothing moved since the last look, it can wait
    if (looked > last && looked > since && now - looked < 8000) return
    looked = now
    // the page moved under it twice: that is a person reading
    void stopBy(() => (been = true)).then(() => { if (out && ++tries > 1) been = true })
  }, 1500)
}
