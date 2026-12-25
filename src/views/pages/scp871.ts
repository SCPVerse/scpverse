// SCP-871: a cake that has to be finished today, by people who have been doing this for years. You hold the knife: cut,
// serve what each one can manage, gather the crumbs, and nobody leaves until it is all gone. Tomorrow there is another.
import './scp871.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { yuleNow } from '../../data/yule'
import { DAY, EIGHTH, FULL, GUARD, HOUR, mass, newId, nowMs, recipe, save, split, stranger, TENTH, THIN, uncut, wake, WANT, weigh, wide, type Cake, type News, type Piece, type Recipe, type Save } from './scp871-cake'
import { CHANGED, HERE, NAMES, SAY, T, x, type Say, type Who } from './scp871-lines'
import { arm, binSvg, card, concrete, person, wall, type Arm } from './scp871-people'
import { flatStage, LIFT, makeStage, type Hands, type Seat, type Spots, type Stage } from './scp871-stage'
import { dayOf, makeSum, STOPS } from './scp871-sum'

type Phase = 'serve' | 'wipe' | 'search' | 'out' | 'paper'
const SEATS: Seat[] = [0, 1, 2]

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const room = $('.ck')
  const sayEl = $('.ck-say')
  const news = $('.ck-news')
  const paper = $('.ck-paper')
  const binB = $<HTMLButtonElement>('.ck-bin')
  const cart = $('.ck-cart')
  const leaveB = $<HTMLButtonElement>('.ck-leave')
  const knifeB = $<HTMLButtonElement>('.ck-knife')
  const sweepB = $<HTMLButtonElement>('.ck-sweep')
  const crumbB = $<HTMLButtonElement>('.ck-crumb')
  const photoB = $<HTMLButtonElement>('.ck-photo')
  const ppl = SEATS.map((i) => $(`.ck-p[data-s="${i}"]`))
  const cards = SEATS.map((i) => $<HTMLButtonElement>(`.ck-card[data-s="${i}"]`))
  const arms = main.querySelector<SVGSVGElement>('.ck-arms')!
  room.classList.toggle('is-calm', reduced)
  $('.ck-wall').style.backgroundImage = concrete()

  let alive = true
  const woke = wake()
  /** The cell that keeps the time, and the one next door, which does not. */
  let mine: Save = woke.s
  let s: Save = mine
  let away = false
  let wild: Recipe | null = null
  let phase: Phase = 'paper'
  let spots: Spots | null = null
  const cake = () => s.cakes[0]
  const list = () => cake().p
  const look = (c: Cake) => (away ? wild! : recipe(s.seed, c.gen).c)
  const keep = () => void (away || save(s))
  const eating = [false, false, false]
  const who = (i: Seat): Who => (i === 2 && s.guard ? 3 : i)
  const wait = (ms: number) => new Promise<void>((ok) => ctx.later(ms, ok))

  // ------------------------------------------------ talk: one line at a time
  let queue: { k: Say; ok: () => void }[] = []
  let talking = false
  let hushNow: () => void = () => {}
  const seatOf = (w: Who): Seat => (w === 3 ? 2 : w)
  const bubble = (w: Who) => {
    if (!spots) return
    const W = room.clientWidth
    // the guard who is not sitting speaks from the door
    const far = w === 3 && !s.guard
    sayEl.classList.toggle('is-far', far)
    const at = far ? W / 2 : spots.seats[seatOf(w)].x
    if (W < 900) sayEl.style.setProperty('--at', `${Math.max(24, Math.min(sayEl.offsetWidth - 24, at - sayEl.offsetLeft))}px`)
    else {
      const b = sayEl.offsetWidth
      const X = Math.max(370, Math.min(W - b - 200, at - b / 2))
      sayEl.style.left = `${X}px`
      sayEl.style.setProperty('--at', `${at - X}px`)
    }
    const head = ppl[seatOf(w)].offsetTop + ppl[seatOf(w)].offsetHeight * 0.02
    sayEl.style.top = `${Math.max(W < 900 ? 98 : 84, head - sayEl.offsetHeight - 12)}px`
  }
  const next = async () => {
    const q = queue.shift()
    if (!q) return
    talking = true
    const { who: w, t } = SAY[q.k]
    // whoever left the table no longer talks
    if (!away || w !== 3 || s.guard || phase !== 'serve' || q.k === 'door' || q.k === 'i0') {
      sayEl.innerHTML = `<b>${NAMES[w]}</b>${esc(t[L])}`
      bubble(w)
      sayEl.classList.add('is-on')
      ppl.forEach((p, i) => p.classList.toggle('is-talk', i === seatOf(w) && (w !== 3 || s.guard)))
      const read = 1100 + t[L].length * 46
      const v = await voice(`871.${q.k}`, { pan: (seatOf(w) - 1) * 0.4 })
      if (!alive) return v.stop()
      await Promise.race([v.on ? v.done : wait(read), new Promise<void>((ok) => (hushNow = () => (v.stop(), ok())))])
      if (!alive) return
      ppl.forEach((p) => p.classList.remove('is-talk'))
      if (!queue.length) sayEl.classList.remove('is-on')
      await wait(180)
    }
    q.ok()
    talking = false
    if (alive && queue.length) void next()
  }
  /** Small talk is only for when nobody is saying anything. */
  const say = (k: Say, chat = false) => new Promise<void>((ok) => {
    if (chat && (talking || queue.length)) return ok()
    queue.push({ k, ok })
    if (!talking) void next()
  })
  const drop = (...k: Say[]) => {
    queue.filter((q) => k.includes(q.k)).forEach((q) => q.ok())
    queue = queue.filter((q) => !k.includes(q.k))
  }
  const face = (i: Seat, f: 'n' | 'c' | 's' | 'w', ms = 0) => {
    ppl[i].dataset.f = f
    if (ms) ctx.later(ms, () => ppl[i].dataset.f === f && (ppl[i].dataset.f = 'n'))
  }

  // ------------------------------------------------ the table
  let fork: Arm[] = []
  const free = (i: Seat, own?: Piece) => phase === 'serve' && !eating[i] && s.want[i] > 0.004 && !list().some((p) => p.at === i && p !== own)
  const labels = () => {
    for (const i of SEATS) {
      const over = s.want[i] <= 0.004
      const w = who(i)
      const h = card(w, L, over)
      if (cards[i].innerHTML !== h) cards[i].innerHTML = h
      cards[i].classList.toggle('is-over', over)
      cards[i].setAttribute('aria-label', over ? cards[i].textContent! : `${T.serve[L]} ${NAMES[w]}: ${cards[i].querySelector('span')!.textContent}`)
    }
    leaveB.hidden = phase !== 'serve' || !s.touched
    knifeB.hidden = phase !== 'serve' || !list().some((p) => p.at === 'dish')
    sweepB.hidden = phase !== 'wipe'
    binB.hidden = s.bins > 1
    root.classList.toggle('is-shut', phase === 'paper')
    stage.mode(phase === 'serve' || phase === 'wipe' ? phase : 'rest')
  }
  const seatPeople = () => {
    for (const i of SEATS) {
      const w = who(i)
      if (ppl[i].dataset.w === String(w)) continue
      ppl[i].dataset.w = String(w)
      ppl[i].innerHTML = person(w)
    }
  }
  const near = (b: boolean) => binB.classList.toggle('is-open', b)
  const hands: Hands = {
    cut(a) {
      if (phase !== 'serve') return
      const l = split(list(), a, newId)
      hush({ f: 240, to: 130, q: 1, dur: 0.11, vol: 0.08 })
      if (!l) return
      sfx('metal', { vol: 0.07, rate: 1.7, at: 0.05 })
      cap(x('the knife touches the platter', 'a faca encosta no prato'))
      const first = !s.touched
      cake().p = l
      s.touched = true
      help.ok()
      keep()
      stage.sync(l)
      labels()
      news.textContent = `${T.cut[L]}. ${l.filter((p) => p.at === 'dish' && wide(p) <= LIFT).length}`
      if (first && guess) void say(CHANGED[guess]), (guess = null)
    },
    saw: () => hush({ f: 1500 + Math.random() * 900, to: 900, q: 1.1, dur: 0.1, vol: 0.022 }),
    may: (p) => phase === 'serve' && (p.at === 'dish' || !eating[p.at]),
    take: () => {
      hush({ f: 520, to: 860, q: 1.3, dur: 0.16, vol: 0.035 })
      binB.classList.add('is-up')
    },
    give(p, to) {
      binB.classList.remove('is-up')
      if (to === null || phase !== 'serve') return false
      if (to === 'bin') return void bin(p), true
      if (!free(to, p)) return false
      p.at = to
      drop('ask0', 'ask1', 'ask2', 'hello')
      stage.sync(list())
      void eat(to, p)
      return true
    },
    open: free,
    overBin(px, py) {
      if (binB.hidden) return false
      const a = room.getBoundingClientRect()
      const b = binB.getBoundingClientRect()
      return px > b.left - a.left - 18 && px < b.right - a.left + 18 && py > b.top - a.top - 34
    },
    near,
    swept(left) {
      if (phase !== 'wipe') return
      if (Math.random() < 0.4) note({ f: 1500 + Math.random() * 900, dur: 0.05, vol: 0.008 })
      if (left <= 3 && !swept) (swept = true), void stage.sweep().then(shine)
    },
  }
  let swept = false
  const cv = $<HTMLCanvasElement>('.ck-cv')
  let stage: Stage
  try {
    if (new URLSearchParams(location.search).has('flat')) throw new Error('flat')
    stage = makeStage(cv, $('.ck-hit'), reduced, hands)
  } catch {
    stage = flatStage(cv, $('.ck-hit'), hands)
  }

  // ------------------------------------------------ somebody eats
  /** The arm goes from where it is to a point, in an arc. */
  const reach = (i: Seat, to: { x: number; y: number }, bite: number, ms: number) => {
    const a = fork[i]
    if (!a) return Promise.resolve()
    if (reduced) return a.set(to.x, to.y, bite, stage.crumb), wait(90)
    const o = { x: a.at.x, y: a.at.y }
    return new Promise<void>((ok) => {
      gsap.to(o, { x: to.x, y: to.y, duration: ms / 1000, ease: 'power2.inOut', onUpdate: () => a.set(o.x, o.y, bite, stage.crumb), onComplete: ok })
    })
  }
  const said: Partial<Record<Say, boolean>> = {}
  let served = 0
  const eat = async (i: Seat, p: Piece) => {
    eating[i] = true
    help.ok()
    served++
    s.touched = true
    const w = who(i)
    const m = mass(p)
    const most = Math.min(s.want[i] + 0.02, w === 0 ? 0.2 : w === 1 ? (m <= EIGHTH + 0.02 ? m : EIGHTH) : w === 2 ? (m <= THIN + 0.014 ? m : THIN) : 0.28)
    const take = m - most < 0.012 ? m : most
    const bites = Math.max(2, Math.min(5, Math.round(take / 0.036)))
    const e0 = p.e
    const e1 = take === m ? 1 : e0 + (1 - e0) * (take / m)
    const topping = wide(p) > 0.3
    sfx('copo', { vol: 0.13, rate: 0.72 })
    face(i, take === m ? 'n' : 'w', 900)
    // what is on the plate is out of reach of a page that closes: count it as eaten now
    s.want[i] = Math.max(0, s.want[i] - take)
    const back = { ...cake(), p: list().filter((q) => q !== p).concat(e1 < 1 ? [{ ...p, e: e1 }] : []) }
    if (!away) save({ ...s, cakes: [back, ...s.cakes.slice(1)] })
    await wait(reduced ? 60 : 420)
    for (let k = 1; k <= bites; k++) {
      if (!alive) return
      const t = stage.tip(p.id)
      if (t) await reach(i, t, 0, k === 1 ? 420 : 300)
      if (!alive) return
      p.e = Math.min(1, e0 + ((e1 - e0) * k) / bites)
      const last = p.e >= 0.999
      if (last) cake().p = list().filter((q) => q !== p)
      stage.sync(list())
      if (last) {
        // the sound that says there is no more
        hush({ f: 4200, to: 3300, q: 7, dur: 0.17, vol: 0.03, pan: (i - 1) * 0.5 })
        note({ f: 2350, to: 2180, dur: 0.12, vol: 0.012, pan: (i - 1) * 0.5 })
        cap(x('a fork scrapes an empty plate', 'um garfo raspa o prato vazio'), (i - 1) * 0.5)
      } else hush({ f: 420, to: 300, q: 1.2, dur: 0.09, vol: 0.05, pan: (i - 1) * 0.5 })
      const f = fork[i]
      if (f) await reach(i, f.mouth, 1, 340)
      if (!alive) return
      face(i, 'c')
      if (f) f.set(f.mouth.x, f.mouth.y, 0)
      await wait(reduced ? 80 : 300)
    }
    if (fork[i]) void reach(i, fork[i].rest, 0, 400)
    if (s.want[i] < 0.02) s.want[i] = 0
    eating[i] = false
    ctx.later(1100, () => !eating[i] && ppl[i].dataset.f === 'c' && face(i, 'n'))
    keep()
    labels()
    react(i, w, m, e1 < 1, topping)
    help.ok()
    done()
  }
  const once = (k: Say, chat = true) => {
    if (said[k]) return
    said[k] = true
    void say(k, chat)
  }
  const react = (i: Seat, w: Who, m: number, rest: boolean, topping: boolean) => {
    const over = s.want[i] === 0
    if (rest) {
      face(i, 's', 1800)
      if (!over) {
        const k: Say = w === 0 ? 'dbig' : w === 1 ? 'abig' : w === 2 ? 'tbig' : 'i2'
        // the first time everybody has to hear it
        const again = !!said[k]
        said[k] = true
        return void say(k, again)
      }
    }
    if (over) {
      if (w === 2) return void change()
      return void say(w === 0 ? 'dend' : w === 1 ? 'aend' : 'i1')
    }
    if (w === 0) return once(!topping ? 'dbare' : said.d1 ? (said.d2 ? 'd3' : 'd2') : 'd1')
    if (w === 1) return once(m < EIGHTH - 0.025 ? 'asmall' : said.a1 ? 'a2' : 'a1')
    if (w === 2) return once(said.t1 ? 't2' : 't1')
    once(said.i1 ? 'i2' : 'i1')
  }
  /** Teco gets up and the guard sits down. */
  const change = async () => {
    await say('tend')
    if (!alive || phase !== 'serve' || s.guard) return
    ppl[2].classList.add('is-gone')
    fork[2]?.show(false)
    sfx('cadeira', { vol: 0.2, pan: 0.4 })
    await wait(reduced ? 60 : 800)
    if (!alive || phase !== 'serve') return
    sfx('trinco', { vol: 0.25 })
    s.guard = true
    s.want[2] = GUARD
    seatPeople()
    keep()
    ppl[2].classList.remove('is-gone')
    size()
    labels()
    await wait(reduced ? 60 : 500)
    if (!alive) return
    void say('i0')
    // what he could not finish is still on that plate, and it is what she came for
    const left = list().find((p) => p.at === 2)
    if (left && free(2, left)) void eat(2, left)
  }

  // ------------------------------------------------ the bin: the worst idea in the file
  const bin = async (p: Piece) => {
    near(false)
    const a = room.getBoundingClientRect()
    const b = binB.getBoundingClientRect()
    await stage.toss(p.id, b.left - a.left + b.width / 2, b.top - a.top + b.height * 0.3)
    if (!alive) return
    binB.classList.remove('is-hit')
    void binB.offsetWidth
    binB.classList.add('is-hit')
    sfx('impacto', { vol: 0.12, rate: 1.5 })
    cap(x('the lid of the bin', 'a tampa da lixeira'), -0.6)
    // there is no moment in between
    const old = list().filter((q) => q !== p && q.at !== 'dish' && eating[q.at])
    cake().p = [...old, uncut()]
    s.bins++
    s.want = SEATS.map((i) => (i === 2 && s.guard ? GUARD : WANT[i]))
    keep()
    stage.sync(list())
    note({ f: 330, dur: 0.5, vol: 0.03, type: 'triangle' })
    news.textContent = T.back[L]
    SEATS.forEach((i) => !eating[i] && face(i, 'w'))
    labels()
    help.ok()
    if (s.bins === 1) {
      await say('bin1')
      await say('bin2')
    } else await say('bin4')
    if (!alive || phase !== 'serve') return
    SEATS.forEach((i) => !eating[i] && (face(i, 's', 2600), ppl[i].classList.add('is-low')))
    if (s.bins === 1 && !s.guard) await say('bin3')
    else await wait(900)
    ppl.forEach((q) => q.classList.remove('is-low'))
  }

  // ------------------------------------------------ the last of it
  const done = () => {
    if (phase !== 'serve' || eating.some(Boolean) || list().length) return
    phase = 'wipe'
    swept = false
    if (stage.left() < 22) stage.crumbs(44)
    labels()
    void say('wipe')
  }
  const shine = async () => {
    if (!alive || phase !== 'wipe') return
    phase = 'search'
    stage.clean(true)
    stage.shine()
    note({ f: 1760, dur: 1.5, vol: 0.022, attack: 0.004 })
    note({ f: 2637, dur: 1.1, vol: 0.012, attack: 0.004, at: 0.06 })
    cap(x('the platter rings', 'o prato tine'))
    labels()
    await wait(reduced ? 200 : 900)
    if (!alive) return
    // it is always on whoever is not looking
    const i = SEATS[Math.floor(Math.random() * 3)]
    crumbB.dataset.s = String(i)
    crumbB.style.setProperty('--cr', stage.crumb)
    crumbB.setAttribute('aria-label', `${T.crumb[L]} ${NAMES[who(i)]}`)
    crumbB.hidden = false
    size()
    drop('wipe', 'dend', 'aend', 'i1')
    hushNow()
    void say('look')
  }
  const found = async () => {
    if (phase !== 'search' || crumbB.hidden) return
    help.ok()
    const i = Number(crumbB.dataset.s) as Seat
    crumbB.hidden = true
    face(i, 'w', 900)
    sfx('tecido', { vol: 0.2, pan: (i - 1) * 0.4 })
    if (s.cakes.length > 1) {
      s.cakes.shift()
      Object.assign(s, { want: [...WANT], guard: false, touched: false, bins: 0 })
      keep()
      await say('next')
      if (!alive) return
      set()
      phase = 'serve'
      labels()
      return
    }
    phase = 'out'
    s.st = 'done'
    s.over = nowMs()
    s.cakes = []
    s.eaten++
    keep()
    if (!away) record('scp-871', s.eaten)
    labels()
    await say('mine')
    if (!alive) return
    sfx('trinco', { vol: 0.4 })
    cap(x('the lock opens', 'a fechadura abre'))
    if (!away) await say(s.guard || Math.random() < 0.5 ? 'bye0' : 'bye2')
    await out()
    if (alive) shut(away ? 'pAway' : 'pDone')
  }
  const leave = async () => {
    if (phase !== 'serve') return
    phase = 'out'
    labels()
    queue.forEach((q) => q.ok())
    queue = []
    hushNow()
    while (alive && eating.some(Boolean)) await wait(120)
    if (!alive) return
    const over = s.cakes.some((c) => weigh(c.p) > TENTH)
    s.cakes.forEach((c) => c.p.forEach((p) => (p.at = 'dish')))
    if (over) s.st = 'left'
    else {
      s.st = 'done'
      s.over = nowMs()
      s.cakes = []
    }
    keep()
    await say(over ? 'over' : 'under')
    if (!alive) return
    await out()
    if (alive) shut(away ? 'pAway' : over ? 'pOver' : 'pUnder')
  }
  const out = async () => {
    for (const i of SEATS) {
      ppl[i].classList.add('is-gone')
      fork[i]?.show(false)
      sfx('passo-concreto', { vol: 0.2, pan: (i - 1) * 0.4 })
      await wait(reduced ? 30 : 260)
    }
    await wait(reduced ? 60 : 500)
  }

  // ------------------------------------------------ the paper on the door
  const clock = (d: Date) => (L === 'en' ? d.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }) : `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`)
  type Why = 'pDone' | 'pUnder' | 'pOver' | 'pAway'
  let why: Why = 'pDone'
  const due = () => (mine.st === 'done' ? mine.over : mine.came) + DAY
  const write = () => {
    const m = mine
    const now = nowMs()
    const at = new Date(due())
    const h = Math.round((due() - now) / HOUR)
    const same = at.toDateString() === new Date(now).toDateString()
    const left = m.st === 'left'
    const body = why === 'pAway' ? T.pAwayB : why === 'pOver' ? T.pOverB : why === 'pUnder' ? T.pUnderB : T.pDoneB
    const html = `<p class="ck-cell">${T.cell[L]} ${m.cell} ${T.of[L]}</p><h2>${T[why][L]}</h2><p>${body[L]}</p>
      <div class="ck-next"><span>${(left ? (m.cakes.length > 1 ? T.nextMore : T.nextTwo) : T.nextAt)[L]}</span><b>${(same ? T.today : T.tomorrow)[L]}, ${L !== 'en' && at.getHours() === 1 ? 'por volta da' : T.around[L]} ${clock(at)}</b><i>${(h < 1 ? T.soon : h === 1 ? T.hour : T.hours)[L].replace('{n}', String(h))}${left ? ` ${T.until[L]}` : ''}</i></div>
      <div class="ck-do">${left ? `<button type="button" data-a="again">${T.knifeUp[L]}</button>` : ''}<button type="button" data-a="near"${left ? ' class="is-low"' : ''}>${T.neighbour[L]}</button><button type="button" class="is-low" data-a="sum">${T.sums[L]}</button></div>`
    if (paper.dataset.h !== html) paper.innerHTML = paper.dataset.h = html
  }
  /** The tab may stay open until tomorrow: the paper keeps up, and when the time comes the next cake is there. */
  const later = () => {
    if (phase !== 'paper' || document.hidden) return
    if (nowMs() >= due()) {
      const w = wake()
      mine = s = w.s
      away = false
      if (s.st !== 'here') return
      sfx('chave', { vol: 0.3 })
      return begin(w.news)
    }
    if (!paper.querySelector(':focus')) write()
  }
  const shut = (reason: Why) => {
    why = reason
    phase = 'paper'
    queue.forEach((q) => q.ok())
    queue = []
    hushNow()
    sayEl.classList.remove('is-on')
    crumbB.hidden = true
    labels()
    stage.light(0.12)
    hum?.set(0, 0.4)
    sfx('porta-metal', { vol: 0.3 })
    write()
    paper.hidden = false
    if (!reduced) gsap.from(paper, { opacity: 0, y: -16, duration: 0.5, delay: 0.3, ease: 'power2.out' })
    focusEnd(paper)
  }
  /** Sets a table: the cake, what was already cut, whoever sits there. */
  const set = () => {
    seatPeople()
    ppl.forEach((p, i) => {
      p.classList.remove('is-gone', 'is-low')
      face(i as Seat, 'n')
      eating[i] = false
    })
    stage.cake(look(cake()))
    stage.clean(false)
    stage.crumbs(0)
    stage.sync(list(), false)
    size()
    // the ones that wait their turn
    const wait0 = s.cakes.slice(1)
    cart.innerHTML = wait0.map((c) => `<img alt="" src="${stage.photo(look(c))}">`).join('')
    cart.hidden = !wait0.length || !cart.querySelector('img')?.src.startsWith('data:')
    cart.setAttribute('aria-label', T.waiting[L])
    fork.forEach((f) => f.show(true))
  }
  let guess: keyof typeof CHANGED | null = null
  let laid = false
  const begin = (n: News | 'door' | 'again') => {
    phase = 'serve'
    paper.hidden = true
    if (!laid) set()
    laid = false
    stage.light(1)
    hum?.set(0.07, 0.6)
    labels()
    done()
    // the page was closed between his last forkful and her sitting down
    if (!s.guard && s.want[2] <= 0.004 && list().length) void change()
    const r = recipe(s.seed, cake().gen)
    guess = null
    const back = n === 'next' || n === 'away'
    if (back && r.part) {
      const url = stage.photo(recipe(s.seed, cake().gen - 1).c)
      photoB.hidden = !url
      room.classList.toggle('has-photo', !!url)
      photoB.querySelector('img')!.src = url
      if (r.part !== 'kind') guess = r.part
    } else {
      photoB.hidden = true
      room.classList.remove('has-photo')
    }
    $('.ck-since').textContent = away ? '' : clock(new Date(s.came))
    if (n === 'first' || (n === 'same' && !s.touched)) void say('hello')
    if (n === 'more' || n === 'many') void say(n)
    if (n === 'door') void say('door')
    if (n === 'away') void say('away')
    if (back) void say(r.part === 'kind' ? 'vkind' : 'photo')
    if (!s.touched) SEATS.forEach((i) => s.want[i] > 0 && who(i) !== 3 && void say(`ask${i as 0 | 1 | 2}`))
  }
  paper.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'sum') {
      $('.ck-sum').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      focusEnd($('.ck-sum h2'))
    } else if (a === 'again') {
      away = false
      s = mine
      s.st = 'here'
      s.want = [...WANT]
      s.guard = false
      keep()
      begin('again')
      knifeB.focus({ preventScroll: true })
    } else if (a === 'near') {
      away = true
      const seed = Math.floor(Math.random() * 1e9)
      wild = stranger(seed)
      s = { ...mine, seed, st: 'here', cakes: [{ gen: 0, p: [uncut()] }], want: [...WANT], guard: false, bins: 0, touched: false }
      sfx('porta-metal', { vol: 0.3 })
      begin('door')
      knifeB.focus({ preventScroll: true })
    }
  })

  // ------------------------------------------------ keys and taps on names
  let ang = Math.PI / 2
  const point = () => {
    stage.aim(ang)
    const h = (Math.round((((ang + Math.PI / 2) % FULL) / FULL) * 24) / 2 + 12) % 12 || 12
    knifeB.setAttribute('aria-valuenow', String(h))
    knifeB.setAttribute('aria-valuetext', `${h} ${T.oclock[L]}`)
  }
  knifeB.addEventListener('focus', point)
  knifeB.addEventListener('blur', () => stage.aim(null))
  knifeB.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]
    if (d) {
      e.preventDefault()
      ang = (ang + (d * FULL) / 48 + FULL) % FULL
      point()
    }
  })
  knifeB.addEventListener('click', () => {
    stage.slice(ang)
    ang = (ang + FULL / 8) % FULL
    ctx.later(reduced ? 30 : 320, () => document.activeElement === knifeB && point())
  })
  const serve = async (i: Seat) => {
    if (phase !== 'serve') return
    if (s.want[i] <= 0.004) return void say('full', true)
    // whoever left a piece and still has room goes on with it
    const own = list().find((q) => q.at === i)
    if (own) return void (eating[i] || eat(i, own))
    if (!free(i)) return
    const p = list().find((q) => q.at !== 'dish' && !eating[q.at] && q.at !== i) ?? list().filter((q) => q.at === 'dish' && wide(q) <= LIFT).sort((a, b) => mass(a) - mass(b))[i === 2 && !s.guard ? 'shift' : 'pop']()
    if (!p) return help.miss(), void say('first', true)
    eating[i] = true
    p.at = i
    drop('ask0', 'ask1', 'ask2', 'hello')
    await stage.carry(p.id, i)
    if (alive) void eat(i, p)
  }
  cards.forEach((c, i) => c.addEventListener('click', () => void serve(i as Seat)))
  sweepB.addEventListener('click', () => void stage.sweep())
  crumbB.addEventListener('click', () => void found())
  leaveB.addEventListener('click', () => void leave())
  binB.addEventListener('click', () => {
    if (phase !== 'serve') return
    // without dragging: the first loose slice goes in
    const p = list().find((q) => q.at === 'dish' && wide(q) <= LIFT)
    if (p) void bin(p)
    else void say('first', true)
  })
  const shrink = () => {
    photoB.classList.remove('is-big')
    photoB.setAttribute('aria-label', T.photo[L])
  }
  photoB.addEventListener('click', () => {
    const on = photoB.classList.toggle('is-big')
    photoB.setAttribute('aria-label', on ? T.close[L] : T.photo[L])
  })
  photoB.addEventListener('blur', shrink)
  photoB.addEventListener('keydown', (e) => e.key === 'Escape' && shrink())

  // ------------------------------------------------ where things go
  const size = () => {
    const W = room.clientWidth
    const H = room.clientHeight
    if (!W || !H) return
    const small = W < 900
    const edge = Math.round(small ? Math.max(H * 0.405, Math.min(H * 0.46, 288)) : H * 0.485)
    room.style.setProperty('--edge', `${edge}px`)
    spots = stage.size(W, H, edge)
    const gap = spots.seats[1].x - spots.seats[0].x
    const hi = Math.min(edge - (small ? 168 : 178), gap * (small ? 1.36 : 0.98))
    const pw = hi / 1.18
    room.style.setProperty('--pw', `${pw}px`)
    room.style.setProperty('--cw', `${Math.min(220, gap - 6)}px`)
    const was = fork.map((f) => f.at)
    arms.replaceChildren()
    const u = Math.max(0.52, pw / 200)
    fork = SEATS.map((i) => {
      const c = spots!.seats[i]
      ppl[i].style.left = cards[i].style.left = `${c.x}px`
      ppl[i].style.top = `${edge - hi + 4}px`
      cards[i].style.top = `${edge + 8}px`
      const f = arm(arms, who(i), { x: c.x + (small ? Math.max(pw * 0.35, gap * 0.395) : pw * 0.41), y: edge - hi * 0.13 }, { x: c.x + pw * 0.03, y: edge - hi * 0.5 }, { x: c.x + (small ? 3.9 : 7.2) * c.u, y: c.y - 1.2 * c.u }, u, small ? 5 : 24)
      f.show(!ppl[i].classList.contains('is-gone') && phase !== 'paper')
      if (eating[i] && was[i]) f.set(was[i].x, was[i].y, 0)
      return f
    })
    if (!crumbB.hidden) {
      const i = Number(crumbB.dataset.s)
      const spot = [[0.6, 0.47], [0.57, 0.445], s.guard ? [0.4, 0.29] : [0.41, 0.47]][i]
      crumbB.style.left = `${spots.seats[i].x + (spot[0] - 0.5) * pw}px`
      crumbB.style.top = `${edge - hi + 4 + spot[1] * hi}px`
      crumbB.style.setProperty('--cs', `${Math.max(10, pw * 0.065)}px`)
    }
  }
  const ro = new ResizeObserver(size)
  ro.observe(room)

  // ------------------------------------------------ the clock on the wall keeps the real time
  const tick = () => {
    const d = yuleNow()
    const h = (q: string, a: number) => main.querySelector<SVGElement>(q)?.setAttribute('transform', `rotate(${a} 50 50)`)
    h('.ck-hh', (d.getHours() % 12) * 30 + d.getMinutes() / 2)
    h('.ck-mh', d.getMinutes() * 6)
    h('.ck-sh', d.getSeconds() * 6)
  }
  tick()
  const beat = window.setInterval(() => (tick(), later()), 1000)
  document.addEventListener('visibilitychange', later)

  // ------------------------------------------------ the days nobody eats it
  const sum = makeSum($<HTMLCanvasElement>('.ck-sum canvas'), reduced, (ms, fn) => void ctx.later(ms, fn))
  const range = $<HTMLInputElement>('.ck-sum input')
  const count = () => {
    const i = Number(range.value)
    const d = dayOf(i)
    const n = (2 ** Math.min(i, 15)).toLocaleString(L === 'en' ? 'en' : 'pt-BR')
    const t = (d === 80 ? T.s80 : i === 0 ? T.s0 : i === 1 ? T.s1 : i === 15 ? T.s15 : T.s2)[L].replace('{n}', n)
    $('.ck-day b').textContent = `${T.day[L]} ${d}`
    $('.ck-day span').textContent = t
    range.setAttribute('aria-valuetext', `${T.day[L]} ${d}. ${t}`)
    sum.to(i)
  }
  range.addEventListener('input', () => {
    count()
    const i = Number(range.value)
    note({ f: 180 + i * 26, dur: 0.14, vol: 0.02, type: 'triangle' })
  })
  const ro2 = new ResizeObserver(() => sum.size())
  ro2.observe($('.ck-sum canvas'))
  count()

  // ------------------------------------------------ help
  let hint = 0
  const help = stuck(() => {
    if (phase === 'wipe') return void say('wipe', true)
    if (phase === 'search') {
      crumbB.classList.remove('is-call')
      void crumbB.offsetWidth
      return crumbB.classList.add('is-call')
    }
    const slice = list().find((p) => p.at !== 'dish' || wide(p) <= LIFT)
    if (!slice) return void say('first', true)
    stage.hold(slice.id)
    if (hint++ === 1) return void say('rule', true)
    const i = SEATS.find((q) => free(q))
    if (i !== undefined && who(i) !== 3) void say(`ask${i as 0 | 1 | 2}`, true)
  }, { after: 18, times: 14, when: () => ['serve', 'wipe', 'search'].includes(phase) && !eating.some(Boolean) && scrollY < innerHeight * 0.5 })

  // ------------------------------------------------ coming in
  let hum: Layer | null = null
  let air: Layer | null = null
  let ticks: Layer | null = null
  if (s.st === 'here') {
    set()
    laid = true
    phase = 'serve'
    labels()
    phase = 'out' // until the visitor is past the entrance
    stage.mode('serve')
  } else {
    ppl.forEach((p) => p.classList.add('is-gone'))
    stage.cake(recipe(s.seed, s.gen).c)
    stage.clean(s.st === 'done')
    if (s.st === 'left') stage.sync(list(), false)
    size()
    shut(s.st === 'left' ? 'pOver' : 'pDone')
  }
  void ctx.entered.then(() => {
    if (!alive) return
    air = loop('ventilacao', 0.06)
    hum = loop('lampada', phase === 'paper' ? 0 : 0.07)
    ticks = loop('relogio', 0.06)
    if (s.st === 'here') begin(woke.news)
  })
  ctx.onEnd(() => {
    alive = false
    hushNow()
    clearInterval(beat)
    document.removeEventListener('visibilitychange', later)
    ro.disconnect()
    ro2.disconnect()
    help.stop()
    ;[hum, air, ticks].forEach((l) => l?.stop())
    stage.drop()
    root.classList.remove('is-shut')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '871',
    body: (L) => `<section class="ck" aria-labelledby="ck-h">
      ${wall(L)}
      <h1 id="ck-h">SCP-871<small>${T.name[L]}</small></h1>
      <div class="ck-crew" aria-hidden="true">${[0, 1, 2].map((i) => `<div class="ck-p" data-s="${i}" data-f="n"></div>`).join('')}</div>
      <div class="ck-people" role="group" aria-label="${T.region[L]}">
        <button type="button" class="ck-key ck-knife" role="slider" aria-label="${T.knife[L]}" aria-valuemin="1" aria-valuemax="12" aria-valuenow="6">${T.knife[L]}</button>
        ${[0, 1, 2].map((i) => `<button type="button" class="ck-card" data-s="${i}"></button>`).join('')}
        <button type="button" class="ck-key ck-sweep" hidden>${T.sweep[L]}</button>
      </div>
      <canvas class="ck-cv" aria-hidden="true"></canvas>
      <svg class="ck-arms" aria-hidden="true"></svg>
      <div class="ck-hit"></div>
      <p class="ck-say" role="status"></p><p class="ck-news sr-only" role="status"></p>
      <button type="button" class="ck-crumb" hidden></button>
      <button type="button" class="ck-bin" aria-label="${T.toss[L]}">${binSvg(L)}</button>
      <div class="ck-cart" role="img" hidden></div>
      <button type="button" class="ck-leave" hidden>${T.leave[L]}</button>
      <div class="ck-dark" aria-hidden="true"></div>
      <article class="ck-paper" hidden></article>
    </section>
    <section class="ck-sum" aria-labelledby="ck-s"><div><h2 id="ck-s">${T.sum[L]}</h2><canvas aria-hidden="true"></canvas>
      <div class="ck-day"><b></b><span></span></div>
      <label>${T.sumP[L]}<input type="range" min="0" max="${STOPS}" step="1" value="0"></label><p class="ck-foot">${T.sumN[L]}</p></div></section>`,
    mount,
    file: {
      about: [
        x('A set of 237 cakes, of every kind people call cake. The smallest one seen was a 15-gram cupcake. The largest was a baumkuchen two metres long that weighed 22 kilos.', 'Um conjunto de 237 bolos, de todo tipo que alguém chamaria de bolo. O menor já visto foi um bolinho de 15 gramas. O maior, um baumkuchen de dois metros de comprimento e 22 quilos.'),
        x('When people eat one, a similar cake turns up about 24 hours later on a flat surface close by. If it is destroyed in any other way, even by an animal, another takes its place at once, and it keeps the timetable of the first.', 'Quando gente come um deles, um bolo parecido aparece umas 24 horas depois, numa superfície plana ali perto. Se ele for destruído de outro jeito, até por um bicho, outro toma o lugar na mesma hora e segue o horário do primeiro.'),
        x('They change a little from one day to the next, and about one time in twenty they change a lot. Eating them does no harm.', 'Eles mudam um pouco de um dia para o outro, e mais ou menos uma vez em cada vinte mudam bastante. Comer não faz mal.'),
        x('The danger is in what is left. If more than a tenth remains, a new cake appears beside it after 24 hours, and the old one goes on doing the same. There is no known way to stop it, no plan for keeping more than 20,000, and the estimate is that a single cake left alone would make Earth uninhabitable in 80 days.', 'O perigo está no que sobra. Se ficar mais de um décimo, um bolo novo aparece ao lado depois de 24 horas, e o antigo continua fazendo o mesmo. Não se conhece jeito de parar isso, não existe plano para guardar mais de 20.000, e a estimativa é que um único bolo largado deixaria a Terra inabitável em 80 dias.'),
      ],
      contain: [
        x('Each cake has a locked concrete cell of its own, with a metal platter fixed to a table that cannot be moved. A camera films it day and night, and the picture is checked every 15 minutes.', 'Cada bolo tem uma cela de concreto trancada só para ele, com um prato de metal preso a uma mesa que não sai do lugar. Uma câmera filma dia e noite, e a imagem é conferida a cada 15 minutos.'),
        x('When one appears, armed guards bring in three Class-D people, lock them in with it and give them up to an hour to finish it. The file even allows one of them to be killed to hurry the others. Nobody leaves before they and the room have been searched for leftovers. Then everything is cleaned for the next one.', 'Quando um aparece, guardas armados levam três pessoas da Classe-D, que ficam trancadas com ele e têm até uma hora para acabar. A ficha autoriza até matar uma delas para apressar as outras. Ninguém sai antes de revistarem todos e a sala, atrás de restos. Depois tudo é limpo para o próximo.'),
        x('No dessert of any kind is served at a site that keeps one of them.', 'Nenhuma sobremesa, de nenhum tipo, é servida num lugar que guarda um deles.'),
      ],
    },
    ours: x('Dalva, Anselmo, Teco and Ivone, who are here because they want to, are SCPVerse creations, and so are these cakes, the bin, the photo and what everybody says. Leaving early, helping in the cell next door and the crew managing while you are away are ours too, and so is the limit of four cakes: by the file there would be more. This browser keeps the time of the next cake and what was left of this one.', 'Dalva, Anselmo, Teco e Ivone, que estão aqui porque querem, são criação do SCPVerse, assim como estes bolos, a lixeira, a foto e o que cada um diz. Sair antes da hora, ajudar na cela ao lado e a equipe dar conta enquanto você não vem também são nossos, e o limite de quatro bolos também: pela ficha haveria mais. Este navegador guarda a hora do próximo bolo e o que sobrou deste.'),
  })
}
