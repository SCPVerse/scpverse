// SCP-1867: a sea slug that is, with complete conviction, a Victorian lord. He is heard only from near, so a chair is
// pulled up to the glass. He tells an expedition while the slug does something else entirely; five drawers of his own
// vault say what happened. Two papers that are not his fill the sheet, one word of his is crossed out, and both versions
// go into a thirty-sixth journal. Every time he tells a story again, that one word has grown.
import './scp1867.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { hourNow } from '../../data/alerts'
import { makeTank } from './scp1867-slug'
import { chair, GIFT, piece, ROOM, TRAY } from './scp1867-things'
import { FILE, GIFTS, HERE, OURS, SAY, STORIES, T, type Act, type Gift, type Piece, type Say, type Story } from './scp1867-lines'

/** far: the chair is away. talk: he speaks. gift: he is waiting for something. look: the drawers. hand: a paper is out.
 *  word: one word is to be crossed out. stamp, pen: the end of the sheet. book: the journal. sulk: somebody read the label. */
type State = 'talk' | 'gift' | 'look' | 'hand' | 'word' | 'stamp' | 'pen' | 'book' | 'sulk'
/** One page of the journal: which story, how much the word had grown, how far the slug went, how often it was told. */
interface Page { k: string; v: number; cm: number; n: number }
const BOOK = '1867.book'
const ROOMS = '1867.gifts'
/** Beyond this he is not heard: the reach of a voice. */
const REACH = 0.55
const pushSvg = '<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M6 13V3h14v10M4 13h18v6H4zM6 19v5M20 19v5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 21v7M9.500 25l3.500 3.500 3.500-3.500" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const sayP = $('.gl-say p')
  const sr = $('.gl-sr')
  const onB = $<HTMLButtonElement>('.gl-on')
  const bookB = $<HTMLButtonElement>('.gl-open')
  const pushB = $<HTMLButtonElement>('.gl-push')
  const chairB = $<HTMLButtonElement>('.gl-chair')
  const tag = $<HTMLButtonElement>('.gl-tag')
  const obs = $('.gl-obs')
  const sheet = $('.gl-sheet')
  const claimP = $('.gl-cl')
  const why = $('.gl-why')
  const act = $('.gl-act')
  const hand = $('.gl-hand')
  const card = $('.gl-card')
  const tray = $('.gl-tray')
  const fav = $<HTMLButtonElement>('.gl-fav')
  const glass = $('.gl-tank')
  const book = $('.gl-book')
  const drs = [...main.querySelectorAll<HTMLButtonElement>('.gl-dr')]
  const slots = [...main.querySelectorAll<HTMLElement>('.gl-src li')]
  const tank = makeTank($<HTMLCanvasElement>('.gl-tank canvas'), reduced)

  let alive = true
  let st: State = 'talk'
  let near = false
  let moving = false
  let d = 1
  let i = 0
  let story: Story = STORIES[0]
  let grown = 0
  let lines: { key: string; t: Text; act?: Act; gift?: true }[] = []
  let out: Piece | null = null
  let placed: Piece[] = []
  let opened = new Set<string>()
  let insults = 0
  let sulked = false
  let sheetAt = 0
  let gifts = getNote<Gift[]>(ROOMS, [])
  let pages = getNote<Page[]>(BOOK, []).filter((p) => STORIES.some((s) => s.k === p.k))
  const told = () => pages.reduce((a, p) => a + p.n, 0)

  // ------------------------------------------------ his voice
  let spoken = 0
  let now: { key: string; t: Text; you?: true } | null = null
  let line: Line | null = null
  const speak = () => {
    const me = ++spoken
    line?.stop()
    line = null
    if (!now || now.you || d >= REACH) return
    void voice(`1867.${now.key}`).then((v) => {
      if (!alive || me !== spoken || d >= REACH) return v.stop()
      line = v
    })
  }
  const show = (key: string, t: Text, you?: true) => {
    now = { key, t, you }
    const words = t[L].split(' ')
    const mid = (words.length - 1) / 2 || 1
    sayP.className = you ? 'is-you' : ''
    // the words come from the middle outwards; the outer ones are also the first to be lost with distance
    sayP.innerHTML = words.map((w, k) => `<span style="--w:${(Math.abs(k - mid) / mid).toFixed(2)}"><i>${esc(w)}</i></span>`).join(' ')
    if (d < REACH) sr.textContent = t[L]
    speak()
  }
  const quiet = () => {
    now = null
    sayP.textContent = ''
    speak()
  }
  const say = (k: Say) => show(k, SAY[k])

  // ------------------------------------------------ what can be done now
  const wide = () => innerWidth > 1240 && innerWidth > innerHeight
  const go = (s: State) => {
    st = s
    paint()
  }
  const paint = () => {
    root.dataset.st = near || st === 'book' ? st : 'far'
    const ok = near && !moving
    onB.hidden = !(ok && (st === 'talk' || st === 'gift'))
    onB.textContent = st === 'gift' ? GIFTS[story.gift].give[L] : T.on[L]
    pushB.hidden = !ok || st === 'book' || st === 'sulk' || st === 'hand'
    bookB.hidden = !(!near && !moving && pages.length > 0) || st === 'book'
    tray.hidden = !(ok && st === 'gift')
    tag.disabled = !ok || !['talk', 'gift', 'look', 'word'].includes(st)
    drs.forEach((b) => (b.disabled = !(ok && st === 'look') || b.classList.contains('is-used')))
    sheet.classList.toggle('is-off', !ok || st === 'book' || st === 'sulk' || (st === 'hand' && !wide()))
    sheet.classList.toggle('is-tell', st === 'talk' || st === 'gift')
    chairB.hidden = near && !moving
    chairB.classList.toggle('is-idle', !near && !moving)
    hand.hidden = !(ok && st === 'hand')
    book.hidden = st !== 'book'
  }
  const focus = (e?: HTMLElement | null) => e && !e.hidden && ctx.later(40, () => e.isConnected && e.focus({ preventScroll: true }))

  // ------------------------------------------------ the sheet
  const drawClaim = () => {
    const word = story.word[grown][L]
    const html = esc(story.sheet[L])
      .replace(/\[([^\]]+)\]/g, '<span class="gl-tok">$1</span>')
      .replace('{w}', `<span class="gl-tok" data-w>${esc(word)}</span>`)
    claimP.innerHTML = html
  }
  const sources = () => {
    slots.forEach((s, k) => {
      const p = placed[k]
      s.querySelector('b')!.innerHTML = p ? `${esc(p.tag[L])}: ${esc(p.gist![L])}` : ''
      s.classList.toggle('is-in', !!p)
      s.classList.toggle('is-next', k === placed.length && (st === 'look' || st === 'hand'))
    })
  }
  const tell = (t: Text) => {
    why.textContent = t[L]
    why.classList.remove('is-new')
    void why.offsetWidth
    why.classList.add('is-new')
  }
  const button = (t: Text, a: string) => {
    act.innerHTML = `<button type="button" class="gl-b" data-a="${a}">${t[L]}</button>`
  }

  // ------------------------------------------------ a visit
  const visit = () => {
    // the one he has told the fewest times, in the order he likes to tell them
    const count = (s: Story) => pages.find((p) => p.k === s.k)?.n ?? 0
    story = STORIES.reduce((a, b) => (count(b) < count(a) ? b : a))
    grown = Math.min(2, count(story))
    const n = told()
    const hello: Say = grown ? 'again' : n === 0 ? 'greet' : hourNow() === 17 ? 'five' : (['back', 'back2', 'back3', 'back4'] as const)[(n - 1) % 4]
    const s = story.k
    lines = [{ key: hello, t: SAY[hello], act: 'near' }]
    if (n === 0 && hourNow() === 17) lines.unshift({ key: 'five', t: SAY.five, act: 'near' })
    lines.push({ key: `${s}.1`, t: story.tell[0], act: story.acts[0] }, { key: `${s}.2`, t: story.tell[1], act: story.acts[1] })
    if (!gifts.includes(story.gift)) lines.push({ key: `${s}.ask`, t: story.ask, act: 'near', gift: true }, { key: `${s}.thanks`, t: story.thanks, act: story.gift === 'tea' ? 'warm' : 'still' })
    lines.push({ key: `${s}.3`, t: story.tell[2], act: story.acts[2] }, { key: `${s}.claim${grown}`, t: story.claim[grown], act: story.acts[3] })
    i = 0
    st = 'talk'
    placed = []
    opened = new Set()
    out = null
    fav.dataset.k = story.gift
    fav.innerHTML = `${GIFT[story.gift]}<span class="sr-only">${GIFTS[story.gift].give[L]}</span>`
    gsap.set(fav, { clearProps: 'transform' })
    claimP.innerHTML = `<span class="gl-wait">${T.wait[L]}</span>`
    why.textContent = act.innerHTML = ''
    main.querySelector('.gl-mark')?.remove()
    drs.forEach((b, k) => {
      const p = story.pieces[k]
      b.className = 'gl-dr'
      b.querySelector('b')!.innerHTML = String(k + 1)
      b.setAttribute('aria-label', `${T.drawer[L]} ${k + 1}, ${T.shut[L]}`)
      b.dataset.k = p.k
    })
    sources()
    tank.fresh()
  }
  /** Whatever was going on goes on. He never noticed that anybody left. */
  const line0 = () => {
    if (st === 'talk' || st === 'gift') {
      const l = lines[i]
      st = l.gift ? 'gift' : 'talk'
      show(l.key, l.t)
      if (l.act) tank.act(l.act)
    } else if (st === 'look' && !placed.length) proof()
    else if (now && !['far', 'ahem', 'chair'].includes(now.key)) speak()
    else quiet()
    if (now && d < REACH) sr.textContent = now.t[L]
  }
  const proof = () => (story.proof ? show(`${story.k}.proof`, story.proof) : say('proof'))
  const next = () => {
    help.ok()
    if (!near || moving) return
    if (st === 'gift') return give()
    if (st !== 'talk') return
    note({ f: 520, to: 470, dur: 0.07, vol: 0.02 })
    if (i < lines.length - 1) {
      i++
      if (lines[i].key.includes('.claim')) {
        drawClaim()
        sfx('caneta', { vol: 0.35 })
      }
      line0()
      paint()
      return focus(onB)
    }
    st = 'look'
    tank.act('still')
    proof()
    sources()
    paint()
    sfx('trinco', { vol: 0.3 })
    focus(drs[0])
  }

  // ------------------------------------------------ what he asks for
  const setGifts = () => {
    glass.querySelectorAll('.gl-gift').forEach((e) => e.remove())
    for (const k of gifts) glass.insertAdjacentHTML('beforeend', `<div class="gl-gift" data-k="${k}">${GIFT[k]}</div>`)
    tank.lens(gifts.includes('lens'))
    tank.steam(gifts.includes('tea'))
  }
  let giving = false
  const give = () => {
    if (st !== 'gift' || giving) return
    giving = true
    help.ok()
    const k = story.gift
    const from = fav.querySelector('svg')!.getBoundingClientRect()
    glass.insertAdjacentHTML('beforeend', `<div class="gl-gift" data-k="${k}">${GIFT[k]}</div>`)
    const el = glass.lastElementChild as HTMLElement
    const to = el.getBoundingClientRect()
    fav.style.visibility = 'hidden'
    const done = () => {
      giving = false
      fav.style.visibility = ''
      gsap.set(el, { clearProps: 'all' })
      gifts = [...gifts, k]
      setNote(ROOMS, gifts)
      if (k === 'lens') tank.lens(true)
      if (k === 'tea') tank.steam(true)
      sfx({ cane: 'metal', hat: 'tecido', lens: 'copo', rug: 'tecido', tea: 'copo' }[k], { vol: 0.35 })
      i++
      line0()
      paint()
      focus(onB)
    }
    gsap.fromTo(el, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, scale: from.height / to.height }, { x: 0, y: 0, scale: 1, duration: reduced ? 0.01 : 0.6, ease: 'power2.inOut', onComplete: done })
  }
  /** Follows the hand one to one from where it was grabbed; `drop` says whether it stayed. */
  const drag = (el: HTMLElement, o: { can(): boolean; move?(x: number, y: number): void; drop(x: number, y: number): boolean }) => {
    let g: { x: number; y: number; far: boolean; id: number } | null = null
    el.addEventListener('pointerdown', (e) => {
      if (e.button || !o.can()) return
      g = { x: e.clientX, y: e.clientY, far: false, id: e.pointerId }
      el.setPointerCapture(e.pointerId)
      gsap.killTweensOf(el)
      el.classList.add('is-held')
    })
    el.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return
      const x = e.clientX - g.x
      const y = e.clientY - g.y
      if (Math.hypot(x, y) > 6) g.far = true
      gsap.set(el, { x, y })
      o.move?.(e.clientX, e.clientY)
    })
    const end = (e: PointerEvent, lost: boolean) => {
      if (!g || e.pointerId !== g.id) return
      const was = g
      g = null
      el.classList.remove('is-held')
      if (was.far) dragged = performance.now()
      if (!lost && was.far && o.drop(e.clientX, e.clientY)) return
      gsap.to(el, { x: 0, y: 0, duration: reduced ? 0.01 : 0.35, ease: 'power2.out' })
    }
    el.addEventListener('pointerup', (e) => end(e, false))
    el.addEventListener('pointercancel', (e) => end(e, true))
  }
  /** The click that comes after a drag is not a click. */
  let dragged = -1e4
  const real = () => performance.now() - dragged > 250
  const over = (el: HTMLElement, x: number, y: number, more = 0) => {
    const r = el.getBoundingClientRect()
    return x > r.left - more && x < r.right + more && y > r.top - more && y < r.bottom + more
  }
  drag(fav, { can: () => st === 'gift' && !giving, drop: (x, y) => (over(glass, x, y, 46) ? (give(), true) : false) })
  fav.addEventListener('click', () => real() && give())

  // ------------------------------------------------ the drawers
  const pull = (b: HTMLButtonElement) => {
    if (st !== 'look' || b.disabled) return
    help.ok()
    const p = story.pieces.find((q) => q.k === b.dataset.k)!
    out = p
    opened.add(p.k)
    b.classList.add('is-open')
    b.querySelector('b')!.textContent = p.tag[L]
    b.setAttribute('aria-label', `${T.drawer[L]}: ${p.tag[L]}`)
    sfx('gaveta', { vol: 0.5 })
    cap({ en: 'a drawer', 'pt-BR': 'uma gaveta' })
    card.innerHTML = piece(p, L, story.k)
    why.textContent = ''
    hand.querySelector<HTMLElement>('[data-a="lift"]')!.hidden = p.look !== 'plate'
    hand.querySelector<HTMLElement>('[data-a="put"]')!.hidden = p.look === 'plate'
    go('hand')
    sources()
    const from = b.getBoundingClientRect()
    const to = card.getBoundingClientRect()
    gsap.fromTo(card, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top - to.top, scale: 0.24, opacity: 0.2 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: reduced ? 0.01 : 0.55, ease: 'power3.out' })
    ctx.later(180, () => sfx(['jar', 'plate'].includes(p.look) ? 'copo' : ['book', 'novel', 'register', 'journal'].includes(p.look) ? 'livro' : 'papel', { vol: 0.4 }))
    if (p.look !== 'plate') remark(p)
    else quiet()
    if (p.late) {
      // it only shows on the body: something here is newer than the world he lives in
      tank.gills('wide')
      watch()
    }
    focus(hand.querySelector<HTMLElement>(p.look === 'plate' ? '[data-a="lift"]' : '[data-a="put"]'))
  }
  const remark = (p: Piece) => show(`${story.k}.${p.k}`, p.say)
  const lit = () => {
    if (!out || out.look !== 'plate' || card.querySelector('.is-lit')) return
    help.ok()
    card.querySelector('.it')!.classList.add('is-lit')
    card.querySelector<HTMLElement>('.gl-dark')!.hidden = true
    card.querySelector<HTMLElement>('.gl-seen')!.hidden = false
    hand.querySelector<HTMLElement>('[data-a="lift"]')!.hidden = true
    hand.querySelector<HTMLElement>('[data-a="put"]')!.hidden = false
    note({ f: 1320, dur: 0.9, vol: 0.012, attack: 0.2 })
    remark(out)
    focus(hand.querySelector<HTMLElement>('[data-a="put"]'))
  }
  const back = (used: boolean) => {
    const b = drs.find((q) => q.dataset.k === out?.k)
    b?.classList.remove('is-open')
    b?.classList.toggle('is-used', used)
    sfx('gaveta', { vol: 0.35, rate: 1.15 })
    out = null
    st = 'look'
    paint()
    sources()
    if (!used) focus(b)
    return b
  }
  const put = () => {
    if (st !== 'hand' || !out || (out.look === 'plate' && !card.querySelector('.is-lit'))) return
    help.ok()
    const p = out
    const to = slots[Math.min(1, placed.length)].getBoundingClientRect()
    const from = card.getBoundingClientRect()
    const fly = wide() && !reduced
    const land = () => {
      gsap.set(card, { clearProps: 'transform,opacity' })
      if (!p.gist) {
        back(false)
        denied()
        return tell(p.why!)
      }
      placed.push(p)
      back(true)
      sfx('caneta', { vol: 0.5 })
      if (placed.length < 2) {
        say('one')
        return focus(drs.find((b) => !b.disabled))
      }
      quiet()
      st = 'word'
      paint()
      sources()
      tell(T.cross)
      claimP.querySelectorAll<HTMLElement>('.gl-tok').forEach((e) => (e.setAttribute('role', 'button'), (e.tabIndex = 0)))
      focus(claimP.querySelector<HTMLElement>('.gl-tok'))
    }
    st = 'look'
    if (!fly) return land()
    hand.querySelector<HTMLElement>('.gl-hb')!.style.visibility = 'hidden'
    gsap.to(card, { x: `+=${to.left + to.width / 2 - from.left - from.width / 2}`, y: `+=${to.top + to.height / 2 - from.top - from.height / 2}`, scale: 0.3, opacity: 0, duration: 0.42, ease: 'power2.in', onComplete: () => {
      hand.querySelector<HTMLElement>('.gl-hb')!.style.visibility = ''
      land()
    } })
  }
  const denied = () => {
    sfx('papel', { vol: 0.4 })
    note({ f: 220, to: 190, dur: 0.14, vol: 0.025 })
    help.miss()
  }
  drag(card, {
    can: () => st === 'hand',
    move: (x, y) => {
      sheet.classList.toggle('is-drop', wide() && over(sheet, x, y))
      if (out?.look === 'plate' && over(glass, x, y)) lit()
    },
    drop: (x, y) => {
      const yes = sheet.classList.contains('is-drop')
      sheet.classList.remove('is-drop')
      if (!yes || !over(sheet, x, y)) return false
      if (out?.look === 'plate' && !card.querySelector('.is-lit')) lit()
      put()
      return true
    },
  })

  // ------------------------------------------------ one word of his
  const cross = (e: HTMLElement) => {
    if (st !== 'word') return
    if (!('w' in e.dataset)) {
      e.classList.add('is-true')
      denied()
      return tell(T.agree)
    }
    help.ok()
    sfx('caneta', { vol: 0.6 })
    e.innerHTML = `<s>${e.textContent}</s><ins>${esc(story.fix[L])}</ins>`
    claimP.querySelectorAll<HTMLElement>('.gl-tok').forEach((q) => (q.removeAttribute('role'), q.removeAttribute('tabindex')))
    why.textContent = ''
    sheetAt = tank.walked()
    show(`${story.k}.reply`, story.reply)
    tank.act(story.less ? 'near' : 'turn')
    button(T.stamp, 'stamp')
    go('stamp')
    focus(act.querySelector('button'))
  }
  const stamp = () => {
    if (st !== 'stamp') return
    help.ok()
    act.innerHTML = ''
    sheet.insertAdjacentHTML('beforeend', `<p class="gl-mark">${T.marks[story.less ? 1 : 0][L]}</p>`)
    sfx('carimbo', { vol: 0.7 })
    note({ f: 92, to: 58, dur: 0.16, vol: 0.09 })
    // kept now: whoever leaves here has already confirmed it
    const cm = Math.max(1, Math.round(sheetAt))
    const old = pages.find((p) => p.k === story.k)
    pages = [...pages.filter((p) => p.k !== story.k), { k: story.k, v: grown, cm, n: (old?.n ?? 0) + 1 }]
    setNote(BOOK, pages)
    record('scp-1867', told())
    st = 'pen'
    paint()
    ctx.later(reduced ? 900 : 2300, () => {
      if (st !== 'pen') return
      say('write')
      button(T.hand, 'pen')
      if (near) focus(act.querySelector('button'))
    })
  }

  // ------------------------------------------------ journal no. 36
  let leaf = 0
  const openBook = (k: number) => {
    leaf = Math.max(0, Math.min(pages.length - 1, k))
    const p = pages[leaf]
    const s = STORIES.find((q) => q.k === p.k)!
    const w = (s.mine ?? s.word)[p.v][L]
    const fresh = st === 'pen' || st === 'book' ? near : false
    $('.gl-pages').innerHTML = `<div><h2 id="gl-bt">${T.book[L]}: ${esc(s.title[L])}</h2><h3>${T.told0[L]}</h3><p class="gl-his">${esc(s.his[L].replace('{w}', w))}</p>${GIFT[s.gift]}</div>
      <div><h3>${T.kept[L]}</h3><p class="gl-real">${esc(s.theirs[L])}</p><p class="gl-cm">${T.walked[L].replace('{n}', String(p.cm))}</p></div>`
    $('.gl-bb').innerHTML = `${leaf > 0 ? `<button type="button" class="gl-b is-low" data-a="prev">${T.before[L]}</button>` : ''}${leaf < pages.length - 1 ? `<button type="button" class="gl-b is-low" data-a="next">${T.after[L]}</button>` : ''}<button type="button" class="gl-b" data-a="${fresh ? 'again' : 'shut'}">${(fresh ? T.next : T.shutB)[L]}</button>`
    sfx('livro', { vol: 0.35 })
    if (!reduced) gsap.fromTo('.gl-pages > div > *', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.09 })
  }
  let before: State = 'talk'
  const read = () => {
    before = st
    openBook(pages.length - 1)
    if (near) say('bye')
    go('book')
    focusEnd(book)
  }

  // ------------------------------------------------ the chair
  const put0 = () => {
    root.style.setProperty('--d', d.toFixed(3))
    const h = $('.gl-room').clientHeight
    if (!near && !moving) gsap.set(chairB, { y: -(1 - d) * h * 0.26, scale: 1 - (1 - d) * 0.42, opacity: 1 })
    air.set(0.05 + (1 - d) * 0.06)
  }
  const setD = (v: number) => {
    const was = d
    d = Math.max(0, Math.min(1, v))
    put0()
    if (was >= REACH && d < REACH) {
      if (now) sr.textContent = now.t[L]
      speak()
    } else if (was < REACH && d >= REACH) speak()
  }
  const air = loop('relogio', 0.05)
  let hop: gsap.core.Tween | gsap.core.Timeline | null = null
  const sit = () => {
    if (near || moving) return
    help.ok()
    hop?.kill()
    // the chair stands low in the room: reaching it by keyboard may have moved the page
    if (scrollY) scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
    const q = { d, cam: 1 }
    const h = $('.gl-room').clientHeight
    const down = () => {
      moving = true
      paint()
      sfx('tecido', { vol: 0.4 })
      if (!reduced) gsap.to(chairB, { y: h * 0.5, scale: 1.5, opacity: 0, duration: 1.1, ease: 'power2.in' })
      hop = gsap.to(q, { cam: 0, duration: reduced ? 0.01 : 1.35, ease: 'power2.inOut', onUpdate: () => root.style.setProperty('--cam', q.cam.toFixed(4)), onComplete: () => {
        near = true
        moving = false
        const anew = sulked
        sulked = false
        if (anew) tank.gills('calm')
        if (anew && (st === 'talk' || st === 'gift')) {
          // he has no idea who this is, and goes on with the story where it was
          lines.splice(i, 0, { key: 'met', t: SAY.met })
          st = 'talk'
        }
        if (anew) tank.act('near')
        if (anew && st !== 'talk') say('met')
        else line0()
        paint()
        focus(st === 'look' ? drs.find((b) => !b.disabled) : st === 'word' ? claimP.querySelector<HTMLElement>('.gl-tok') : (act.querySelector('button') ?? onB))
      } })
    }
    sfx('cadeira', { vol: 0.5 })
    hop = gsap.to(q, { d: 0, duration: reduced ? 0.01 : 0.35 + d * 0.8, ease: 'power1.inOut', onUpdate: () => setD(q.d), onComplete: down })
  }
  const leave = (then?: () => void) => {
    if (!near || moving) return
    moving = true
    near = false
    if (out) back(false)
    paint()
    const q = { d: 0, cam: 0 }
    sfx('cadeira', { vol: 0.5, rate: 0.9 })
    gsap.fromTo(chairB, { y: $('.gl-room').clientHeight * 0.5, scale: 1.4, opacity: reduced ? 1 : 0 }, { y: 0, scale: 1, opacity: 1, duration: reduced ? 0.01 : 1.3, ease: 'power2.out' })
    // the voice goes first: it does not reach the middle of the room
    gsap.to(q, { d: 1, duration: reduced ? 0.01 : 1, ease: 'power1.in', onUpdate: () => setD(q.d) })
    hop = gsap.to(q, { cam: 1, duration: reduced ? 0.02 : 1.45, ease: 'power2.inOut', onUpdate: () => root.style.setProperty('--cam', q.cam.toFixed(4)), onComplete: () => {
      moving = false
      setD(1)
      paint()
      then?.()
      if (st !== 'book') focus(chairB)
    } })
  }
  let hold: { y: number; d: number; id: number; far: boolean } | null = null
  chairB.addEventListener('pointerdown', (e) => {
    if (e.button || near || moving) return
    hop?.kill()
    hold = { y: e.clientY, d, id: e.pointerId, far: false }
    chairB.setPointerCapture(e.pointerId)
    chairB.classList.add('is-held')
  })
  let scraped = 0
  chairB.addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return
    const dy = e.clientY - hold.y
    if (Math.abs(dy) > 6) hold.far = true
    if (!hold.far) return
    // the seat is what is held: it both climbs and gets smaller
    const b = $('.gl-room').clientHeight * 0.26 + chairB.offsetHeight * 0.42 * 0.45
    const was = d
    setD(hold.d + dy / b)
    if (Math.abs(was - d) > 0.004 && performance.now() - scraped > 240) {
      scraped = performance.now()
      hush({ f: 260 + Math.random() * 90, q: 2.4, dur: 0.22, vol: 0.06, attack: 0.03 })
    }
  })
  const letGo = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const far = hold.far
    hold = null
    chairB.classList.remove('is-held')
    if (far) dragged = performance.now()
    if (far && d < 0.45) sit()
  }
  chairB.addEventListener('pointerup', letGo)
  chairB.addEventListener('pointercancel', letGo)
  chairB.addEventListener('click', () => real() && sit())
  chairB.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    setD(d + (e.key === 'ArrowUp' ? -0.2 : 0.2))
    if (d < 0.25) sit()
  })
  pushB.addEventListener('click', () => leave())

  // ------------------------------------------------ the label
  const insult = () => {
    if (!near || moving || tag.disabled) return
    help.ok()
    const was = st
    st = 'sulk'
    show('', T.told, true)
    sr.textContent = T.told[L]
    tank.act('still')
    tank.gills('shut')
    paint()
    ctx.later(reduced ? 2600 : 3200, () => {
      // for a moment, nothing at all
      quiet()
      ctx.later(1500, () => {
        const k = insults++ ? 'label2' : 'label'
        say(k)
        tank.act('away')
        ctx.later(2600 + SAY[k][L].length * 62, () => {
          st = was
          sulked = true
          leave()
        })
      })
    })
  }
  tag.addEventListener('click', insult)

  // ------------------------------------------------ somebody watches the slug and writes down what it does
  const watch = () => {
    const [k, n] = tank.seen()
    const t = k === 'gills' ? T.gills : k === 'munch' ? T.munch : k === 'lift' ? T.lift0 : k === 'turn' ? T.turn : k === 'away' ? T.away : k === 'warm' && n > 4 ? T.warm : n > 1 ? T.go : T.still
    const s = t[L].replace('{n}', String(n))
    if (obs.textContent !== s) obs.textContent = s
  }
  const clock = window.setInterval(() => !document.hidden && watch(), 450)
  let blub = 0
  const bubbles = () => {
    blub = ctx.later(1400 + Math.random() * 3600, bubbles)
    if (document.hidden || scrollY > innerHeight * 0.8) return
    const v = 0.004 + (1 - d) * 0.012
    for (let k = 0; k < 2 + Math.random() * 3; k++) note({ f: 520 + Math.random() * 500, to: 900 + Math.random() * 700, dur: 0.07, vol: v, at: k * (0.07 + Math.random() * 0.07), pan: 0.25 })
  }

  // ------------------------------------------------ hands
  onB.addEventListener('click', next)
  bookB.addEventListener('click', read)
  drs.forEach((b) => b.addEventListener('click', () => pull(b)))
  hand.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'put') put()
    if (a === 'lift') lit()
    if (a === 'keep') {
      back(false)
      gsap.set(card, { clearProps: 'transform,opacity' })
    }
  })
  act.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'stamp') stamp()
    if (a === 'pen') read()
  })
  claimP.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('.gl-tok')
    if (t) cross(t)
  })
  claimP.addEventListener('keydown', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('.gl-tok')
    if (!t || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    cross(t)
  })
  book.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'prev' || a === 'next') openBook(leaf + (a === 'next' ? 1 : -1)), focusEnd(book)
    if (a === 'shut') {
      st = before
      paint()
      focus(chairB)
    }
    if (a === 'again') {
      visit()
      leave(() => arrive(false))
    }
  })
  const eyes = (e: PointerEvent) => {
    const r = glass.getBoundingClientRect()
    tank.look((e.clientX - r.left - r.width / 2) / r.width, (e.clientY - r.top - r.height / 2) / r.height)
  }
  const room = $('.gl-room')
  room.addEventListener('pointermove', eyes)
  // the focus follows what is said; its outline is for whoever came by keyboard
  room.addEventListener('pointerdown', () => room.classList.add('is-hand'))
  const typed = () => room.classList.remove('is-hand')
  addEventListener('keydown', typed)
  const refit = () => (put0(), paint())
  addEventListener('resize', refit)

  const help = stuck(() => {
    if (!near) return void (chairB.classList.add('is-idle'), say('chair'), (sr.textContent = SAY.chair[L]))
    if (st === 'talk' || st === 'gift' || st === 'hand') {
      const b = st === 'hand' ? hand.querySelector<HTMLElement>('.gl-b:not([hidden])')! : onB
      b.classList.remove('is-call')
      void b.offsetWidth
      return b.classList.add('is-call')
    }
    if (st === 'look') say(opened.size < 2 ? 'pull' : 'two')
    if (st === 'word') say('word')
    if (st === 'stamp') say('stamp')
  }, { after: 18, times: 20, when: () => !moving && !hold && st !== 'book' && st !== 'sulk' && scrollY < innerHeight * 0.5 })

  // ------------------------------------------------ somebody clears a throat, and there is nobody there
  const arrive = (first: boolean) => {
    show('ahem', SAY.ahem)
    sr.textContent = SAY.ahem[L]
    hush({ f: 420, to: 300, q: 1.6, dur: 0.13, vol: 0.06 })
    hush({ f: 520, to: 280, q: 1.4, dur: 0.24, vol: 0.07, at: 0.2 })
    cap({ en: 'somebody clears their throat', 'pt-BR': 'alguém pigarreia' })
    ctx.later(first ? 2200 : 1600, () => {
      if (near || moving) return
      say('far')
      sr.textContent = SAY.far[L]
    })
  }
  visit()
  setGifts()
  root.style.setProperty('--cam', '1')
  put0()
  paint()
  void ctx.entered.then(() => {
    if (!alive) return
    ctx.later(700, () => !near && !moving && arrive(true))
    bubbles()
  })
  ctx.onEnd(() => {
    alive = false
    spoken++
    line?.stop()
    help.stop()
    air.stop()
    tank.stop()
    clearInterval(clock)
    clearTimeout(blub)
    removeEventListener('resize', refit)
    removeEventListener('keydown', typed)
    hop?.kill()
    gsap.killTweensOf([chairB, card, fav])
    delete root.dataset.st
    root.style.removeProperty('--d')
    root.style.removeProperty('--cam')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1867',
    body: (L) => `<section class="gl-room" aria-labelledby="gl-h">
      <div class="gl-scene">${ROOM}
        <div class="gl-chest"><div class="gl-slab"><button type="button" class="gl-tag" aria-label="${T.read[L]}: Nembrotha kubaryana, ${T.species[L]}"><span><i>Nembrotha kubaryana</i><em>, ${T.species[L]}</em></span></button><p class="gl-obs" aria-label="${T.obs[L]}"></p></div>
          <div class="gl-drs">${Array.from({ length: 5 }, () => '<button type="button" class="gl-dr"><span class="gl-fr"><b></b><u></u></span></button>').join('')}</div>
          <div class="gl-low" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div>
        <div class="gl-tank"><canvas role="img" aria-label="${T.slug[L]}"></canvas></div>
        <div class="gl-tray" hidden>${TRAY}<button type="button" class="gl-fav"></button></div>
      </div>
      <h1 class="gl-h" id="gl-h">SCP-1867<small>${T.name[L]}</small></h1>
      <div class="gl-say" aria-hidden="true"><p></p></div><p class="gl-sr sr-only" role="status"></p>
      <div class="gl-do"><button type="button" class="gl-push" hidden>${pushSvg}<span>${T.push[L]}</span></button><button type="button" class="gl-b gl-on" hidden></button><button type="button" class="gl-b is-low gl-open" hidden>${T.book[L]}</button></div>
      <button type="button" class="gl-chair" aria-label="${T.pull[L]}. ${T.note[L]}">${chair(L)}</button>
      <aside class="gl-sheet is-off" aria-label="${T.sheet[L]}"><p class="gl-st">${T.sheet[L]}</p><p class="gl-rule">${T.rule[L]}</p><h3>${T.says[L]}</h3><p class="gl-cl"></p>
        <ol class="gl-src"><li>${T.first[L]}<b></b></li><li>${T.second[L]}<b></b></li></ol><p class="gl-why" role="status"></p><div class="gl-act"></div></aside>
      <div class="gl-hand" hidden><div class="gl-card"></div><div class="gl-hb"><button type="button" class="gl-b" data-a="lift" hidden>${T.lift[L]}</button><button type="button" class="gl-b" data-a="put">${T.put[L]}</button><button type="button" class="gl-b is-low" data-a="keep">${T.keep[L]}</button></div></div>
      <div class="gl-book" role="group" aria-labelledby="gl-bt" hidden><div class="gl-pages"></div><div class="gl-bb"></div></div>
    </section>`,
    mount,
    file: FILE,
    ours: OURS,
  })
}
