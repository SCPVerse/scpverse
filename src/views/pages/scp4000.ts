// The folder 4000. Whatever lives in there may not be called by a name, and the same description may not be used twice, so
// the vocabulary is what the visitor spends. Looking at somebody drops a leaf with a word on it; two or three leaves make a
// way of speaking to them; said once, those leaves dry up, here and on the next visit. Saying a dry one makes it take root.
// The one with the long ears is met twice, and has to be described in other words. The frame of the site obeys as well:
// the title of the tab, the heading and the file ask scp4000-about.ts for a description that was not used yet.
import './scp4000.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getLang, type Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { ABOUT4000, about4000, big } from './scp4000-about'
import { bramble, HAND, hearth, mouth, WELL } from './scp4000-hearth'
import { BOUGH, folk, LEAF, OFFER, SPOT } from './scp4000-folk'
import { ASK, BIRTH, GIVEBACK, has, HERE, HINT, KEEP, NOTHANKS, PART, SAY, SORRY, T, TAKE, VERSE, x, type Birth, type SayKey } from './scp4000-lines'
import { isTrue, leafText, LOOK, partOf, phrase, WORDS, type Who } from './scp4000-words'
import { wood, zoom } from './scp4000-wood'

type St = 'ask' | 'verse' | 'ladder' | 'walk' | 'look' | 'hurt' | 'said' | 'offer' | 'took' | 'gift' | 'feed' | 'name' | 'well' | 'home'
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** Sheets of paper between one meeting and the next. */
const FAR = 4.6
const HAND_MAX = 6
/** The order of the meetings. The map in there is never the same; the leaf comes before whoever is hungry, and the last is the last. */
const ROADS: Who[][] = [['a', 'b', 'c', 'd', 'e', 'f'], ['b', 'a', 'c', 'e', 'd', 'f'], ['a', 'e', 'c', 'b', 'd', 'f'], ['e', 'c', 'a', 'd', 'b', 'f'], ['c', 'b', 'e', 'd', 'a', 'f']]
const fresh = () => ({ at: -1e9, st: 'ask' as St, birth: 'last' as Birth, road: ROADS[0], i: 0, hand: [] as string[], cab: false, seen: [] as [Who, string][], shun: [] as string[], sorry: 0 })
/** The walk so far, in case only the language changes in the middle of it. */
let kept = fresh()

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.tb')
  const canvas = $<HTMLCanvasElement>('.tb-wood')
  const folkEl = $('.tb-folk')
  const sayEl = $('.tb-say')
  const sr = $('.tb-sr')
  const tray = $('.tb-tray')
  const strip = $('.tb-ph')
  const act = $('.tb-act')
  const W4 = wood(canvas)
  let S = kept
  let run = 0
  let W = 1, H = 1, tall = false
  const never = <A,>() => new Promise<A>(() => {})
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const anim = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) => (reduced ? Promise.resolve() : el.animate(k, o).finished.then(() => {}, () => {}))
  /** Only follows somebody who is already working inside the page. */
  const focus = (el: HTMLElement | null) => {
    const a = document.activeElement
    if (el && (!a || a === document.body || stage.contains(a))) el.focus({ preventScroll: true })
  }
  const go = (st: St) => {
    S.st = st
    root.dataset.st = st
    help.ok()
  }

  // ------------------------------------------------ what one hears
  const fire = loop('fogo', 0)
  const wind = loop('vento', 0)
  const night = loop('noite', 0)
  const SCALE = [392, 440, 523.3, 587.3, 659.3, 784, 880]
  /** A leaf: dry paper, and a small wooden note. */
  const pluck = (i: number, vol = 0.07) => {
    const f = SCALE[((i % 7) + 7) % 7]
    note({ f, type: 'sine', dur: 0.5, vol })
    note({ f: f * 3, type: 'sine', dur: 0.12, vol: vol * 0.25 })
  }
  const rustle = (vol = 0.1) => {
    hush({ f: 3800, to: 2200, q: 0.7, dur: 0.16, vol })
    hush({ f: 5200, to: 3000, q: 1, dur: 0.09, vol: vol * 0.7, at: 0.09 })
  }
  let foot = 0
  const tread = () => {
    foot = 1 - foot
    hush({ f: 520 + foot * 90, to: 240, q: 0.8, dur: 0.12, vol: 0.12, pan: foot ? 0.15 : -0.15 })
    hush({ f: 3100, to: 1700, q: 0.9, dur: 0.1, vol: 0.035, at: 0.03, pan: foot ? 0.15 : -0.15 })
  }

  // ------------------------------------------------ what is said
  let line: Line | null = null
  let turn = 0
  let hurry = false
  const quiet = () => {
    turn++
    line?.stop()
    line = null
    sayEl.classList.remove('is-on')
  }
  const tell = (t: string) => {
    sayEl.textContent = t
    sayEl.classList.add('is-on')
    sr.textContent = t
  }
  /** Somebody speaks. Ends with the voice, or after the time it takes to read. Touching the words goes on. */
  const speak = async (k: SayKey): Promise<void> => {
    const r = run
    const me = ++turn
    line?.stop()
    tell(SAY[k][L])
    hurry = false
    const l = await voice(`4000.${k}`, { through: 'dry' })
    if (r !== run || me !== turn) return l.stop(), never<void>()
    line = l
    let over = false
    if (l.on) void l.done.then(() => (over = true))
    const until = performance.now() + 900 + SAY[k][L].length * 48
    while (!hurry && !over && (l.on || performance.now() < until)) {
      await wait(70)
      if (me !== turn) return never<void>()
    }
    if (hurry) l.stop()
    await wait(over ? 350 : 60)
  }
  sayEl.addEventListener('click', () => (hurry = true))

  // ------------------------------------------------ the woods and whoever is in them
  let pos = 0
  let from = 0
  let goal = 0
  let vel = 0
  let holding = false
  let raf = 0
  let last = 0
  let paced = 0
  let cur: HTMLElement | null = null
  let old: HTMLElement | null = null
  let fig = { w: 1, h: 1 }
  const who = (): Who => S.road[S.i]
  const evening = () => (S.i + (goal > from ? lim((pos - from) / (goal - from), 0, 1) - 1 : 0)) / 5.4
  /** Puts a figure as far down the path as sheet number d. */
  const deep = (el: HTMLElement, d: number) => {
    const z = zoom(d) / zoom(1)
    const e = W4.eye()
    el.style.transformOrigin = `50% ${e.y - (W4.feet() - fig.h)}px`
    el.style.transform = `translate(${(Number(el.dataset.x ?? 0) * W * z).toFixed(1)}px, 0) scale(${z.toFixed(4)})`
    el.style.opacity = String(d >= 1 ? lim((4.7 - d) / 1.7, 0, 1) : lim((d + 0.95) / 0.5, 0, 1))
  }
  const place = () => {
    W4.go(pos, evening())
    if (cur) deep(cur, 1 + goal - pos)
    if (old) {
      const d = 1 + from - pos
      deep(old, d)
      if (d < -0.95) old.remove(), (old = null)
    }
  }
  const measure = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    tall = W < 760 || W < H
    root.classList.toggle('is-tall', tall)
    if (['ask', 'verse', 'ladder', 'home'].includes(S.st)) return drawHearth()
    W4.size()
    const h = tall ? Math.min(W4.feet() - 126, W * 1.02) : Math.min(H * 0.56, W4.feet() - 110)
    fig = { w: h / 1.2, h }
    stage.style.setProperty('--fw', `${fig.w.toFixed(1)}px`)
    stage.style.setProperty('--fh', `${fig.h.toFixed(1)}px`)
    stage.style.setProperty('--ft', `${(W4.feet() - fig.h).toFixed(1)}px`)
    place()
  }
  const person = (w: Who | 'well') => {
    const el = document.createElement('div')
    el.className = 'tb-who'
    el.innerHTML = w === 'well' ? WELL : folk(w) + (w === 'd' ? BOUGH : '')
    folkEl.append(el)
    return el
  }
  const frame = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016)
    last = t
    vel += ((holding ? 1.25 : 0) - vel) * (1 - Math.exp(-dt * 7))
    if (S.st === 'took') {
      // the feet go, the path does not
      if (holding && (paced += dt) > 0.46) (paced = 0), tread()
    } else if (S.st === 'walk') {
      pos = Math.min(goal, pos + vel * dt)
      if ((paced += dt * vel) > 0.56) (paced = 0), tread()
      place()
      if (pos >= goal) return void ((raf = 0), arrive())
    }
    if (holding || (vel > 0.02 && S.st === 'walk')) raf = requestAnimationFrame(frame)
    else (raf = 0), (vel = 0)
  }
  const hold = (on: boolean) => {
    if (on && !(S.st === 'walk' || S.st === 'took')) return
    if (on === holding) return
    holding = on
    pathB.classList.toggle('is-held', on)
    if (!on) return
    help.ok()
    if (S.st === 'took') help.miss()
    quietHint()
    if (reduced) {
      // one picture for each step
      holding = false
      tread()
      if (S.st === 'took') return
      pos = Math.min(goal, pos + FAR / 4)
      place()
      if (pos >= goal - 0.01) later(260, () => S.st === 'walk' && arrive())
      return
    }
    if (!raf) (last = performance.now()), (raf = requestAnimationFrame(frame))
  }
  const setOff = () => {
    from = pos
    goal = pos + FAR
    paced = 0.4
    cur = person(S.i > 5 ? 'well' : who())
    clear()
    go('walk')
    act.innerHTML = ''
    pathB.hidden = false
    place()
    focus(pathB)
    wind.set(0.16, 1.5)
    night.set(S.i > 3 ? 0.14 : 0, 2)
  }
  const pathB = $<HTMLButtonElement>('.tb-path')
  pathB.addEventListener('pointerdown', (e) => {
    if (e.button) return
    pathB.setPointerCapture(e.pointerId)
    hold(true)
  })
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'] as const) pathB.addEventListener(k, () => hold(false))
  pathB.addEventListener('contextmenu', (e) => e.preventDefault())
  // the path itself is as good a place as the button on it
  const over = $('.tb-air')
  over.addEventListener('pointerdown', (e) => {
    if (e.button || !(S.st === 'walk' || S.st === 'took')) return
    over.setPointerCapture(e.pointerId)
    hold(true)
  })
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) over.addEventListener(k, () => hold(false))
  // the finger that walked is lifted over whatever has just appeared under it: that lift chooses nothing
  let walker = -1
  let lifted = -1e9
  stage.addEventListener('pointerdown', (e) => {
    // any new touch is meant
    walker = pathB.contains(e.target as Node) || e.target === over ? e.pointerId : -1
    lifted = -1e9
  }, true)
  for (const k of ['pointerup', 'pointercancel'] as const) stage.addEventListener(k, (e) => { if (e.pointerId === walker) (walker = -1), (lifted = e.timeStamp) }, true)
  stage.addEventListener('click', (e) => {
    if (!e.detail || (walker < 0 && e.timeStamp - lifted > 150)) return
    e.stopPropagation()
    e.preventDefault()
  }, true)
  let turned = 0
  const back = () => {
    if (S.st !== 'walk' || turned > 1) return
    turned++
    rustle(0.12)
    tell(T.shut[L])
    later(2600, quietHint)
  }
  const quietHint = () => { if (S.st === 'walk') sayEl.classList.remove('is-on') }
  const typing = (e: KeyboardEvent) => (e.target as HTMLElement).tagName === 'INPUT'
  const inside = () => { const a = document.activeElement; return !a || a === document.body || a === main || stage.contains(a) }
  const down = new Set<string>()
  const onKey = (e: KeyboardEvent) => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || !inside()) return
    const k = e.key.toLowerCase()
    const first = !down.has(k)
    down.add(k)
    if (S.st === 'gift') {
      if (k === 'f') grip('l')
      else if (k === 'j') grip('r')
      else if (k === ' ' || k === 'enter') e.preventDefault(), first && grip('l')
      return
    }
    if (S.st === 'walk' || S.st === 'took') {
      const on = document.activeElement === pathB && (k === ' ' || k === 'enter')
      if (k === 'arrowup' || k === 'w' || on) {
        e.preventDefault()
        if (first) hold(true)
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault()
        if (first) back()
      }
    }
  }
  const onKeyUp = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase()
    down.delete(k)
    if (S.st === 'gift') {
      if (['f', 'j', ' ', 'enter'].includes(k)) letLeaf()
    } else if (['arrowup', 'w', ' ', 'enter'].includes(k)) hold(false)
  }
  const letGo = () => (down.clear(), hold(false), letLeaf())
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', letGo)

  // ------------------------------------------------ the leaves
  const dry = new Set(getNote<string[]>('4000.leaves', []).filter((i) => typeof i === 'string' && i in WORDS))
  const heard = new Set(getNote<string[]>('4000.heard', []))
  let pick: string[] = []
  let shown = new Set<string>()
  const els = new Map<string, HTMLButtonElement>()
  const headOf = (ids: string[]) => ids.find((i) => WORDS[i].k === 'h')
  /** Those that stay slide over when another comes or goes. */
  const flip = (change: () => void) => {
    const was = new Map([...els].map(([k, e]) => [k, e.getBoundingClientRect()]))
    change()
    if (reduced) return
    for (const [k, e] of els) {
      const a = was.get(k)
      if (!a || !e.isConnected) continue
      const b = e.getBoundingClientRect()
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1) e.animate([{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' })
    }
  }
  const label = () => {
    const head = headOf(pick)
    for (const [id, el] of els) {
      const on = pick.includes(id)
      el.querySelector('b')!.textContent = leafText(id, L, head)
      el.classList.toggle('is-on', on)
      el.setAttribute('aria-pressed', String(on))
      el.setAttribute('aria-label', `${leafText(id, L, head)}${dry.has(id) ? `, ${T.dry[L]}` : ''}`)
    }
    if (S.st !== 'look') return
    const ready = !!head && pick.length > 1
    const text = phrase(pick, L)
    strip.hidden = !pick.length
    strip.classList.toggle('is-root', pick.some((i) => dry.has(i)))
    strip.innerHTML = pick.length ? `<p class="tb-pt">${letters(text)}</p>${ready ? `<button type="button" class="tb-sayb">${T.say[L]}</button>` : `<p class="tb-need">${(head ? T.need2 : T.need)[L]}</p>`}${strip.classList.contains('is-root') ? '<svg class="tb-sprig" viewBox="0 0 200 40" aria-hidden="true"><path pathLength="100" d="M4 2C10 18 40 8 58 20S96 34 118 22S168 14 196 34M40 13C44 24 36 30 40 38M118 22C122 30 134 30 136 38M84 27q2 6 -4 11"/></svg>' : ''}` : ''
  }
  const letters = (t: string) => `<span class="sr-only">${esc(t)}</span><span aria-hidden="true">${t.split(' ').map((w) => `<span class="w">${[...w].map((c, i) => `<i${(i * 7 + w.length) % 4 === 1 ? ' class="gr"' : ''}>${esc(c)}</i>`).join('')}</span>`).join(' ')}</span>`
  const choose = (id: string, on = !pick.includes(id)) => {
    if (S.st !== 'look' || !els.has(id)) return
    help.ok()
    if (!on) pick = pick.filter((i) => i !== id)
    else if (!pick.includes(id)) {
      if (WORDS[id].k === 'h') pick = pick.filter((i) => WORDS[i].k !== 'h')
      else {
        const rest = pick.filter((i) => WORDS[i].k !== 'h')
        if (rest.length > 1) pick = pick.filter((i) => i !== rest[0])
      }
      pick.push(id)
      if (dry.has(id)) {
        // it warns before it does any harm
        note({ f: 116, to: 98, type: 'triangle', dur: 0.5, vol: 0.08 })
        hush({ f: 900, to: 500, q: 2, dur: 0.4, vol: 0.06 })
        cap(x('something creaking inside the leaf', 'alguma coisa rangendo dentro da folha'))
      } else pluck(pick.length * 2)
    }
    rustle(0.06)
    label()
  }
  const drop = (id: string) => {
    els.get(id)?.remove()
    els.delete(id)
    S.hand = S.hand.filter((i) => i !== id)
    pick = pick.filter((i) => i !== id)
  }
  /** A leaf comes to the hand, out of whatever was being looked at. */
  const gain = (id: string, box?: DOMRect) => {
    if (els.has(id)) return
    if (S.hand.length >= HAND_MAX) {
      const w = who()
      const out = S.hand.find((i) => !pick.includes(i) && !isTrue(w, i)) ?? S.hand.find((i) => !pick.includes(i) && dry.has(i)) ?? S.hand.find((i) => !pick.includes(i))
      if (out) drop(out)
    }
    const el = document.createElement('button')
    el.type = 'button'
    el.className = `tb-leaf${dry.has(id) ? ' is-dry' : ''}`
    el.dataset.id = id
    el.innerHTML = '<b></b>'
    if (!S.hand.includes(id)) S.hand.push(id)
    flip(() => {
      els.set(id, el)
      tray.append(el)
      label()
    })
    if (box && !reduced) {
      const b = el.getBoundingClientRect()
      const dx = box.x + box.width / 2 - b.x - b.width / 2, dy = box.y + box.height / 2 - b.y - b.height / 2
      // nobody means to pick a leaf that is still falling: the finger is there for whoever it fell from
      el.style.pointerEvents = 'none'
      later(700, () => (el.style.pointerEvents = ''))
      el.animate([{ translate: `${dx}px ${dy}px`, rotate: '-38deg', scale: '0.4', opacity: 0 }, { translate: `${dx * 0.62 + 24}px ${dy * 0.55}px`, rotate: '18deg', scale: '0.8', opacity: 1, offset: 0.4 }, { translate: `${dx * 0.2 - 18}px ${dy * 0.18}px`, rotate: '-10deg', scale: '1', offset: 0.75 }, { translate: '0 0', rotate: '0deg', scale: '1' }], { duration: 760, easing: 'ease-in-out' })
    }
  }
  const clear = () => {
    pick = []
    els.forEach((e) => e.remove())
    els.clear()
    strip.hidden = true
    tray.querySelector('.tb-cab')?.remove()
  }
  // a leaf follows the finger from where it was taken, and goes home when it is let go over nothing
  let drag: null | { id: string; el: HTMLElement; p: number; x: number; y: number; on: boolean } = null
  const overWho = (e: PointerEvent) => {
    const a = cur?.getBoundingClientRect()
    const t = tray.getBoundingClientRect()
    return !!a && e.clientX > a.x - 20 && e.clientX < a.right + 20 && e.clientY > a.y - 20 && e.clientY < t.top - 6
  }
  tray.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('.tb-leaf, .tb-cab')
    if (!el || e.button || !(S.st === 'look' || (S.st === 'feed' && el.classList.contains('tb-cab')))) return
    el.setPointerCapture(e.pointerId)
    drag = { id: el.dataset.id ?? '', el, p: e.pointerId, x: e.clientX, y: e.clientY, on: false }
  })
  tray.addEventListener('pointermove', (e) => {
    if (!drag || drag.p !== e.pointerId) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.on && Math.hypot(dx, dy) < 8) return
    drag.on = true
    drag.el.classList.add('is-held')
    drag.el.style.translate = `${dx}px ${dy}px`
    cur?.classList.toggle('is-near', overWho(e))
  })
  let swallow = 0
  const dropped = (e: PointerEvent) => {
    if (!drag || drag.p !== e.pointerId) return
    const { el, id, on } = drag
    drag = null
    if (!on) return
    swallow = performance.now()
    cur?.classList.remove('is-near')
    el.classList.remove('is-held')
    const was = el.style.translate
    el.style.translate = ''
    const hit = e.type === 'pointerup' && overWho(e)
    if (hit && !id) return void feed()
    if (!reduced) el.animate([{ translate: was }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' })
    if (hit) choose(id, true)
    else rustle(0.05)
  }
  tray.addEventListener('pointerup', dropped)
  tray.addEventListener('pointercancel', dropped)
  tray.addEventListener('click', (e) => {
    if (performance.now() - swallow < 80) return
    const el = (e.target as Element).closest<HTMLElement>('.tb-leaf, .tb-cab')
    if (!el) return
    if (el.classList.contains('tb-cab')) return S.st === 'feed' ? void feed() : rustle()
    choose(el.dataset.id!)
  })
  tray.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || S.st !== 'look') return
    e.preventDefault()
    if (headOf(pick) && pick.length > 1) void utter()
  })
  tray.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault())
  strip.addEventListener('click', (e) => (e.target as Element).closest('.tb-sayb') && void utter())

  // ------------------------------------------------ looking at somebody
  const svgOf = () => cur?.querySelector<SVGElement>('.fk')
  let still = 0
  /** The part that is being noticed moves, so it is clear what the word is about. */
  const show = (part: string, ms = 1500) => {
    const f = svgOf()
    if (!f || part === 'who') return
    f.classList.remove(...[...f.classList].filter((c) => c.startsWith('act-')))
    void f.getBoundingClientRect()
    f.classList.add(`act-${part}`)
    clearTimeout(still)
    if (ms) still = later(ms, () => f.classList.remove(`act-${part}`))
  }
  const look = (part: string, el: HTMLElement) => {
    if (S.st !== 'look') return
    help.ok()
    show(part)
    const list = LOOK[who()][part].filter((i) => !els.has(i) && !shown.has(i) && !S.shun.includes(i))
    // at most two dead leaves lie about: after that the eye goes on to something else
    const dead = S.hand.filter((i) => dry.has(i)).length
    const id = list.find((i) => !dry.has(i) || dead < 2)
    if (!id) {
      // everything there was to say about it has been said
      rustle(0.05)
      if (!reduced) el.animate([{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], 260)
      return
    }
    shown.add(id)
    act.innerHTML = ''
    rustle(dry.has(id) ? 0.14 : 0.08)
    if (dry.has(id)) hush({ f: 1500, to: 700, q: 1.4, dur: 0.2, vol: 0.08, at: 0.1 })
    else pluck(S.hand.length)
    gain(id, el.getBoundingClientRect())
    sr.textContent = `${leafText(id, L)}${dry.has(id) ? `, ${T.dry[L]}` : ''}`
  }
  const spots = () => {
    const w = who()
    cur!.querySelectorAll('.tb-spot').forEach((e) => e.remove())
    for (const [k, [a, b, c, d]] of Object.entries(SPOT[w])) {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'tb-spot'
      el.dataset.k = k
      el.style.cssText = `left:${a / 3}%;top:${b / 3.6}%;width:${c / 3}%;height:${d / 3.6}%`
      el.setAttribute('aria-label', PART[k][L])
      el.addEventListener('click', () => look(k, el))
      el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && S.st === 'look' && show(k, 1200))
      cur!.append(el)
    }
  }
  const cabbageHere = () => {
    if (!S.cab || tray.querySelector('.tb-cab')) return
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'tb-cab'
    el.setAttribute('aria-label', T.cabbage[L])
    el.innerHTML = `<svg viewBox="-44 -74 90 80" aria-hidden="true">${LEAF}</svg>`
    tray.append(el)
  }
  const arrive = () => {
    holding = false
    vel = 0
    pathB.hidden = true
    old?.remove()
    old = null
    pos = goal
    place()
    quiet()
    if (S.i > 5) return atWell()
    S.shun = S.shun.filter((i) => !isTrue(who(), i))
    shown = new Set(S.hand)
    go('look')
    spots()
    S.hand.slice().forEach((i) => gain(i))
    cabbageHere()
    label()
    if (S.i === 0 && !S.hand.length) act.innerHTML = `<p class="tb-first">${T.look[L]}</p>`
    sr.textContent = T.look[L]
    focus(cur!.querySelector<HTMLElement>('.tb-spot'))
    if (who() === 'd') cap(x('a small stomach, complaining', 'uma barriga pequena reclamando')), note({ f: 92, to: 66, type: 'triangle', dur: 0.7, vol: 0.07, at: 0.4 }), note({ f: 74, to: 98, type: 'triangle', dur: 0.4, vol: 0.05, at: 1.15 })
    if (who() === 'f') sfx('sino-mao', { vol: 0.08, rate: 0.7 })
  }

  // ------------------------------------------------ saying it
  const utter = async () => {
    if (S.st !== 'look') return
    const w = who()
    const ids = pick.slice()
    const text = phrase(ids, L)
    const bad = ids.find((i) => dry.has(i)) ? 'rep' : ids.map((i) => WORDS[i].trap).find(Boolean) ?? (ids.some((i) => !isTrue(w, i)) ? 'false' : '')
    act.innerHTML = ''
    if (bad) return void hurt(bad, ids)
    go('said')
    ids.forEach((i) => dry.add(i))
    setNote('4000.leaves', [...dry])
    // what they do is noticed more than what they are like
    const seen = ids.filter((i) => WORDS[i].k !== 'h' && partOf(w, i)).sort((m, n) => 'dpa'.indexOf(WORDS[m].k) - 'dpa'.indexOf(WORDS[n].k))
    const part = (seen[0] && partOf(w, seen[0])) ?? Object.keys(LOOK[w]).find((k) => k !== 'who')!
    S.seen = [...S.seen.filter(([q]) => q !== w), [w, part]]
    record('scp-4000', dry.size)
    ;[0, 2, 4].forEach((q, i) => later(i * 110, () => pluck(q + S.i, 0.08)))
    sr.textContent = text
    strip.querySelector('.tb-sayb')?.remove()
    // the words go up to whoever they are for
    const a = strip.getBoundingClientRect(), b = cur!.getBoundingClientRect()
    void anim(strip, [{ translate: '0 0', scale: 1, opacity: 1 }, { translate: `${b.x + b.width / 2 - a.x - a.width / 2}px ${b.y + b.height * 0.3 - a.y - a.height / 2}px`, scale: 0.5, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5,0,.4,1)' }).then(() => (strip.hidden = true))
    const left = S.hand.filter((i) => !ids.includes(i))
    await wait(reduced ? 200 : 560)
    strip.hidden = true
    // what was said dries at once; a few leaves nobody used stay in the hand, and may not suit the next one
    ids.forEach((i) => els.get(i)?.classList.add('is-dry'))
    ids.forEach((i) => els.get(i)?.classList.remove('is-on'))
    rustle(0.12)
    show(part, 0)
    void anim(svgOf()!, [{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 640, easing: 'ease-out' })
    const key = `${w}.${part}`
    const line1: SayKey = !heard.has(key) && has(key) ? key : (`${w}.again${1 + (getNote<number>('4000.walks', 1) % 2)}` as SayKey)
    heard.add(key)
    setNote('4000.heard', [...heard])
    await speak(line1)
    svgOf()?.classList.remove(`act-${part}`)
    S.hand = [...ids.filter((i) => WORDS[i].k !== 'h').slice(0, 1), ...left.filter((i) => !dry.has(i)).slice(-2)]
    if (w === 'b') return void offer()
    if (w === 'c') return void gift()
    if (w === 'd') return void hungry()
    if (w === 'f') return void ask()
    await speak(`${w}.pass` as SayKey)
    aside()
  }
  const hurt = async (why: string, ids: string[]) => {
    go('hurt')
    const w = who()
    if (strip.contains(document.activeElement)) stage.focus({ preventScroll: true })
    strip.querySelector('.tb-sayb')?.remove()
    strip.classList.add('is-grown')
    const s = $('.tb-grow')
    s.setAttribute('viewBox', `0 0 ${W} ${H}`)
    s.innerHTML = bramble(W, W4.feet() - fig.h * 0.24)
    s.classList.add('is-on')
    cur!.classList.add('is-hurt')
    hush({ f: 420, to: 1300, q: 1.6, dur: 0.9, vol: 0.12, attack: 0.2 })
    for (let i = 0; i < 6; i++) hush({ f: 900 + i * 260, q: 4, dur: 0.05, vol: 0.08, at: 0.1 + i * 0.13 })
    note({ f: 147, to: 110, type: 'triangle', dur: 0.9, vol: 0.09 })
    cap(x('a branch growing across the path', 'um galho crescendo no meio da trilha'))
    await wait(reduced ? 200 : 800)
    const key = `${w}.${why}`
    void speak(has(key) ? key : (`${w}.false` as SayKey))
    act.innerHTML = `<button type="button" class="tb-b is-big">${SORRY[S.sorry++ % SORRY.length][L]}</button>`
    const b = act.querySelector('button')!
    focus(b)
    b.addEventListener('click', async () => {
      if (S.st !== 'hurt') return
      go('said')
      act.innerHTML = ''
      rustle(0.1)
      // a bow
      void anim($('.tb-world'), [{ translate: '0 0' }, { translate: '0 -26px', offset: 0.4 }, { translate: '0 -26px', offset: 0.6 }, { translate: '0 0' }], { duration: 1100, easing: 'ease-in-out' })
      hush({ f: 1500, to: 500, q: 1.2, dur: 0.7, vol: 0.08 })
      s.classList.add('is-off')
      cur!.classList.remove('is-hurt')
      strip.classList.remove('is-grown')
      flip(() => ids.filter((i) => dry.has(i) || WORDS[i].trap || !isTrue(w, i)).forEach((i) => (S.shun.push(i), drop(i))))
      pick = []
      strip.hidden = true
      later(700, () => (s.classList.remove('is-on', 'is-off'), (s.innerHTML = '')))
      await speak(`${w}.ok` as SayKey)
      go('look')
      label()
      sayEl.classList.remove('is-on')
      focus(els.values().next().value ?? cur!.querySelector<HTMLElement>('.tb-spot'))
    })
  }
  const aside = () => {
    const el = cur!
    el.querySelectorAll('.tb-spot').forEach((e) => e.remove())
    const w = who()
    const x0 = w === 'a' || w === 'd' ? -1 : 1
    const to = x0 * (tall ? 0.36 : 0.24)
    el.classList.add('is-by')
    sfx('tecido', { vol: 0.2 })
    const from0 = performance.now()
    const r = run
    const slide = () => {
      if (r !== run) return
      const k = reduced ? 1 : lim((performance.now() - from0) / 900, 0, 1)
      el.dataset.x = String(to * k * k * (3 - 2 * k))
      if (old !== el && cur !== el) return
      deep(el, old === el ? 1 + from - pos : 1)
      if (k < 1) requestAnimationFrame(slide)
    }
    slide()
    quiet()
    old = el
    cur = null
    S.i++
    setOff()
  }

  // ------------------------------------------------ the one who wants to be generous
  const two = (a: string, b: string, one: () => void, other: () => void) => {
    act.innerHTML = `<button type="button" class="tb-b is-big">${a}</button>${b ? `<button type="button" class="tb-b">${b}</button>` : ''}`
    const [p, q] = act.querySelectorAll('button')
    p.addEventListener('click', one)
    q?.addEventListener('click', other)
    focus(p)
  }
  const offer = async () => {
    clear()
    const slot = cur!.querySelector('.offer')!
    slot.innerHTML = `<g>${OFFER[S.birth]}</g>`
    slot.classList.add('is-in')
    pluck(5)
    if (S.birth === 'first') sfx('moeda', { vol: 0.35 })
    void speak(`b.${S.birth}`)
    await wait(700)
    go('offer')
    two(NOTHANKS[S.birth][L], TAKE[S.birth][L], () => void refuse(false), take)
  }
  const refuse = async (gaveBack: boolean) => {
    if (S.st !== 'offer' && S.st !== 'took') return
    go('said')
    letGo()
    pathB.hidden = true
    act.innerHTML = ''
    stage.classList.remove('is-stay')
    const slot = cur!.querySelector('.offer')!
    if (gaveBack) {
      slot.classList.add('is-in')
      await speak('b.back')
    } else {
      pluck(2)
      await speak('b.pass')
    }
    slot.classList.remove('is-in')
    if (!gaveBack) await wait(200)
    aside()
  }
  const take = async () => {
    if (S.st !== 'offer') return
    go('said')
    act.innerHTML = ''
    cur!.querySelector('.offer')!.classList.remove('is-in')
    sfx(S.birth === 'first' ? 'moeda' : 'tecido', { vol: 0.4 })
    if (S.birth === 'last') for (let i = 0; i < 6; i++) note({ f: [784, 880, 988, 880, 784, 659][i], type: 'sine', dur: 0.34, vol: 0.05, at: 0.5 + i * 0.3, attack: 0.05 })
    // it is pleasant, and the path does not move any more
    stage.classList.add('is-stay')
    await speak('b.took')
    go('took')
    pathB.hidden = false
    two(`<svg viewBox="-46 -60 92 74" aria-hidden="true">${OFFER[S.birth]}</svg><span>${GIVEBACK[S.birth][L]}</span>`, '', () => void refuse(true), () => {})
    act.querySelector('button')!.classList.add('is-thing')
  }

  // ------------------------------------------------ a present, with both hands
  const hands = { l: false, r: false }
  let since = 0
  let lone = 0
  let gripper = 0
  const giftEl = $('.tb-gift')
  const paint = () => {
    giftEl.classList.toggle('has-l', hands.l)
    giftEl.classList.toggle('has-r', hands.r)
  }
  const grip = (h: 'l' | 'r') => {
    if (S.st !== 'gift' || hands[h]) return
    hands[h] = true
    help.ok()
    sfx('tecido', { vol: 0.16 })
    pluck(h === 'l' ? 1 : 3, 0.05)
    clearTimeout(gripper)
    if (hands.l && hands.r) {
      gripper = later(480, () => void taken())
    } else {
      since = performance.now()
      // whoever has one finger to spare may wait for the other hand
      gripper = later(1000, () => {
        hands.l = hands.r = true
        paint()
        pluck(3, 0.05)
        gripper = later(480, () => void taken())
      })
    }
    paint()
  }
  /** Any hand that lets go too soon leaves the leaf where it was. */
  const letLeaf = () => {
    if (S.st !== 'gift' || !(hands.l || hands.r)) return
    clearTimeout(gripper)
    hands.l = hands.r = false
    paint()
    note({ f: 196, to: 175, type: 'triangle', dur: 0.25, vol: 0.06 })
    if (performance.now() - since > 60 && lone++ % 2 === 0) void speak('c.one')
  }
  const pointers = new Map<number, 'l' | 'r'>()
  giftEl.addEventListener('pointerdown', (e) => {
    if (e.button) return
    e.preventDefault()
    giftEl.setPointerCapture(e.pointerId)
    const h = ![...pointers.values()].includes('l') ? 'l' : 'r'
    pointers.set(e.pointerId, h)
    grip(h)
  })
  const off = (e: PointerEvent) => {
    const h = pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (h) letLeaf()
  }
  giftEl.addEventListener('pointerup', off)
  giftEl.addEventListener('pointercancel', off)
  giftEl.addEventListener('contextmenu', (e) => e.preventDefault())
  const gift = async () => {
    clear()
    void speak('c.gift')
    hands.l = hands.r = false
    lone = since = 0
    giftEl.className = 'tb-gift'
    giftEl.hidden = false
    paint()
    await wait(500)
    go('gift')
    focus(giftEl)
  }
  const taken = async () => {
    if (S.st !== 'gift' || !(hands.l && hands.r)) return
    go('said')
    pointers.clear()
    S.cab = true
    giftEl.classList.add('is-got')
    ;[1, 3, 5].forEach((q, i) => later(i * 90, () => pluck(q, 0.07)))
    rustle(0.12)
    await wait(700)
    await speak('c.pass')
    giftEl.hidden = true
    hands.l = hands.r = false
    aside()
  }

  // ------------------------------------------------ somebody is hungry
  const hungry = async () => {
    clear()
    void speak('d.ask')
    await wait(300)
    S.cab = true
    cabbageHere()
    go('feed')
    const c = tray.querySelector<HTMLElement>('.tb-cab')!
    c.classList.add('is-now')
    c.setAttribute('aria-label', T.give[L])
    focus(c)
  }
  const feed = async () => {
    if (S.st !== 'feed') return
    go('said')
    S.cab = false
    clear()
    const slot = cur!.querySelector('.offer')!
    slot.innerHTML = LEAF
    slot.classList.add('is-in')
    svgOf()!.classList.add('is-eating')
    cap(x('quick little bites', 'mordidinhas rápidas'))
    for (let i = 0; i < 9; i++) hush({ f: 2600 + (i % 3) * 500, q: 2.4, dur: 0.06, vol: 0.12, at: 0.25 + i * 0.2 })
    await wait(reduced ? 900 : 2100)
    slot.classList.remove('is-in')
    svgOf()!.classList.remove('is-eating')
    await speak('d.pass')
    cur!.classList.add('is-open')
    sfx('porta-madeira', { vol: 0.18, rate: 0.8 })
    await wait(reduced ? 200 : 900)
    aside()
  }

  // ------------------------------------------------ the question one does not answer
  const ask = async () => {
    clear()
    await speak('f.ask')
    go('name')
    act.innerHTML = `<div class="tb-name"><label for="tb-in">${T.field[L]}</label><input type="text" id="tb-in" class="tb-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="6"><span class="tb-ash" aria-hidden="true"></span></div>${KEEP.map((k) => `<button type="button" class="tb-b">${k[L]}</button>`).join('')}`
    const field = act.querySelector<HTMLInputElement>('input')!
    let tried = 0
    let again = 0
    // nothing typed here is read, kept or sent: each letter burns before the next one can join it
    field.addEventListener('input', () => {
      if (S.st !== 'name' || !field.value) return
      tried++
      sfx('fogo', { vol: 0.1 })
      hush({ f: 2600, to: 700, q: 0.8, dur: 0.45, vol: 0.1 })
      cur!.classList.add('is-keen')
      field.classList.add('is-burning')
      clearTimeout(again)
      again = later(reduced ? 60 : 420, () => {
        field.value = ''
        field.classList.remove('is-burning')
        cur?.classList.remove('is-keen')
      })
      if (tried === 3) void speak('f.typed')
      else if (tried === 1) sr.textContent = T.gone[L]
    })
    act.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => void kept2()))
    focus(act.querySelector('button'))
  }
  const kept2 = async () => {
    if (S.st !== 'name') return
    go('said')
    act.innerHTML = ''
    pluck(4)
    await speak('f.kept')
    await speak('f.war')
    await speak('f.pass')
    aside()
  }

  // ------------------------------------------------ out by the way one came
  const atWell = () => {
    go('well')
    sfx('agua', { vol: 0.1, rate: 0.7 })
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'tb-spot is-well'
    b.setAttribute('aria-label', T.well[L])
    cur!.append(b)
    b.addEventListener('click', () => void out())
    act.innerHTML = `<button type="button" class="tb-b is-big">${T.well[L]}</button>`
    const c = act.querySelector('button')!
    c.addEventListener('click', () => void out())
    focus(c)
  }
  const iris = $('.tb-iris')
  /** The dark with a round hole in it: the mouth of the well, seen from below. */
  const shut = async (closed: boolean, y = 0.5) => {
    iris.style.top = `${y * 100}%`
    iris.hidden = false
    if (reduced) return void (iris.hidden = !closed), iris.classList.toggle('is-full', closed)
    const far = Math.hypot(W, H) / 60 + 2
    iris.classList.remove('is-full')
    await iris.animate(closed ? [{ scale: String(far) }, { scale: '0' }] : [{ scale: '0' }, { scale: '1.6', offset: 0.45 }, { scale: String(far) }], { duration: closed ? 900 : 1900, easing: closed ? 'ease-in' : 'ease-in-out', fill: 'forwards' }).finished.catch(() => {})
    if (!closed) iris.getAnimations().forEach((a) => a.cancel()), (iris.hidden = true)
  }
  const rungs = () => { for (let i = 0; i < 5; i++) sfx('passo-madeira', { vol: 0.3, at: i * 0.32, rate: 0.9 + (i % 2) * 0.08 }) }
  const out = async () => {
    if (S.st !== 'well') return
    go('said')
    act.innerHTML = ''
    rungs()
    const r = run
    await shut(true, 0.6)
    if (r !== run) return
    wind.set(0, 1)
    night.set(0, 1)
    void home()
  }

  // ------------------------------------------------ the hearth
  const hz = $('.tb-hearth')
  const talk = $('.tb-verse')
  let warm = false
  const drawHearth = () => {
    const s = $('.tb-hz')
    s.setAttribute('viewBox', `0 0 ${W} ${H}`)
    s.innerHTML = hearth(W, H, tall)
    const m = mouth(W, H, tall)
    for (const [k, q] of Object.entries({ mx: m.x, my: m.y, mw: m.w, mh: m.h, mf: m.floor })) stage.style.setProperty(`--${k}`, `${q.toFixed(1)}px`)
  }
  const atHearth = (on: boolean) => {
    hz.hidden = !on
    $('.tb-world').hidden = on
    root.classList.toggle('is-home', on)
    if (on && !warm) fire.set(0.3, 1.2)
    warm = on
    if (!on) fire.set(0, 1.2)
  }
  const ask0 = () => {
    run++
    quiet()
    S = kept = { ...fresh(), st: 'ask' }
    hz.classList.remove('is-wide', 'is-roar', 'is-back')
    $('.tb-flame').innerHTML = ''
    $('.tb-again').hidden = true
    pos = from = goal = 0
    old?.remove()
    cur?.remove()
    old = cur = null
    atHearth(true)
    go('ask')
    measure()
    talk.innerHTML = `<div class="tb-lines"><p class="tb-f">${ASK[L]}</p></div><div class="tb-opts" role="group" aria-label="${T.place[L]}">${(['first', 'middle', 'last'] as Birth[]).map((b) => `<button type="button" class="tb-b" data-b="${b}">${BIRTH[b][L]}</button>`).join('')}</div>`
    sr.textContent = ''
    void ctx.entered.then(async () => {
      if (S.st !== 'ask') return
      const l = await voice('4000.fire.ask', { through: 'dry' })
      if (S.st === 'ask') line = l
      else l.stop()
    })
  }
  const verse = () => {
    const v = VERSE[S.birth][L]
    go('verse')
    hz.classList.add('is-roar')
    later(900, () => hz.classList.remove('is-roar'))
    note({ f: 98, to: 131, type: 'triangle', dur: 0.8, vol: 0.09, attack: 0.2 })
    // the order of the words never gives the answer away
    const all = [v.ok, ...v.no].map((t) => [Math.random(), t] as const).sort((a, b) => a[0] - b[0]).map((q) => q[1])
    talk.innerHTML = `<div class="tb-lines"><p class="tb-f">${v.fire[0]}<b>${v.fire[1]}</b></p><p class="tb-m"><span>${v.me}</span> <i class="tb-gap" aria-label="…"></i></p><p class="tb-no" aria-hidden="true" hidden>${T.noFit[L]}</p></div><div class="tb-opts is-chips" role="group" aria-label="${T.ends[L]}">${all.map((t) => `<button type="button" class="tb-chip" data-w="${esc(t)}">${t}</button>`).join('')}</div>`
    line?.stop()
    void voice(`4000.fire.${S.birth}`, { through: 'dry' }).then((l) => (S.st === 'verse' ? (line = l) : l.stop()))
    sr.textContent = `${v.fire.join('')} ${v.me} …`
    focus(talk.querySelector('button'))
  }
  const noFit = () => {
    talk.querySelector<HTMLElement>('.tb-no')!.hidden = false
    sr.textContent = T.noFit[L]
  }
  const fit = (el: HTMLElement) => {
    if (S.st !== 'verse') return
    const v = VERSE[S.birth][L]
    if (el.dataset.w !== v.ok) {
      // it does not go in, so it was never said
      hush({ f: 500, to: 1600, q: 0.8, dur: 0.35, vol: 0.12 })
      note({ f: 175, to: 147, type: 'triangle', dur: 0.3, vol: 0.08 })
      void anim(el, [{ translate: '0 0' }, { translate: '0 -34px', offset: 0.35 }, { translate: '0 5px', offset: 0.8 }, { translate: '0 0' }], { duration: 460, easing: 'ease-out' })
      el.classList.add('is-no')
      el.setAttribute('aria-disabled', 'true')
      talk.querySelector('.tb-f b')?.classList.add('is-loud')
      noFit()
      help.miss()
      return
    }
    go('ladder')
    line?.stop()
    const gap = talk.querySelector('.tb-gap')!
    gap.textContent = `${v.ok}.`
    talk.querySelector<HTMLElement>('.tb-no')!.hidden = true
    gap.classList.add('is-in')
    talk.querySelector('.tb-f b')!.classList.add('is-loud')
    talk.querySelector('.tb-opts')!.innerHTML = ''
    hz.classList.add('is-roar')
    ;[0, 2, 4, 6].forEach((q, i) => later(i * 130, () => pluck(q, 0.08)))
    hush({ f: 240, to: 900, q: 0.6, dur: 1.6, vol: 0.18, attack: 0.5 })
    sr.textContent = `${v.me} ${v.ok}. ${T.chimney[L]}`
    later(reduced ? 200 : 700, () => {
      hz.classList.remove('is-roar')
      hz.classList.add('is-wide')
      sfx('porta-pesada', { vol: 0.2, rate: 0.7 })
      cap(x('stone moving, and a ladder coming down', 'pedra se mexendo, e uma escada descendo'))
      rungs()
    })
    later(reduced ? 400 : 2100, () => {
      if (S.st !== 'ladder') return
      talk.querySelector('.tb-opts')!.innerHTML = `<button type="button" class="tb-b is-big">${T.climb[L]}</button>`
      const b = talk.querySelector<HTMLElement>('.tb-opts button')!
      b.addEventListener('click', () => void enter())
      focus(b)
    })
  }
  const enter = async () => {
    if (S.st !== 'ladder') return
    go('said')
    const n = getNote<number>('4000.walks', 0)
    // after three walks the words have grown again
    if (n > 0 && n % 3 === 0) dry.clear(), setNote('4000.leaves', [])
    setNote('4000.walks', n + 1)
    S.road = ROADS[n % ROADS.length]
    S.i = 0
    S.hand = []
    rungs()
    const m = mouth(W, H, tall)
    await anim(hz, [{ scale: '1', opacity: 1 }, { scale: '2.6', opacity: 0 }], { duration: 900, easing: 'ease-in' })
    hz.style.transformOrigin = `${m.x + m.w / 2}px ${m.y + m.h * 0.6}px`
    woods(n)
    await shut(false, tall ? 0.36 : 0.47)
  }
  /** Out of the well, at the start of a path nobody has seen before. */
  const woods = (seed: number) => {
    atHearth(false)
    W4.plant(11 + seed * 5)
    go('walk')
    measure()
    setOff()
  }
  talk.addEventListener('click', (e) => {
    if (performance.now() - swallow < 80) return
    const el = (e.target as Element).closest<HTMLElement>('[data-b], .tb-chip')
    if (!el) return
    if (el.dataset.b) {
      if (S.st !== 'ask') return
      S.birth = el.dataset.b as Birth
      verse()
    } else if (!el.classList.contains('is-no')) fit(el)
  })
  // the words can also be carried to the fire
  let chip: null | { el: HTMLElement; p: number; x: number; y: number; on: boolean } = null
  talk.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('.tb-chip:not(.is-no)')
    if (!el || e.button) return
    el.setPointerCapture(e.pointerId)
    chip = { el, p: e.pointerId, x: e.clientX, y: e.clientY, on: false }
  })
  talk.addEventListener('pointermove', (e) => {
    if (!chip || chip.p !== e.pointerId) return
    const dx = e.clientX - chip.x, dy = e.clientY - chip.y
    if (!chip.on && Math.hypot(dx, dy) < 8) return
    chip.on = true
    chip.el.classList.add('is-held')
    chip.el.style.translate = `${dx}px ${dy}px`
  })
  const chipUp = (e: PointerEvent) => {
    if (!chip || chip.p !== e.pointerId) return
    const { el, on } = chip
    chip = null
    if (!on) return
    swallow = performance.now()
    el.classList.remove('is-held')
    const was = el.style.translate
    el.style.translate = ''
    const s = stage.getBoundingClientRect()
    const m = mouth(W, H, tall)
    const px = e.clientX - s.x, py = e.clientY - s.y
    if (e.type === 'pointerup' && px > m.x - 30 && px < m.x + m.w + 30 && py > m.y - 40 && py < m.floor + 30) fit(el)
    else if (!reduced) el.animate([{ translate: was }, { translate: '0 0' }], { duration: 240, easing: 'ease-out' })
  }
  talk.addEventListener('pointerup', chipUp)
  talk.addEventListener('pointercancel', chipUp)

  /** Home. Each of them once, made of flame, doing what the visitor saw. No words: they were all used. */
  const home = async () => {
    run++
    quiet()
    act.innerHTML = ''
    cur?.remove()
    old?.remove()
    cur = old = null
    hz.classList.remove('is-wide', 'is-roar')
    hz.classList.add('is-back')
    talk.innerHTML = ''
    atHearth(true)
    go('home')
    measure()
    iris.getAnimations().forEach((a) => a.cancel())
    iris.classList.remove('is-full')
    void shut(false, 0.6)
    sr.textContent = T.hush[L]
    const again = $<HTMLButtonElement>('.tb-again')
    again.hidden = false
    focusEnd(again)
    const box = $('.tb-flame')
    const seq = S.seen.filter(([w]) => w !== 'c' && w !== 'f')
    await wait(reduced ? 500 : 1700)
    for (const [w, part] of [...seq, ['f', 'pock'] as [Who, string]]) {
      box.innerHTML = folk(w, { fire: true, act: part })
      const f = box.firstElementChild!
      hush({ f: 300, to: 900, q: 0.6, dur: 0.8, vol: 0.1, attack: 0.3 })
      pluck('abcdef'.indexOf(w), 0.05)
      void anim(f, [{ scale: '1.06 0.1', opacity: 0 }, { scale: '0.97 1.06', opacity: 1, offset: 0.7 }, { scale: '1 1', opacity: 1 }], { duration: 900, easing: 'ease-out' })
      if (w === 'f') {
        // the last of them stays: the walk is over, and the fire is the way back in
        later(reduced ? 0 : 1200, () => {
          if (S.st !== 'home') return
          talk.innerHTML = `<div class="tb-lines"><p class="tb-f">${T.over[L]}</p></div>`
          sr.textContent = T.over[L]
        })
        break
      }
      await wait(reduced ? 2600 : 3900)
      await anim(f, [{ scale: '1 1', opacity: 1 }, { scale: '0.9 1.25', opacity: 0 }], { duration: 520, easing: 'ease-in' })
    }
  }
  $('.tb-again').addEventListener('click', () => {
    if (S.st !== 'home') return
    ask0()
    focus(talk.querySelector('button'))
  })

  // ------------------------------------------------ when somebody is stuck, whoever is there helps
  const help = stuck((k) => {
    if (S.st === 'verse') return tellFire()
    if (S.st === 'walk') return void pathB.classList.add('is-loud')
    if (S.st === 'feed') return void speak('d.wait')
    if (S.st === 'gift') return void speak('c.gift')
    if (S.st === 'took') return void act.querySelector('button')?.classList.add('is-loud')
    if (S.st !== 'look') return
    if (headOf(pick) && pick.length > 1) return void strip.querySelector('.tb-sayb')?.classList.add('is-loud')
    const w = who()
    void speak(`${w}.hint` as SayKey)
    const part = k % 2 ? 'who' : HINT[w]
    const el = cur?.querySelector<HTMLElement>(`[data-k="${part}"]`)
    if (el) later(500, () => look(part, el))
  }, { after: 16, times: 40, when: () => ['verse', 'walk', 'look', 'feed', 'gift', 'took'].includes(S.st) && !holding })
  const tellFire = () => {
    talk.querySelector('.tb-f b')?.classList.add('is-loud')
    talk.querySelector('.tb-gap')?.classList.add('is-loud')
    noFit()
  }

  // ------------------------------------------------ the frame of the site keeps the rule too
  const src = main.querySelector<HTMLAnchorElement>('.sp-file a[href*="wikidot"]')
  if (src) src.href = 'https://scp-wiki.wikidot.com/taboo'
  const credit = main.querySelector<HTMLElement>('.sp-file footer p')
  if (credit) credit.textContent = L === 'en' ? 'Based on “REDACTED PER PROTOCOL 4000-ESHU” by PeppersGhost, from the SCP Wiki, under CC BY-SA 3.0. This page is under the same licence.' : 'Baseado em “REDACTED PER PROTOCOL 4000-ESHU”, de PeppersGhost, da SCP Wiki, sob CC BY-SA 3.0. Esta página usa a mesma licença.'
  const folder = main.querySelector<HTMLElement>('.spf-c')
  if (folder) folder.textContent = folder.textContent!.replace('SCP-4000', L === 'en' ? 'Folder 4000' : 'Pasta 4000')

  // ------------------------------------------------ coming in
  let soon = 0
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(soon)
    soon = requestAnimationFrame(() => stage.isConnected && (stage.clientWidth !== W || stage.clientHeight !== H) && measure())
  })
  ro.observe(stage)
  if (performance.now() - kept.at < 400 && kept.st !== 'ask' && kept.st !== 'verse' && kept.st !== 'ladder') {
    // only the language changed: the walk is where it was
    if (kept.st === 'home') void home()
    else {
      W4.plant(11 + (getNote<number>('4000.walks', 1) - 1) * 5)
      atHearth(false)
      const met = kept.st !== 'walk' && kept.st !== 'well'
      go('walk')
      measure()
      setOff()
      if (met) (pos = goal), arrive()
    }
  } else ask0()
  void document.fonts?.ready.then(() => stage.isConnected && label())

  ctx.onEnd(() => {
    S.at = performance.now()
    kept = S
    run++
    turn++
    holding = false
    cancelAnimationFrame(raf)
    cancelAnimationFrame(soon)
    ro.disconnect()
    help.stop()
    line?.stop()
    ;[fire, wind, night].forEach((l) => l.stop(0.4))
    main.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', letGo)
    W4.free()
  })
}

