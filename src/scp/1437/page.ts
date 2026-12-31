// SCP-1437: one night labelling what falls up out of a hole in the desert. Each thing has to be caught, turned over
// and compared with our world. The last thing to come up is the report of this very night, with one line in it that
// has not happened yet: that the visitor drops something in. Nobody is told what to do about it.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { yuleNow } from '../../data/yule'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { THINGS, byId, report, x, type Spot, type Thing } from './things'
import { BACK, T, T0 } from './words'
import { again as changed } from './again'
import { SEEN } from './seen'
import { grains, paint, type Hole } from './sand'

/** wait: nothing yet · up: rising · sand: it fell beside the hole · hold: in the hands · tag: its label is written
 *  choose: 5:51 · over: held above the hole · gone: dropped · back: coming up again · blue: read again · end: 6:00 */
type Phase = 'wait' | 'up' | 'sand' | 'hold' | 'tag' | 'choose' | 'over' | 'gone' | 'back' | 'blue' | 'end'
interface Row { id: string; at: string; wrong: boolean }
interface Keep {
  plan: string[]
  /** What the report says was dropped. */
  told: string
  at: number
  phase: Phase
  side: 0 | 1
  /** Where the red dot is, once it is in the right place. The last one: it rests beside the place, not on it. */
  dot: [0 | 1, number, number, boolean?] | null
  miss: number
  turned: boolean
  rows: Row[]
  /** The thing looked at again from the tarp, or held over the hole. */
  over: string | null
  dropped: string | null
  say: Text | null
  first: Text
}
const REPORT = 'report'
const WHEN = ['22:14', '23:02', '23:48', '01:20', '02:37', '04:05']
/** Between the third thing and the fourth, every list in the article has the same entry. */
const DIRT = 3

