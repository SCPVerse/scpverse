// SCP-1370 away from his page: the room of the building in section, the cover, and where he turns up when the case was
// left open. Whoever keeps the shared lists imports from here. Nothing here has an id or needs a stylesheet.
import { pageAt } from '../../address'
import { G as Move, P as Fill, R as Box, S as Line, type Emblem } from '../../ui/cover-ink'
import { at, box, C, clock, g, man, P, plant, R, shade, strip, type Draw } from '../site-art'
import { getLang, onLang } from '../../i18n'
import { setNote } from '../../store'
import { loose } from '../../data/traces'
import { reducedMotion } from '../../ui/calm'
import { robot } from './scp1370-art'

/** The same drawing as on his page, held still. Angles in degrees; arms go up and out. */
const posed = (o: { al?: number; ar?: number; fl?: number; fr?: number; needle?: number; head?: number }): string => {
  const T: Record<string, string> = { al: `rotate(${o.al ?? 10})`, fl: `rotate(${o.fl ?? 10})`, ar: `rotate(${-(o.ar ?? 10)})`, fr: `rotate(${-(o.fr ?? 10)})`, needle: `translate(0 -25) rotate(${o.needle ?? -30})`, head: `rotate(${o.head ?? 0})` }
  let s = robot.replace(/<g data-j="cord">[\s\S]*?<\/g><\/g>(?=<g data-j="body">)/, '').replace(/<g data-j="veil"[\s\S]*?<\/g>/, '')
  for (const k in T) s = s.replace(`data-j="${k}"`, `transform="${T[k]}"`)
  return s.replace(/ data-j="\w+"/g, '')
}

/** Gallery 27: the case, the robot in the middle of a speech, a fern, and somebody trying not to laugh. */
export const room1370: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.36
  const k = Math.min(0.62, (h - 46) / 150)
  const [cw, ch, base] = [84 * k, 126 * k, 20 * k]
  return box(w, h, '#d3e2cf', '#d9c9a6', { dado: '#2f6a47' }) + strip(w * 0.6, w * 0.24, h) + shade(x, f, cw * 0.7)
    + R(x - cw / 2 - 4, f - base, cw + 8, base, '#1f4a31') + R(x - cw / 2, f - base - ch, cw, ch, '#eaf4ed')
    + at(x, f - base, `<g transform="scale(${k.toFixed(3)})">${posed({ al: 148, fl: 30, ar: 24, fr: -70, needle: 24 })}</g>`, 'a-sway', '--r:3deg;--t:2.300s')
    + P(`M${x - cw * 0.3} ${f - base}L${x + cw * 0.05} ${f - base - ch}h${cw * 0.16}L${x - cw * 0.14} ${f - base}z`, '#ffffff', '', 0, 'opacity=".42"')
    + P(`M${x - cw / 2} ${f - base}V${f - base - ch}H${x + cw / 2}V${f - base}`, 'none', '#2f6a47', 3.5) + R(x - cw / 2 - 4, f - base - ch - 5, cw + 8, 6, '#2f6a47', 1) + R(x + cw / 2 - 4, f - base - ch * 0.55, 6, 11, '#c79a3c', 1) + R(x - 11, f - base + 3, 22, 6, '#f5efdc')
    + g('hv', plant(w * 0.68, f, '#2f7d43')) + R(w * 0.68 - 5, f - 11, 10, 8, '#f3e9d0', 1) + C(w * 0.68 - 1, f - 7, 2.4, '#4b453b')
    + (w > 130 ? man(w * 0.87, f, { f: -1, coat: '#fdfbf2', open: '#b83321', s: 2, hair: 'curly', a: 128, ac: 'a-nod' }) : '')
}
/** wall, accent */
export const ink1370: [string, string] = ['#2f6a47', '#c9402b']
/** Taped beside the door, in the corridor. */
export const note1370 = { en: 'If he threatens you, step back. It is so he does not trip on you.', 'pt-BR': 'Se ele ameaçar você, dê um passo para trás. É para ele não tropeçar em você.' }
export const hear1370 = 'metal'

/** The cover: the smile is a voltmeter, the wrong way up. */
export const emblem1370: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  Box(0, 0, 400, 440, m) + Fill('M52 440V176Q52 28 200 28T348 176V440z', l) + Line('M52 440V176Q52 28 200 28T348 176V440', d, 9)
  + Move('translate(200 604) scale(5.100)', posed({ al: 150, fl: 26, ar: 116, fr: 44, needle: 30, head: -7 }))
  + Fill('M96 440L214 38H262L150 440z', 'rgba(255,255,255,.3)') + Box(0, 436, 400, 164, w) + Box(0, 432, 400, 9, d)]

