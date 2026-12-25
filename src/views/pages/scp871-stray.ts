// SCP-871 away from its page: once, the next day's cake is on a flat surface of some other page. "In the vicinity",
// says the file. Whoever starts the site calls bindStray() once; data/traces.ts says when the cake is about.
import { straying } from '../../data/traces'
import { getLang, onLang } from '../../i18n'
import { setNote } from '../../store'

const W = 104
const H = 80
const draw = () => `<svg viewBox="0 0 120 92" width="${W}" height="${H}" style="display:block" aria-hidden="true"><ellipse cx="60" cy="84" rx="56" ry="7" fill="#c3c7c9"/><path d="M18 40v36q2 7 42 7t42-7V40z" fill="#fff3e0"/><path d="M18 56q42 12 84 0v7q-42 12-84 0z" fill="#c92f42"/><ellipse cx="60" cy="40" rx="42" ry="11" fill="#fffaf0"/>${[24, 42, 60, 78, 96].map((x, i) => `<circle cx="${x}" cy="${36 + (2 - Math.abs(i - 2)) * 3}" r="8" fill="#fffdf6"/><circle cx="${x}" cy="${26 + (2 - Math.abs(i - 2)) * 3}" r="6" fill="#a5162a"/>`).join('')}</svg>`

const USED = 'a[href],button,input,select,textarea,summary,label,iframe,[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
/** Nothing to read, press, drag or look at under the cake: the same measure SCP-1370 takes before he stands anywhere. */
function empty(q: DOMRect, me: Element): boolean {
  if (q.left < 0 || q.top < 0) return false
  const hits = (r: DOMRect) => r.width > 1 && r.height > 1 && r.right > q.left - 6 && r.left < q.right + 6 && r.bottom > q.top - 6 && r.top < q.bottom + 6
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  for (const e of document.body.querySelectorAll(USED)) if (!me.contains(e) && hits(e.getBoundingClientRect()) && shown(e)) return false
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
    for (const e of document.elementsFromPoint(Math.min(q.right - 1, q.left + (q.width * i) / 6), Math.min(innerHeight - 1, q.top + (q.height * j) / 6))) {
      if (me.contains(e)) continue
      if (e.matches('img, canvas, video, svg') || /(pointer|grab|grabbing|move|resize|crosshair|none)$/.test(getComputedStyle(e).cursor)) return false
    }
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const r = document.createRange()
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    const e = n.parentElement
    if (!e || !n.nodeValue?.trim() || me.contains(e) || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue
    r.selectNodeContents(n)
    if (hits(r.getBoundingClientRect()) && [...r.getClientRects()].some(hits) && shown(e)) return false
  }
  return true
}

/** The files, the trials and the tapes are no place for it, and it never joins another trace. */
const here = () => straying() && !/^#\/(scp|prova|tape)(\/|\?|$)/.test(location.hash) && !document.querySelector('[data-trace]:not([data-trace="871"])')

let out: (() => void) | null = null
function serve(): void {
  out?.()
  if (!here()) return
  const el = document.createElement('a')
  el.href = '#/scp/871'
  el.dataset.trace = '871'
  Object.assign(el.style, { position: 'fixed', right: '18px', bottom: '0', width: `${W}px`, height: `${H}px`, zIndex: '4', display: 'block', visibility: 'hidden' })
  el.innerHTML = draw()
  const name = () => el.setAttribute('aria-label', getLang() === 'en' ? 'There is a cake here. It is not from this page.' : 'Tem um bolo aqui. Ele não é desta página.')
  name()
  document.body.append(el)
  let seen = false
  let wait = 0
  // it is there or it is not: a cake does not walk in
  const look = () => {
    if (!here()) return stop()
    const fits = innerWidth >= 760 && empty(el.getBoundingClientRect(), el)
    seen ||= fits
    el.style.visibility = fits ? '' : 'hidden'
  }
  const moved = () => {
    el.style.visibility = 'hidden'
    clearTimeout(wait)
    wait = window.setTimeout(look, 500)
  }
  const beat = window.setInterval(look, 1000)
  const lang = onLang(name)
  const stop = () => {
    el.remove()
    clearTimeout(wait)
    clearInterval(beat)
    lang()
    removeEventListener('scroll', moved, true)
    removeEventListener('resize', moved)
    out = null
    // somebody saw it and moved on, and that was the one time
    if (seen) setNote('871.stray', true)
  }
  out = stop
  addEventListener('scroll', moved, { capture: true, passive: true })
  addEventListener('resize', moved)
  look()
}

export function bindStray(): void {
  let soon = 0
  const visit = () => {
    out?.()
    clearTimeout(soon)
    // after the page is laid out, and after whoever goes first
    soon = window.setTimeout(serve, 3000)
  }
  visit()
  addEventListener('hashchange', visit)
  // the folder wiped the traces: gone at once
  addEventListener('scpverse:trace', () => here() || out?.())
}