/** The people in there, for the file: another turn of phrase each time it is opened. */
const FOLK: Record<Lang, string[]> = {
  en: ['whoever lives there', 'the neighbours', 'those who stand on the path', 'the ones at home in it', 'its people'],
  'pt-BR': ['quem mora lá', 'a vizinhança', 'quem fica parado na trilha', 'os donos da casa', 'quem é de lá'],
}
let fk = Math.floor(Math.random() * 5)
const fill = (t: string, L: Lang) => t.replace(/\{p\}/g, () => about4000(L)).replace(/\{P\}/g, () => big(about4000(L))).replace(/\{w\}/g, () => FOLK[L][fk++ % 5]).replace(/\{Q\}/g, () => big(FOLK[L][fk++ % 5]))
/** A text of the file with room for descriptions, filled in at the moment it is read. */
const living = (en: string, pt: string) => ({ get en() { return fill(en, 'en') }, get 'pt-BR'() { return fill(pt, 'pt-BR') } })

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '4000',
    get title() { return `${ABOUT4000[getLang()]} · SCPVerse` },
    body: (L) => `<section class="tb" aria-labelledby="tb-h" tabindex="-1">
      <div class="tb-world" hidden><canvas class="tb-wood" aria-hidden="true"></canvas><div class="tb-air"></div><div class="tb-folk"></div><svg class="tb-grow" aria-hidden="true"></svg>
        <button type="button" class="tb-path" hidden><span>${(document.documentElement.classList.contains('calm') ? T.step : T.walk)[L]}</span></button>
        <div class="tb-low"><div class="tb-ph" hidden></div><div class="tb-tray" role="group" aria-label="${T.leaves[L]}"></div></div>
        <div class="tb-gift" role="button" tabindex="0" aria-label="${T.both[L]}" hidden><span class="tb-hl">${HAND}</span><span class="tb-hr">${HAND}</span><svg class="tb-gl" viewBox="-44 -74 90 80" aria-hidden="true">${LEAF}</svg><p>${T.both[L]}</p></div>
        <div class="tb-act"></div>
      </div>
      <div class="tb-hearth" hidden><svg class="tb-hz" aria-hidden="true"></svg><div class="tb-flame" aria-hidden="true"></div><button type="button" class="tb-again" aria-label="${T.fire[L]}" hidden></button>
        <h1 id="tb-h">${ABOUT4000[L]}</h1><div class="tb-verse"></div></div>
      <p class="tb-say" aria-hidden="true"></p>
      <div class="tb-iris" aria-hidden="true" hidden></div>
      <p class="tb-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: {
      about: [
        living('{P}. It lies outside our space, and one goes in through a lit fireplace, after answering the fire, and comes up out of an old brick well.', '{P}. Fica fora do nosso espaço: entra-se por uma lareira acesa, depois de responder ao fogo, e sai-se de um velho poço de tijolos.'),
        living('A single dirt path crosses it, in one direction. Leaving it or turning round means being lost for good. The route is different on each expedition, and it always ends at the well where it began.', 'Uma única trilha de terra atravessa tudo, num sentido só. Sair dela ou dar meia-volta é se perder de vez. O trajeto muda a cada expedição e sempre termina no poço onde começou.'),
        living('Giving a name to anything in there does harm, and so does using the same description over and over. Plants have grown indoors, names have been altered, and people have been carried off without going near a fireplace.', 'Dar nome a qualquer coisa de lá faz mal, e repetir sempre a mesma descrição também. Já nasceram plantas dentro de casa, nomes foram alterados, e pessoas foram levadas sem chegar perto de uma lareira.'),
        living('{Q} think, talk and take offence easily, and change shape when nobody is watching. A scholar with the head of a rabbit told a researcher why: they had fought on our side in a war against a factory, and were betrayed. Their lives were taken, and all of their names.', '{Q}: gente que pensa, conversa e se ofende fácil, e que muda de forma quando não há quem olhe. Um estudioso com cabeça de coelho contou o motivo a um pesquisador: tinham lutado do nosso lado numa guerra contra uma fábrica, e foram traídos. Perderam muitas vidas e todos os nomes.'),
      ],
      contain: [
        living('Only descriptions may be used, and they have to vary. Whoever slips repairs the damage at once, and if they cannot, the duty passes to their family.', 'Só se usam descrições, e elas precisam variar. Quem errar conserta na hora, e, se não puder, a tarefa passa para a família.'),
        living('One expedition a year goes in, and it must be polite: greet, say please and thank you, tell no lies, take presents with both hands, feed whoever is hungry and never say one’s own name. No firearms.', 'Uma expedição por ano entra, e precisa ter modos: cumprimentar, pedir por favor, agradecer, não mentir, receber presente com as duas mãos, dar comida a quem tem fome e nunca dizer o próprio nome. Armas de fogo ficam em casa.'),
        living('The eldest child may not accept valuables, the middle one may not return affection, and the youngest, or an only child, may not indulge in comforts.', 'O filho mais velho não pode aceitar nada de valor, o do meio não pode retribuir afeto, e o caçula, ou filho único, não pode se dar a confortos.'),
      ],
    },
    ours: x('The verses, the words on leaves, the broom, the hat, what is said on the path and the gathering in the flames are SCPVerse creations. In the file, things end badly between the researcher and the scholar; here he is still looking.', 'Os versos, as palavras em folhas, a vassoura, o chapéu, as conversas da trilha e a reunião nas chamas são criação do SCPVerse. Na ficha, a história do pesquisador com o estudioso acaba mal; aqui ele ainda procura.'),
  })
}
