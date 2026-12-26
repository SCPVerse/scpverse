// The house you filled (#/compare since 26/12/2026; #/prova/casa still opens it). Would you rather, with consequences: whoever is chosen moves into a room
// of a house that stays in sight, and the last choice is where your one pair of eyes spends the night. The morning shows what
// each resident did because of it. Rules in pvcasa-rules.ts, what is said on the way in pvcasa-talk.ts, drawings in
// pvcasa-folk*.ts and pvcasa-house.ts. ?casa=2006,426,066,650 puts these four in the garden (tests).
import './pvcasa.css'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { hrefOf, scps } from '../../data/scps'
import { tick } from '../../audio/sound'
import { AREA, H, W, yardSvg } from './pvcasa-house'
import { BOX, FIG } from './pvcasa-folk2'
import { sheet5031 } from './pvcasa-folk1'
import { caseOf, morning, ROOMS, type Case, type Id, type Room } from './pvcasa-rules'
import { arrive, peek, turnOf } from './pvcasa-talk'
import { LINE, T } from './pvcasa-words'
import { RATIO, stage } from './pvcasa-stage'
import { bell, dayAir, hello, hushAir, nightAir, stone } from './pvcasa-sound'

const HERE = [
  tr('Four rooms, and two guests for each. Choose who moves in, then choose where you spend the night.', 'Quatro cômodos e dois hóspedes para cada um. Escolha quem entra, depois escolha onde você passa a noite.'),
  tr('Tap a guest in the garden, or drag it into the house.', 'Toque num hóspede do jardim, ou arraste ele para dentro da casa.'),
  tr('At night, tap a room to go and look. Nothing is decided until you say that you are staying.', 'De noite, toque num cômodo para ir olhar. Nada está decidido até você dizer que vai ficar.'),
  tr('In the morning, tap whoever you like to find out what happened.', 'De manhã, toque em quem quiser para saber o que aconteceu.'),
]
type Step = 'ask' | 'in' | 'night' | 'pass' | 'turn' | 'dawn'
interface Hand { pairs: [Id, Id][]; ids: Id[]; step: Step; eye: Room; late: boolean; away: number; sel: number }
const NIGHT: Room[] = ['next', 'mine', 'hall', 'living', 'kitchen']
const first: [Id, Id][] = [['999', '2006'], ['5031', '871'], ['131', '529'], ['173', '096']]

/** Two guests per room: whoever has waited outside longest comes first. */
function deal(): [Id, Id][] {
  const seen = getNote<Record<string, number>>('casa.seen', {})
  const ask = (new URLSearchParams(location.search).get('casa') ?? '').split(',')
  if (!Object.keys(seen).length && !ask[0]) return first
  return ROOMS.map(({ ids }) => {
    const l = [...ids].map((id) => ({ id, w: (seen[id] ?? 0) + Math.random() * 0.9 })).sort((a, b) => a.w - b.w).map((x) => x.id)
    const f = ids.find((id) => ask.includes(id))
    return f ? [f, l.find((x) => x !== f)!] : Math.random() < 0.5 ? [l[0], l[1]] : [l[1], l[0]]
  })
}
const fresh = (): Hand => ({ pairs: deal(), ids: [], step: 'ask', eye: 'mine', late: false, away: 0, sel: 0 })

export const view = (): View => {
  setHere(...HERE)
  const was = (history.state as { casa?: Hand } | null)?.casa
  const s: Hand = was?.pairs?.length === 4 ? { ...was, step: was.step === 'pass' || was.step === 'turn' ? 'night' : was.step } : fresh()
  return room('pv-casa', tr('The house you filled', 'A casa que você montou'), (main, L, end) => play(main, L, end, s))
}

