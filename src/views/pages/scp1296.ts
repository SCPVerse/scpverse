// SCP-1296: a telephone line that delivers llamas. The leaflet gives the words, the salesman takes two questions, and then
// comes the only thing that is its own: the visitor drags "you are here" to another place, and the car is there. If they
// leave the page instead, it finds them on another one (scp1296-stray.ts). What came is kept in the field.
import { goPage } from '../../address'
import './scp1296.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { isCalm } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hush as silence, loop, sfx, voice, type Layer, type Through } from '../../audio/samples'
import { due, following, herd, openOrder, place, priceOf, sign, WORDS, type One, type Order, type Word } from './scp1296-herd'
import { booth, car, doorBox, field, INK, llama, phone, scene, vet, type Place } from './scp1296-art'
import { CAP, DRIVER, FAKE, FILE, HERE, MAN, ONE, OURS, PLAIN, PRICE, T, TELL, TIGHT, TOOK, VET, WORD, type ManKey } from './scp1296-lines'

/** ad: the leaflet. want, which, sum: on the telephone. plan: the order is on the road. road: in another place, waiting.
 *  shut: the closet door. sign: the slip. down: she is here. field: the end. */
type St = 'ad' | 'want' | 'which' | 'sum' | 'plan' | 'road' | 'shut' | 'sign' | 'down' | 'field'
interface Mem { st: St; at: Place; w: Word[]; o: Order | null; got: One[]; asked: number }

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

