// Y12. The intake desk (/shift/day): the day beside the night shift. Five boxes in about three minutes: look at the box, look at its paper,
// and keep it, ask for another paper or send it back. Each of the first four days adds one thing to check. Nothing is judged on the spot and
// nobody can lose: what was let in wrong moves on the shelf the same day, and is told in the note of the next morning. From the second day on
// SCP-3925 turns up at five o'clock. It all stays in this browser (the notes "shift.…" never go with the account, src/data/join.ts).
import './intake.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { hush, note, playUi, scratchSound, stampSound, tick } from '../../audio/sound'
import { bay, crateArt, driver, onShelf, scribble, SEEN, things, wallClock } from './art'
import { DAYS, ITEMS, MARK, RULES, T, tell, type Act, type Fault, type Job, type Mark, type Rule, type Slip } from './text'

const HERE = [
  tr('Five boxes come in one day. Compare each box with its paper and choose what to do with it.', 'Chegam cinco caixas por dia. Compare cada caixa com o papel dela e escolha o que fazer.'),
  tr('Touch a line of the list on the left to see that part of the box and of the paper side by side.', 'Toque numa linha da lista da esquerda para ver aquela parte da caixa e do papel lado a lado.'),
  tr('Nobody tells you at once if you were right. The note of the next day tells what happened.', 'Ninguém diz na hora se você acertou. O bilhete do dia seguinte conta o que aconteceu.'),
  tr('There is no clock running and no way to lose.', 'Não há relógio correndo nem jeito de perder.'),
  tr('Keys: 1 keeps the box, 2 asks for another paper, 3 sends it back, and W opens the little window.', 'Teclas: 1 guarda a caixa, 2 pede outro papel, 3 devolve e W abre a janelinha.'),
]
const TIMES = ['09:10', '10:35', '12:20', '14:45', '16:30']
const rand = (seed: number) => { let a = seed * 7919 + 17; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 } }
const shuffle = <A,>(l: A[], r: () => number): A[] => l.map((v) => [r(), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1])
/** The first four days are written; the others are drawn from the same boxes, always the same for the same day. */
export function dayOf(d: number): Job[] {
  if (DAYS[d]) return DAYS[d]
  const r = rand(d), ids = shuffle(Object.keys(ITEMS), r), loose = ids.filter((n) => !ITEMS[n].fixed), fixed = ids.filter((n) => ITEMS[n].fixed)
  const wrong = shuffle<Fault>(['num', 'sign', 'seal', 'inside', 'mark', 'place'], r).slice(0, r() < 0.5 ? 2 : 3)
  const out: Job[] = wrong.map((f) => {
    const n = f === 'place' ? fixed[0] : loose.splice(loose.findIndex((i) => f !== 'mark' || ITEMS[i].marks), 1)[0]
    return { n, f, other: f === 'num' || f === 'inside' ? loose.pop() : undefined }
  })
  while (out.length < 5) out.push({ n: loose.shift()!, f: null })
  return shuffle(out, r)
}

