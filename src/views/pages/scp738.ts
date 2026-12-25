// SCP-738, the Devil's Deal. The page is a conversation held with a finger on a contract: whatever is still loose in it is
// underlined and can be argued over. Precision costs pages, greed raises the price, moving the chair back lowers it, and the
// word “shall” leads through nine hundred pages to the word “shall”. Whoever signs gets what is written, and pays with
// something this page then really goes without. Whoever gets up loses nothing.
import './scp738.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { yuleNow } from '../../data/yule'
import { Time } from '../scene-time'
import * as A from './scp738-art'
import { ABOUT, ASKED, CLAUSE, CONTAIN, FACES, FEE, GUARD, HERE, OURS, OWED, REPORT, SAW, SAY, SHALL, T, TIER, WARN, WISH, x, type Face, type Fee, type GuardId, type SayId, type Word } from './scp738-lines'

type St = 'room' | 'offer' | 'deal' | 'sign' | 'done' | 'end'
type Pick = -1 | 0 | 1
interface Deal {
  st: St; wish: number; a: Pick; b: Pick
  /** What moves the price: asked for more, stayed after two refusals, moved the chair back. */
  extra: number; stay: number; cut: number
  alt: 0 | 1; swaps: number; backs: number; exact: number
  who: boolean; own: boolean
  /** How deep in “shall”, -1 before it. */
  shall: number; loops: number; deep: boolean
  min: number; page: number; face: Face; out: '' | 'signed' | 'left'
}
interface Kept extends Deal { at: number }
const DAY = 86_400_000
const fresh = (face: Face): Deal => ({ st: 'room', wish: -1, a: -1, b: -1, extra: 0, stay: 0, cut: 0, alt: 0, swaps: 0, backs: 0, exact: 0, who: false, own: false, shall: -1, loops: 0, deep: false, min: 0, page: 2, face, out: '' })
const anyone = (not?: Face) => { const l = FACES.filter((f) => f !== not); return l[Math.floor(Math.random() * l.length)] }
/** A change of language or of calm mode builds the page again, in the middle of a sentence. */
let left: { at: number; s: Deal } | null = null

