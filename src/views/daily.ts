// P24: the case desk (/daily). A sealed envelope a day, the same for everybody. You write a file on a strip of paper, and the
// strip comes back marked in pencil: a ring is the same, a line through it is different, an arrow says which way to look.
// Rules in data/cases.ts, files and clues in data/cases-pool.ts.
import { work } from '../ui/together'
import './daily.css'
import type { Lang } from '../i18n'
import type { View } from '../router'
import { put, room, tr } from '../ui/room'
import { esc } from '../ui/scp-page'
import { cover, inksOf } from '../ui/cover'
import { reducedMotion } from '../ui/calm'
import { getNote, setNote } from '../store'
import { focusEnd, setHere, stuck } from '../ui/here'
import { CLASSES, hrefOf, loadFiles, TAG, word, type FileRow, type Files } from '../data/files'
import { backOf, caseOf, compare, find, fits, freeCase, hintOf, kindOf, lineOf, nameIn, result, shelf, STRIPS, yearOf } from '../data/cases'
import { authorIn } from '../data/scps'
import { copyText, dayKey, dayMove, dayText } from '../data/cases-day'
import { yuleNow } from '../data/yule'
import { hush, scratchSound, stampSound, tick } from '../audio/sound'
import { hasSfx, sfx } from '../audio/samples'

