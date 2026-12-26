// The red string, the investigation (#/prova/fio, beside #/board). A file was torn off the board, and the records that led to it
// were ripped in half. Each card holds the half that says what happened; the other half is behind the card it happened with. The
// visitor reads, and takes the string there. The last record leads to the empty place, and the ending belongs to that file.
// Records in pvfio-cases-*.ts, cards in pvfio-cards.ts, drawings in pvfio-gap.ts, wool in pvfio-wool.ts, endings in pvfio-end-*.ts.
// ?fio=2 opens one investigation by its place in the list (tests).
import './pvfio.css'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { cover, inksOf } from '../../ui/cover'
import { reducedMotion } from '../../ui/calm'
import { setHere, stuck } from '../../ui/here'
import { loadFiles, type Files } from '../../data/files'
import { nameIn } from '../../data/cases'
import { hush, note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { CARDS } from './pvfio-cards'
import { another, begin, CASES, cork, deal, fit, HERE, keep, pin, rip, T, type Play } from './pvfio-kit'
import { gapArt } from './pvfio-gap'
import { brush, lay, paintAll, swing, wool, type Pt, type Wool } from './pvfio-wool'
import { finale } from './pvfio-end'
import type { Case } from './pvfio-types'

export const view = (): View => {
  setHere(...HERE)
  return room('pv-fio', tr('The red string', 'O fio vermelho'), (main, L, end) => {
    let gone = false
    end(() => (gone = true))
    main.innerHTML = `<p class="pf-load">${T[L].load}</p>`
    loadFiles().then((d) => !gone && board(main, L, end, d)).catch((e) => { console.error(e); if (!gone) main.innerHTML = `<p class="pf-load">${T[L].fail}</p>` })
  })
}

function board(main: HTMLElement, L: Lang, end: (f: () => void) => void, d: Files): void {
  const t = T[L]
  const file = (id: string) => d.byId.get(id)!
  const name = (id: string) => nameIn(file(id), L).replace(/^"(.*)"$/, '$1')
  let s: Play = begin()
  let c: Case = CASES.find((k) => k.id === s.id)!
  const step = () => c.steps[s.at]
  const wait = (ms: number) => (reducedMotion() ? 0 : ms)

  main.innerHTML = '<div class="pf"></div><p class="sr-only" aria-live="polite"></p>'
  const box = main.querySelector<HTMLElement>('.pf')!
  const live = main.querySelector<HTMLElement>(':scope > .sr-only')!
  box.style.backgroundImage = `url(${cork()})`
  const q = <E extends Element = HTMLElement>(sel: string) => box.querySelector<E>(sel)
  const say = (x: string) => (live.textContent = x)
  const clocks = new Set<number>()
  const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { clocks.delete(id); f() }, ms); clocks.add(id) }
  end(() => clocks.forEach(clearTimeout))
  /** What the ending left running. */
  let ends: (() => void)[] = []
  const quit = () => { ends.forEach((f) => f()); ends = [] }
  end(quit)
  // ---------------------------------------------------------------- the wool, and the pin at the end of it
  const E = { x: 0, y: 0, vx: 0, vy: 0, held: false }
  let ropes: Wool[] = []
  let ctx: CanvasRenderingContext2D | null = null
  let raf = 0
  let until = 0
  let ox = 0, oy = 0
  const base = () => { const r = box.getBoundingClientRect(); ox = r.left; oy = r.top }
  const spot = (el: Element | null | undefined): Pt => { if (!el) return { x: 0, y: 0 }; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - ox, y: r.top + r.height * 0.66 - oy } }
  /** Where the end of the string wants to be: on the card that was chosen, or hanging beside the record. */
  let aim: string | null = null
  const target = (): Pt => spot(aim ? q(`[data-id="${aim}"] .pf-pin`) ?? q('.pf-rest') : q('.pf-rest'))
  const frame = () => {
    raf = 0
    base()
    if (!E.held) {
      const g = target()
      if (reducedMotion()) Object.assign(E, g, { vx: 0, vy: 0 })
      else {
        E.vx = (E.vx + (g.x - E.x) * 0.1) * 0.74
        E.vy = (E.vy + (g.y - E.y) * 0.1) * 0.74
        E.x += E.vx
        E.y += E.vy
      }
    }
    const e = q('.pf-e')
    if (e) e.style.transform = `translate(${E.x.toFixed(1)}px, ${E.y.toFixed(1)}px)`
    let move = Math.abs(E.vx) + Math.abs(E.vy)
    for (const w of ropes) if (reducedMotion()) lay(w); else move = Math.max(move, swing(w))
    paint()
    if (box.isConnected && (move > 0.14 || performance.now() < until)) raf = requestAnimationFrame(frame)
  }
  const paint = () => ctx && paintAll(ctx, box, ropes, innerWidth < 700 ? 3.4 : 4.4)
  /** Keep drawing for a while: something on the board is moving. */
  const wake = (ms = 900) => { until = Math.max(until, performance.now() + ms); raf ||= requestAnimationFrame(frame) }
  end(() => cancelAnimationFrame(raf))
  const string = (from?: Pt) => {
    base()
    Object.assign(E, from ?? target(), { vx: 0, vy: 0, held: false })
    const past = [...box.querySelectorAll('.pf-tr .pf-pin, .pf-now .pf-pin')].filter((p) => p.getClientRects().length)
    ropes = past.slice(1).map((p, i) => wool(() => spot(past[i]), () => spot(p), 0.35))
    ropes.push(wool(() => spot(q('.pf-now .pf-pin')), () => E, 0.7))
    wake()
  }

  // ---------------------------------------------------------------- paper
  const poster = (id: string) => { const [wall, own] = inksOf(file(id).cls), ink = own === '#f6e9cb' ? '#fffdf6' : own; return { wall, ink, svg: `<span class="pf-cv" style="background:${wall}">${cover(file(id), false)}</span>` } }
  const label = (id: string) => { const p = poster(id); return `${p.svg}<span class="pf-id"><b style="background:${p.wall};color:${p.ink}">SCP-${id}</b> <span class="pf-nm">${esc(name(id))}</span></span>` }
  const lean = (i: number) => [-1.3, 0.9, -0.6, 1.2, -1, 0.7][i % 6]
  const cell = (id: string, i: number) => {
    if (!id) return '<li class="pf-l is-bare" aria-hidden="true"></li>'
    const st = `style="--r:${lean(i)}deg;--i:${i}"`
    if (id === 'gap') return `<li class="pf-l" ${st}><button type="button" class="pf-c is-gap" data-hole="${c.id}" data-id="gap">${gapArt(c.id)}${pin('is-ghost')}<span class="sr-only">${t.gap}. ${t.lost}.</span></button>${s.miss.includes('gap') ? why('gap') : ''}</li>`
    if (id !== 'gap' && s.miss.includes(id)) return `<li class="pf-l" ${st}>${why(id)}</li>`
    return `<li class="pf-l" ${st}><button type="button" class="pf-c" data-id="${id}">${pin()}${label(id)}<span class="pf-bio">${esc(CARDS[id][L])}</span></button></li>`
  }
  const why = (id: string) => `<div class="pf-w" tabindex="-1" data-why="${id}"><p>${id === 'gap' ? '' : `<b>SCP-${id}.</b> `}${esc((id === 'gap' ? c.gap : step().no[id])[L])}</p></div>`
  const half = () => {
    const r = rip(`${c.id}/${s.at}`)
    return `<div class="pf-h is-a"><i class="pf-rim" style="clip-path:${r.rim}"></i><div class="pf-p" style="clip-path:${r.up}"><p class="pf-on">${put(t.on, { id: step().from })}</p><p>${esc(step().a[L])}</p></div></div>
      <div class="pf-u">${s.on ? other(r.down) : ''}</div>`
  }
  const last = () => step().to === c.id
  const other = (cut: string) => `<div class="pf-h is-b"><div class="pf-p" style="clip-path:${cut}"><p>${esc(step().b[L])}</p></div></div><button type="button" class="pf-b is-main" data-next>${last() ? t.last : put(t.next, { id: step().to })}</button>`

  function lays(): void {
    quit()
    fit(main, box)
    aim = null
    if (s.end) return void theEnd()
    const from = step().from
    const past = c.steps.slice(0, s.at).map((k) => k.from)
    box.className = `pf${s.on ? ' is-on' : ''}${s.go ? '' : ' is-shut'}`
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <div class="pf-top"><h1>${t.h}</h1><ol class="pf-tr" aria-label="${t.past}">${past.map((id) => `<li>${pin()}${poster(id).svg}<b>${id}</b><span class="sr-only"> ${esc(name(id))}</span></li>`).join('')}</ol>
      <article class="pf-now">${pin()}${label(from)}<p class="pf-bio">${esc(CARDS[from][L])}</p></article><i class="pf-rest"></i><p class="pf-tip" hidden></p></div>
      <section class="pf-s" aria-label="${put(t.on, { id: from })}">${half()}</section>
      <ul class="pf-g">${deal(c, s).map(cell).join('')}</ul>
      <span class="pf-tag" aria-hidden="true" hidden>${t.here}</span><span class="pf-e" aria-hidden="true">${pin('is-end')}</span>
      ${s.go ? '' : `<div class="pf-op">${pin()}<h2>${t.h}</h2><p>${t.open} ${esc(c.open[L])}</p><p class="pf-first">${t.starts} <b>SCP-${from}</b>, ${esc(name(from))}. ${esc(CARDS[from][L])}</p><p class="pf-how">${t.how}</p><button type="button" class="pf-b is-main" data-go>${t.start}</button></div>`}`
    ctx = q<HTMLCanvasElement>('canvas')!.getContext('2d')
    if (s.on) aim = last() ? 'gap' : step().to
    q<HTMLElement>('.pf-g')!.inert = s.on || !s.go
    string()
  }

  // ---------------------------------------------------------------- hands
  let busy = false
  const help = stuck((n) => n < 1 && tip(), { after: 75, times: 1, when: () => s.go && !s.on && !s.end })
  end(help.stop)
  const tip = () => { const p = q('.pf-tip'); if (p) { p.innerHTML = `<span><b>SCP-${step().from}.</b> ${esc(step().tip[L])}</span>`; p.hidden = false; say(step().tip[L]) } }
  /** The string goes to a card and waits there for a second touch. */
  function pick(id: string | null): void {
    if (busy || s.on || id === aim) return
    aim = id
    box.querySelectorAll('.pf-c').forEach((b) => b.classList.toggle('is-pick', (b as HTMLElement).dataset.id === id))
    ropes.at(-1)!.want = id ? 0.35 : 0.7
    tag(id)
    if (id) tick(0.9)
    wake()
  }
  /** What the second touch does, on the lower edge of the card, over the string and away from the words. */
  function tag(id: string | null): void {
    const el = q('.pf-tag')
    const card = id && q(`[data-id="${id}"]`)
    if (!el) return
    el.hidden = !card
    if (!card) return
    base()
    const r = card.getBoundingClientRect()
    el.style.left = `${r.left + r.width / 2 - ox}px`
    el.style.top = `${Math.min(r.bottom - oy - 6, box.clientHeight - 46)}px`
  }
  function pinTo(id: string): void {
    if (busy || s.on || !s.go) return
    pick(id)
    ropes.at(-1)!.want = 0.05
    tag(null)
    sfx('caneta', { vol: 0.35 })
    note({ f: 150, to: 104, type: 'triangle', dur: 0.26, vol: 0.09, at: 0.05 })
    if (id === (last() ? 'gap' : step().to)) return join()
    if (id === 'gap') {
      const g = q('[data-id="gap"]')!
      const li = g.parentElement!
      // it is a pull like any other: the empty place cannot be tried for free at every record
      if (!s.miss.includes('gap')) { li.insertAdjacentHTML('beforeend', why('gap')); s.miss.push('gap'); keep(s) }
      say(c.gap[L])
      busy = true
      return later(() => { busy = false; pick(null); if (s.miss.length > 1) loose() }, wait(700))
    }
    fall(id)
  }
  function join(): void {
    s.on = true
    keep(s)
    help.ok()
    const card = q(`[data-id="${aim}"]`)!.getBoundingClientRect()
    const u = q('.pf-u')!
    u.innerHTML = other(rip(`${c.id}/${s.at}`).down)
    q('.pf-tip')!.hidden = true
    box.classList.add('is-on')
    q<HTMLElement>('.pf-g')!.inert = true
    say(`${t.joined} ${step().b[L]}`)
    sfx('papel', { vol: 0.6 })
    const b = q<HTMLElement>('.pf-h.is-b')!
    if (!reducedMotion()) {
      const r = b.getBoundingClientRect()
      b.animate([
        { transform: `translate(${card.left + card.width / 2 - r.left - r.width / 2}px, ${card.top + card.height / 2 - r.top - r.height / 2}px) rotate(9deg) scale(0.5)`, opacity: 0.3 },
        { transform: 'translate(8px, 26px) rotate(2deg) scale(1)', opacity: 1, offset: 0.7 },
        { transform: 'none' },
      ], { duration: 820, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' })
      later(() => { sfx('papel-grande', { vol: 0.45 }); note({ f: 392, type: 'triangle', dur: 0.3, vol: 0.05 }); note({ f: 587, type: 'triangle', dur: 0.5, vol: 0.05, at: 0.12 }) }, 560)
    }
    wake(1200)
    q<HTMLElement>('[data-next]')!.focus({ preventScroll: true })
  }
  /** The card slips off its pin, falls, and leaves on the cork what it had to say. */
  function fall(id: string): void {
    busy = true
    const el = q(`[data-id="${id}"]`)!
    const li = el.parentElement!
    const go = () => {
      const r = el.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      li.innerHTML = why(id)
      aim = null
      ropes.at(-1)!.want = 0.7
      s.miss.push(id)
      keep(s)
      if (!reducedMotion()) {
        el.classList.add('is-fall')
        el.setAttribute('aria-hidden', 'true')
        el.removeAttribute('data-id')
        Object.assign(el.style, { left: `${r.left - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, height: `${r.height}px` })
        box.append(el)
        later(() => el.remove(), 900)
        later(() => { sfx('papel-grande', { vol: 0.5 }); hush({ f: 420, to: 160, dur: 0.16, vol: 0.05 }) }, 520)
      }
      sfx('papel', { vol: 0.5 })
      say(`${put(t.fell, { id })}. ${step().no[id][L]}`)
      wake()
      q<HTMLElement>(`[data-why="${id}"]`)?.focus({ preventScroll: true })
      if (s.miss.length > 1) later(loose, wait(700))
      else busy = false
    }
    later(go, wait(520))
  }
  /** Two cards on the floor: the pin before this one gave way as well. */
  function loose(): void {
    busy = false
    const msg = `${s.at ? put(t.loose, { id: step().from }) : t.shook}`
    // the paper never covers what the last card has just said
    const low = innerWidth < 1000 && [...box.querySelectorAll('.pf-l')].findIndex((l) => l.querySelector(`[data-why="${s.miss[1]}"]`)) < (innerWidth < 600 ? 4 : 3)
    q('.pf-u')!.innerHTML = `<div class="pf-lo${low ? ' is-low' : ''}"><p>${esc(msg)}</p><button type="button" class="pf-b" data-back>${t.back}</button></div>`
    box.classList.add('is-loose')
    ropes.at(-1)!.want = 1.5
    if (ropes.length > 1) ropes.at(-2)!.want = 0.9
    note({ f: 98, to: 62, type: 'triangle', dur: 0.5, vol: 0.1 })
    say(msg)
    wake()
    q<HTMLElement>('[data-back]')!.focus({ preventScroll: true })
  }
  const enter = (sel = '.pf-c:not(.is-gap)') => q<HTMLElement>(sel)?.focus({ preventScroll: true })
  /** Set when the string was lost once at this step: the note helps from the start. */
  let lost = ''
  function next(): void {
    const card = q(`[data-id="${aim}"]`)
    const r = card?.getBoundingClientRect()
    s.miss = []
    s.on = false
    if (last()) { s.end = true; keep(s); return lays() }
    s.at++
    keep(s)
    sfx('papel-grande', { vol: 0.5 })
    lays()
    if (lost === `${c.id}/${s.at}`) tip()
    const now = q<HTMLElement>('.pf-now')!
    if (r && !reducedMotion()) {
      const n = now.getBoundingClientRect()
      now.animate([{ transform: `translate(${r.left - n.left}px, ${r.top - n.top}px) scale(${(r.width / n.width).toFixed(3)})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 620, easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)' })
      q<HTMLElement>('.pf-s')!.animate([{ transform: 'translateY(-26px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 330, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' })
      box.classList.add('is-new')
      wake(1500)
    }
    say(`SCP-${step().from}. ${step().a[L]}`)
    enter()
  }
  function theEnd(): void {
    box.className = 'pf is-end'
    ropes = []
    ctx = null
    finale({ box, L, c, d, calm: reducedMotion(), end: (f) => ends.push(f), say, name, cover: (id) => cover(file(id), false) }, () => {
      s = another(s)
      c = CASES.find((k) => k.id === s.id)!
      keep(s)
      sfx('gaveta', { vol: 0.5 })
      lays()
      scrollTo({ top: 0 })
      enter('[data-go]')
    })
  }

  const hands = new AbortController()
  end(() => hands.abort())
  const sig = { signal: hands.signal }
  let dropped = -1e9
  // the focus moves by itself after each step; only whoever plays with the keyboard sees it as a choice
  addEventListener('keydown', () => main.classList.add('by-key'), { ...sig, capture: true })
  addEventListener('pointerdown', () => main.classList.remove('by-key'), { ...sig, capture: true })
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-id], [data-next], [data-back], [data-go]')
    // on a phone the card in hand shows only its number and name: a touch brings back what it is
    const p = q('.pf-tip')
    if (!b && p && s.go && innerWidth < 600 && (e.target as HTMLElement).closest('.pf-top')) { if (p.hidden) p.textContent = CARDS[step().from][L]; p.hidden = !p.hidden }
    if (!b || s.end) return
    if ('go' in b.dataset) { s.go = true; keep(s); sfx('gaveta', { vol: 0.4 }); lays(); say(`SCP-${step().from}. ${step().a[L]}`); return enter() }
    if ('next' in b.dataset) return next()
    if ('back' in b.dataset) {
      lost = `${c.id}/${s.at}`
      s.at = Math.max(0, s.at - 1)
      s.miss = []
      s.turn++
      keep(s)
      sfx('papel', { vol: 0.5 })
      lays()
      if (lost === `${c.id}/${s.at}`) tip()
      return enter()
    }
    if (performance.now() - dropped < 80) return
    const id = b.dataset.id!
    // the keyboard and a screen reader already said which card it is; a finger or a mouse sees the string arrive first
    if (e.detail === 0 || aim === id) pinTo(id)
    else pick(id)
  }, sig)
  box.addEventListener('focusin', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-id]'); if (b && main.classList.contains('by-key')) pick(b.dataset.id!) }, sig)
  box.addEventListener('keydown', (e) => {
    const go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!go || s.end || s.on || e.ctrlKey || e.metaKey || e.altKey) return
    const l = [...box.querySelectorAll<HTMLElement>('.pf-g .pf-c')]
    if (!l.length || q('.pf-lo')) return
    e.preventDefault()
    const i = l.indexOf(document.activeElement as HTMLElement)
    l[i < 0 ? (go > 0 ? 0 : l.length - 1) : (i + go + l.length) % l.length].focus({ preventScroll: true })
  }, sig)
  box.addEventListener('pointerdown', (e) => {
    const h = (e.target as HTMLElement).closest<HTMLElement>('.pf-e')
    if (!h || busy || s.on || !s.go || s.end || e.button || !e.isPrimary) return
    e.preventDefault()
    base()
    const gx = e.clientX - ox - E.x, gy = e.clientY - oy - E.y
    let on: HTMLElement | null = null
    let far = false
    const was = aim
    pick(null)
    E.held = true
    ropes.at(-1)!.want = 0.45
    h.classList.add('is-held')
    const over = (x: number, y: number) => document.elementsFromPoint(x, y).map((k) => k.closest<HTMLElement>('.pf-c')).find((k) => k && box.contains(k)) ?? null
    const hold = new AbortController()
    const move = (v: PointerEvent) => {
      if (v.pointerId !== e.pointerId) return
      far ||= Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) > 6
      E.x = v.clientX - ox - gx
      E.y = v.clientY - oy - gy
      const now = over(E.x + ox, E.y + oy)
      if (now !== on) { on?.classList.remove('is-near'); now?.classList.add('is-near'); on = now; if (now) tick(1.2) }
      wake()
    }
    const up = (v: PointerEvent) => {
      if (v.pointerId !== e.pointerId) return
      hold.abort()
      E.held = false
      h.classList.remove('is-held')
      on?.classList.remove('is-near')
      dropped = performance.now()
      if (v.type === 'pointerup' && far && on) return pinTo(on.dataset.id!)
      // the end rests on the chosen card, over it: a second touch there is a second touch on the card
      if (!far && was) return pinTo(was)
      ropes.at(-1)!.want = 0.7
      if (!far) { const p = q('.pf-tip')!; p.textContent = t.hold; p.hidden = false }
      wake()
    }
    addEventListener('pointermove', move, { signal: hold.signal })
    addEventListener('pointerup', up, { signal: hold.signal })
    addEventListener('pointercancel', up, { signal: hold.signal })
    end(() => hold.abort())
  }, sig)
  let px = 0, py = 0
  box.addEventListener('pointermove', (e) => {
    if (s.end || reducedMotion() || e.pointerType !== 'mouse') return
    base()
    const x = e.clientX - ox, y = e.clientY - oy
    if (!E.held && ropes.filter((w) => brush(w, x, y, x - px, y - py)).length) wake(200)
    px = x
    py = y
  }, sig)
  let wide = innerWidth
  addEventListener('resize', () => { fit(main, box); if (innerWidth !== wide) wide = innerWidth; ropes.forEach(lay); wake() }, sig)
  addEventListener('scroll', () => wake(100), { ...sig, passive: true })
  lays()
  // the note lies over everything else: Enter picks the string up
  if (!s.go && [document.body, main].includes(document.activeElement as HTMLElement)) enter('[data-go]')
  void document.fonts.ready.then(() => box.isConnected && !s.end && string())
}