function mount(ctx: PageCtx, mem: Mem) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const lh = $('.lh')
  const back = $('.lh-back')
  const front = $('.lh-front')
  const sheet = $('.lh-sheet')
  const strips = $<HTMLButtonElement>('.lh-strips')
  const words = [...main.querySelectorAll<HTMLButtonElement>('.lh-w')]
  const plan = $('.lh-plan')
  const pin = $('.lh-pin')
  const tel = $<HTMLButtonElement>('.lh-tel')
  const bub = $('.lh-bub')
  const acts = $('.lh-acts')
  const slip = $('.lh-slip')
  const cv = $<HTMLCanvasElement>('.lh-slip canvas')
  const later = $('.lh-later')
  const doorB = $<HTMLButtonElement>('.lh-door')
  const see = $<HTMLButtonElement>('.lh-see')
  const sr = $('.lh-sr')
  const folk = $('.lh-folk')

  let alive = true
  let W = 0
  let H = 0
  let G = 0
  const wide = () => W >= 760 && W > H * 0.9
  const tweens = new Set<gsap.core.Animation>()
  const tw = <A extends gsap.core.Animation>(t: A) => (tweens.add(t), t)
  const stops = new Set<() => void>()
  const play = (name: string, o?: Parameters<typeof sfx>[1]) => void stops.add(sfx(name, o))
  /** Timers of the moment: any change of place ends them. */
  let timers: number[] = []
  const soon = (ms: number, fn: () => void) => void timers.push(ctx.later(ms, fn))
  const calmDown = () => (timers.forEach(clearTimeout), (timers = []))
  const focus = (e?: HTMLElement | null) => e && ctx.later(60, () => e.isConnected && !e.hidden && e.focus({ preventScroll: true }))

  // ------------------------------------------------ sounds
  const horn = (far = false) => {
    const v = far ? 0.012 : 0.05
    for (const at of [0, 260]) ctx.later(at, () => { for (const f of [392, 494]) note({ f, type: 'square', dur: at ? 0.34 : 0.14, vol: v * 0.5, attack: 0.03 }), note({ f: f / 2, type: 'triangle', dur: at ? 0.34 : 0.14, vol: v, attack: 0.03 }) })
    cap(far ? CAP.far : CAP.horn)
  }
  /** What llamas say. */
  const hum = (vol = 0.02, pan = 0) => { const f = 250 + Math.random() * 130; note({ f, to: f * 1.16, type: 'triangle', dur: 0.32, vol, attack: 0.09, pan }); ctx.later(330, () => note({ f: f * 1.14, to: f * 0.9, type: 'triangle', dur: 0.36, vol: vol * 0.8, attack: 0.05, pan })) }
  let putt = 0
  const engine = (on: boolean) => {
    clearInterval(putt)
    if (!on) return
    cap(CAP.engine)
    putt = window.setInterval(() => { note({ f: 62 + Math.random() * 14, to: 46, type: 'sawtooth', dur: 0.075, vol: 0.04 }); hush({ f: 170, q: 0.9, dur: 0.06, vol: 0.05 }) }, 105)
  }
  const spitSound = (pan: number) => { hush({ f: 900, to: 2600, q: 1.4, dur: 0.12, vol: 0.09, pan }); ctx.later(190, () => hush({ f: 520, to: 260, q: 1.2, dur: 0.09, vol: 0.09, pan })); cap(CAP.spit) }
  let air: Layer | null = null
  const around = (name: string | null, vol = 0.12) => { air?.stop(0.6); air = name ? loop(name, vol) : null }

  // ------------------------------------------------ who speaks
  let turn = 0
  const shut = () => { turn++; bub.hidden = true; silence() }
  /** The words are on the screen at once; `then` comes when they were heard, or had time to be read. */
  const say = (who: Text, t: string, keys: string[], through: Through, then?: () => void) => {
    const me = ++turn
    silence()
    bub.innerHTML = `<b>${esc(who[L])}</b><span>${esc(t)}</span>`
    bub.hidden = false
    bub.classList.remove('is-new')
    void bub.offsetWidth
    bub.classList.add('is-new')
    void (async () => {
      let heard = false
      for (const k of keys) {
        const v = await voice(`1296.${k}`, { through })
        if (!alive || me !== turn) return v.stop()
        heard ||= v.on
        await v.done
        if (!alive || me !== turn) return
      }
      ctx.later(heard ? 250 : lim(700 + t.length * 48, 1300, 5200), () => alive && me === turn && then?.())
    })()
  }
  const man = (k: ManKey, then?: () => void) => say(T.salesman, MAN[k][L], [k], 'phone', then)

  // ------------------------------------------------ the picture
  const svg = (inner: string) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${inner}</svg>`
  const onCall = () => mem.st === 'want' || mem.st === 'which' || mem.st === 'sum'
  const indoors = () => onCall() || mem.st === 'ad' || mem.st === 'plan'
  const lay = () => {
    const big = wide()
    const top = big ? H * 0.78 : H - (H < 700 ? 166 : 176)
    const sh = big ? Math.min(top - 100, 640) : 0
    // on a short phone the leaflet needs the whole wall, and the window goes
    const free = lim(top - 494, 0, 170)
    const wh = big ? H * 0.42 : free < 60 ? 0 : free
    const win = big ? { x: W * 0.05, y: 100, w: W * 0.44, h: wh } : { x: 14, y: 66, w: W - 28, h: wh }
    const sw = big ? Math.min(460, W * 0.36, sh * 0.78) : W - 28
    const sx = big ? W * 0.55 + (W * 0.4 - sw) / 2 : 14
    const sy = big ? 88 : wh ? win.y + wh + 14 : 76
    for (const [k, v] of Object.entries({ sx, sy, sw, sh: big ? sh : top - sy - 8, top, wx: win.x, wy: win.y, ww: win.w, wh: win.h })) lh.style.setProperty(`--${k}`, `${Math.round(v)}px`)
    return { top, win }
  }
  /** The herd, small, through the window of the booth. */
  const beasts = (win: { x: number; y: number; w: number; h: number }) => herd().filter((o) => !o.w.includes('fast')).slice(0, 7).map((o, i) => {
    const k = (win.h / 380) * (o.w.includes('big') && !o.w.includes('small') ? 1 : o.w.includes('small') && !o.w.includes('big') ? 0.36 : 0.64)
    return `<g transform="translate(${win.x + win.w * (0.12 + ((i * 0.37) % 0.82))} ${win.y + win.h * (0.7 + (i % 3) * 0.035)}) scale(${(i % 2 ? -k : k).toFixed(3)} ${k.toFixed(3)})">${llama(o)}</g>`
  }).join('')
  const carK = () => Math.min(1.85, (W * 0.94) / 366, (G - 70) / 235)
  const carSvg = (o: Order) => car({ d: o.d, n: o.n, brand: T.brand[L], ad: L === 'en' ? 'WHEREVER YOU GO' : 'AONDE VOCÊ FOR' })
  const wrap = (inner: string, x: number, y: number, k: number, cls = '') => `<g class="${cls}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})">${inner}</g>`
  /** Where the car stops: its left end. In the closet it stops with the driver at the door. */
  const stop = () => (mem.at === 'closet' ? doorBox(W, H, G).x + doorBox(W, H, G).w * 0.36 - 160 * closetK() : wide() ? W * 0.56 - 180 * carK() : (W - 360 * carK()) / 2)
  const closetK = () => Math.min(wide() ? 2.1 : 1.5, doorBox(W, H, G).h / 165)
  const paint = () => {
    W = lh.clientWidth
    H = lh.clientHeight
    G = Math.round(H * (wide() ? 0.67 : 0.52))
    const { top, win } = lay()
    root.dataset.st = mem.st
    root.dataset.at = indoors() ? 'in' : mem.st === 'field' ? 'field' : mem.at
    front.innerHTML = ''
    if (indoors()) back.innerHTML = svg(booth(W, H, win, top, beasts(win)))
    else if (mem.st === 'field') back.innerHTML = svg(field(W, H, H * 0.36, Math.min(12, herd().length)))
    else {
      back.innerHTML = svg(scene(mem.at, W, H, G, T.narrow[L]))
      const o = mem.o!
      const here = mem.st === 'sign' || mem.st === 'down'
      if (mem.at === 'closet') {
        const d = doorBox(W, H, G)
        const k = closetK()
        front.innerHTML = svg(`<defs><clipPath id="lh-clip"><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}"/></clipPath></defs><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="#5d6f78"/><g clip-path="url(#lh-clip)"><rect x="${d.x}" y="${G - 40}" width="${d.w}" height="60" fill="#8d979c"/>${wrap(carSvg(o), stop(), G - 8, k, 'lh-car')}</g><g class="lh-leaf"${here ? ' style="display:none"' : ''}><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="#e4a763" stroke="${INK}" stroke-width="5"/><path d="M${d.x + 26} ${d.y + 28}h${d.w - 52}v${d.h * 0.36}h${52 - d.w}zM${d.x + 26} ${d.y + d.h * 0.52}h${d.w - 52}v${d.h * 0.38}h${52 - d.w}z" fill="none" stroke="#a96c35" stroke-width="5"/></g>`)
        Object.assign(doorB.style, { left: `${d.x}px`, top: `${d.y}px`, width: `${d.w}px`, height: `${d.h}px` })
      } else {
        const px = stop()
        front.innerHTML = svg(here ? wrap(carSvg(o), px, G, carK(), 'lh-car') : '')
      }
      if (mem.st === 'down') front.innerHTML += svg(`<g class="lh-got">${came()}</g>`)
    }
    tel.innerHTML = `${phone(onCall())}<span class="lh-into" aria-hidden="true">${T.into[L]}</span>`
    see.hidden = !(mem.st === 'ad' && herd().length > 0)
    sheet.hidden = !(mem.st === 'ad' || onCall())
    plan.hidden = mem.st !== 'plan'
    tel.hidden = !indoors()
    slip.hidden = !(mem.st === 'sign' || mem.st === 'down')
    doorB.hidden = mem.st !== 'shut'
    folk.hidden = mem.st !== 'field'
    strips.disabled = mem.st !== 'ad'
    words.forEach((b) => {
      const k = b.dataset.w as Word
      const on = mem.w.includes(k)
      b.classList.toggle('is-in', on)
      b.setAttribute('aria-label', (mem.st === 'which' ? (on ? T.takeBack[L] : T.add[L]) : '') + WORD[k].ad[L].toLowerCase())
      b.setAttribute('aria-pressed', String(on))
      b.disabled = mem.st !== 'which'
    })
  }
  /** What came down, in front of the car. */
  const sizeOf = (w: Word[]) => (w.includes('big') === w.includes('small') ? 1 : w.includes('big') ? 1.65 : 0.5)
  const came = () => {
    const g = mem.got
    const y = wide() ? Math.min(H - 40, G + 96) : Math.min(H - 250, G + (g.length > 1 ? 64 : 84))
    const u = wide() ? 1.5 : g.length > 1 ? 0.82 : 1.05
    return g.map((o, i) => {
      const k = u * sizeOf(o.w)
      const x = wide() ? W * 0.17 + i * 165 : g.length > 1 ? W * (0.2 + i * 0.29) : W * 0.42
      return wrap(`<g class="lh-one-in">${llama(o)}</g>`, x, y + (i % 2) * 14, k)
    }).join('')
  }
  const button = (t: Text, a: string, cls = '') => `<button type="button" class="lh-b${cls ? ` ${cls}` : ''}" data-a="${a}">${t[L]}</button>`
  const doing = (...b: string[]) => void (acts.innerHTML = b.join(''))
  const go = (st: St) => {
    calmDown()
    mem.st = st
    paint()
  }

  // ------------------------------------------------ the leaflet and the telephone
  const torn = () => getNote<number>('1296.torn', 0) % 7
  const drawStrips = () => {
    const gone = torn()
    strips.innerHTML = Array.from({ length: 7 }, (_, i) => `<i class="${i < gone ? 'is-gone' : ''}"><b><u>${T.dial[L]} </u>${T.strip[L]}</b></i>`).join('') + `<span class="sr-only">${T.tear[L]}</span>`
  }
  const wag = () => { strips.classList.remove('is-wag'); void strips.offsetWidth; strips.classList.add('is-wag') }
  const ad = () => {
    mem.w = []
    mem.asked = 0
    shut()
    doing()
    drawStrips()
    go('ad')
    around('ventilacao', 0.05)
  }
  const tear = (el?: HTMLElement) => {
    if (mem.st !== 'ad') return
    help.ok()
    const s = el && !el.classList.contains('is-gone') ? el : strips.querySelector<HTMLElement>('i:not(.is-gone)')!
    play('papel', { vol: 0.5 })
    hush({ f: 2600, to: 1200, q: 0.8, dur: 0.22, vol: 0.09 })
    setNote('1296.torn', torn() + 1)
    mem.st = 'want'
    strips.disabled = true
    const [a, b] = [s.getBoundingClientRect(), tel.getBoundingClientRect()]
    const y0 = Number(gsap.getProperty(s, 'y')) || 0
    tw(gsap.to(s, { x: b.left + b.width * 0.45 - a.left, y: y0 + b.top + b.height * 0.5 - a.top - a.height / 2, rotate: 84, scale: 0.6, duration: reduced ? 0.01 : 0.55, ease: 'power2.inOut', onComplete: dial }))
  }
  const dial = () => {
    play('telefone-tira', { vol: 0.5 })
    drawStrips()
    paint()
    // he answers before the first ring is over
    soon(reduced ? 200 : 480, () => {
      let off = () => {}
      off = sfx('telefone', { vol: 0.12, rate: 1.3 })
      stops.add(off)
      soon(620, () => {
        off()
        note({ f: 180, to: 90, dur: 0.05, vol: 0.09 })
        want()
      })
    })
  }
  /** Behind him, on the line: count them, if you like. */
  const behind = () => {
    if (!onCall()) return
    hum(0.011, -0.3 + Math.random() * 0.6)
    ctx.later(1500 + Math.random() * 2600, behind)
  }
  const want = () => {
    go('want')
    man('hello')
    cap(CAP.hum)
    ctx.later(1200, behind)
    doing(button(T.yes, 'yes', 'is-main'), button(T.no, 'no'), button(T.firm, 'firm', 'is-soft'))
    focus(acts.querySelector<HTMLElement>('button'))
  }
  let noes = 0
  const no = () => {
    if (noes++) return hang('bye')
    man('sure')
  }
  const which = () => {
    help.ok()
    go('which')
    man('which')
    doing(button(T.done, 'done', 'is-main'), button(T.firm, 'firm', 'is-soft'))
    focus(words[0])
  }
  const firm = () => {
    if (mem.asked++) return hang('two')
    // a deep breath
    hush({ f: 700, to: 1500, q: 0.6, dur: 0.8, vol: 0.05, attack: 0.4 })
    cap(CAP.breath)
    const me = ++turn
    bub.innerHTML = `<b>${T.salesman[L]}</b><span>…</span>`
    ctx.later(1000, () => alive && me === turn && onCall() && man('firm'))
  }
  const hang = (k: ManKey) => {
    mem.st = 'sum'
    doing()
    words.forEach((b) => (b.disabled = true))
    man(k, () => {
      play('telefone-poe', { vol: 0.6 })
      cap(CAP.click)
      noes = 0
      ad()
      wag()
      focus(strips)
    })
  }
  const speak = (k: Word) => {
    if (mem.st !== 'which') return
    help.ok()
    if (mem.w.includes(k)) {
      mem.w = mem.w.filter((q) => q !== k)
      play('caneta', { vol: 0.3 })
      return paint()
    }
    if (mem.w.length >= 3) return man('full')
    mem.w = [...mem.w, k]
    paint()
    play('caneta', { vol: 0.35 })
    tel.classList.remove('is-hit')
    void tel.offsetWidth
    tel.classList.add('is-hit')
    say(T.salesman, WORD[k].say[L], [`w.${k}`], 'phone')
  }
  const sum = () => {
    if (mem.st !== 'which') return
    help.ok()
    go('sum')
    doing()
    const w = WORDS.filter((k) => mem.w.includes(k))
    const p = priceOf(w)
    // an alpaca is not a llama, and three are not one: he only says "one llama" when it is
    const lead = w.length ? (w.includes('three') || w.includes('alpaca') ? [] : [{ k: 'one', t: ONE }]) : [{ k: 'plain', t: PLAIN.say }]
    const list = [...lead, ...w.map((k) => ({ k: `w.${k}`, t: WORD[k].say })), { k: `p.${p}`, t: PRICE[p].say }]
    say(T.salesman, list.map((i) => i.t[L]).join(' '), list.map((i) => i.k), 'phone', () => {
      // from here on it is on the road, whether they hear the end of the sentence or not
      mem.o = place(w)
      man('go', () => {
        play('telefone-poe', { vol: 0.6 })
        cap(CAP.click)
        onRoad()
      })
    })
  }

  // ------------------------------------------------ somewhere else
  const onRoad = () => {
    go('plan')
    doing()
    around('ventilacao', 0.05)
    // his last words stay in the air
    bub.innerHTML = `<b>${T.salesman[L]}</b><span>${MAN.go[L]}</span>`
    bub.hidden = false
    gsap.set(pin, { x: 0, y: 0 })
    if (!reduced) tw(gsap.fromTo(plan, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }))
    play('papel-grande', { vol: 0.35 })
    focus(plan.querySelector<HTMLElement>('[data-p]'))
  }
  const rooms = [...plan.querySelectorAll<HTMLElement>('[data-p]')]
  let leaving = false
  const leave = (to: HTMLElement) => {
    if (leaving || mem.st !== 'plan') return
    help.ok()
    leaving = true
    const [a, b] = [pin.getBoundingClientRect(), to.getBoundingClientRect()]
    const [px, py] = [Number(gsap.getProperty(pin, 'x')), Number(gsap.getProperty(pin, 'y'))]
    note({ f: 660, to: 520, dur: 0.08, vol: 0.03 })
    tw(gsap.to(pin, { x: px + b.left + b.width / 2 - a.left - a.width / 2, y: py + b.top + b.height * 0.62 - a.top - a.height / 2, duration: reduced ? 0.01 : 0.35, ease: 'power2.out', onComplete: () => {
      leaving = false
      const p = to.dataset.p!
      if (p === 'exit') return goPage('/rooms')
      mem.at = p as Place
      road()
    } }))
  }
  const NOISE: Record<Place, [string, number]> = { booth: ['vento', 0.1], roof: ['vento', 0.2], base: ['ventilacao', 0.16], closet: ['ventilacao', 0.04] }
  const road = () => {
    shut()
    doing()
    go('road')
    around(...NOISE[mem.at])
    play(mem.at === 'closet' ? 'porta-madeira' : mem.at === 'roof' ? 'passo-concreto' : 'porta-metal', { vol: 0.35 })
    soon(reduced ? 500 : 1300, () => {
      later.textContent = T.later[L].replace('{t}', TOOK[Math.floor(Math.random() * TOOK.length)][L])
      later.hidden = false
      soon(1700, arrive)
    })
  }
  const arrive = () => {
    if (mem.at === 'closet') {
      horn()
      go('shut')
      sr.textContent = TELL.shut[L]
      return focus(doorB)
    }
    mem.st = 'sign'
    paint()
    slip.hidden = true
    const el = front.querySelector<SVGGElement>('.lh-car')!
    if (reduced) {
      horn()
      return soon(300, meet)
    }
    engine(true)
    soon(350, horn)
    lh.classList.add('is-moving')
    const x = stop()
    const k = carK()
    const p = { x: W + 20 }
    const put = () => el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${G}) scale(${k.toFixed(3)})`)
    put()
    tw(gsap.to(p, { x, duration: 1.5, ease: 'power2.out', onUpdate: put, onComplete: () => {
      lh.classList.remove('is-moving')
      engine(false)
      hush({ f: 1700, to: 900, q: 5, dur: 0.16, vol: 0.03 })
      meet()
    } }))
  }
  const openDoor = () => {
    if (mem.st !== 'shut') return
    help.ok()
    play('porta-madeira', { vol: 0.5 })
    const leaf = front.querySelector<SVGGElement>('.lh-leaf')!
    doorB.hidden = true
    const d = doorBox(W, H, G)
    const p = { k: 1 }
    tw(gsap.to(p, { k: 0.02, duration: reduced ? 0.01 : 0.55, ease: 'power2.in', onUpdate: () => leaf.setAttribute('transform', `translate(${d.x} 0) scale(${p.k} 1) translate(${-d.x} 0)`), onComplete: () => {
      mem.st = 'sign'
      paint()
      slip.hidden = true
      meet()
    } }))
  }
  const meet = () => {
    const o = mem.o!
    const [t, k] = o.w.includes('alpaca') ? [FAKE, 'd.alpaca'] : mem.at === 'closet' ? [TIGHT, 'd.tight'] : [DRIVER[o.d], `d.${o.d}`]
    later.hidden = true
    sr.textContent = TELL.car[L]
    hum(0.03, 0.3)
    say(T.driver, t[L], [k], 'dry')
    slipUp()
  }
  const slipUp = () => {
    const o = mem.o!
    mem.st = mem.st === 'down' ? 'down' : 'sign'
    root.dataset.st = mem.st
    const names = o.w.filter((k) => k !== 'three')
    const many = o.w.includes('three') ? 3 : 1
    const alp = names[names.indexOf('alpaca')]
    const each = (t: string) => many < 2 ? t : L === 'en' ? t.replace('a lawyer', 'lawyers') : t === 'de mau humor' ? t : t.replace(/ível$/, 'ívei').replace(/ul$/, 'ui') + 's'
    slip.querySelector('.lh-what')!.textContent = `${many} ${alp ? `alpaca${many > 1 ? 's' : ''}` : L === 'en' ? (many > 1 ? 'llamas' : 'llama') : many > 1 ? 'lhamas' : 'lhama'}${names.some((k) => k !== alp) ? `: ${names.filter((k) => k !== alp).map((k) => each(WORD[k].ad[L].toLowerCase())).join(', ')}` : ''}`
    slip.querySelector('.lh-sum')!.innerHTML = `${T.total[L]} <b>${PRICE[o.p].n[L]}</b>`
    slip.classList.toggle('is-given', mem.st === 'down')
    slip.hidden = false
    inkUp()
    if (mem.st === 'sign') {
      doing(button(T.signNow, 'sign', 'is-key'))
      play('papel', { vol: 0.4 })
      if (!reduced) tw(gsap.fromTo(slip, { y: 60 }, { y: 0, duration: 0.35, ease: 'power2.out' }))
      focus(acts.querySelector<HTMLElement>('button'))
    }
  }

  // ------------------------------------------------ the slip
  let pen: CanvasRenderingContext2D | null = null
  let ink = 0
  let wrote = false
  const inkUp = () => {
    const r = cv.getBoundingClientRect()
    const dpr = Math.min(2, devicePixelRatio || 1)
    if (!cv.clientWidth) return
    cv.width = Math.round(cv.clientWidth * dpr)
    cv.height = Math.round(cv.clientHeight * dpr)
    pen = cv.getContext('2d')!
    pen.scale(cv.width / r.width, cv.height / r.height)
    Object.assign(pen, { strokeStyle: '#27457f', lineWidth: 3, lineCap: 'round', lineJoin: 'round' })
    ink = 0
    wrote = false
    if (mem.st === 'down') scrawl(1)
  }
  const mark = (k: number): [number, number] => [cv.clientWidth * (0.2 + k * 0.6), cv.clientHeight * (0.55 + Math.sin(k * 19) * 0.24 * (1 - k * 0.6))]
  const scrawl = (k: number) => {
    if (!pen) return
    pen.beginPath()
    for (let i = 0; i <= 60 * k; i++) pen.lineTo(...mark(i / 60))
    pen.stroke()
  }
  let last: [number, number] | null = null
  const dot = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  cv.addEventListener('pointerdown', (e) => {
    if (mem.st !== 'sign' || wrote || e.button) return
    cv.setPointerCapture(e.pointerId)
    last = dot(e)
    play('caneta', { vol: 0.3 })
  })
  cv.addEventListener('pointermove', (e) => {
    if (!last || !pen) return
    const p = dot(e)
    ink += Math.hypot(p[0] - last[0], p[1] - last[1])
    pen.beginPath()
    pen.moveTo(...last)
    pen.lineTo(...p)
    pen.stroke()
    last = p
  })
  const up = () => {
    if (!last) return
    last = null
    if (ink > 50) signed()
  }
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', () => void (last = null))
  const signKey = () => {
    if (mem.st !== 'sign' || wrote) return
    wrote = true
    play('caneta', { vol: 0.5 })
    const p = { k: 0 }
    tw(gsap.to(p, { k: 1, duration: reduced ? 0.01 : 0.6, ease: 'none', onUpdate: () => scrawl(p.k), onComplete: () => signed() }))
  }
  const signed = () => {
    if (mem.st !== 'sign' || !mem.o) return
    help.ok()
    wrote = true
    shut()
    const o = mem.o
    mem.got = sign(o)
    mem.st = 'down'
    root.dataset.st = 'down'
    const first = o.w.find((k) => k === 'fast') ?? o.w.find((k) => k === 'invisible') ?? o.w.find((k) => k !== 'three') ?? o.w[0]
    const words = [first, ...o.w.filter((k) => k !== first)].filter(Boolean).slice(0, 2)
    const line = o.w.length ? words.map((k) => WORD[k].note[L]).join(' ') : PLAIN.note[L]
    slip.querySelector('.lh-note')!.textContent = line
    doing()
    soon(260, () => {
      slip.classList.add('is-given')
      play('carimbo', { vol: 0.5 })
    })
    soon(700, () => {
      front.insertAdjacentHTML('beforeend', svg(`<g class="lh-got">${came()}</g>`))
      const fast = o.w.includes('fast')
      if (fast) hush({ f: 400, to: 2400, q: 0.8, dur: 0.5, vol: 0.12 })
      else {
        play('passo-concreto', { vol: 0.35 })
        ctx.later(500, () => hum(0.045))
      }
      const all = front.querySelectorAll('.lh-one-in')
      if (!reduced) tw(gsap.fromTo(all, { x: fast ? -30 : 90, y: fast ? 0 : -54, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.55, stagger: 0.18, ease: 'bounce.out' }))
      sr.textContent = `${T.given[L]}. ${line}`
      doing(button(fast ? T.chase : mem.got.length > 1 ? T.fields : T.field, 'field', 'is-main'))
      focus(acts.querySelector<HTMLElement>('button'))
    })
  }

  // ------------------------------------------------ the field
  interface Beast { el: HTMLButtonElement; o: One; x: number; y: number; f: number }
  let beastsIn: Beast[] = []
  const spots = (k: number) => {
    const big = wide()
    const top = H * 0.36 + 120
    const bottom = big ? H - 40 : H - 96
    const cols = big ? 5 : 3
    const rows = Math.max(1, Math.ceil(k / cols))
    // the biologist stands on the right, or in the corner of a phone
    const span = big ? W * 0.8 : W
    return Array.from({ length: k }, (_, i) => {
      const r = Math.floor(i / cols)
      const n = Math.min(cols, k - r * cols)
      const depth = rows === 1 ? (big ? 0.72 : 0.6) : r / (rows - 1)
      const near = k < 4 ? 1.75 : k < 6 ? 1.3 : 1
      return { cell: span / n, x: (span * ((i % cols) + 0.5 + (rows > 1 ? (r % 2 ? 0.16 : -0.06) : 0))) / n, y: top + (bottom - top) * depth, k: (big ? 0.82 : 0.56) * near * (0.78 + depth * 0.34) }
    })
  }
  const nameOf = (o: One) => `${L === 'en' ? 'Llama' : 'Lhama'}${o.w.length ? `: ${o.w.map((k) => WORD[k].ad[L].toLowerCase()).join(', ')}` : ''}`
  const meadow = () => {
    const all = herd()
    const pos = spots(all.length)
    const fresh = new Set(all.slice(-mem.got.length || all.length))
    folk.innerHTML = ''
    beastsIn = all.map((o, i) => {
      const p = pos[i]
      const k = Math.min(p.k * sizeOf(o.w), (p.cell * 1.3) / 172)
      const [w, h] = [Math.max(46, 172 * k), Math.max(46, 204 * k)]
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'lh-one'
      el.dataset.i = String(i)
      el.setAttribute('aria-label', nameOf(o))
      const x = lim(p.x, w / 2 + 6, W - w / 2 - 6)
      Object.assign(el.style, { left: `${x - w / 2}px`, top: `${p.y - h}px`, width: `${w}px`, height: `${h}px`, zIndex: String(Math.round(p.y)) })
      const f = i % 2 ? -1 : 1
      el.innerHTML = `<svg viewBox="-86 -200 172 204" aria-hidden="true"><g class="lh-face" transform="scale(${f} 1)">${llama(o)}</g></svg>`
      folk.append(el)
      return { el, o, x, y: p.y, f }
    })
    folk.insertAdjacentHTML('beforeend', `<div class="lh-vet" aria-hidden="true"><svg viewBox="-60 -196 104 204">${vet}</svg></div>`)
    if (!reduced && mem.got.length) beastsIn.filter((b) => fresh.has(b.o)).forEach((b, i) => tw(gsap.from(b.el, { x: -b.x - 160, duration: b.o.w.includes('fast') ? 0.35 : 1.5, delay: 0.2 * i, ease: b.o.w.includes('fast') ? 'none' : 'power1.out' })))
  }
  const face = (b: Beast, f: number) => {
    b.f = f
    b.el.querySelector('.lh-face')!.setAttribute('transform', `scale(${f} 1)`)
  }
  const mouth = (b: Beast) => { const k = b.el.clientWidth / 172; const s = b.el.querySelector('svg')!.clientWidth / 172; return [b.x + b.f * 84 * Math.min(k, s), b.y - 146 * Math.min(k, s)] as const }
  /** They look at each other, and their aim is good. */
  const spit = (b: Beast, back = false) => {
    const near = beastsIn.filter((q) => q !== b).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0]
    if (near) face(b, near.x < b.x ? -1 : 1)
    const [x, y] = mouth(b)
    const to = near ? mouth(near) : [x + b.f * 120, b.y + 6]
    const pan = lim((b.x / W) * 2 - 1, -0.8, 0.8)
    spitSound(pan)
    sr.textContent = near ? TELL.spit[L] : ''
    const drop = document.createElement('i')
    drop.className = 'lh-drop'
    folk.append(drop)
    const p = { k: 0 }
    const [tx, ty] = [near ? (to[0] + near.x) / 2 : to[0], to[1]]
    tw(gsap.to(p, { k: 1, duration: reduced ? 0.01 : 0.32, ease: 'none', onUpdate: () => (drop.style.transform = `translate(${x + (tx - x) * p.k}px, ${y + (ty - y) * p.k - Math.sin(p.k * Math.PI) * 26}px)`), onComplete: () => {
      drop.classList.add('is-hit')
      ctx.later(700, () => drop.remove())
      if (!near) return
      near.el.classList.add('is-hit')
      ctx.later(500, () => near.el.classList.remove('is-hit'))
      if (!back) ctx.later(850, () => near.el.isConnected && mem.st === 'field' && spit2(near, b))
    } }))
  }
  const spit2 = (a: Beast, at: Beast) => { face(a, at.x < a.x ? -1 : 1); spit(a, true) }
  const idle = () => {
    if (mem.st !== 'field') return
    const b = beastsIn[Math.floor(Math.random() * beastsIn.length)]
    if (b && !reduced) face(b, -b.f)
    if (Math.random() < 0.6) hum(0.018, b ? (b.x / W) * 1.4 - 0.7 : 0)
    soon(3200 + Math.random() * 3600, idle)
  }
  const toField = () => {
    help.ok()
    shut()
    later.hidden = true
    go('field')
    around('vento', 0.1)
    meadow()
    doing(button(T.again, 'again', 'is-main'))
    focus(acts.querySelector<HTMLElement>('button'))
    sr.textContent = T.herdOf[L]
    if (mem.got.length) {
      const more = herd().length > mem.got.length ? 1 : 0
      soon(reduced ? 300 : 1500, () => say(T.vet, VET[more][L], [`vet.${more}`], 'dry', () => ctx.later(2600, () => mem.st === 'field' && (bub.hidden = true))))
    }
    // the oldest one has heard that horn before
    if (beastsIn.length > 1) soon(reduced ? 6000 : 9000, () => {
      horn(true)
      beastsIn[0].el.classList.add('is-up')
      sr.textContent = TELL.oldest[L]
      soon(1300, () => beastsIn.slice(1).forEach((b) => b.el.classList.add('is-up')))
      soon(3600, () => beastsIn.forEach((b) => b.el.classList.remove('is-up')))
    })
    soon(3000, idle)
  }

  // ------------------------------------------------ hands
  let dragged = -1e4
  const real = () => performance.now() - dragged > 250
  /** Follows the hand one to one from where it was taken. */
  const drag = (el: HTMLElement, grip: HTMLElement, o: { can(): boolean; start?(e: PointerEvent): HTMLElement; move?(x: number, y: number): void; drop(x: number, y: number, dy: number): boolean; onlyDown?: boolean }) => {
    let g: { x: number; y: number; id: number; far: boolean; el: HTMLElement } | null = null
    grip.addEventListener('pointerdown', (e) => {
      if (e.button || g || !o.can()) return
      g = { x: e.clientX, y: e.clientY, id: e.pointerId, far: false, el: o.start?.(e) ?? el }
      gsap.killTweensOf(g.el)
    })
    const move = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return
      const [x, y] = [e.clientX - g.x, e.clientY - g.y]
      if (!g.far && Math.hypot(x, y) > 6) {
        g.far = true
        g.el.classList.add('is-held')
        try { grip.setPointerCapture(e.pointerId) } catch { /* the finger is gone */ }
      }
      if (!g.far) return
      gsap.set(g.el, o.onlyDown ? { x: x * 0.25, y: Math.max(0, y) } : { x, y })
      o.move?.(e.clientX, e.clientY)
    }
    const end = (e: PointerEvent, lost: boolean) => {
      if (!g || e.pointerId !== g.id) return
      const was = g
      g = null
      was.el.classList.remove('is-held')
      if (was.far) dragged = performance.now()
      if (was.far && !lost && o.drop(e.clientX, e.clientY, e.clientY - was.y)) return
      if (was.far) tw(gsap.to(was.el, { x: 0, y: 0, duration: reduced ? 0.01 : 0.3, ease: 'power2.out' }))
    }
    grip.addEventListener('pointermove', move)
    grip.addEventListener('pointerup', (e) => end(e, false))
    grip.addEventListener('pointercancel', (e) => end(e, true))
  }
  const over = (el: HTMLElement, x: number, y: number, more = 0) => { const r = el.getBoundingClientRect(); return x > r.left - more && x < r.right + more && y > r.top - more && y < r.bottom + more }
  let held: HTMLElement | null = null
  drag(strips, strips, {
    can: () => mem.st === 'ad',
    onlyDown: true,
    start: (e) => {
      const list = [...strips.querySelectorAll<HTMLElement>('i:not(.is-gone)')]
      held = list.reduce((a, b) => { const c = (q: HTMLElement) => { const r = q.getBoundingClientRect(); return Math.abs(e.clientX - r.left - r.width / 2) }; return c(b) < c(a) ? b : a })
      return held
    },
    drop: (_x, _y, dy) => (dy > 34 ? (tear(held!), true) : false),
  })
  strips.addEventListener('click', () => real() && tear())
  for (const b of words) {
    drag(b, b, {
      can: () => mem.st === 'which' && !b.disabled,
      move: (x, y) => tel.classList.toggle('is-near', over(tel, x, y, 30)),
      drop: (x, y) => {
        tel.classList.remove('is-near')
        if (over(tel, x, y, 30) && !mem.w.includes(b.dataset.w as Word)) speak(b.dataset.w as Word)
        return false
      },
    })
    b.addEventListener('click', () => real() && speak(b.dataset.w as Word))
  }
  const under = (x: number, y: number) => rooms.find((r) => over(r, x, y)) ?? null
  drag(pin, pin, {
    can: () => mem.st === 'plan' && !leaving,
    move: (x, y) => rooms.forEach((r) => r.classList.toggle('is-over', r === under(x, y))),
    drop: (x, y) => {
      rooms.forEach((r) => r.classList.remove('is-over'))
      const r = under(x, y)
      if (r) leave(r)
      else help.miss()
      return !!r
    },
  })
  // the pin stands in the middle of the booth: a press on it is a press on the room under it
  pin.addEventListener('click', (e) => {
    const r = under(e.clientX, e.clientY)
    if (r && real()) leave(r)
  })
  rooms.forEach((r) => r.addEventListener('click', (e) => {
    // the way out is a real link: it can be opened as any link, and the pin still walks there first
    if (r.dataset.p === 'exit' && (e as MouseEvent).metaKey) return
    e.preventDefault()
    if (real()) leave(r)
  }))
  tel.addEventListener('click', () => {
    if (mem.st === 'ad') wag()
    if (mem.st === 'plan') man('out')
  })
  doorB.addEventListener('click', openDoor)
  see.addEventListener('click', () => { mem.got = []; toField() })
  folk.addEventListener('click', (e) => {
    const b = beastsIn[Number((e.target as HTMLElement).closest<HTMLElement>('.lh-one')?.dataset.i ?? -1)]
    if (!b || b.o.w.includes('fast')) return
    help.ok()
    spit(b)
  })
  acts.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'yes') which()
    if (a === 'no') no()
    if (a === 'firm') firm()
    if (a === 'done') sum()
    if (a === 'sign') signKey()
    if (a === 'field') toField()
    if (a === 'again') {
      mem.got = []
      noes = 0
      ad()
      focus(strips)
    }
  })
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Backspace' && mem.st === 'which' && mem.w.length) {
      e.preventDefault()
      speak(mem.w[mem.w.length - 1])
    }
  }
  lh.addEventListener('keydown', key)

  // whoever is lost is told by whoever is there
  let told = { st: '', n: 0 }
  const help = stuck(
    () => {
      // twice at each step, so that a slow telephone call does not leave the plan without help
      if (told.st !== mem.st) told = { st: mem.st, n: 0 }
      if (++told.n > 2) return
      if (mem.st === 'ad') wag()
      else if (mem.st === 'want' || mem.st === 'which') man(mem.st === 'want' ? 'sure' : 'which')
      else if (mem.st === 'plan') pin.classList.add('is-loud')
      else if (mem.st === 'shut') horn()
      else if (mem.st === 'sign') slip.classList.add('is-loud')
    },
    { after: 16, times: 60, when: () => ['ad', 'want', 'which', 'plan', 'shut', 'sign'].includes(mem.st) },
  )

  // ------------------------------------------------ coming in
  const resume = () => {
    const o = openOrder()
    if (mem.st === 'field' || (mem.st === 'down' && mem.got.length)) return toField()
    if (o) {
      mem.o = o
      mem.w = o.w
      // it had time to arrive while the visitor was away, or it was told to wait here: it is parked outside
      if (mem.st === 'ad' ? due(o) || isCalm() : mem.st === 'road' || mem.st === 'shut' || mem.st === 'sign') {
        if (mem.st === 'ad') mem.at = 'booth'
        if (mem.st === 'shut' || (mem.st === 'road' && mem.at === 'closet')) return arrive()
        around(...NOISE[mem.at])
        mem.st = 'sign'
        paint()
        slip.hidden = true
        return meet()
      }
      return onRoad()
    }
    if (mem.st === 'which') return which()
    ad()
  }
  drawStrips()
  resume()
  // the salesman's order is closed somewhere else (another tab, or the car on another page): nothing here waits for it
  const size = new ResizeObserver(() => {
    if (lh.clientWidth === W && lh.clientHeight === H) return
    const moving = lh.classList.contains('is-moving')
    if (moving) return
    paint()
    if (mem.st === 'field') meadow()
    if (mem.st === 'sign' || mem.st === 'down') inkUp()
  })
  size.observe(lh)
  // the sound may be allowed only later: the air of the place starts by itself
  ctx.onEnd(() => {
    alive = false
    turn++
    silence()
    help.stop()
    size.disconnect()
    clearInterval(putt)
    tweens.forEach((t) => t.kill())
    stops.forEach((f) => f())
    air?.stop(0.3)
    lh.removeEventListener('keydown', key)
  })
}

export function view() {
  setHere(...HERE)
  const mem: Mem = { st: following.on && herd().length ? 'field' : 'ad', at: 'booth', w: [], o: null, got: [], asked: 0 }
  following.on = false
  return scpPage({
    id: '1296',
    body: (L) => `<section class="lh" aria-label="${T.region[L]}">
      <div class="lh-back" aria-hidden="true"></div>
      <div class="lh-front" aria-hidden="true"></div>
      <button type="button" class="lh-see" hidden>${T.see[L]}</button>
      <div class="lh-sheet"><div class="lh-ad">
        <h1><span class="sr-only">SCP-1296. </span>${T.head[L]}</h1><p class="lh-sub">${T.sub[L]}</p>
        <div class="lh-ws">${WORDS.map((k) => `<button type="button" class="lh-w is-${k}" data-w="${k}"><span>${WORD[k].ad[L]}</span></button>`).join('')}</div>
        <button type="button" class="lh-strips"></button></div><p class="lh-tag">SCP-1296 <span>${T.foot[L]}</span></p></div>
      <div class="lh-plan" hidden><p>${T.plan[L]}</p><div class="lh-map">
        <button type="button" data-p="roof" aria-label="${T.goTo[L] + T.roof[L]}"><span>${T.roof[L]}</span></button>
        <button type="button" data-p="closet" aria-label="${T.goTo[L] + T.closet[L]}"><span>${T.closet[L]}</span></button>
        <button type="button" data-p="booth" aria-label="${T.stay[L]}"><span>${T.booth[L]}</span></button>
        <button type="button" data-p="base" aria-label="${T.goTo[L] + T.base[L]}"><span>${T.base[L]}</span></button>
        <a data-p="exit" href="/rooms" aria-label="${T.leave[L]}"><span>${T.exit[L]}</span><small>${T.walk[L]}</small><svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true"><path d="M3 12h30M24 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4"/></svg></a>
        <div class="lh-pin" aria-hidden="true"><i></i><b>${T.you[L]}</b></div></div></div>
      <button type="button" class="lh-tel" aria-label="${L === 'en' ? 'Telephone' : 'Telefone'}"></button>
      <button type="button" class="lh-door" aria-label="${T.open[L]}" hidden><span>${T.open[L]}</span></button>
      <div class="lh-folk" hidden></div>
      <p class="lh-later" role="status" hidden></p>
      <p class="lh-bub" role="status" hidden></p>
      <div class="lh-low"><div class="lh-slip" hidden><header><b>${T.slip[L]}</b><i class="lh-stamp" aria-hidden="true">${T.given[L]}</i></header><p class="lh-what"></p><p class="lh-sum"></p><div class="lh-line"><canvas aria-hidden="true"></canvas><small>${T.signHere[L]}</small></div><p class="lh-note"></p></div>
        <div class="lh-acts"></div></div>
      <p class="lh-sr sr-only" role="status"></p>
    </section>`,
    mount: (ctx) => mount(ctx, mem),
    scene: (c, o, noise) => {
      const [n, f, g] = [noise(), c.createBiquadFilter(), c.createGain()]
      f.type = 'lowpass'
      f.frequency.value = 260
      g.gain.value = 0.022
      n.connect(f).connect(g).connect(o)
      n.start()
      return { nodes: [n] }
    },
    file: FILE,
    ours: OURS,
  })
}