const T = {
  en: {
    h: 'The case desk', load: 'The envelope is on its way…', fail: 'The envelope did not arrive. Reload the page to try again.', day: 'Case of {d}', free: 'Loose envelope', none: 'no class',
    ask: 'Which file is sealed in here? Write one on a strip. It comes back marked in pencil.', marks: ['same', 'different', 'look higher, or later'], ph: 'Number or name', label: 'Write a file, by number or name', go: 'Mark', open: 'Drawer', shut: 'Close the drawer', drawer: 'The drawer', cross: 'Cross out what cannot be', uncross: 'Rub the lines out',
    up: 'higher', down: 'lower', late: 'later', soon: 'earlier', same: 'same', not: 'not this one', cols: ['class', 'number', 'kind', 'year on the wiki'], wait: 'The next file goes here', both: 'Subjects in common: {l}', nothing: 'No subject in common', out: 'crossed out', strip: 'Strip {n}, blank',
    who: 'There is no file like that in this drawer.', blank: 'Write a number or a name first.', twice: 'That one is already on a strip.', slip: 'A slip fell out of the envelope', slipB: 'The back of the slip', turn: ['Turn the slip over', 'See the front again'], by: 'Signed by {a}.', peek: 'The photograph is slipping out.',
    won: ['On the first strip! Did you look through the paper?', 'Case closed.', 'Closed, on the last strip.'], lost: 'The strips ran out, so the clerk opened the envelope.', it: 'It was SCP-{id}, {t}', read: 'Open the file', stamp: 'CLOSED', stampL: 'OPENED', pile: ['One case on the closed pile.', '{n} nights in a row on the closed pile.'], copy: 'Copy the strips, without the answer', copied: 'Copied. Paste it wherever you like.', nocopy: 'The browser did not let it be copied.',
    more: 'Take a loose envelope', yest: 'Yesterday’s envelope', today: 'Today’s envelope', next: 'Tomorrow another one comes.', head: 'The case desk, {d}: {r}', r: ['still open', 'closed on 1 strip', 'closed on {n} strips'], marked: 'SCP-{id} marked.',
    tips: ['Not sure where to begin? Take any file from the drawer: the arrows cut it in half.', 'Cross out what cannot be, and see what is left in the drawer.'],
  },
  'pt-BR': {
    h: 'Mesa do caso', load: 'O envelope está a caminho…', fail: 'O envelope não chegou. Recarregue a página para tentar de novo.', day: 'Caso de {d}', free: 'Envelope avulso', none: 'sem classe',
    ask: 'Que ficha está lacrada aqui? Escreva uma na tira. Ela volta marcada a lápis.', marks: ['igual', 'diferente', 'procure mais alto, ou mais tarde'], ph: 'Número ou nome', label: 'Escreva uma ficha, pelo número ou pelo nome', go: 'Marcar', open: 'Gaveta', shut: 'Fechar a gaveta', drawer: 'A gaveta', cross: 'Riscar as impossíveis', uncross: 'Apagar os riscos',
    up: 'maior', down: 'menor', late: 'depois', soon: 'antes', same: 'igual', not: 'diferente', cols: ['classe', 'número', 'tipo', 'ano na wiki'], wait: 'A próxima ficha vai aqui', both: 'Assuntos em comum: {l}', nothing: 'Nenhum assunto em comum', out: 'riscada', strip: 'Tira {n}, em branco',
    who: 'Não existe ficha assim nesta gaveta.', blank: 'Escreva um número ou um nome primeiro.', twice: 'Essa já está numa tira.', slip: 'Caiu um bilhete do envelope', slipB: 'O verso do bilhete', turn: ['Virar o bilhete', 'Ver a frente de novo'], by: 'Quem assina: {a}.', peek: 'A foto está escorregando para fora.',
    won: ['Na primeira tira! Você olhou contra a luz?', 'Caso encerrado.', 'Encerrado, na última tira.'], lost: 'As tiras acabaram, e o arquivista abriu o envelope.', it: 'Era o SCP-{id}, {t}', read: 'Abrir a ficha', stamp: 'ENCERRADO', stampL: 'ABERTO', pile: ['Um caso na pilha dos encerrados.', '{n} noites seguidas na pilha dos encerrados.'], copy: 'Copiar as tiras, sem a resposta', copied: 'Copiado. É só colar onde quiser.', nocopy: 'O navegador não deixou copiar.',
    more: 'Pegar um envelope avulso', yest: 'O envelope de ontem', today: 'O envelope de hoje', next: 'Amanhã chega outro.', head: 'Mesa do caso, {d}: {r}', r: ['ficou em aberto', 'encerrado em 1 tira', 'encerrado em {n} tiras'], marked: 'SCP-{id} marcado.',
    tips: ['Não sabe por onde começar? Pegue qualquer ficha da gaveta: as setas já cortam a gaveta ao meio.', 'Risque as impossíveis e veja o que sobra na gaveta.'],
  },
}
const HERE = [
  tr('Find out which file is sealed in the envelope. You have six strips of paper.', 'Descubra que ficha está lacrada no envelope. Você tem seis tiras de papel.'),
  tr('Each strip comes back marked in pencil. A ring means the same, a line through it means different.', 'Cada tira volta marcada a lápis. Círculo quer dizer igual, risco quer dizer diferente.'),
  tr('An arrow up means the sealed file has a higher number, or went up on the wiki in a later year. An arrow down is the opposite.', 'Seta para cima: a ficha lacrada tem número maior, ou foi publicada na wiki num ano depois. Seta para baixo é o contrário.'),
  tr('After the second strip a slip falls out of the envelope. After the fourth it turns over, and the back is plainer. The photograph starts to slide out too.', 'Depois da segunda tira cai um bilhete do envelope. Depois da quarta ele vira, e o verso é mais claro. A foto também começa a escorregar para fora.'),
  tr('To write a strip, type a number or a name, or pick a card from the drawer. With a mouse you can also drag the card onto the strip.', 'Para escrever uma tira, digite um número ou nome, ou pegue uma ficha da gaveta. Com o mouse, também dá para arrastar a ficha até a tira.'),
  tr('The drawer holds every file it could be, and it can cross out the impossible ones. The kinds (person, creature, object, place, idea) are SCPVerse’s own sorting.', 'A gaveta guarda todas as fichas possíveis e sabe riscar as impossíveis. Os tipos (pessoa, criatura, objeto, lugar, ideia) são uma arrumação do SCPVerse.'),
]
type Log = Record<string, number>
/** Which envelope: a date, or a loose one. */
interface Desk { key: string; ids: string[] }

