// Y1. "Surprise me": a brass post capsule comes down in front of the globe under a small parachute, and opens on one file.
// Never the first thing somebody new sees, and never in front of a trail or of a file left open (index.ts decides that).
import './monitor-post.css'
import { gsap } from 'gsap'
import { hush, note, playUi } from '../../audio/sound'
import { goPage } from '../../address'
import { CARES } from '../../data/care'
import { live, type Scp } from '../../data/scps'
import { getLang } from '../../i18n'
import { getMine, tab } from '../../store'
import { listed, lineOf } from '../../ui/care-ask'
import { tr as x } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { C, E, P, R, S, many, n1 as n } from '../rooms/art'

const T = {
  ask: x('Surprise me', 'Me surpreenda'), open: x('Open it', 'Abrir'), more: x('Another one', 'Outra'), shut: x('Put it away', 'Guardar'),
  heavy: x('Has {t}', 'Tem {t}'), mail: x('AIR MAIL', 'CORREIO AÉREO'), h: x('The capsule holds SCP-{n}', 'A cápsula trouxe o SCP-{n}'),
}
/** 055 is forgotten and 2521 comes for whoever writes about it: neither travels on paper. 4666 has a season of its own. */
const NEVER = ['055', '2521', '4666']
const KEEP = 'scpverse.post'

/** One file nobody has opened yet, if there still is one, and never the ones that just came. */
export function pick(from: Scp[] = live, seen: Record<string, unknown> = getMine().seen, last: string[] = JSON.parse(tab.get(KEEP) ?? '[]')): Scp {
  const can = from.filter((s) => !NEVER.includes(s.id) && !last.includes(s.id))
  const fresh = can.filter((s) => !seen[s.id])
  const all = fresh.length ? fresh : can.length ? can : from.filter((s) => !NEVER.includes(s.id))
  const s = all[Math.floor(Math.random() * all.length)]
  tab.set(KEEP, JSON.stringify([s.id, ...last].slice(0, 12)))
  return s
}