function play(main: HTMLElement, L: Lang, end: (f: () => void) => void, s: Hand): void {
  const t = T[L], i = L === 'en' ? 0 : 1
  const keep = () => history.replaceState({ ...history.state, casa: s }, '')
  main.innerHTML = `<div class="cs"><div class="cs-sky" aria-hidden="true"><i class="cs-star"></i><i class="cs-moon"></i></div><div class="cs-yard" aria-hidden="true">${yardSvg()}</div>
    <div class="cs-home" style="--ratio:${RATIO}"><div class="cs-pic"></div><div class="cs-rooms" role="group" aria-label="${t.house}">${NIGHT.map((r) => { const [x, y, w, h] = AREA[r]; return `<button type="button" data-room="${r}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(w / W) * 100}%;height:${(h / H) * 100}%"><span class="sr-only"></span></button>` }).join('')}</div></div>
    <section class="cs-side"></section></div><p class="sr-only" aria-live="polite"></p>`
  const box = main.querySelector<HTMLElement>('.cs')!
  const side = main.querySelector<HTMLElement>('.cs-side')!
  const live = main.querySelector<HTMLElement>(':scope > [aria-live]')!
  const home = main.querySelector<HTMLElement>('.cs-home')!
  const rooms = [...main.querySelectorAll<HTMLButtonElement>('[data-room]')]
  const st = stage(main.querySelector<HTMLElement>('.cs-pic')!)
  const nameOf = (id: Id) => scps.find((x) => x.id === id)!.name[L]
  let timers: number[] = []
  const later = (f: () => void, ms: number) => void timers.push(window.setTimeout(() => main.isConnected && f(), ms))
  end(() => timers.forEach(clearTimeout))
  const asking = () => ROOMS[Math.min(3, s.step === 'ask' ? s.ids.length : s.ids.length - 1)].room
  const now = (): Case => caseOf(s.ids, s.eye, s.late)
  const focus = (sel: string) => window.setTimeout(() => side.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true }), 40)

  // ---------------------------------------------------------------- the panel
  const card = (id: Id) => `<button type="button" class="cs-c" data-pick="${id}"><svg class="cs-f" viewBox="${BOX[id].join(' ')}" aria-hidden="true">${id === '5031' ? sheet5031 : FIG[id]()}</svg><b>SCP-${id}</b><span class="cs-nm">${esc(nameOf(id))}</span><span class="cs-ln">${LINE[id][i]}</span></button>`
  const tabs = () => `<div class="cs-tabs" role="group" aria-label="${t.who}">${told().map((id, k) => `<button type="button" data-tell="${k}" aria-pressed="${k === s.sel}"><svg viewBox="${BOX[id].join(' ')}" aria-hidden="true">${id === '5031' ? sheet5031 : FIG[id]()}</svg><span>${id}</span></button>`).join('')}</div>`
  const told = () => [...s.ids].reverse()
  const tale = () => {
    const id = told()[s.sel], m = morning(id, now())
    return `<h2><span>SCP-${id}</span> ${esc(nameOf(id))}</h2><p class="cs-what">${m.what[L]}</p><p class="cs-fact"><b>${t.file}</b> ${m.fact[L]}</p><a class="cs-a" href="${hrefOf(id)}">${put(t.open, { id })}</a>`
  }
  const credit = () => put(t.ours, { x: s.ids.map((id) => { const a = scps.find((x) => x.id === id)!.author; return put(t.by, { id, a: /^unknown author$/i.test(a) ? t.none : esc(a.replace(/^Unknown Author, rewritten by /i, L === 'en' ? 'an unknown author, rewritten by ' : 'autor desconhecido, reescrito por ')) }) }).join('; ') })

  function paint(): void {
    keep()
    box.dataset.step = s.step
    box.dataset.sky = s.step === 'dawn' ? (now().dead ? 'grey' : 'dawn') : s.step === 'ask' || s.step === 'in' ? String(Math.min(3, s.step === 'ask' ? s.ids.length : s.ids.length - 1)) : 'night'
    const at = s.step === 'ask' || s.step === 'in' ? null : s.eye
    const act = s.step === 'night' || s.step === 'dawn'
    const dawnAt = s.step === 'dawn' ? s.ids.map((id) => morning(id, now()).at!.r) : []
    rooms.forEach((b) => {
      const r = b.dataset.room as Room
      b.hidden = !act || (s.step === 'dawn' && !dawnAt.includes(r))
      b.querySelector('span')!.textContent = s.step === 'dawn' ? t.see[r] : t.rooms[r] + (r === at ? `, ${t.here}` : '')
      if (s.step === 'night') b.setAttribute('aria-pressed', String(r === at))
      else b.removeAttribute('aria-pressed')
    })
    if (s.step === 'ask') {
      const r = asking()
      st.fill(s.ids, r)
      side.innerHTML = `<div class="cs-top"><h1>${t.h}</h1><h2 class="cs-q" id="cs-q">${t.ask[r]}</h2><p class="cs-hint" hidden></p></div><div class="cs-lawn"><div class="cs-two" role="group" aria-labelledby="cs-q">${s.pairs[s.ids.length].map(card).join(`<span class="cs-or">${t.or}</span>`)}</div></div>`
    } else if (s.step === 'in') {
      st.fill(s.ids, null)
      const id = s.ids[s.ids.length - 1]
      side.innerHTML = `<div class="cs-top"><h1>${t.h}</h1><h2 class="cs-q" id="cs-q"><span>SCP-${id}</span> ${esc(nameOf(id))}</h2></div><div class="cs-lawn"><div class="cs-said" role="group" tabindex="-1" aria-labelledby="cs-q"><p class="cs-what">${arrive(s.ids)[L]}</p></div><button type="button" class="cs-b" data-on>${t.on[asking()]}</button></div>`
    } else if (s.step === 'night') {
      st.night(s.ids, s.eye, s.away)
      side.innerHTML = `<div class="cs-top"><h1>${t.h}</h1><h2 class="cs-q">${t.night}</h2></div><div class="cs-lawn"><p class="cs-what" id="cs-peek">${peek(s.ids, s.eye, s.away)[L]}</p><button type="button" class="cs-b" data-stay aria-describedby="cs-peek">${t.stay[s.eye]}</button><p class="cs-hint">${t.move}</p></div>`
    } else if (s.step === 'dawn') {
      st.dawn(s.ids, now())
      st.mark(told()[s.sel])
      side.innerHTML = `<div class="cs-top"><h1 tabindex="-1">${now().dead ? t.dead : t.dawn}</h1></div><div class="cs-lawn">${tabs()}<div class="cs-tale">${tale()}</div><p class="cs-do"><button type="button" class="cs-b" data-again>${t.again}</button><button type="button" class="cs-b is-l" data-same>${t.same}</button></p><p class="cs-tb"><a href="#/compare/fichas">${t.table}</a></p><p class="cs-by">${credit()}</p></div>`
    }
  }

  // ---------------------------------------------------------------- filling the house
  function choose(id: Id, from: DOMRect | null): void {
    if (s.step !== 'ask' || s.ids.includes(id)) return
    help.ok()
    const pair = s.pairs[s.ids.length]
    const seen = getNote<Record<string, number>>('casa.seen', {})
    pair.forEach((x) => (seen[x] = (seen[x] ?? 0) + (x === id ? 2 : 1)))
    setNote('casa.seen', seen)
    s.ids.push(id)
    s.step = 'in'
    paint()
    st.enter(id, from)
    hello(id)
    focus('.cs-said')
  }

  // ---------------------------------------------------------------- the night
  function go(r: Room): void {
    if (s.step !== 'night' || r === s.eye) return
    help.ok()
    s.eye = r
    if (r !== 'hall') s.away = Math.min(2, s.away + 1)
    const had = document.activeElement
    paint()
    if (!main.contains(document.activeElement) && !main.contains(had)) focus('[data-stay]')
    live.textContent = `${t.rooms[r]}. ${peek(s.ids, r, s.away)[L]}`
    tick(0.8)
    const c = now()
    if (c.has('173') && !c.pods && r !== 'hall') {
      const pan = r === 'next' || r === 'living' ? 0.4 : -0.4
      stone(pan)
      cap(tr('stone being dragged in the corridor', 'pedra arrastando no corredor'), pan)
    }
  }
  function pass(from: number): void {
    s.step = 'pass'
    paint()
    st.sleep(s.ids, s.eye)
    const turn = from === 0 ? turnOf(now()) : null
    const quick = reducedMotion()
    const hours = t.clock.map((x, k) => ({ x, k })).slice(from)
    const show = (n: number): void => {
      const h = hours[n]
      if (!h) return dawn()
      if (turn && h.k === 2) return halt(turn)
      box.dataset.hour = String(h.k)
      side.innerHTML = `<div class="cs-top"></div><div class="cs-lawn"><p class="cs-clock" tabindex="-1">${h.x}</p></div>`
      if (n === 0) focus('.cs-clock')
      bell(h.k)
      const c = now()
      if (c.has('173') && !c.pods && s.eye !== 'hall' && h.k < 2) stone(0)
      later(() => show(n + 1), quick ? 500 : 1250)
    }
    show(0)
  }
  function halt(u: NonNullable<ReturnType<typeof turnOf>>): void {
    s.step = 'turn'
    box.dataset.step = 'turn'
    side.innerHTML = `<div class="cs-top"></div><div class="cs-lawn"><p class="cs-what cs-turn" tabindex="-1">${u.say[L]}</p><p class="cs-do"><button type="button" class="cs-b" data-leave>${u.go[L]}</button><button type="button" class="cs-b is-l" data-remain>${u.stay[L]}</button></p></div>`
    bell(2)
    focus('.cs-turn')
  }
  function leave(): void {
    const u = turnOf(now())
    if (!u) return
    s.eye = u.to
    s.late = true
    s.away = 2
    st.night(s.ids, s.eye, 2)
    tick()
    pass(3)
  }
  function dawn(): void {
    s.step = 'dawn'
    s.sel = 0
    paint()
    scrollTo({ top: 0 })
    dayAir(now().dead)
    focusEnd(side.querySelector<HTMLElement>('h1')!)
  }
  function tell(k: number, move = false): void {
    s.sel = k
    keep()
    const id = told()[k]
    st.mark(id)
    side.querySelectorAll('[data-tell]').forEach((b, n) => b.setAttribute('aria-pressed', String(n === k)))
    side.querySelector('.cs-tale')!.innerHTML = tale()
    tick(1 + k * 0.08)
    if (move) live.textContent = `${nameOf(id)}. ${morning(id, now()).what[L]}`
    else side.querySelector<HTMLElement>(`[data-tell="${k}"]`)?.focus({ preventScroll: true })
  }

  const help = stuck(() => {
    const p = side.querySelector<HTMLElement>('.cs-hint')
    if (!p) return
    p.hidden = false
    p.textContent = s.step === 'night' ? t.hintN : t.hint
  }, { after: 22, times: 2, when: () => s.step === 'ask' || s.step === 'night' })
  end(help.stop)
  end(hushAir)

  // ---------------------------------------------------------------- hands
  let skip = false // the click that follows a drag is not a click
  const ears = new AbortController()
  end(() => ears.abort())
  const sig = { signal: ears.signal }
  main.addEventListener('click', (ev) => {
    if (skip) return void (skip = false)
    const b = (ev.target as Element).closest<HTMLElement>('button')
    if (!b) return
    const v = b.dataset
    if (v.pick) choose(v.pick as Id, b.querySelector('.cs-f')!.getBoundingClientRect())
    else if ('on' in v) {
      s.step = s.ids.length === 4 ? 'night' : 'ask'
      if (s.step === 'night') s.eye = 'mine', s.away = 0, s.late = false, nightAir()
      tick()
      paint()
      focus(s.step === 'night' ? '[data-stay]' : '[data-pick]')
      if (s.step === 'night') live.textContent = t.night
    } else if ('stay' in v) pass(0)
    else if ('leave' in v) leave()
    else if ('remain' in v) pass(3)
    else if (v.tell) tell(Number(v.tell))
    else if ('again' in v || 'same' in v) {
      const ids = s.ids
      Object.assign(s, fresh())
      if ('same' in v) Object.assign(s, { ids, step: 'night' }), nightAir()
      paint()
      scrollTo({ top: 0 })
      focus('same' in v ? '[data-stay]' : '[data-pick]')
    } else if (v.room && s.step === 'night') go(v.room as Room)
    else if (v.room && s.step === 'dawn') {
      const here = told().map((id, k) => ({ k, r: morning(id, now()).at!.r })).filter((x) => x.r === v.room).map((x) => x.k)
      if (here.length) tell(here[(here.indexOf(s.sel) + 1) % here.length], true)
    }
  }, sig)
  const hot = (el: EventTarget | null) => st.hot(((el as Element | null)?.closest?.<HTMLElement>('button[data-room]')?.dataset.room as Room) ?? null)
  main.addEventListener('pointerover', (ev) => ev.pointerType === 'mouse' && hot(ev.target), sig)
  main.addEventListener('focusin', (ev) => hot((ev.target as Element).matches(':focus-visible') ? ev.target : null), sig)
  main.addEventListener('keydown', (ev) => {
    const el = ev.target as HTMLElement
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]
    const row = el.closest('.cs-two, .cs-tabs, .cs-rooms')
    if (!d || !row) return
    const l = [...row.querySelectorAll<HTMLButtonElement>('button:not([hidden])')]
    const n = l[(l.indexOf(el as HTMLButtonElement) + d + l.length) % l.length]
    ev.preventDefault()
    n.focus({ preventScroll: true })
    if (n.dataset.tell) tell(Number(n.dataset.tell))
  }, sig)

  // dragging: a guest into the house, or yourself into another room. Both stay under the finger.
  main.addEventListener('pointerdown', (ev) => {
    skip = false
    const fig = (ev.target as Element).closest<SVGElement>('.cs-f')
    const rm = (ev.target as Element).closest<HTMLElement>('[data-room]')
    const own = s.step === 'night' && rm?.dataset.room === s.eye
    if ((!fig || s.step !== 'ask') && !own) return
    if (ev.button) return
    const x0 = ev.clientX, y0 = ev.clientY
    let far = false
    const inside = (x: number, y: number) => { const b = home.getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom }
    const under = (x: number, y: number) => rooms.find((q) => { const b = q.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom })?.dataset.room as Room | undefined
    const drag = new AbortController()
    const o = { signal: drag.signal }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== ev.pointerId) return
      const x = e.clientX - x0, y = e.clientY - y0
      if (!far && Math.hypot(x, y) < 7) return
      far = true
      if (fig) {
        fig.classList.add('is-held')
        box.classList.add('is-lift')
        fig.style.transform = `translate(${x}px, ${y}px)`
        box.classList.toggle('is-over', inside(e.clientX, e.clientY))
      } else {
        st.carry({ x, y })
        st.ring(under(e.clientX, e.clientY) ?? null)
      }
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== ev.pointerId) return
      drag.abort()
      box.classList.remove('is-over', 'is-lift')
      if (!far) return
      skip = true
      window.setTimeout(() => (skip = false), 60)
      const ok = e.type === 'pointerup'
      if (fig) {
        const id = fig.closest<HTMLElement>('[data-pick]')!.dataset.pick as Id
        if (ok && inside(e.clientX, e.clientY)) return choose(id, fig.getBoundingClientRect())
        fig.classList.remove('is-held')
        fig.style.transform = ''
      } else {
        st.carry(null)
        st.ring(null)
        const r = under(e.clientX, e.clientY)
        if (ok && r) go(r)
      }
    }
    addEventListener('pointermove', move, o)
    addEventListener('pointerup', up, o)
    addEventListener('pointercancel', up, o)
    ears.signal.addEventListener('abort', () => drag.abort(), o)
  }, sig)

  if (s.step === 'night') nightAir()
  paint()
  if (s.step === 'dawn') dayAir(now().dead, true)
}