const tierOf = (s: Deal) => Math.max(0, Math.min(3, (WISH[s.wish]?.tier ?? 0) + s.extra + s.stay - s.cut))
const feesOf = (s: Deal): Fee[] => TIER[tierOf(s)][s.alt]
const LAST = /[^\s“”]+(?=”?\.(?:\s|$))/g
/** A sentence, without what was handed over. The purple and the lower halves are the stylesheet's to take. */
const lossy = (text: string, fees: Fee[]) => {
  let s = text
  if (fees.includes('last')) s = s.replace(LAST, '\u0001')
  if (fees.includes('stops')) s = s.replace(/\./g, '')
  if (fees.includes('dots')) s = s.replace(/i/g, 'ı')
  if (fees.includes('figures')) s = s.replace(/\d/g, '\u0002')
  return esc(s).replace(/\u0001/g, '<i class="dd-gap is-word"></i>').replace(/\u0002/g, '<i class="dd-gap"></i>')
}

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.dd'), chairB = $<HTMLButtonElement>('.dd-chair'), sayP = $('.dd-say'), guardP = $('.dd-guard'), hand = $('.dd-hand')
  const sheet = $('.dd-sheet'), text = $('.dd-text'), quill = $('.dd-quill'), pad = $<SVGSVGElement>('.dd-pad'), rep = $('.dd-rep'), got = $('.dd-got'), whoBox = $('.dd-throne')
  const things = [...main.querySelectorAll<HTMLButtonElement>('.dd-thing')]
  const tm = new Time()
  const kept = getNote<Kept | null>('738.deal', null)
  // whoever comes back within a few days finds the same one there
  const near = kept && FACES.includes(kept.face) && Math.abs(yuleNow().getTime() - kept.at) < 3 * DAY ? kept.face : anyone(kept?.face)
  const back0 = left && performance.now() - left.at < 500 ? left.s : null
  let S: Deal = back0 ?? (kept?.out && FACES.includes(kept.face) && (kept.out === 'left' || WISH[kept.wish]) ? { ...kept, st: 'end' } : fresh(near))
  left = null
  let keyed = false
  let busy = false
  let word: Word | '' = ''

  // ------------------------------------------------ the two voices
  let talk = 0
  const speak = async (key: string, t: Text) => {
    const me = ++talk
    sayP.classList.remove('is-on')
    if (!calm) await tm.wait(170)
    if (me !== talk) return false
    sayP.textContent = t[L]
    sayP.classList.add('is-on')
    const v = await voice(`738.${key}`, { through: 'dry', pan: 0.08 })
    if (tm.dead) return v.stop(), false
    await tm.wait(v.on ? v.seconds * 1000 + 300 : 1300 + t[L].length * 48)
    return me === talk
  }
  /** One line after another, unless something else is said meanwhile. */
  const say = (...k: (SayId | Fee)[]) => tm.also((async () => {
    for (const id of k) if (!(await speak(id in SAY ? id : `fee-${id}`, id in SAY ? SAY[id as SayId] : FEE[id as Fee].say))) return
  })())
  const quiet = () => (talk++, sayP.classList.remove('is-on'))
  let told = 0
  const guard = (k: GuardId) => tm.also((async () => {
    const me = ++told
    note({ f: 620, to: 520, type: 'square', dur: 0.05, vol: 0.02, pan: 0.5 })
    guardP.innerHTML = `<b>${T.guard[L]}</b>${esc(GUARD[k][L])}`
    guardP.classList.add('is-on')
    const v = await voice(`738.guard-${k}`, { through: 'pa', pan: 0.4 })
    if (tm.dead) return v.stop()
    await tm.wait(Math.max(v.on ? v.seconds * 1000 + 900 : 0, 2600 + GUARD[k][L].length * 58))
    if (me === told) guardP.classList.remove('is-on')
  })())

  // ------------------------------------------------ the room
  let spin = 0
  const look = () => {
    stage.dataset.st = S.st
    stage.classList.toggle('is-turned', S.st !== 'room' && !(S.st === 'end' && S.out === 'left'))
    stage.toggleAttribute('data-far', far)
    const n = S.page > 4 ? Math.min(330, Math.round(Math.sqrt(S.page) * 11)) : 0
    for (const p of main.querySelectorAll<HTMLElement>('.dd-pile')) {
      p.classList.toggle('is-on', n > 0 && (S.st === 'deal' || S.st === 'sign' || S.st === 'done') && (p.classList.contains('is-l') || S.page > 90))
      p.style.setProperty('--n', String(p.classList.contains('is-l') ? n : Math.max(0, n - 74)))
    }
    // the long hand goes round once at the most, however long it has been
    const want = (S.min % 60) * 6
    const turn = ((want - (spin % 360)) + 360) % 360
    spin += turn + (S.min >= 60 && turn < 180 ? 360 : 0)
    $<HTMLElement>('.dd-mh').style.setProperty('--r', `${spin}deg`)
    $<HTMLElement>('.dd-hh').style.setProperty('--r', `${(300 + S.min / 2).toFixed(1)}deg`)
  }
  let far = false
  const draw = (f: Face | 'snake') => {
    const old = [...whoBox.querySelectorAll('.dd-who')]
    const box = document.createElement('div')
    box.className = 'dd-who is-off'
    box.innerHTML = A.figure(f)
    whoBox.querySelector('.dd-front')!.insertBefore(box, whoBox.querySelector('.dd-arms'))
    void box.offsetWidth
    box.classList.remove('is-off')
    old.forEach((o) => o.classList.add('is-off'))
    tm.also(tm.wait(calm ? 0 : 720).then(() => old.forEach((o) => o.remove())))
  }
  const drawer = (i: number, on: boolean) => {
    const d = main.querySelectorAll('.dd-dwr')[i < 0 || i === 2 ? 1 : 0].querySelectorAll('.dd-dw')[i < 0 ? 1 : i === 0 ? 2 : 1]
    d.classList.toggle('is-open', on)
    sfx('gaveta', { vol: on ? 0.4 : 0.28, rate: on ? 1 : 1.15, pan: i === 2 ? 0.4 : -0.4 })
  }

  // ------------------------------------------------ your side of the desk
  interface But { t: string; do: () => void; as?: string }
  const offer = (list: But[], lead = '', cls = '') => {
    const had = hand.contains(document.activeElement) || keyed
    hand.className = `dd-hand ${cls}`
    hand.innerHTML = (lead ? `<p>${esc(lead)}</p>` : '') + list.map((b, i) => `<button type="button" class="${b.as ?? ''}" data-i="${i}">${esc(b.t)}</button>`).join('')
    hand.querySelectorAll('button').forEach((b, i) => (b.onclick = () => list[i].do()))
    if (had && keyed) hand.querySelector('button')?.focus({ preventScroll: true })
  }
  const idle = () => {
    word = ''
    text.querySelectorAll('.is-pick').forEach((w) => w.classList.remove('is-pick'))
    if (S.st === 'offer') offer([{ t: T.up[L], do: leave, as: 'is-flat' }], T.pull[L])
    else if (S.st === 'deal' && far) offer([{ t: T.near[L], do: () => tm.also(comeNear()), as: 'is-main' }, { t: T.leave[L], do: leave, as: 'is-flat' }])
    else if (S.st === 'deal') offer([{ t: T.sign[L], do: signing, as: 'is-main' }, { t: T.up[L], do: () => (S.backs ? leave() : tm.also(moveBack())), as: 'is-flat' }])
    else offer([])
  }

  // ------------------------------------------------ the sheet
  const loose = (w: Word, t: string) => `<span class="dd-w" role="button" tabindex="0" data-w="${w}">${bits(t)}</span>`
  const bits = (t: string) => t.split(/(\s+)/).map((p) => (/\S/.test(p) ? `<span class="dd-t">${esc(p)}</span>` : p)).join('')
  const fill = (t: string, of: Record<string, string>) => t.split(/(\{\w+\}[.,:”]*)/).map((p) => {
    const m = /^\{(\w+)\}(.*)$/.exec(p)
    return m ? `${of[m[1]]}${m[2] ? `<span class="dd-t">${m[2]}</span>` : ''}` : bits(p)
  }).join('')
  const priceText = () => feesOf(S).map((f) => FEE[f].put[L]).join(CLAUSE.and[L])
  const contract = () => {
    const w = WISH[S.wish]
    const pay = `<p>${fill(OWED[L], { price: `<span class="dd-price" data-p="price">${loose('price', priceText())}</span>` })}</p>`
    if (S.deep) {
      const d = SHALL[S.shall]
      return `<p data-p="shall">${fill(d.text[L], { n: loose('shall', d.next[L]) })}</p>${pay}`
    }
    const part = (k: 'a' | 'b') => `<span data-p="${k}">${S[k] < 0 ? loose(k, w[k].loose[L]) : bits(w[k].ways[S[k] as 0 | 1].put[L])}</span>`
    return `<p>${fill(ASKED[L], {
      who: `<span data-p="who">${S.who ? bits(CLAUSE.whoSet[L]) : loose('who', CLAUSE.who[L])}</span>`,
      own: S.own ? bits(CLAUSE.own[L]) : loose('own', CLAUSE.own[L]),
      shall: loose('shall', CLAUSE.shall[L]),
      a: part('a'), b: part('b'),
    }).replace(/,(<\/span><\/span>)<span class="dd-t">:/, '$1<span class="dd-t">:')}</p>${pay}`
  }
  const plain = () => [...text.querySelectorAll('p')].map((p) => p.textContent!.trim())
  const head = () => {
    $('.dd-ph').innerHTML = `${S.deep ? `<button type="button">${T.request[L]}</button>` : `<span>${T.sheet[L]}</span>`}<span>${T.page[L].replace('{n}', String(S.page))}</span>`
    const b = $('.dd-ph').querySelector('button')
    if (b) b.onclick = () => { if (busy || S.st !== 'deal') return; S.deep = false; sfx('papel-grande', { vol: 0.35 }); lay(); idle() }
    text.dataset.tier = String(tierOf(S))
  }
  /** On a small screen a long clause is written a little closer. */
  const tight = () => { text.classList.remove('is-tight'); text.classList.toggle('is-tight', text.scrollHeight > text.clientHeight + 2) }
  const lay = () => { text.innerHTML = contract(); head(); tight(); look() }
  let skip = false
  const rest = () => {
    quill.classList.add('is-rest')
    const l = $('.dd-line'), s = sheet
    quill.style.setProperty('--qx', `${s.clientWidth - quill.clientWidth * 0.72}px`)
    quill.style.setProperty('--qy', `${l.offsetTop + l.clientHeight - quill.clientHeight - 6}px`)
  }
  /** The sheet is laid again, and the quill writes what is new in it. `what`: names of the new parts, or nothing for all. */
  const write = async (...what: string[]) => {
    busy = true
    sheet.classList.add('is-busy')
    lay()
    const wet = what.length ? what.flatMap((w) => [...text.querySelectorAll<HTMLElement>(`[data-p="${w}"] .dd-t`)]) : [...text.querySelectorAll<HTMLElement>('.dd-t')]
    skip = calm
    if (!skip) {
      wet.forEach((w) => w.classList.add('is-wet'))
      quill.classList.remove('is-rest')
      const step = wet.length > 24 ? 46 : 72
      // measured before the first word, so that writing never asks the page to lay itself out again
      const o = sheet.getBoundingClientRect(), k = o.width / sheet.offsetWidth || 1, qh = quill.offsetHeight
      const at = wet.map((w) => { const r = w.getBoundingClientRect(); return [(r.right - o.left) / k, (r.bottom - o.top) / k - qh] })
      for (let i = 0; i < wet.length && !skip; i++) {
        quill.style.setProperty('--qx', `${at[i][0].toFixed(0)}px`)
        quill.style.setProperty('--qy', `${at[i][1].toFixed(0)}px`)
        wet[i].classList.remove('is-wet')
        if (i % 7 === 0) sfx('caneta', { vol: 0.24, rate: 1.1 })
        await tm.wait(step + (/[.,:]$/.test(wet[i].textContent!) ? 110 : 0))
      }
    } else sfx('caneta', { vol: 0.24 })
    wet.forEach((w) => w.classList.remove('is-wet'))
    rest()
    sheet.classList.remove('is-busy')
    busy = false
    if (S.st !== 'deal') return
    const mine = keyed && (hand.contains(document.activeElement) || document.activeElement === document.body)
    idle()
    // with the keyboard, the words come first and the signature last
    if (mine && !far) text.querySelector<HTMLElement>('.dd-w')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ arguing
  const pick = (w: Word) => {
    if (busy || S.st !== 'deal' || far) return
    help.ok()
    sfx('papel', { vol: 0.14 })
    if (w === 'shall' && S.deep) return void tm.also(define())
    idle()
    word = w
    text.querySelector(`[data-w="${w}"]`)?.classList.add('is-pick')
    const keep = { t: T.keep[L], do: () => { const e = text.querySelector<HTMLElement>(`[data-w="${w}"]`); idle(); if (keyed) e?.focus({ preventScroll: true }) }, as: 'is-flat' }
    const go = (f: () => Promise<void>) => () => { if (!busy) { word = ''; offer([]); tm.also(f()) } }
    if (w === 'a' || w === 'b') offer([...WISH[S.wish][w].ways.map((o, i) => ({ t: o.say[L], do: go(() => settle(w, i as 0 | 1)) })), keep], '', 'is-pick')
    else if (w === 'price') offer([{ t: T.qPrice[L], do: go(swap) }, keep], '', 'is-pick')
    else if (w === 'who') offer([{ t: T.qWho[L], do: go(ask) }, keep], '', 'is-pick')
    else if (w === 'own') offer([{ t: T.qOwn[L], do: go(friend) }, keep], '', 'is-pick')
    else offer([{ t: T.qShall[L].replace('{w}', CLAUSE.shall[L]), do: go(define) }, keep], '', 'is-pick')
  }
  const more = (min: number, pages: number) => { S.min += min; S.page += pages }
  const settle = async (w: 'a' | 'b', i: 0 | 1) => {
    const was = tierOf(S)
    S[w] = i
    if (i) {
      if (was < 3) S.extra++
      more(9, 1)
      lean()
      if (was < 3) say('more', feesOf(S)[0])
      else say('moreTop')
      return write(w, ...(was < 3 ? ['price'] : []))
    }
    more(19, 3)
    say(S.exact++ % 2 ? 'exact2' : 'exact1')
    await write(w)
  }
  const swap = async () => {
    S.swaps++
    more(14, 1)
    // two prices refused, and still in the chair
    const up = S.swaps % 2 === 0 && tierOf(S) < 3
    if (up) S.stay++, S.alt = 0, lean()
    else S.alt = S.alt ? 0 : 1
    say(up ? 'stay' : 'swap', feesOf(S)[0])
    await write('price')
  }
  const lean = () => {
    stage.classList.add('is-near')
    tm.also(tm.wait(3200).then(() => stage.classList.remove('is-near')))
  }
  const ask = async () => {
    S.who = true
    more(4, 1)
    draw('snake')
    hush({ f: 5200, to: 3800, q: 0.8, type: 'bandpass', dur: 1.4, vol: 0.03, attack: 0.3 })
    cap(x('a long hiss, almost polite', 'um chiado comprido, quase educado'))
    say('who')
    await write('who')
    await tm.wait(calm ? 2600 : 2200)
    draw(S.face)
  }
  const friend = async () => {
    S.own = true
    more(6, 1)
    say('own')
    await write()
  }
  const define = async () => {
    if (S.shall >= SHALL.length - 1) S.loops++, S.shall = 0
    else if (S.shall < 0 || S.deep) S.shall++
    const coming = !S.deep && S.shall >= 0
    S.deep = true
    const d = SHALL[S.shall]
    const over = S.loops * 904
    // going back to a definition already written takes no more time
    S.page = Math.max(S.page, d.page + over)
    S.min = Math.max(S.min, (d.hours + S.loops * 41) * 60 + 7 + (S.min % 11))
    if (coming && !calm) sheet.classList.add('is-busy')
    sfx('papel-grande', { vol: 0.45 })
    if (S.loops && S.shall === 0) say('again')
    else if (!S.loops) {
      say(`s${S.shall + 1}` as SayId)
      // the guard waits for the other one to finish
      const at = S.shall
      if (at === 3 || at === 5) tm.also(tm.wait(4600).then(() => S.st === 'deal' && S.shall === at && guard(at === 3 ? 'day' : 'end')))
    }
    await write('shall')
  }
  const moveBack = async () => {
    if (busy) return
    S.backs++
    far = true
    word = ''
    sfx('cadeira', { vol: 0.5 })
    const can = tierOf(S) > 0
    look()
    idle()
    if (!can) return say('least')
    S.cut = 1
    say('less', feesOf(S)[0])
    await write('price')
  }
  const comeNear = async () => {
    while (busy) { skip = true; await tm.wait(40) }
    if (!far || S.st !== 'deal') return
    far = false
    sfx('cadeira', { vol: 0.35, rate: 1.1 })
    look()
    idle()
    say('near')
    await tm.wait(calm ? 0 : 1100)
    if (!busy) rest()
  }

  // ------------------------------------------------ signing
  let path = ''
  const line = pad.querySelector('path')!
  const signing = () => {
    if (busy) return
    S.st = 'sign'
    look()
    path = ''
    line.setAttribute('d', '')
    say('pen')
    offer([{ t: T.cross[L], do: () => { const o = pad.getBoundingClientRect(), r = pad.parentElement!.getBoundingClientRect(), w = o.width / 2, h = r.bottom - o.top - 3; done(`M${w - 13} ${h - 24}L${w + 13} ${h}M${w + 13} ${h - 24}L${w - 13} ${h}`) } }, { t: T.notyet[L], do: () => { S.st = 'deal'; quiet(); look(); idle(); rest() }, as: 'is-flat' }], T.here[L])
  }
  const done = (d: string) => {
    if (S.st !== 'sign') return
    line.setAttribute('d', d)
    S.st = 'done'
    S.out = 'signed'
    offer([])
    keep()
    tm.also(pay())
  }
  /** What was handed over comes off the page, in front of whoever gave it. */
  const strip = async (fees: Fee[]) => {
    const p = plain()
    if (!calm) {
      const o = sheet.getBoundingClientRect()
      const re = fees.includes('last') ? LAST : fees.includes('stops') ? /\./g : fees.includes('dots') ? /i/g : fees.includes('figures') ? /\d/g : null
      const dot = re && fees[0] === 'dots'
      ;[...text.querySelectorAll('p')].forEach((q, n) => {
        if (!re) return
        q.textContent = p[n]
        const t = q.firstChild!
        for (const m of p[n].matchAll(new RegExp(re.source, 'g'))) {
          const r = document.createRange()
          r.setStart(t, m.index)
          r.setEnd(t, m.index + m[0].length)
          const b = r.getBoundingClientRect()
          const c = document.createElement('span')
          c.className = 'dd-fall'
          if (dot) c.style.cssText = `left:${b.left - o.left + b.width * 0.55}px;top:${b.top - o.top + b.height * 0.28}px;width:3.5px;height:3.5px;border-radius:50%;background:var(--ink)`
          else (c.textContent = m[0]), (c.style.left = `${b.left - o.left}px`), (c.style.top = `${b.top - o.top}px`)
          sheet.append(c)
          const down = o.height - (b.top - o.top) + 30 + Math.random() * 60
          c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 30}px, ${down}px) rotate(${(Math.random() - 0.5) * (dot ? 0 : 50)}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(0, ${down}px)`, opacity: 0 }], { duration: 900 + Math.random() * 700, delay: Math.random() * 420, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'both' }).onfinish = () => c.remove()
        }
      })
    }
    text.innerHTML = p.map((q) => `<p>${lossy(q, fees)}</p>`).join('')
    $('.dd-ph').firstElementChild!.outerHTML = `<span>${T.sheet[L]}</span>`
    if (fees.includes('figures')) $('.dd-ph').lastElementChild!.innerHTML = lossy(T.page[L].replace('{n}', String(S.page)), fees)
    text.classList.toggle('is-cut', fees.includes('half'))
    root.classList.toggle('no-purple', fees.includes('purple'))
    // a few grains of something, landing on wood
    for (let i = 0; i < 7; i++) note({ f: 1500 + Math.random() * 900, to: 700, type: 'sine', dur: 0.05, vol: 0.012, at: 0.7 + i * 0.13 })
    await tm.wait(calm ? 1500 : 2500)
  }
  const pay = async () => {
    look()
    sfx('caneta', { vol: 0.5 })
    quill.classList.add('is-rest')
    say('signed')
    await tm.wait(calm ? 700 : 1500)
    await strip(feesOf(S))
    sheet.classList.remove('is-on')
    sfx('papel-grande', { vol: 0.5 })
    await tm.wait(calm ? 100 : 420)
    goods()
    note({ f: 1046, type: 'sine', dur: 0.7, vol: 0.05 })
    note({ f: 1568, type: 'sine', dur: 0.9, vol: 0.03, at: 0.09 })
    await tm.wait(calm ? 900 : 1500)
    finish()
  }
  const goods = () => {
    got.innerHTML = A.thing(S.wish, S.a, S.b) + (S.wish === 2 ? `<span>${A.cup}</span>` : '')
    got.classList.add('is-on', 'is-final')
  }
  const leave = () => {
    if (S.st !== 'offer' && S.st !== 'deal') return
    const was = S.st
    S.st = 'done'
    S.out = 'left'
    far = false
    talk++
    keep()
    offer([])
    tm.also((async () => {
      sfx('cadeira', { vol: 0.5 })
      look()
      await tm.wait(calm ? 100 : 350)
      things.forEach((t) => t.classList.remove('is-out'))
      got.classList.remove('is-on')
      stage.classList.add('is-gone')
      if (was === 'deal') sfx('asas-papel', { vol: 0.5 }), cap(x('paper, all of it at once', 'papel, tudo de uma vez'))
      await tm.wait(calm ? 50 : 330)
      sfx('gaveta', { vol: 0.6, rate: 1.2 })
      main.querySelectorAll('.dd-dw').forEach((d) => d.classList.remove('is-open'))
      await speak(was === 'deal' && S.page > 90 ? 'left' : 'leftSoon', was === 'deal' && S.page > 90 ? SAY.left : SAY.leftSoon)
      await tm.wait(300)
      finish()
    })())
  }

  // ------------------------------------------------ afterwards
  const keep = () => {
    setNote('738.deal', { ...S, st: 'end', at: yuleNow().getTime() } satisfies Kept)
    record('scp-738', S.page)
  }
  const report = () => {
    const signed = S.out === 'signed'
    const fees = signed ? feesOf(S) : []
    const w = WISH[S.wish]
    const t = `${S.min >= 60 ? `${Math.floor(S.min / 60)} h ` : ''}${S.min % 60} min`
    const put = (q: Text, of: Record<string, string> = {}) => q[L].replace(/\{(\w)\}/g, (_, k: string) => of[k])
    const end = (k: 'a' | 'b') => (S[k] < 0 ? w[k].then : w[k].ways[S[k] as 0 | 1].then)[L]
    const rows = [
      put(S.wish < 0 ? REPORT.none : REPORT.time, { t, p: String(S.page) }) + (S.shall === SHALL.length - 1 || S.loops ? ` ${REPORT.shall[L]}` : ''),
      put(REPORT.saw, { f: SAW[S.face][L] }) + (S.who ? ` ${REPORT.snake[L]}` : ''),
      signed ? `${end('a')} ${end('b')}` : REPORT.left[L],
      ...(signed ? [put(REPORT.paid, { f: fees.map((f) => FEE[f].gone[L]).join(CLAUSE.and[L]) })] : []),
    ]
    rep.classList.toggle('is-half', fees.includes('half'))
    root.classList.toggle('no-purple', fees.includes('purple'))
    rep.innerHTML = `<h2><span class="dd-cut">${lossy(REPORT.head[L], fees)}</span></h2><div class="dd-lines">${rows.map((r) => `<p class="dd-cut">${lossy(r, fees)}</p>`).join('')}</div><div class="dd-env"><span>${A.envelope}</span><p role="status"><span class="dd-cut">${lossy(REPORT.env[L], fees)}</span></p><button type="button">${T.envelope[L]}</button></div>`
    const b = rep.querySelector('button')!
    b.onclick = () => {
      b.onclick = null
      sfx('papel', { vol: 0.5 })
      rep.querySelector('.dd-env p')!.textContent = T.note[L]
      tm.also(tm.wait(3000).then(again))
    }
  }
  const finish = () => {
    S.st = 'end'
    quiet()
    if (S.out === 'left') sfx('cadeira', { vol: 0.2, rate: 0.8 })
    report()
    look()
    sfx('papel', { vol: 0.4 })
    focusEnd(rep)
  }
  const again = () => {
    S = fresh(S.face)
    root.classList.remove('no-purple')
    text.classList.remove('is-cut')
    stage.classList.remove('is-gone')
    sheet.classList.remove('is-on')
    got.className = 'dd-got'
    got.innerHTML = ''
    line.setAttribute('d', '')
    things.forEach((t) => { t.classList.remove('is-out', 'is-held'); t.style.removeProperty('--dy') })
    look()
    idle()
    if (keyed) chairB.focus({ preventScroll: true })
  }

  // ------------------------------------------------ sitting down, being offered things, asking for one
  const show = (i: number, on: boolean) => things[i].classList.toggle('is-out', on)
  const sit = async () => {
    if (S.st !== 'room') return
    S.st = 'offer'
    S.min = 1
    told++
    guardP.classList.remove('is-on')
    sfx('cadeira', { vol: 0.6 })
    idle()
    look()
    draw(S.face)
    note({ f: 92, to: 74, type: 'triangle', dur: 1, vol: 0.05, at: 0.3, attack: 0.2 })
    await tm.wait(calm ? 200 : 900)
    const first = await speak('sat', SAY.sat)
    if (!first || S.st !== 'offer') return
    for (let i = 0; i < 3; i++) {
      drawer(i, true)
      show(i, true)
      const more = await speak(`offer${i}`, WISH[i].offer)
      if (!more || S.st !== 'offer') return
      if (i === 0 && keyed) things[0].focus({ preventScroll: true })
    }
  }
  const take = async (i: number) => {
    if (S.st !== 'offer') return
    S.st = 'deal'
    S.wish = i
    talk++
    help.ok()
    things.forEach((t, k) => { t.classList.remove('is-out', 'is-held'); if (k !== i) t.style.setProperty('--dy', '0px') })
    ;[0, 1, 2].forEach((k) => drawer(k, false))
    got.innerHTML = A.thing(i)
    got.className = 'dd-got is-on'
    offer([])
    busy = true
    look()
    say('asked', feesOf(S)[0])
    await tm.wait(calm ? 100 : 500)
    drawer(-1, true)
    sfx('papel-grande', { vol: 0.5 })
    lay()
    text.querySelectorAll('.dd-t').forEach((w) => w.classList.add('is-wet'))
    sheet.classList.add('is-on', 'is-busy')
    await tm.wait(calm ? 50 : 640)
    drawer(-1, false)
    await write()
  }
  const off: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement | SVGSVGElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => {
    e.addEventListener(k, f as EventListener)
    off.push(() => e.removeEventListener(k, f as EventListener))
  }
  on(chairB, 'click', () => tm.also(sit()))
  things.forEach((t, i) => {
    let h: { id: number; x: number; y: number; far: number } | null = null
    let by = -1e9
    on(t, 'pointerdown', (e) => {
      if (e.button || S.st !== 'offer') return
      h = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }
      t.setPointerCapture(e.pointerId)
      t.classList.add('is-held')
    })
    on(t, 'pointermove', (e) => {
      if (!h || h.id !== e.pointerId) return
      const dx = e.clientX - h.x, dy = e.clientY - h.y
      h.far = Math.max(h.far, Math.hypot(dx, dy))
      t.style.transform = `translate(${dx}px, ${dy}px)`
      stage.classList.toggle('is-near', dy > 30)
    })
    const drop = (e: PointerEvent, ok: boolean) => {
      if (!h || h.id !== e.pointerId) return
      const { y, far: f } = h
      h = null
      by = performance.now()
      t.classList.remove('is-held')
      stage.classList.remove('is-near')
      t.style.transform = ''
      if (ok && (f < 8 || e.clientY - y > 44)) tm.also(take(i))
    }
    on(t, 'pointerup', (e) => drop(e, true))
    on(t, 'pointercancel', (e) => drop(e, false))
    // a click that no hand made: Enter, the space bar or a screen reader
    on(t, 'click', () => { if (performance.now() - by > 400) tm.also(take(i)) })
  })
  // a word is small and a thumb is not: the nearest open word answers
  on(sheet, 'click', (e) => {
    if (busy) return void (skip = true)
    if (S.st !== 'deal' || (e.target as HTMLElement).closest('button')) return
    let best: HTMLElement | null = null
    let d = 30
    for (const w of text.querySelectorAll<HTMLElement>('.dd-w')) for (const r of w.getClientRects()) {
      const q = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom))
      if (q < d) (d = q), (best = w)
    }
    if (best) pick(best.dataset.w as Word)
  })
  on(sheet, 'keydown', (e) => {
    const w = (e.target as HTMLElement).closest<HTMLElement>('.dd-w')
    if (w && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(), pick(w.dataset.w as Word)
  })
  let ink: { id: number; n: number; x: number; y: number } | null = null
  on(pad, 'pointerdown', (e) => {
    if (S.st !== 'sign' || e.button) return
    const r = pad.getBoundingClientRect()
    ink = { id: e.pointerId, n: 0, x: e.clientX, y: e.clientY }
    path = `M${(e.clientX - r.left).toFixed(1)} ${(e.clientY - r.top).toFixed(1)}`
    pad.setPointerCapture(e.pointerId)
    quill.classList.remove('is-rest')
  })
  on(pad, 'pointermove', (e) => {
    if (!ink || ink.id !== e.pointerId) return
    const r = pad.getBoundingClientRect(), o = sheet.getBoundingClientRect()
    const px = Math.max(0, Math.min(r.width, e.clientX - r.left)), py = Math.max(0, Math.min(r.height, e.clientY - r.top))
    ink.n += Math.hypot(e.clientX - ink.x, e.clientY - ink.y)
    ink.x = e.clientX
    ink.y = e.clientY
    path += `L${px.toFixed(1)} ${py.toFixed(1)}`
    line.setAttribute('d', path)
    quill.style.setProperty('--qx', `${(px + r.left - o.left).toFixed(0)}px`)
    quill.style.setProperty('--qy', `${(py + r.top - o.top - quill.offsetHeight).toFixed(0)}px`)
  })
  const lift = (e: PointerEvent) => {
    if (!ink || ink.id !== e.pointerId) return
    const n = ink.n
    ink = null
    if (n > 46 && e.type === 'pointerup') return done(path)
    line.setAttribute('d', '')
    rest()
  }
  on(pad, 'pointerup', lift)
  on(pad, 'pointercancel', lift)
  const onKey = (e: KeyboardEvent) => {
    keyed = true
    if (e.key !== 'Escape' || document.querySelector('dialog[open], .mn-p:not([hidden])')) return
    const w = word && text.querySelector<HTMLElement>(`[data-w="${word}"]`)
    if (w) idle(), w.focus({ preventScroll: true })
  }
  addEventListener('keydown', onKey)
  on(root, 'pointerdown', () => (keyed = false))

  // ------------------------------------------------ help from behind the glass
  const help = stuck((n) => {
    if (S.st === 'offer') guard('pull')
    else guard(n % 2 ? 'price' : 'words')
  }, { after: 24, times: 4, when: () => !busy && !far && (S.st === 'deal' || S.st === 'offer') && !(S.a >= 0 && S.b >= 0) })

  const air = [loop('ventilacao', 0.1), loop('relogio', 0.1, { pan: -0.5 })]
  const ro = new ResizeObserver(() => { if (!busy && S.st === 'deal') tight(), rest() })
  ro.observe(stage)

  // ------------------------------------------------ where it was
  const st = S.st
  const quick = () => {
    stage.classList.add('is-now')
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('is-now')))
  }
  if (st === 'room') {
    look()
    tm.also(ctx.entered.then(() => tm.wait(900)).then(() => S.st === 'room' && guard('start')))
  } else {
    quick()
    draw(S.face)
    if (st === 'done' || st === 'end') {
      S.st = 'end'
      if (S.out === 'signed') goods()
      report()
      look()
    } else if (st === 'offer') {
      ;[0, 1, 2].forEach((i) => show(i, true))
      look()
      idle()
    } else {
      S.st = 'deal'
      got.innerHTML = A.thing(S.wish)
      got.classList.add('is-on')
      sheet.classList.add('is-on')
      lay()
      idle()
      requestAnimationFrame(rest)
    }
  }

  ctx.onEnd(() => {
    left = { at: performance.now(), s: { ...S } }
    talk++
    tm.stop()
    help.stop()
    ro.disconnect()
    air.forEach((l) => l.stop())
    off.forEach((f) => f())
    removeEventListener('keydown', onKey)
    root.classList.remove('no-purple')
  })
}

const SPOT = [['22%', '-90px', '17%'], ['50%', '-330px', '50%'], ['78%', '90px', '83%']]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '738',
    body: (L) => `<section class="dd" data-st="room" aria-labelledby="dd-h">
      <div class="dd-world">
        <div class="dd-wall"></div><div class="dd-floor"></div>
        <div class="dd-clock">${A.clock}</div><div class="dd-glass">${A.glass}</div>
        <div class="dd-throne"><div class="dd-rear">${A.throneBack}</div><div class="dd-front">${A.throne}<div class="dd-arms">${A.arms}</div></div></div>
        <div class="dd-dwr is-l">${A.drawers}</div><div class="dd-dwr is-r">${A.drawers}</div>
        <div class="dd-desk"></div><div class="dd-well">${A.inkwell}</div>
        <div class="dd-pile is-l"></div><div class="dd-pile is-r"></div>
        <div class="dd-got" aria-hidden="true"></div>
        <div class="dd-sheet" role="group" aria-label="${T.sheet[L]}"><div class="dd-ph"></div><div class="dd-text"></div><div class="dd-line"><svg class="dd-pad" aria-hidden="true"><path/></svg></div><div class="dd-quill">${A.quill}</div></div>
      </div>
      <h1 id="dd-h" class="dd-title"><span>SCP-738</span>${esc(T.h[L])}</h1>
      <button type="button" class="dd-chair" aria-label="${esc(`${T.sit[L]}. ${T.chair[L]}`)}">${A.chair}<b>${T.sit[L]}</b></button>
      <p class="dd-say" role="status"></p>
      <p class="dd-guard" role="status"></p>
      <div class="dd-things">${WISH.map((w, i) => `<button type="button" class="dd-thing" style="--x:${SPOT[i][0]};--fx:${SPOT[i][1]};--xm:${SPOT[i][2]}">${A.thing(i)}<b>${esc(w.name[L])}</b></button>`).join('')}</div>
      <div class="dd-hand" role="group"></div>
      <section class="dd-rep" aria-label="${esc(REPORT.head[L])}"></section>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    warn: WARN,
    ours: OURS,
  })
}
