// SCP-3008 (P18), a furniture shop without end, walked from the inside. Three days to
// carry furniture, three nights to hold it in place. This file is the page around the game: the sign at the door,
// what people say, the price tags on what you can touch, the papers and the ends. The rest is in pv3008-*.ts.
import './pv3008.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { voice } from '../../audio/samples'
import { stampSound } from '../../audio/sound'
import type { Lang } from '../../i18n'
import { look, type Mark } from '../../ui/look'
import { Game, type Cp, type End, type Save } from './pv3008-game'
import { at, HERE, NAME, T, type Who, type Words } from './pv3008-words'
import { tale } from './pv3008-tale'
import { Evening, type Named } from './pv3008-dinner'
import { Leaving } from './pv3008-leave'
import { DINNER_NODES } from './pv3008-dinner-tale'
import { DHERE, DOURS, DT, LEAF, type Eve } from './pv3008-dinner-words'
import * as A from './pv3008-sound'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** The first two pieces of the chapter "O que se carrega", only for whoever has the address: ?cap=1. It keeps its own place. */
const CAP = new URLSearchParams(location.search).get('cap') === '1'
const NOTE = CAP ? 'pv3008.cap' : 'pv3008.save'

function mount(ctx: PageCtx) {
  const { main, L } = ctx
  const s = T[L] as Words
  const calm = ctx.reduced
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.lj')
  const cv = $<HTMLCanvasElement>('.lj > canvas')
  const sayEl = $('.lj-say')
  const dark = $('.lj-dark')
  const over = $('.lj-over')
  const title = $('.lj-title')
  let game: Game | null = null
  let nights = getNote<number>('pv3008.nights', 0)
  let last: Save | null = getNote<Save | null>(NOTE, null)

  // ---- what is said
  let hush = 0
  let speaker: { stop(): void } | null = null
  const ui = {
    say(who: Who, text: string, key: string): number {
      const by = who === 'me' ? '' : NAME[who][L]
      sayEl.dataset.who = who
      sayEl.replaceChildren()
      if (by) {
        const b = document.createElement('b')
        b.textContent = by
        sayEl.append(b, ' ')
      }
      const p = document.createElement('span')
      p.textContent = text
      sayEl.append(p)
      sayEl.classList.add('is-on')
      clearTimeout(hush)
      const secs = Math.max(2.4, 1.1 + text.length * 0.056)
      hush = ctx.later(secs * 1000 + 700, () => sayEl.classList.remove('is-on'))
      if (who !== 'me') void voice(`3008.${key}`, { through: who === 'pa' ? 'pa' : who === 'phone' ? 'phone' : who === 'staff' ? 'far' : 'dry' }).then((l) => {
        speaker = l
        // the mumble is only for a line nobody has recorded yet
        if (!l.on) ctx.later(who === 'pa' ? 900 : 0, () => A.mumble(who === 'pa' ? 'pa' : who === 'phone' ? 'phone' : who === 'staff' ? 'staff' : who === 'rui' || who === 'caio' ? 'low' : 'high', text))
      })
      return secs
    },
    hush() {
      sayEl.classList.remove('is-on')
      speaker?.stop()
    },
    /** The same words again, now with what the hand does, until it was done. */
    hold(who: Who, text: string, how: string) {
      clearTimeout(hush)
      sayEl.dataset.who = who
      sayEl.innerHTML = `${who === 'me' ? '' : `<b>${esc(NAME[who][L])}</b> `}<span>${esc(text)}</span><small>${esc(how)}</small>`
      sayEl.classList.add('is-on')
    },
    close: (e: Eve) => (e.at > 8 ? atDoor(e) : closing(e)),
    page(done: () => void) {
      const [h, ...p] = LEAF[L]
      open(`<div class="lj-paper is-leaf" role="dialog" aria-modal="true" aria-labelledby="lj-ph" tabindex="-1"><h2 id="lj-ph">${esc(h)}</h2>${p.map((q) => `<p>${esc(q)}</p>`).join('')}<button type="button">${s.shut}</button></div>`)
      const shut = () => {
        if (!over.querySelector('.is-leaf')) return
        close()
        done()
        hands.resume()
      }
      over.querySelector('button')!.addEventListener('click', shut)
      untouched(40, shut)
    },
    tags(t: Mark[], aim: { text: string; far: boolean } | null) {
      hands.marks(t)
      if (CAP) for (const m of t as Named[]) {
        const b = stage.querySelector<HTMLElement>(`.pov-m[data-id="${CSS.escape(m.id)}"]`)
        b?.style.setProperty('--dx', `${m.dx ?? 0}px`)
        b?.style.setProperty('--ty', m.up ? '-18px' : '34px')
      }
      hands.aim(aim?.text ?? null, aim?.far)
    },
    paper(k: 'note' | 'p1' | 'p2' | 'p3', done: () => void) {
      const [h, ...p] = s[k]
      open(`<div class="lj-paper is-${k === 'note' ? 'note' : 'book'}" role="dialog" aria-modal="true" aria-labelledby="lj-ph" tabindex="-1"><h2 id="lj-ph">${esc(h)}</h2>${p.map((q) => `<p>${esc(q)}</p>`).join('')}<button type="button">${s.shut}</button></div>`)
      over.querySelector('button')!.addEventListener('click', () => {
        close()
        done()
        hands.resume()
      })
    },
    dark(k: number, warm = false) {
      dark.style.opacity = String(k)
      dark.classList.toggle('is-warm', warm)
    },
    wake(cp: Cp, why: string, mark: number, again: () => void) {
      const where = (cp === 'n1' ? s.woke : cp === 'x2' ? s.wokeP : cp === 'n3' ? s.wokeX : s.wokeT).replace('{h}', at(cp))
      open(`<div class="lj-wake" role="dialog" aria-modal="true" aria-labelledby="lj-wh" tabindex="-1"><p class="lj-why">${esc(why)}</p><h2 id="lj-wh">${esc(where)}</h2><p class="lj-mk"><i data-n="${mark}" aria-hidden="true"></i>${esc(s.mark[mark - 1] ?? '')}</p><button type="button">${s.again}</button></div>`)
      over.querySelector('button')!.addEventListener('click', () => {
        close()
        again()
        hands.lock()
      })
    },
    end: (e: End) => finish(e),
    save(v: Save) {
      if (CAP && !stage.classList.contains('is-in')) return // the table behind the sign is not a place somebody got to
      last = v
      setNote(NOTE, v)
      if (CAP) return
      const n = { d1: 0, n1: 0, d2: 1, x2: 1, n2: 1, d3: 2, n3: 2 }[v.cp]
      if (n > nights) {
        setNote('pv3008.nights', (nights = n))
        record('scp-3008', n)
      }
    },
    night(on: boolean) {
      stage.classList.toggle('is-night', on)
    },
  }
  const open = (html: string) => {
    over.innerHTML = html
    over.hidden = false
    stage.classList.add('has-over')
    focusEnd(over.firstElementChild as HTMLElement)
  }
  const close = () => {
    over.hidden = true
    over.replaceChildren()
    stage.classList.remove('has-over')
    cv.focus({ preventScroll: true })
  }

  // ---- the hands: the same ones every page walked in first person has
  const hands = look({
    stage, L, run: () => (game?.carry ? 1 : game?.night ? 1.25 : 1.5), altKey: 'KeyR',
    live: () => !!game?.running && !game.frozen && over.hidden && !reading,
    turn: (a, b) => game?.look(a, b),
    use: (k) => (help?.ok(), game?.act1(k)),
    alt: () => game?.turnIt(),
    wheel: (d) => game?.turnIt(d),
    go: (id, k) => (game?.useId(id, k), cv.focus({ preventScroll: true })),
    tap: (px, py) => {
      const r = cv.getBoundingClientRect()
      game?.tap(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2)
    },
  })
  let help: ReturnType<typeof stuck> | null = null
  ctx.onEnd(hands.stop)

  // ---- the ends, each one made of what it left behind
  function finish(e: End) {
    setNote('pv3008.ends', [...new Set([...getNote<End[]>('pv3008.ends', []), e])]) // the Archive at night asks how it ended
    if (e === 'town') record('scp-3008', 3)
    stage.classList.add('is-end')
    ui.hush()
    const back = `<button type="button" data-a="n3">${e === 'out' ? s.outB : s.resB}</button>`
    if (e === 'out') {
      open(`<div class="lj-out" role="group" aria-labelledby="lj-eh" tabindex="-1"><div class="lj-form"><header><span>${esc(s.outS)}</span><h2 id="lj-eh">${esc(s.outT)}</h2></header><ol>${s.outL.map((l) => `<li><span>${esc(l)}</span></li>`).join('')}</ol><button type="button" data-a="pill">${s.pill}</button></div></div>`)
      ctx.later(300, stampSound)
    }
    if (e === 'town') open(`<div class="lj-town" role="group" aria-labelledby="lj-eh" tabindex="-1"><h2 id="lj-eh">${esc(s.resT)}</h2><ul>${['Nair', 'Rui', 'Yara', 'Caio', 'W.'].map((n) => `<li${n === 'W.' ? ' class="is-gone"' : ''}>${n}</li>`).join('')}<li class="is-you">${s.resY}</li></ul><p>${esc(s.resP)}</p><button type="button" data-a="new">${s.resA}</button>${back}</div>`)
    if (e === 'staff') open(`<div class="lj-staff" role="group" aria-labelledby="lj-eh" tabindex="-1"><div class="lj-badge"><b>${esc(s.stT)}</b><i></i></div><h2 id="lj-eh" class="sr-only">${esc(s.stT)}</h2>${s.stP.map((p) => `<p>${esc(p)}</p>`).join('')}<button type="button" data-a="say">${s.stA}</button><button type="button" data-a="dusk">${s.stB}</button></div>`)
    over.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.a
      if (a === 'pill') return forget()
      if (a === 'say') {
        A.mumble('staff', s.stA, 1.4)
        cap({ en: T.en.stA, 'pt-BR': T['pt-BR'].stA })
        b.textContent = b.textContent === s.stA ? s.stN : s.stA
        return
      }
      if (a === 'new') return start(null)
      start({ ...(last ?? { loose: [], fed: true, folded: 0 }), cp: a === 'n3' || reading ? 'n3' : (last?.cp ?? 'n1'), caught: 0 })
    }))
    if (e !== 'staff') setNote(NOTE, { ...(last as Save), cp: 'd1', loose: [], caught: 0 })
  }
  /** Goes on by itself, but only for whoever has not touched anything since. */
  function untouched(secs: number, then: () => void) {
    let hit = false
    const on = () => (hit = true)
    const kinds = ['pointerdown', 'keydown', 'wheel', 'touchstart']
    kinds.forEach((k) => addEventListener(k, on, { passive: true }))
    ctx.later(secs * 1000, () => {
      kinds.forEach((k) => removeEventListener(k, on))
      if (!hit) then()
    })
  }
  /** The end of the second piece: the far end of the aisle, and the door that is already there on this page. */
  function atDoor(e: Eve) {
    const d = DT[L]
    if (!reading) setNote(NOTE, null)
    stage.classList.remove('is-tale')
    stage.classList.add('is-end')
    ui.hush()
    const shelves = [0, 1, 2, 3, 4].map((i) => {
      const k = 0.62 ** i
      const w = (v: number) => (300 + v * 300 * k).toFixed(1)
      const y = (v: number) => (150 + v * 150 * k).toFixed(1)
      const n = 0.62
      const w2 = (v: number) => (300 + v * 300 * k * n).toFixed(1)
      const y2 = (v: number) => (150 + v * 150 * k * n).toFixed(1)
      const c = ['#2f5d55', '#3b6d62', '#4d8172', '#6f9b87', '#9dbba4'][i]
      return [-1, 1].map((q) => `<path d="M${w(q)} ${y(-1)}L${w2(q)} ${y2(-1)}L${w2(q)} ${y2(1)}L${w(q)} ${y(1)}z" fill="${c}"/>${[-0.5, 0, 0.5].map((v) => `<path d="M${w(q)} ${y(v)}L${w2(q)} ${y2(v)}" stroke="#d9a86c" stroke-width="${(7 * k).toFixed(1)}"/>`).join('')}<path d="M${w2(q)} ${y2(-1)}V${y2(1)}" stroke="#8a5a38" stroke-width="${(6 * k).toFixed(1)}"/>`).join('')
    }).join('')
    open(`<div class="lj-table is-door" role="group" aria-labelledby="lj-eh" tabindex="-1"><svg viewBox="0 0 600 300" role="img" aria-label="${esc(d.doorS)}"><rect width="600" height="300" fill="#e9c8a4"/><path d="M0 0H600L327 136H273z" fill="#f6e6cc"/><path d="M0 300H600L327 164H273z" fill="#cf9f6d"/>${shelves}<rect x="272" y="136" width="56" height="28" fill="#f3dfc4"/><path d="M290 164L262 300H338L310 164z" fill="#fffdf6" opacity=".55"/><rect x="286" y="135" width="28" height="29" fill="#17332e"/><rect x="289" y="138" width="22" height="26" fill="#fff"/></svg><h2 id="lj-eh">${esc(d.doorT)}</h2><p>${esc(d.endP)}</p><div class="lj-b2"><button type="button" data-a="6">${esc(d.doorA)}</button><button type="button" data-a="0">${esc(d.endA)}</button></div></div>`)
    over.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
      const n = +b.dataset.a!
      if (reading) return read(n ? 'k-in' : undefined, n ? { ...e, at: 6 } : undefined)
      start({ ...fresh, eve: n ? { ...e, at: 6 } : { at: 0 } })
    }))
  }
  /** Between the two pieces: the table at breakfast, drawn from above. */
  function closing(e: Eve) {
    const d = DT[L]
    const next: Save = { ...fresh, eve: { ...e, at: 6 } }
    if (!reading) setNote(NOTE, (last = next))
    stage.classList.remove('is-tale')
    stage.classList.add('is-end')
    ui.hush()
    const plate = (cx: number, cy: number, full: boolean) => `<circle cx="${cx}" cy="${cy}" r="27" fill="#fffaf0"/><circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#d9c7a8" stroke-width="2"/>${full ? [0, 1, 2, 3, 4].map((i) => `<circle cx="${(cx + Math.cos(i * 1.26) * 9).toFixed(1)}" cy="${(cy + Math.sin(i * 1.26) * 9).toFixed(1)}" r="5.4" fill="#6d4530"/>`).join('') : ''}`
    const at: [number, number, boolean][] = [[50, 100, true], [140, 50, true], [250, 50, false], [360, 50, true], [140, 150, true], [250, 150, true], [360, 150, true], [450, 100, false]]
    open(`<div class="lj-table" role="group" aria-labelledby="lj-eh" tabindex="-1"><svg viewBox="0 0 500 200" role="img" aria-label="${esc(d.plates)}"><rect x="6" y="8" width="488" height="184" rx="5" fill="#d9a86c"/><path d="M250 8v184M6 70h488M6 131h488" stroke="#c18d52" stroke-width="2"/>${at.map((q) => plate(...q)).join('')}</svg><h2 id="lj-eh">${esc(d.endT)}</h2><div class="lj-b2"><button type="button" data-a="6">${esc(d.endC)}</button><button type="button" data-a="3">${esc(d.endB)}</button><button type="button" data-a="0">${esc(d.endA)}</button></div></div>`)
    const card = over.firstElementChild
    if (!reading) untouched(12, () => over.firstElementChild === card && start(next, false))
    over.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
      const n = +b.dataset.a!
      if (n === 6) return reading ? read('k-in', { ...e, at: 6 }) : start(next)
      if (reading) return read(n ? (e.box === 'out' ? 'c-out2' : 'c-in2') : undefined, n ? e : undefined)
      start({ ...fresh, eve: n ? { ...e, at: 3, hole: undefined, looked: undefined } : { at: 0 } })
    }))
  }
  /** The amnestic: the lines of the record go one after the other, and the first sentence of the page is left. */
  function forget() {
    const form = over.querySelector<HTMLElement>('.lj-form')!
    form.classList.add('is-gone')
    ctx.later(calm ? 400 : 3600, () => {
      form.innerHTML = `<h2 tabindex="-1">${esc(s.outE)}</h2><button type="button" data-a="new">${s.outA}</button><button type="button" data-a="n3">${s.outB}</button>`
      form.classList.remove('is-gone')
      form.classList.add('is-blank')
      form.querySelector('h2')!.focus({ preventScroll: true })
      form.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => (b.dataset.a === 'new' ? start(null) : start({ ...(last as Save), cp: 'n3', caught: 0 }))))
    })
  }

  // ---- going in
  const fresh: Save = CAP ? { cp: 'n2', loose: [], fed: true, folded: 0, caught: 0, eve: { at: 0 } } : { cp: 'd1', loose: [], fed: false, folded: 0, caught: 0 }
  let reading = false
  function start(from: Save | null, lock = true) {
    title.hidden = true
    stage.classList.remove('is-end', 'is-title')
    if (reading || !game) return read(from?.cp === 'n3' ? 'exit' : undefined)
    close()
    stage.classList.add('is-in')
    game.begin(from ?? fresh)
    cv.focus({ preventScroll: true })
    window.scrollTo(0, 0)
    if (lock) hands.lock()
  }
  function read(from?: string, eve?: Eve) {
    reading = true
    title.hidden = true
    stage.classList.remove('is-title', 'is-end')
    stage.classList.add('is-tale')
    over.hidden = false
    over.innerHTML = '<div class="lj-tale" role="group"></div>'
    tale(over.firstElementChild as HTMLElement, L, { calm, from: CAP ? (from ?? 'c-in') : from, ...(CAP ? { more: DINNER_NODES, close: ui.close, eve } : {}), sound: (n) => A.air.set(n ? 1 : 0), end: (e) => {
      stage.classList.remove('is-tale')
      finish(e)
    } })
  }
  $('.lj-go').addEventListener('click', () => start(null))
  main.querySelector('.lj-on')?.addEventListener('click', () => start(last))
  $('.lj-read').addEventListener('click', () => read())

  try {
    game = CAP ? new Leaving(cv, ui, L, calm) : new Game(cv, ui, L, calm)
  } catch {
    stage.classList.add('is-flat')
    $('.lj-go').textContent = s.read
    $('.lj-read').hidden = true
    return
  }
  const g = game

  // ---- size, and only as many pixels as the computer can take
  let q = Math.min(1.75, devicePixelRatio || 1)
  const size = () => stage.clientWidth && g.size(stage.clientWidth, stage.clientHeight, q)
  size()
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  ctx.onEnd(() => ro.disconnect())
  let inView = true
  const io = new IntersectionObserver((e) => (inView = e[0].intersectionRatio > 0.3), { threshold: [0, 0.3, 0.6] })
  io.observe(stage)
  ctx.onEnd(() => io.disconnect())

  // the title is the shop itself, already open behind the sign
  g.begin(fresh)
  g.running = false
  g.ui_quiet()
  stage.classList.add('is-title')

  let raf = 0
  let then = 0
  let slow = 0
  let busy = 0
  let moving = false
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const real = now - then
    const dt = Math.min(0.05, real / 1000)
    then = now
    if (!inView || document.hidden || reading) return
    const t0 = performance.now()
    const n = hands.step(dt)
    g.reach = hands.touch ? 0.36 : hands.locked ? 0.26 : 0.5
    if (!document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) {
      const k = dt > 0.034 ? 2 : 1
      if (g instanceof Evening) g.touch = hands.touch
      g.hand = { ...n, x: n.x / k, y: n.y / k }
      for (let i = 0; i < k; i++) g.step(dt / k)
      hands.alt(g.loose && !g.spotAt?.mark ? s.rot : null)
    }
    moving = n.moving
    g.draw(dt)
    busy += (performance.now() - t0 - busy) * 0.05
    // three slow seconds in a row: fewer pixels
    if (real < 200) slow = real > 27 ? slow + real : Math.max(0, slow - real * 2)
    if (slow > 2400 && q > 0.62) {
      slow = 0
      q *= 0.8
      size()
    }
  }
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    g.dispose()
    A.air.set(0)
  })

  // ---- nobody moves: the ceiling, or your own head, says what to do
  help = stuck((n) => {
    if (g.night) return g.say('hHold')
    const how = hands.touch ? 'hWalk' : 'hWalkK'
    g.say(g.me.x === 0 && Math.abs(g.me.z - 2.4) < 0.5 ? how : n % 2 ? 'hArrow' : how)
  }, { after: 14, times: 6, when: () => !CAP && g.running && !g.frozen && g.quiet && !moving && !!g.goal })
  ctx.onEnd(help.stop)

  if (import.meta.env.DEV) {
    // for tests: a script may jump to a dusk, run time ahead and read what a player sees
    Object.assign(cv, {
      lj: {
        g,
        hands,
        go: (cp: Cp, o: Partial<Save> = {}) => start({ ...fresh, cp, ...o }),
        run: (secs: number) => { g.hand = { x: 0, y: 0, moving: false, run: false }; for (let i = 0; i < secs * 30 && !g.frozen; i++) g.step(1 / 30) },
        stat: () => ({ busy: +busy.toFixed(2), calls: g.gl.info.render.calls, tris: g.gl.info.render.triangles, q: +q.toFixed(2), clock: g.clock, cp: g.cp, me: [g.me.x, g.me.z].map((v) => +v.toFixed(1)), over: g.over, ...(g instanceof Evening ? { eve: { ...g.eve } } : {}) }),
      },
    })
  }
}

