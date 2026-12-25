// SCP-261: a black machine with no window, in a pink break room. Yen in the slot, any three numbers, and something falls
// that you cannot see until you lift the flap. Every packet opens its own way. Haste, too much money or no power upset the
// machine (scp261-kit.ts); a rest calms it. Ten a day is the rule. The last thing it sells is its own “out of order” sign.
import './scp261.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { AT, coin, fit, GRIP, KEYS, machine, pack, sign, YEN, type Coin } from './scp261-art'
import { choose, PLACES, setQuiet, snd, tierOf, timeline, upset, x, type Act, type Good, type Room } from './scp261-kit'
import { END, NOTE, SAY, T, type Say } from './scp261-lines'
import { LOG } from './scp261-log'
import { OURS } from './scp261-ours'
import { TRICKS, type Trick } from './scp261-tricks'

export const GOODS: Good[] = [...LOG, ...OURS]
const DISH: Coin[] = ['1', '10', '100', '500', '1000', 'string', 'other']
const TONE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319]
const HERE = [
  x('Put yen in the slot, press any three numbers, lift the flap and open what fell.', 'Ponha ienes na fenda, aperte três números quaisquer, levante a portinhola e abra o que caiu.'),
  x('Drag a coin or just tap it. The number keys on your keyboard work too. Each packet opens by pulling on it, or with the button.', 'Arraste a moeda ou só toque nela. As teclas de número do teclado também servem. Cada embalagem abre puxando, ou pelo botão.'),
  x('The record on the wall shows how long you waited and how much you paid. That is what changes its temper. The clock lets it rest.', 'O registro na parede mostra quanto você esperou e quanto pagou. É isso que muda o humor dela. O relógio deixa a máquina descansar.'),
]
interface Row { no: number; since: string; near: boolean; yen: number; num: string; off: boolean; good: Good; open: boolean; seized: boolean }
interface Thing { good: Good; row: Row; step: number; open: boolean }
type St = 'idle' | 'busy' | 'over'

const icon = (d: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`
const clockSvg = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="52" r="46" fill="#7c2147"/><circle cx="50" cy="50" r="46" fill="#fffaf0"/><circle cx="50" cy="50" r="46" fill="none" stroke="#2a1020" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 12v${i % 3 ? 5 : 9}" stroke="#2a1020" stroke-width="${i % 3 ? 3 : 5}" transform="rotate(${i * 30} 50 50)"/>`).join('')}<text class="c-13" x="50" y="38" text-anchor="middle" font-size="22" font-weight="900" font-family="'Sofia Sans Extra Condensed',sans-serif" fill="#c2185b">13</text><g class="c-h"><path d="M50 50V29" stroke="#2a1020" stroke-width="7" stroke-linecap="round"/></g><g class="c-m"><path d="M50 50V18" stroke="#c2185b" stroke-width="4.500" stroke-linecap="round"/></g><circle cx="50" cy="50" r="5" fill="#2a1020"/></svg>`
const plugSvg = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect x="16" y="12" width="68" height="76" rx="9" fill="#c9708f"/><rect x="16" y="9" width="68" height="76" rx="9" fill="#fff6ea"/><rect x="38" y="32" width="6" height="18" rx="2" fill="#2a1020"/><rect x="56" y="32" width="6" height="18" rx="2" fill="#2a1020"/><g class="p-in"><path d="M50 58C50 104 20 76 -10 96" fill="none" stroke="#17151a" stroke-width="7" stroke-linecap="round"/><rect x="30" y="26" width="40" height="36" rx="8" fill="#17151a"/><rect x="35" y="30" width="30" height="5" rx="2" fill="#45414d"/></g></svg>`

function body(L: 'en' | 'pt-BR'): string {
  const t = (k: Text) => esc(k[L])
  const at = (a: readonly number[]) => `left:calc(var(--s)*${a[0]});top:calc(var(--s)*${a[1]})${a.length > 2 ? `;width:calc(var(--s)*${a[2]});height:calc(var(--s)*${a[3]})` : ''}`
  return `<section class="vm" aria-label="${t(T.stage)}">
  <div class="vm-stage"><i class="vm-sun" aria-hidden="true"></i><i class="vm-top" aria-hidden="true"></i>
    <div class="vm-head"><h1>${t(T.name)}</h1></div>
    <p class="vm-pa" role="status"><span class="vm-pa-i">${icon('M4 9v6h4l6 5V4L8 9zM17.500 8.500a5 5 0 0 1 0 7M20 6a9 9 0 0 1 0 12')}</span><span class="vm-pa-t"></span></p>
    <div class="vm-fix"><button type="button" class="vm-clock" aria-label="${t(T.clock)}" title="${t(T.clock)}">${clockSvg}</button><button type="button" class="vm-plug" aria-pressed="true" aria-label="${t(T.plug)}" title="${t(T.plug)}">${plugSvg}</button></div>
    <div class="vm-m">${machine()}
      <button type="button" class="vm-body" style="${at([30, 34, 252, 500])}" aria-label="${t(T.body)}"></button>
      <div class="vm-signed" style="${at([72, 198, 172, 214])}"></div>
      <i class="vm-slot" style="${at([404, 196])}"></i>
      <button type="button" class="vm-ret" style="${at(AT.ret)}" aria-label="${t(T.ret)}" title="${t(T.ret)}"></button>
      <button type="button" class="vm-str" style="${at([404, 214])}" aria-label="${t(T.pull)}" hidden><svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 0C6 30 34 50 20 86" fill="none" stroke="#fff6e8" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="98" r="13" fill="none" stroke="#fff6e8" stroke-width="4"/></svg></button>
      <div class="vm-pad" role="group" aria-label="${t(T.pad)}" style="${at(AT.keys)}">${KEYS.map((k) => (k ? `<button type="button" data-k="${k}" aria-label="${t(T.key)} ${k}">${k}</button>` : '<i></i>')).join('')}</div>
      <button type="button" class="vm-cup" style="${at([304, 462, 126, 66])}" aria-label="${t(T.cupNone)}"></button>
      <button type="button" class="vm-flap" style="${at(AT.flap)}" aria-label="${t(T.flapNone)}"></button>
    </div>
    <div class="vm-sheet"><i class="vm-clip" aria-hidden="true"></i><div class="vm-paper"><h2>${t(T.sheet)}</h2><table><thead><tr>${T.cols.map((c) => `<th scope="col">${t(c)}</th>`).join('')}</tr></thead><tbody></tbody></table></div><button type="button" class="vm-hide">${t(T.hide)}</button></div>
    <div class="vm-item" hidden><i class="vm-counter" aria-hidden="true"></i><div class="vm-prod"><svg class="vm-art" viewBox="0 0 400 400" aria-hidden="true" focusable="false"></svg><button type="button" class="vm-grip"><i></i></button></div></div>
    <div class="vm-shelf" role="group" aria-label="${t(T.shelf)}"></div>
    <button type="button" class="vm-pile" aria-label="${t(T.shelf)}" title="${t(T.shelf)}" aria-expanded="false" hidden></button>
    <i class="vm-veil" aria-hidden="true"></i><div class="vm-rain" aria-hidden="true"></div><div class="vm-air" aria-hidden="true"></div>
  </div>
  <div class="vm-desk">
    <div class="vm-dish" role="group" aria-label="${t(T.dish)}">${DISH.map((c) => `<button type="button" class="vm-coin" data-c="${c}" aria-label="${t(T.coin[c])}">${coin(c, L)}</button>`).join('')}</div>
    <div class="vm-words"><p class="vm-line"><b class="vm-credit"></b><span class="vm-digits"></span></p><h2 class="vm-name"></h2><p class="vm-say" role="status"></p><p class="vm-src"></p>
      <div class="vm-do"><button type="button" class="vm-go" hidden></button><button type="button" class="vm-drawer" hidden>${t(T.drawer)}</button><button type="button" class="vm-keep" hidden>${t(T.keep)}</button></div></div>
    <div class="vm-line2"><button type="button" class="vm-see" aria-label="${t(T.see)}" title="${t(T.see)}"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M16 14H84V94H16z" fill="#c9708f"/><path d="M16 11H84V91H16z" fill="#fffaf0"/><path d="M34 5H66V19H34z" fill="#35091f"/><path d="M26 36H74M26 50H74M26 64H74M26 78H52" stroke="#c9708f" stroke-width="5"/><path d="M26 34h20M26 48h30" stroke="#1f2f86" stroke-width="5"/></svg></button></div>
  </div>
  <div class="vm-end" hidden></div>
</section>`
}

