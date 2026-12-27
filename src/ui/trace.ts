// M9: what SCP-106 leaves behind. For about six hours a crust of rust follows the visitor down the
// left edge of every page: thirteen pixels, under nobody's words, fading as the hours go by.
import { pageAt } from '../address'
import { getNote, tab } from '../store'
import { loose, rusting } from '../data/traces'
import { came, caller, notToday } from '../data/visits'
import { isCalm, onCalm } from './calm'

const crust = () => {
  // an uneven edge, the same all day: a crumbled line with a few drips
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const edge = (max: number) => {
    let d = 'M0 0'
    for (let y = 0; y <= 100; y += 1.6) d += `L${(max * (0.35 + rnd() * 0.65)).toFixed(1)} ${y.toFixed(1)}`
    return `${d}L0 100z`
  }
  return `<svg viewBox="0 0 13 100" preserveAspectRatio="none"><path d="${edge(13)}" fill="#8a4a1f" opacity=".5"/><path d="${edge(9)}" fill="#5c2c10" opacity=".8"/><path d="${edge(5)}" fill="#2a1408"/></svg>`
}
let el: HTMLElement | null = null
function draw(): void {
  const on = rusting() && !pageAt().startsWith('/scp/')
  if (!on) {
    el?.remove()
    el = null
    return
  }
  if (!el) {
    el = document.createElement('div')
    el.className = 'tr106'
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = crust()
    document.body.append(el)
  }
  el.style.opacity = String(Math.max(0.25, 1 - (Date.now() - getNote('trace.106', 0)) / (6 * 3_600_000)))
}
/** Now and then somebody from a file turns up on another page and says why (data/visits.ts decides who and when). */
const visit = (page: string) => {
  // whoever has already moved on gets the visit on the next page, once
  if (pageAt() !== page || page.startsWith('/scp/')) return
  // the trial of /prova/visitas, while developing: only the one chosen there comes
  const who = import.meta.env.DEV ? tab.get('visitas') : null
  if (who) return void (isCalm() || page.startsWith('/prova/') || Promise.all([import('./visitor'), import('../views/visitors')]).then(([v, w]) => v.arrive(w.WHO[who]())))
  // SCP-1370 stands on every page that has an empty corner, until somebody takes him back
  if (loose()) return void import('../views/pages/scp1370-room').then((m) => m.standOff())
  const k = caller(page)
  if (k) void Promise.all([import('./visitor'), import('../views/visitors')]).then(([v, w]) => { if (pageAt() === page) void v.arrive(w.WHO[k](), { met: () => came(k), sent: notToday }) })
}
export function bindTrace(): void {
  draw()
  window.addEventListener('scpverse:go', draw)
  window.addEventListener('scpverse:go', () => window.setTimeout(visit, 2500, pageAt()))
  window.addEventListener('scpverse:trace', draw)
  onCalm(draw)
  window.setInterval(draw, 60_000)
}
