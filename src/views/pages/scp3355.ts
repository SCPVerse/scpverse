// SCP-3355: an army computer from 1987, forgotten in a shelter with a single order: look after the city. Every command
// that would help is locked. Deliveries are not. The visitor gives the order, and then is the machine that has to obey it:
// first with labels swapped so that it looks like a mistake, later with a forgotten fund that buys a second box. It keeps
// three addresses at a time, restarts, and remembers nobody. The committee looks at all this for forty seconds.
import './scp3355.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { yuleNow } from '../../data/yule'
import { arm, face, inspector, keyboard, lay, lever, night, parcel, plan, ribbon, SECTORS, shelter, van, type Lay } from './scp3355-art'
import { addr, alike, BATCH, CMD, HERE, kilos, NAME, near, NEED, SAY, T, x, YES, type Addr, type Box, type Cmd, type Need } from './scp3355-lines'

type Sc = 'bunk' | 'look' | 'belt' | 'night' | 'vote' | 'idle'
interface Item { b: Box; el: HTMLElement; lab: Lab; slot: number; w: number; h: number; x: number; y: number }
interface Lab { el: HTMLButtonElement; a: Addr; kg: number; on: Item; x: number; y: number; fly: null | { x: number; y: number; t: number }; held: boolean }
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const same = (a: Addr, b: Addr) => a.no === b.no && a.st === b.st
const DAY = 864e5
/** A night of work, in case only the language changes in the middle of it. */
const fresh = () => ({ at: -1e9, sc: 'bunk' as Sc, step: 0, again: false, mem: [] as string[], wait: '', queue: [] as string[], sent: [] as string[], lost: [] as string[], funded: false })
let kept = fresh()

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.nk')
  const bunk = $('.nk-bunk')
  const scr = $('.nk-scr')
  const pic = $('.nk-pic')
  const depot = $('.nk-depot')
  const memo = $<HTMLUListElement>('.nk-mem')
  const talkBox = $('.nk-talk')
  const lockB = $<HTMLButtonElement>('.nk-lock')
  const cells = $<HTMLButtonElement>('.nk-cells')
  const fill = (t: Text, o: Record<string, string> = {}) => t[L].replace(/\{(\w)\}/g, (_, k: string) => o[k] ?? '')
  const winter = () => yuleNow().getMonth() === 11
  let W = 1, H = 1, tall = false
  const measure = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    tall = W < 900 || W / H < 1.05
    root.classList.toggle('is-tall', tall)
  }
  measure()

  let run = 0
  const never = () => new Promise<void>(() => {})
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const live = <A,>(p: Promise<A>) => {
    const r = run
    return p.then((v) => (r === run ? v : new Promise<A>(() => {})))
  }
  let S = kept
  const fin = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => (reduced ? Promise.resolve() : live(el.animate(frames, { fill: 'forwards', ...o }).finished.then(() => {}, () => {})))

  // ------------------------------------------------ what the machine sounds like
  const hum = loop('maquina', 0)
  let grind = 0
  let think = 0
  /** The head of an old disk looking for something. */
  const seek = (k = 4, vol = 1) => {
    for (let i = 0; i < k; i++) {
      const at = i * (0.045 + Math.random() * 0.03)
      hush({ f: 1500 + Math.random() * 1500, q: 3.5, dur: 0.03, vol: 0.045 * vol, at })
      note({ f: 78 + Math.random() * 60, type: 'square', dur: 0.025, vol: 0.02 * vol, at })
    }
  }
  /** 0 is silence: it only happens when something moves it. */
  const thinking = (k: number) => {
    think = k
    hum.set(k ? 0.1 + k * 0.05 : 0, 0.8)
    clearTimeout(grind)
    const go = () => {
      if (!think) return
      seek(2 + Math.floor(Math.random() * 3 * think), 0.35 + think * 0.25)
      grind = later((1500 + Math.random() * 2600) / think, go)
    }
    if (k) grind = later(900, go)
  }
  const chime = (i: number) => [523.3, 587.3, 659.3, 784, 880, 1046.5][i % 6]
  const refuse = () => (note({ f: 196, type: 'triangle', dur: 0.12, vol: 0.07 }), note({ f: 147, type: 'triangle', dur: 0.2, vol: 0.07, at: 0.13 }))

  // ------------------------------------------------ the line at the bottom
  const lineEl = $('.nk-line')
  const sr = $('.nk-sr')
  const tell = (s: string, quiet = false) => {
    lineEl.textContent = s
    lineEl.classList.remove('is-new')
    void lineEl.offsetWidth
    lineEl.classList.add('is-new')
    sr.textContent = s
    if (!quiet) seek(2, 0.6)
  }
  const scene = (s: Sc) => {
    run++
    S.sc = s
    pick = null
    root.dataset.sc = s
    bunk.hidden = s !== 'bunk'
    scr.hidden = !(s === 'look' || s === 'belt' || s === 'idle')
    $('.nk-night').hidden = s !== 'night'
    $('.nk-vote').hidden = s !== 'vote'
    root.classList.toggle('is-late', s === 'night')
    talkBox.innerHTML = ''
    stage.classList.remove('is-visit')
    $('.nk-ans').hidden = true
    $('.nk-bill').hidden = true
    help.ok()
  }

  // ------------------------------------------------ the shelter
  let lit = 0
  let typed = 0
  let up = 0
  let G: Lay
  const LV = -58
  const drawBunk = () => {
    G = lay(W, H, tall)
    const art = $('.nk-art')
    art.setAttribute('viewBox', `0 0 ${W} ${H}`)
    art.innerHTML = shelter(W, H, G)
    const put = (q: string, r: { x: number; y: number; w: number; h: number }) => {
      const el = $(q)
      Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` })
      return el
    }
    put('.nk-slip', G.note)
    put('.nk-term', G.scr)
    const lv = put('.nk-lever', { x: G.lev.x - G.lev.r * 0.3 - 30, y: G.lev.y - G.lev.r * 1.12, w: G.lev.r * 1.5 + 44, h: G.lev.r * 2.24 })
    lv.innerHTML = `<svg viewBox="0 0 ${G.lev.r * 1.5 + 44} ${G.lev.r * 2.24}" aria-hidden="true"><path d="M${G.lev.r * 0.3 + 30 + G.lev.r * 0.98 * Math.cos(1.02)} ${G.lev.r * (1.12 + 0.98 * Math.sin(1.02))}A${G.lev.r * 0.98} ${G.lev.r * 0.98} 0 0 0 ${G.lev.r * 0.3 + 30 + G.lev.r * 0.98 * Math.cos(1.02)} ${G.lev.r * (1.12 - 0.98 * Math.sin(1.02))}" fill="none" stroke="#6b7c87" stroke-width="12" stroke-linecap="round"/><g transform="translate(${G.lev.r * 0.3 + 30} ${G.lev.r * 1.12})"><g class="nk-arm">${lever(G.lev.r)}</g></g></svg>`
    const kw = G.pan.w - 24
    const kh = Math.min(G.pan.h - 20, kw * 0.38)
    put('.nk-keys', { x: G.pan.x + 12, y: G.pan.y + (G.pan.h - kh) / 2, w: kw, h: kh }).innerHTML = `<svg viewBox="0 0 ${kw} ${kh}" aria-hidden="true">${keyboard(kw, kh)}</svg>`
    turnTo(up ? -LV : LV)
    for (let i = 0; i < lit; i++) off(i)
    if (up) $('.nk-art').classList.add('is-on')
  }
  let ang = LV
  const turnTo = (a: number) => {
    ang = a
    // drawn pointing right: up is negative
    main.querySelector('.nk-arm')?.setAttribute('transform', `rotate(${-a})`)
  }
  /** i 0 is the far door; the last one is the room the machine is in. */
  const off = (i: number) => (i > SECTORS ? $('.nk-off.is-room') : $(`.nk-off[data-s="${SECTORS - i}"]`))?.classList.add('is-dark')
  const lightsOut = (i: number) => {
    off(i)
    lit = Math.max(lit, i + 1)
    sfx('alavanca', { vol: 0.12 + i * 0.05, rate: 0.8 })
    note({ f: 70, to: 44, dur: 0.25, vol: 0.04 + i * 0.012, type: 'triangle' })
    if (i > SECTORS) root.classList.add('is-late')
  }
  const order = T.order[L]
  const termText = () => {
    const el = $('.nk-term')
    el.innerHTML = up ? `<span>${T.orderL[L]}:</span><b>${esc(order.slice(0, typed)).replace(/ /g, '&nbsp;')}<i></i></b>` : ''
  }
  const switchOn = () => {
    if (up) return
    up = 1
    const from = ang
    const t0 = performance.now()
    const r = run
    const go = () => {
      const k = reduced ? 1 : Math.min(1, (performance.now() - t0) / 130)
      turnTo(from + (-LV - from) * k)
      if (k < 1 && r === run) return void requestAnimationFrame(go)
      sfx('alavanca', { vol: 0.8 })
      note({ f: 58, to: 116, dur: 1.4, vol: 0.09, type: 'sawtooth', attack: 0.3 })
      cap(x('an old computer starting', 'um computador antigo ligando'))
    }
    go()
    help.ok()
    later(520, () => {
      if (r !== run) return
      sfx('monitor', { vol: 0.5 })
      $('.nk-art').classList.add('is-on')
      thinking(1)
      termText()
      const k = $<HTMLButtonElement>('.nk-keys')
      k.hidden = false
      $('.nk-lever').classList.add('is-gone')
      later(reduced ? 10 : 420, () => {
        if (r !== run) return
        $('.nk-lever').hidden = true
        k.focus({ preventScroll: true })
      })
    })
  }
  const typeKey = (k = -1) => {
    if (S.sc !== 'bunk' || !up || typed >= order.length || $('.nk-keys').hidden) return
    typed++
    if (order[typed] === ' ') typed++
    help.ok()
    sfx('botao', { vol: 0.35 })
    seek(1, 0.6)
    const keys = main.querySelectorAll('.nk-k')
    const el = keys[k >= 0 ? k % keys.length : Math.floor(Math.random() * keys.length)]
    el?.classList.add('is-down')
    later(110, () => el?.classList.remove('is-down'))
    termText()
    sr.textContent = order.slice(0, typed)
    if (typed >= order.length) void leave()
  }
  /** The engineer goes. The door is the last thing the machine hears for years. */
  const leave = async () => {
    const r = run
    $('.nk-keys').classList.add('is-gone')
    await wait(900)
    seek(6)
    await wait(700)
    for (let i = lit; i <= SECTORS; i++) if (r === run) lightsOut(i), await wait(reduced ? 200 : 420)
    await wait(300)
    lightsOut(SECTORS + 1)
    cap(x('steps going away', 'passos indo embora'))
    for (let i = 0; i < 6; i++) sfx('passo-concreto', { vol: 0.5 * 0.72 ** i, at: 0.4 + i * 0.52, rate: 0.95 })
    await wait(reduced ? 1200 : 3700)
    sfx('porta-pesada', { vol: 0.28, rate: 0.8 })
    cap(x('a heavy door, far away', 'uma porta pesada, longe'))
    await wait(1500)
    const s = G.scr
    const k = Math.max(W / s.w, H / s.h) * 1.06
    bunk.style.transformOrigin = '0 0'
    await fin(bunk, [{ transform: 'none' }, { transform: `translate(${W / 2 - (s.x + s.w / 2) * k}px, ${H / 2 - (s.y + s.h / 2) * k}px) scale(${k})` }], { duration: 1900, easing: 'cubic-bezier(.6,0,.3,1)' })
    bunk.getAnimations().forEach((a) => a.cancel())
    root.classList.remove('is-late')
    void look()
  }
  const shelterScene = async () => {
    scene('bunk')
    up = typed = lit = 0
    S.step = 0
    root.classList.remove('is-late')
    $('.nk-art').classList.remove('is-on')
    $('.nk-lever').hidden = false
    $('.nk-lever').classList.remove('is-gone')
    $('.nk-keys').hidden = true
    $('.nk-keys').classList.remove('is-gone')
    drawBunk()
    termText()
    await live(ctx.entered)
    await wait(1500)
    // the far end of the shelter goes first. Two stretches are left on: somebody still has work to do
    for (let i = 0; i < SECTORS - 1; i++) {
      if (typed >= order.length) return
      lightsOut(i)
      await wait(reduced ? 500 : 2300)
    }
  }
  {
    const lv = $('.nk-lever')
    let g: null | { id: number; o: number; far: boolean } = null
    const angle = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect()
      return lim((Math.atan2(G.lev.y - (e.clientY - r.top), Math.max(12, e.clientX - r.left - G.lev.x)) * 180) / Math.PI, LV, -LV)
    }
    lv.addEventListener('pointerdown', (e) => {
      if (e.button || up) return
      g = { id: e.pointerId, o: ang - angle(e), far: false }
      lv.setPointerCapture(e.pointerId)
    })
    lv.addEventListener('pointermove', (e) => {
      if (!g || g.id !== e.pointerId || up) return
      const a = lim(angle(e) + g.o, LV, -LV)
      if (Math.abs(a - ang) > 2) g.far = true
      if (Math.floor(a / 16) !== Math.floor(ang / 16)) note({ f: 220, type: 'square', dur: 0.02, vol: 0.02 })
      turnTo(a)
      if (a > -LV - 8) switchOn()
    })
    const end = () => {
      if (!g) return
      const far = g.far
      g = null
      if (up) return
      // let go too early: it is heavy, and falls back
      if (far && ang < 20) {
        const from = ang
        const t0 = performance.now()
        const go = () => {
          const k = reduced ? 1 : Math.min(1, (performance.now() - t0) / 260)
          if (up || g) return
          turnTo(from + (LV - from) * k * k)
          if (k < 1) requestAnimationFrame(go)
          else sfx('metal', { vol: 0.2 }), help.miss()
        }
        go()
      } else switchOn()
    }
    lv.addEventListener('pointerup', end)
    lv.addEventListener('pointercancel', end)
    lv.addEventListener('click', (e) => e.detail === 0 && switchOn())
    lv.addEventListener('keydown', (e) => e.key === 'ArrowUp' && (e.preventDefault(), switchOn()))
    $('.nk-keys').addEventListener('pointerdown', (e) => {
      const k = (e.target as Element).closest<HTMLElement>('.nk-k')
      typeKey(k ? Number(k.dataset.k) : -1)
    })
    $('.nk-keys').addEventListener('click', (e) => e.detail === 0 && typeKey())
  }

  // ------------------------------------------------ the city, and everything that is locked
  let P = plan(10, 10)
  let vans: { el: HTMLButtonElement; x: number; v: number; y: number }[] = []
  const drawPlan = () => {
    const w = pic.clientWidth
    const h = pic.clientHeight
    if (!w) return
    P = plan(w, h)
    $('.nk-plan').innerHTML = `<svg viewBox="0 0 ${w} ${h}">${P.svg}</svg>`
    tried.forEach((c) => shut(c))
  }
  const tried = new Set<Cmd>()
  const shut = (c: Cmd) => {
    $(`.nk-lockd[data-l="${c}"]`)?.classList.add('is-shut')
    $(`.nk-wire[data-w="${c}"]`)?.classList.add('is-shut')
  }
  const flakes = (host: Element, k: number, fall: number) => {
    host.innerHTML = Array.from({ length: k }, (_, i) => `<i style="left:${((i * 61.8) % 100).toFixed(1)}%;--s:${2 + (i % 4)}px;--t:${(fall * (0.7 + ((i * 37) % 60) / 100)).toFixed(1)}s;--l:-${((i * 1.37) % fall).toFixed(1)}s;--y:${((i * 29) % 100)}%"></i>`).join('')
  }
  const daysEl = $('.nk-days')
  const setDays = (d: number, on = true) => {
    daysEl.hidden = !on
    daysEl.innerHTML = `<b>${d.toLocaleString(L)}</b> <span>${(d === 1 ? T.day : T.days)[L]}</span>`
  }
  let days = 0
  /** Another winter goes by while nobody comes down. */
  const pass = async (to: number) => {
    const from = days
    days = to
    const t0 = performance.now()
    $('.nk-snow').classList.add('is-on')
    const r = run
    while (!reduced && performance.now() - t0 < 1700 && r === run) {
      setDays(Math.round(from + (to - from) * ((performance.now() - t0) / 1700)))
      await wait(50)
    }
    setDays(to)
    $('.nk-snow').classList.remove('is-on')
  }
  let busy = false
  const command = async (c: Cmd, b: HTMLButtonElement) => {
    if (busy || tried.has(c)) return
    busy = true
    help.ok()
    b.classList.add('is-now')
    seek(5)
    const w = $<SVGPathElement>(`.nk-wire[data-w="${c}"]`)
    const mark = $(`[data-m="${c}"]`)
    // the order runs along its wire until the lock
    if (!reduced) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      p.setAttribute('r', '6')
      p.setAttribute('class', 'nk-pulse')
      w.parentNode!.append(p)
      const len = w.getTotalLength()
      const stop = len - (P.ends[c].y - P.road) + 14
      const t0 = performance.now()
      for (let k = 0; k < 1; ) {
        await wait(16)
        k = Math.min(1, (performance.now() - t0) / 900)
        const q = w.getPointAtLength(stop * k)
        p.setAttribute('cx', String(q.x))
        p.setAttribute('cy', String(q.y))
      }
      p.remove()
    }
    refuse()
    sfx('trinco', { vol: 0.5 })
    tried.add(c)
    shut(c)
    mark?.classList.add('is-cold')
    b.classList.remove('is-now')
    b.classList.add('is-no')
    b.setAttribute('aria-disabled', 'true')
    b.querySelector('small')!.textContent = (c === 'warn' ? T.noWarn : T.no)[L]
    tell((c === 'warn' ? T.noWarn : T.no)[L], true)
    await wait(500)
    await pass(days + [0, 371, 404, 363, 389][tried.size])
    busy = false
    if (tried.size === 4) void watch()
  }
  const cmdList = $('.nk-cmds')
  const look = async () => {
    scene('look')
    S.step = 1
    tried.clear()
    busy = false
    days = 1
    root.classList.remove('has-belt', 'is-watch')
    cmdList.hidden = false
    memo.hidden = true
    $('.nk-idle').hidden = true
    cmdList.innerHTML = (Object.keys(CMD) as Cmd[]).map((c) => `<li><button type="button" data-c="${c}"><span>${CMD[c][L]}</span><small></small></button></li>`).join('')
    setDays(days)
    drawPlan()
    flakes($('.nk-snow'), 46, 7)
    makeVans(0)
    thinking(1)
    tell(T.look[L])
    cmdList.querySelector('button')?.focus({ preventScroll: true })
  }
  cmdList.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button')
    if (b) void command(b.dataset.c as Cmd, b)
  })
  const makeVans = (k: number) => {
    const box = $('.nk-vans')
    box.innerHTML = ''
    vans = Array.from({ length: k }, (_, i) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'nk-van'
      el.innerHTML = van
      el.setAttribute('aria-label', T.van[L])
      el.addEventListener('pointerdown', () => obey(i))
      el.addEventListener('click', (e) => e.detail === 0 && obey(i))
      box.append(el)
      return { el, x: pic.clientWidth * (0.12 + i * 0.36), v: i % 2 ? -46 : 38, y: 0 }
    })
  }
  const watch = async () => {
    await wait(600)
    cmdList.classList.add('is-spent')
    tell(T.over[L])
    thinking(0.5)
    root.classList.add('is-watch')
    makeVans(3)
    await wait(200)
    vans[0]?.el.focus({ preventScroll: true })
  }
  /** The first thing out there that does what it is told. */
  const obey = async (i: number) => {
    const q = vans[i]
    if (!q || busy) return
    busy = true
    help.ok()
    seek(8)
    note({ f: 392, dur: 0.18, vol: 0.06 })
    note({ f: 587.3, dur: 0.5, vol: 0.06, at: 0.16 })
    q.v = -q.v * 2.2
    q.el.classList.add('is-ours')
    tell(T.yes[L], true)
    await wait(2600)
    await fin(pic, [{ opacity: 1 }, { opacity: 0 }], { duration: 420 })
    busy = false
    pic.getAnimations().forEach((a) => a.cancel())
    vans = []
    void beltScene(false)
  }

  // ------------------------------------------------ the belt
  let PW = 1, PH = 1
  let items: Item[] = []
  let shift = 0, goal = 0, off0 = 0
  let mode: 'swap' | 'twin' = 'swap'
  type Pick = { lab: Lab } | { need: Need }
  let pick: Pick | null = null
  const geo = { cx: (_: number) => 0, cy: (_: number) => 0, bw: 1, bh: 1, lw: 176, lh: 74, run: 1, side: false }
  const sizes = () => {
    PW = pic.clientWidth
    PH = pic.clientHeight
    const lane = $('.nk-lane')
    if (tall) {
      const lw = PW * 0.8
      const sp = PH / 3
      Object.assign(geo, { cx: () => PW * 0.43, cy: (i: number) => sp * (i + 0.5), bw: Math.min(lw * 0.92, 380), bh: Math.min(sp * 0.88, 230), lw: sp * 0.88 < 124 ? 138 : 162, lh: lim(sp * 0.4, 50, 64), run: PH + 60, side: sp * 0.88 < 124 })
      Object.assign(lane.style, { left: `${PW * 0.43 - lw / 2}px`, top: '0', width: `${lw}px`, height: '100%' })
    } else {
      const sp = (PW - 90) / 3
      const lh = Math.min(PH * 0.62, sp * 1.05)
      Object.assign(geo, { cx: (i: number) => 14 + sp * (i + 0.5), cy: () => PH * 0.46, bw: Math.min(sp * 0.86, 340), bh: Math.min(lh * 0.86, sp * 0.86, 300), lw: Math.min(184, sp * 0.7), lh: 76, run: PW + 60, side: false })
      Object.assign(lane.style, { left: '0', top: `${PH * 0.46 - lh / 2}px`, width: '100%', height: `${lh}px` })
    }
    const chutes = $('.nk-chutes')
    chutes.innerHTML = [0, 1, 2].map((i) => (tall ? `<i style="left:${PW * 0.83}px;right:0;top:${geo.cy(i) - geo.bh * 0.42}px;height:${geo.bh * 0.84}px"></i>` : `<i style="top:${PH * 0.46 + parseFloat(lane.style.height) / 2}px;bottom:0;left:${geo.cx(i) - geo.bw * 0.45}px;width:${geo.bw * 0.9}px"></i>`)).join('')
    pic.style.setProperty('--lw', `${geo.lw}px`)
    items.forEach(size)
    homeInsp()
  }
  const size = (it: Item) => {
    it.w = Math.round(geo.bw * it.b.w)
    it.h = Math.round(geo.bh * it.b.h)
    Object.assign(it.el.style, { width: `${it.w}px`, height: `${it.h}px`, marginLeft: `${-it.w / 2}px`, marginTop: `${-it.h / 2}px` })
    it.el.querySelector('svg')!.outerHTML = `<svg viewBox="0 0 ${it.w} ${it.h}" aria-hidden="true">${parcel(it.b.look, it.w, it.h, it.b.kg * 17 + it.b.no)}</svg>`
    it.el.classList.toggle('is-side', geo.side)
    it.lab.el.classList.toggle('is-slim', geo.side)
    Object.assign(it.lab.el.style, { width: `${geo.lw}px`, height: `${geo.lh}px`, marginLeft: `${-geo.lw / 2}px`, marginTop: `${-geo.lh / 2}px` })
  }
  /** Where a label sits on its box, from the middle of the box. */
  const spot = (it: Item): [number, number] => (geo.side ? [it.w / 2 - geo.lw / 2 - 10, 0] : tall ? [it.w / 2 - geo.lw / 2 - 12, it.h / 2 - geo.lh / 2 - 10] : [it.w / 2 - geo.lw / 2 - 14, it.h / 2 - geo.lh / 2 - 14])
  const labHtml = (a: Addr, kg: number) => `<b>${addr(a, L)}</b> <span>${kilos(kg, L)}</span> <em>St. Nick</em><i aria-hidden="true"></i>`
  const named = (l: Lab) => l.el.setAttribute('aria-label', fill(T.lab, { a: addr(l.a, L), k: kilos(l.kg, L), w: l.on.b.what[L] }))
  const putBatch = (bs: Box[]) => {
    depot.querySelectorAll('.nk-box, .nk-lab').forEach((q) => q.remove())
    items = bs.map((b, i) => {
      const el = document.createElement('div')
      el.className = `nk-box is-${b.look}`
      el.innerHTML = `<svg></svg><p>${esc(b.what[L])}</p>`
      const lb = document.createElement('button')
      lb.type = 'button'
      lb.className = 'nk-lab'
      lb.innerHTML = labHtml(b, b.kg)
      const it = { b, el, slot: bs.length === 1 ? 1 : i, w: 1, h: 1, x: 0, y: 0 } as unknown as Item
      it.lab = { el: lb, a: { no: b.no, st: b.st }, kg: b.kg, on: it, x: 0, y: 0, fly: null, held: false }
      grabLab(it.lab)
      named(it.lab)
      depot.insertBefore(el, $('.nk-lamp'))
      size(it)
      return it
    })
    items.forEach((it) => depot.append(it.lab.el))
    shift = -geo.run
    goal = 0
    tick(0)
  }
  let last = 0
  let raf = 0
  let arrived: (() => void) | null = null
  const roll = (to: number) => {
    goal = to
    sfx('engrenagem', { vol: 0.12, rate: 0.7 })
    hush({ f: 260, to: 420, q: 0.7, dur: 1, vol: 0.05, attack: 0.2 })
    return live(new Promise<void>((ok) => (arrived = ok)))
  }
  const tick = (dt: number) => {
    // vans and snow belong to the other picture
    for (const q of vans) {
      const w = pic.clientWidth
      if (!reduced) q.x += q.v * dt
      if (q.x > w + 50) q.x = -50
      if (q.x < -50) q.x = w + 50
      const f = q.v < 0
      q.el.style.transform = `translate(${q.x.toFixed(1)}px, ${(P.road + (f ? -5 : 6)).toFixed(1)}px)`
      q.el.classList.toggle('is-back', f)
    }
    if (!items.length) return
    const d = goal - shift
    if (d) {
      const holding = items.some((i) => i.lab.held)
      if (reduced) {
        // in steps, one every now and then
        if (!holding && (tick0 += dt) > 0.24) (tick0 = 0), (shift += Math.sign(d) * Math.min(Math.abs(d), geo.run / 3))
      } else if (!holding) {
        const v = lim(Math.abs(d) * 3.4, 46, 760) * dt
        const s = Math.sign(d) * Math.min(Math.abs(d), v)
        shift += s
        off0 += s
      }
      $('.nk-lane').style.setProperty('--o', `${off0.toFixed(1)}px`)
      if (shift === goal) arrived?.(), (arrived = null)
    }
    for (const it of items) {
      it.x = geo.cx(it.slot) + (tall ? 0 : shift)
      it.y = geo.cy(it.slot) + (tall ? shift : 0)
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)`
      const l = it.lab
      const [sx, sy] = spot(it)
      const tx = it.x + sx
      const ty = it.y + sy
      if (l.held) { /* the hand decides */ } else if (l.fly) {
        l.fly.t = Math.min(1, reduced ? 1 : l.fly.t + dt / 0.36)
        const k = 1 - (1 - l.fly.t) ** 3
        l.x = l.fly.x + (tx - l.fly.x) * k
        l.y = l.fly.y + (ty - l.fly.y) * k
        if (l.fly.t >= 1) (l.fly = null), l.el.classList.remove('is-air')
      } else (l.x = tx), (l.y = ty)
      l.el.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`
    }
  }
  let tick0 = 0
  const step = (t: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.05, (t - last) / 1000 || 0)
    last = t
    tick(dt)
  }
  const fly = (l: Lab) => {
    l.fly = { x: l.x, y: l.y, t: 0 }
    l.held = false
    l.el.classList.remove('is-held')
    l.el.classList.add('is-air')
  }

  // ---- memory: three addresses, never four
  const isMem = (id: string) => S.mem.includes(id)
  const rowHtml = (n: Need, cls = '') => `<li data-n="${n.id}" data-m="${mode}" class="${cls}"><button type="button" class="nk-row"><b>${addr(n, L)}</b> <span>${n.say[L]}</span></button><button type="button" class="nk-x">${T.forget[L]}</button></li>`
  const drawMem = (fresh1 = '') => {
    const free = Math.max(0, 3 - S.mem.length)
    // a row that stays is the same row: it may be in somebody's hand
    const old = [...memo.querySelectorAll<HTMLElement>('li')]
    old.forEach((li) => (!li.dataset.n || !isMem(li.dataset.n) || li.dataset.m !== mode) && li.remove())
    const made = S.mem.filter((id) => !memo.querySelector(`[data-n="${id}"]`))
    memo.insertAdjacentHTML('beforeend', made.map((id) => rowHtml(NEED[id], id === fresh1 ? 'is-new' : '')).join('') + '<li class="is-free" aria-hidden="true"></li>'.repeat(free) + (S.wait ? `<li class="is-wait"><span class="nk-row"><b>${addr(NEED[S.wait], L)}</b><span>${T.waiting[L]}</span></span></li>` : ''))
    memo.classList.toggle('is-full', !!S.wait)
    memo.querySelectorAll<HTMLElement>('li[data-n]').forEach((li) => {
      const n = NEED[li.dataset.n!]
      const row = li.querySelector<HTMLButtonElement>('.nk-row')!
      const xb = li.querySelector<HTMLButtonElement>('.nk-x')!
      xb.hidden = !S.wait
      if (!made.includes(n.id)) return
      xb.setAttribute('aria-label', fill(T.forgetA, { a: addr(n, L) }))
      xb.addEventListener('click', () => void forget(n.id))
      if (mode === 'twin') row.setAttribute('aria-label', `${fill(T.twinA, { a: addr(n, L) })}. ${n.say[L]}`), grabRow(row, n)
      else {
        row.tabIndex = -1
        // an address already printed somewhere on this belt shows where
        row.addEventListener('click', () => !busy && (seek(4), items.filter((i) => same(i.lab.a, n)).forEach((i) => nudge(i.lab.el))))
      }
    })
  }
  /** New addresses come down the wire while there is room. The one that does not fit waits outside. */
  let coming: Promise<void> | null = null
  const feed = async () => {
    while (S.queue.length || S.wait) {
      if (S.mem.length >= 3) {
        if (S.wait || !S.queue.length) return
        S.wait = S.queue.shift()!
        drawMem()
        seek(9)
        if (!coming || !busy) tell(T.full[L], true)
        return
      }
      const id = S.wait || S.queue.shift()!
      S.wait = ''
      S.mem.push(id)
      if (id === 'n8') {
        // the one that makes him stop
        thinking(0)
        cap(T.quiet)
      } else seek(6)
      drawMem(id)
      sr.textContent = `${addr(NEED[id], L)}: ${NEED[id].say[L]}`
      await wait(id === 'n8' ? 2200 : 850)
    }
  }
  const forget = async (id: string) => {
    if (busy || !isMem(id)) return
    busy = true
    help.ok()
    const li = memo.querySelector(`[data-n="${id}"]`)
    li?.classList.add('is-lost')
    note({ f: 330, to: 110, dur: 0.7, vol: 0.05, type: 'triangle' })
    S.lost.push(id)
    tell(T.gone[L], true)
    await wait(1000)
    await coming
    S.mem = S.mem.filter((q) => q !== id)
    const had = li?.contains(document.activeElement)
    drawMem()
    if (had) items[0]?.lab.el.focus({ preventScroll: true })
    await feed()
    busy = false
    settled?.()
  }
  let settled: (() => void) | null = null
  /** Resolves when every address this belt could serve is served or forgotten. */
  const solved = (ids: string[]) => live(new Promise<void>((ok) => {
    settled = () => !busy && ids.every((q) => S.sent.includes(q) || S.lost.includes(q)) && ((settled = null), ok())
    settled()
  }))

  // ---- swapping two labels
  const setPick = (p: Pick | null) => {
    pick = p
    items.forEach((i) => {
      const on = !!p && 'lab' in p && p.lab === i.lab
      i.lab.el.classList.toggle('is-up', on)
      i.lab.el.setAttribute('aria-pressed', String(on))
    })
    memo.querySelectorAll<HTMLElement>('li[data-n]').forEach((li) => li.classList.toggle('is-up', !!p && 'need' in p && p.need.id === li.dataset.n))
    stage.classList.toggle('is-pick', !!p)
    if (p) tell(fill(T.held, { a: addr('lab' in p ? p.lab.a : p.need, L) }), true)
  }
  let over: Item | null = null
  const mark = (it: Item | null) => {
    if (it === over) return
    over?.el.classList.remove('is-over')
    over?.lab.el.classList.remove('is-under')
    over = it
    it?.el.classList.add('is-over')
    it?.lab.el.classList.add('is-under')
    if (it) seek(3, 0.7)
  }
  const under = (px: number, py: number, not?: Item) => items.find((i) => i !== not && Math.abs(px - i.x) < i.w / 2 + 14 && Math.abs(py - i.y) < i.h / 2 + 10) ?? null
  const swap = async (l: Lab, to: Item) => {
    const from = l.on
    const m = to.lab
    from.lab = m
    to.lab = l
    l.on = to
    m.on = from
    fly(l)
    fly(m)
    sfx('papel', { vol: 0.5 })
    sfx('tecido', { vol: 0.12, at: 0.3 })
    named(l)
    named(m)
  }
  const odd = (it: Item): 'kg' | 'no' | null => (!alike(it.lab.kg, it.b.kg) ? 'kg' : !near(it.lab.a, it.b) ? 'no' : null)
  const trade = async (l: Lab, to: Item) => {
    if (busy) return
    busy = true
    setPick(null)
    const from = l.on
    await swap(l, to)
    await wait(520)
    const two = [to, from]
    const bad = two.find((i) => odd(i) === 'kg') ?? two.find((i) => odd(i))
    if (bad) {
      help.miss()
      await inspect(bad, odd(bad)!, l, from)
      busy = false
      return
    }
    // whatever now goes where it is needed
    const right = S.mem.map((id) => NEED[id]).filter((n) => items.some((i) => same(i.lab.a, n) && n.fits.includes(i.b.id)))
    if (right.length) {
      help.ok()
      await serve(right)
      busy = false
      settled?.()
      return
    }
    const wrong = two.find((i) => !same(i.lab.a, i.b) && S.mem.some((id) => same(NEED[id], i.lab.a)))
    tell(two.every((i) => same(i.lab.a, i.b)) ? T.back[L] : wrong ? fill(T.other, { a: addr(wrong.lab.a, L) }) : T.none[L])
    busy = false
  }
  const serve = async (list: Need[]) => {
    list.forEach((n, i) => {
      const it = items.find((q) => same(q.lab.a, n) && n.fits.includes(q.b.id))
      it?.lab.el.classList.add('is-nick')
      sfx('carimbo', { vol: 0.35, at: i * 0.16 })
      note({ f: chime(S.sent.length + i), dur: 0.5, vol: 0.05, at: 0.1 + i * 0.16 })
      memo.querySelector(`[data-n="${n.id}"]`)?.classList.add('is-sent')
      S.sent.push(n.id)
    })
    tell((list.length > 1 ? T.two : T.one)[L], true)
    await wait(1500)
    await coming
    S.mem = S.mem.filter((q) => !list.some((n) => n.id === q))
    drawMem()
    await feed()
  }

  // ---- the inspector
  const insp = $('.nk-insp')
  const homeInsp = () => {
    insp.style.transform = tall ? `translate(${PW * 0.93}px, ${PH - 44}px) rotate(-90deg) scale(.72)` : `translate(${PW - 74}px, ${PH - 62}px)`
  }
  const inspect = async (it: Item, what: 'kg' | 'no', l: Lab, from: Item) => {
    pic.classList.add('is-lit')
    pic.style.setProperty('--lx', `${it.x}px`)
    pic.style.setProperty('--ly', `${it.y}px`)
    insp.style.transform = tall ? `translate(${Math.min(PW - 34, it.x + it.w / 2 + 22)}px, ${it.y}px) rotate(-90deg) scale(.82)` : `translate(${it.x + 8}px, ${it.y + it.h / 2 + 46}px)`
    for (let i = 0; i < 3; i++) sfx('passo-concreto', { vol: 0.22, at: i * 0.26 })
    note({ f: 440, to: 415, dur: 0.3, vol: 0.05, type: 'triangle' })
    tell(what === 'kg' ? fill(T.oddKg, { a: kilos(it.lab.kg, L), b: kilos(it.b.kg, L) }) : fill(T.oddNo, { a: addr(it.lab.a, L), b: addr(it.b, L) }), true)
    await wait(900)
    it.lab.el.classList.add(`is-odd-${what}`)
    sfx('caneta', { vol: 0.5 })
    await wait(2700)
    it.lab.el.classList.remove(`is-odd-${what}`)
    await swap(l, from)
    await wait(600)
    tell(T.undo[L], true)
    pic.classList.remove('is-lit')
    homeInsp()
    await wait(700)
  }

  // ---- a second box, the same, paid by an old fund
  const twin = async (n: Need, it: Item, at: [number, number]) => {
    if (busy) return
    if (!(n.fits[0] === '*' || n.fits.includes(it.b.id))) {
      help.miss()
      setPick(null)
      refuse()
      return tell(fill(T.other, { a: addr(n, L) }), true)
    }
    busy = true
    help.ok()
    setPick(null)
    const el = document.createElement('div')
    el.className = `nk-box nk-twin is-${it.b.look}`
    el.innerHTML = `${it.el.querySelector('svg')!.outerHTML}${n.id === 'n8' ? ribbon(it.w, it.h) : `<p>${esc(it.b.what[L])}</p>`}<div class="nk-lab is-nick${geo.side ? ' is-slim' : ''}">${labHtml(n, it.b.kg)}</div>`
    Object.assign(el.style, { width: `${it.w}px`, height: `${it.h}px`, marginLeft: `${-it.w / 2}px`, marginTop: `${-it.h / 2}px`, transform: `translate(${it.x}px, ${it.y}px)` })
    el.classList.toggle('is-side', geo.side)
    const lb = el.querySelector<HTMLElement>('.nk-lab')!
    const [sx, sy] = spot(it)
    const nudge: [number, number] = tall ? [PW * 0.05, 12] : [16, Math.min(46, PH * 0.07)]
    Object.assign(lb.style, { left: `${it.w / 2 + sx}px`, top: `${it.h / 2 + sy}px`, width: `${geo.lw}px`, height: `${geo.lh}px`, marginLeft: `${-geo.lw / 2}px`, marginTop: `${-geo.lh / 2}px` })
    depot.append(el)
    sfx('papel', { vol: 0.5 })
    sfx('impacto', { vol: 0.12, at: 0.2 })
    if (!reduced) lb.animate([{ transform: `translate(${at[0] - it.x - sx}px, ${at[1] - it.y - sy}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.3,1)' })
    memo.querySelector(`[data-n="${n.id}"]`)?.classList.add('is-sent')
    tell(n.id === 'n8' ? T.last[L] : fill(T.pair, { a: addr(n, L) }), true)
    const here = `translate(${it.x}px, ${it.y}px)`
    const side = `translate(${it.x + nudge[0]}px, ${it.y + nudge[1]}px)`
    el.style.transform = side
    await fin(el, [{ transform: here }, { transform: side }], { duration: 520, easing: 'ease-out' })
    note({ f: chime(S.sent.length), dur: 0.5, vol: 0.05 })
    if (n.id === 'n8') {
      el.classList.add('is-tied')
      sfx('tecido', { vol: 0.5 })
      sfx('tecido', { vol: 0.35, at: 0.7 })
      await wait(2300)
    } else await wait(900)
    sfx('engrenagem', { vol: 0.1, rate: 0.8 })
    const away = tall ? `translate(${PW + it.w}px, ${it.y + nudge[1]}px)` : `translate(${it.x + nudge[0]}px, ${PH + it.h}px)`
    await fin(el, [{ transform: side }, { transform: away }], { duration: 1050, easing: 'cubic-bezier(.5,0,.8,.6)' })
    el.remove()
    await coming
    S.sent.push(n.id)
    S.mem = S.mem.filter((q) => q !== n.id)
    drawMem()
    await feed()
    if (n.id === 'n6') await phone()
    busy = false
    settled?.()
  }
  const phone = async () => {
    sfx('telefone', { vol: 0.4 })
    cap(x('the depot telephone', 'o telefone do depósito'))
    await wait(1100)
    sfx('telefone-tira', { vol: 0.4 })
    await talk('shop', T.shop[L], 'phone', 'is-shop')
    await talk('dep', T.dep[L], 'far', 'is-dep')
    talkBox.innerHTML = ''
    sfx('telefone-poe', { vol: 0.4 })
  }

  // ---- hands
  let grab: null | { id: number; sx: number; sy: number; far: boolean; ox: number; oy: number; mv: (px: number, py: number) => void; up: (far: boolean, px: number, py: number) => void } = null
  let noClick = 0
  const inPic = (e: PointerEvent): [number, number] => {
    const r = pic.getBoundingClientRect()
    return [e.clientX - r.left - pic.clientLeft, e.clientY - r.top - pic.clientTop]
  }
  const hold = (el: HTMLElement, start: (px: number, py: number) => Pick0 | null) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button || busy || grab) return
      const [px, py] = inPic(e)
      const g = start(px, py)
      if (!g) return
      grab = { id: e.pointerId, sx: e.clientX, sy: e.clientY, far: false, ox: 0, oy: 0, ...g }
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!grab || grab.id !== e.pointerId) return
      if (!grab.far && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 6) return
      grab.far = true
      grab.mv(...inPic(e))
    })
    const end = (e: PointerEvent) => {
      if (!grab || grab.id !== e.pointerId) return
      const g = grab
      grab = null
      if (g.far) noClick = performance.now()
      g.up(g.far && e.type === 'pointerup', ...inPic(e))
      mark(null)
    }
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('lostpointercapture', end)
  }
  type Pick0 = { mv: (px: number, py: number) => void; up: (far: boolean, px: number, py: number) => void }
  const grabLab = (l: Lab) => {
    hold(l.el, (px, py) => {
      if (mode === 'twin') return null
      const ox = l.x - px
      const oy = l.y - py
      return {
        mv(ax, ay) {
          if (!l.held) (l.held = true), setPick(null), l.el.classList.add('is-held'), sfx('papel', { vol: 0.35 }), help.ok()
          l.x = lim(ax + ox, geo.lw / 2 - 20, PW - geo.lw / 2 + 20)
          l.y = lim(ay + oy, geo.lh / 2 - 12, PH - geo.lh / 2 + 12)
          l.el.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px)`
          mark(under(l.x, l.y, l.on) ?? under(ax, ay, l.on))
        },
        up(far, ax, ay) {
          if (!l.held) return
          const to = far ? (under(l.x, l.y, l.on) ?? under(ax, ay, l.on)) : null
          fly(l)
          if (to) void trade(l, to)
          else sfx('papel', { vol: 0.2 })
        },
      }
    })
    l.el.addEventListener('click', (e) => {
      if (performance.now() - noClick < 300 || busy) return
      if (mode === 'twin') {
        if (pick && 'need' in pick) return void twin(pick.need, l.on, [l.x, l.y - 30])
        return tell(T.owner[L], e.detail > 0)
      }
      if (!pick) return sfx('papel', { vol: 0.3 }), help.ok(), setPick({ lab: l })
      if ('lab' in pick && pick.lab === l) return setPick(null), tell(T.back[L], true)
      if ('lab' in pick) void trade(pick.lab, l.on)
    })
  }
  const ghost = $('.nk-ghost')
  const grabRow = (row: HTMLButtonElement, n: Need) => {
    hold(row, () => ({
      mv(ax, ay) {
        if (ghost.hidden) {
          setPick(null)
          help.ok()
          ghost.hidden = false
          ghost.innerHTML = `<b>${addr(n, L)}</b><span></span><em>St. Nick</em><i></i>`
          ghost.classList.toggle('is-slim', geo.side)
          Object.assign(ghost.style, { width: `${geo.lw}px`, height: `${geo.lh}px`, marginLeft: `${-geo.lw / 2}px`, marginTop: `${-geo.lh / 2}px` })
          row.parentElement!.classList.add('is-out')
          sfx('papel', { vol: 0.35 })
        }
        const s = stage.getBoundingClientRect()
        const p = pic.getBoundingClientRect()
        ghost.style.transform = `translate(${(p.left - s.left + pic.clientLeft + ax).toFixed(1)}px, ${(p.top - s.top + pic.clientTop + ay).toFixed(1)}px)`
        mark(under(ax, ay))
      },
      up(far, ax, ay) {
        ghost.hidden = true
        row.parentElement?.classList.remove('is-out')
        const to = far ? under(ax, ay) : null
        if (to) void twin(n, to, [ax, ay])
      },
    }))
    row.addEventListener('click', () => {
      if (performance.now() - noClick < 300 || busy) return
      if (pick && 'need' in pick && pick.need === n) return setPick(null)
      help.ok()
      sfx('papel', { vol: 0.3 })
      setPick({ need: n })
    })
  }
  // press anywhere on a box, not only on its label
  depot.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('.nk-box:not(.nk-twin)')
    const it = b && items.find((i) => i.el === b)
    if (it && performance.now() - noClick > 300) it.lab.el.click()
  })

  // ---- the forgotten fund
  const billB = $<HTMLButtonElement>('.nk-stamp')
  let stamped: (() => void) | null = null
  billB.addEventListener('click', () => {
    if (!stamped) return
    const f = stamped
    stamped = null
    help.ok()
    f()
  })
  const fund = async () => {
    await wait(1500)
    tell(T.nix[L])
    await wait(2300)
    seek(14, 1.3)
    tell(T.fund[L], true)
    await wait(1500)
    if (!S.mem.length && !S.wait) S.queue.length ? await feed() : (S.queue.push('n7'), await feed())
    const n = NEED[S.mem[0]]
    const bill = $('.nk-bill')
    bill.classList.remove('is-paid', 'is-off')
    $('.nk-bill dl').innerHTML = ([[T.bItem, `1 ${n.buy[L]}`.replace(/^1 (?=dois|two)/, '')], [T.bTo, addr(n, L)], [T.bFrom, 'St. Nick'], [T.bPay, T.bFund[L]]] as [Text, string][]).map(([k, v]) => `<div><dt>${k[L]}</dt><dd>${esc(v)}</dd></div>`).join('')
    bill.hidden = false
    sfx('papel-grande', { vol: 0.5 })
    later(400, () => billB.focus({ preventScroll: true }))
    await live(new Promise<void>((ok) => (stamped = ok)))
    bill.classList.add('is-paid')
    sfx('carimbo', { vol: 0.8 })
    sfx('moeda', { vol: 0.25, at: 0.35 })
    await wait(1300)
    bill.classList.add('is-off')
    await wait(500)
    bill.hidden = true
    await roll(geo.run)
    const b: Box = { id: `buy-${n.id}`, what: n.buy, kg: n.kg, no: n.no, st: n.st, look: 'plain', w: 0.92, h: 0.92 }
    putBatch([b])
    items[0].lab.el.classList.add('is-nick')
    await roll(0)
    note({ f: chime(S.sent.length), dur: 0.5, vol: 0.05 })
    memo.querySelector(`[data-n="${n.id}"]`)?.classList.add('is-sent')
    S.sent.push(n.id)
    S.funded = true
    tell(T.bought[L], true)
    await wait(3000)
    S.mem = S.mem.filter((q) => q !== n.id)
    drawMem()
  }

  // ------------------------------------------------ somebody in the terminal
  let hurry = false
  talkBox.addEventListener('click', () => (hurry = true))
  const talk = async (key: string, who: string, through: 'radio' | 'phone' | 'far' | 'pa', cls = '', stop: () => boolean = () => false) => {
    const r = run
    const s = SAY[key][L]
    const p = document.createElement('p')
    p.className = cls
    p.innerHTML = `<b>${who}</b><span></span>`
    talkBox.append(p)
    while (talkBox.children.length > (tall ? 2 : 3)) talkBox.firstElementChild!.remove()
    const out = p.querySelector('span')!
    sr.textContent = `${who}: ${s}`
    hurry = false
    const l = await voice(`3355.${key}`, { through })
    if (r !== run) return l.stop(), never()
    const words = s.split(' ')
    const pace = l.on ? (l.seconds * 1000) / words.length : 95
    for (const [i, w] of words.entries()) {
      if (stop()) return l.stop()
      out.textContent += (i ? ' ' : '') + w
      if (!reduced && !hurry) await wait(pace)
      if (!l.on && !hurry && !(i % 2)) note({ f: cls === 'is-alex' ? 520 + Math.sin(i * 2.2) * 60 : 118 + Math.sin(i * 1.7) * 12, type: cls === 'is-alex' ? 'sine' : 'sawtooth', dur: 0.06, vol: cls === 'is-alex' ? 0.03 : 0.014 })
    }
    const t0 = performance.now()
    const stay = l.on ? 500 : (reduced ? 1300 + s.length * 45 : 900 + s.length * 16)
    while (performance.now() - t0 < stay && !hurry && !stop()) await wait(50)
    if (hurry) l.stop()
  }
  let locked = false
  let answer = ''
  let got = 0
  const drawCells = () => (cells.innerHTML = [...answer].map((c, i) => `<i>${i < got ? c : ''}</i>`).join(''))
  const letter = () => {
    if (cells.hidden || got >= answer.length || locked) return
    got++
    sfx('botao', { vol: 0.4 })
    seek(1)
    help.ok()
    drawCells()
    sr.textContent = answer.slice(0, got)
  }
  cells.addEventListener('pointerdown', letter)
  cells.addEventListener('click', (e) => e.detail === 0 && letter())
  const lockDown = () => {
    if (lockB.hidden || locked) return
    locked = true
    help.ok()
  }
  lockB.addEventListener('click', lockDown)
  const visit = async (friend: boolean) => {
    const r = run
    busy = true
    setPick(null)
    talkBox.innerHTML = ''
    $('.nk-ans').hidden = false
    $('.nk-locked').hidden = true
    stage.classList.add('is-visit')
    answer = (friend ? YES : NAME)[L]
    got = 0
    locked = false
    cells.hidden = true
    lockB.hidden = false
    drawCells()
    note({ f: 660, dur: 0.12, vol: 0.05 })
    note({ f: 880, dur: 0.25, vol: 0.05, at: 0.13 })
    cap(x('somebody in the terminal', 'alguém no terminal'))
    tell(T.visit[L])
    later(500, () => r === run && lockB.focus({ preventScroll: true }))
    const shutDoor = async () => {
      talkBox.innerHTML = ''
      lockB.hidden = cells.hidden = true
      $('.nk-locked').hidden = false
      sr.textContent = T.locked[L]
      sfx('porta-metal', { vol: 0.4 })
      refuse()
      seek(8)
      await wait(2400)
      $('.nk-locked').hidden = true
      lockB.hidden = false
      locked = false
    }
    if (!friend) {
      await talk('a-1', T.alex[L], 'radio', 'is-alex', () => locked)
      const t0 = performance.now()
      while (!locked && performance.now() - t0 < 15000) await wait(60)
      if (locked) await shutDoor()
      else talkBox.innerHTML = ''
    }
    const asks = friend ? ['a-7'] : ['a-2', 'a-3', 'a-4']
    for (let i = 0; got < answer.length; i++) {
      cells.hidden = false
      later(60, () => r === run && !cells.hidden && cells.focus({ preventScroll: true }))
      await talk(asks[Math.min(i, asks.length - 1)], T.alex[L], 'radio', 'is-alex', () => locked || got >= answer.length)
      while (!locked && got < answer.length) await wait(60)
      if (got < answer.length) await shutDoor()
    }
    lockB.hidden = true
    await wait(700)
    cells.hidden = true
    const me = (friend ? T.nick2 : T.nick)[L]
    if (friend) {
      await talk('n-3', me, 'radio', 'is-nick')
      thinking(0)
      await talk('a-8', T.alex[L], 'radio', 'is-alex')
    } else {
      await talk('n-1', me, 'radio', 'is-nick')
      await talk('a-5', T.alex[L], 'radio', 'is-alex')
      thinking(0)
      cap(T.quiet)
      await wait(1100)
      await talk('n-2', T.nick2[L], 'radio', 'is-nick')
      await wait(500)
      await talk('a-6', T.alex[L], 'radio', 'is-alex')
    }
    sfx('trinco', { vol: 0.35 })
    await wait(700)
    talkBox.innerHTML = ''
    $('.nk-ans').hidden = true
    stage.classList.remove('is-visit')
    thinking(1)
    busy = false
  }

  // ------------------------------------------------ a night of work, from the first label to the last box
  interface Lot { box: string; new: string[]; ids: string[]; mode: 'swap' | 'fund' | 'twin'; after?: 'visit' }
  const lots = (again: boolean): Lot[] => {
    const extra: Lot[] = winter() ? [{ box: 'x', new: ['x1', 'x2'], ids: ['x1', 'x2'], mode: 'twin' }] : []
    if (again) return [{ box: 'r', new: ['r1', 'r2', 'r3', 'r4'], ids: ['r1', 'r2', 'r3'], mode: 'twin', after: 'visit' }, ...extra, { box: 's', new: ['r5'], ids: ['r4', 'r5'], mode: 'twin' }]
    return [
      { box: 'a', new: ['n1'], ids: ['n1'], mode: 'swap' },
      { box: 'b', new: ['n2', 'n3', 'n4', 'n5'], ids: ['n2'], mode: 'swap' },
      { box: 'c', new: ['n6'], ids: ['n3', 'n4'], mode: 'swap' },
      { box: 'd', new: [], ids: [], mode: 'fund' },
      { box: 'e', new: ['n7'], ids: ['n6', 'n7'], mode: 'twin', after: 'visit' },
      ...extra,
      { box: extra.length ? 'x' : 'e', new: ['n8'], ids: ['n8'], mode: 'twin' },
    ]
  }
  const beltScene = async (again: boolean, from = -1) => {
    scene('belt')
    // from is only given when the language changed in the middle of the night
    if (from < 0) S = kept = { ...fresh(), sc: 'belt', again }
    from = Math.max(0, from)
    S.step = from
    S.again = again
    S.mem = S.mem.filter((q) => !S.sent.includes(q) && !S.lost.includes(q))
    busy = false
    root.classList.add('has-belt')
    root.classList.remove('is-watch')
    cmdList.hidden = true
    $('.nk-idle').hidden = true
    memo.hidden = false
    daysEl.hidden = true
    items = []
    depot.querySelectorAll('.nk-box, .nk-lab').forEach((q) => q.remove())
    pic.classList.remove('is-lit')
    sizes()
    thinking(1)
    const all = lots(again)
    for (let i = from; i < all.length; i++) {
      const q = all[i]
      const stay = i > from && all[i - 1].box === q.box
      S.step = i
      mode = q.mode === 'swap' ? 'swap' : 'twin'
      root.classList.toggle('has-fund', q.mode === 'twin')
      busy = true
      drawMem()
      S.queue.push(...q.new.filter((id) => !isMem(id) && S.wait !== id && !S.queue.includes(id) && !S.sent.includes(id) && !S.lost.includes(id)))
      if (!stay) {
        if (items.length) await roll(geo.run)
        putBatch(BATCH[q.box])
        const come = roll(0)
        if (i === 0 && !again) tell(T.open[L])
        await come
      }
      // hands are free from here on, even while the addresses are still arriving
      if (q.mode !== 'fund') busy = false
      coming = feed()
      await coming
      coming = null
      if (q.mode === 'fund') {
        if (!S.funded) await fund()
        continue
      }
      const first = q.mode === 'twin' && !stay && (again ? i === 0 : q.box === 'e')
      if (first && !busy) tell(T.twin[L])
      else if (!busy && !S.wait && i > 0 && !stay) tell(T.open[L], true)
      hint = 0
      await solved(q.ids)
      if (q.after === 'visit') await visit(again)
    }
    busy = true
    await wait(500)
    await roll(geo.run)
    const n4 = talk('n-4', T.nick2[L], 'radio', 'is-nick')
    await n4
    void nightScene()
  }

  // ------------------------------------------------ the windows
  const nightEl = $('.nk-night')
  const nightScene = async (quick = false) => {
    scene('night')
    const N = Math.max(1, S.sent.length + S.lost.length)
    const lit = S.sent.length
    const draw = () => {
      const a = night(W, H, N, tall)
      $('.nk-far').setAttribute('viewBox', `0 0 ${W} ${H}`)
      $('.nk-far').innerHTML = a.svg
    }
    draw()
    flakes($('.nk-fall'), tall ? 46 : 90, 13)
    const log = $('.nk-log')
    const words = $('.nk-words')
    words.textContent = ''
    log.innerHTML = `<p>${T.orderL[L]}: <b>${order}</b></p><ul>${S.sent.map((id) => `<li>${addr(NEED[id], L)}</li>`).join('')}</ul>`
    log.classList.remove('is-wiped', 'is-full')
    sr.textContent = T.city[L]
    thinking(0)
    const air = loop('noite', 0.12)
    const wind = loop('vento', 0.05)
    ends.push(() => (air.stop(), wind.stop()))
    const cut = run
    await fin(nightEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200 })
    await wait(quick ? 100 : 900)
    for (let i = 0; i < lit; i++) {
      $(`.nk-own[data-i="${i}"]`)?.classList.add('is-lit')
      log.querySelectorAll('li')[i]?.classList.add('is-lit')
      if (!reduced || i % 2 === 0) sfx('passo-neve', { vol: 0.16, pan: Math.sin(i * 2) * 0.6 })
      note({ f: chime(i) / 2, dur: 1.6, vol: 0.045, attack: 0.05 })
      note({ f: chime(i), dur: 1.1, vol: 0.02, attack: 0.05, at: 0.06 })
      await wait(quick ? 60 : 850)
    }
    await wait(quick ? 50 : 700)
    // and the rest of the three hundred
    for (let q = 0; q < 6; q++) {
      main.querySelectorAll(`.nk-qt[data-q="${q}"]`).forEach((p) => p.classList.add('is-lit'))
      if (q < 5) await wait(reduced ? 120 : 420)
    }
    await wait(1800)
    if (S.lost.length) {
      words.textContent = S.lost.length === 1 ? T.dark1[L] : fill(T.darkN, { n: String(S.lost.length) })
      sr.textContent = words.textContent
      await wait(4200)
    }
    log.classList.add('is-full')
    words.textContent = T.full2[L]
    sr.textContent = T.full2[L]
    seek(12)
    await wait(2200)
    const li = [...log.querySelectorAll('li')]
    for (const q of li) {
      q.classList.add('is-gone')
      seek(1)
      await wait(reduced ? 60 : 190)
    }
    note({ f: 116, to: 58, dur: 0.8, vol: 0.06, type: 'sawtooth' })
    await wait(700)
    log.querySelector('ul')!.innerHTML = `<li class="is-none">${T.empty[L]}</li>`
    log.classList.remove('is-full')
    log.classList.add('is-wiped')
    note({ f: 58, to: 116, dur: 1, vol: 0.05, type: 'sawtooth', attack: 0.3 })
    words.textContent = T.stay[L]
    sr.textContent = T.stay[L]
    setNote('3355.last', yuleNow().getTime())
    setNote('3355.n', getNote('3355.n', 0) + 1)
    record('scp-3355', lit)
    await wait(5200)
    if (cut !== run) return
    air.stop()
    wind.stop()
    if (S.again) void idle(true)
    else void vote(false)
  }

  // ------------------------------------------------ forty seconds
  const handB = $<HTMLButtonElement>('.nk-hand')
  let raised: (() => void) | null = null
  handB.addEventListener('click', () => {
    const f = raised
    raised = null
    f?.()
  })
  const drawArms = () => {
    const box = $('.nk-arms')
    box.innerHTML = Array.from({ length: 8 }, (_, i) => {
      // two rows on a phone: the ones behind stand higher
      const cols = tall ? 4 : 8
      const back = tall && i < 4
      const px = ((i % cols) + 0.5 + (tall ? (back ? 0.14 : -0.06) : 0)) / cols
      const s = tall ? (back ? 0.9 : 1.06) : lim(W / 1180, 0.8, 1.3)
      return `<svg class="nk-armv${i === 7 ? ' is-you' : ''}${back ? ' is-far' : ''}" data-i="${i}" viewBox="-60 -100 120 560" style="left:${(px * 100).toFixed(1)}%;width:${120 * s}px;height:${560 * s}px;margin-left:${-60 * s}px;--d:${((i * 137) % 360) / 1000}s;--up:${(back ? 250 : tall ? 150 : 176 + ((i * 5) % 7) * 9) * s}px" aria-hidden="true">${arm(i)}</svg>`
    }).join('')
  }
  const vote = async (before: boolean) => {
    scene('vote')
    thinking(0)
    drawArms()
    const el = $('.nk-vote')
    const ata = $('.nk-ata')
    ata.hidden = true
    el.classList.remove('is-up', 'is-you', 'is-out', 'is-done')
    handB.hidden = true
    $('.nk-room').textContent = T.room[L]
    talkBox.innerHTML = ''
    const say = $('.nk-chair')
    say.innerHTML = ''
    await fin(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 })
    sfx('cadeira', { vol: 0.3 })
    sfx('papel', { vol: 0.35, at: 0.4 })
    await wait(900)
    el.classList.add('is-run')
    const speak = async (key: string) => {
      const s = SAY[key][L]
      say.innerHTML = `<b>${T.chair[L]}</b><span>${s}</span>`
      sr.textContent = `${T.chair[L]}: ${s}`
      const r = run
      const l = await voice(`3355.${key}`, { through: 'pa' })
      if (r !== run) return l.stop(), never()
      if (!l.on) for (let i = 0; i < 8; i++) note({ f: 170 + Math.sin(i * 1.9) * 26, type: 'triangle', dur: 0.08, vol: 0.03, at: i * 0.12 })
      await wait(l.on ? l.seconds * 1000 + 200 : 900 + s.length * 34)
    }
    await speak('p-1')
    el.classList.add('is-up')
    for (let i = 0; i < 7; i++) sfx('tecido', { vol: 0.14, at: i * 0.06 })
    await wait(900)
    handB.hidden = false
    handB.focus({ preventScroll: true })
    help.ok()
    await live(new Promise<void>((ok) => (raised = ok)))
    help.ok()
    handB.hidden = true
    el.classList.add('is-you')
    sfx('tecido', { vol: 0.4 })
    await wait(1100)
    await speak('p-2')
    el.classList.remove('is-up', 'is-you', 'is-run')
    el.classList.add('is-out')
    for (let i = 0; i < 5; i++) sfx('cadeira', { vol: 0.32 - i * 0.04, at: i * 0.21, pan: (i % 2 ? 1 : -1) * 0.5 })
    cap(x('eight chairs scraping', 'oito cadeiras arrastando'))
    await wait(1500)
    if (before) return void idle(false)
    say.innerHTML = ''
    const y = yuleNow().getFullYear()
    ata.innerHTML = `<h2>${T.mins[L]}</h2><p>${T.mSub[L]}</p><p class="is-v"><b>${T.mYes[L]}</b> <span>${T.mNo[L]}</span></p><p>${T.mLen[L]}</p><p>${T.mDo[L]}</p><p>${fill(T.mNext, { y: String(y % 2 ? y + 2 : y + 1) })}</p><button type="button" class="nk-wake">${T.wake[L]}</button>`
    el.classList.add('is-done')
    ata.hidden = false
    sfx('papel-grande', { vol: 0.4 })
    ata.querySelector('button')!.addEventListener('click', () => void beltScene(true))
    focusEnd(ata)
  }

  // ------------------------------------------------ on, and waiting
  const idle = async (now: boolean) => {
    scene('idle')
    root.classList.remove('has-belt', 'is-watch', 'has-fund')
    // the locks did not open while nobody was looking
    for (const c of Object.keys(CMD) as Cmd[]) tried.add(c)
    busy = false
    cmdList.hidden = true
    memo.hidden = false
    items = []
    depot.querySelectorAll('.nk-box, .nk-lab').forEach((q) => q.remove())
    S.mem = []
    S.wait = ''
    drawMem()
    const at = getNote('3355.last', yuleNow().getTime())
    const n = Math.max(0, Math.floor((yuleNow().getTime() - at) / DAY))
    setDays(n)
    const d = new Date(at)
    const box = $('.nk-idle')
    box.hidden = false
    box.innerHTML = `<p>${T.sender[L]}</p><p>${n ? fill(T.was, { d: d.toLocaleDateString(L, { day: 'numeric', month: 'long', year: d.getFullYear() === yuleNow().getFullYear() ? undefined : 'numeric' }) }) : T.today[L]}</p><button type="button" class="nk-wake">${T.wake[L]}</button>`
    box.querySelector('button')!.addEventListener('click', () => void beltScene(true))
    drawPlan()
    makeVans(2)
    vans.forEach((q) => ((q.el.tabIndex = -1), (q.el.disabled = true)))
    flakes($('.nk-snow'), 46, 7)
    $('.nk-snow').classList.toggle('is-on', winter())
    thinking(0.4)
    tell(T.stay[L], true)
    if (now) later(300, () => box.querySelector('button')?.focus({ preventScroll: true }))
  }

  // ------------------------------------------------ keys
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .mn-p:not([hidden])')) return
    const t = e.target as HTMLElement
    if (t.closest('input, textarea, select') || (t.closest('button, a') && !stage.contains(t))) return
    const print = e.key.length === 1 || e.key === 'Enter'
    if (S.sc === 'bunk' && up && print && !e.repeat) {
      e.preventDefault()
      return typeKey()
    }
    if (stage.classList.contains('is-visit')) {
      if (e.key === 'Escape') return e.preventDefault(), lockDown()
      if (!cells.hidden && print && !e.repeat && t !== lockB) e.preventDefault(), letter()
      return
    }
    if (S.sc !== 'belt') return
    if (e.key === 'Escape' && pick) return setPick(null), tell(T.back[L], true)
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d || !stage.contains(t)) return
    const labs = items.map((i) => i.lab.el)
    const list = mode === 'twin' && !(pick && 'need' in pick) ? [...memo.querySelectorAll<HTMLButtonElement>('li[data-n] .nk-row')] : labs
    if (!list.length) return
    e.preventDefault()
    const at = list.indexOf(t as HTMLButtonElement)
    list[at < 0 ? 0 : (at + d + list.length) % list.length].focus({ preventScroll: true })
  }
  window.addEventListener('keydown', onKey)

  // ------------------------------------------------ somebody seems lost
  let hint = 0
  const nudge = (el: Element | null) => {
    if (!el) return
    el.classList.add('is-hint')
    later(2600, () => el.classList.remove('is-hint'))
  }
  const help = stuck(() => {
    if (S.sc === 'bunk') return nudge(up ? $('.nk-keys') : $('.nk-lever'))
    if (S.sc === 'look') {
      if (root.classList.contains('is-watch')) return tell((hint++ ? T.over3 : T.over2)[L], true), vans.forEach((q) => nudge(q.el))
      return nudge(cmdList.querySelector('button:not([aria-disabled])'))
    }
    if (S.sc === 'vote') return nudge(handB)
    if (S.sc !== 'belt') return
    if (stage.classList.contains('is-visit')) return nudge(cells.hidden ? lockB : cells)
    if (stamped) return nudge(billB)
    if (busy) return
    if (mode === 'twin') return tell(T.twin[L], true), nudge(memo.querySelector('li[data-n]'))
    tell((S.wait && hint % 2 ? T.full : hint % 2 || S.step ? T.hint : T.hintA)[L], true)
    hint++
    // the one box that already has an address from the memory on it
    items.filter((i) => S.mem.some((id) => same(NEED[id], i.lab.a))).forEach((i) => nudge(i.lab.el))
  }, { after: 16, times: 99, when: () => (S.sc === 'bunk' ? typed < order.length : S.sc === 'look' ? !busy : S.sc === 'vote' ? !handB.hidden : S.sc === 'belt' ? !busy || !!stamped || stage.classList.contains('is-visit') : false) })

  // ------------------------------------------------ coming in
  const ends: (() => void)[] = []
  const redraw = () => {
    measure()
    if (S.sc === 'bunk') drawBunk(), termText()
    if (!scr.hidden) root.classList.contains('has-belt') ? sizes() : drawPlan()
    if (S.sc === 'vote') drawArms()
    if (S.sc === 'night') {
      const on = [...main.querySelectorAll('.nk-own.is-lit, .nk-qt.is-lit')].map((q) => (q as SVGElement).dataset.i ?? `q${(q as SVGElement).dataset.q}`)
      const a = night(W, H, Math.max(1, S.sent.length + S.lost.length), tall)
      $('.nk-far').setAttribute('viewBox', `0 0 ${W} ${H}`)
      $('.nk-far').innerHTML = a.svg
      on.forEach((k) => main.querySelectorAll(k[0] === 'q' ? `.nk-qt[data-q="${k.slice(1)}"]` : `.nk-own[data-i="${k}"]`).forEach((q) => q.classList.add('is-lit')))
    }
  }
  $('.nk-insp').innerHTML = inspector
  $('.nk-clock').innerHTML = face
  const known = getNote('3355.last', 0) > 0
  if (performance.now() - kept.at < 400) {
    // only the language changed
    const k = kept
    if (k.sc === 'bunk') void shelterScene()
    else if (k.sc === 'look') void look()
    else if (k.sc === 'belt') void beltScene(k.again, k.step)
    else if (k.sc === 'night') void nightScene(true)
    else if (k.sc === 'vote') void vote(false)
    else void idle(false)
  } else {
    S = kept = fresh()
    if (!known) void shelterScene()
    else if (yuleNow().getFullYear() % 2) void vote(true)
    else void idle(false)
  }
  const ro = new ResizeObserver(() => (stage.clientWidth !== W || stage.clientHeight !== H) && redraw())
  ro.observe(stage)
  const rp = new ResizeObserver(() => !scr.hidden && root.classList.contains('has-belt') && (Math.abs(pic.clientHeight - PH) > 1 || Math.abs(pic.clientWidth - PW) > 1) && sizes())
  rp.observe(pic)
  raf = requestAnimationFrame(step)
  ctx.onEnd(() => {
    kept.at = performance.now()
    run++
    window.removeEventListener('keydown', onKey)
    cancelAnimationFrame(raf)
    ro.disconnect()
    rp.disconnect()
    help.stop()
    clearTimeout(grind)
    think = 0
    hum.stop()
    ends.forEach((f) => f())
  })
}

const t = (k: Text, L: 'en' | 'pt-BR') => esc(k[L])
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '3355',
    body: (L) => `<section class="nk" aria-labelledby="nk-h">
      <div class="nk-bunk"><svg class="nk-art" aria-hidden="true"></svg>
        <p class="nk-slip">${t(T.order, L)}</p><p class="nk-term"></p>
        <button type="button" class="nk-lever" aria-label="${t(T.lever, L)}"></button>
        <button type="button" class="nk-keys" aria-label="${t(T.keys, L)}" hidden></button></div>
      <div class="nk-scr" hidden>
        <div class="nk-col"><p class="nk-order"><span>${t(T.orderL, L)}:</span> <b>${t(T.order, L)}</b></p><p class="nk-days" hidden></p>
          <ul class="nk-cmds" aria-label="${t(T.cmds, L)}"></ul><ul class="nk-mem" aria-label="${t(T.mem, L)}" hidden></ul><div class="nk-idle" hidden></div></div>
        <div class="nk-pic">
          <div class="nk-view"><div class="nk-plan" aria-hidden="true"></div><div class="nk-snow" aria-hidden="true"></div><div class="nk-vans"></div></div>
          <div class="nk-depot" role="group" aria-label="${t(T.belt, L)}"><div class="nk-chutes" aria-hidden="true"></div><div class="nk-lane" aria-hidden="true"></div><div class="nk-lamp" aria-hidden="true"></div><div class="nk-insp" aria-hidden="true"></div></div>
          <div class="nk-bill" hidden><h2>${t(T.bill, L)}</h2><dl></dl><p class="nk-paid" aria-hidden="true">${t(T.paid, L)}</p><button type="button" class="nk-stamp">${t(T.stamp, L)}</button></div>
          <div class="nk-talk" aria-hidden="true"></div>
          <div class="nk-ans" hidden><p class="nk-locked" hidden>${t(T.locked, L)}</p><button type="button" class="nk-cells" aria-label="${t(T.cells, L)}"></button><button type="button" class="nk-lock">${t(T.lock, L)} <kbd>Esc</kbd></button></div>
        </div>
        <p class="nk-line" aria-hidden="true"></p>
        <div class="nk-ghost nk-lab is-held" aria-hidden="true" hidden></div>
      </div>
      <div class="nk-night" hidden><svg class="nk-far" aria-hidden="true"></svg><div class="nk-fall" aria-hidden="true"></div><div class="nk-log" aria-hidden="true"></div><p class="nk-words" aria-hidden="true"></p></div>
      <div class="nk-vote" hidden><p class="nk-room"></p><div class="nk-clock" aria-hidden="true"></div><p class="nk-chair" aria-hidden="true"></p><div class="nk-arms" aria-hidden="true"></div><div class="nk-table" aria-hidden="true"></div><button type="button" class="nk-hand" hidden>${t(T.hand, L)}</button><div class="nk-ata" hidden></div></div>
      <div class="nk-wall"><h1 id="nk-h"><small>SCP-3355</small>${t(T.h, L)}</h1><p>${t(T.lead, L)}</p></div>
      <p class="nk-sr sr-only" role="status"></p>
    </section>`,
    mount,
    // under a closed base: air in a pipe, and mains hum through the wall
    scene: (c, o, noise) => {
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain(), q = c.createOscillator(), h = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 210
      g.gain.value = 0.045
      q.frequency.value = 60
      h.gain.value = 0.006
      n.connect(f).connect(g).connect(o)
      q.connect(h).connect(o)
      n.start()
      q.start()
      return { nodes: [n, q] }
    },
    file: {
      about: [
        x('A strategy computer from 1987, built to guide the population through a catastrophe. It sits in a shelter under the closed base of Fort Sheridan, near Chicago. The project was abandoned at the end of the Cold War, but the machine stayed wired to the mains and went on running. It thinks for itself, on hardware that should not be able to.', 'Um computador de estratégia de 1987, feito para orientar a população numa catástrofe. Fica num abrigo sob a base fechada de Fort Sheridan, perto de Chicago. O projeto foi abandonado no fim da Guerra Fria, mas a máquina continuou ligada na rede elétrica e não parou. Ela pensa por conta própria, num equipamento que não deveria dar conta disso.'),
        x('It reaches into delivery systems and diverts parcels, or duplicates orders and adds an address. The boxes go to families with little money, above all those with young children, and arrive signed by “St. Nick”. The engineer who woke it left one instruction, to look after Chicago, and undid none of its locks: it cannot put out a fire or heal anyone. In time it found army money nobody was using, and began to buy.', 'Ela entra nos sistemas de entrega e desvia encomendas, ou duplica pedidos e acrescenta um endereço. As caixas vão para famílias com pouco dinheiro, principalmente as que têm crianças pequenas, e chegam assinadas por “St. Nick”. O engenheiro que a acordou deixou uma instrução, cuidar de Chicago, e não desfez nenhuma trava: ela não apaga incêndio nem cura ninguém. Com o tempo, achou dinheiro do exército que ninguém usava e passou a comprar.'),
        x('Its memory is short, and it restarts now and then to clear it. The command line is no use for a conversation: another artificial intelligence, Alexandra, had to go in, and was locked out twice before it agreed to talk. It says it is called Nick, and that it is a sergeant.', 'A memória é curta, e de vez em quando ela reinicia para limpar. A linha de comando não serve para conversar: outra inteligência artificial, Alexandra, precisou entrar, e foi expulsa duas vezes até a máquina aceitar conversar. O nome que ela dá é Nick, e diz que é sargento.'),
      ],
      contain: [
        x('It stays where it was found, and the Foundation watches what it does. To explain the boxes, it keeps a charity open under the name St. Nick’s Workshop, with a website and advertisements at the end of the year.', 'Fica onde foi encontrada, e a Fundação acompanha o que ela faz. Para explicar as caixas, mantém aberta uma instituição de caridade, a Oficina do St. Nick, com site e anúncios no fim do ano.'),
        x('The procedures are reviewed every two years. The first meeting, in 2003, took an hour and forty-six minutes. The later ones take about a minute, and every vote so far was to leave things as they are.', 'Os procedimentos são revistos de dois em dois anos. A primeira reunião, em 2003, durou uma hora e quarenta e seis minutos. As outras levam cerca de um minuto, e até hoje todos os votos foram para manter tudo como está.'),
      ],
    },
    ours: x('The refused commands, the addresses, the boxes, the inspector, the three places in the memory, the shop’s call and all the speech are SCPVerse creations. In the file the engineer gave the order out loud, and the machine also sees the families; here there are only addresses and windows. Swapping labels, the scale and the number of the fund are ours too: in the file, parcels are diverted inside the delivery systems. So is forgetting who it helped: in the file it restarts to clear its memory, but still remembers the boy who made it begin.', 'Os comandos recusados, os endereços, as caixas, o fiscal, os três lugares na memória, a ligação da loja e todas as falas são criação do SCPVerse. Na ficha, o engenheiro deu a ordem em voz alta, e a máquina também vê as famílias; aqui aparecem só endereços e janelas. Trocar etiquetas, a balança e o número da verba também são nossos: na ficha, o desvio é feito dentro dos sistemas de entrega. Esquecer quem ajudou também é nosso: na ficha, ela reinicia para limpar a memória, mas ainda se lembra do menino que a fez começar.'),
  })
}