function mount(ctx: PageCtx, day: { rows: Row[] }) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.vm-stage')
  const vm = $('.vm-m')
  const all = $<SVGGElement>('.m-all')
  const art = $<SVGSVGElement>('.vm-art')
  const grip = $<HTMLButtonElement>('.vm-grip')
  const go = $<HTMLButtonElement>('.vm-go')
  const keep = $<HTMLButtonElement>('.vm-keep')
  const drawer = $<HTMLButtonElement>('.vm-drawer')
  const flap = $<HTMLButtonElement>('.vm-flap')
  const cup = $<HTMLButtonElement>('.vm-cup')
  const strB = $<HTMLButtonElement>('.vm-str')
  let dead = false
  let kb = false
  ctx.onEnd(() => { dead = true; setQuiet(false); gsap.killTweensOf('.vm *'); live.forEach((t) => t.kill()) })
  /** Whoever plays with the keyboard is taken to the next thing to press. */
  const lead = (el: HTMLElement) => kb && later(30, () => el.focus({ preventScroll: true }))

  // ------------------------------------------------ how big everything is
  let W = 0
  let s = 1
  let small = false
  const fix = $('.vm-fix')
  const size = () => {
    W = stage.clientWidth
    const H = stage.clientHeight
    small = W <= 900
    const v = $('.vm')
    // on a phone the clock, the socket and the record are three things on the counter; on a desk they hang on the wall
    const host = small ? $('.vm-line2') : stage
    if (fix.parentElement !== host) host.prepend(fix)
    // from the bar down to just under the flap; when it is short, the blank top of the machine leaves the picture first
    const room = H - (small ? (W < 600 ? 88 : 122) : 74)
    let foot = small ? 688 : 704
    const wide = small ? Math.min((W + 24) / 446, 1.2) : (W * 0.36) / 460
    s = Math.min(wide, room / foot)
    let cut = 0
    if (s < 0.84) {
      if (small && room < 470) foot = 656
      s = Math.min(wide, 0.9, room / (foot - 152))
      cut = Math.max(0, foot - room / s)
    }
    const left = small ? Math.min((W - 460 * s) / 2, W - 450 * s) : Math.max(16, W * 0.045)
    vm.style.left = `${left}px`
    vm.style.top = `${H - foot * s}px`
    root.classList.toggle('is-cut', cut > 1)
    const box = small ? Math.min(W - 8, H - 74) : Math.min(H * 0.7, W * 0.35)
    v.style.setProperty('--s', `${s}px`)
    v.style.setProperty('--b', `${box}px`)
    v.style.setProperty('--cut', String(Math.round(cut)))
    v.style.setProperty('--door', `${Math.max(180, left + 284 * s - 16)}px`)
    v.style.setProperty('--mx', `${small ? 0 : left + 460 * s}px`)
  }

  // ------------------------------------------------ state
  let st: St = 'idle'
  let heat = 0
  let credit = 0
  let paid: Coin[] = []
  let lastPaid: Coin[] = ['100']
  let digits = ''
  let mash = 0
  let trick: Trick | null = null
  let cheat = false
  let plug = true
  let lastSale = 0
  let rested = false
  let tray: (Thing | 'sign')[] = []
  let now: Thing | null = null
  let shelf: Thing[] = []
  let rows = day.rows // the sheet of the day survives a change of language
  let cupHas: Coin[] = []
  let gone = false // the money has been asked back for good
  let ending: keyof typeof END = 'calm'
  const said = new Set<Say>()
  const seen = getNote<string[]>('261.seen', [])

  // ------------------------------------------------ words
  const sayEl = $('.vm-say')
  const nameEl = $('.vm-name')
  const srcEl = $('.vm-src')
  const tell = (t: Text | string, name = '', src = '') => {
    nameEl.textContent = name
    sayEl.textContent = typeof t === 'string' ? t : t[L]
    srcEl.textContent = src
    if (!reduced) gsap.fromTo([nameEl, sayEl, srcEl], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, overwrite: true })
  }
  const paEl = $('.vm-pa')
  let paOff = 0
  const pa = (k: Say, again = false) => {
    if (said.has(k) && !again) return
    said.add(k)
    $('.vm-pa-t').textContent = SAY[k][L]
    paEl.classList.add('is-on')
    root.classList.add('is-pa')
    snd.note({ f: 660, dur: 0.12, vol: 0.03 }); snd.note({ f: 880, dur: 0.2, vol: 0.03, at: 0.13 })
    const words = 2600 + SAY[k][L].length * 62
    clearTimeout(paOff)
    const off = () => { paEl.classList.remove('is-on'); root.classList.remove('is-pa') }
    paOff = later(words, off)
    void voice(`261.${k}`, { through: 'pa' }).then((v) => { if (v.on && !dead) { clearTimeout(paOff); paOff = later(v.seconds * 1000 + 900, off) } })
  }
  const live: gsap.core.Timeline[] = []
  const line = () => {
    $('.vm-credit').textContent = credit ? T.credit[L].replace('{n}', credit.toLocaleString(L)) : ''
    $('.vm-digits').textContent = digits || credit ? `${T.no[L]} ${digits.padEnd(3, '·').split('').join(' ')}` : ''
    root.classList.toggle('has-credit', credit > 0)
  }
  const idle = () => {
    if (now) return
    root.classList.remove('has-item')
    ;[go, keep, drawer].forEach((b) => (b.hidden = true))
    line()
    if (tray.length) tell(rows.length > 1 && tray.length > 1 ? T.more : T.fell)
    else tell(credit ? T.dial : T.start)
  }
  const table = () => {
    main.querySelectorAll('.vm-sheet tbody').forEach((b) => (b.innerHTML = Array.from({ length: 10 }, (_, i) => rowHtml(rows[i], i)).join('')))
  }
  const rowHtml = (r: Row | undefined, i: number) => r
    ? `<tr class="${r.near ? 'is-near' : ''}${r.yen > 500 ? ' is-much' : ''}"><th scope="row">${i + 1}</th><td class="v-s">${r.since}</td><td class="v-y">${r.yen.toLocaleString(L)}</td><td>${r.seized ? esc(T.seized[L]) : r.open ? esc(r.good.name[L]) : `<i>${esc(T.shut[L])}</i>`}${r.off ? ` <i>(${T.off[L]})</i>` : ''}</td></tr>`
    : `<tr><th scope="row">${i + 1}</th><td></td><td></td><td></td></tr>`

  // ------------------------------------------------ the temper, as a body shows it
  const hum = loop('maquina', 0.1)
  const wind = loop('ventilacao', 0.05)
  ctx.onEnd(() => (hum.stop(), wind.stop()))
  let hushed = false
  const mood = () => {
    const h = Math.min(1, heat)
    const lv = h < 0.3 ? 0 : h < 0.58 ? 1 : h < 0.82 ? 2 : 3
    if (root.dataset.mood !== String(lv)) root.dataset.mood = String(lv)
    $('.vm').style.setProperty('--heat', h.toFixed(2))
    if (!hushed) hum.set(plug ? 0.08 + h * 0.3 : 0, 0.8)
    if (lv >= 2) pa('hot')
  }
  const tick = window.setInterval(() => {
    if (document.hidden || st !== 'idle' || gone) return
    heat = Math.max(0, heat - 0.0018)
    mood()
  }, 1000)
  ctx.onEnd(() => clearInterval(tick))
  const shake = (secs: number, a: number) => {
    if (reduced) return
    gsap.killTweensOf(all)
    gsap.to(all, { keyframes: [{ x: a, y: -a * 0.5 }, { x: -a, y: 0 }, { x: a * 0.6, y: a * 0.4 }, { x: 0, y: 0 }], duration: 0.36, repeat: Math.round(secs / 0.36) - 1, ease: 'none', onComplete: () => void gsap.set(all, { x: 0, y: 0 }) })
  }

  // ------------------------------------------------ coins
  const slotAt = () => { const r = $('.vm-slot').getBoundingClientRect(); return [r.left, r.top] }
  const clink = (c: Coin, at = 0) => {
    const f = { '1': 2600, '10': 1650, '100': 1980, '500': 1480, '1000': 0, string: 1980, other: 2250, '0': 700 }[c]
    if (!f) return snd.hush({ f: 1800, to: 900, q: 0.8, dur: 0.5, vol: 0.09, at })
    snd.sfx('moeda', { vol: 0.35, at })
    ;[1, 2.4].forEach((m) => snd.note({ f: f * m, dur: 0.4 / m, vol: 0.03 / m, at, attack: 0.002 }))
    ;[0.12, 0.2, 0.27].forEach((d, i) => snd.note({ f: 380 - i * 70, dur: 0.05, vol: 0.05, at: at + d }))
  }
  const toCup = (cs: Coin[]) => {
    cupHas.push(...cs)
    cs.forEach((_, i) => later(reduced ? 0 : i * 160, () => { snd.sfx('moeda', { vol: 0.4 }); snd.note({ f: 1900 - i * 90, dur: 0.2, vol: 0.04 }) }))
    cup.innerHTML = cupHas.slice(-6).map((c, i) => `<i style="--i:${i}">${coin(c, L)}</i>`).join('')
    cup.setAttribute('aria-label', T.cup[L])
    root.classList.add('has-change')
  }
  const emptyCup = (words = true) => {
    if (!cupHas.length) return words && tell(x('Nothing in the return.', 'Nada na gavetinha.'))
    if (!reduced) gsap.fromTo(cup.children, { y: 0, opacity: 1 }, { y: 90, opacity: 0, duration: 0.35, stagger: 0.04, onComplete: () => { if (!cupHas.length) cup.innerHTML = '' } })
    else cup.innerHTML = ''
    snd.sfx('moeda', { vol: 0.4 })
    if (cupHas.length && words && !now) tell(cupHas.includes('0') ? T.zero : T.got, '', cupHas.includes('0') ? T.zeroSrc[L] : '')
    cupHas = []
    cup.setAttribute('aria-label', T.cupNone[L])
    root.classList.remove('has-change')
  }
  const insert = (c: Coin) => {
    if (st === 'over') return
    if (root.classList.contains('is-shelf')) counter(false)
    emptyCup(false)
    help.ok()
    if (c === 'other') { snd.sfx('moeda', { vol: 0.3 }); later(reduced ? 0 : 420, () => { toCup(['other']); if (!now) tell(T.foreign); pa('yen') }); return }
    clink(c)
    if (rows.length >= 10 || gone) { later(700, () => { toCup([c]); void enough('calm') }); return }
    if (st === 'busy') {
      // it had already started
      if (!trick && c !== '1') { trick = 'half'; later(500, () => toCup([c])) } else later(500, () => toCup([c]))
      return
    }
    if (credit + YEN[c] > 2000) { later(500, () => { toCup([c]); if (!now) tell(T.full) }); return }
    credit += YEN[c]
    paid.push(c)
    if (c === 'string') { strB.hidden = false; if (!reduced) gsap.fromTo(strB, { rotation: -14 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1.2,.3)', transformOrigin: '50% 0' }) }
    pa('hello')
    if (credit > 500) pa('much')
    line()
    if (!now) tell(T.dial)
    if (digits.length === 3) sell()
  }
  const fly = (b: HTMLButtonElement, done: () => void) => {
    const r = b.getBoundingClientRect()
    const [sx, sy] = slotAt()
    const dx = sx - r.left - r.width / 2 + Number(gsap.getProperty(b, 'x'))
    const dy = sy - r.top - r.height / 2 + Number(gsap.getProperty(b, 'y'))
    b.classList.add('is-fly')
    const home = () => { b.classList.remove('is-fly', 'is-held'); gsap.set(b, { clearProps: 'transform,opacity' }); if (!reduced) gsap.fromTo(b, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3, clearProps: 'transform,opacity' }) }
    if (reduced) return home(), done()
    gsap.timeline({ onComplete: home }).to(b, { x: dx, y: dy, duration: 0.3, ease: 'power2.inOut' }).to(b, { scaleX: 0.16, scaleY: 0.8, duration: 0.12 }).call(done).to(b, { opacity: 0, x: dx + 5, duration: 0.14 })
  }
  let held: { b: HTMLButtonElement; id: number; x: number; y: number; far: number } | null = null
  let skipClick = 0
  main.querySelectorAll<HTMLButtonElement>('.vm-coin').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      if (b.classList.contains('is-fly') || e.button) return
      held = { b, id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }
      b.setPointerCapture(e.pointerId)
    })
    b.addEventListener('pointermove', (e) => {
      if (!held || held.id !== e.pointerId || held.b !== b) return
      const dx = e.clientX - held.x
      const dy = e.clientY - held.y
      held.far = Math.max(held.far, Math.hypot(dx, dy))
      if (held.far < 6) return
      b.classList.add('is-held')
      root.classList.add('is-paying')
      const [sx, sy] = slotAt()
      root.classList.toggle('is-near', Math.hypot(e.clientX - sx, e.clientY - sy) < 84)
      gsap.set(b, { x: dx, y: dy })
    })
    const drop = (e: PointerEvent) => {
      if (!held || held.id !== e.pointerId || held.b !== b) return
      const h = held
      held = null
      root.classList.remove('is-paying', 'is-near')
      if (h.far < 6) return
      skipClick = performance.now()
      const [sx, sy] = slotAt()
      if (e.type === 'pointerup' && Math.hypot(e.clientX - sx, e.clientY - sy) < 84) fly(b, () => insert(b.dataset.c as Coin))
      else gsap.to(b, { x: 0, y: 0, duration: reduced ? 0 : 0.4, ease: 'back.out(1.5)', onComplete: () => (b.classList.remove('is-held'), gsap.set(b, { clearProps: 'transform' })) })
    }
    b.addEventListener('pointerup', drop)
    b.addEventListener('pointercancel', drop)
    b.addEventListener('click', () => {
      if (performance.now() - skipClick < 300 || b.classList.contains('is-fly') || st === 'over') return
      if (small && now) return
      fly(b, () => insert(b.dataset.c as Coin))
    })
  })
  strB.addEventListener('click', () => {
    if (strB.hidden || !paid.includes('string')) return
    cheat = true
    const end = () => { strB.hidden = true; gsap.set(strB, { clearProps: 'all' }) }
    snd.note({ f: 1980, dur: 0.3, vol: 0.04 }); snd.hush({ f: 900, to: 2600, q: 1.4, dur: 0.24, vol: 0.09 })
    if (reduced) end()
    else gsap.to(strB, { y: 120, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: end })
    if (!now) tell(T.stringOut)
    pa('string')
    lead($('[data-k="5"]'))
  })
  $('.vm-ret').addEventListener('click', () => {
    if (st !== 'idle') return
    snd.sfx('botao', { vol: 0.4 })
    if (credit) {
      const back = paid.filter((c) => !(cheat && c === 'string'))
      credit = 0; paid = []; digits = ''; cheat = false; strB.hidden = true
      if (back.length) toCup(back)
      line()
      if (!now) tell(T.back)
    } else if (!said.has('yen') || !cupHas.length) { if (cupHas.length) return; toCup(['0']); if (!now) tell(T.zero, '', T.zeroSrc[L]) }
  })
  cup.addEventListener('click', () => void emptyCup())

  // ------------------------------------------------ numbers
  const press = (k: string) => {
    const b = $<HTMLButtonElement>(`[data-k="${k}"]`)
    b.classList.add('is-down')
    later(130, () => b.classList.remove('is-down'))
    snd.note({ f: TONE[Number(k)], dur: 0.09, vol: 0.05, type: 'square', attack: 0.002 })
    snd.hush({ f: 1700, q: 1.5, dur: 0.03, vol: 0.09 })
    if (st === 'over') return
    if (root.classList.contains('is-shelf')) counter(false)
    if (st === 'busy') { if (++mash >= 5 && !trick) { trick = 'voucher'; shake(1.2, 6) } return }
    if (rows.length >= 10 || gone) { void enough('calm'); return }
    if (digits.length === 3) digits = ''
    digits += k
    line()
    if (digits.length < 3) return
    if (credit) sell()
    else { if (!now) tell(T.poor); help.miss(); later(1400, () => { if (!credit && digits.length === 3) { digits = ''; line() } }) }
  }
  main.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', () => press(b.dataset.k!)))
  const onKey = (e: KeyboardEvent) => {
    kb = true
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || (e.target as HTMLElement).matches?.('input, textarea, select') || scrollY > innerHeight * 0.6 || document.querySelector('dialog[open]')) return
    if (/^\d$/.test(e.key) && !(small && now)) { e.preventDefault(); press(e.key) }
    if (e.key === 'Escape' && root.classList.contains('is-sheet')) sheet(false)
    if (e.key === 'Escape' && root.classList.contains('is-shelf')) { counter(false); pile.focus({ preventScroll: true }) }
  }
  const onPoint = () => (kb = false)
  addEventListener('keydown', onKey)
  addEventListener('pointerdown', onPoint, { passive: true })
  ctx.onEnd(() => (removeEventListener('keydown', onKey), removeEventListener('pointerdown', onPoint)))

  // ------------------------------------------------ it sells
  const since = (g: number | null) => (rested ? '2 h' : g === null ? T.first[L] : g < 90 ? `${Math.round(g)} s` : `${Math.round(g / 60)} min`)
  const sell = () => {
    st = 'busy'
    mash = 0
    help.ok()
    const t0 = performance.now()
    const gap = lastSale && !rested ? (t0 - lastSale) / 1000 : null
    const yen = credit
    const num = digits
    heat += upset({ yen, gap, plug })
    trick = cheat ? 'confetti' : yen === 1 ? 'kernel' : null
    lastPaid = paid.length ? paid : lastPaid
    const row: Row = { no: rows.length + 1, since: since(gap), near: gap !== null && gap < 20 && !rested, yen, num, off: !plug, good: LOG[0], open: false, seized: false }
    rested = false
    lastSale = t0
    if (row.near) pa('fast')
    if (rows.length === 3) pa('numbers')
    strB.hidden = true
    mood()
    const lv = Number(root.dataset.mood)
    if (!now) tell(T.work[lv])
    cap(T.work[lv], -0.4)
    const wait = (cheat ? 5000 : 1500 + lv * 550) * (reduced ? 0.6 : 1)
    root.classList.add('is-busy')
    snd.note({ f: 62, to: 88 + lv * 20, dur: wait / 1000, vol: 0.09, type: 'triangle', attack: 0.2 })
    if (lv) shake(wait / 1000, lv * 2.2)
    for (let i = 0; i < 3 + lv * 3; i++) snd.hush({ f: 260 + Math.random() * 900, q: 2, dur: 0.05, vol: 0.05 + lv * 0.05, at: 0.3 + Math.random() * (wait / 1000 - 0.5) })
    later(wait, () => {
      root.classList.remove('is-busy')
      if (heat >= 1 && !cheat) { credit = 0; digits = ''; line(); st = 'idle'; toCup(paid.length ? paid : ['100']); paid = []; void enough('honey'); return }
      const out = rows.map((r) => r.good.id)
      let good = trick ? TRICKS[trick] : choose(GOODS, rows.length ? tierOf(heat, Math.random()) : 1, seen, out)
      const force = import.meta.env.DEV && new URLSearchParams(location.search).get('snack') // the tests ask for one product
      if (force && !trick && !out.length) good = GOODS.find((g) => g.id === force) ?? good
      row.good = good
      rows.push(row)
      credit = 0; paid = []; digits = ''; cheat = false
      st = 'idle'
      line()
      fall({ good, row, step: 0, open: false })
      table()
    })
  }
  const heavyFall = (n: number) => { snd.hush({ f: 190, q: 0.9, dur: 0.16, vol: 0.3, at: n }); snd.note({ f: 82, to: 48, dur: 0.18, vol: 0.2, at: n }); snd.sfx('impacto', { vol: 0.22, at: n }); snd.hush({ f: 2100, q: 3, dur: 0.05, vol: 0.05, at: n + 0.09 }) }
  const fall = (t: Thing | 'sign') => {
    tray.push(t)
    if (t === 'sign') { sfx('papel', { vol: 0.5 }) } else heavyFall(0)
    cap(t === 'sign' ? x('paper sliding on metal', 'papel escorregando no metal') : x('something falls into the tray', 'alguma coisa cai na bandeja'), -0.4)
    root.classList.add('has-tray')
    flap.setAttribute('aria-label', T.flap[L])
    // no glass: all there is to see is the flap jumping
    if (!reduced) gsap.fromTo('.m-flap', { scaleY: 0.9 }, { scaleY: 1, duration: 0.5, ease: 'elastic.out(1.4,.3)', transformOrigin: '50% 0' })
    idle()
    lead(flap)
  }
  flap.addEventListener('click', () => {
    if (st === 'over') return
    const t = tray.shift()
    help.ok()
    snd.hush({ f: 700, to: 300, q: 1.2, dur: 0.1, vol: 0.12 }); sfx('metal', { vol: 0.25 })
    if (!reduced) gsap.timeline().to('.m-flap', { scaleY: 0.16, duration: 0.18, transformOrigin: '50% 0' }).to('.m-flap', { scaleY: 1, duration: 0.5, ease: 'bounce.out' }, t ? 0.5 : 0.24)
    if (!t) return void (now || tell(x('An empty tray, cold metal. There is nothing further up either.', 'Bandeja vazia, metal frio. Mais para cima também não tem nada.')))
    if (!tray.length) root.classList.remove('has-tray'), flap.setAttribute('aria-label', T.flapNone[L])
    if (t === 'sign') return showSign()
    if (now) putAway(false)
    take(t, true)
  })

  // ------------------------------------------------ in your hands
  let run: gsap.core.Timeline[] = []
  let loose: number[] = []
  const stopActs = () => { run.forEach((t) => t.kill()); run = []; loose.forEach(clearTimeout); loose = [] }
  const env = (n: number): Act => ({
    $: (q) => art.querySelector<SVGGraphicsElement>(q)!, all: (q) => [...art.querySelectorAll<SVGGraphicsElement>(q)], n, calm: reduced, L, tl: timeline(reduced, run), room,
    after: (secs, fn) => void loose.push(later(reduced ? 0 : secs * 1000, () => !dead && fn())),
  })
  const place = (t: Thing) => (t.good.src === 'ours' && t.good.place ? (small ? T.oursShort : T.ours)[L].replace('{p}', PLACES[t.good.place].name[L]).replace('{l}', PLACES[t.good.place].line[L]) : T[t.good.src === 'file' ? 'file' : 'log'][L])
  const gripAt = (gx: number, gy: number, w: number, label: string) => { grip.style.cssText = `left:${gx / 4}%;top:${gy / 4}%;width:${w}%;height:${w}%`; grip.setAttribute('aria-label', label); grip.hidden = false }
  const take = (t: Thing, fresh = false) => {
    stopActs()
    now = t
    root.classList.add('has-item')
    $('.vm-item').hidden = false
    art.style.removeProperty('--spin')
    if (t.open || !t.good.pack) { opened(fresh); return }
    const { pack: p, name } = t.good
    art.innerHTML = `<g class="k-pack">${pack(p)}</g>`
    art.dataset.open = ''
    fit(art)
    const g = GRIP[p.form]
    gripAt(g.x, g.y, 25, T.verbs[p.form][L])
    grip.dataset.way = Math.abs(g.to[0]) > Math.abs(g.to[1]) ? (g.to[0] > 0 ? 'r' : 'l') : 'u'
    go.textContent = T.verbs[p.form][L]
    go.hidden = false
    keep.hidden = false
    const bad = t.good.tier === 3
    drawer.hidden = !bad
    root.classList.toggle('is-bad', bad)
    tell(bad ? T.no3 : t.good.place ? x(`The writing is from ${PLACES[t.good.place].name.en}, ${PLACES[t.good.place].line.en}.`, `A escrita é de ${PLACES[t.good.place].name['pt-BR']}, ${PLACES[t.good.place].line['pt-BR']}.`) : x('The packet is still shut.', 'A embalagem ainda está fechada.'), name[L])
    if (bad) { later(500, () => pa('danger', true)); snd.note({ f: 47, dur: 1.6, vol: 0.12, type: 'sawtooth', attack: 0.4 }) } else if (rows.length === 1) later(900, () => pa('open'))
    if (fresh) arrive()
    lead(go)
  }
  const arrive = () => {
    if (reduced) return
    const a = flap.getBoundingClientRect()
    const b = art.getBoundingClientRect()
    gsap.fromTo('.vm-prod', { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: 0.35, rotation: -20 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.65, ease: 'back.out(1.2)', overwrite: true })
  }
  const pull = (p: number) => {
    const f = now?.good.pack?.form
    if (!f) return
    art.querySelector('.k-lid')?.setAttribute('transform', GRIP[f].lid(p))
    art.querySelector('.k-gap')?.setAttribute('opacity', p > 0.08 ? '1' : '0')
    grip.style.translate = `${(GRIP[f].to[0] * p) / 4}cqw ${(GRIP[f].to[1] * p) / 4}cqw`
  }
  let pulled = 0
  /** The noise of the packet follows the hand. */
  const rasp = (p: number) => {
    if (Math.abs(p - pulled) < 0.09) return
    pulled = p
    const f = now?.good.pack?.form
    if (f === 'can') snd.note({ f: 900 + p * 500, dur: 0.03, vol: 0.05 })
    else if (f === 'bottle' || f === 'jar' || f === 'tube') snd.hush({ f: 2400, q: 5, dur: 0.03, vol: 0.12 }), snd.note({ f: 300 + p * 90, dur: 0.02, vol: 0.05 })
    else if (f === 'box') snd.hush({ f: 520, q: 0.8, dur: 0.07, vol: 0.12 })
    else snd.hush({ f: 2600 + Math.random() * 1600, q: 0.7, dur: 0.07, vol: 0.13 })
  }
  let opening = false
  const openUp = (from = 0) => {
    if (!now?.good.pack || opening) return
    opening = true
    grip.hidden = true
    const o = { p: from }
    const f = now.good.pack.form
    const end = () => {
      opening = false
      if (!now) return
      if (f === 'can' || f === 'bottle') snd.hush({ f: 5200, to: 3000, q: 0.7, dur: 0.5, vol: 0.12, attack: 0.004 }), snd.note({ f: 700, to: 260, dur: 0.07, vol: 0.08 })
      else if (f === 'jar') snd.note({ f: 240, to: 520, dur: 0.07, vol: 0.12 })
      else if (f === 'box') snd.hush({ f: 300, q: 0.7, dur: 0.12, vol: 0.14 })
      else snd.sfx('papel', { vol: 0.5 })
      if (now.good.id === 'other-air') return blast()
      if (reduced) return opened(true)
      gsap.timeline().to('.vm-art .k-pack', { y: 26, scale: 0.9, opacity: 0, duration: 0.28, transformOrigin: '50% 100%', ease: 'power2.in' }).call(() => now && opened(true))
    }
    if (reduced) { pull(1); return end() }
    gsap.to(o, { p: 1, duration: 0.5 * (1 - from) + 0.08, ease: 'power1.in', onUpdate: () => { pull(o.p); rasp(o.p) }, onComplete: end })
  }
  const opened = (fresh: boolean) => {
    const t = now!
    stopActs()
    const known = t.open
    t.open = t.row.open = true
    if (t.step >= t.good.verb.length) t.step = 0
    root.classList.remove('is-bad')
    drawer.hidden = true
    if (!seen.includes(t.good.id)) { seen.push(t.good.id); setNote('261.seen', seen); record('scp-261', seen.length, 'kinds') }
    table()
    art.innerHTML = `<g class="k-in">${t.good.inside(L)}</g>`
    art.dataset.open = t.good.id
    const e = env(0)
    if (t.good.hide) e.all(t.good.hide).forEach((g) => gsap.set(g, { opacity: 0 }))
    t.good.set?.(e)
    t.step = 0
    gripAt(200, 236, 62, t.good.verb[0][L])
    grip.style.translate = ''
    delete grip.dataset.way
    go.textContent = t.good.verb[0][L]
    go.hidden = false
    keep.hidden = false
    tell(t.good.is, t.good.name[L], place(t))
    if (fresh && !reduced) gsap.fromTo('.vm-art .k-in', { scale: 0.82, y: 24, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)', transformOrigin: '50% 90%' })
    if (fresh && !known) snd.tune([0, 659, 880], 0.08, 0.035)
    lead(go)
  }
  const poke = () => {
    const t = now
    if (!t?.open || t.step >= t.good.verb.length) return
    help.ok()
    const n = t.step++
    t.good.act(env(n))
    const w = t.good.wow[Math.min(n, t.good.wow.length - 1)]
    tell(w, t.good.name[L], place(t))
    const next = t.good.verb[t.step]
    if (next) { go.textContent = next[L]; grip.setAttribute('aria-label', next[L]) } else {
      grip.hidden = true
      const had = document.activeElement === go
      go.hidden = true
      if (had) keep.focus({ preventScroll: true })
      if (rows.length >= 10 && !tray.length) later(6500, () => void enough('calm'))
    }
  }
  go.addEventListener('click', () => (sticking ? stick() : now?.open ? poke() : openUp()))
  let g: { id: number; x: number; y: number; p: number; far: number } | null = null
  grip.addEventListener('pointerdown', (e) => {
    if (opening || e.button) return
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, p: 0, far: 0 }
    pulled = 0
    grip.setPointerCapture(e.pointerId)
  })
  grip.addEventListener('pointermove', (e) => {
    if (!g || g.id !== e.pointerId || !now) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    g.far = Math.max(g.far, Math.hypot(dx, dy))
    if (now.open || !now.good.pack) return
    const [tx, ty] = GRIP[now.good.pack.form].to
    const k = art.clientWidth / 400
    g.p = Math.max(0, Math.min(1, (dx * tx + dy * ty) / (tx * tx + ty * ty) / k))
    grip.classList.add('is-held')
    pull(g.p)
    rasp(g.p)
  })
  const letGo = (e: PointerEvent) => {
    if (!g || g.id !== e.pointerId) return
    const h = g
    g = null
    grip.classList.remove('is-held')
    if (h.far < 6 || !now || now.open) return
    skipClick = performance.now()
    if (h.p > 0.62 && e.type === 'pointerup') return openUp(h.p)
    const o = { p: h.p }
    gsap.to(o, { p: 0, duration: reduced ? 0 : 0.35, ease: 'back.out(1.6)', onUpdate: () => { if (now && !now.open && !opening) pull(Math.max(0, o.p)) } })
    if (h.p < 0.12) help.miss()
  }
  grip.addEventListener('pointerup', letGo)
  grip.addEventListener('pointercancel', letGo)
  grip.addEventListener('click', () => { if (performance.now() - skipClick > 300) (sticking ? stick() : now?.open ? poke() : openUp()) })

  // ------------------------------------------------ the counter keeps the wrappers
  const shelfEl = $('.vm-shelf')
  // on a phone the packets stand in front of the machine, and a touch on them shows the whole counter
  const pile = $<HTMLButtonElement>('.vm-pile')
  const counter = (on: boolean) => {
    root.classList.toggle('is-shelf', on)
    pile.setAttribute('aria-expanded', String(on))
    ;['aria-label', 'title'].forEach((a) => pile.setAttribute(a, (on ? T.toMachine : T.shelf)[L]))
    if (on) { pile.textContent = T.toMachine[L]; tell(T.pick) } else drawShelf()
    if (!on && !now && st !== 'over') idle()
  }
  pile.addEventListener('click', () => { snd.hush({ f: 500, q: 0.8, dur: 0.06, vol: 0.1 }); counter(!root.classList.contains('is-shelf')); if (kb && root.classList.contains('is-shelf')) lead(shelfEl.querySelector<HTMLElement>('button')!) })
  const drawShelf = () => {
    pile.hidden = !shelf.length
    pile.innerHTML = shelf.slice(-3).map((t) => `<svg viewBox="40 40 320 340" aria-hidden="true" focusable="false">${t.good.pack ? pack(t.good.pack) : t.good.inside(L)}</svg>`).join('')
    fit(pile)
    shelfEl.innerHTML = shelf.map((t, i) => `<button type="button" data-i="${i}" class="${t.open ? 'is-open' : ''}" aria-label="${esc(t.good.name[L])}" title="${esc(t.good.name[L])}"><svg viewBox="40 40 320 340" aria-hidden="true" focusable="false">${t.good.pack ? pack(t.good.pack) : t.good.inside(L)}</svg></button>`).join('')
    fit(shelfEl)
    shelfEl.querySelectorAll<HTMLElement>('button').forEach((b, i) => { const f = shelf[i].good; if (shelf[i].open && f.pack) b.querySelector('.k-lid')?.remove(), b.querySelector('.k-gap')?.setAttribute('opacity', '1') })
  }
  const clear = () => {
    stopActs()
    now = null
    root.classList.remove('has-item', 'is-bad')
    $('.vm-item').hidden = true
    room.heavy(false)
    room.rain(false)
    gsap.killTweensOf(veil)
    gsap.to(veil, { opacity: 0, duration: reduced ? 0 : 0.7 })
  }
  const putAway = (tell = true) => {
    if (!now) return
    const t = now
    if (!shelf.includes(t)) shelf.push(t)
    clear()
    drawShelf()
    snd.hush({ f: 500, q: 0.8, dur: 0.06, vol: 0.1 })
    if (!reduced) gsap.fromTo(shelfEl.lastElementChild, { y: -50, scale: 1.5 }, { y: 0, scale: 1, duration: 0.45, ease: 'bounce.out', clearProps: 'transform' })
    if (!tell) return
    if (rows.length >= 10 && !tray.length && shelf.every((q) => q.open || q.good.tier === 3 || q !== t)) { later(900, () => void enough('calm')); return idle() }
    idle()
    lead(tray.length ? flap : $('[data-c="100"]'))
  }
  keep.addEventListener('click', () => putAway())
  shelfEl.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-i]')
    if (!b || st === 'over' || sticking) return
    const t = shelf[Number(b.dataset.i)]
    if (now === t) return
    counter(false)
    shelf = shelf.filter((q) => q !== t)
    if (now) putAway(false)
    drawShelf()
    take(t)
  })
  drawer.addEventListener('click', () => {
    if (!now) return
    const t = now
    t.row.seized = true
    grip.hidden = true
    sfx('gaveta', { vol: 0.6 }); snd.note({ f: 90, to: 60, dur: 0.2, vol: 0.14, at: 0.5 })
    const end = () => { gsap.set('.vm-prod', { clearProps: 'transform,opacity' }); clear(); table(); idle(); toCup([t.row.yen >= 1000 ? '1000' : t.row.yen >= 500 ? '500' : '100']); pa('taken', true); if (rows.length >= 10 && !tray.length) later(2500, () => void enough('calm')); lead($('[data-c="100"]')) }
    heat = Math.max(0, heat - 0.12)
    if (reduced) end()
    else gsap.to('.vm-prod', { y: stage.clientHeight * 0.5, scale: 0.4, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: end })
  })

  // ------------------------------------------------ what a surprise may do to the room
  const veil = $('.vm-veil')
  const airEl = $('.vm-air')
  const room: Room = {
    veil(color, a, secs) {
      veil.style.background = color
      gsap.killTweensOf(veil)
      gsap.timeline().to(veil, { opacity: a, duration: reduced ? 0 : 0.8 }).to(veil, { opacity: 0, duration: reduced ? 0 : 1.2 }, `+=${secs}`)
    },
    wall: (c) => void $('.vm').style.setProperty('--wall', c),
    grey(secs) { root.classList.add('is-grey'); later(secs * 1000, () => root.classList.remove('is-grey')) },
    hour() { root.classList.add('has-13'); extra = 1; hands(true) },
    mute(secs) {
      later(reduced ? 200 : 1500, () => { setQuiet(true); hushed = true; hum.set(0, 0.3); wind.set(0, 0.3); cap(x('no sound at all', 'nenhum som'), 0) })
      later(secs * 1000 + 1500, () => { setQuiet(false); hushed = false; wind.set(0.05, 1.5); mood() })
    },
    coins(secs) {
      const r = art.getBoundingClientRect()
      main.querySelectorAll<HTMLElement>('.vm-coin:not(.is-fly)').forEach((b, i) => {
        if (reduced) return
        const q = b.getBoundingClientRect()
        const a = i * 0.9
        b.classList.add('is-fly')
        gsap.timeline({ onComplete: () => (b.classList.remove('is-fly'), gsap.set(b, { clearProps: 'transform' })) }).to(b, { x: r.left + r.width * (0.48 + Math.cos(a) * 0.2) - q.left - q.width / 2, y: r.top + r.height * (0.6 + Math.sin(a) * 0.2) - q.top - q.height / 2, rotation: 200, duration: 0.55, ease: 'power3.in', delay: 0.4 + i * 0.07 }).to(b, { x: 0, y: 0, rotation: 0, duration: 0.7, ease: 'bounce.out' }, `+=${secs - 1}`)
      })
    },
    rain: (on) => { root.classList.toggle('is-rain', on); if (on) { rainL ??= loop('chuva', 0); rainL.set(0.3, 1) } else rainL?.set(0, 1.5) },
    gust() {
      const bs = [...shelfEl.children]
      shelf = []
      if (reduced) return drawShelf()
      gsap.to(bs, { x: () => W * (0.4 + Math.random() * 0.6), y: () => -120 - Math.random() * 320, rotation: () => 300 + Math.random() * 500, opacity: 0, duration: 1.5, stagger: 0.09, delay: 0.7, ease: 'power2.in', onComplete: drawShelf })
      gsap.to('.vm-sheet', { keyframes: [{ rotation: 7 }, { rotation: -5 }, { rotation: 3 }, { rotation: 0 }], duration: 3.4, transformOrigin: '50% 0', delay: 0.6, clearProps: 'transform' })
    },
    air(kind, svg, [ax, ay]) {
      const r = art.getBoundingClientRect()
      const o = stage.getBoundingClientRect()
      const k = r.width / 400
      const box = { bubble: 40, bird: 120, cake: 220, paper: 40 }[kind]
      const d = document.createElement('i')
      d.className = `a-${kind}`
      d.style.cssText = `left:${r.left - o.left + ax * k}px;top:${r.top - o.top + ay * k}px;width:${box * k}px;height:${box * k}px;margin:${(-box * k) / 2}px`
      d.innerHTML = `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">${svg}</svg>`
      airEl.append(d)
      const up = r.top - o.top + ay * k
      if (kind === 'cake') {
        const y = -up + box * k * 0.36 + (small ? 62 : 70)
        if (reduced) gsap.set(d, { y, rotation: 180 })
        else gsap.to(d, { y, rotation: 180, duration: 2.6, ease: 'power1.in', onComplete: () => void gsap.fromTo(d, { scaleY: 0.86 }, { scaleY: 1, duration: 0.7, ease: 'elastic.out(1,.4)' }) })
        if (airEl.querySelectorAll('.a-cake').length > 2) airEl.querySelector('.a-cake')?.remove()
        return
      }
      if (reduced) { if (kind === 'bird') d.remove(); else gsap.set(d, { x: (Math.random() - 0.5) * W * 0.7, y: -Math.random() * up * 0.7 }), later(6000, () => d.remove()); return }
      const bye = () => d.remove()
      if (kind === 'bird') {
        gsap.to(d, { x: W * 0.9, duration: 3.4, ease: 'power1.in', onComplete: bye })
        gsap.to(d, { y: -up * 0.7, duration: 3.4, ease: 'sine.out' })
        gsap.to(d.firstElementChild, { y: -12, duration: 0.18, repeat: 20, yoyo: true, ease: 'sine.inOut' })
        gsap.fromTo(d.querySelectorAll('.g-wing, .g-wing2'), { scaleY: 1 }, { scaleY: -0.7, svgOrigin: '0 0', duration: 0.14, repeat: 25, yoyo: true })
      } else if (kind === 'paper') {
        const a = Math.random() * 6.28
        gsap.timeline({ onComplete: bye }).to(d, { x: Math.cos(a) * W * 0.3 * Math.random(), y: -80 - Math.random() * up * 0.8, rotation: Math.random() * 500, duration: 0.7, ease: 'power3.out' }).to(d, { y: 220, x: `+=${(Math.random() - 0.5) * 160}`, rotation: '+=400', duration: 2.4 + Math.random() * 1.4, ease: 'sine.in' }).to(d, { opacity: 0, duration: 0.4 }, '-=.4')
      } else {
        gsap.to(d, { x: (Math.random() - 0.5) * W * 0.9, duration: 10, ease: 'sine.inOut' })
        gsap.to(d, { y: -up * (0.25 + Math.random() * 0.6), duration: 7, ease: 'sine.out' })
        gsap.timeline({ onComplete: bye }).to(d, { opacity: 0.35, duration: 1.1, repeat: 7, yoyo: true, ease: 'sine.inOut' }).to(d, { opacity: 0, duration: 1 })
      }
    },
    heavy: (on) => { root.classList.toggle('is-heavy', on) },
    last: () => lastPaid.map((c) => ({ '1': 2600, '10': 1650, '100': 1980, '500': 1480, '1000': 520, string: 1980, other: 2250, '0': 700 })[c]),
  }
  let rainL: ReturnType<typeof loop> | null = null
  ctx.onEnd(() => rainL?.stop())

  // ------------------------------------------------ the wall: clock, plug, sheet
  let extra = 0
  let turned = 0
  const hands = (move = false) => {
    const d = new Date()
    const m = d.getHours() * 60 + d.getMinutes() + turned * 120 - extra * 60
    const set = { h: m / 2, m: m * 6 }
    const put = (h: number, mm: number) => { $('.c-h').setAttribute('transform', `rotate(${h % 360} 50 50)`); $('.c-m').setAttribute('transform', `rotate(${mm % 360} 50 50)`) }
    if (!move || reduced) return put(set.h, set.m)
    const o = { h: set.h - (extra ? -30 : 60), m: set.m - (extra ? -360 : 720) }
    gsap.to(o, { ...set, duration: 2.4, ease: 'sine.inOut', onUpdate: () => put(o.h, o.m) })
  }
  $('.vm-clock').addEventListener('click', () => {
    if (st !== 'idle' || gone || root.classList.contains('is-resting')) return
    turned++
    help.ok()
    root.classList.add('is-resting')
    if (!now) tell(T.resting)
    hands(true)
    for (let i = 0; i < 12; i++) snd.note({ f: 1250, dur: 0.02, vol: 0.03, at: i * 0.2 })
    later(reduced ? 400 : 2600, () => { heat = Math.min(heat, 0.04); rested = lastSale > 0; root.classList.remove('is-resting'); mood(); said.delete('hot'); if (lastSale) pa('rested', true); if (!now) idle() })
  })
  hands()
  const mins = window.setInterval(() => hands(), 20000)
  ctx.onEnd(() => clearInterval(mins))
  const plugB = $<HTMLButtonElement>('.vm-plug')
  plugB.addEventListener('click', () => {
    if (st === 'over') return
    plug = !plug
    root.classList.toggle('is-off', !plug)
    plugB.setAttribute('aria-pressed', String(plug))
    ;['aria-label', 'title'].forEach((a) => plugB.setAttribute(a, T[plug ? 'plug' : 'plugIn'][L]))
    sfx('trinco', { vol: 0.5 }); snd.note(plug ? { f: 50, to: 100, dur: 0.6, vol: 0.12 } : { f: 100, to: 34, dur: 1, vol: 0.12 })
    mood()
    if (!now) tell(plug ? T.plugged : T.unplugged)
    if (!plug) pa('unplug')
  })
  let knocks = 0
  $('.vm-body').addEventListener('click', () => {
    if (st === 'over' || sticking) return void (sticking && stick())
    ;[0, 0.17, 0.34].forEach((a) => { snd.note({ f: 118, to: 84, dur: 0.24, vol: 0.16, at: a }); snd.note({ f: 236, dur: 0.4, vol: 0.03, at: a }); snd.hush({ f: 420, q: 1.4, dur: 0.05, vol: 0.12, at: a }) })
    if (!now) tell(T.knock)
    if (++knocks > 1) pa('knock')
  })
  const seeB = $<HTMLButtonElement>('.vm-see')
  const sheet = (on: boolean) => { root.classList.toggle('is-sheet', on); if (on) $('.vm-hide').focus({ preventScroll: true }); else seeB.focus({ preventScroll: true }); snd.sfx('papel', { vol: 0.5 }) }
  seeB.addEventListener('click', () => sheet(true))
  $('.vm-hide').addEventListener('click', () => sheet(false))

  // ------------------------------------------------ it has had enough
  let sticking = false
  const enough = async (how: 'calm' | 'honey') => {
    if (gone || st === 'over') return
    if (st === 'busy') return void later(800, () => void enough(how))
    gone = true
    ending = how
    root.classList.remove('is-shelf')
    if (now) putAway(false)
    st = 'busy'
    root.classList.add('is-enough')
    root.dataset.mood = how === 'honey' ? '3' : '1'
    pa(how === 'honey' ? 'enough' : 'ten', true)
    shake(how === 'honey' ? 2.4 : 1.1, how === 'honey' ? 7 : 2.5)
    snd.note({ f: 70, to: 40, dur: 2, vol: 0.16, type: 'triangle', attack: 0.3 })
    tell(how === 'honey' ? T.honeyed : T.spit)
    later(reduced ? 100 : 700, () => toCup(credit ? paid : ['100', '10', '500', '100']))
    if (how === 'honey') honey()
    later(reduced ? 700 : how === 'honey' ? 4200 : 2300, () => {
      st = 'idle'
      credit = 0; paid = []; digits = ''; line()
      hum.set(0, 1.5)
      root.dataset.mood = '0'
      fall('sign')
      tell(how === 'honey' ? T.honeyed : T.spit)
    })
  }
  const honey = () => {
    const h = $<SVGGElement>('.m-honey')
    h.innerHTML = `<path class="h-a" d="M48 596H276V676Q282 700 268 728Q258 740 252 716Q246 700 236 712Q230 760 214 756Q202 750 204 716Q196 700 184 712Q178 748 164 742Q152 736 156 706Q142 694 132 712Q126 760 108 752Q96 744 100 712Q90 696 78 710Q70 728 60 712Q46 690 48 676z" fill="#f2a516"/><path d="M60 608H262V622H60z" fill="#ffd76b"/><path d="M72 634q2 40 0 58M118 640q-2 60 4 90M172 650q0 50 4 70M232 636q0 70 2 96" fill="none" stroke="#ffd76b" stroke-width="5" stroke-linecap="round"/>`
    ;[0, 0.5, 1.1, 1.8].forEach((a) => snd.note({ f: 210, to: 120, dur: 0.5, vol: 0.09, at: 0.8 + a, attack: 0.15 }))
    snd.hush({ f: 260, to: 160, q: 2, dur: 3, vol: 0.12, at: 0.7, attack: 1 })
    if (!reduced) gsap.fromTo(h, { scaleY: 0 }, { scaleY: 1, svgOrigin: '160 596', duration: 3, delay: 0.7, ease: 'sine.inOut' })
  }
  /** The sign, and what is pinned to it when somebody forced the machine. */
  const notice = () => sign().replace('</svg>', ending === 'honey' ? '<g transform="translate(116 22) rotate(5)"><path d="M0 0H92V44H0z" fill="#ffffff" stroke="#cbb98c" stroke-width="1.500"/><path d="M40 -8H54V10H40z" fill="#cdbf93"/><g font-size="12" text-anchor="middle" font-family="\'Courier Prime\',monospace" font-weight="700" fill="#2a1020"><text x="46" y="22">SERVICE</text><text x="46" y="36">REQUIRED</text></g></g></svg>' : '</svg>')
  const showSign = () => {
    sticking = true
    root.classList.add('has-item', 'is-sticking')
    $('.vm-item').hidden = false
    art.innerHTML = `<g class="k-in" transform="translate(66 34) scale(1.22)">${notice().replace('<svg ', '<svg width="220" height="260" ')}</g>`
    gripAt(200, 200, 80, T.stick[L])
    grip.style.translate = ''
    delete grip.dataset.way
    go.textContent = T.stick[L]
    go.hidden = false
    keep.hidden = drawer.hidden = true
    tell(ending === 'honey' ? `${T.sign[L]} ${T.signTyped[L]}` : T.sign, T.signName[L])
    later(700, () => pa('tape', true))
    arrive()
    lead(go)
  }
  const stick = () => {
    if (!sticking) return
    sticking = false
    go.hidden = grip.hidden = true
    const host = $('.vm-signed')
    const end = () => {
      gsap.set('.vm-prod', { clearProps: 'transform,opacity' })
      root.classList.remove('has-item', 'is-sticking')
      $('.vm-item').hidden = true
      tell('')
      host.innerHTML = notice() + '<i></i><i></i><i></i><i></i>'
      sfx('papel-grande', { vol: 0.5 })
      ;[0.1, 0.3, 0.5, 0.7].forEach((a) => snd.hush({ f: 3400, to: 5200, q: 1.2, dur: 0.1, vol: 0.12, at: a }))
      if (!reduced) gsap.fromTo(host.children, { opacity: 0 }, { opacity: 1, duration: 0.15, stagger: 0.18 })
      later(reduced ? 500 : 2600, () => finish(ending))
    }
    if (reduced) return end()
    const a = host.getBoundingClientRect()
    const b = art.getBoundingClientRect()
    gsap.to('.vm-prod', { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: (a.width / b.width) * 1.4, duration: 0.7, ease: 'power2.inOut', onComplete: end })
  }
  /** The tall can. There was a warning, and there was a drawer. */
  const blast = () => {
    st = 'over'
    gone = true
    ;[go, keep, drawer].forEach((b) => (b.hidden = true))
    now!.row.open = true
    if (!seen.includes('other-air')) { seen.push('other-air'); setNote('261.seen', seen); record('scp-261', seen.length, 'kinds') }
    table()
    tell(now!.good.is, now!.good.name[L], T.file[L])
    pa('out', true)
    // it swells for two seconds before the light: nobody is startled
    snd.hush({ f: 500, to: 3800, q: 0.7, dur: 2.4, vol: 0.16, attack: 2 }); snd.note({ f: 70, to: 240, dur: 2.4, vol: 0.1, attack: 1.8 })
    snd.hush({ f: 220, to: 60, q: 0.5, dur: 2.6, vol: 0.32, at: 2.2, attack: 0.25 }); snd.note({ f: 60, to: 30, dur: 2.4, vol: 0.24, at: 2.2, attack: 0.2 })
    cap(x('a long hiss, then one deep thud, already far away', 'um chiado comprido, depois um baque surdo, já longe'), 0)
    if (!reduced) gsap.to('.vm-prod', { keyframes: [{ x: 3 }, { x: -3 }, { x: 0 }], scale: 1.05, duration: 0.14, repeat: 14 })
    veil.style.background = '#ffb24a'
    gsap.killTweensOf(veil)
    gsap.to(veil, { opacity: 1, duration: reduced ? 0.2 : 2.4, delay: reduced ? 0 : 0.5, ease: 'power2.in' })
    later(reduced ? 900 : 4600, () => { gsap.killTweensOf('.vm-prod'); gsap.set('.vm-prod', { clearProps: 'transform' }); clear(); gsap.killTweensOf(veil); gsap.set(veil, { opacity: 0.8 }); finish('air') })
  }

  // ------------------------------------------------ the sheet, signed
  const endEl = $('.vm-end')
  const finish = (how: keyof typeof END) => {
    st = 'over'
    if (!rows.length) return
    record('scp-261', rows.length, 'day')
    setNote('261.end', how)
    const E = END[how]
    airEl.innerHTML = ''
    const rough = rows.some((r) => r.near || r.yen > 500 || r.off)
    const notes = [NOTE.nums[L].replace('{n}', rows.map((r) => r.num).join(', ')), how === 'air' ? '' : turned ? NOTE.rest[L] : rough ? NOTE.rough[L] : NOTE.slow[L]].filter(Boolean)
    endEl.className = `vm-end is-${how}`
    endEl.innerHTML = `<div class="vm-fin"><div class="vm-fin-t"><h2>${esc(E.h[L])}</h2>${E.p.map((p) => `<p>${esc(p[L])}</p>`).join('')}<div class="vm-fin-b"><button type="button">${esc((how === 'air' ? T.againAir : T.again)[L])}</button></div></div>
      <div class="vm-paper"><h3>${esc(T.sheet[L])}</h3><table><thead><tr>${T.cols.map((c) => `<th scope="col">${esc(c[L])}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => rowHtml(r, i)).join('')}</tbody></table>${notes.map((n) => `<p class="vm-note">${esc(n)}</p>`).join('')}</div></div>`
    endEl.hidden = false
    root.classList.add('is-end')
    $('.vm-stage').inert = $('.vm-desk').inert = true
    if (!reduced) gsap.fromTo('.vm-fin > *', { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: 'power3.out', clearProps: 'transform' })
    focusEnd(endEl.querySelector('h2')!)
    endEl.querySelector('button')!.addEventListener('click', again)
    main.querySelector('.vm')!.scrollIntoView({ block: 'start' })
  }
  const again = () => {
    snd.hush({ f: 2600, to: 5200, q: 1.1, dur: 0.4, vol: 0.14 }); sfx('papel-grande', { vol: 0.4 })
    gsap.killTweensOf(veil)
    gsap.to(veil, { opacity: 0, duration: 0.6 })
    endEl.hidden = true
    endEl.innerHTML = ''
    $('.vm-stage').inert = $('.vm-desk').inert = false
    root.classList.remove('is-end', 'is-enough', 'has-13', 'has-tray', 'has-item', 'is-sticking')
    $('.vm-signed').innerHTML = $('.m-honey').innerHTML = airEl.innerHTML = ''
    room.wall('#f7a1c0')
    st = 'idle'; heat = 0; credit = 0; paid = []; digits = ''; gone = false; tray = []; now = null; shelf = []; rows = day.rows = []; lastSale = 0; rested = false; extra = 0; turned = 0; sticking = false; cheat = false
    ;(['danger', 'hot', 'fast'] as Say[]).forEach((k) => said.delete(k))
    emptyCup(false)
    drawShelf(); table(); hands(); mood(); idle(); size()
    $<HTMLElement>('[data-c="100"]').focus({ preventScroll: true })
  }

  // ------------------------------------------------ someone who does not know what to do
  const help = stuck((n) => {
    if (now) return void (now.open || pa('open', true))
    if (tray.length) return
    pa(credit ? 'three' : n ? 'three' : 'slot', true)
    main.querySelector(credit ? '.vm-pad' : '[data-c="100"]')?.classList.add('is-hint')
    later(6000, () => main.querySelectorAll('.is-hint').forEach((e) => e.classList.remove('is-hint')))
  }, { after: 18, times: 3, when: () => st === 'idle' && scrollY < innerHeight * 0.5 })
  ctx.onEnd(() => help.stop())

  const ro = new ResizeObserver(size)
  ro.observe(stage)
  ctx.onEnd(() => ro.disconnect())
  root.classList.remove('is-end', 'has-item', 'is-off', 'has-13', 'is-shelf', 'is-cut')
  size()
  table()
  mood()
  idle()
}

export function view() {
  setHere(...HERE)
  const day = { rows: [] as Row[] }
  return scpPage({
    id: '261',
    body,
    mount: (ctx) => mount(ctx, day),
    file: {
      about: [
        x('A large black vending machine with no glass in the door, no brand, and a small keypad on the right. It was found in Yokohama, in an alley behind a big shopping centre, after a rumour on the internet about a magic machine. There was a handwritten sign on it, in Japanese: out of order.', 'Uma máquina de vendas grande e preta, sem vidro na porta, sem marca, com um teclado pequeno do lado direito. Foi achada em Yokohama, num beco atrás de um shopping, depois de um boato na internet sobre uma máquina mágica. Tinha um aviso escrito à mão, em japonês: fora de serviço.'),
        x('Put in yen, type three numbers, and a random snack comes out, almost always in a loud wrapper. The number has no effect at all. Inside there is only an ordinary machine, and it has never held any food. It will not work with the door open or with a camera inside.', 'Ponha ienes, digite três números e sai um lanche qualquer, quase sempre numa embalagem chamativa. O número não muda nada. Por dentro ela é uma máquina comum, e nunca teve comida ali. Não funciona de porta aberta nem com câmera dentro.'),
        x('Used many times in a row, or fed too much money at once, it starts to sell stranger and stranger things. With no power it still works, and gets there faster. In the log, two hours of rest calmed it down.', 'Usada muitas vezes seguidas, ou com dinheiro demais de uma vez, ela passa a vender coisas cada vez mais estranhas. Sem energia ela continua funcionando, e chega lá mais depressa. No registro, duas horas de descanso acalmaram a máquina.'),
      ],
      contain: [
        x('Only staff with level 2 clearance or higher may approve its use. Ten times a day at most, never more than 500 yen each time, unless a test is authorised.', 'Só quem tem nível 2 ou mais pode autorizar o uso. No máximo dez vezes por dia, e nunca mais de 500 ienes de cada vez, a não ser em teste aprovado.'),
        x('Every item is written down, with the money paid and the time since the last one. Health and Safety looks at it before anybody takes a bite. Whatever is dangerous, or useful, is confiscated and paid back.', 'Todo item é anotado, com o valor pago e o tempo desde o anterior. A equipe de saúde e segurança examina antes de alguém morder. O que for perigoso, ou útil, é apreendido e reembolsado.'),
      ],
    },
    ours: x('The products marked as real come from the article and from “Experiment Log 261 Ad De” by Dr Gears, from the SCP Wiki, also under CC BY-SA 3.0, and were redrawn by us. The other twenty products, the five places they come from, the safety officer, the pink room and the sign as the last thing it sells are SCPVerse’s own.', 'Os produtos marcados como verdadeiros vêm do artigo e do “Experiment Log 261 Ad De”, de Dr Gears, da SCP Wiki, também sob CC BY-SA 3.0, e foram redesenhados por nós. Os outros vinte produtos, os cinco lugares de onde eles vêm, a moça da Segurança Alimentar, a sala rosa e o aviso como última coisa vendida são invenção do SCPVerse.'),
  })
}