// pencil: drawn by hand, each a little different
const RING = ['M8 21C4 9 34 3 62 4c30 1 34 9 33 17-1 11-24 15-52 14C16 34 5 29 9 16', 'M14 8C34 1 88 0 95 15c5 13-22 21-50 20C20 34 2 27 5 17 7 9 25 5 40 5', 'M90 9C70 1 14 1 6 16c-6 14 24 20 50 19 28-1 41-9 38-19C91 8 72 4 60 5']
const LINE = ['M3 24C28 17 66 20 97 14', 'M4 17c24 4 60 5 92 3M10 24c22-3 48-3 70-6', 'M3 15c30 8 62 4 94 9']
const pencil = (d: string, cls: string) => `<svg class="day-pz ${cls}" viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`
const arrow = (n: number) => `<svg class="day-ar" viewBox="0 0 20 26" aria-hidden="true"><path d="${n > 0 ? 'M10 24C9 16 11 9 10 3M3 10l7-8 7 8' : 'M10 2c1 8-1 15 0 21M3 16l7 8 7-8'}"/></svg>`
const paper = (vol = 0.5) => (hasSfx('papel') ? sfx('papel', { vol }) : hush({ f: 2500, to: 1000, q: 0.7, dur: 0.14, vol: vol * 0.24 }))

export const dailyView = (): View => {
  setHere(...HERE)
  /** The envelope in hand: a change of language does not swap it. */
  const hold = { key: '' }
  return room('day', tr('The case desk', 'Mesa do caso'), (main, L, end) => {
    let gone = false
    end(() => (gone = true))
    main.innerHTML = `<p class="day-load">${T[L].load}</p>`
    loadFiles().then((d) => !gone && desk(main, L, end, d, hold)).catch(() => !gone && (main.innerHTML = `<p class="day-load">${T[L].fail}</p>`))
  })
}

