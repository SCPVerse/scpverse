// SCP-500: a jar whose whole file is one long subtraction. Somebody has to tip it out, count it in fives, answer the
// paper that comes through the tube and sign for what is left. One night a pill too many turns up, and it cannot be told
// from the rest: the book still wants its number, and whoever counts decides how. Swallowing one is never possible here.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { yuleNow } from '../../data/yule'
import { GONE, Time } from '../../ui/scene-time'
import { bookWide, makeTray, TROUGH } from './tray'
import { cleanPath, CROSS, figures, KEEPER, pad, signature } from './hand'
import { ABOUT, CONTAIN, FIVES, HERE, OURS, PHONE, ROW, SAY, SLIPS, T, WARN, x, type RowKey, type Say } from './lines'

type Step = 'c54' | 'w54' | 'r1' | 'r2' | 'r3' | 'home' | 'oly' | 'oret' | 'close' | 'c50' | 're50' | 'choose' | 'last' | 'w47' | 'end' | 'again' | 'wagain'
const ORDER: Step[] = ['c54', 'w54', 'r1', 'r2', 'r3', 'home', 'oly', 'oret', 'close', 'c50', 're50', 'choose', 'last', 'w47', 'end']
type Choice = 'took' | 'left'
/** A line of the book. `s`: whose hand signed it. `cut`: what was written before and struck through. */
interface Row { k: RowKey; n?: number; s?: 'k' | 'me'; cut: string[]; at?: number }
interface Kept { at: number; sig: string; choice: Choice; times: number }
/** What the page was doing, for a change of language or of calm mode, which build it again. */
interface State { step: Step; rows: Row[]; sig: string; choice: Choice | ''; times: number; gave: boolean }
const fresh = (): State => ({ step: 'c54', rows: [{ k: 'prev', n: 54, s: 'k', cut: [] }], sig: '', choice: '', times: 0, gave: false })
let left: { at: number; s: State } | null = null
const phoneSvg = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 30h34l3 10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#2b4651"/><path d="M15 30v-6h18v6" fill="#1b3640"/><circle cx="24" cy="36" r="4.600" fill="#dfe8ea"/><g class="pc-hs"><path d="M4 17C4 7 44 7 44 17v5H33v-6q-9-3-18 0v6H4z" fill="#16323c"/></g></svg>'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pc')
  const zone = $<HTMLButtonElement>('.pc-tray')
  const potB = $<HTMLButtonElement>('.pc-pot')
  const sendB = $<HTMLButtonElement>('.pc-send')
  const eyesB = $<HTMLButtonElement>('.pc-eyes')
  const lensB = $<HTMLButtonElement>('.pc-lens')
  const phoneB = $<HTMLButtonElement>('.pc-phone')
  const sayP = $('.pc-say')
  const slipP = $('.pc-slip')
  const list = $('.pc-rows')
  const keys = $('.pc-keys')
  const signBox = $('.pc-sign')
  const signB = $<HTMLButtonElement>('.pc-close')
  const redoB = $<HTMLButtonElement>('.pc-redo')
  const lidP = $('.pc-lids')
  const night = $('.pc-night')
  const endBox = $('.pc-end')
  const sr = $('.pc-sr')
  const tm = new Time()
  const kept = getNote<Kept | null>('500.signed', null)
  const S: State = left && performance.now() - left.at < 500 ? left.s : kept ? { ...fresh(), step: 'end', sig: cleanPath(kept.sig), choice: kept.choice === 'left' ? 'left' : 'took', times: Math.max(1, Number(kept.times) || 1), rows: [{ k: 'oret', n: 49, s: 'me', cut: [] }, { k: 'count', n: 49, s: 'me', cut: [] }, { k: 'last', n: 47, s: 'me', cut: [], at: Number(kept.at) || undefined }] } : fresh()
  /** Whoever comes back finds the book open at the signed line. */
  let back0 = !!kept && !left
  left = null
  /** How many really are in the jar at the end. */
  const really = () => (S.choice === 'left' ? 48 : 47)

  // ------------------------------------------------ what the hands are waiting for
  let onAll: (() => void) | null = null
  let onHeld: ((n: number) => void) | null = null
  let onRow: ((k: number) => void) | null = null
  let aloud = 0
  const tray = makeTray($<HTMLCanvasElement>('.pc-cv'), reduced, {
    five(n) {
      sr.textContent = T.rowOf[L].replace('{n}', String(n))
      help.ok()
      if (n <= aloud) void count(n)
      else if (n === aloud + 5) hushUp()
    },
    all: () => onAll?.(),
    held: (n) => onHeld?.(n),
    row: (k) => onRow?.(k),
  })
  const got = <V,>(set: (ok: (v: V) => void) => void) => new Promise<V>((ok) => set(ok))

  // ------------------------------------------------ the keeper
  let talk = 0
  const hushUp = () => (talk++, sayP.classList.remove('is-on'))
  const speak = async (who: Text, key: string, t: Text, o: { phone?: boolean; quick?: boolean } = {}) => {
    const me = ++talk
    sayP.innerHTML = `<b>${esc(who[L])}</b> <span>${esc(t[L])}</span>`
    sayP.classList.toggle('is-far', !!o.phone)
    sayP.classList.add('is-on')
    const v = await voice(`500.${key}`, { through: o.phone ? 'phone' : 'dry', pan: o.phone ? 0 : -0.15 })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 250 : o.quick ? 420 : 1100 + t[L].length * 46)
    if (me === talk) tm.also(tm.wait(o.quick ? 900 : 5200).then(() => void (me === talk && hushUp())))
  }
  const say = (k: Say) => speak(T.keeper, k, SAY[k])
  /** Said while the hands go on working. */
  const aside = (k: Say) => tm.also(say(k))
  const count = (n: number) => (tm.also(speak(T.keeper, `n${n}`, FIVES[n], { quick: true })), n)

  // ------------------------------------------------ the book
  const day = (ms: number) => new Date(ms).toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  let typing = ''
  let writing: ((n: number) => void) | null = null
  const cell = (r: Row, on: boolean) => {
    const old = r.cut.map((c) => figures(c, { out: true })).join('')
    const now = r.n !== undefined ? figures(String(r.n)) : on && writing ? (typing ? figures(typing, { fresh: true }) : '<i class="pc-caret"></i>') : ''
    return old + now
  }
  const drawBook = () => {
    const last = S.rows.length - 1
    list.innerHTML = S.rows.map((r, i) => {
      const on = i === last
      const n = r.k === 'home' ? `<em>${T.denied[L]}</em>` : cell(r, on)
      const who = r.s === 'k' ? signature(KEEPER, 'is-k') : r.s === 'me' ? signature(S.sig || CROSS) : ''
      const read = r.k === 'home' ? '' : `<span class="sr-only">${r.n ?? typing}</span>`
      return `<li class="${on ? 'is-now' : ''}${r.k === 'home' ? ' is-no' : ''}" data-r="${r.k}"><span class="pc-r">${esc(ROW[r.k][L])}${r.at ? `<small>${day(r.at)}</small>` : ''}</span><span class="pc-q">${n}${read}</span><span class="pc-w">${who}</span></li>`
    }).join('')
    list.scrollTop = 9999
    list.classList.toggle('is-long', root.dataset.book === 'end' && list.scrollTop > 4)
  }
  const open = (what: 'keys' | 'sign' | 'end' | '') => {
    root.dataset.book = what
    keys.hidden = what !== 'keys'
    signBox.hidden = what !== 'sign'
    endBox.hidden = what !== 'end'
  }
  const press = (c: string) => {
    if (!writing) return
    if (c === 'x') typing = typing.slice(0, -1)
    else if (typing.length < 2) {
      typing += c
      sfx('caneta', { vol: 0.35, rate: 1.1, pan: 0.4 })
    }
    help.ok()
    drawBook()
    if (typing.length === 2 && c !== 'x') {
      const v = Number(typing)
      const then = writing
      writing = null
      // a moment to see the ink before anybody says anything
      tm.also(tm.wait(520).then(() => then(v)))
    }
  }
  /** Asks for a number in the last line until `ok` accepts it. What is wrong stays there, struck through. */
  const write = async (ok: (n: number) => boolean | Promise<boolean>) => {
    const r = S.rows[S.rows.length - 1]
    wait = 'write'
    for (;;) {
      typing = ''
      const next = got<number>((f) => (writing = f))
      open('keys')
      drawBook()
      take(keys.querySelector('button')!)
      const n = await next
      if (await ok(n)) {
        r.n = n
        typing = ''
        drawBook()
        wait = ''
        return n
      }
      r.cut = [...r.cut, String(n)].slice(-2)
      typing = ''
      sfx('caneta', { vol: 0.4, rate: 0.8, pan: 0.4 })
      help.miss()
    }
  }
  const row = (k: RowKey) => {
    const l = S.rows[S.rows.length - 1]
    // whoever comes back to the middle of a line finds the same line
    if (l.k !== k || l.s) S.rows.push({ k, cut: [] })
    drawBook()
  }
  /** The small lines get the same hand again. */
  const initial = () => {
    S.rows[S.rows.length - 1].s = 'me'
    sfx('caneta', { vol: 0.3, rate: 1.25, pan: 0.4 })
    open('')
    drawBook()
  }
  const pen = pad($<SVGSVGElement>('.pc-pad'), () => sfx('caneta', { vol: 0.16, rate: 1.3, pan: 0.3 }), () => {
    signB.textContent = (pen.d ? T.signB : T.signX)[L]
    redoB.hidden = !pen.d
  })
  const sign = async () => {
    open('sign')
    pen.clear()
    wait = 'sign'
    take(signB)
    await got<void>((ok) => (signB.onclick = () => ok()))
    signB.onclick = null
    if (!pen.d) {
      sfx('caneta', { vol: 0.35, rate: 0.9, pan: 0.3 })
      $('.pc-pad path').setAttribute('d', CROSS)
      await tm.wait(500)
    }
    S.sig = pen.d || CROSS
    S.rows[S.rows.length - 1].s = 'me'
    wait = ''
    sfx('papel', { vol: 0.3 })
    open('')
    drawBook()
  }

  // ------------------------------------------------ paper and buttons
  /** Whoever works with the keyboard finds the next thing already under the hand. */
  const take = (b: HTMLElement) => {
    if (!keyed) return
    const a = document.activeElement as HTMLElement | null
    if (!a || a === document.body || (stage.contains(a) && a.getClientRects().length === 0)) b.focus({ preventScroll: true })
  }
  let keyed = false
  const slip = (k: keyof typeof SLIPS | null) => {
    if (!k) return void slipP.classList.remove('is-on')
    const p = SLIPS[k]
    slipP.innerHTML = `<b>${esc(p.from[L])}</b><span>${esc(p.ask[L])}</span>${p.stamp ? `<i class="pc-stamp">${T.stamp[L]}</i>` : `<i class="pc-stamp is-none">${T.nostamp[L]}</i>`}`
    slipP.classList.add('is-on')
    sfx('papel', { vol: 0.35, pan: 0.2 })
  }
  const button = (b: HTMLButtonElement, on: boolean) => {
    b.hidden = !on
    if (!on) b.onclick = null
  }
  const zoneOn = (t: Text | null) => {
    zone.disabled = !t
    if (t) zone.setAttribute('aria-label', t[L]), take(zone)
  }

  // ------------------------------------------------ the parts of the work
  let wait: '' | 'pot' | 'push' | 'pick' | 'home' | 'write' | 'sign' | 'sweep' = ''
  const tipOut = async () => {
    wait = 'pot'
    root.dataset.pot = 'pour'
    potB.hidden = false
    potB.setAttribute('aria-label', T.pour[L])
    $('.pc-pot span').textContent = T.pour[L]
    take(potB)
    await got<void>((ok) => (poured = ok))
    poured = null
    potB.hidden = true
    wait = ''
    await tray.pour()
  }
  let poured: (() => void) | null = null
  const counting = async (loud: number) => {
    aloud = loud
    const done = got<void>((ok) => (onAll = ok))
    tray.setMode('push')
    zoneOn(T.tray)
    wait = 'push'
    await done
    onAll = null
    aloud = 0
    wait = ''
    tray.setMode('off')
    zoneOn(null)
    sr.textContent = T.rest[L].replace('{n}', String(tray.inRows))
    await tm.wait(250)
  }
  /** A capsule with a paper. It only leaves for good with what the paper is allowed to have. */
  const serve = async (k: 'r1' | 'r2' | 'r3' | 'home' | 'oly' | 'last', want: number, most: number) => {
    await tray.arrive()
    slip(k)
    if (k === 'last') {
      button(eyesB, true)
      eyesB.onclick = () => tm.also(blind())
    }
    const pick = () => {
      tray.setMode('pick', { to: 'car', most, group: k === 'oly' ? 5 : 1, refuse: () => aside('only') })
      zoneOn(T.trayPick)
      button(sendB, true)
      wait = k === 'home' ? 'home' : 'pick'
    }
    onHeld = (n) => {
      sr.textContent = T.inCar[L].replace('{n}', String(n))
      sendB.classList.toggle('is-ready', n === want)
      if (n) help.ok()
    }
    sendB.classList.toggle('is-ready', want === 0)
    let n = 0
    for (;;) {
      pick()
      await got<void>((ok) => (sendB.onclick = () => ok()))
      n = tray.heldN
      button(sendB, false)
      zoneOn(null)
      wait = ''
      if (k === 'last') button(eyesB, n !== want)
      if (n === want) break
      tray.setMode('off')
      if (k === 'home') {
        // she reads it, strikes it out and puts them back
        S.gave = true
        aside('nostamp')
        await tm.wait(700)
        await tray.giveBack()
        await tm.wait(1500)
        break
      }
      help.miss()
      await say(n < want ? 'stamped' : 'only')
    }
    onHeld = null
    slip(null)
    sfx('papel', { vol: 0.25 })
    await tray.depart()
  }
  const small = async (k: RowKey, n: number) => {
    row(k)
    await write((v) => v === n || (aside('wrong'), false))
    initial()
    await tm.wait(500)
  }
  const ring = async () => {
    // it stops by itself: nobody has to answer
    phoneB.hidden = false
    let on = true
    phoneB.onclick = () => {
      on = false
      phoneB.onclick = null
      phoneB.classList.remove('is-ring')
      phoneB.classList.add('is-up')
      sfx('telefone-tira', { vol: 0.4 })
      tm.also((async () => {
        await tm.wait(500)
        await speak(T.you, 'phone', PHONE, { phone: true })
        sfx('telefone-poe', { vol: 0.4 })
        phoneB.classList.remove('is-up')
        await say('calls')
        phoneB.hidden = true
      })())
    }
    for (let i = 0; i < 4 && on; i++) {
      phoneB.classList.add('is-ring')
      cap(x('a telephone, low', 'um telefone, baixinho'))
      for (let j = 0; j < 9 && on; j++) {
        note({ f: j % 2 ? 1180 : 940, type: 'triangle', dur: 0.05, vol: 0.022, pan: 0.2 })
        await tm.wait(90)
      }
      phoneB.classList.remove('is-ring')
      await tm.wait(2100)
    }
    if (on) (phoneB.hidden = true), (phoneB.onclick = null)
  }
  const light = async (on: boolean) => {
    note({ f: on ? 260 : 200, to: on ? 320 : 120, type: 'triangle', dur: 0.05, vol: 0.12 })
    sfx('botao', { vol: 0.35 })
    root.classList.toggle('is-dark', !on)
    await tm.wait(reduced ? 200 : 900)
  }

  // ------------------------------------------------ the days
  /** `cold`: the page has just been built in the middle of this step, so the counter has to be laid first. */
  const DO: Record<Step, (cold: boolean) => Promise<void>> = {
    async c54() {
      tray.fill(54)
      slipP.innerHTML = `<b>SCP-500</b><strong>${T.h[L]}</strong>`
      slipP.classList.add('is-on')
      await ctx.entered
      await tm.wait(500)
      aside('start')
      await tipOut()
      slip(null)
      aside('count')
      // whoever has not touched the tray by the end of that line hears what the spatula is for
      const t0 = performance.now()
      tm.also(tm.wait(5600).then(() => void (wait === 'push' && byHand < t0 && !tray.inRows && aside('h-push'))))
      await counting(30)
    },
    async w54(cold) {
      if (cold) tray.lay(54)
      row('count')
      aside('write')
      await write((n) => n === 54 || (aside('wrong'), false))
      aside('sign')
      await sign()
      await tm.wait(400)
    },
    async r1(cold) {
      if (cold) tray.lay(54)
      aside('one')
      await serve('r1', 1, 5)
      await small('r1', 53)
    },
    async r2(cold) {
      if (cold) tray.lay(53)
      tm.also(ring())
      await serve('r2', 1, 5)
      await small('r2', 52)
    },
    async r3(cold) {
      if (cold) tray.lay(52)
      await serve('r3', 1, 5)
      await tm.wait(900)
      await tray.arrive({ parcel: true })
      await say('other')
      await tray.depart()
      await small('r3', 51)
    },
    async home(cold) {
      if (cold) tray.lay(51)
      S.gave = false
      await serve('home', 0, 2)
      row('home')
      sfx('caneta', { vol: 0.35, pan: 0.4 })
      S.rows[S.rows.length - 1].s = 'k'
      drawBook()
      await say('home')
    },
    async oly(cold) {
      if (cold) tray.lay(51)
      aside('five')
      await serve('oly', 5, 5)
      await small('oly', 46)
    },
    async oret(cold) {
      if (cold) tray.lay(46)
      await tm.wait(700)
      await tray.arrive({ pills: 3 })
      slip('oret')
      aside('three')
      await tm.wait(900)
      await tray.tip()
      await counting(0)
      slip(null)
      await tray.depart()
      await small('oret', 49)
    },
    async close(cold) {
      if (cold) tray.lay(49)
      aside('cold')
      await tm.wait(600)
      await tray.home()
      await tray.lid(false)
      await tm.wait(600)
      hushUp()
      await light(false)
      night.classList.add('is-on')
      await tm.wait(1100)
      cap(x('the tube, in the dark', 'o tubo, no escuro'), 0.5)
      await tray.arrive()
      await tm.wait(2300)
      night.classList.remove('is-on')
      await tm.wait(700)
    },
    async c50() {
      tray.fill(50)
      tray.leaveCar()
      root.classList.remove('is-dark')
      await light(true)
      row('count')
      aside('next')
      await tipOut()
      await counting(0)
    },
    async re50(cold) {
      if (cold) tray.lay(50), tray.leaveCar(), row('count')
      const r = S.rows[S.rows.length - 1]
      if (!r.cut.includes('50')) {
        // what was written stays there: fifty, struck through
        for (let n = 0; n !== 50; ) {
          n = await writeRaw()
          r.cut = [...r.cut, String(n)].slice(-2)
          drawBook()
          if (n !== 50) aside(n === 49 ? 'full' : 'wrong')
        }
      }
      open('')
      await say('fifty')
      tray.setMode('sweep')
      zoneOn(T.traySweep)
      wait = 'sweep'
      await got<void>((ok) => (onRow = (k) => {
        help.ok()
        sr.textContent = T.rowOf[L].replace('{n}', String(k * 5))
        count(k * 5)
        if (k >= 10) ok()
      }))
      onRow = null
      wait = ''
      zoneOn(null)
      await tm.wait(1500)
      tray.setMode('off')
    },
    async choose(cold) {
      if (cold) tray.lay(50), tray.leaveCar(), row('count')
      const table = () => {
        tray.setMode('loupe', { to: 'env', most: 1 })
        zoneOn(T.trayPick)
        button(lensB, true)
        lensB.onclick = () => {
          tray.lookOver()
          sr.textContent = T.same[L]
        }
      }
      onHeld = (n) => void (sr.textContent = T.inEnv[L].replace('{n}', String(n)))
      table()
      await say('night')
      await say('copy')
      aside('tree')
      await tm.wait(2600)
      const told = tm.wait(4200).then(() => writing && say('choose'))
      tm.also(told)
      await write((n) => {
        if (n === 49) return true
        aside(n === 50 && !tray.heldN ? 'cures' : 'wrong')
        return false
      })
      S.choice = tray.heldN ? 'took' : 'left'
      onHeld = null
      button(lensB, false)
      zoneOn(null)
      tray.setMode('off')
      aside(S.choice)
      await sign()
      if (S.choice === 'took') await tray.seal()
      await tm.wait(400)
      tm.also(tray.depart())
      await tm.wait(1100)
    },
    async last(cold) {
      if (cold) tray.lay(S.choice === 'left' ? 50 : 49)
      aside('last')
      await serve('last', 2, 2)
    },
    async w47(cold) {
      if (cold) tray.lay(really())
      row('last')
      await write((n) => n === 47 || (aside(n === 48 && S.choice === 'left' ? 'signed' : 'wrong'), false))
      aside('end')
      await sign()
      S.times = Math.max(1, S.times)
      await shut()
    },
    async end(cold) {
      if (cold) tray.fill(really()), root.classList.add('is-late')
      wait = ''
      root.dataset.pot = 'shake'
      potB.hidden = false
      potB.setAttribute('aria-label', T.shake[L])
      $('.pc-pot span').textContent = T.shake[L]
      $('.pc-pencil').textContent = (S.choice === 'left' ? T.leftNote : T.tookNote)[L]
      open('end')
      drawBook()
      if (back0) {
        back0 = false
        await ctx.entered
        await tm.wait(500)
        aside('again')
      } else take(endBox.querySelector('button')!)
      const go = await got<Step>((ok) => {
        $<HTMLButtonElement>('.pc-more').onclick = () => ok('again')
        $<HTMLButtonElement>('.pc-back').onclick = () => ok('c54')
      })
      potB.hidden = true
      root.classList.remove('is-late')
      hushUp()
      sfx('papel-grande', { vol: 0.4 })
      if (go === 'c54') Object.assign(S, fresh())
      else S.rows = S.rows.slice(-3)
      open('')
      drawBook()
      S.step = go
    },
    async again() {
      tray.fill(really())
      row('count')
      await tipOut()
      await counting(0)
    },
    async wagain(cold) {
      if (cold) tray.lay(really()), row('count')
      await write((n) => n === 47 || (aside(n === 48 && S.choice === 'left' ? 'signed' : 'wrong'), false))
      aside('end')
      await sign()
      S.times++
      await shut()
    },
  }
  const shut = async () => {
    const at = yuleNow().getTime()
    S.rows[S.rows.length - 1].at = at
    drawBook()
    setNote('500.signed', { at, sig: S.sig, choice: S.choice || 'took', times: S.times } satisfies Kept)
    record('scp-500', S.times)
    await tm.wait(500)
    await tray.home()
    await tray.lid(false)
    await tm.wait(700)
    hushUp()
    note({ f: 200, to: 120, type: 'triangle', dur: 0.05, vol: 0.12 })
    root.classList.add('is-late')
    await tm.wait(reduced ? 100 : 1200)
  }
  /** A number is written, whatever it is. */
  const writeRaw = async () => {
    typing = ''
    wait = 'write'
    const next = got<number>((f) => (writing = f))
    open('keys')
    drawBook()
    take(keys.querySelector('button')!)
    const n = await next
    typing = ''
    wait = ''
    return n
  }
  // ------------------------------------------------ with the eyes closed, whatever is under the hand goes
  let shutEyes = false
  const blind = async () => {
    if (shutEyes) return
    button(eyesB, false)
    while (tray.heldN) tray.one(true), await tm.wait(260)
    shutEyes = true
    root.classList.add('is-blind')
    lidP.hidden = false
    hush({ f: 240, q: 0.7, dur: 0.5, vol: 0.05, attack: 0.2 })
    lidP.focus({ preventScroll: true })
    await got<void>((ok) => (opened = ok))
    await tm.wait(700)
    shutEyes = false
    root.classList.remove('is-blind')
    await tm.wait(reduced ? 20 : 600)
    lidP.hidden = true
    take(sendB)
  }
  let opened: (() => void) | null = null
  const feel = (e?: PointerEvent) => {
    if (!shutEyes || !opened || tray.heldN >= 2) return
    const p: [number, number] = e ? tray.at(e) : [tray.l.fw + 40 + Math.random() * 90, 20 + Math.random() * 210]
    void tray.blind(...p)
    if (tray.heldN >= 2) opened(), (opened = null)
  }

  // ------------------------------------------------ hands on the counter
  const off: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => {
    e.addEventListener(k, f)
    off.push(() => e.removeEventListener(k, f))
  }
  let byHand = 0
  on(zone, 'pointerdown', (e) => {
    if (zone.disabled || e.button) return
    byHand = performance.now()
    zone.setPointerCapture(e.pointerId)
    tray.down(e)
  })
  on(zone, 'pointermove', tray.move)
  on(zone, 'pointerup', (e) => (tray.up(e), (byHand = performance.now())))
  on(zone, 'pointercancel', tray.up)
  on(zone, 'click', () => {
    // a click that no hand made: Enter, the space bar or a screen reader
    if (performance.now() - byHand > 400) key('ArrowRight')
  })
  let hold: { id: number; x: number; y: number; far: number } | null = null
  on(potB, 'pointerdown', (e) => {
    if (e.button || hold) return
    if (!poured) return
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }
    potB.setPointerCapture(e.pointerId)
    tm.also(tray.lid(true))
  })
  on(potB, 'pointermove', (e) => {
    if (!hold || hold.id !== e.pointerId) return
    const d = (e.clientX - hold.x) * Math.cos(tray.l.dir) + (e.clientY - hold.y) * Math.sin(tray.l.dir)
    hold.far = Math.max(hold.far, Math.hypot(e.clientX - hold.x, e.clientY - hold.y))
    root.classList.toggle('is-held', hold.far > 6)
    if (hold.far > 6) tray.lean(Math.min(tray.pot.lid > 0.9 ? 1.5 : 0.7, (d / (115 * tray.l.u)) * 1.5))
  })
  const letGo = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) return
    const w = hold
    hold = null
    root.classList.remove('is-held')
    byHand = performance.now()
    // a touch tips it; a pull that stops halfway lets it stand up again
    if (w.far <= 6 || tray.pot.tilt > 0.75) tm.also(tray.lid(true).then(() => poured?.()))
    else tm.also(back())
  }
  const back = async () => {
    const a = tray.pot.tilt
    let k = 0
    await tm.frames((dt) => {
      if (hold) return true
      k = Math.min(1, k + dt / 0.3)
      tray.lean(a * (1 - k))
      return k >= 1
    })
  }
  on(potB, 'pointerup', letGo)
  on(potB, 'pointercancel', letGo)
  on(potB, 'click', () => {
    if (S.step === 'end') return tm.also(tray.shake(really()))
    if (performance.now() - byHand > 400) tm.also(tray.lid(true).then(() => poured?.()))
  })
  on(lidP, 'pointerdown', (e) => feel(e))
  on(keys, 'click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')
    if (b) press(b.dataset.d!)
  })
  on(redoB, 'click', () => (pen.clear(), signB.focus({ preventScroll: true })))
  const key = (k: string): boolean => {
    if (shutEyes) return k === 'Enter' || k === ' ' || k === 'ArrowRight' ? (feel(), true) : false
    const m = tray.mode
    if (m === 'push') return k === 'ArrowRight' ? (tray.stroke(), true) : k === 'ArrowLeft' ? (tray.unstroke(), true) : false
    if (m === 'sweep') return k === 'ArrowRight' || k === 'ArrowDown' ? (tray.sweepOne(), true) : false
    if (m === 'pick' || m === 'loupe') return k === 'ArrowRight' ? (tray.one(), true) : k === 'ArrowLeft' ? (tray.one(true), true) : false
    return false
  }
  const onKey = (e: KeyboardEvent) => {
    keyed = true
    if (e.ctrlKey || e.metaKey || e.altKey || scrollY > stage.clientHeight * 0.6) return
    if (document.querySelector('dialog[open], .mn-p:not([hidden]), .gate:not([hidden])') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return
    if (writing && /^\d$/.test(e.key)) return press(e.key), e.preventDefault()
    if (writing && e.key === 'Backspace') return press('x'), e.preventDefault()
    if (/^Arrow/.test(e.key) || (shutEyes && /^(Enter| )$/.test(e.key))) if (key(e.key)) e.preventDefault()
  }
  addEventListener('keydown', onKey)
  // right after a drag (the pen, a pill) the browser may swallow the next touch as the end of that gesture: the finger went
  // down and up on the button and no click came. Then the button answers all the same, and a late click does not count twice.
  let pressed: HTMLButtonElement | null = null
  let clicked = 0
  let made = 0
  on(root, 'pointerdown', (e) => {
    keyed = false
    const b = (e.target as HTMLElement).closest('button')
    pressed = e.pointerType === 'touch' && b && stage.contains(b) && b !== zone && b !== potB ? b : null
  })
  on(root, 'pointerup', (e) => {
    const b = pressed
    pressed = null
    if (!b || !b.contains(document.elementFromPoint(e.clientX, e.clientY))) return
    const at = performance.now()
    tm.also(tm.wait(90).then(() => {
      if (clicked >= at || b.hidden || !b.isConnected || !b.getClientRects().length) return
      made = performance.now()
      b.click()
    }))
  })
  const once = (e: MouseEvent) => {
    if (!stage.contains(e.target as Node)) return
    if (e.isTrusted && e.detail && performance.now() - made < 400) return e.stopPropagation(), e.preventDefault()
    clicked = performance.now()
  }
  root.addEventListener('click', once, true)

  // ------------------------------------------------ help from inside
  const HINT = { pot: 'h-pot', push: 'h-push', pick: 'h-pick', home: 'h-home', write: 'h-write', sign: 'h-sign', sweep: 'h-sweep' } as const
  // with ink already on the line, only the button is left to press
  const help = stuck(() => wait && (wait === 'sign' && pen.d ? signB.animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 700, iterations: 2, easing: 'ease-in-out' }) : aside(HINT[wait])), { after: 18, times: 12, when: () => !!wait && !shutEyes })

  // ------------------------------------------------ where everything is
  const fit = () => {
    const [W, H] = [stage.clientWidth, stage.clientHeight]
    tray.fit(W, H)
    const { l } = tray
    root.classList.toggle('is-tall', l.tall)
    const put = (e: HTMLElement, a: number, b: number, w: number, h: number) => {
      const [px, py] = tray.px(a, b)
      e.style.cssText = `left:${px.toFixed(1)}px;top:${py.toFixed(1)}px;width:${(w * l.u).toFixed(1)}px;height:${(h * l.u).toFixed(1)}px`
    }
    put(zone, -9, -74, l.fw + TROUGH + 18, l.fh + 83)
    put(potB, l.pot[0] - 46, l.pot[1] - 46, 92, 92)
    const v = (k: string, n: number) => stage.style.setProperty(k, `${Math.round(n)}px`)
    v('--tx', l.x)
    v('--tr', l.x + (l.fw + TROUGH) * l.u)
    v('--trough', l.x + l.fw * l.u)
    v('--ty', l.y)
    v('--tb', l.y + (l.fh + 10) * l.u)
    v('--sl', l.x - 6 * l.u)
    v('--sw', l.tall ? Math.min(380, (l.fw - 11) * l.u) : (l.fw - 98) * l.u)
    v('--sh', Math.min(88, 74 * l.u))
    v('--bw', bookWide(W))
  }
  fit()
  const ro = new ResizeObserver(() => (stage.clientWidth !== tray.l.W || stage.clientHeight !== tray.l.H) && fit())
  ro.observe(stage)
  void document.fonts?.ready.then(() => !tm.dead && fit())
  tray.start()
  // the tests measure the counter through this; it is not in the published site
  if (import.meta.env.DEV) Object.assign(stage, { tray })
  const air: Layer[] = [loop('ventilacao', 0.07)]

  // ------------------------------------------------ one step after another
  root.classList.remove('is-dark', 'is-late', 'is-blind', 'is-held')
  open('')
  zoneOn(null)
  drawBook()
  const run = async () => {
    let cold = true
    for (;;) {
      const s = S.step
      root.dataset.step = s
      if (s !== 'r1' && !/^w/.test(s)) hushUp()
      await DO[s](cold)
      cold = false
      if (s === 'end') continue
      S.step = s === 'again' ? 'wagain' : s === 'wagain' ? 'end' : ORDER[ORDER.indexOf(s) + 1]
    }
  }
  run().catch((e) => { if (e !== GONE) console.error(e) })

  ctx.onEnd(() => {
    left = { at: performance.now(), s: { ...S, rows: S.rows.map((r) => ({ ...r })) } }
    tm.stop()
    talk++
    tray.end()
    help.stop()
    ro.disconnect()
    air.forEach((l) => l.stop())
    off.forEach((f) => f())
    removeEventListener('keydown', onKey)
    root.removeEventListener('click', once, true)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '500',
    body: (L) => `<section class="pc" aria-labelledby="pc-h">
      <h1 id="pc-h" class="sr-only">SCP-500. ${esc(T.h[L])}</h1>
      <canvas class="pc-cv" aria-hidden="true"></canvas>
      <button type="button" class="pc-tray" aria-label="${T.tray[L]}" disabled></button>
      <button type="button" class="pc-pot" hidden><span></span></button>
      <div class="pc-slip"></div>
      <button type="button" class="pc-send" hidden>${T.send[L]}</button>
      <button type="button" class="pc-eyes" hidden>${T.eyes[L]}</button>
      <button type="button" class="pc-lens" hidden>${T.loupe[L]}</button>
      <button type="button" class="pc-phone" aria-label="${T.phone[L]}" hidden>${phoneSvg}</button>
      <div class="pc-off" aria-hidden="true"></div>
      <p class="pc-night" aria-live="polite">${T.night[L]}</p>
      <section class="pc-book" aria-label="${T.book[L]}">
        <header><b>${T.book[L]}</b><span>${T.left[L]}</span></header>
        <ol class="pc-rows"></ol>
        <div class="pc-keys" role="group" aria-label="${T.digit[L]}" hidden>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button type="button" data-d="${d}">${d}</button>`).join('')}<button type="button" data-d="x" class="is-del" aria-label="${T.del[L]}"><svg viewBox="0 0 30 22" aria-hidden="true"><path d="M10 2h17v18H10L2 11zM14 7l8 8M22 7l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg></button></div>
        <div class="pc-sign" hidden><div class="pc-line"><span>${T.signHere[L]}</span><svg class="pc-pad" viewBox="0 0 300 90" aria-hidden="true"><path/></svg></div><div class="pc-two"><button type="button" class="pc-redo" hidden>${T.redo[L]}</button><button type="button" class="pc-close">${T.signX[L]}</button></div></div>
        <div class="pc-end" hidden><p class="pc-pencil"></p><button type="button" class="pc-more">${T.recount[L]}</button><button type="button" class="pc-back">${T.restart[L]}</button></div>
      </section>
      <p class="pc-say" role="status"></p>
      <div class="pc-lids" role="button" tabindex="0" aria-label="${T.dark[L]}" hidden><span>${T.dark[L]}</span></div>
      <p class="pc-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, o, noise) => {
      // a cold room: the hum of a refrigerator behind a wall
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 170
      g.gain.value = 0.03
      n.connect(f).connect(g).connect(o)
      const h = c.createOscillator(), hg = c.createGain()
      h.type = 'triangle'
      h.frequency.value = 58
      hg.gain.value = 0.012
      h.connect(hg).connect(o)
      n.start()
      h.start()
      return { nodes: [n, h] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    warn: WARN,
    ours: OURS,
  })
}