function shuffler(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const next = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return { next, mix: <V,>(a: V[]) => [...a].map((v) => [next(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]) }
}
/** The same things for everybody on the same date; other things on a second night of the same day. */
function start(): Keep {
  const d = yuleNow()
  const day = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  const last = getNote<{ day: string; n: number }>('1437.day', { day: '', n: 0 })
  const n = last.day === day ? last.n : 0
  const { mix, next } = shuffler(`${day}/${n}`)
  const seen = getNote<string[]>('1437.seen', [])
  // things not seen yet come first, so that the nights do not repeat
  const of = (...k: Thing['kind'][]) => mix(THINGS.filter((t) => k.includes(t.kind)).map((t) => t.id)).sort((a, b) => +seen.includes(a) - +seen.includes(b))
  const [t1, t2] = of('thing')
  const plan = [t1, of('paper')[0], t2, of('ours')[0], of('site')[0], of('you')[0]]
  const was = getNote<string | null>('1437.last', null)
  return { plan, told: plan[Math.floor(next() * 5)], at: -1, phase: 'wait', side: 0, dot: null, miss: 0, turned: false, rows: [], over: null, dropped: null, say: null, first: was === null ? T.first : was === 'none' ? T.again : T.after }
}

function mount(ctx: PageCtx, k: Keep) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.r')
  const obj = $<HTMLButtonElement>('.r-obj')
  const hand = $('.r-hand')
  const card = $('.r-card')
  const acts = $('.r-acts')
  const tag = $('.r-tag')
  const t = (a: Text) => a[L]
  const slow = reduced ? 0.25 : 1
  const id = () => (k.at < k.plan.length ? k.plan[k.at] : REPORT)
  const name = (i: string): Text => (i === REPORT ? T.reportName : byId(i).name)
  const rows = () => { const a = k.rows.map((r) => ({ at: r.at, name: t(byId(r.id).name), wrong: r.wrong })); a.splice(DIRT, 0, { at: '00:30', name: t(T.dirtName), wrong: false }); return a }
  const art = (i: string) => (i === REPORT ? report(L, rows(), t(byId(k.told).name)) : byId(i).art(L))
  const svg = (s: string) => `<svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">${s}</svg>`
  const spots = (i: string): Spot[] => {
    if (i !== REPORT) return byId(i).spots
    const y = 52 + rows().length * 23
    const bad = k.rows.findIndex((r) => r.wrong)
    return [[0, 62, y - 2, 276, 46, T.spotLast], [0, 62, 50, 276, y - 54, T.spotRow, bad < 0 ? T.rowOk : T.rowBad], [0, 180, y + 46, 150, 290 - y - 46, T.spotSign, T.signOk], [1, 58, 6, 284, 290, T.spotBack, T.backOk]]
  }
  const odd = (i: string) => spots(i).some((s) => !s[6])
  /** What is drawn at a place, for whoever hears the page: the thing cannot be judged by the name of the place alone. */
  const seen = (i: string, n: number): string => {
    if (i !== REPORT) return t(SEEN[i][n])
    if (n === 0) return `${T0.at}, ${t(x('I dropped in', 'joguei lá dentro'))}: ${t(byId(k.told).name)}`
    if (n === 1) return rows().map((r) => `${r.at} ${r.name}${r.wrong ? ` (${t(x('crossed out', 'riscado'))})` : ''}`).join(', ')
    return t(n === 2 ? x('mine, in a hurry', 'a minha, com pressa') : x('nothing written', 'nada escrito'))
  }
  const tell = (s: string) => { $('.r-side').textContent = s }

  const say = (a: Text | null, more = '') => {
    k.say = a
    $('.r-say').innerHTML = `${a ? esc(t(a)) : ''}${more}`
  }
  const phase = (p: Phase) => {
    k.phase = p
    stage.dataset.p = p
    const inHand = p === 'hold' || p === 'tag' || p === 'blue'
    hand.toggleAttribute('inert', !inHand)
    hand.setAttribute('aria-hidden', String(!inHand))
    obj.hidden = !['up', 'sand', 'back', 'over', 'gone'].includes(p)
    obj.disabled = p === 'over' || p === 'gone'
  }
  const buttons = (...a: [string, Text, string?][]) => (acts.innerHTML = a.map(([d, w, c]) => `<button type="button" data-a="${d}"${c ? ` class="${c}"` : ''}>${esc(t(w))}</button>`).join(''))
  const focus = (e: HTMLElement | null) => e?.focus({ preventScroll: true })

  // ---- the tarp
  const tarp = () => {
    const can = k.phase === 'choose'
    $('.r-tarp ol').innerHTML = k.rows.map((r) => ({ id: r.id })).concat(k.rows.length === 6 && ['choose', 'over', 'gone', 'back', 'blue', 'end'].includes(k.phase) ? [{ id: REPORT }] : [])
      .map((r) => `<li${r.id === k.dropped || (k.phase === 'over' && r.id === k.over) ? ' class="is-out"' : ''}><button type="button" data-t="${r.id}"${can ? '' : ' disabled'}>${svg(art(r.id)[0])}<span>${esc(t(name(r.id)))}</span></button></li>`).join('')
    $('.r-tarp').classList.toggle('is-open', can)
  }

  // ---- in the hands
  const faces = (i: string, back = false) => {
    const a = art(i)
    if (back) a[0] = changed(i, a[0], L)
    card.innerHTML = [0, 1].map((s) => `<div class="r-face${s ? ' is-b' : ''}">${svg(a[s])}${spots(i).map((p, n) => (p[0] === s ? `<button type="button" class="r-spot" data-s="${n}" style="left:${p[1] / 4}%;top:${p[2] / 3}%;width:${p[3] / 4}%;height:${p[4] / 3}%" aria-label="${esc(`${t(p[5])}: ${seen(i, n)}`)}"></button>` : '')).join('')}</div>`).join('')
    side(false)
    dot()
  }
  const side = (move = true) => {
    if (!move) card.classList.add('is-now')
    card.classList.toggle('is-over', k.side === 1)
    ;[...card.children].forEach((f, i) => f.toggleAttribute('inert', i !== k.side))
    if (!move) requestAnimationFrame(() => card.classList.remove('is-now'))
  }
  const dot = () => {
    card.querySelector('.r-dot')?.remove()
    if (k.dot) card.children[k.dot[0]].insertAdjacentHTML('beforeend', `<i class="r-dot${k.dot[3] ? ' is-beside' : ''}" style="left:${k.dot[1]}%;top:${k.dot[2]}%"></i>`)
  }
  const turn = () => {
    k.side = k.side ? 0 : 1
    k.turned = true
    // the place one was on is behind now
    const on = card.contains(document.activeElement)
    side()
    if (on) focus(card.children[k.side].querySelector('button'))
    tell(`${t(k.side ? x('The other side', 'O outro lado') : x('The front', 'A frente'))}: ${spots(id()).filter((s) => s[0] === k.side).map((s) => t(s[5])).join(', ')}.`)
    sfx('papel', { vol: 0.3 })
    hush({ f: 900, to: 2200, q: 0.8, dur: 0.16, vol: 0.05 })
  }
  let typing: number[] = []
  const write = (text: string, stamp: string, then: () => void, blue = false) => {
    tag.className = `r-tag is-on${blue ? ' is-blue' : ''}`
    tag.innerHTML = `<b>${esc(stamp)}</b><p><span aria-hidden="true"></span><span class="sr-only">${esc(text)}</span></p>`
    const out = tag.querySelector('p span')!
    typing.forEach(clearTimeout)
    typing = []
    if (reduced) {
      out.textContent = text
      return then()
    }
    const step = Math.min(26, 2600 / text.length)
    for (let i = 2; i <= text.length + 1; i += 2) typing.push(ctx.later(350 + i * step, () => {
      out.textContent = text.slice(0, i)
      if (i % 4 === 0) hush({ f: 2500 + Math.random() * 1600, q: 6, dur: 0.02, vol: 0.05 })
    }))
    typing.push(ctx.later(500 + text.length * step, then))
  }
  const label = (wrong: boolean) => {
    const i = id()
    const text = t(wrong ? T.wrong : i === REPORT ? T.reportTag : byId(i).tag)
    if (acts.contains(document.activeElement)) focus(stage) // while it is being written
    phase('tag')
    acts.innerHTML = ''
    help.ok()
    sfx('caneta', { vol: 0.3 })
    const go = () => {
      buttons(['put', T.put, 'is-main'])
      focus(acts.querySelector('button'))
    }
    write(text, i === REPORT ? '05:51' : WHEN[k.at], go)
  }
  const stick = (s: Spot, px: number, py: number) => {
    // a dot that stays is in the right place, and its label is on the way
    if (k.phase !== 'hold' || k.dot) return
    // one that stays rests against the left edge of the place, level with the finger, so what was found can still be read
    k.dot = [s[0], s[6] ? px : s[1] / 4, py, !s[6]]
    dot()
    // the one in the hand has been stuck down: left there, it would cover what it was aimed at
    stage.classList.remove('is-aim')
    note({ f: 210, to: 150, dur: 0.06, vol: 0.08 })
    sfx('papel', { vol: 0.2, rate: 1.4 })
    if (!s[6]) {
      say(null)
      return void ctx.later(420 * slow, () => label(false))
    }
    k.miss++
    say(s[6])
    peel()
  }
  /** Stuck in the wrong place: the glue gives up. */
  const peel = () => {
    const e = card.querySelector('.r-dot')
    k.dot = null
    ctx.later(650, () => e?.classList.add('is-off'))
    ctx.later(1300, () => e?.remove())
    help.miss()
  }

  // ---- things come up
  const place = (z: number, dx = 0, dy = 0, rot = 0) => obj.setAttribute('style', `--z:${z};--dx:${dx};--dy:${dy};--rot:${rot}deg`)
  let gust = 0
  let anim = 0
  const rise = (i: string, then: () => void, dur = 3400, back = false) => {
    cancelAnimationFrame(anim)
    const front = art(i)[0]
    obj.innerHTML = `${svg(back ? changed(i, front, L) : front)}<span>${esc(t(T.catch))}</span>`
    obj.setAttribute('aria-label', `${t(T.catch)}: ${t(name(i))}`)
    obj.classList.remove('is-sand')
    hush({ f: 120, to: 900, q: 0.7, dur: 1.7, vol: 0.2, attack: 1.2 })
    note({ f: 52, to: 164, dur: 1.6, vol: 0.1, attack: 0.9 })
    cap(T.comes)
    if (reduced) {
      place(1)
      return then()
    }
    const from = performance.now()
    const spin = Math.random() < 0.5 ? -1 : 1
    const go = (now: number) => {
      const p = (now - from) / dur
      if (p >= 1) return then()
      // it comes fast, slows down in the light, and hangs there for a moment
      const z = p < 0.45 ? 0.05 + 0.95 * (1 - (1 - p / 0.45) ** 3) : p < 0.8 ? 1 + 0.03 * Math.sin((p - 0.45) * 9) : 1 - ((p - 0.8) / 0.2) ** 2 * 0.42
      const f = p < 0.8 ? 0 : (p - 0.8) / 0.2
      gust = p < 0.4 ? 1 - p : 0
      place(z, f * 0.98, f * 0.72, spin * (-150 * (1 - Math.min(1, p / 0.6)) ** 2 + f * 13 + 4))
      anim = requestAnimationFrame(go)
    }
    anim = requestAnimationFrame(go)
  }
  const land = () => {
    phase('sand')
    obj.classList.add('is-sand')
    place(0.58, 0.98, 0.72, 11)
    obj.querySelector('span')!.textContent = t(T.pick)
    obj.setAttribute('aria-label', `${t(T.pick)}: ${t(name(id()))}`)
    note({ f: 96, to: 42, dur: 0.16, vol: 0.16 })
    hush({ f: 700, to: 200, q: 0.6, dur: 0.22, vol: 0.13 })
    say(T.sand)
  }
  const next = () => {
    if (acts.contains(document.activeElement)) focus(stage) // until something comes up
    k.at++
    k.side = 0
    k.dot = null
    k.miss = 0
    k.turned = false
    phase('wait')
    acts.innerHTML = ''
    tarp()
    if (k.at === DIRT) return dirt()
    const radio = k.at === 2 ? T.p1 : k.at === 4 ? T.p2 : k.at === 6 ? T.p3 : null
    if (radio) {
      patrol(radio, `1437.p${k.at / 2}`)
    }
    ctx.later((radio ? 3400 : k.at ? 1100 : 2600) * slow, arrive)
  }
  const patrol = (a: Text, id: string) => {
    say(a, `<small>${esc(t(T.radio))}</small>`)
    hush({ f: 1700, q: 2, dur: 0.14, vol: 0.07 })
    void voice(id, { through: 'radio' })
  }
  /** Somebody over there is filling the hole in, and for them down is towards us. */
  const dirt = () => {
    say(T.dirt)
    cap(T.dirtCap)
    sand.heave(reduced)
    if (reduced) sand.draw(0, 0, 0)
    gust = 1.6
    hush({ f: 90, to: 420, q: 0.6, dur: 2.6, vol: 0.3, attack: 0.9 })
    note({ f: 40, to: 96, dur: 2, vol: 0.12, attack: 0.8 })
    for (let i = 0; i < 16; i++) hush({ f: 300 + Math.random() * 900, to: 160, q: 1.4, dur: 0.07, vol: 0.05 + Math.random() * 0.08, at: 1.1 + i * 0.13 + Math.random() * 0.1, pan: Math.random() * 1.6 - 0.8 })
    ctx.later(reduced ? 3800 : 4200, () => patrol(T.p4, '1437.p4'))
    ctx.later(reduced ? 7000 : 7600, arrive)
  }
  const arrive = () => {
    if (k.phase !== 'wait') return
    phase('up')
    if (k.at) say(T.coming)
    const calm = reduced
    rise(id(), calm ? () => {} : land)
    ctx.later(calm ? 60 : 700, () => k.phase === 'up' && [document.body, main, stage].includes(document.activeElement as HTMLElement) && focus(obj))
  }
  const take = () => {
    cancelAnimationFrame(anim)
    if (k.phase === 'back') return second()
    tell('')
    if (k.phase !== 'up' && k.phase !== 'sand') return
    sfx('tecido', { vol: 0.3 })
    note({ f: 150, to: 260, dur: 0.09, vol: 0.07 })
    inHand()
    say(k.at === 0 ? T.look : k.at === 1 ? T.look2 : null)
  }
  const inHand = () => {
    phase('hold')
    tag.className = 'r-tag'
    faces(id())
    buttons(['turn', T.turn], ['same', T.same])
    hand.classList.add('is-in')
    ctx.later(500, () => hand.classList.remove('is-in'))
    focus(acts.querySelector('button'))
  }
  const store = () => {
    const i = id()
    sfx('impacto', { vol: 0.15 })
    note({ f: 120, to: 70, dur: 0.1, vol: 0.09 })
    if (i === REPORT) return choose()
    next()
  }

  // ---- 5:51
  const choose = () => {
    const was = k.over ?? k.told
    k.over = null
    phase('choose')
    tarp()
    $('.r-say').innerHTML = `${esc(t(T.choose).replace('{n}', t(byId(k.told).name).toLowerCase()))} <small>${esc(t(T.chooseHow))}</small>`
    buttons(['leave', T.leave, 'is-main'])
    focus(main.querySelector<HTMLElement>(`[data-t="${was}"]`))
  }
  const above = (i: string) => {
    k.over = i
    phase('over')
    tarp()
    obj.innerHTML = svg(art(i)[0])
    obj.classList.remove('is-sand')
    place(0.62, 0, -0.08, -4)
    say({ en: T.over.en.replace('{n}', name(i).en), 'pt-BR': T.over['pt-BR'].replace('{n}', name(i)['pt-BR']) })
    buttons(['let', T.let, 'is-main'], ['keep', T.keep])
    focus(acts.querySelector('[data-a="keep"]'))
  }
  let raining = 0
  const drop = () => {
    const i = k.over!
    k.dropped = i
    if (acts.contains(document.activeElement)) focus(stage)
    phase('gone')
    tarp()
    acts.innerHTML = ''
    say(null)
    // everything stops: the wind, the sand, all of it
    air.set(0, 0.4)
    const from = performance.now()
    const go = (now: number) => {
      const p = Math.min(1, (now - from) / (1500 * slow))
      place(0.62 * (1 - p) ** 2 + 0.004, 0, -0.08 * (1 - p), -4 - p * 60)
      if (p < 1) anim = requestAnimationFrame(go)
      else obj.innerHTML = ''
    }
    anim = requestAnimationFrame(go)
    ctx.later(2300 * slow, () => say(T.falls))
    ctx.later(5200 * slow, () => say(T.waits))
    ctx.later(8600 * slow, again)
  }
  const again = () => {
    air.set(0.2, 2)
    if (k.dropped === 'gold') {
      raining = 1
      rain.set(0.35, 1.5)
      hush({ f: 500, to: 2600, q: 0.4, dur: 4, vol: 0.16, attack: 2 })
      cap(x('rain, from below', 'chuva, vindo de baixo'))
      say(BACK.gold)
      phase('blue')
      hand.setAttribute('inert', '')
      stage.classList.add('is-rain')
      buttons(['close', T.write, 'is-main'])
      return ctx.later(2500 * slow, () => focus(acts.querySelector('button')))
    }
    phase('back')
    say(T.returns)
    rise(k.dropped!, () => {
      place(0.58, 0.98, 0.72, 11)
      obj.classList.add('is-sand')
    }, 3000, true)
    ctx.later(500, () => focus(obj))
  }
  const second = () => {
    if (document.activeElement === obj) focus(stage)
    phase('blue')
    k.side = 0
    k.dot = null
    faces(k.dropped!, true)
    card.querySelectorAll('.r-spot').forEach((e) => e.remove())
    say(T.blue)
    acts.innerHTML = ''
    write(t(BACK[k.dropped!]), '05:52', () => {
      buttons(['close', T.write, 'is-main'])
      focus(acts.querySelector('button'))
    }, true)
  }

  // ---- 6:00
  const close = (now = false) => {
    if (!now) {
      setNote('1437.last', k.dropped ?? 'none')
      const d = yuleNow()
      const day = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      const was = getNote<{ day: string; n: number }>('1437.day', { day: '', n: 0 })
      setNote('1437.day', { day, n: was.day === day ? was.n + 1 : 1 })
      const seen = getNote<string[]>('1437.seen', [])
      const all = [...new Set([...seen, ...k.plan])]
      setNote('1437.seen', all.length > THINGS.length - 6 ? k.plan : all)
      sfx('carimbo', { vol: 0.4 })
      note({ f: 294, dur: 1.4, vol: 0.05, attack: 0.3 })
      note({ f: 440, dur: 2, vol: 0.04, at: 0.5, attack: 0.4 })
    }
    phase('end')
    tarp()
    raining = 0
    rain.set(0, 2)
    stage.classList.remove('is-rain')
    acts.innerHTML = ''
    say(T.day)
    sky()
    const how = k.dropped === null ? T.endNone : k.dropped === REPORT ? T.endReport : k.dropped === k.told ? T.endSame : T.endOther
    const e = $('.r-end')
    e.innerHTML = `<h2>${esc(t(T.mine))}</h2><ol>${k.rows.map((r, i) => `${i === DIRT ? `<li><i>00:30</i><b>${esc(t(T.dirtName))}</b><span>${esc(t(T.dirtTag))}</span></li>` : ''}<li><i>${r.at}</i><b>${esc(t(byId(r.id).name))}</b>${r.wrong ? `<em>${esc(t(T.bad))}</em><span>${esc(t(T.wrong))}</span>` : ''}</li>`).join('')}
      <li class="is-last"><i>${T0.at}</i><b>${esc(k.dropped ? `${t(T0.dropped)} ${t(name(k.dropped)).toLowerCase()}` : t(T0.nothing))}</b>${k.dropped ? `<span>${esc(t(BACK[k.dropped]))}</span>` : ''}</li></ol>
      <p>${esc(t(how))}${k.dropped ? ` ${esc(t(T.endJob))}` : ''}</p><div><button type="button" data-a="more">${esc(t(T.more))}</button><button type="button" data-a="file">${esc(t(T.file))}</button></div>`
    focusEnd(e)
    if (!now && matchMedia('(max-width: 900px)').matches) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  // ---- hands
  let drag: { x: number; y: number; id: number; moved: number } | null = null
  card.addEventListener('pointerdown', (e) => {
    if (k.phase !== 'hold' || e.button) return
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 }
  })
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') {
      const b = stage.getBoundingClientRect()
      stage.style.setProperty('--mx', `${e.clientX - b.left}px`)
      stage.style.setProperty('--my', `${e.clientY - b.top}px`)
      stage.classList.toggle('is-aim', k.phase === 'hold' && !k.dot && !!(e.target as Element).closest?.('.r-card'))
    }
    if (!drag || e.pointerId !== drag.id) return
    drag.moved = e.clientX - drag.x
    card.style.setProperty('--tilt', `${Math.max(-80, Math.min(80, drag.moved * 0.45))}deg`)
  }
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    card.style.removeProperty('--tilt')
    if (k.phase !== 'hold' || k.dot) return
    if (Math.abs(d.moved) > 60) return turn()
    if (Math.abs(d.moved) > 12 || e.type === 'pointercancel') return
    const f = card.children[k.side].getBoundingClientRect()
    const px = ((d.x - f.left) / f.width) * 100, py = ((d.y - f.top) / f.height) * 100
    // the smallest place under the finger is the one meant
    const hit = spots(id()).filter((s) => s[0] === k.side && px * 4 >= s[1] - 6 && px * 4 <= s[1] + s[3] + 6 && py * 3 >= s[2] - 6 && py * 3 <= s[2] + s[4] + 6).sort((a, b) => a[3] * a[4] - b[3] * b[4])[0]
    if (hit) return stick(hit, px, py)
    if (px < 0 || py < 0 || px > 100 || py > 100) return
    k.dot = [k.side, px, py]
    dot()
    say(T.none)
    peel()
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  ctx.onEnd(() => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
  })
  stage.addEventListener('keydown', (e) => {
    if (k.phase === 'hold' && !k.dot && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      turn()
    }
  })
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b === obj) return take()
    if (b.dataset.t) return above(b.dataset.t)
    // a press with a pointer was already read above, where the exact point is known
    if (b.dataset.s) {
      if (e.detail) return
      const s = spots(id())[+b.dataset.s]
      return stick(s, (s[1] + s[3] / 2) / 4, (s[2] + s[4] / 2) / 3)
    }
    const a = b.dataset.a
    if (k.dot && k.phase === 'hold') return
    if (a === 'turn') turn()
    if (a === 'same') {
      const i = id()
      const wrong = odd(i)
      if (i === REPORT) return say(T.sameNo), help.miss()
      k.rows[k.at] = { id: i, at: WHEN[k.at], wrong }
      say(null)
      label(wrong)
    }
    if (a === 'put') {
      if (id() !== REPORT) k.rows[k.at] ??= { id: id(), at: WHEN[k.at], wrong: false }
      store()
    }
    if (a === 'leave') close()
    if (a === 'let') drop()
    if (a === 'keep') choose()
    if (a === 'close') close()
    if (a === 'file') $('.sp-file').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), focusEnd($('.sp-file h2'))
    if (a === 'more') {
      Object.assign(k, start())
      sand.clear()
      focus(stage)
      $('.r-end').innerHTML = ''
      sky()
      say(k.first)
      next()
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    }
  })
  const help = stuck((n) => {
    if (k.phase === 'up' || k.phase === 'sand') return obj.classList.add('is-call')
    if (k.phase !== 'hold') return
    if (!k.turned) return say(T.back)
    if (!odd(id())) return say(T.maybe)
    say(T.warm)
    const s = spots(id()).find((p) => !p[6])!
    if (s[0] !== k.side) turn()
    tell(`${t(s[5])}.`)
    card.children[s[0]].insertAdjacentHTML('beforeend', `<i class="r-warm" style="left:${(s[1] + s[3] / 2) / 4}%;top:${(s[2] + s[4] / 2) / 3}%"></i>`)
    ctx.later(4200, () => card.querySelector('.r-warm')?.remove())
    void n
  }, { after: 18, times: 12, when: () => ['hold', 'sand', 'up'].includes(k.phase) })
  ctx.onEnd(help.stop)

  // ---- the place
  const air = loop('vento', 0.2)
  const rain = loop('chuva', 0)
  ctx.onEnd(() => (air.stop(), rain.stop()))
  const sand = grains($<HTMLCanvasElement>('.r-grain'))
  let hole: Hole = { x: 0, y: 0, s: 1 }
  let dims = ''
  let first = true
  const lay = () => {
    const b = stage.getBoundingClientRect()
    const h = $('.r-hole').getBoundingClientRect()
    hole = { x: h.left - b.left + h.width / 2, y: h.top - b.top + h.height / 2, s: h.width / 2 }
    const now = [b.width, b.height, hole.x, hole.y, hole.s].map(Math.round).join()
    if (now === dims || !b.width) return
    dims = now
    stage.style.setProperty('--s', `${hole.s}px`)
    stage.style.setProperty('--hx', `${hole.x}px`)
    stage.style.setProperty('--hy', `${hole.y}px`)
    sand.size(b.width, b.height, hole)
    // a new size wipes the canvas, and in calm mode nothing else would draw it again
    if (reduced) sand.draw(0, 0, 0)
    const draw = () => {
      paint($<HTMLCanvasElement>('.r-night'), b.width, b.height, hole, false)
      if (k.phase === 'end') sky(true)
    }
    // the first time, the page is shown before the sand is worked out
    if (first) (first = false), ctx.later(0, draw)
    else draw()
  }
  const sky = (force = false) => {
    const day = k.phase === 'end'
    const c = $<HTMLCanvasElement>('.r-dawn')
    if (day && (force || !c.dataset.for || c.dataset.for !== dims)) {
      paint(c, stage.clientWidth, stage.clientHeight, hole, true)
      c.dataset.for = dims
    }
    stage.classList.toggle('is-day', day)
  }
  let raf = 0
  let then = performance.now()
  let wet = 0
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.06, (now - then) / 1000)
    then = now
    if (document.hidden || window.scrollY > innerHeight * 1.2) return
    wet += (raining - wet) * Math.min(1, dt * 0.8)
    gust *= 1 - Math.min(1, dt * 2)
    if (!reduced || raining) sand.draw(k.phase === 'gone' ? 0 : reduced ? dt * 0.3 : dt, wet, gust)
  }
  const ro = new ResizeObserver(lay)
  ro.observe(stage)
  lay()

  // ---- first time, or after a change of language
  phase(k.phase)
  if (k.at >= DIRT) {
    sand.heave(true)
    if (reduced) sand.draw(0, 0, 0)
  }
  if (k.at < 0) say(k.first)
  else if (k.phase === 'wait') ctx.later(900, arrive)
  else if (k.phase === 'up' || k.phase === 'sand') {
    obj.innerHTML = `${svg(art(id())[0])}<span></span>`
    land()
  } else if (k.phase === 'hold') {
    const was = k.side
    inHand()
    k.side = was
    side(false)
    say(k.say)
    if (k.dot) label(false)
  } else if (k.phase === 'tag') {
    faces(id())
    label(!!k.rows[k.at]?.wrong)
  } else if (k.phase === 'choose') choose()
  else if (k.phase === 'over') above(k.over!)
  else if (k.phase === 'gone' || k.phase === 'back') ctx.later(1200, again)
  else if (k.phase === 'blue') k.dropped === 'gold' ? again() : second()
  else if (k.phase === 'end') close(true)
  tarp()
  void ctx.entered.then(() => {
    then = performance.now()
    raf = requestAnimationFrame(tick)
    if (k.at < 0) next()
  })
  if (import.meta.env.DEV) (window as unknown as { __1437: unknown }).__1437 = { k, spots, odd }
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    cancelAnimationFrame(anim)
    ro.disconnect()
  })
}