export function intakeView(): View {
  setHere(...HERE)
  return room('ik', tr(T.en.h, T['pt-BR'].h), (main, L, leave) => {
    const t = T[L], calm = reducedMotion(), fillIn = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k: string) => String(o[k] ?? ''))
    let timers: number[] = [], alive = true
    const after = (ms: number, f: () => void) => void timers.push(window.setTimeout(() => alive && f(), calm ? Math.min(ms, 60) : ms))
    leave(() => { alive = false; timers.forEach(clearTimeout); timers = [] })
    const only = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('day')) : 0
    let day = 0, jobs: Job[] = [], i = 0, sent: { a: Act; f: Fault | null }[] = [], asked = 0, busy = false, paper: { num: string; signed: boolean } = { num: '', signed: true }, open = false, odd = false, fresh = false
    const $ = <E extends Element = HTMLElement>(s: string) => main.querySelector<E>(s)!
    main.innerHTML = `<header class="ik-h"><h1>${t.h}</h1><p><span class="ik-d"></span><b class="ik-ck">09:00</b></p></header>
      <section class="ik-b">${bay()}<div class="ik-who">${driver()}</div><div class="ik-bx"></div></section>
      <section class="ik-k"><div class="ik-r"></div><div class="ik-m"><p class="ik-n"></p><p class="ik-s" aria-live="polite" tabindex="-1"></p><div class="ik-a"></div><p class="ik-how"></p></div><div class="ik-p"></div></section><p class="fine">${t.made} ${t.again}</p>`
    const say = (who: string, line: string) => { $('.ik-n').textContent = who; $('.ik-s').textContent = line }
    const clock = (s: string) => { $('.ik-ck').textContent = s; $('.ik-clock').innerHTML = wallClock(s) }
    /** Between one box and the next the buttons rest, and look like it. */
    const hold = (on: boolean) => { busy = on; main.classList.toggle('is-busy', on) }
    const mode = (m: string) => { main.dataset.mode = m }
    const marks = (j: Job): Mark[] => { const m = ITEMS[j.n].marks ?? []; return j.f === 'mark' ? m.slice(0, -1) : m }
    const rules = () => RULES.filter((r) => r.from <= day)
    const low = (s: string) => s[0].toLowerCase() + s.slice(1)

    // ---- the box and its paper
    const drawBox = () => {
      const j = jobs[i], seen = j.f === 'inside' ? j.other! : j.n
      $('.ik-bx').innerHTML = `<div class="ik-bo">${crateArt({ n: j.n, box: ITEMS[j.n].box, cut: j.f === 'seal', marks: marks(j).map((m) => [m, MARK[m][L]]), seen: SEEN[seen]() })}<button type="button" class="ik-w" aria-label="${t.win}"></button></div>`
    }
    const drawPaper = () => {
      const j = jobs[i], it = ITEMS[j.n]
      $('.ik-p').innerHTML = `<div class="ik-pa"><h2>${t.paper}</h2><dl><div data-part="num"><dt>${t.num}</dt><dd class="is-n">SCP-${paper.num}</dd></div><div data-part="inside"><dt>${t.what}</dt><dd>${esc(it.what[L])}</dd></div><div data-part="mark"><dt>${t.file}</dt><dd>${esc(it.file[L])}</dd></div><div class="ik-sg" data-part="sign"><dt>${t.sign}</dt><dd>${paper.signed ? scribble(j.n) : ''}<span class="sr-only">${paper.signed ? t.f.signY : t.f.signN}</span></dd></div></dl></div>`
    }
    const drawRules = () => {
      $('.ik-r').innerHTML = `<div class="ik-ru"><h2>${t.rules}</h2><ul>${rules().map((r) => `<li><button type="button" data-rule="${r.k}"><b>${r.name[L]}</b>${r.from === day && day ? `<i>${t.fresh}</i>` : ''}<span>${r.say[L]}</span></button></li>`).join('')}</ul></div>`
    }
    /** Puts the two sides next to each other. It says what is there, and leaves the answer to whoever is at the desk. */
    const look = (k: Rule) => {
      const j = jobs[i], it = ITEMS[j.n], f = t.f
      if (k === 'inside' && !open) slide()
      say('', k === 'num' ? fillIn(f.num, { a: j.n, b: paper.num }) : k === 'sign' ? (paper.signed ? f.signY : f.signN) : k === 'seal' ? (j.f === 'seal' ? f.sealN : f.sealY)
        : k === 'inside' ? fillIn(f.inside, { a: low(ITEMS[j.f === 'inside' ? j.other! : j.n].what[L]), b: low(it.what[L]) }) : k === 'mark' ? fillIn(f.mark, { a: marks(j).map((m) => MARK[m][L]).join(', ') || f.none, b: it.file[L] }) : fillIn(f.place, { b: it.file[L] }))
      main.querySelectorAll('.is-look').forEach((e) => e.classList.remove('is-look'))
      main.querySelectorAll(`[data-part="${k === 'place' ? 'mark' : k}"], [data-rule="${k}"]`).forEach((e) => e.classList.add('is-look'))
      tick(1.2)
    }
    const slide = () => {
      open = !open
      $('.ik-bo').classList.toggle('is-open', open)
      $('.ik-w').setAttribute('aria-label', open ? t.winx : t.win)
      hush({ f: 700, to: 1500, q: 0.8, type: 'bandpass', dur: 0.2, attack: 0.02, vol: 0.06 })
      note({ f: 220, to: 180, type: 'triangle', dur: 0.08, at: 0.16, vol: 0.05 })
    }

    /** The truck empties as the boxes come out, and what is sent back goes in again. */
    const load = (out: number) => { const n = 4 - out + sent.filter((s) => s.a === 'back').length; [2, 3, 1, 0].reverse().forEach((k, at) => main.querySelectorAll<SVGElement>('.ik-load > g')[k]?.setAttribute('visibility', at < n ? 'visible' : 'hidden')) }

    // ---- the day
    const arrive = () => {
      const j = jobs[i], it = ITEMS[j.n]
      paper = { num: j.f === 'num' ? j.other! : j.n, signed: j.f !== 'sign' }
      open = false
      fresh = false
      mode('box')
      clock(TIMES[i])
      load(i)
      drawBox()
      drawPaper()
      const b = $('.ik-bx')
      b.className = 'ik-bx is-in'
      note({ f: 96, to: 58, type: 'sine', dur: 0.24, attack: 0.004, vol: 0.14, at: calm ? 0 : 0.42 })
      say(t.driver, j.f === 'seal' ? t.tape : it.say ? it.say[L] : t.ways[i])
      // the same three buttons all day: whoever plays with the keyboard stays on them
      if (!main.querySelector('[data-act]')) $('.ik-a').innerHTML = `<button type="button" data-act="keep">${t.keep}</button><button type="button" data-act="ask">${t.ask}</button><button type="button" data-act="back">${t.back}</button>`
      $('.ik-how').textContent = t.how
      hold(true)
      after(620, () => { hold(false); b.classList.remove('is-in') })
    }
    const done = (a: Act) => {
      const j = jobs[i], way = a === 'back' ? 'back' : 'keep'
      sent.push({ a, f: j.f })
      hold(true)
      if (way === 'keep') {
        const at = sent.filter((s) => s.a !== 'back').length - 1, bad = j.f !== null && a === 'keep'
        after(520, () => $('.ik-kept').insertAdjacentHTML('beforeend', onShelf(at, ITEMS[j.n].box, bad)))
        odd ||= bad
      }
      $('.ik-bx').className = `ik-bx is-${way}`
      hush({ f: 500, to: 240, q: 0.6, type: 'lowpass', dur: 0.5, attack: 0.04, vol: 0.07 })
      // whatever should not be there starts to move the same day
      const moved = odd && way === 'keep' && j.f === null || odd && way === 'back'
      say('', moved ? t.soon[i % 2] : way === 'keep' ? t.kept : t.gone)
      if (moved) odd = false
      after(moved ? 2100 : 1050, () => {
        hold(false)
        i++
        if (i < jobs.length) arrive()
        else close()
      })
    }
    const act = (a: Act) => {
      if (busy || main.dataset.mode !== 'box') return
      const j = jobs[i]
      main.querySelectorAll('.is-look').forEach((e) => e.classList.remove('is-look'))
      if (a !== 'ask') { stampSound(); return done(fresh && a === 'keep' ? 'ask' : a) }
      playUi('click')
      asked++
      if (fresh || (j.f !== 'num' && j.f !== 'sign')) return say(t.driver, t.same)
      // the right sheet: from here on the box is as good as any other
      hold(true)
      fresh = true
      $('.ik-pa').classList.add('is-off')
      scratchSound()
      after(420, () => {
        paper = { num: j.n, signed: true }
        drawPaper()
        $('.ik-pa').classList.add('is-new')
        say(t.driver, j.f === 'num' ? t.fresh2 : t.signed)
        hold(false)
      })
    }
    const close = () => {
      const slips: Slip[] = jobs.map((j, k) => ({ n: j.n, f: j.f, o: j.other, a: (sent[k].a === 'back' ? 'back' : 'keep') as 'keep' | 'back', done: sent[k].a === 'ask' })).filter((s) => !s.done && (s.a === 'keep' ? s.f !== null : s.f === null || s.f === 'num' || s.f === 'sign')).map(({ n, f, o, a }) => ({ n, f, o, a }))
      setNote('shift.slips', slips)
      setNote('shift.day', day + 1)
      mode('end')
      clock('17:00')
      load(4)
      $('.ik-bx').innerHTML = things()
      $('.ik-bx').className = 'ik-bx'
      const form = day > 0 && getNote('shift.form', 0) >= 0
      $('.ik-r').innerHTML = ''
      $('.ik-p').innerHTML = `<div class="ik-pa is-list"><h2>${t.end}</h2><ol>${jobs.map((j, k) => `<li><span>${TIMES[k]}</span><b>SCP-${j.n}</b><i>${t.row[sent[k].a]}</i></li>`).join('')}</ol><p>${t.wait}</p></div>`
      if (!form) return leaveRow('', '')
      const was = getNote('shift.form', 0)
      say(t.form, was ? '' : t.fsay)
      $('.ik-a').innerHTML = ''
      $('.ik-how').textContent = ''
      ask(was)
    }
    /** What to do after five. */
    const leaveRow = (who: string, line: string, more = '') => {
      mode('end')
      say(who, line)
      $('.ik-a').innerHTML = `${more}<button type="button" data-next>${t.next}</button><a href="/shift">${t.night}</a><a href="/rooms">${t.all}</a>`
      $('.ik-how').textContent = ''
      $('.ik-s').focus({ preventScroll: true })
    }

    // ---- SCP-3925: it asks about this day, longer each time it comes back
    const ask = (was: number) => {
      const r = rand(day * 31 + was), q = t.q, pick = (good: string, from: string[], k: string) => ({ k, good, all: shuffle([good, ...shuffle([...new Set(from)].filter((v) => v !== good), r).slice(0, 3)], r) })
      const nums = ['0', '1', '2', '3', '4', '5'], kept = sent.filter((s) => s.a !== 'back').length, a = 1 + Math.floor(r() * 3), b = 1 + Math.floor(r() * 4), every = Object.values(ITEMS).map((v) => v.what[L])
      const all = [pick(String(kept), nums, q.kept), pick(ITEMS[jobs[a].n].what[L], every, fillIn(q.third, { n: a + 1 })), pick(t.caps[1], t.caps, q.cap), pick(TIMES[b], TIMES, fillIn(q.time, { n: b + 1 })), pick(`SCP-${jobs[0].n}`, jobs.map((j) => `SCP-${j.n}`), q.first), pick(asked > 5 ? '5+' : String(asked), asked > 5 ? [...nums, '5+'] : nums, q.ask)]
      const list = all.slice(0, Math.min(all.length, 3 + was * 2))
      $('.ik-r').innerHTML = `<form class="ik-f"><h2>${t.ftitle}</h2>${list.map((x, k) => `<fieldset><legend>${k + 1}. ${esc(x.k)}</legend>${x.all.map((v) => `<label><input type="radio" name="q${k}" value="${esc(v)}" required /><span>${esc(v)}</span></label>`).join('')}</fieldset>`).join('')}<p class="ik-fe">${fillIn(t.fend, { y: new Date().getFullYear() })}</p><div><button>${t.fgo}</button><button type="button" data-leave>${t.fleave}</button></div><small>${t.privacy}</small></form>`
      mode('form')
      $('.ik-s').focus({ preventScroll: true })
      const f = $<HTMLFormElement>('.ik-f')
      const over = (n: number, line: string) => {
        setNote('shift.form', n)
        f.classList.add('is-gone')
        hush({ f: 1800, to: 300, q: 0.7, type: 'bandpass', dur: 0.5, attack: 0.05, vol: 0.06 })
        after(500, () => { $('.ik-r').innerHTML = n < 0 ? `<div class="ik-ru is-what"><p>${t.fwhat}</p><a href="/file/3925">${t.fread}</a></div>` : ''; leaveRow('', line) })
      }
      f.addEventListener('submit', (e) => {
        e.preventDefault()
        const d = new FormData(f), good = list.every((x, k) => d.get(`q${k}`) === x.good)
        over(good ? -1 : was + 1, good ? t.fok : t.fno)
      })
      f.querySelector('[data-leave]')!.addEventListener('click', () => over(was + 1, t.fleft))
    }

    const morning = () => {
      day = only > 0 ? only - 1 : getNote('shift.day', 0)
      jobs = dayOf(day)
      i = 0
      sent = []
      asked = 0
      odd = false
      const old = getNote<Slip[]>('shift.slips', []).filter((s) => ITEMS[s.n]), form = getNote('shift.form', 0)
      mode('note')
      clock('09:00')
      load(0)
      $('.ik-d').textContent = t.day.replace('{n}', String(day + 1))
      $('.ik-kept').innerHTML = ''
      $('.ik-bx').innerHTML = things()
      $('.ik-bx').className = 'ik-bx'
      $('.ik-p').innerHTML = ''
      drawRules()
      const lines = !day ? [t.first] : [...(old.length ? old.map((s) => tell(s, L)) : [t.calm]), ...(form > 0 ? [t.fback] : [])]
      $('.ik-p').innerHTML = `<div class="ik-no"><h2>${t.note}</h2>${lines.map((s) => `<p>${esc(s)}</p>`).join('')}<p class="is-by">${t.by[day % 4]}</p></div>`
      say('', '')
      $('.ik-a').innerHTML = `<button type="button" data-begin>${t.begin}</button>`
      $('.ik-how').textContent = ''
    }
    main.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('button')
      if (!b) return
      if (b.dataset.act) act(b.dataset.act as Act)
      else if (b.dataset.rule) { if (main.dataset.mode === 'box' && !busy) look(b.dataset.rule as Rule) }
      else if (b.classList.contains('ik-w')) { slide(); if (open && day) look('inside') }
      else if (b.dataset.begin !== undefined) { playUi('open'); arrive(); $('.ik-s').focus({ preventScroll: true }) }
      else if (b.dataset.next !== undefined) { playUi('click'); morning(); scrollTo({ top: 0, behavior: 'instant' }); $<HTMLElement>('[data-begin]').focus({ preventScroll: true }) }
    })
    const keys = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || main.dataset.mode !== 'box' || document.querySelector('.mn-p:not([hidden]), dialog[open]') || (e.target as Element).closest?.('input, textarea, select')) return
      const a = ({ 1: 'keep', 2: 'ask', 3: 'back' } as Record<string, Act>)[e.key]
      if (a) act(a)
      else if (e.key.toLowerCase() === 'w' && !busy) look('inside')
    }
    document.addEventListener('keydown', keys)
    leave(() => document.removeEventListener('keydown', keys))
    morning()
  })
}
