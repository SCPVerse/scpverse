// The case desk, second version (#/daily since 26/12/2026; #/prova/caso still opens it). Something got out tonight. The envelope brings one thing it
// left behind, and for as long as nobody says what it is, it goes on leaving more. The visitor phones a team with the name of a
// file; whoever knows none asks for the round, six short files to hold against what is on the desk. The night ends with the
// fact behind each piece. Cases in pvcaso-cases.ts, files in pvcaso-cards.ts, drawings in pvcaso-art.ts.
// ?night=3 opens one case by its place in the list (tests).
import './pvcaso.css'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { cover } from '../../ui/cover'
import { reducedMotion } from '../../ui/calm'
import { getNote, setNote } from '../../store'
import { work } from '../../ui/together'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { hrefOf, loadFiles, type FileRow, type Files } from '../../data/files'
import { nameIn, shelf } from '../../data/cases'
import { copyText, dayKey, dayText, hash } from '../../data/cases-day'
import { yuleNow } from '../../data/yule'
import { hush, note, scratchSound, stampSound, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { CASES } from './pvcaso-cases'
import { CARDS } from './pvcaso-cards'
import { art } from './pvcaso-art'
import { dial, envelope, nightOf, phone, roundOf, T, thumb, van, wrongFor } from './pvcaso-kit'
import type { Case, Clue } from './pvcaso-types'

const HERE = [
  tr('Something got out of its cell tonight. Find out what, from the things it leaves behind.', 'Alguma coisa saiu da cela esta noite. Descubra o que foi, pelo que ela deixa para trás.'),
  tr('Tap a piece on the desk to put it under the lamp. Tapes can be played, and some things have to be seen with the loupe.', 'Toque num vestígio da mesa para pôr debaixo da luz. As fitas tocam, e algumas coisas só se veem com a lupa.'),
  tr('You may phone at any time with a number or a name. There are two teams, and each goes out once.', 'Você pode telefonar a qualquer hora, com um número ou um nome. São duas equipes, e cada uma sai uma vez só.'),
  tr('If you do not know any SCP, open the six suspects: a short file on each, which gains a line with every piece that arrives. You can cross out the ones that do not fit.', 'Se não conhece nenhum SCP, abra os seis suspeitos: uma ficha curta de cada um, que ganha uma linha a cada vestígio que chega. Dá para riscar as que não combinam.'),
  tr('While you wait another piece arrives, and the thing stays loose a little longer.', 'Enquanto você espera, chega outro vestígio, e a coisa fica solta mais um pouco.'),
]
/** One night: how many pieces are on the desk, which files went out with a team, which cells were crossed out. */
interface Night { n: number; tried: string[]; off: string[]; list: boolean; end?: 'won' | 'lost' }
const fresh = (): Night => ({ n: 0, tried: [], off: [], list: false })
const TEAMS = 2

export const view = (): View => {
  setHere(...HERE)
  const hold = { key: '' }
  return room('pv-caso', tr('The case desk', 'Mesa do caso'), (main, L, end) => {
    let gone = false
    end(() => (gone = true))
    main.innerHTML = `<p class="cs-load">${T[L].load}</p>`
    loadFiles().then((d) => !gone && desk(main, L, end, d, hold)).catch((e) => { console.error(e); if (!gone) main.innerHTML = `<p class="cs-load">${T[L].fail}</p>` })
  })
}

function desk(main: HTMLElement, L: Lang, end: (f: () => void) => void, d: Files, hold: { key: string }): void {
  const t = T[L]
  const all = shelf(d)
  const today = dayKey(yuleNow())
  const pickN = new URLSearchParams(location.search).get('night')
  const caseAt = (k: string): Case => (pickN ? CASES[Number(pickN) % CASES.length] : /^\d{4}-/.test(k) ? nightOf(CASES, k) : CASES[hash(k) % CASES.length])
  const nights = () => getNote<Record<string, Night>>('caso.nights', {})
  let key = hold.key || (pickN ? `n${pickN}` : today)
  hold.key = key
  let c = caseAt(key)
  let s: Night = { ...fresh(), ...nights()[key] }
  /** Which piece is under the lamp, which cell of the round is up, whether the phone is off the hook. */
  let at = Math.max(0, s.n - 1)
  let cell = 0
  let open: 'list' | 'phone' | null = null
  let said = ''
  /** The suspect whose button was pressed once: the second press sends the team. */
  let sure = ''
  let pick: FileRow | null = null
  let opts: FileRow[] = []
  let on = -1
  const save = () => setNote('caso.nights', { [today]: nights()[today] ?? fresh(), [key]: s })
  const file = (id: string) => d.byId.get(id)!
  /** Tonight's case goes once into the visitor's record, solved or not. The corridor stops announcing the envelope. */
  const log = () => {
    if (key !== today) return
    const l = getNote<Record<string, number>>('daily.log', {})
    if (today in l) return
    l[today] = s.end === 'won' ? s.n : 0
    setNote('daily.log', l)
    setNote('rec.daily.best', Object.values(l).filter(Boolean).length)
    if (s.end === 'won') work('case')
  }
  const title = () => (/^\d{4}-/.test(key) ? put(t.day, { d: dayText(key, L) }) : t.free)
  const clue = () => c.clues[at] as Clue
  const hour = () => c.clues[Math.max(0, s.n - 1)].at
  const left = () => TEAMS - s.tried.length

  main.innerHTML = '<div class="cs"></div><p class="sr-only" aria-live="polite"></p>'
  const box = main.querySelector<HTMLElement>('.cs')!
  const live = main.querySelector<HTMLElement>(':scope > .sr-only')!
  const q = <E extends HTMLElement = HTMLElement>(sel: string) => box.querySelector<E>(sel)!

  // ---------------------------------------------------------------- the tape
  let tape: { stop(): void } | null = null
  const hushTape = () => { tape?.stop(); tape = null }
  end(hushTape)
  function playTape(k: Extract<Clue, { kind: 'tape' }>): void {
    hushTape()
    const offs = k.sound.map(([name, sec, vol]) => sfx(name, { at: sec, vol }))
    const last = Math.max(...k.sound.map((x) => x[1] + 1.6), ...k.lines.map((x) => x[0] + 1.4))
    hush({ f: 5200, q: 0.4, dur: last, vol: 0.025 })
    const el = q('.cs-tp')
    el.classList.add('is-on')
    el.querySelectorAll('.cs-ln').forEach((l) => l.classList.remove('is-said'))
    const ids = k.lines.map(([sec], i) => window.setTimeout(() => el.querySelectorAll('.cs-ln')[i]?.classList.add('is-said'), sec * 1000))
    const b = el.querySelector<HTMLButtonElement>('[data-play]')!
    b.textContent = t.stop
    const finish = () => { el.classList.remove('is-on'); el.classList.add('is-heard'); el.querySelectorAll('.cs-ln').forEach((l) => l.classList.add('is-said')); b.textContent = t.again; tape = null }
    ids.push(window.setTimeout(finish, last * 1000))
    tape = { stop: () => { offs.forEach((f) => f()); ids.forEach(clearTimeout); if (el.isConnected) finish() } }
  }

  // ---------------------------------------------------------------- what is under the lamp
  const look = (k: Clue): string => {
    const tag = `<p class="cs-tag"><b>${k.at}</b> ${esc(k.tag[L])}</p>`
    if (k.kind === 'tape') return `<div class="cs-tp">${tag}<div class="cs-rec" aria-hidden="true"><i></i><i></i></div><button type="button" class="cs-b is-main" data-play>${t.play}</button><ol>${k.lines.map(([, x]) => `<li class="cs-ln">${esc(x[L])}</li>`).join('')}</ol></div>`
    if (k.kind === 'paper') return `<div class="cs-pp">${tag}<h2>${esc(k.head[L])}</h2><dl>${k.rows.map(([a, b]) => `<div><dt>${esc(a[L])}</dt><dd>${esc(b[L])}</dd></div>`).join('')}</dl>${k.hand ? `<p class="cs-hand">${esc(k.hand[L])}</p>` : ''}</div>`
    if (k.kind === 'bag') return `<div class="cs-bg">${tag}<div class="cs-in">${k.items.map((i, n) => `<button type="button" class="cs-it" data-it="${n}" aria-describedby="cs-say">${art(i.art)}<span class="sr-only">${esc(i.say[L])}</span></button>`).join('')}</div><p class="cs-say" id="cs-say">${matchMedia('(pointer: coarse)').matches ? (k.items.length > 1 ? t.tapHint : t.tapOne) : t.loupeHint}</p></div>`
    if (k.kind === 'say') return `<div class="cs-st">${tag}<p class="cs-who">${esc(k.who[L])}</p><blockquote>${esc(k.text[L])}</blockquote></div>`
    return `<figure class="cs-pt">${tag}<div class="cs-pic" role="img" aria-label="${esc(k.alt[L])}">${art(k.art)}</div><figcaption>${esc(k.note[L])}</figcaption></figure>`
  }
  const yard = () => `<div class="cs-yard" role="img" aria-label="${t.vans[s.tried.length]}">${Array.from({ length: TEAMS }, (_, i) => `<span class="cs-van${i >= left() ? ' is-gone' : ''}">${van}</span>`).join('')}</div>`
  const pieces = () => `<ol class="cs-ps">${c.clues.slice(0, s.n).map((k, i) => `<li><button type="button" class="cs-p" data-at="${i}" aria-pressed="${i === at}">${thumb(k.kind)}<b>${k.at}</b><span class="sr-only"> ${esc(k.tag[L])}</span></button></li>`).join('')}</ol>`

  const cards = () => {
    const ids = roundOf(c)
    const f = file(ids[cell])
    const no = s.off.includes(f.id)
    const card = CARDS[f.id]
    return `<div class="cs-cl"><h2>${t.round}</h2><div class="cs-tabs" role="group" aria-label="${t.round}">${ids.map((id, i) => `<button type="button" data-cell="${i}" aria-pressed="${i === cell}" class="${s.off.includes(id) ? 'is-off' : ''}">${id}${s.off.includes(id) ? `<span class="sr-only"> (${t.struck})</span>` : ''}</button>`).join('')}</div>
      <article class="cs-cd${no ? ' is-off' : ''}"><h3>${put(t.card, { id: f.id })}<span>${esc(nameIn(f, L))}</span></h3><ul>${card.facts.slice(0, s.n).map((x) => `<li>${esc(x[L])}</li>`).join('')}</ul>${s.n < card.facts.length ? `<p class="cs-mo">${t.moreL}</p>` : ''}</article>
      <div class="cs-cb"><button type="button" class="cs-b" data-off>${no ? t.unstrike : t.strike}</button><button type="button" class="cs-b is-main" data-this ${s.tried.includes(f.id) ? 'disabled' : ''}>${sure === f.id ? t.sure : t.pick}</button></div><button type="button" class="cs-x" data-shut>${t.close}</button></div>`
  }
  const caller = () => `<form class="cs-fm" autocomplete="off"><label for="cs-i">${t.label}</label>${s.tried.length ? '' : `<p class="cs-rl">${t.note}</p>`}<ul class="cs-ls" id="cs-ls" role="listbox" aria-label="${t.label}" hidden></ul><input id="cs-i" type="text" role="combobox" aria-expanded="false" aria-controls="cs-ls" aria-autocomplete="list" placeholder="${t.ph}" enterkeyhint="send" spellcheck="false"><p class="cs-er" role="status"></p><button type="submit" class="cs-b is-main">${t.send}</button><button type="button" class="cs-x" data-shut>${t.close.length ? (L === 'en' ? 'Hang up' : 'Desligar') : ''}</button></form>`
  const side = () => {
    if (open === 'list') return cards()
    if (open === 'phone') return caller()
    return `<div class="cs-ho">${said ? `<div class="cs-bk"><p class="cs-gd">${t.back}</p><p>${esc(said)}</p></div>` : `<div class="cs-nt is-rule${s.n > 1 ? ' is-old' : ''}"><p>${t.note}</p><button type="button" class="cs-big" data-list>${t.noteB}</button><button type="button" class="cs-sml" data-list>${t.noteS}</button></div>`}${yard()}
      <div class="cs-act"><button type="button" class="cs-ph" data-phone>${phone}<span>${t.phone}</span></button><button type="button" class="cs-b" data-list>${t.round}</button>${s.n < c.clues.length ? `<button type="button" class="cs-b" data-wait>${t.wait}</button>` : `<p class="cs-no">${t.none}</p>`}</div></div>`
  }

  const paintLamp = () => {
    hushTape()
    q('.cs-lamp').innerHTML = `<div class="cs-lk">${look(clue())}</div>`
  }
  const paintSide = () => {
    const el = q('.cs-side')
    el.innerHTML = side()
    el.dataset.open = open ?? ''
    box.dataset.open = open ?? ''
  }
  const paint = () => {
    hushTape()
    box.className = `cs${s.end ? ' is-end' : s.n ? ' is-go' : ' is-shut'}`
    if (s.end) return finale()
    if (!s.n) {
      box.dataset.open = ''
      box.innerHTML = `<h1>${t.h}</h1><div class="cs-start"><button type="button" class="cs-eb" data-seal aria-label="${t.seal}">${envelope(title(), false)}</button><div class="cs-nt is-call"><p class="cs-gd">${t.guard}</p><p>${esc(c.call[L])}</p><p class="cs-ru">${t.who1} ${t.rule}</p></div><button type="button" class="cs-b is-main" data-seal>${t.seal}</button></div>`
      return
    }
    box.innerHTML = `<header class="cs-hd"><h1>${t.h}</h1><p>${esc(c.place[L])}</p><p class="cs-ck">${hour()}</p></header>${pieces()}<section class="cs-lamp" aria-label="${t.out}"></section><aside class="cs-side"></aside>`
    paintLamp()
    paintSide()
  }

  // ---------------------------------------------------------------- the end
  function finale(): void {
    const met = getNote<string[]>('caso.seen', [])
    if (!met.includes(c.id)) setNote('caso.seen', [...met, c.id])
    const f = file(c.id)
    const won = s.end === 'won'
    const how = won ? (s.n < 3 ? c.ends.early : c.ends.late) : c.ends.missed
    const who = f.authors[0] === 'Unknown Author' ? t.byNone : f.authors.join(', ')
    const told = (k: Clue) => `<li><span class="cs-wt">${thumb(k.kind)}</span><div><b>${esc(k.tag[L])}</b><p>${esc(k.why[L])}</p>${k.kind === 'photo' ? `<div class="cs-pic" role="img" aria-label="${esc(k.alt[L])}">${art(k.art)}</div>` : ''}</div></li>`
    // the photograph is shown in any case: it is the reward of the night
    const seen = c.clues.filter((k, i) => i < s.n || k.kind === 'photo')
    const unseen = c.clues.filter((k) => !seen.includes(k))
    box.dataset.open = ''
    box.innerHTML = `<div class="cs-fin"><div class="cs-fc" aria-hidden="true"><div class="cs-ph2">${cover(f, true)}</div>${envelope(title(), true)}</div>
      <div class="cs-ft" role="group"><p class="cs-stp${won ? '' : ' is-lost'}">${won ? put(t.found, { t: hour() }) : t.lost}</p><h1>${put(t.it, { id: f.id, t: esc(nameIn(f, L)) })}</h1><p class="cs-how">${esc(how[L])}</p><a class="cs-b is-main" href="${hrefOf(f.id)}">${t.read}</a></div>
      <section class="cs-wh"><h2>${t.what}</h2><ol>${seen.map(told).join('')}</ol>${unseen.length ? `<details class="cs-un"><summary>${t.unseen}</summary><ol>${unseen.map(told).join('')}</ol></details>` : ''}<h2>${t.kept}</h2><p class="cs-kp">${esc(CARDS[c.id].keep[L])}</p></section>
      <div class="cs-go"><button type="button" class="cs-b" data-free>${t.more}</button>${key !== today && !pickN ? `<button type="button" class="cs-b" data-today>${t.today}</button>` : ''}<button type="button" class="cs-b" data-take>${t.copy}</button><p class="cs-cp" role="status"></p>${key === today ? `<p>${t.tomorrow}</p>` : ''}</div><p class="cs-cr">${put(t.ours, { id: f.id, a: esc(who) })}</p></div>`
  }

  // ---------------------------------------------------------------- what happens
  const land = () => {
    // the piece that arrives goes under the lamp by itself
    at = s.n - 1
    sfx(clue().kind === 'tape' ? 'fita-entra' : clue().kind === 'bag' ? 'tecido' : 'papel', { vol: 0.6 })
  }
  const arrive = () => {
    s.n++
    land()
    save()
    live.textContent = `${t.arrived} ${clue().at}. ${clue().tag[L]}`
  }
  const toLamp = () => {
    const l = q('.cs-lamp')
    l.classList.remove('is-new')
    void l.offsetWidth
    l.classList.add('is-new')
    l.tabIndex = -1
    l.focus({ preventScroll: true })
  }
  const help = stuck((n) => { if (s.n && !s.end && !open) { said = ''; const p = q('.cs-nt'); if (p) { p.className = 'cs-nt'; p.innerHTML = `<p>${t.tips[n]}</p>` } } }, { after: 60, times: 2, when: () => !s.end && s.n > 0 })
  end(help.stop)

  function send(f: FileRow): void {
    help.ok()
    s.tried.push(f.id)
    open = null
    pick = null
    sfx('telefone-poe', { vol: 0.5 })
    note({ f: 92, to: 58, type: 'sawtooth', dur: 1.1, vol: 0.05, at: 0.15 })
    if (f.id === c.id) {
      s.end = 'won'
      save()
      log()
      paint()
      scrollTo({ top: 0 })
      setTimeout(() => main.isConnected && stampSound(), reducedMotion() ? 0 : 700)
      return focusEnd(q('.cs-ft'))
    }
    said = wrongFor(c, f, L)
    if (!s.off.includes(f.id)) s.off.push(f.id)
    if (!left()) {
      s.end = 'lost'
      s.n = c.clues.length
      save()
      log()
      paint()
      const how = q('.cs-how')
      how.insertAdjacentHTML('beforebegin', `<p class="cs-last">${esc(said)}</p>`)
      scrollTo({ top: 0 })
      return focusEnd(q('.cs-ft'))
    }
    if (s.n < c.clues.length) arrive()
    else save()
    paint()
    toLamp()
    live.textContent = `${t.back}. ${said} ${t.vans[s.tried.length]}. ${t.arrived}`
  }
  const guess = () => {
    const i = q<HTMLInputElement>('#cs-i')
    const l = dial(all, d, i.value)
    const f = pick ?? opts[on] ?? (i.value.trim() && (l.length === 1 || Number(l[0]?.id) === Number(i.value.replace(/\D/g, '') || NaN)) ? l[0] : null)
    if (!f || s.tried.includes(f.id)) {
      q('.cs-er').textContent = f ? t.twice : i.value.trim() ? (opts.length ? '' : t.who) : t.blank
      if (!f && opts.length) mark(0)
      return
    }
    send(f)
  }
  const suggest = () => {
    const i = q<HTMLInputElement>('#cs-i')
    const ls = q('.cs-ls')
    opts = i.value.trim() ? dial(all, d, i.value).slice(0, 4) : []
    on = -1
    ls.innerHTML = opts.map((f, k) => `<li role="option" id="cs-o${k}" data-o="${k}" aria-selected="false"><b>${f.id}</b> ${esc(nameIn(f, L))}</li>`).join('')
    ls.hidden = !opts.length
    i.setAttribute('aria-expanded', String(!!opts.length))
    i.removeAttribute('aria-activedescendant')
  }
  const mark = (k: number) => {
    on = (k + opts.length) % opts.length
    box.querySelectorAll('.cs-ls li').forEach((l, n) => l.setAttribute('aria-selected', String(n === on)))
    q('#cs-i').setAttribute('aria-activedescendant', `cs-o${on}`)
  }
  const take = (f: FileRow) => {
    pick = f
    q<HTMLInputElement>('#cs-i').value = `${f.id}, ${nameIn(f, L)}`
    q('.cs-ls').hidden = true
    q('#cs-i').setAttribute('aria-expanded', 'false')
    q('.cs-er').textContent = ''
    q('.cs-fm [type=submit]').focus({ preventScroll: true })
  }
  const show = (o: typeof open) => {
    sure = ''
    const was = open
    open = o
    paintSide()
    if (o === 'phone') sfx('telefone-tira', { vol: 0.5 }), q('#cs-i').focus({ preventScroll: true })
    else if (o === 'list') sfx('papel', { vol: 0.5 }), q('.cs-tabs [aria-pressed=true]').focus({ preventScroll: true })
    else tick(0.8), box.querySelector<HTMLElement>(was === 'list' ? '.cs-act [data-list]' : '[data-phone]')?.focus({ preventScroll: true })
  }

  const hands = new AbortController()
  end(() => hands.abort())
  const sig = { signal: hands.signal }
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-seal], [data-at], [data-play], [data-it], [data-phone], [data-list], [data-wait], [data-shut], [data-cell], [data-off], [data-this], [data-o], [data-free], [data-today], [data-take]')
    if (!b) return
    const v = b.dataset
    if ('seal' in v) { s.n = 1; land(); save(); sfx('papel-grande', { vol: 0.7 }); paint(); toLamp() }
    else if (v.at) { at = Number(v.at); tick(0.9); box.querySelectorAll('.cs-p').forEach((p, i) => p.setAttribute('aria-pressed', String(i === at))); paintLamp() }
    else if ('play' in v) { const k = clue(); if (tape) hushTape(); else if (k.kind === 'tape') playTape(k) }
    else if (v.it) lens(b)
    else if ('phone' in v) show('phone')
    else if ('list' in v) { s.list = true; save(); show('list') }
    else if ('shut' in v) show(null)
    else if ('wait' in v) { said = ''; help.ok(); arrive(); paint(); toLamp() }
    else if (v.cell) { cell = Number(v.cell); sure = ''; tick(1.1); paintSide(); q(`[data-cell="${cell}"]`).focus({ preventScroll: true }) }
    else if ('off' in v) { const id = roundOf(c)[cell]; s.off = s.off.includes(id) ? s.off.filter((x) => x !== id) : [...s.off, id]; scratchSound(); save(); paintSide(); q('[data-off]').focus({ preventScroll: true }) }
    else if ('this' in v) {
      const id = roundOf(c)[cell]
      if (sure === id) { sure = ''; send(file(id)) }
      else { sure = id; tick(0.8); paintSide(); q('[data-this]').focus({ preventScroll: true }); live.textContent = t.sure }
    }
    else if (v.o) take(opts[Number(v.o)])
    else if ('free' in v || 'today' in v) {
      const was = c
      if ('today' in v) key = today
      // never the same case twice in a row, nor tonight's
      else {
        const met = new Set([...getNote<string[]>('caso.seen', []), was.id, nightOf(CASES, today).id])
        const rest = CASES.filter((k) => !met.has(k.id))
        if (!rest.length) setNote('caso.seen', [])
        do key = `x${Date.now()}${Math.random()}`; while (!pickN && (rest.length ? !rest.includes(caseAt(key)) : caseAt(key) === was || caseAt(key) === nightOf(CASES, today)))
      }
      hold.key = key
      c = caseAt(key)
      s = { ...fresh(), ...nights()[key] }
      at = Math.max(0, s.n - 1)
      cell = 0
      open = null
      said = ''
      sfx('papel-grande', { vol: 0.6 })
      paint()
      scrollTo({ top: 0 })
      q('[data-seal], h1')?.focus?.({ preventScroll: true })
    } else if ('take' in v) {
      const line = s.end === 'won' ? put(t.r[s.n === 1 ? 1 : 2], { t: hour(), n: s.n }) : t.r[0]
      const day = /^\d{4}-/.test(key) ? dayText(key, L) : t.free.toLowerCase()
      void copyText(`${put(t.head, { d: day })}\n${line}\nhttps://scpverse.com/daily/`).then((ok) => (q('.cs-cp').textContent = ok ? t.copied : t.nocopy))
    }
  }, sig)
  const lens = (b: HTMLElement) => {
    const k = clue()
    if (k.kind !== 'bag') return
    box.querySelectorAll('.cs-it').forEach((x) => x.classList.toggle('is-near', x === b))
    const say = q('.cs-say')
    const text = k.items[Number(b.dataset.it)].say[L]
    if (say.textContent === text) return
    say.textContent = text
    say.classList.add('is-read')
    tick(1.3)
  }
  main.addEventListener('pointerover', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.cs-it'); if (b && e.pointerType === 'mouse') lens(b) }, sig)
  main.addEventListener('focusin', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.cs-it'); if (b?.matches(':focus-visible')) lens(b) }, sig)
  main.addEventListener('submit', (e) => { e.preventDefault(); guess() }, sig)
  main.addEventListener('input', (e) => { if ((e.target as HTMLElement).id === 'cs-i') { pick = null; q('.cs-er').textContent = ''; suggest() } }, sig)
  main.addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement
    if (el.id === 'cs-i') {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && opts.length) { e.preventDefault(); mark(on < 0 ? (e.key === 'ArrowDown' ? 0 : -1) : on + (e.key === 'ArrowDown' ? 1 : -1)); return }
      if (e.key === 'Enter' && on >= 0 && !pick) { e.preventDefault(); take(opts[on]); return }
    }
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); show(null); return }
    const row = el.closest<HTMLElement>('.cs-tabs, .cs-ps')
    if (row && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const l = [...row.querySelectorAll('button')]
      const n = l[(l.indexOf(el as HTMLButtonElement) + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length]
      e.preventDefault()
      n.focus({ preventScroll: true })
      n.click()
    }
  }, sig)
  paint()
}