function desk(main: HTMLElement, L: Lang, end: (f: () => void) => void, d: Files, hold: { key: string }): void {
  const t = T[L]
  const all = shelf(d)
  const today = dayKey(yuleNow())
  const isDay = (k: string) => /^\d{4}-/.test(k)
  const answerOf = (k: string) => (isDay(k) ? caseOf(all, k) : freeCase(all, k))
  const kept = () => getNote<Record<string, string[]>>('daily.strips', {})
  const open = (key: string): Desk => ({ key, ids: (kept()[key] ?? []).filter((x) => all.some((f) => f.id === x)).slice(0, STRIPS) })
  const save = () => {
    // today, yesterday and the loose one in hand; nothing older
    const old = Object.entries(kept()).filter(([k]) => k === today || k === dayMove(today, -1))
    setNote('daily.strips', Object.fromEntries([...old, [cur.key, cur.ids]]))
  }
  let cur = open(hold.key || today)
  let answer = answerOf(cur.key)
  let pick: FileRow | null = null
  let crossed = false
  /** Which side of the slip is up. */
  let side = cur.ids.length > 3
  const tried = () => cur.ids.map((x) => d.byId.get(x)!)
  const won = () => cur.ids.includes(answer.id)
  const over = () => won() || cur.ids.length >= STRIPS
  // with today's case closed, go back to the loose envelope that was left half done
  const loose = Object.keys(kept()).find((k) => !isDay(k))
  if (!hold.key && over() && loose) {
    const [c, a] = [cur, answer]
    cur = open(loose)
    answer = answerOf(loose)
    if (over() || !cur.ids.length) [cur, answer] = [c, a]
  }
  hold.key = cur.key
  const name = (f: FileRow) => nameIn(f, L)
  const klass = (f: FileRow) => CLASSES[f.cls] ?? t.none
  const title = () => (isDay(cur.key) ? put(t.day, { d: dayText(cur.key, L) }) : t.free)

  /** The strip waiting for a file: what the four marks will be about, and then the file you have in mind, still without marks. */
  // its sentence goes away once the slip is out: the two could be the same words, and that would answer for free
  const draft = () => {
    const f = pick
    const v = f ? [klass(f), f.id, kindOf(f.id, L), String(yearOf(f))] : t.cols
    return `<li class="day-r is-draft${f ? ' is-full' : ''}"><p class="day-rn">${f ? `<b>${f.id}</b> ${esc(name(f))}` : t.wait}</p><p class="day-rv">${v.map((x) => `<span class="day-v">${x}</span>`).join('')}</p><p class="day-rt">${f && cur.ids.length < 2 ? esc(lineOf(f, L)) : ''}</p></li>`
  }
  const row = (g: FileRow | undefined, i: number, fresh = false): string => {
    if (!g) return i === cur.ids.length && !over() ? draft() : `<li class="day-r is-blank" aria-label="${put(t.strip, { n: i + 1 })}"></li>`
    const c = compare(g, answer)
    const cell = (txt: string, ok: boolean, k: number, more = '') => `<span class="day-v" style="--k:${k}">${txt}${more}${ok ? pencil(RING[(i + k) % 3], 'is-ring') : pencil(LINE[(i + k) % 3], 'is-line')}<span class="sr-only"> (${ok ? t.same : t.not}).</span></span>`
    const dir = (n: number, txt: string, up: string, down: string, k: number) => (n ? `<span class="day-v is-go" style="--k:${k}">${txt} ${arrow(n)}<span>${n > 0 ? up : down}</span><span class="sr-only">.</span></span>` : cell(txt, true, k))
    const both = c.themes.map((x) => word(TAG, x, L))
    return `<li class="day-r${fresh ? ' is-new' : ''}${g.id === answer.id ? ' is-it' : ''}"><p class="day-rn"><b>${g.id}</b> ${esc(name(g))}</p><p class="day-rv">${cell(klass(g), c.cls, 0)}${dir(c.num, g.id, t.up, t.down, 1)}${cell(kindOf(g.id, L), c.kind, 2)}${dir(c.year, String(yearOf(g)), t.late, t.soon, 3)}</p><p class="day-rt">${both.length ? put(t.both, { l: both.map((b) => `<b>${esc(b)}</b>`).join(' ') }) : t.nothing}</p></li>`
  }
  const envelope = () => `<div class="day-env" data-out="${over() ? 9 : Math.max(0, cur.ids.length - 2)}"><div class="day-ph" aria-hidden="true">${cur.ids.length > 2 || over() ? cover(answer, over()) : ''}</div><svg viewBox="0 0 320 210" aria-hidden="true"><path class="day-k1" d="M0 0h320v210H0z"/><path class="day-k2" d="M0 210 128 92q32-24 64 0l128 118z"/><path class="day-k3" d="M0 0l134 104q26 20 52 0L320 0z"/><g class="day-wax"><path d="M160 68c13-3 21 3 29 9s13 15 11 26-6 21-17 26-24 6-34 0-18-14-19-26 3-20 10-27 12-6 20-8z"/><circle cx="160" cy="100" r="20"/><path class="day-wx" d="M160 87v26M149 93l22 13M171 93l-22 13"/></g></svg><p class="day-tag">${title()}</p></div>`
  const clues = (fresh = false) => {
    const n = cur.ids.length
    if (n < 2) return `<div class="day-nt"><p>${t.ask}</p><ul><li><span class="day-v">Safe${pencil(RING[0], 'is-ring')}</span> ${t.marks[0]}</li><li><span class="day-v">Safe${pencil(LINE[0], 'is-line')}</span> ${t.marks[1]}</li><li><span class="day-v is-go">${arrow(1)}</span> ${t.marks[2]}</li></ul></div>`
    const back = n > 3 ? backOf(answer, L) : ''
    const sign = n > 3 && answer.sure && answer.authors[0] !== 'Unknown Author' ? `<p>${put(t.by, { a: esc(answer.authors.map((a) => authorIn(a, L)).join(', ')) })}</p>` : ''
    const rear = side && !!(back || sign)
    return `<div class="day-nt is-slip${fresh && n === 2 ? ' is-fall' : fresh && n === 4 && rear ? ' is-turn' : ''}"><h2>${rear ? t.slipB : t.slip}</h2>${rear ? (back ? `<p>${esc(back)}</p>` : '') + sign : `<p>${esc(hintOf(answer, L))}</p>`}${back || sign ? `<button type="button" data-turn>${t.turn[Number(rear)]}</button>` : ''}</div>`
  }
  const cards = () => {
    const g = tried()
    const no = new Set(crossed ? all.filter((f) => g.includes(f) || !fits(f, g, answer)).map((f) => f.id) : [])
    return [...all].sort((a, b) => Number(no.has(a.id)) - Number(no.has(b.id))).map((f) => `<li><button type="button" class="day-fc${no.has(f.id) ? ' is-no' : ''}" data-pick="${f.id}" style="--w:${inksOf(f.cls)[0]};--i:${inksOf(f.cls)[1]}"><b>${f.id}</b><span>${esc(name(f))}${no.has(f.id) ? `<span class="sr-only"> (${t.out})</span>` : ''}</span></button></li>`).join('')
  }

  main.innerHTML = `<div class="day-g"><h1>${t.h}</h1><div class="day-l"></div>
    <div class="day-m"><ol class="day-st"></ol><div class="day-e" hidden></div>
      <form class="day-f" autocomplete="off"><p class="day-er" role="status"></p><ul class="day-ls" id="day-ls" role="listbox" aria-label="${t.label}" hidden></ul>
        <div class="day-in"><input id="day-i" type="text" role="combobox" aria-expanded="false" aria-controls="day-ls" aria-autocomplete="list" aria-label="${t.label}" placeholder="${t.ph}" enterkeyhint="search" spellcheck="false"><button type="submit">${t.go}</button><button type="button" class="day-dr" data-drawer aria-expanded="false">${t.open}</button></div></form></div>
    <section class="day-s" aria-label="${t.drawer}"><div class="day-sh"><h2>${t.drawer}</h2><button type="button" data-cross aria-pressed="false">${t.cross}</button><button type="button" class="day-dr" data-drawer>${t.shut}</button></div><ul class="day-sc"></ul></section></div><p class="sr-only" aria-live="polite"></p>`
  const q = <E extends HTMLElement = HTMLElement>(s: string) => main.querySelector<E>(s)!
  const left = q('.day-l'), strips = q('.day-st'), fin = q('.day-e'), form = q<HTMLFormElement>('.day-f'), inp = q<HTMLInputElement>('#day-i'), list = q('.day-ls'), er = q('.day-er'), drawer = q('.day-s'), live = main.querySelector<HTMLElement>(':scope > .sr-only')!
  let opts: FileRow[] = []
  let on = -1

  const shelve = () => {
    const c = q<HTMLButtonElement>('[data-cross]')
    c.disabled = !cur.ids.length
    c.setAttribute('aria-pressed', String(crossed))
    c.textContent = crossed ? t.uncross : t.cross
    q('.day-sc').innerHTML = cards()
  }
  const paintLeft = (fresh = false) => (left.innerHTML = envelope() + (over() ? '' : clues(fresh)))
  const paint = (fresh = false) => {
    paintLeft(fresh)
    strips.innerHTML = Array.from({ length: over() ? cur.ids.length : STRIPS }, (_, i) => row(tried()[i], i, fresh && i === cur.ids.length - 1)).join('')
    form.hidden = drawer.hidden = over()
    fin.hidden = !over()
    main.classList.toggle('is-over', over())
    if (over()) finish()
    else shelve()
  }
  const shut = () => {
    list.hidden = true
    inp.setAttribute('aria-expanded', 'false')
    inp.removeAttribute('aria-activedescendant')
    on = -1
  }
  const choose = (f: FileRow | null, write = true) => {
    const was = pick
    pick = f
    if (f && write) inp.value = `${f.id}, ${name(f)}`
    const li = strips.querySelector('.is-draft')
    if (li && was !== f) li.outerHTML = draft()
    if (f) live.textContent = strips.querySelector<HTMLElement>('.is-draft')?.innerText.replace(/\s+/g, ' ') ?? ''
    er.textContent = ''
  }
  const suggest = () => {
    opts = inp.value.trim() ? find(all, inp.value).slice(0, 5) : []
    on = -1
    list.innerHTML = opts.map((f, i) => `<li role="option" id="day-o${i}" data-o="${i}" aria-selected="false"><b>${f.id}</b> ${esc(name(f))}</li>`).join('')
    list.hidden = !opts.length
    inp.setAttribute('aria-expanded', String(!!opts.length))
    inp.removeAttribute('aria-activedescendant')
  }
  const mark = (i: number) => {
    on = (i + opts.length) % opts.length
    list.querySelectorAll('li').forEach((l, k) => l.setAttribute('aria-selected', String(k === on)))
    inp.setAttribute('aria-activedescendant', `day-o${on}`)
  }
  const pull = (openIt: boolean) => {
    drawer.classList.toggle('is-open', openIt)
    q('.day-in [data-drawer]').setAttribute('aria-expanded', String(openIt))
    if (hasSfx('gaveta')) sfx('gaveta')
    else hush({ f: 420, to: openIt ? 760 : 260, dur: 0.26, vol: 0.14 })
    if (openIt) drawer.querySelector<HTMLElement>('[data-cross]:not(:disabled), .day-fc')?.focus({ preventScroll: true })
    else inp.focus({ preventScroll: true })
  }
  const help = stuck((n) => { if (!over()) er.textContent = t.tips[n] }, { after: 45, times: 2, when: () => !over() })
  end(help.stop)

  function guess(): void {
    const f = pick ?? opts[on] ?? (() => { const l = find(all, inp.value); return inp.value.trim() && (l.length === 1 || Number(l[0]?.id) === Number(inp.value.replace(/\D/g, '') || NaN)) ? l[0] : null })()
    if (!f || cur.ids.includes(f.id)) {
      er.textContent = f ? t.twice : opts.length ? '' : inp.value.trim() ? t.who : t.blank
      help.miss()
      if (!f && opts.length) mark(0), (list.hidden = false)
      return
    }
    help.ok()
    pick = null
    er.textContent = ''
    cur.ids.push(f.id)
    if (cur.ids.length === 4) side = true
    save()
    inp.value = ''
    shut()
    paper(0.6)
    if (!reducedMotion()) [0, 1, 2, 3].forEach((k) => setTimeout(() => (hasSfx('caneta') ? k || sfx('caneta', { vol: 0.4 }) : scratchSound()), 320 + k * 170))
    if (over()) {
      if (isDay(cur.key)) {
        const log = getNote<Log>('daily.log', {})
        if (!(cur.key in log)) {
          log[cur.key] = won() ? cur.ids.length : 0
          setNote('daily.log', log)
          setNote('rec.daily.best', Object.values(log).filter(Boolean).length)
          if (won()) work('case')
        }
      }
      setTimeout(() => { if (main.isConnected) stampSound() }, reducedMotion() ? 0 : 1500)
    }
    paint(true)
    if (over()) {
      scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
      return focusEnd(fin)
    }
    const last = strips.children[cur.ids.length - 1] as HTMLElement
    live.textContent = `${last.innerText.replace(/\s+/g, ' ')} ${cur.ids.length === 2 || cur.ids.length === 4 ? left.querySelector<HTMLElement>('.is-slip')!.innerText.replace(/\s+/g, ' ') : cur.ids.length === 3 ? t.peek : ''}`
    if (matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true })
    last.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  /** Nights in a row, ending today or yesterday. */
  const streak = () => {
    const log = getNote<Log>('daily.log', {})
    let k = log[today] === undefined ? dayMove(today, -1) : today
    let n = 0
    for (; log[k]; k = dayMove(k, -1)) n++
    return n
  }
  function finish(): void {
    const n = cur.ids.length
    const run = streak()
    const y = dayMove(today, -1)
    const log = getNote<Log>('daily.log', {})
    fin.innerHTML = `<p class="day-stamp${won() ? '' : ' is-lost'}" aria-hidden="true">${won() ? t.stamp : t.stampL}</p><p class="day-e0">${won() ? t.won[n === 1 ? 0 : n === STRIPS ? 2 : 1] : t.lost}</p><h2>${put(t.it, { id: answer.id, t: esc(name(answer)) })}</h2><p>${esc(lineOf(answer, L))}</p><a class="day-rd" href="${hrefOf(answer.id)}">${t.read}</a>
      ${isDay(cur.key) && won() && run ? `<p class="day-pile"><span aria-hidden="true">${'<i></i>'.repeat(Math.min(run, 9))}</span>${put(t.pile[run > 1 ? 1 : 0], { n: run })}</p>` : ''}
      <div class="day-b"><button type="button" data-take>${t.copy}</button><button type="button" data-free>${t.more}</button>${cur.key !== today ? `<button type="button" data-key="${today}">${t.today}</button>` : ''}${cur.key !== y && !(y in log) ? `<button type="button" data-key="${y}">${t.yest}</button>` : ''}</div><p class="day-cp" role="status"></p>${cur.key === today ? `<p>${t.next}</p>` : ''}`
  }
  function go(key: string): void {
    hold.key = key
    cur = open(key)
    answer = answerOf(key)
    crossed = false
    side = cur.ids.length > 3
    pick = null
    er.textContent = ''
    inp.value = ''
    paper(0.7)
    paint()
    scrollTo({ top: 0 })
    live.textContent = `${title()}. ${t.ask}`
    if (!over() && matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true })
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    guess()
  })
  inp.addEventListener('input', () => {
    choose(null, false)
    suggest()
  })
  inp.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && opts.length) {
      e.preventDefault()
      list.hidden = false
      inp.setAttribute('aria-expanded', 'true')
      mark(on < 0 ? (e.key === 'ArrowDown' ? 0 : -1) : on + (e.key === 'ArrowDown' ? 1 : -1))
    } else if (e.key === 'Enter' && on >= 0 && !list.hidden) {
      // the first Enter takes the name from the list, the second sends it
      e.preventDefault()
      choose(opts[on])
      shut()
    } else if (e.key === 'Escape' && !list.hidden) {
      e.preventDefault()
      e.stopPropagation()
      shut()
    }
  })
  inp.addEventListener('blur', () => setTimeout(shut, 150))
  // the room is drawn again on the same element when the language changes: the old hands must let go
  const hands = new AbortController()
  end(() => hands.abort())
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-o], [data-pick], [data-drawer], [data-cross], [data-take], [data-free], [data-key], [data-turn]')
    if (!b || performance.now() - dropped < 60) return
    const s = b.dataset
    if ('turn' in s) {
      side = !side
      paper(0.4)
      left.querySelector('.is-slip')!.outerHTML = clues()
      left.querySelector('.is-slip')!.classList.add('is-turn')
      left.querySelector<HTMLElement>('[data-turn]')!.focus({ preventScroll: true })
    } else if (s.o || s.pick) {
      choose(s.o ? opts[Number(s.o)] : d.byId.get(s.pick!)!)
      shut()
      tick(0.8)
      if (drawer.classList.contains('is-open')) pull(false)
      q('.day-in [type=submit]').focus({ preventScroll: true })
    } else if ('drawer' in s) pull(!drawer.classList.contains('is-open'))
    else if ('cross' in s) {
      crossed = !crossed
      scratchSound()
      shelve()
      q('.day-sc').scrollTop = 0
    } else if (s.key) go(s.key)
    else if ('free' in s) go(`x${Date.now()}`)
    else if ('take' in s) {
      const n = cur.ids.length
      const head = put(t.head, { d: isDay(cur.key) ? dayText(cur.key, L) : t.free.toLowerCase(), r: put(won() ? t.r[n === 1 ? 1 : 2] : t.r[0], { n }) })
      void copyText(result(tried(), answer, L, head)).then((ok) => (q('.day-cp').textContent = ok ? t.copied : t.nocopy))
    }
  }, { signal: hands.signal })
  // a card from the open drawer can be carried to the strip: it stays under the hand, and the strip shows where it lands
  let dropped = -1e9
  drawer.addEventListener('pointerdown', (e) => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('.day-fc')
    if (!c || e.pointerType !== 'mouse' || e.button || drawer.classList.contains('is-open')) return
    const r = c.getBoundingClientRect()
    const dx = e.clientX - r.left, dy = e.clientY - r.top
    let hand: HTMLElement | null = null
    const land = (v: PointerEvent) => {
      const z = strips.getBoundingClientRect()
      return v.clientX > z.left - 30 && v.clientX < z.right + 10 && v.clientY > z.top - 30 && v.clientY < z.bottom + 90
    }
    const move = (v: PointerEvent) => {
      if (!hand) {
        if (Math.hypot(v.clientX - e.clientX, v.clientY - e.clientY) < 6) return
        hand = c.cloneNode(true) as HTMLElement
        hand.classList.add('is-hand')
        hand.setAttribute('aria-hidden', 'true')
        hand.style.width = `${r.width}px`
        hand.style.height = `${r.height}px`
        main.append(hand)
        c.classList.add('is-out')
        strips.classList.add('is-wait')
        paper(0.3)
      }
      hand.style.left = `${v.clientX - dx}px`
      hand.style.top = `${v.clientY - dy}px`
      strips.classList.toggle('is-near', land(v))
    }
    const stop = () => {
      hold.abort()
      strips.classList.remove('is-wait', 'is-near')
      c.classList.remove('is-out')
    }
    const hold = new AbortController()
    end(() => hold.abort())
    addEventListener('pointermove', move, { signal: hold.signal })
    addEventListener('pointercancel', () => (stop(), hand?.remove()), { signal: hold.signal })
    addEventListener('pointerup', (v) => {
      stop()
      if (!hand) return
      dropped = performance.now()
      if (land(v)) {
        hand.remove()
        choose(d.byId.get(c.dataset.pick!)!)
        paper(0.5)
        q('.day-in [type=submit]').focus({ preventScroll: true })
      } else {
        // it goes back to its place in the drawer
        const h = hand, z = c.getBoundingClientRect()
        h.classList.add('is-home')
        h.style.left = `${z.left}px`
        h.style.top = `${z.top}px`
        setTimeout(() => h.remove(), reducedMotion() ? 0 : 220)
      }
    }, { signal: hold.signal })
  }, { signal: hands.signal })
  drawer.addEventListener('dragstart', (e) => e.preventDefault())
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) return e.stopPropagation(), pull(false)
    const l = [...drawer.querySelectorAll<HTMLElement>('.day-fc')]
    const i = l.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    const across = l.filter((x) => x.offsetTop === l[0].offsetTop).length || 1
    const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key]
    if (!by || !l[i + by]) return
    e.preventDefault()
    l[i + by].focus()
  })
  paint()
}
