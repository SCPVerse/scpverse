// SCP-3309, Where We Go When We Fade, Fade Away. A file with a note on it will be blank by tomorrow, and so will every copy
// of it. The visitor asks whoever wrote it for leave, brings its lines over to a card and turns each one until it is said
// another way. What still has the file's words goes with the file. What was said otherwise stays, with the first teller's name.
import './scp3309.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, isMap, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { envelope, photo, turnSvg } from './scp3309-art'
import { ABOUT, CONTAIN, HERE, LOST, OURS, SAY, T, type SayId } from './scp3309-lines'

type St = 'ask' | 'bring' | 'away' | 'end'
/** 0: the file's own words. 1 and 2: the visitor's. */
interface State { f: number; st: St; laid: boolean[]; at: number[]; hole: boolean[]; asked: boolean; own: string; told: number }
interface Kept { p: number[]; own: string; at: number }
const fresh = (f: number): State => ({ f, st: 'ask', laid: [false, false, false], at: [0, 0, 0, 0, 0, 0], hole: [false, false, false, false, false, false], asked: false, own: '', told: 0 })
/** A change of language or of calm builds the page again: this is where the visitor was. */
let left: { t: number; s: State } | null = null

const cards = (): Record<string, Kept> => {
  const o = getNote<unknown>('3309.cards', {})
  if (!isMap(o)) return {}
  const ok: Record<string, Kept> = {}
  for (const l of LOST) {
    const c = o[l.id]
    if (isMap(c) && Array.isArray(c.p) && c.p.length === 6) ok[l.id] = { p: c.p.map((n) => (n === 1 || n === 2 ? n : 0)), own: String(c.own ?? '').slice(0, 70), at: Number(c.at) || 0 }
  }
  return ok
}
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const other = (n: number) => (n === 1 ? 2 : 1)

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.wg')
  const sayP = $('.wg-say'), sheet = $('.wg-sheet'), slip = $('.wg-note'), card = $('.wg-card'), told = $('.wg-told'), sr = $('.wg-sr')
  const mayB = $<HTMLButtonElement>('.wg-may'), keepB = $<HTMLButtonElement>('.wg-keep'), nextB = $<HTMLButtonElement>('.wg-next'), post = $<HTMLButtonElement>('.wg-post')
  const own = $<HTMLInputElement>('.wg-own input')
  const tm = new Time()
  const run = (p: Promise<unknown>) => tm.also(p)

  const kept = cards()
  const last = LOST.findIndex((l) => l.id === getNote<string>('3309.last', ''))
  const again = !!left && performance.now() - left.t < 600
  const S: State = again ? left!.s : last >= 0 && kept[LOST[last].id] ? { ...fresh(last), st: 'end', laid: [true, true, true], at: [...kept[LOST[last].id].p], own: kept[LOST[last].id].own } : fresh(0)
  if (S.st === 'away') S.st = 'end'
  left = null
  const lost = () => LOST[S.f]

  // ------------------------------------------------ words
  let talk = 0
  const say = async (id: SayId | 'yes!' | 'end!') => {
    const me = ++talk
    const [key, t, who]: [string, Text, Text] = id === 'yes!' ? [`${lost().id}.yes`, lost().yes, lost().by] : id === 'end!' ? [`${lost().id}.end`, lost().end, T.who] : [id, SAY[id], T.who]
    if (id !== 'yes!') {
      sayP.innerHTML = `<b>${esc(who[L])}</b><span>${esc(t[L])}</span>`
      sayP.classList.remove('is-new')
      void sayP.offsetWidth
      sayP.classList.add('is-new')
    }
    const v = await voice(`3309.${key}`)
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 200 : 900 + t[L].length * 42)
    return me === talk
  }
  const tell = (s: string) => (sr.textContent = s)

  // ------------------------------------------------ ink going
  /** A few letters come loose and go up like dust. */
  const dust = (el: Element, n = 9) => {
    const r = el.getBoundingClientRect(), o = stage.getBoundingClientRect()
    note({ f: 1500, to: 2300, dur: 1.4, vol: 0.012, attack: 0.5 })
    hush({ f: 3200, to: 6200, q: 0.8, dur: 1.5, vol: 0.022, attack: 0.6 })
    cap(T.fade, 0)
    if (calm || !r.width) return
    const letters = (el.textContent ?? '').replace(/[^\p{L}]/gu, '')
    for (let i = 0; i < n && letters; i++) {
      const b = document.createElement('i')
      b.className = 'wg-mote'
      b.setAttribute('aria-hidden', 'true')
      b.textContent = letters[Math.floor(Math.random() * letters.length)]
      b.style.cssText = `left:${(r.left - o.left + Math.random() * r.width * 0.86).toFixed(0)}px;top:${(r.top - o.top + Math.random() * r.height * 0.7).toFixed(0)}px;--x:${(Math.random() * 60 - 20).toFixed(0)}px;--y:${(-50 - Math.random() * 90).toFixed(0)}px;--r:${(Math.random() * 80 - 40).toFixed(0)}deg;animation-delay:${(Math.random() * 1.1).toFixed(2)}s`
      b.addEventListener('animationend', () => b.remove())
      stage.append(b)
    }
  }
  const typed = (s: string) => s.split(' ').map((w) => `<i style="--d:${(Math.random() * 1.6).toFixed(2)}s">${esc(w)}</i>`).join(' ')

  // ------------------------------------------------ the sheet
  const lines = [...main.querySelectorAll<HTMLButtonElement>('.wg-line')]
  const file = (s: number) => `${lost().parts[s * 2][0][L]} ${lost().parts[s * 2 + 1][0][L]}`
  const drawSheet = () => {
    lines.forEach((b, s) => {
      b.innerHTML = typed(file(s))
      b.setAttribute('aria-label', T.bring[L].replace('{t}', file(s)))
    })
    $('.wg-photo').innerHTML = photo(lost().id)
    $('.wg-by').innerHTML = typed(`${T.by[L]} ${lost().by[L]}`)
    $('.wg-yes').innerHTML = `${esc(lost().yes[L])}<b>${esc(lost().by[L])}</b>`
  }
  /** What the hand may touch now, and how much of the sheet is left. */
  const refresh = () => {
    root.dataset.st = S.st
    stage.dataset.f = lost().id
    stage.dataset.left = String(3 - S.laid.filter(Boolean).length)
    stage.classList.toggle('is-asked', S.asked)
    mayB.disabled = S.asked
    lines.forEach((b, s) => {
      b.disabled = S.st !== 'bring' || S.laid[s]
      b.classList.toggle('is-gone', S.laid[s])
      b.classList.toggle('is-next', S.st === 'bring' && !S.laid[s] && S.laid.indexOf(false) === s)
      slots[s].hidden = !S.laid[s] || S.st === 'end'
    })
    const all = S.laid.every(Boolean) && S.st === 'bring'
    $('.wg-lay').hidden = S.laid.every(Boolean) || S.st === 'end' || S.st === 'ask'
    $('.wg-own').hidden = keepB.hidden = !all
    card.classList.toggle('is-empty', !S.laid.some(Boolean))
    told.hidden = nextB.hidden = S.st !== 'end'
    post.hidden = S.st !== 'end' || lost().id !== 'post'
  }

  // ------------------------------------------------ the card: every line is a small drum
  const slots = [...main.querySelectorAll<HTMLElement>('.wg-slot')]
  const rows = [...main.querySelectorAll<HTMLButtonElement>('.wg-row')]
  const word = (i: number, k: number) => esc(lost().parts[i][k][L])
  const drawRow = (i: number) => {
    const k = S.at[i]
    const [up, dn] = k ? [other(k), other(k)] : [2, 1]
    const b = rows[i]
    b.classList.toggle('is-theirs', !k)
    b.classList.toggle('is-hole', S.hole[i] && !k)
    b.querySelector('.wg-tr')!.innerHTML = `<i>${word(i, up)}</i><b>${k || !S.hole[i] ? word(i, k) : ''}</b><i>${word(i, dn)}</i>`
    const t = lost().parts[i][k][L]
    b.setAttribute('aria-label', !k && S.hole[i] ? T.gone[L] : `${T.turn[L].replace('{t}', t)}${k ? '' : ` ${T.same[L]}`}`)
  }
  let heldOnce = false
  const step = (i: number, dir: 1 | -1, from: number) => {
    const b = rows[i]
    const was = S.at[i]
    S.at[i] = was ? other(was) : dir > 0 ? 1 : 2
    S.hole[i] = false
    b.classList.remove('is-paling')
    drawRow(i)
    const tr = b.querySelector<HTMLElement>('.wg-tr')!
    if (!calm) tr.animate([{ transform: `translateY(${from}px)` }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2,.8,.3,1)' })
    sfx('caneta', { vol: 0.28, rate: 1.15, pan: 0.2 })
    note({ f: 392 * (S.at[i] === 1 ? 1 : 1.122), dur: 0.22, vol: 0.02, type: 'triangle', attack: 0.01 })
    help.ok()
    const s = i >> 1
    tell(lost().parts[i][S.at[i]][L])
    if (!was && S.at[s * 2] && S.at[s * 2 + 1]) settle(s)
  }
  /** Both halves of a sentence are in other words now: it stays. */
  const settle = (s: number) => {
    slots[s].classList.add('is-held')
    ;[0, 4, 7].forEach((n, k) => note({ f: 261.6 * 2 ** (n / 12), dur: 0.7, vol: 0.022, at: k * 0.07, type: 'triangle', attack: 0.02 }))
    if (S.laid.every(Boolean)) S.at.every(Boolean) && run(say('own'))
    else if (!heldOnce) (heldOnce = true), run(say('held'))
  }
  rows.forEach((b, i) => {
    let y0 = 0, off = 0, on = false, moved = false
    const tr = () => b.querySelector<HTMLElement>('.wg-tr')!
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return
      on = true
      moved = false
      y0 = e.clientY
      off = 0
      b.setPointerCapture(e.pointerId)
    })
    b.addEventListener('pointermove', (e) => {
      if (!on) return
      off = e.clientY - y0
      if (!moved && Math.abs(off) < 5) return
      moved = true
      const h = b.clientHeight
      if (Math.abs(off) >= h) {
        const d = off < 0 ? 1 : -1
        y0 -= d * h
        off += d * h
        step(i, d, 0)
      }
      tr().style.transform = `translateY(${off}px)`
    })
    const up = () => {
      if (!on) return
      on = false
      const h = b.clientHeight
      tr().style.transform = ''
      if (!moved) return
      if (Math.abs(off) > h * 0.28) step(i, off < 0 ? 1 : -1, off + (off < 0 ? h : -h))
      else if (!calm) tr().animate([{ transform: `translateY(${off}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' })
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    b.addEventListener('click', () => {
      if (moved) return void (moved = false)
      step(i, 1, b.clientHeight)
    })
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      e.preventDefault()
      moved = false
      const d = e.key === 'ArrowDown' ? 1 : -1
      step(i, d, d * b.clientHeight)
    })
  })

  // ------------------------------------------------ from the sheet to the card
  const land = (s: number) => {
    S.laid[s] = true
    const n = S.laid.filter(Boolean).length
    drawRow(s * 2)
    drawRow(s * 2 + 1)
    slots[s].classList.remove('is-held')
    refresh()
    sfx('papel', { vol: 0.4, pan: 0.2 })
    tell(file(s))
    dust(lines[s])
    run((async () => {
      await tm.wait(calm ? 200 : 1300)
      // the copy on the card pales at the same pace as the line it came from
      ;[0, 1].forEach((k) => S.at[s * 2 + k] || rows[s * 2 + k].classList.add('is-paling'))
      if (n === 1) {
        await say('copy')
        if (!calm && !S.at.some(Boolean)) rows[s * 2].classList.add('is-nudge')
      } else if (s === 2) await say('scared')
    })())
    if (keyed) rows[s * 2].focus({ preventScroll: true })
  }
  let keyed = false
  const onKey = () => (keyed = true)
  const onPtr = () => (keyed = false)
  addEventListener('keydown', onKey, true)
  addEventListener('pointerdown', onPtr, true)
  ctx.onEnd(() => (removeEventListener('keydown', onKey, true), removeEventListener('pointerdown', onPtr, true)))

  lines.forEach((b, s) => {
    let fly: HTMLElement | null = null
    let a = [0, 0], on = false, moved = false
    const drop = () => (fly?.remove(), (fly = null), b.classList.remove('is-up'), card.classList.remove('is-over'))
    const lift = () => {
      const r = b.getBoundingClientRect()
      fly = document.createElement('div')
      fly.className = 'wg-fly'
      fly.setAttribute('aria-hidden', 'true')
      fly.textContent = file(s)
      fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`
      stage.append(fly)
      b.classList.add('is-up')
      sfx('papel', { vol: 0.22, pan: -0.2 })
    }
    const over = (x: number, y: number) => {
      const r = card.getBoundingClientRect()
      return x > r.left - 40 && x < r.right + 20 && y > r.top - 50 && y < r.bottom + 40
    }
    /** The rest of the way by itself. */
    const glide = async (dx: number, dy: number, home: boolean) => {
      const f = fly!
      const r = f.getBoundingClientRect(), c = card.getBoundingClientRect()
      const [tx, ty] = home ? [0, 0] : [dx + c.left + 14 - r.left, dy + Math.max(c.top, Math.min(c.bottom - 60, c.top + 24 + S.laid.slice(0, s).filter(Boolean).length * 2 * rows[0].clientHeight)) - r.top]
      if (!calm) {
        f.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${tx}px, ${ty}px)` }], { duration: home ? 200 : 320, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' })
        await tm.wait(home ? 200 : 320)
      }
      drop()
      if (!home) land(s)
    }
    b.addEventListener('pointerdown', (e) => {
      if (e.button || b.disabled || fly) return
      on = true
      moved = false
      a = [e.clientX, e.clientY]
      b.setPointerCapture(e.pointerId)
    })
    b.addEventListener('pointermove', (e) => {
      if (!on) return
      const [dx, dy] = [e.clientX - a[0], e.clientY - a[1]]
      if (!moved && Math.hypot(dx, dy) < 6) return
      if (!moved) (moved = true), lift()
      fly!.style.transform = `translate(${dx}px, ${dy}px)`
      card.classList.toggle('is-over', over(e.clientX, e.clientY))
    })
    const up = (e: PointerEvent) => {
      if (!on) return
      on = false
      if (!moved) return
      const ok = e.type === 'pointerup' && over(e.clientX, e.clientY)
      if (!ok) help.miss()
      run(glide(e.clientX - a[0], e.clientY - a[1], !ok))
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    b.addEventListener('click', () => {
      if (moved) return void (moved = false)
      if (b.disabled || fly) return
      lift()
      run(glide(0, 0, false))
    })
  })

  // ------------------------------------------------ asking
  const ask = async () => {
    S.asked = true
    refresh()
    sfx('caneta', { vol: 0.45 })
    help.ok()
    await tm.wait(calm ? 300 : 1100)
    slip.classList.add('is-yes')
    sfx('papel', { vol: 0.3 })
    tell(`${lost().yes[L]} ${lost().by[L]}`)
    await say('yes!')
    S.st = 'bring'
    refresh()
    if (keyed) lines[0].focus({ preventScroll: true })
    await say('yes')
  }
  mayB.addEventListener('click', () => S.st === 'ask' && !S.asked && run(ask()))

  // ------------------------------------------------ putting it away
  /** Of the visitor's own line, the words that were in the file go too. */
  const mine = (s: string) => {
    const theirs = new Set(lost().parts.flatMap((p) => plain(p[0][L]).split(/[^\p{L}\p{N}]+/u)).filter((w) => w.length > 3))
    let gone = 0
    const words = s.trim().split(/\s+/).filter(Boolean).filter((w) => !(theirs.has(plain(w).replace(/[^\p{L}\p{N}]/gu, '')) && ++gone))
    return { text: words.join(' '), gone }
  }
  const drawTold = () => {
    const part = (i: number) => (S.at[i] ? word(i, S.at[i]) : `<i class="wg-gap"><span class="sr-only">…</span></i>`)
    told.innerHTML = `${[0, 2, 4].map((i) => `<p>${part(i)} ${part(i + 1)}</p>`).join('')}${S.own ? `<p class="wg-mine">${esc(S.own)}</p>` : ''}<p class="wg-first">${esc(T.first[L].replace('{n}', lost().by[L]))}</p>`
  }
  const keep = async () => {
    if (S.st !== 'bring') return
    const open = S.at.map((k, i) => (!k && !S.hole[i] ? i : -1)).filter((i) => i >= 0)
    if (open.length) {
      // the first time, the gap is shown while there is still something to do about it
      for (const i of open) (S.hole[i] = true), dust(rows[i], 5), drawRow(i)
      help.miss()
      return void (await say('hole'))
    }
    S.st = 'away'
    root.dataset.st = 'away'
    keepB.hidden = true
    own.disabled = true
    const m = mine(own.value)
    S.own = m.text.slice(0, 70)
    const all = cards()
    all[lost().id] = { p: [...S.at], own: S.own, at: Date.now() }
    setNote('3309.cards', all)
    setNote('3309.last', lost().id)
    record('scp-3309', Object.keys(all).length)
    dust(sheet, 26)
    await tm.wait(calm ? 400 : 1900)
    sfx('gaveta', { vol: 0.4, pan: 0.3 })
    finish()
    if (m.gone) await say('echo')
    else if (S.at.includes(0)) await say('gap')
    await say('end!')
  }
  const finish = () => {
    S.st = 'end'
    drawTold()
    refresh()
    focusEnd(told)
    if (lost().id === 'post') run(tm.wait(calm ? 0 : 1400).then(() => sfx('papel', { vol: 0.35, pan: 0.3 })))
    if (lost().id === 'lamp') note({ f: 120, dur: 2.4, vol: 0.02, type: 'sawtooth', attack: 0.8 })
    ;[0, 7, 12, 16].forEach((n, k) => note({ f: 196 * 2 ** (n / 12), dur: 2.6, vol: 0.02, at: 0.2 + k * 0.16, type: 'sine', attack: 0.1 }))
  }
  keepB.addEventListener('click', () => run(keep()))
  own.value = S.own
  own.addEventListener('input', () => S.st === 'bring' && (S.own = own.value))
  own.addEventListener('keydown', (e) => e.key === 'Enter' && !e.isComposing && (e.preventDefault(), own.blur(), run(keep())))
  post.addEventListener('click', () => {
    if (post.classList.contains('is-open')) return
    post.classList.add('is-open')
    post.setAttribute('aria-label', T.letter[L])
    sfx('papel', { vol: 0.45, pan: 0.2 })
    tell(T.letter[L])
  })
  // the warmth goes where the hand goes
  card.addEventListener('pointermove', (e) => {
    if (S.st !== 'end' || lost().id !== 'chair') return
    const r = card.getBoundingClientRect()
    card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`)
    card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`)
    card.classList.add('is-hand')
  })
  card.addEventListener('pointerleave', () => card.classList.remove('is-hand'))

  // ------------------------------------------------ another sheet
  const start = (f: number) => {
    Object.assign(S, fresh(f))
    own.value = ''
    own.disabled = false
    slip.classList.remove('is-yes')
    post.classList.remove('is-open')
    post.setAttribute('aria-label', T.open[L])
    card.classList.remove('is-hand')
    rows.forEach((b) => b.classList.remove('is-paling', 'is-nudge'))
    slots.forEach((s) => s.classList.remove('is-held'))
    drawSheet()
    refresh()
    sheet.classList.remove('is-new')
    void sheet.offsetWidth
    sheet.classList.add('is-new')
    sfx('papel-grande', { vol: 0.4, pan: -0.2 })
    run(say('open'))
  }
  nextB.addEventListener('click', () => {
    const c = cards()
    const order = [1, 2, 3].map((k) => (S.f + k) % LOST.length)
    start(order.find((f) => !c[LOST[f].id]) ?? order[0])
    if (keyed) mayB.focus({ preventScroll: true })
  })

  // ------------------------------------------------ whoever stops
  const help = stuck(() => {
    if (S.st === 'ask') run(say('ask'))
    else if (!S.laid.some(Boolean)) run(say('yes'))
    else if (S.at.some((k, i) => S.laid[i >> 1] && !k)) run(say(S.hole.some(Boolean) ? 'hole' : 'copy'))
    else run(say(S.laid.every(Boolean) ? 'own' : 'held'))
  }, { after: 22, times: 4, when: () => (S.st === 'ask' && !S.asked) || (S.st === 'bring' && document.activeElement !== own) })

  // ------------------------------------------------ opening
  drawSheet()
  rows.forEach((_, i) => S.laid[i >> 1] && S.st !== 'end' && drawRow(i))
  if (S.asked) {
    slip.classList.add('is-yes')
    if (S.st === 'ask') S.st = 'bring'
  }
  slots.forEach((s, k) => s.classList.toggle('is-held', S.laid[k] && !!S.at[k * 2] && !!S.at[k * 2 + 1]))
  if (S.st === 'end') drawTold()
  refresh()
  let air: Layer | null = null
  void ctx.entered.then(() => {
    if (tm.dead) return
    air = loop('relogio', 0.07, { pan: -0.4 })
  })
  const first: SayId | 'end!' = S.st === 'end' ? (again ? 'end!' : 'back') : S.st === 'ask' ? 'open' : S.laid.some(Boolean) ? (S.at.every(Boolean) ? 'own' : 'copy') : 'yes'
  run(say(first))
  ctx.onEnd(() => {
    left = { t: performance.now(), s: S }
    help.stop()
    tm.stop()
    air?.stop(0.6)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '3309',
    body: (L) => `<section class="wg" aria-label="SCP-3309">
      <h1 class="wg-t">SCP-3309 <span>${T.name[L]}</span></h1>
      <p class="wg-say" role="status"></p>
      <div class="wg-sheet"><div class="wg-paper">
        <div class="wg-photo"></div>
        <p class="wg-reg">${T.reg[L]} <i></i><i></i><i></i></p>
        ${[0, 1, 2].map((s) => `<button type="button" class="wg-line" data-s="${s}"></button>`).join('')}
        <p class="wg-by"></p>
      </div>
      <div class="wg-note"><p>${T.note[L]}</p><button type="button" class="wg-may"><span>${T.may[L]}</span></button><p class="wg-yes"></p></div></div>
      <div class="wg-desk"><button type="button" class="wg-post" aria-label="${T.open[L]}" hidden>${envelope}<b>${T.foryou[L]}</b><span>${T.letter[L]}</span></button>
      <div class="wg-card is-empty">
        <h2>${T.card[L]}</h2>
        ${[0, 1, 2].map((s) => `<div class="wg-slot" hidden>${[0, 1].map((k) => `<button type="button" class="wg-row" data-i="${s * 2 + k}"><span class="wg-dr"><span class="wg-tr"></span></span>${turnSvg}</button>`).join('')}</div>`).join('')}
        <p class="wg-lay">${T.lay[L]}</p>
        <label class="wg-own" hidden><span>${T.own[L]}</span><input type="text" maxlength="70" autocomplete="off" spellcheck="false" enterkeyhint="done"></label>
        <button type="button" class="wg-keep" hidden>${T.keep[L]}</button>
        <div class="wg-told" hidden></div>
      </div>
      <button type="button" class="wg-next" hidden>${T.next[L]}</button></div>
      <p class="sr-only wg-sr" aria-live="polite"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