const BR = '#cf9a3c', BL = '#deb25a', BD = '#b17d2e', FELT = '#7b2a22'
/** An end of the capsule: turned brass, a knurled ring to grip, and a felt bumper. `k` 1 is the lid, with its handle. */
const cap = (k: 0 | 1, L: 'en' | 'pt-BR') => {
  const body = P('M20 70V34q0-20 24-20H364q24 0 24 20V70z', BR) + P('M36 70V32q2-14 18-18H118V70z', BL) + P('M322 14H364q24 0 24 20V70H322z', BD)
    + R(20, 52, 368, 13, BD) + many(23, (i) => R(24 + i * 16, 52, 8, 13, i < 6 ? BL : i > 18 ? '#93651f' : BR))
    + R(12, 65, 384, 12, FELT, 5) + R(12, 65, 384, 4, '#a2443a', 2)
  const plate = R(132, 23, 144, 23, '#fdf3da', 3) + `<text x="204" y="40" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="15" fill="#5b2a18">${T.mail[L]}</text>` + C(139, 34.5, 1.8, BD) + C(269, 34.5, 1.8, BD)
  return `<svg class="pst-c is-${k ? 'lid' : 'foot'}" viewBox="0 0 408 78" aria-hidden="true">${k ? S('M176 15V8q0-6 7-6H225q7 0 7 6V15', '#5d5a55', 6) + S('M178 13V8q0-4 5-4H224', '#a19d95', 2) + body + plate : `<g transform="matrix(1 0 0 -1 0 78)">${body}</g>`}</svg>`
}
/** The parachute, open. Seven gores of cotton, the light from the left. */
const chute = () => {
  const px = [0, 34, 86, 150, 214, 266, 300], col = ['#e6d2a8', '#c43c2c', '#fdf3da', '#d24a37', '#ecd9b0', '#9c2b20']
  const gore = px.slice(1).map((b, i) => { const a = px[i], m = (a + b) / 2; return P(`M150 6C${n(150 + (a - 150) * 0.62)} 10 ${a} 58 ${a} 118Q${m} ${n(100 + Math.abs(m - 150) * 0.06)} ${b} 118C${b} 58 ${n(150 + (b - 150) * 0.62)} 10 150 6z`, col[i]) }).join('')
  return `<svg class="pst-p" viewBox="0 0 300 240" aria-hidden="true">${S(px.map((v) => `M${v} 118L${n(142 + v * 0.053)} 238`).join(''), '#5b3428', 1.6)}${gore}${E(150, 8, 9, 4, '#7b1f16')}</svg>`
}
export interface Post { ask(): void; close(back?: boolean): void; lang(): void; readonly on: boolean }
export function mountPost(stage: HTMLElement, o: { calm: boolean; say(t: string): void; hold(on: boolean): void; button(): HTMLElement | null }): Post {
  const el = document.createElement('section')
  el.className = 'pst'
  el.hidden = true
  stage.append(el)
  let s: Scp | null = null, busy = false, tl: gsap.core.Timeline | null = null
  const L = getLang
  const $ = (q: string) => el.querySelector<HTMLElement>(q)!
  const words = () => {
    if (!s) return
    const l = L(), heavy = CARES[s.id] ? lineOf(s.id) : []
    $('.pst-in').innerHTML = `<span class="pst-st"><img alt="" width="640" height="400" src="${import.meta.env.BASE_URL}thumbs/${l === 'en' ? '' : 'pt/'}scp-${s.id}.webp" /></span>
      <h2 id="pst-h" tabindex="-1">SCP-${s.id}</h2><p>${esc(s.hook[l])}</p>${heavy.length ? `<p class="pst-w">${T.heavy[l].replace('{t}', listed(heavy.slice(0, 3), l).toLowerCase())}</p>` : ''}
      <div class="pst-a"><a href="${s.route}" class="pst-go">${T.open[l]}</a><button type="button" class="pst-n">${T.more[l]}</button></div>`
    $('.pst-x').setAttribute('aria-label', T.shut[l])
  }
  const dress = () => {
    el.setAttribute('aria-labelledby', 'pst-h')
    el.innerHTML = `<div class="pst-b">${chute()}<div class="pst-k">${cap(1, L())}<div class="pst-m"><i></i><div class="pst-in"></div><i></i><button type="button" class="pst-x"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div>${cap(0, L())}</div></div>`
    words()
  }
  /** In front of the globe, as low as it goes, so that the parachute has room above it. */
  let tall = 0
  const place = () => {
    // measured open: while it falls the middle is still shut
    if (!busy) tall = $('.pst-k')?.offsetHeight ?? 0
    const g = stage.querySelector<HTMLElement>('.stage')!, h = tall, floor = Math.min(g.offsetTop + g.offsetHeight, stage.offsetHeight) - 26
    const y = Math.max(h / 2 + 66, Math.min(g.offsetTop + g.offsetHeight / 2 + 84, floor - h / 2))
    el.style.left = `${g.offsetLeft + g.offsetWidth / 2}px`
    el.style.top = `${y}px`
    el.style.setProperty('--sail', `${Math.round(Math.max(120, Math.min(250, (y - h / 2 - (g.offsetTop > 60 ? g.offsetTop - 40 : 4)) * 1.32)))}px`)
  }
  const seen = new ResizeObserver(() => { if (!el.hidden) place() })
  const land = () => {
    note({ f: 92, to: 52, type: 'sine', dur: 0.32, attack: 0.004, vol: 0.16 })
    note({ f: 640, to: 610, type: 'triangle', dur: 0.5, attack: 0.002, at: 0.01, vol: 0.035 })
    hush({ f: 900, to: 260, q: 0.7, type: 'lowpass', dur: 0.4, attack: 0.02, at: 0.08, vol: 0.05 })
  }
  /** It comes down swinging, stops in front of the globe and opens there, still hanging. */
  const fall = () => {
    tl?.kill()
    busy = false
    place()
    if (o.calm) return void (busy = false)
    busy = true
    const b = $('.pst-b'), m = $('.pst-m'), drop = el.getBoundingClientRect().top + 420
    tl = gsap.timeline({ onComplete: () => void (busy = false) })
    tl.set(m, { height: 0, overflow: 'hidden' })
      .fromTo(b, { y: -drop }, { y: 0, duration: 1.5, ease: 'power2.out' }, 0)
      .fromTo(b, { rotation: -9 }, { keyframes: { rotation: [-9, 7, -4, 0] }, duration: 1.7, ease: 'sine.inOut' }, 0)
      .add(land, 1.36)
      .add(() => hush({ f: 2400, to: 3600, q: 0.6, type: 'bandpass', dur: 0.36, attack: 0.05, vol: 0.05 }), 1.5)
      .to(m, { height: 'auto', duration: 0.55, ease: 'power3.out' }, 1.5)
      .set(m, { clearProps: 'height,overflow' })
  }
  const bring = (focus: boolean) => {
    s = pick()
    dress()
    fall()
    o.say(`${T.h[L()].replace('{n}', s.id)}. ${s.hook[L()]}`)
    if (focus) $('#pst-h').focus({ preventScroll: true })
  }
  const close = (back = false) => {
    if (el.hidden) return
    tl?.kill()
    busy = false
    el.hidden = true
    el.replaceChildren()
    seen.disconnect()
    o.hold(false)
    if (back) o.button()?.focus({ preventScroll: true })
  }
  el.addEventListener('click', (e) => {
    const t = e.target as Element
    if (t.closest('.pst-x')) { playUi('back'); return close(true) }
    if (t.closest('.pst-go')) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      playUi('click')
      return goPage(s!.route!)
    }
    if (!t.closest('.pst-n') || busy) return
    playUi('click')
    if (o.calm) return bring(true)
    // it closes and goes back up, and the next one is already on its way
    busy = true
    const m = $('.pst-m')
    gsap.set(m, { overflow: 'hidden' })
    tl = gsap.timeline({ onComplete: () => bring(true) }).to(m, { height: 0, duration: 0.3, ease: 'power2.in' }).to($('.pst-b'), { y: () => -innerHeight - 300, rotation: 5, duration: 0.6, ease: 'power2.in' })
  })
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(true) } })
  return {
    get on() { return !el.hidden },
    ask() {
      if (!el.hidden) return void (busy || $('.pst-n').click())
      el.hidden = false
      seen.observe(stage)
      o.hold(true)
      bring(true)
    },
    close,
    lang() { if (!el.hidden) { const l = L(); $('.pst-c.is-lid').outerHTML = cap(1, l); words(); place() } },
  }
}
export const ASK = T.ask