export function view() {
  setHere(
    x('Things fall up out of the hole. Catch each one, find what is different from our world and stick the red dot there.', 'As coisas caem para cima, para fora do buraco. Pegue cada uma, ache o que é diferente do nosso mundo e cole a bolinha vermelha ali.'),
    x('Drag sideways, press Turn over or use the left and right arrows to see the other side. Tab goes through the places that can be marked.', 'Arraste para o lado, aperte Virar ou use as setas para ver o outro lado. A tecla Tab passa pelos lugares que dá para marcar.'),
    x('Some things have nothing different: press Same as ours.', 'Algumas não têm nada de diferente: aperte Igual às nossas.'),
  )
  const k = start()
  return scpPage({
    id: '1437',
    body: (L) => `<section class="r" tabindex="-1" aria-label="SCP-1437"><canvas class="r-night" aria-hidden="true"></canvas><canvas class="r-dawn" aria-hidden="true"></canvas><canvas class="r-grain" aria-hidden="true"></canvas>
      <div class="r-hole" aria-hidden="true"></div>
      <div class="r-sign"><h1>SCP-1437</h1><p>${T.sign[L]}</p></div>
      <button type="button" class="r-obj" hidden></button>
      <div class="r-tarp"><h2 class="sr-only">${T.tarp[L]}</h2><ol></ol></div>
      <div class="r-hand"><div class="r-card"></div><div class="r-tag" aria-live="polite"></div></div>
      <p class="r-say" role="status"></p><p class="r-side sr-only" role="status"></p>
      <div class="r-acts"></div>
      <div class="r-end"></div><i class="r-aim" aria-hidden="true"></i></section>`,
    mount: (ctx) => mount(ctx, k),
    file: {
      about: [
        x('A square hole in the desert, three metres on each side, with no bottom that anybody has found. Seen from the side it does not exist: whoever dug beside it only met solid rock.', 'Um buraco quadrado no deserto, com três metros de lado e sem fundo conhecido. Pelo lado ele não existe: quem cavou ao redor só achou rocha maciça.'),
        x('From time to time something comes up out of it, fast. The first thing was a coin. After it came maps of countries we do not have, photographs of cities that grew differently, and gold with requests on slips of paper.', 'De vez em quando alguma coisa sobe lá de dentro, e depressa. A primeira foi uma moeda. Depois vieram mapas de países que não temos, fotos de cidades que cresceram de outro jeito e ouro com pedidos em pedaços de papel.'),
        x('Some of the papers are files about the hole itself, written by other Foundations. One sells tickets, one runs auctions, one keeps everything for its masters. They came in the hands of people sent from over there, and none of them arrived alive. It seems that nothing living gets across.', 'Alguns papéis são fichas do próprio buraco, escritas por outras Fundações. Uma vende ingresso, outra faz leilão, outra entrega tudo aos seus mestres. Vieram nas mãos de pessoas mandadas de lá, e nenhuma chegou com vida. Ao que tudo indica, nada vivo consegue atravessar.'),
      ],
      contain: [
        x('An electric fence two metres high, and patrols of three people day and night. Whoever gets in is questioned and has the memory removed.', 'Uma cerca elétrica de dois metros e patrulhas de três pessoas, dia e noite. Quem entra é interrogado e perde a memória do que viu.'),
        x('Whatever comes up is tested before anybody keeps it. Dropping anything in, for any reason, is forbidden.', 'O que sobe passa por testes antes de ser guardado. Jogar qualquer coisa lá dentro, por qualquer motivo, é proibido.'),
      ],
    },
    ours: x('The night cataloguer, the labels, most of the things on the tarp, the report and everything that comes back are ours. The hole, the coin, the map, the earth and stones, the coral city, the gold, the five-sided ball, the coloured cube, the blue sun, the long fingers and the other Foundations are in the file; the value written on the coin is ours.', 'Quem cataloga à noite, as etiquetas, a maior parte das coisas da lona, o relatório e tudo o que volta são nossos. O buraco, a moeda, o mapa, a terra com pedras, a cidade de coral, o ouro, a bola de cinco lados, o cubo colorido, o sol azul, os dedos compridos e as outras Fundações estão na ficha; o valor escrito na moeda é nosso.'),
    warn: x('The original mentions deaths.', 'O original menciona mortes.'),
  })
}