const body = (L: Lang) => {
  const s = T[L] as Words
  const saved = getNote<Save | null>(NOTE, null)
  const d = CAP ? DT[L] : s
  const back = saved && (CAP ? !!saved.eve?.at : saved.cp !== 'd1')
  return `<section class="lj${CAP ? ' is-cap' : ''}" aria-labelledby="lj-h"><canvas tabindex="0" role="application" aria-label="${esc(s.cv)}"></canvas>
    <div class="lj-vig" aria-hidden="true"></div>
    <p class="lj-say" role="status"></p>
    <div class="lj-dark" aria-hidden="true"></div>
    <div class="lj-title"><div class="lj-sg"><h1 id="lj-h">SCP-3008</h1><p>${d.lead}</p><div class="lj-b">${back ? `<button type="button" class="lj-on">${d.on}</button>` : ''}<button type="button" class="lj-go">${d.go}</button></div></div><button type="button" class="lj-read">${s.read}</button></div>
    <div class="lj-over" hidden></div></section>`
}

const ours = (t: Text): Text => (CAP ? { en: t.en + DOURS.en, 'pt-BR': t['pt-BR'] + DOURS['pt-BR'] } : t)
export const view = () => {
  setHere(...(CAP ? [...DHERE, ...HERE.slice(1, 2), ...HERE.slice(3, 4)] : HERE))
  return scpPage({
    id: '3008',
    trial: true,
    body,
    mount,
    scene: A.scene,
    file: {
      about: [
        x('From outside, an ordinary furniture shop. Whoever goes in through the main door and loses sight of it may end up in another shop, which has no end anyone has found.', 'Por fora, uma loja de móveis comum. Quem entra pela porta da frente e perde ela de vista pode ir parar em outra loja, que não tem fim, até onde se sabe.'),
        x('The lights keep shop hours. By day the staff, too tall or too short and without faces, ignore everybody. At night they attack, saying politely that the store is closed.', 'As luzes seguem o horário da loja. De dia os funcionários, altos demais ou baixos demais e sem rosto, ignoram todo mundo. À noite atacam, dizendo com educação que a loja está fechada.'),
        x('People live inside, in walled towns named after the sign above them. A diary tells of the restaurant that refills itself, the telephones that talk nonsense, the holes in the walls, and what happens when the remains of the staff are left near a town.', 'Tem gente morando lá dentro, em vilas muradas com o nome da placa que está em cima. Um diário fala do restaurante que se enche sozinho, dos telefones que falam coisas sem sentido, dos buracos nos muros e do que acontece quando restos dos funcionários ficam perto de uma vila.'),
        x('Exits exist, but they do not stay in one place. Fourteen people have got out since the containment began.', 'Existem saídas, mas elas não ficam num lugar só. Catorze pessoas saíram desde que a contenção começou.'),
      ],
      contain: [
        x('The Foundation bought the land around the shop, built a site there and moved the roads away.', 'A Fundação comprou o terreno em volta da loja, montou um Sítio ali e desviou as estradas.'),
        x('The entrance is watched all the time. Whoever comes out is held, questioned and given an amnestic.', 'A entrada é vigiada o tempo todo. Quem sai é detido, interrogado e recebe um amnéstico.'),
      ],
    },
    ours: ours(x('Your three days, the lamp, the room with three walls, W. and the notebook, Nair, Rui, Yara and Caio, the staff who fold like cardboard, the door that fades when you look away and waking up at the same dusk are SCPVerse creations. So are the badge with no name, the shirt that changes colour and turning into one of the staff when they catch you a third time: the file does not say where the staff come from. The persimmon and green shop is ours too: no real store, brand or uniform is shown.', 'Os seus três dias, a luminária, o quarto de três paredes, W. e o caderno, Nair, Rui, Yara e Caio, os funcionários que dobram feito papelão, a porta que some quando você olha para o lado e acordar no mesmo fim de tarde são criação do SCPVerse. O crachá sem nome, a camisa que muda de cor e virar funcionário na terceira vez em que pegam você também são nossos: a ficha não diz de onde os funcionários vêm. A loja caqui e verde também é nossa: nenhuma loja, marca ou uniforme de verdade aparece aqui.')),
  })
}
