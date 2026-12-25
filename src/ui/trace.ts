// M9: what SCP-106 leaves behind. For about six hours a crust of rust follows the visitor down the
// left edge of every page: thirteen pixels, under nobody's words, fading as the hours go by.
import { getNote } from '../store'
import { loose, rusting, strolling, wandering } from '../data/traces'
import { onCalm } from './calm'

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
  const on = rusting() && !location.hash.startsWith('#/scp/')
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
/** Josie (SCP-529) walks through one page in three, for a day after her nap. */
let turns = 0
let steps = 0
const visit = (page: string) => {
  // whoever has already moved on gets the visit on the next page, once
  if (location.hash !== page || page.startsWith('#/scp/')) return
  // SCP-1370 stands on every page that has an empty corner, until somebody takes him back
  if (loose()) return void import('../views/pages/scp1370-room').then((m) => m.standOff())
  if (wandering() && steps++ % 4 === 1) return void import('../views/lost-920-walk').then((m) => m.strollBy920())
  if (!strolling() || turns++ % 3) return
  void import('../views/pages/scp529-room').then((m) => m.strollBy())
}
export function bindTrace(): void {
  draw()
  window.addEventListener('hashchange', draw)
  window.addEventListener('hashchange', () => window.setTimeout(visit, 2500, location.hash))
  window.addEventListener('scpverse:trace', draw)
  onCalm(draw)
  window.setInterval(draw, 60_000)
}
