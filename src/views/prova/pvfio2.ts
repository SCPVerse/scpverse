// The red string (#/board since 26/12/2026; the board it replaced is at #/prova/fio-antigo while developing). The visitor said of
// the first investigation that the link between the files was hard to find. Here every record is a whole story with one name torn out of it, there are three cards for
// the name, and the string ends up tied from the words of the record to the words of the card. A wrong card tells what it would
// have done there, and stays crossed out: nothing is lost and nobody goes back. The route to the torn file is always in sight.
// Words in pvfio2-case.ts and pvfio2-more.ts, the rest shared with pvfio.ts (cork, wool, ending).
import './pvfio.css'
import './pvfio2.css'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { cover, inksOf } from '../../ui/cover'
import { reducedMotion } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { loadFiles, type Files } from '../../data/files'
import { hash } from '../../data/cases-day'
import { nameIn } from '../../data/cases'
import { getNote, setNote } from '../../store'
import { note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { CARDS } from './pvfio-cards'
import { after, CASES, cork, fit, nextOf, pin, today, T as OLD } from './pvfio-kit'
import { gapArt } from './pvfio-gap'
import { brush, lay, paintAll, swing, wool, type Pt, type Wool } from './pvfio-wool'
import { finale } from './pvfio-end'
import { CASSY, type Hole } from './pvfio2-case'
import { BLANK, HOLE, PATCH, SCREEN } from './pvfio2-more'
import type { Case } from './pvfio-types'
import { best, record as score } from '../../ui/game'
import { work } from '../../ui/together'

const T = {
  en: { h: 'The red string', how: 'Somebody tore a file off this board. {n} records lead to it, and each one has lost a name. Choose the card that fits.', road: 'The string so far', gone: 'The torn file', hole: 'missing name', next: 'Follow the string to SCP-{id}', last: 'Take the string to the empty place', yes: 'It fits', no: 'It does not fit', other: 'Follow another string', count: { 4: 'Four', 5: 'Five' } as Record<number, string> },
  'pt-BR': { h: 'O fio vermelho', how: 'Arrancaram uma ficha deste quadro. {n} recibos levam até ela, e de cada um sumiu um nome. Escolha a carta que completa.', road: 'O fio até aqui', gone: 'A ficha arrancada', hole: 'nome que falta', next: 'Seguir o fio até o SCP-{id}', last: 'Levar o fio até o lugar vazio', yes: 'Combina', no: 'Não combina', other: 'Seguir outro fio', count: { 4: 'Quatro', 5: 'Cinco' } as Record<number, string> },
}
const HOLES: Record<string, Hole[]> = { '085': CASSY, '079': SCREEN, '2295': PATCH, '055': BLANK, '1437': HOLE }
interface Play { id: string; day: string; at: number; miss: string[]; on: boolean; end: boolean }
const KEY = 'fio.now'
const fresh = (id: string): Play => ({ id, day: today(), at: 0, miss: [], on: false, end: false })
const sound = (p: Play) => !!HOLES[p.id]?.[p.at] && Array.isArray(p.miss) && p.miss.every((id) => id in HOLES[p.id][p.at].no)
/** An unfinished string waits for as long as it takes; a finished one gives way to that of the new day. ?fio=2 opens one by its place, for tests. */
function begin(): Play {
  const asked = Number(new URLSearchParams(location.search).get('fio') ?? NaN)
  const p = getNote<Play | null>(KEY, null)
  const ok = p && sound(p) ? p : null
  const want = CASES[asked]?.id
  if (want) return ok?.id === want ? ok : fresh(want)
  return ok && (!ok.end || ok.day === today()) ? ok : fresh(nextOf(ok?.id))
}
/** The same records, whole, for the ending and its papers. */
const whole = (id: string, L: Lang): Case => ({ ...CASES.find((c) => c.id === id)!, steps: HOLES[id].map((s) => ({ ...s, a: { ...s.a, [L]: s.a[L].replace('{?}', `SCP-${s.to}`) }, tip: s.q })) })

export const view = (): View => {
  setHere(
    tr('Each record tells how two files met, and one of the two names was torn out. Read it and choose the card that was there.', 'Cada recibo conta como duas fichas se encontraram, e um dos dois nomes foi arrancado. Leia e escolha a carta que estava lá.'),
    tr('The words underlined in red are the clue. Look for a card that says the same thing about itself.', 'As palavras sublinhadas de vermelho são a pista. Procure a carta que diz a mesma coisa sobre si.'),
    tr('A wrong card tells you what would have happened. You can also drag the end of the string to a card.', 'Uma carta errada conta o que teria acontecido. Também dá para arrastar a ponta do fio até a carta.'),
    tr('Every record was checked on the SCP Wiki. The theft, the torn names and what the wrong cards would have done are SCPVerse’s own.', 'Cada recibo foi conferido na SCP Wiki. O roubo, os nomes arrancados e o que as cartas erradas teriam feito são do SCPVerse.'),
  )
  return room('pv-fio', tr(T.en.h, T["pt-BR"].h), (main, L, end) => {
    let gone = false
    end(() => (gone = true))
    main.innerHTML = `<p class="pf-load">${OLD[L].load}</p>`
    loadFiles().then((d) => !gone && board(main, L, end, d)).catch((e) => { console.error(e); if (!gone) main.innerHTML = `<p class="pf-load">${OLD[L].fail}</p>` })
  })
}

function board(main: HTMLElement, L: Lang, end: (f: () => void) => void, d: Files): void {
  const t = T[L]
  const file = (id: string) => d.byId.get(id)!
  const name = (id: string) => nameIn(file(id), L).replace(/^"(.*)"$/, '$1')
  let s: Play = begin()
  let STEPS = HOLES[s.id]
  const keep = () => setNote(KEY, s)
  const step = () => STEPS[s.at]
  const last = () => s.at === STEPS.length - 1
  main.innerHTML = '<div class="pf f2"></div><p class="sr-only" aria-live="polite"></p>'
  const box = main.querySelector<HTMLElement>('.pf')!
  const live = main.querySelector<HTMLElement>(':scope > .sr-only')!
  box.style.backgroundImage = `url(${cork()})`
  const q = <E extends Element = HTMLElement>(sel: string) => box.querySelector<E>(sel)
  const say = (x: string) => (live.textContent = x)
  const clocks = new Set<number>()
  const later = (f: () => void, ms: number) => { if (reducedMotion()) return f(); const id = window.setTimeout(() => { clocks.delete(id); f() }, ms); clocks.add(id) }
  end(() => clocks.forEach(clearTimeout))
  let ends: (() => void)[] = []
  const quit = () => { ends.forEach((f) => f()); ends = [] }
  end(quit)

  // ---------------------------------------------------------------- the wool: along the road, and from the torn name to a card
  const E = { x: 0, y: 0, vx: 0, vy: 0, held: false }
  let ropes: Wool[] = []
  let ctx: CanvasRenderingContext2D | null = null
  let raf = 0, until = 0, ox = 0, oy = 0
  const base = () => { const r = box.getBoundingClientRect(); ox = r.left; oy = r.top }
  const at = (el: Element | null | undefined, fx = 0.5, fy = 0.5): Pt => { if (!el) return { x: 0, y: 0 }; const r = el.getBoundingClientRect(); return { x: r.left + r.width * fx - ox, y: r.top + r.height * fy - oy } }
  /** The two ends of the string that ties the record to its card. It runs in the gap between the papers, at the height of the
      underlined words, so it never crosses what is being read. */
  const tied = (): [Pt, Pt] => {
    const p = q('.f2-p')!.getBoundingClientRect(), c = q('.f2-c.is-it')!.getBoundingClientRect()
    const k = q('.f2-key')!.getClientRects()[0], h = q('.f2-has')!.getClientRects()[0]
    if (c.left > p.right) return [{ x: p.right - 9 - ox, y: k.bottom - oy }, { x: c.left + 9 - ox, y: Math.max(h.bottom, c.top + 20) - oy }]
    const from = Math.min(k.left + 70, p.right - 60)
    return [{ x: from - ox, y: p.bottom - 7 - oy }, { x: Math.max(from - 50, Math.min(from + 50, h.left + 30, c.right - 40)) - ox, y: c.top + 7 - oy }]
  }
  let aim: string | null = null
  const target = (): Pt => {
    if (s.on) return tied()[1]
    const p = aim && q(`[data-id="${aim}"] .pf-pin`)
    if (p) return at(p, 0.5, 0.66)
    // at rest it hangs over the next place of the road, which is still a question
    return at(q('.f2-r .is-now + li'), 0.5, 0.42)
  }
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
    if (ctx) paintAll(ctx, box, ropes, innerWidth < 700 ? 3 : 4)
    if (box.isConnected && (move > 0.14 || performance.now() < until)) raf = requestAnimationFrame(frame)
  }
  const wake = (ms = 900) => { until = Math.max(until, performance.now() + ms); raf ||= requestAnimationFrame(frame) }
  end(() => cancelAnimationFrame(raf))
  const string = () => {
    base()
    Object.assign(E, target(), { vx: 0, vy: 0, held: false })
    const road = [...box.querySelectorAll('.f2-r .is-known .pf-pin')]
    ropes = road.slice(1).map((p, i) => wool(() => at(road[i], 0.5, 0.66), () => at(p, 0.5, 0.66), 0.25))
    ropes.push(wool(() => (s.on ? tied()[0] : at(q('.f2-r .is-now .pf-pin'), 0.5, 0.66)), () => E, s.on ? 0.05 : 0.4))
    wake()
  }

  // ---------------------------------------------------------------- paper
  const poster = (id: string) => { const [wall, own] = inksOf(file(id).cls), ink = own === '#f6e9cb' ? '#fffdf6' : own; return { wall, ink, svg: `<span class="pf-cv" style="background:${wall}">${cover(file(id), false)}</span>` } }
  const tag = (id: string) => { const p = poster(id); return `<b style="background:${p.wall};color:${p.ink}">SCP-${id}</b>` }
  const mark = (text: string, part: string, cls: string) => { const [a, b] = text.split(part); return `${esc(a)}<span class="${cls}">${esc(part)}</span>${esc(b)}` }
  const record = () => mark(step().a[L], step().key[L], 'f2-key').replace('{?}', `<span class="f2-hole">${s.on ? `SCP-${step().to}` : `<i aria-hidden="true">?</i><span class="sr-only">${t.hole}</span>`}</span>`)
  const road = () => STEPS.map((x) => x.from).concat(s.id).map((id, i) => {
    const known = i <= s.at || (s.on && i === s.at + 1 && !last())
    if (i === STEPS.length) return `<li class="is-end" title="${t.gone}">${gapArt(s.id)}${pin('is-ghost')}<span class="sr-only">${t.gone}</span></li>`
    return known ? `<li class="is-known${i === s.at ? ' is-now' : ''}">${pin()}${poster(id).svg}<b>${id}</b><span class="sr-only"> ${esc(name(id))}</span></li>` : `<li class="is-far" aria-hidden="true"><span class="pf-cv">?</span></li>`
  }).join('')
  const card = (id: string, i: number) => {
    const it = s.on && id === step().to, out = s.miss.includes(id)
    const bio = it ? mark(CARDS[id][L], step().has[L], 'f2-has') : esc(CARDS[id][L])
    const face = `${pin()}${poster(id).svg}<span class="f2-t"><span class="pf-id">${tag(id)} <span class="pf-nm">${esc(name(id))}</span></span><span class="pf-bio">${bio}</span></span>`
    if (out) return `<li class="f2-c is-out" style="--r:${[-1, 0.8, -0.6][i]}deg" tabindex="-1" data-out="${id}">${poster(id).svg}<span class="f2-t"><span class="pf-id">${tag(id)}</span><span class="pf-bio">${esc(step().no[id][L])}</span></span></li>`
    if (s.on) return `<li class="f2-c ${it ? 'is-it' : 'is-off'}" style="--r:${[-1, 0.8, -0.6][i]}deg">${face}</li>`
    return `<li class="f2-c" style="--r:${[-1, 0.8, -0.6][i]}deg"><button type="button" data-id="${id}">${face}</button></li>`
  }
  const cards = () => [...Object.keys(step().no), step().to].sort((a, b) => hash(`${s.id}/${s.at}/${a}`) - hash(`${s.id}/${s.at}/${b}`))

  function lays(): void {
    quit()
    fit(main, box)
    if (s.end) return void theEnd()
    aim = null
    const from = step().from
    box.className = `pf f2${s.on ? ' is-on' : ''}`
    box.innerHTML = `<canvas aria-hidden="true"></canvas>
      <header class="f2-h"><h1>${t.h}</h1><ol class="f2-r" aria-label="${t.road}">${road()}</ol></header>
      <section class="f2-s">${s.at || s.on ? '' : `<p class="f2-how">${t.how.replace('{n}', t.count[STEPS.length])}</p>`}
        <article class="f2-p"><p class="f2-of">${poster(from).svg}<span>${tag(from)} ${esc(name(from))}</span></p><h2 tabindex="-1">${esc(step().q[L])}</h2><p class="f2-a">${record()}</p></article></section>
      <ul class="f2-g">${cards().map(card).join('')}</ul>
      ${s.on ? `<section class="f2-n"><p>${esc(step().b[L])}</p><button type="button" class="pf-b is-main" data-next>${last() ? t.last : t.next.replace('{id}', step().to)}</button></section>` : ''}
      ${s.on ? `<span class="f2-tie" aria-hidden="true">${esc(step().tie[L])}</span>` : `<span class="pf-e" aria-hidden="true">${pin('is-end')}</span>`}`
    ctx = q<HTMLCanvasElement>('canvas')!.getContext('2d')
    string()
    label()
  }
  /** The label hangs from the middle of the string that ties the two pieces of text. */
  function label(): void {
    const el = q('.f2-tie')
    if (!el) return
    base()
    const [a, b] = tied()
    const w = el.offsetWidth, room = box.clientWidth
    el.style.left = `${Math.max(8, Math.min(room - w - 8, (a.x + b.x) / 2 - w / 2))}px`
    el.style.top = `${(a.y + b.y) / 2 - el.offsetHeight / 2}px`
  }

  // ---------------------------------------------------------------- hands
  let busy = false
  function reach(id: string | null): void {
    if (busy || s.on || id === aim) return
    aim = id
    if (id) tick(0.9)
    ropes.at(-1)!.want = id ? 0.3 : 0.4
    wake()
  }
  function choose(id: string): void {
    if (busy || s.on) return
    aim = id
    busy = true
    ropes.at(-1)!.want = 0.05
    wake()
    sfx('caneta', { vol: 0.35 })
    later(() => { busy = false; if (id === step().to) fits(id); else falls(id) }, 380)
  }
  function fits(id: string): void {
    const was = q(`[data-id="${id}"]`)!.getBoundingClientRect()
    s.on = true
    keep()
    lays()
    note({ f: 392, type: 'triangle', dur: 0.3, vol: 0.05 })
    note({ f: 587, type: 'triangle', dur: 0.5, vol: 0.05, at: 0.12 })
    sfx('papel', { vol: 0.6 })
    if (!reducedMotion()) {
      box.classList.add('is-new')
      const h = q('.f2-hole')!, r = h.getBoundingClientRect()
      h.animate([{ transform: `translate(${was.left + was.width / 2 - r.left - r.width / 2}px, ${was.top + 40 - r.top}px) rotate(8deg)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)' })
    }
    say(`${t.yes}. SCP-${id}: ${step().tie[L]}. ${step().b[L]}`)
    wake(1400)
    q<HTMLElement>('[data-next]')!.focus({ preventScroll: true })
  }
  function falls(id: string): void {
    s.miss.push(id)
    keep()
    sfx('papel-grande', { vol: 0.5 })
    note({ f: 150, to: 104, type: 'triangle', dur: 0.26, vol: 0.09 })
    lays()
    const el = q(`[data-out="${id}"]`)!
    if (!reducedMotion()) el.animate([{ transform: 'rotateX(80deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' })
    say(`${t.no}. ${step().no[id][L]}`)
    el.focus({ preventScroll: true })
  }
  function next(): void {
    s.on = false
    s.miss = []
    if (last()) {
      s.end = true
      s.day = today()
      // the clearance of the visitor and the work of the sector both count strings followed to the end
      score('board', (best('board') ?? 0) + 1)
      work('case')
    }
    else s.at++
    keep()
    sfx('papel-grande', { vol: 0.5 })
    lays()
    scrollTo({ top: 0 })
    if (s.end) return
    if (!reducedMotion()) q('.f2-p')!.animate([{ transform: 'translateY(-26px) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' })
    say(`${step().q[L]} ${step().a[L].replace('{?}', `(${t.hole})`)}`)
    q<HTMLElement>('.f2-p h2')!.focus({ preventScroll: true })
  }
  function theEnd(): void {
    box.className = 'pf is-end'
    ropes = []
    ctx = null
    finale({ box, L, c: whole(s.id, L), d, calm: reducedMotion(), end: (f) => ends.push(f), say, name, cover: (id) => cover(file(id), false) }, () => { s = fresh(after(s.id)); STEPS = HOLES[s.id]; keep(); sfx('gaveta', { vol: 0.5 }); lays(); scrollTo({ top: 0 }) })
    q('[data-other]')!.textContent = t.other
  }

  const hands = new AbortController()
  end(() => hands.abort())
  const sig = { signal: hands.signal }
  let dropped = -1e9
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-id], [data-next]')
    if (!b || s.end || performance.now() - dropped < 80) return
    if ('next' in b.dataset) return next()
    choose(b.dataset.id!)
  }, sig)
  const near = (e: Event) => (e.target as HTMLElement).closest?.<HTMLElement>('[data-id]')?.dataset.id ?? null
  box.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && innerWidth > 799 && !E.held && !s.end) reach(near(e)) }, sig)
  box.addEventListener('focusin', (e) => { if ((e.target as HTMLElement).matches(':focus-visible') && near(e)) reach(near(e)) }, sig)
  // the arrows work from the start, before anything on the board has the focus
  addEventListener('keydown', (e) => {
    const has = document.activeElement
    if (has && has !== document.body && has !== main && !box.contains(has)) return
    const go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    const l = [...box.querySelectorAll<HTMLElement>('.f2-g [data-id]')]
    if (!go || s.end || s.on || !l.length || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    const i = l.indexOf(document.activeElement as HTMLElement)
    l[i < 0 ? (go > 0 ? 0 : l.length - 1) : (i + go + l.length) % l.length].focus({ preventScroll: true })
  }, sig)
  box.addEventListener('pointerdown', (e) => {
    const h = (e.target as HTMLElement).closest<HTMLElement>('.pf-e')
    if (!h || busy || s.on || s.end || e.button || !e.isPrimary) return
    e.preventDefault()
    base()
    const gx = e.clientX - ox - E.x, gy = e.clientY - oy - E.y
    let on: HTMLElement | null = null
    E.held = true
    h.classList.add('is-held')
    const hold = new AbortController()
    const move = (v: PointerEvent) => {
      if (v.pointerId !== e.pointerId) return
      E.x = v.clientX - ox - gx
      E.y = v.clientY - oy - gy
      const now = document.elementsFromPoint(v.clientX, v.clientY).map((k) => k.closest<HTMLElement>('[data-id]')).find(Boolean) ?? null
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
      if (v.type === 'pointerup' && on) return choose(on.dataset.id!)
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
  addEventListener('resize', () => { fit(main, box); if (s.end) return; ropes.forEach(lay); label(); wake() }, sig)
  addEventListener('scroll', () => wake(100), { ...sig, passive: true })
  lays()
  void document.fonts.ready.then(() => { if (box.isConnected && !s.end) { string(); label() } })
}