// ------------------------------------------------------------------ out of his case
export const catch1370 = () => setNote('1370.open', 0)
const USED = 'a[href],button,input,select,textarea,summary,label,iframe,[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
/** Nothing to read, press, drag or look at inside this box, whatever the page is made of. */
function empty(q: DOMRect, me: Element): boolean {
  if (q.left < 0 || q.top < 0) return false
  const hits = (r: DOMRect) => r.width > 1 && r.height > 1 && r.right > q.left - 6 && r.left < q.right + 6 && r.bottom > q.top - 6 && r.top < q.bottom + 6
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  for (const e of document.body.querySelectorAll(USED)) if (!me.contains(e) && hits(e.getBoundingClientRect()) && shown(e)) return false
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 8; j++) {
    for (const e of document.elementsFromPoint(Math.min(q.right - 1, q.left + (q.width * i) / 6), Math.min(innerHeight - 1, q.top + (q.height * j) / 8))) {
      if (me.contains(e)) continue
      // things to drag and scenes to click have no tag of their own: the pointer gives them away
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
let out: (() => void) | null = null
/** He stands in a corner of whatever page the visitor went to, and gives its clock a last chance. Pressing him leads back.
    The corner has to be empty: when the page moves he steps out of the way, and he returns only if there is room. */
export function standOff(): void {
  out?.()
  // his own page, the other SCPs and the tapes are no place for him
  if (!loose() || /^\/(scp|prova|tape)\//.test(pageAt())) return
  const L = getLang()
  const now = new Date()
  const hour = now.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' })
  const [W, H] = [150, 178]
  const el = document.createElement('a')
  el.href = '/scp/1370'
  el.dataset.trace = '1370'
  el.setAttribute('aria-label', L === 'en' ? 'SCP-1370 got out and is threatening a clock. Take him back to his case' : 'O SCP-1370 saiu e está ameaçando um relógio. Levar de volta para a vitrine')
  Object.assign(el.style, { position: 'fixed', right: '12px', bottom: '0', width: `${W}px`, height: `${H}px`, zIndex: '4', display: 'block', visibility: 'hidden' })
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${clock(112, 30, 21, '#fdf6e4', now)}<g transform="translate(54 172) scale(.98)">${posed({ al: 26, fl: 50, ar: 138, fr: 6, needle: 26, head: 6 })}</g></svg><span style="position:absolute;right:0;bottom:100%;width:max-content;max-width:190px;padding:5px 10px;background:#b83321;color:#fff;font:800 15px/1.25 Archivo,sans-serif;text-align:right">${L === 'en' ? `Clock. It is ${hour}. Surrender.` : `Relógio. ${hour}. Renda-se.`}</span>`
  document.body.append(el)
  const says = el.querySelector('span')!
  let up = false
  let wait = 0
  const look = () => {
    if (!loose()) return stop()
    const [a, b] = [el.getBoundingClientRect(), says.getBoundingClientRect()]
    const left = Math.min(a.left, b.left)
    const fits = innerWidth >= 760 && empty(new DOMRect(left, b.top, Math.max(a.right, b.right) - left, a.bottom - b.top), el)
    if (fits && !up && !reducedMotion()) el.animate([{ transform: 'translateX(170px)' }, { transform: 'none' }], { duration: 900, easing: 'steps(7)' })
    up = fits
    el.style.visibility = fits ? '' : 'hidden'
  }
  // the floor moved: gone at once, and back when it stops
  const moved = () => {
    up = false
    el.style.visibility = 'hidden'
    clearTimeout(wait)
    wait = window.setTimeout(look, 500)
  }
  // pages fill up late, and panels open
  const beat = window.setInterval(() => el.getAnimations().length || look(), 1000)
  const lang = onLang(() => standOff())
  const stop = () => {
    el.remove()
    clearTimeout(wait)
    clearInterval(beat)
    lang()
    removeEventListener('scpverse:go', stop)
    removeEventListener('scroll', moved, true)
    removeEventListener('resize', moved)
    out = null
  }
  out = stop
  addEventListener('scpverse:go', stop)
  addEventListener('scroll', moved, { capture: true, passive: true })
  addEventListener('resize', moved)
  look()
}
