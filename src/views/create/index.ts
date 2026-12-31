// P28: "Something has arrived". A crate reaches the laboratory at night. The visitor opens it, draws what was inside,
// tests it in their own words, and the file writes itself from the answers. Two of them can be left on the same table.
// No model runs here: the sentences around the visitor's are fixed templates (data/create-lab, create-file).
import './create.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { inksOf } from '../../ui/cover'
import { shareCard } from '../../ui/share'
import { reducedMotion } from '../../ui/calm'
import { setHere, stuck, type Stuck } from '../../ui/here'
import { CLASSES } from '../../data/files'
import { ACTS, actOf, BLEND, FEEL, KINDS, NOTES, testOf, TESTS, WHAT, type P } from '../../data/create-lab'
import { acts, barred, fresh, hear, lines, nameOf, number, read, SECS, words, type Entry, type Line, type Old, type Sec, type Thing } from '../../data/create-file'
import { getNote, isMap, setNote } from '../../store'
import { sfx } from '../../audio/samples'
import { note, stampSound, tick } from '../../audio/sound'
import { describe, join, sprite, type Op } from './ink'
import { bench, type Bench } from './draw'
import { lab, type Lab, type Spr } from './scene'

const T = {
  en: {
    h: 'Something has arrived', crate: 'A crate, no sender. Something inside is knocking.', nail: ['Pull out the first nail', 'Pull out the second nail', 'Lift the lid'], back: 'It is still on the table, where you left it.',
    open: 'The lid is off. Do not look yet.', lab: 'It is on the table. Test it, and the file writes itself with what you find.', next: 'Choose what to try with it.',
    ok: 'Write it down', skip: 'Leave it open', stuck: 'I am stuck', on: 'On the table:', it: 'it {x}', swap: 'change', none: 'The table is waiting for a verb. Which one is closest?', ph: 'In your own words', cancel: 'Back to the table',
    redraw: 'Drawing', redrawDo: 'Touch it up', two: 'Another one', twoDo: 'Put a second one on the table', which: 'Which one goes on the table next to it?', noTwo: 'There is only this one. Keep it and open another crate; then the two can meet.', keepNew: 'Keep it and open another crate', how: 'They have noticed each other. How do they end up?', ways: ['Half of each', 'One on top of the other', 'One inside the other', 'In slices'],
    file: 'The file', openFile: 'Open the file', closeFile: 'Back to the table', cls: 'Object class', pend: 'Pending', stamp: 'Stamp a class', restamp: 'Change the class', why: 'Why?', whyPh: 'The reason, in one line', needWhy: 'Write the reason, even if it is one line.', doStamp: 'Stamp it', name: 'Name of the object', namePh: 'No name. It may stay like that',
    pen: 'Pencil', mark: 'Marker', penHelp: 'Click any sentence to rewrite it.', markHelp: 'Drag across the words you do not want anyone to read.', save: 'Keep the sentence', cut: 'Cut it', orig: 'Put ours back', more: 'Write one more sentence', undoCut: 'Bring back what was cut', reason: 'Reason:', sentence: 'Sentence',
    keep: 'Keep on the shelf', kept: 'It is on the shelf, in this browser.', full: 'The shelf holds 24. Take one down first.', img: 'Save as picture', copy: 'Copy the text', copied: 'Copied.', print: 'Print', fresh: 'Open another crate', shelf: 'On your shelf', del: 'Take down', sure: 'Throw away for good', nocopy: 'The browser did not allow copying.',
    empty: 'Blank, for now. It fills in as you find things out.', note: 'This file is yours and stays in this browser. Your words are yours; the sentences around them are templates of this site, fitted together here, and no AI reads or writes your file. The site itself was built with the help of AI, and the SCP Wiki does not accept text made by AI. If you want to submit there, leave our sentences out and write the whole text yourself. Start with', guide: 'how to write an SCP', by: 'Made on SCPVerse', black: 'blacked out', poke: 'Poke it', plate: 'Drawing by whoever was on duty', from: 'From the afternoon shift', close: 'Close the note',
    here: 'Open the crate, draw what was inside and test it. The file on the side is made of your answers.', here2: 'Pencil: rewrite any sentence. Marker: black out words. The drawing works with finger, mouse or shapes from the drawer.',
  },
  'pt-BR': {
    h: 'Alguma coisa chegou', crate: 'Uma caixa, sem remetente. Alguma coisa bate lá dentro.', nail: ['Arrancar o primeiro prego', 'Arrancar o segundo prego', 'Levantar a tampa'], back: 'Ela continua na mesa, onde você deixou.',
    open: 'A tampa saiu. Não olhe ainda.', lab: 'Está na mesa. Teste, e a ficha se escreve com o que você descobrir.', next: 'Escolha o que tentar com ela.',
    ok: 'Anotar', skip: 'Deixar em aberto', stuck: 'Empaquei', on: 'Na mesa:', it: 'ela {x}', swap: 'trocar', none: 'A mesa está esperando um verbo. Qual chega mais perto?', ph: 'Com as suas palavras', cancel: 'Voltar à mesa',
    redraw: 'Desenho', redrawDo: 'Retocar', two: 'Mais uma', twoDo: 'Pôr uma segunda na mesa', which: 'Qual delas vai para a mesa, do lado desta?', noTwo: 'Só existe esta. Guarde e abra outra caixa; depois as duas se encontram.', keepNew: 'Guardar e abrir outra caixa', how: 'Uma percebeu a outra. Como elas terminam?', ways: ['Metade de cada', 'Uma em cima da outra', 'Uma dentro da outra', 'Em fatias'],
    file: 'A ficha', openFile: 'Abrir a ficha', closeFile: 'Voltar à mesa', cls: 'Classe do objeto', pend: 'Pendente', stamp: 'Carimbar uma classe', restamp: 'Mudar a classe', why: 'Por quê?', whyPh: 'O motivo, em uma linha', needWhy: 'Escreva o motivo, nem que seja uma linha.', doStamp: 'Carimbar', name: 'Nome do objeto', namePh: 'Sem nome. Pode ficar assim',
    pen: 'Lápis', mark: 'Marcador', penHelp: 'Clique em qualquer frase para reescrever.', markHelp: 'Arraste por cima das palavras que ninguém deve ler.', save: 'Guardar a frase', cut: 'Cortar', orig: 'Pôr a nossa de volta', more: 'Escrever mais uma frase', undoCut: 'Trazer de volta o que foi cortado', reason: 'Motivo:', sentence: 'Frase',
    keep: 'Guardar na prateleira', kept: 'Está na prateleira, neste navegador.', full: 'Na prateleira cabem 24. Tire uma primeiro.', img: 'Salvar como imagem', copy: 'Copiar o texto', copied: 'Copiado.', print: 'Imprimir', fresh: 'Abrir outra caixa', shelf: 'Na sua prateleira', del: 'Tirar daqui', sure: 'Jogar fora de vez', nocopy: 'O navegador não deixou copiar.',
    empty: 'Ainda em branco. Ela se preenche com o que você descobrir.', note: 'Esta ficha é sua e fica neste navegador. As suas palavras são suas; as frases em volta são modelos deste site, encaixados aqui mesmo, e nenhuma IA lê ou escreve a sua ficha. O site foi feito com a ajuda de IA, e a SCP Wiki não aceita texto feito por IA. Se quiser enviar para lá, deixe as nossas frases de fora e escreva o texto inteiro você. Comece por', guide: 'como escrever um SCP (em inglês)', by: 'Feita no SCPVerse', black: 'tarjado', poke: 'Cutucar', plate: 'Desenho de quem estava de plantão', from: 'Do turno da tarde', close: 'Fechar o bilhete',
    here: 'Abra a caixa, desenhe o que havia dentro e teste. A ficha do lado é feita com as suas respostas.', here2: 'Lápis: reescreve qualquer frase. Marcador: tarja palavras. O desenho funciona com o dedo, o mouse ou as formas da gaveta.',
  },
}
const PIC: Record<string, string> = {
  plant: '<path fill="#5fae66" d="M24 28C22 14 12 8 5 10c2 9 9 15 19 18ZM24 28c2-14 12-20 19-18-2 9-9 15-19 18ZM24 28c-5-9-4-19 0-25 4 6 5 16 0 25Z"/><path fill="#dd7f50" d="M13 28h22l-4 17H17z"/>',
  clock: '<circle cx="24" cy="26" r="18" fill="#c9341f"/><circle cx="24" cy="26" r="13" fill="#f8f1de"/><path d="M24 17v9l6 4" fill="none" stroke="#1d1512" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="9" r="5" fill="#eebb2d"/><circle cx="37" cy="9" r="5" fill="#eebb2d"/>',
  mirror: '<ellipse cx="24" cy="23" rx="15" ry="20" fill="#d9a441"/><ellipse cx="24" cy="23" rx="11" ry="16" fill="#a9c8d6"/><path d="M18 28l10-14M22 32l8-11" stroke="#fff" stroke-width="3"/><path d="M14 46h20" stroke="#8f5a34" stroke-width="4"/>',
  guard: '<path fill="#4a6f93" d="M6 46c0-12 8-17 18-17s18 5 18 17z"/><circle cx="24" cy="21" r="10" fill="#cf9470"/><path fill="#8fb0cf" d="M11 16h28v-4L34 4H15l-3 8z"/><path fill="#1d1512" d="M9 15h26v3H9z"/>',
  alone: '<path fill="#8f7bb0" d="M22 2h4v10h-4z"/><path fill="#c9543a" d="M18 11h12l10 13H8z"/><path fill="#5b4a72" d="M18 26h12a6 6 0 0 1-12 0z"/><path d="M7 43L41 5" stroke="#ffcf5a" stroke-width="4" stroke-linecap="round"/>',
  ask: '<rect x="17" y="3" width="14" height="24" rx="7" fill="#d5d2de"/><path d="M11 20a13 13 0 0 0 26 0M24 33v10M15 44h18" fill="none" stroke="#ffcf5a" stroke-width="4" stroke-linecap="round"/>',
  yours: '<path fill="#fffaf0" d="M8 4h26v40H8z"/><path d="M13 14h16M13 21h11" stroke="#9fb3d1" stroke-width="3"/><path fill="#eebb2d" d="M20 36l18-20 6 5-18 20-8 3z"/><path fill="#1d1512" d="M18 44l2-8 6 5z"/>',
  slip: '<path fill="#e9edf0" d="M7 14l8 5 5-7 6 9 6-6v23a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5z"/><path d="M32 22h5a5 5 0 0 1 0 12h-5" fill="none" stroke="#e9edf0" stroke-width="4"/><path d="M19 12l-3 12 6 6-3 9" fill="none" stroke="#c9341f" stroke-width="3"/>',
  redraw: '<path fill="#fbf8ee" d="M5 8h38v32H5z"/><path d="M12 32q4-16 10-6t8-6" fill="none" stroke="#2f8f8a" stroke-width="4" stroke-linecap="round"/><path fill="#e87a24" d="M27 27L41 6l5 4-14 20-7 3z"/>',
  two: '<path fill="#cf9857" d="M3 22h20v20H3z"/><path fill="#b98249" d="M25 14h20v28H25z"/><path d="M3 32h20M25 24h20M25 33h20" stroke="#7f5128" stroke-width="3"/><path d="M13 14a10 9 0 0 1 14-7" fill="none" stroke="#ffcf5a" stroke-width="4" stroke-linecap="round"/>',
}
const pic = (k: string) => `<svg viewBox="0 0 48 48" aria-hidden="true">${PIC[k]}</svg>`

/** The circle behind the drawing: never as dark as the outline of the drawing. */
const disc = (cls: number) => (inksOf(cls)[2] === '#1d1a16' ? inksOf(cls)[1] : inksOf(cls)[2])
const cache = new Map<string, HTMLCanvasElement>()
/** The cover: the drawing on the wall colour of its class, with its number. */
export function coverOf(t: Thing, k = 1): HTMLCanvasElement {
  const key = `${t.n}|${t.cls}|${k}|${JSON.stringify(t.ops).length}|${JSON.stringify(t.ops).slice(-90)}`
  const had = cache.get(key)
  const c = document.createElement('canvas')
  c.width = 400 * k
  c.height = 600 * k
  const g = c.getContext('2d')!
  if (had) {
    g.drawImage(had, 0, 0)
    return c
  }
  const [wall, ink] = inksOf(t.cls)
  g.scale(k, k)
  g.fillStyle = wall
  g.fillRect(0, 0, 400, 600)
  g.fillStyle = disc(t.cls)
  g.beginPath()
  g.arc(200, 232, 172, 0, 7)
  g.fill()
  const s = sprite(t.ops, 1.25)
  if (!s.empty) {
    const f = Math.min(350 / s.w, 370 / s.h)
    g.drawImage(s.c, 200 - (s.w * f) / 2, 236 - (s.h * f) / 2, s.w * f, s.h * f)
  }
  g.fillStyle = ink
  g.font = '800 146px Archivo, sans-serif'
  const w = g.measureText(String(t.n)).width
  g.save()
  g.translate(24, 566)
  g.scale(352 / w, 1)
  g.fillText(String(t.n), 0, 0)
  g.restore()
  g.fillStyle = wall
  for (let i = 0; i < 70; i++) g.fillRect((i * 137) % 400, (i * 211) % 600, 1 + (i % 3), 1 + (i % 2))
  if (cache.size > 60) cache.clear()
  cache.set(key, c)
  return c
}

type At = 'crate' | 'feel' | 'draw' | 'what' | 'lab' | 'test' | 'two' | 'how' | 'blend'
const LIST = 'create.list'
/** What is kept, without the entries that are not files at all. */
const kept = () => getNote<unknown[]>(LIST, []).filter((x) => isMap(x) && typeof x.n === 'number') as Thing[]
/** A kept file, with every part in the shape the page writes: it may have come in a copy that somebody else made. */
function load(x: unknown): Thing | null {
  const r = read(x)
  if (!r) return null
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const list = <E>(v: unknown, ok: (e: unknown) => boolean) => (Array.isArray(v) ? v.filter(ok) : []) as E[]
  const map = <E>(v: unknown, ok: (e: unknown) => boolean) => Object.fromEntries(Object.entries(isMap(v) ? v : {}).filter(([, e]) => ok(e))) as Record<string, E>
  const isStr = (e: unknown) => typeof e === 'string'
  const known = (id: unknown) => typeof id === 'string' && TESTS.some((k) => k.id === id.replace(/\d+$/, ''))
  return {
    ...r, name: str(r.name), why: str(r.why), feel: str(r.feel), what: str(r.what), cls: CLASSES[r.cls] ? r.cls : 9,
    ops: list(r.ops, isMap), log: list(r.log, (e) => isMap(e) && known(e.id) && isStr(e.a)), cut: list(r.cut, isStr),
    own: list(r.own, (e) => isMap(e) && isStr(e.id) && isStr(e.t) && String(e.sec) in SECS), ed: map(r.ed, isStr), bar: map(r.bar, Array.isArray),
  }
}
const shelfOf = () => kept().map(load).filter((x): x is Thing => !!x)

export function createView(): View {
  // what was open when the visitor left; the first version of the page kept its picks in the same place
  const was = getNote<unknown>('create.now', null)
  let t: Thing = fresh()
  if (was && (was as Thing).v === 2) t = load(was) ?? fresh()
  else if (was && (was as Old).name?.trim() && !shelfOf().some((x) => x.n === (was as Old).n)) setNote(LIST, [was, ...kept()].slice(0, 24))
  let at: At = !t.ops.length ? (t.feel ? 'draw' : 'crate') : t.what || t.log.length || t.old || t.pa ? 'lab' : 'what'
  let nails = 0
  let cur: Entry | null = null
  let part: 'a' | 'b' | 'more' = 'a'
  let draft = ''
  let mate: Thing | null = null
  let marker = false
  let editing = ''
  let stamping = false
  let sheetUp = false
  let known = new Set<string>()
  let first = true
  let shown: string[] = []
  let said: '' | 'kept' | 'full' | 'copied' | 'nocopy' = ''

  return room('mk', tr('Something has arrived', 'Alguma coisa chegou'), (main, L, end) => {
    const s = T[L]
    const i = L === 'en' ? 0 : 1
    setHere(tr(T.en.here, T['pt-BR'].here), tr(T.en.here2, T['pt-BR'].here2))
    main.innerHTML = `<section class="mk-st"><canvas class="mk-sc" aria-hidden="true"></canvas><header class="mk-hh"><h1>${s.h}</h1><p class="mk-sub" role="status"></p></header>
      <button type="button" class="mk-hot"></button><aside class="mk-no" hidden></aside><div class="mk-dk"></div><div class="mk-be" hidden></div></section>
      <section class="mk-fi" aria-label="${s.file}"><button type="button" class="mk-up" aria-expanded="false"></button><div class="mk-fs"></div><p class="sr-only" role="status" data-live></p></section>`
    const q = <E extends HTMLElement>(x: string) => main.querySelector<E>(x)!
    const st = q('.mk-st')
    const dock = q('.mk-dk')
    const hot = q<HTMLButtonElement>('.mk-hot')
    const be = q('.mk-be')
    const fi = q('.mk-fi')
    const fs = q('.mk-fs')
    const sc: Lab = lab(q<HTMLCanvasElement>('.mk-sc'), t.n, () => tick())
    let table: Bench | null = null
    let spr: Spr | null = null
    let body: P[] = []
    const timers: number[] = []
    const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, reducedMotion() ? Math.min(ms, 60) : ms))
    const small = () => matchMedia('(max-width: 900px)').matches

    const store = () => setNote('create.now', t)
    const drawn = () => {
      spr = sprite(t.ops)
      body = describe(t.ops)
    }
    const tell = (x: string) => (q('.mk-sub').textContent = x)
    const floor = () => {
      sc.floor((at === 'crate' ? (small() ? 100 : 60) : dock.offsetHeight) + (small() ? 66 : 22))
      const no = q('.mk-no')
      const hh = q('.mk-hh')
      sc.head(small() && !no.hidden ? no.offsetTop + no.offsetHeight + 6 : hh.offsetTop + hh.offsetHeight + 8)
    }
    const ro = new ResizeObserver(floor)
    ro.observe(dock)
    ro.observe(q('.mk-hh'))
    ro.observe(q('.mk-no'))
    const shelf = () => sc.shelf(shelfOf().filter((x) => x.n !== t.n).slice(0, 4).map((x) => sprite(x.ops, 0.4)))

    // ------------------------------------------------------------ notes from the afternoon shift
    let hint: Stuck | null = null
    const slipNote = (k: string | null) => {
      const el = q('.mk-no')
      if (!k || shown.includes(k)) return void (el.hidden = true)
      shown.push(k)
      el.hidden = false
      el.innerHTML = `<b>${s.from}</b><p>${NOTES[k][i]}</p><button type="button" data-x aria-label="${s.close}">×</button>`
      sfx('papel', { vol: 0.2 })
    }
    const advise = () => {
      if (at === 'feel') return slipNote('feel')
      if (at !== 'lab') return slipNote(null)
      const did = (k: string) => t.log.some((e) => e.id.startsWith(k))
      const n = t.log.length
      if (t.what && n === 0 && t.what.length < 60) return slipNote('thing')
      if (n >= 2 && !did('alone')) return slipNote('want')
      if (n >= 3 && !did('slip')) return slipNote('slip')
      if (n >= 4 && !Object.keys(t.bar).length && !shown.includes('black')) return slipNote('black')
      if (n >= 2 && shelfOf().some((x) => x.n !== t.n)) return slipNote('merge')
      slipNote(null)
    }

    // ------------------------------------------------------------ a question, answered in the visitor's words
    interface Ask { q: string; tips?: P[]; listen?: { extra: { id: string; word: P; re: RegExp }[]; about?: RegExp }; must?: boolean; back?: boolean; done(v: string, act: string | null, x: string | null): void }
    function ask(o: Ask) {
      let act: string | null = null
      let ex: string | null = null
      let chosen = false
      const verbs = o.listen ? `<div class="mk-vb"><p class="mk-on" role="status"></p><div class="mk-vs" hidden>${o.listen.extra.map((x) => `<button type="button" data-ex="${x.id}">${x.word[i]}</button>`).join('')}${ACTS.map((a) => `<button type="button" data-act="${a.id}">${a.word[i]}</button>`).join('')}</div></div>` : ''
      dock.innerHTML = `<form class="mk-qu"><label for="mk-a">${o.q}</label><textarea id="mk-a" rows="2" maxlength="320" placeholder="${s.ph}">${esc(draft)}</textarea>${verbs}<div class="mk-tp" hidden>${(o.tips ?? []).map((x, k) => `<button type="button" data-tip="${k}">${x[i]}</button>`).join('')}</div>
        <div class="mk-ro"><button class="mk-b">${s.ok}</button>${o.tips ? `<button type="button" class="mk-lk" data-stuck>${s.stuck}</button>` : ''}${o.must ? '' : `<button type="button" class="mk-lk" data-skip>${s.skip}</button>`}${o.back ? `<button type="button" class="mk-lk" data-back>${s.cancel}</button>` : ''}</div></form>`
      const ta = dock.querySelector('textarea')!
      const on = dock.querySelector('.mk-on')
      const vs = dock.querySelector<HTMLElement>('.mk-vs')
      const show = () => {
        if (!on || !vs) return
        const w = [ex && o.listen!.extra.find((x) => x.id === ex)?.word[i], act && s.it.replace('{x}', actOf(act)!.word[i])].filter(Boolean)
        const lost = !w.length && ta.value.trim().length > 14
        on.innerHTML = w.length ? `${s.on} <b>${w.join(', ')}</b> <button type="button" class="mk-lk" data-swap>${s.swap}</button>` : lost ? s.none : ''
        if (lost) vs.hidden = false
        vs.querySelectorAll<HTMLElement>('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.act ?? '') === act || (b.dataset.ex ?? '') === ex)))
        sc.play(act, ex)
      }
      const listen = () => {
        if (!o.listen) return
        if (!chosen) {
          ex = o.listen.extra.find((x) => x.re.test(ta.value))?.id ?? null
          act = hear(ta.value, ex && o.listen.about ? o.listen.about : undefined)
        }
        show()
      }
      let wait = 0
      ta.addEventListener('input', () => {
        draft = ta.value
        clearTimeout(wait)
        wait = window.setTimeout(listen, 380)
        timers.push(wait)
      })
      ta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault()
          dock.querySelector('form')!.requestSubmit()
        }
      })
      const finish = (v: string) => {
        clearTimeout(wait)
        if (o.listen && v) {
          if (!chosen) {
            ex = o.listen.extra.find((x) => x.re.test(v))?.id ?? null
            act = hear(v, ex && o.listen.about ? o.listen.about : undefined)
          }
          sc.play(act, ex)
        }
        draft = ''
        if (v) sfx('caneta', { vol: 0.4 })
        o.done(v, act, ex)
      }
      dock.querySelector('form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        const v = ta.value.trim()
        if (!v) {
          ta.focus()
          dock.querySelector<HTMLElement>('.mk-tp')!.hidden = false
          return
        }
        finish(v)
      })
      dock.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        const d = b.dataset
        if (d.stuck !== undefined) {
          dock.querySelector<HTMLElement>('.mk-tp')!.hidden = false
          b.hidden = true
          sfx('papel', { vol: 0.25 })
        } else if (d.tip) {
          ta.value = draft = o.tips![Number(d.tip)][i]
          chosen = false
          listen()
          ta.focus()
        } else if (d.skip !== undefined) finish('')
        else if (d.back !== undefined) {
          draft = ''
          sc.prop(null)
          go('lab')
        } else if (d.swap !== undefined && vs) vs.hidden = !vs.hidden
        else if (d.act) {
          chosen = true
          act = act === d.act ? null : d.act
          show()
          vs!.hidden = !!act
        } else if (d.ex) {
          chosen = true
          ex = ex === d.ex ? null : d.ex
          show()
        }
      }
      if (draft) listen()
      // on a touch screen the keyboard would cover the table before anybody saw what is on it
      const f = matchMedia('(pointer: coarse)').matches ? dock.querySelector('form')! : ta
      if (f !== ta) f.tabIndex = -1
      f.focus({ preventScroll: true })
    }

    // ------------------------------------------------------------ the steps of the night
    /** The last nail is out. Also when the language changes before the lid has finished rising. */
    function lifted() {
      hot.hidden = true
      later(() => at === 'crate' && go('feel'), 1300)
    }
    function go(to: At) {
      at = to
      dock.onclick = null
      dock.innerHTML = ''
      table?.stop()
      table = null
      be.hidden = to !== 'draw'
      main.dataset.at = to
      hot.hidden = to !== 'crate' && to !== 'lab'
      if (to === 'crate') {
        tell(s.crate)
        sc.crate(nails)
        if (nails < 3) hot.innerHTML = `<span>${s.nail[nails]}</span>`
        else lifted()
      } else if (to === 'feel') {
        tell(s.open)
        ask({ q: FEEL.q[i], tips: FEEL.tips, done: (v) => {
          t.feel = v
          store()
          write()
          go('draw')
        } })
      } else if (to === 'draw') {
        tell('')
        table = bench(be, L, t.ops, { change: (o: Op[]) => {
          t.ops = o
          store()
        }, done: (o) => {
          t.ops = o
          store()
          drawn()
          sfx('papel-grande', { vol: 0.4 })
          sc.crate(4)
          sc.thing(spr, 'rise')
          write()
          go(t.what || t.log.length || t.pa || t.old ? 'lab' : 'what')
        } })
        be.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
      } else if (to === 'what') {
        tell('')
        ask({ q: WHAT.q[i], tips: undefined, done: (v) => {
          t.what = v
          store()
          write()
          go('lab')
        } })
      } else if (to === 'blend') {
        tell('')
        ask({ q: BLEND.q[i], tips: BLEND.tips, listen: { extra: [] }, done: (v, a) => {
          t.blend = v
          if (a && a !== 'none') t.got = [...new Set([...(t.got ?? []), a])]
          store()
          write()
          go('lab')
        } })
      } else if (to === 'lab') {
        const tried = cur?.id.replace(/\d+$/, '')
        cur = null
        tell(t.log.length ? s.next : first && t.ops.length && !t.feel ? s.back : s.lab)
        sc.habits(acts(t))
        tray()
        hot.innerHTML = `<span>${s.poke}</span>`
        if (!first) (dock.querySelector<HTMLElement>(`[data-test="${tried}"]`) ?? dock.querySelector('button'))?.focus({ preventScroll: true })
      } else if (to === 'test') test()
      else if (to === 'two') two()
      else if (to === 'how') how()
      advise()
      floor()
      first = false
    }

    function tray() {
      const last = (id: string) => [...t.log].reverse().find((e) => e.id === id || (id === 'yours' && e.id.startsWith('yours')))
      dock.innerHTML = `<div class="mk-tr" role="group" aria-label="${s.next}">${TESTS.map((x) => {
        const e = last(x.id)
        const res = e ? (x.id === 'yours' || x.id === 'ask' ? e.b || e.a : e.a) : x.do[i]
        return `<button type="button" data-test="${x.id}"${e ? ' class="is-did"' : ''}>${pic(x.id)}<b>${x.name[i]}</b><span>${esc(res)}</span></button>`
      }).join('')}<button type="button" data-two>${pic('two')}<b>${s.two}</b><span>${s.twoDo}</span></button><button type="button" data-redraw>${pic('redraw')}<b>${s.redraw}</b><span>${s.redrawDo}</span></button></div>`
      dock.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        if (b.dataset.test) {
          const k = b.dataset.test
          const old = t.log.find((x) => x.id === k)
          let id = k
          if (k === 'yours') for (let n = 2; t.log.some((x) => x.id === id); n++) id = `yours${n}`
          cur = k !== 'yours' && old ? { ...old } : { id, a: '' }
          part = 'a'
          draft = cur.a
          sc.prop(k)
          go('test')
        } else if (b.dataset.two !== undefined) go('two')
        else if (b.dataset.redraw !== undefined) go('draw')
      }
    }

    function test() {
      if (!cur) return go('lab')
      const e = cur
      const k = e.id.replace(/\d+$/, '')
      const d = testOf(k)
      sc.prop(k)
      const name = d.name[i]
      tell(d.set[i] || `${name}.`)
      const keep = () => {
        t.log = t.log.some((x) => x.id === e.id) ? t.log.map((x) => (x.id === e.id ? e : x)) : [...t.log, e]
        for (const id of [`${e.id}.a`, `${e.id}.b`, ...(e.act ? [`more.${e.act}`] : []), ...(k === 'alone' ? ['des.want'] : []), ...(k === 'slip' ? ['con.slip', 'add.slip'] : [])]) delete t.ed[id], delete t.bar[id], (t.cut = t.cut.filter((c) => c !== id))
        store()
        write()
        sc.habits(acts(t))
      }
      const after = () => {
        // one more question about what it does, the first time it does it
        const a = e.act && actOf(e.act)
        if (a && !e.more && !t.log.some((x) => x.id !== e.id && x.act === e.act)) {
          part = 'more'
          tell('')
          return ask({ q: a.ask[i], tips: a.tips, done: (v) => {
            if (v) e.more = v
            keep()
            leave()
          } })
        }
        leave()
      }
      const leave = () => {
        go('lab')
        // the prop stays a moment, so that the last reaction is seen
        later(() => at === 'lab' && sc.prop(null), k === 'alone' ? 500 : 4200)
      }
      const second = () => {
        part = 'b'
        if (draft === '' && e.b) draft = e.b
        ask({ q: d.ask2![i], tips: d.tips2, listen: k === 'yours' ? { extra: [] } : undefined, done: (v, a) => {
          e.b = v || undefined
          if (k === 'yours') e.act = a ?? undefined
          if (k === 'ask' && v) sc.talk(e.a, v), note({ f: 210, to: 150, dur: 0.5, vol: 0.06, attack: 0.05 })
          keep()
          after()
        } })
        if (k === 'ask') sc.talk(e.a, '')
      }
      if (part === 'more') return after()
      if (part === 'b' && e.a) return second()
      ask({ q: d.q[i], tips: d.tips, must: true, back: true, listen: k === 'ask' || k === 'yours' || k === 'slip' ? undefined : { extra: d.extra, about: k === 'guard' ? d.extra[0].re : undefined }, done: (v, a, x) => {
        e.a = v
        if (!d.ask2 || k === 'alone') {
          e.act = a ?? undefined
          e.x = x ?? undefined
        }
        if (d.ask2) {
          keep()
          second()
        } else {
          keep()
          after()
        }
      } })
      if (e.a && (e.act || e.x)) sc.play(e.act ?? null, e.x ?? null)
    }

    // ------------------------------------------------------------ two on the same table
    const mini = (host: HTMLElement, c: HTMLCanvasElement) => host.prepend(c)
    function two() {
      const l = shelfOf().filter((x) => x.n !== t.n)
      tell('')
      dock.innerHTML = l.length
        ? `<div class="mk-qu"><h2 tabindex="-1">${s.which}</h2><div class="mk-pk">${l.map((x, k) => `<button type="button" data-k="${k}"><span>${esc(nameOf(x, L))}</span></button>`).join('')}</div><div class="mk-ro"><button type="button" class="mk-lk" data-back>${s.cancel}</button></div></div>`
        : `<div class="mk-qu"><h2 tabindex="-1">${s.noTwo}</h2><div class="mk-ro"><button type="button" class="mk-b" data-new>${s.keepNew}</button><button type="button" class="mk-lk" data-back>${s.cancel}</button></div></div>`
      dock.querySelectorAll<HTMLElement>('[data-k]').forEach((b, k) => mini(b, coverOf(l[k], 0.4)))
      dock.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
      dock.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        if (b.dataset.k) {
          mate = l[Number(b.dataset.k)]
          sc.pair(sprite(mate.ops))
          sfx('copo', { vol: 0.35 })
          go('how')
        } else if (b.dataset.new !== undefined) keep() && start()
        else go('lab')
      }
    }
    function how() {
      if (!mate) return go('lab')
      const other = mate
      const ways = join(t.ops, other.ops)
      sc.pair(sprite(other.ops))
      dock.innerHTML = `<div class="mk-qu"><h2 tabindex="-1">${s.how}</h2><div class="mk-pk is-way">${ways.map((_, k) => `<button type="button" data-k="${k}"><span>${s.ways[k]}</span></button>`).join('')}</div><div class="mk-ro"><button type="button" class="mk-lk" data-back>${s.cancel}</button></div></div>`
      dock.querySelectorAll<HTMLElement>('[data-k]').forEach((b, k) => {
        const x = sprite(ways[k], 0.6)
        x.c.setAttribute('aria-hidden', 'true')
        mini(b, x.c)
      })
      dock.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
      dock.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        if (!b.dataset.k) {
          mate = null
          sc.pair(null)
          return go('lab')
        }
        if (!keep()) return
        const n = fresh()
        n.pa = [t.n, other.n]
        n.got = [...new Set([...acts(t), ...acts(other)])].filter((a) => a !== 'none').slice(0, 5)
        n.ops = ways[Number(b.dataset.k)]
        t = n
        mate = null
        known = new Set()
        store()
        drawn()
        dock.innerHTML = ''
        dock.onclick = null
        sc.fuse(spr!, () => {
          sc.habits(acts(t))
          write()
          shelf()
          go('blend')
        })
      }
    }

    const keep = (): boolean => {
      const l = kept()
      const had = l.some((x) => x.n === t.n)
      if (!had && l.length >= 24) {
        say('full')
        if (small()) open(true)
        return false
      }
      setNote(LIST, [structuredClone(t), ...l.filter((x) => x.n !== t.n)])
      shelf()
      return true
    }
    function start(next?: Thing) {
      t = next ?? fresh()
      known = new Set(next ? lines(next, L, describe(next.ops)).map((x) => x.id) : [])
      nails = 0
      cur = null
      mate = null
      draft = ''
      editing = ''
      stamping = false
      said = ''
      store()
      drawn()
      sc.prop(null)
      sc.pair(null)
      sc.habits(acts(t))
      sc.crate(next ? -1 : 0)
      sc.thing(next ? spr : null, 'rise')
      shelf()
      open(false)
      write()
      go(next ? 'lab' : 'crate')
      if (!small()) scrollTo({ top: 0 })
    }

    // ------------------------------------------------------------ the file
    /** On the page, and in the one line that is never redrawn: a status that is born with its text is not read aloud. */
    const say = (x: typeof said) => {
      said = x
      const text = x ? s[x] : ''
      const el = fs.querySelector('.mk-say')
      if (el) el.textContent = text
      const live = q('[data-live]')
      live.textContent = ''
      later(() => (live.textContent = text), 50)
    }
    /** The paper is written again from the start: the focus goes to the first of these places that is still there. */
    const back = (...to: string[]) => {
      const el = to.map((x) => fs.querySelector<HTMLElement>(x)).find(Boolean) ?? fs.querySelector<HTMLElement>('button, a')
      el?.focus({ preventScroll: true })
    }
    const at_ = (id: string) => (id.startsWith('new.') ? `[data-new="${CSS.escape(id.slice(4))}"]` : `.mk-tx[data-id="${CSS.escape(id)}"]`)
    /** Where to go when a sentence leaves: the one after it, or the one before. */
    const near = (id: string) => {
      const l = lines(t, L, body)
      const k = l.findIndex((x) => x.id === id)
      return [l[k + 1], l[k - 1]].filter((x) => k >= 0 && x).map((x) => at_(x.id))
    }
    const spell = (x: Line, isNew: boolean) => {
      const b = t.bar[x.id] ?? []
      return words(x.t).map((w, k) => (/^\s*$/.test(w) ? w : `<i data-w="${k}"${b.includes(k) ? ' class="is-bar"' : ''}${isNew ? ` style="--d:${k}"` : ''}${marker ? ` role="button" tabindex="-1" aria-pressed="${b.includes(k)}"${b.includes(k) ? ` aria-label="${s.black}"` : ''}` : ''}>${esc(w)}</i>`)).join('')
    }
    const editor = (id: string, text: string, isOwn: boolean) => `<form class="mk-ed" data-id="${esc(id)}"><textarea rows="3" maxlength="600" aria-label="${s.sentence}">${esc(text)}</textarea><div class="mk-ro"><button class="mk-b">${s.save}</button><button type="button" class="mk-lk" data-cut>${s.cut}</button>${isOwn || t.ed[id] === undefined ? '' : `<button type="button" class="mk-lk" data-orig>${s.orig}</button>`}</div></form>`
    function write() {
      const l = lines(t, L, body)
      const news = l.filter((x) => !known.has(x.id))
      const all = known.size > 0 || news.length < 12
      const kind = KINDS.find((k) => k.c === t.cls)
      const [bg, ink] = inksOf(t.cls)
      const sec = (k: Sec) => {
        const mine = l.filter((x) => x.sec === k)
        if (!mine.length && editing !== `new.${k}`) return ''
        return `<section><h3>${SECS[k][i]}</h3>${mine.map((x) => {
          if (editing === x.id) return editor(x.id, x.t, x.id.startsWith('own.'))
          const isNew = all && !known.has(x.id)
          return `<p class="mk-ln${isNew ? ' is-new' : ''}">${x.label ? `<b>${x.label}</b>` : ''}<span class="mk-tx" data-id="${esc(x.id)}"${marker ? '' : ' role="button" tabindex="0"'}>${spell(x, isNew)}</span></p>`
        }).join('')}${editing === `new.${k}` ? editor(`new.${k}`, '', true) : `<button type="button" class="mk-lk mk-mo" data-new="${k}">${s.more}</button>`}</section>`
      }
      const has = l.length > 0
      const list = shelfOf()
      fs.innerHTML = `<div class="mk-pp"><header class="mk-hd2"><div class="mk-cvr"></div><div><p class="mk-num">${number(t, L)}</p><label class="mk-nm"><span class="sr-only">${s.name}</span><textarea rows="1" maxlength="60" placeholder="${esc(t.old ? nameOf({ ...t, name: '' }, L) : s.namePh)}">${esc(t.name)}</textarea></label>
        <p class="mk-cl">${s.cls}: <b${kind ? ` style="background:${bg};color:${ink}"` : ''}>${kind ? CLASSES[t.cls] : s.pend}</b></p>${t.why ? `<p class="mk-wh2">${s.reason} ${esc(t.why)}</p>` : ''}${has ? `<button type="button" class="mk-lk" data-stamp aria-expanded="${stamping}">${kind ? s.restamp : s.stamp}</button>` : ''}</div></header>
        ${stamping ? `<form class="mk-ki"><fieldset><legend class="sr-only">${s.cls}</legend>${KINDS.map((k) => `<label><input type="radio" name="k" value="${k.c}"${k.c === t.cls ? ' checked' : ''}/><span><b style="background:${inksOf(k.c)[0]};color:${inksOf(k.c)[1]}">${CLASSES[k.c]}</b> ${k.when[i]}</span></label>`).join('')}</fieldset><label class="mk-wy">${s.why}<input type="text" maxlength="160" placeholder="${s.whyPh}" value=""/></label><div class="mk-tp"></div><div class="mk-ro"><button class="mk-b">${s.doStamp}</button></div><p class="mk-er" role="status"></p></form>` : ''}
        ${has ? `<div class="mk-md" role="group"><button type="button" data-md="0" aria-pressed="${!marker}">${s.pen}</button><button type="button" data-md="1" aria-pressed="${marker}">${s.mark}</button><span>${marker ? s.markHelp : s.penHelp}</span></div>` : `<p class="mk-emp">${s.empty}</p>`}
        ${(['con', 'des', 'log', 'add'] as const).map(sec).join('')}${t.cut.length ? `<button type="button" class="mk-lk" data-uncut>${s.undoCut}</button>` : ''}</div>
        <div class="mk-ac">${t.ops.length ? `<div class="mk-ro"><button type="button" class="mk-b" data-keep>${s.keep}</button><button type="button" class="mk-b is-q" data-img>${s.img}</button><button type="button" class="mk-b is-q" data-copy>${s.copy}</button><button type="button" class="mk-b is-q" data-print>${s.print}</button><button type="button" class="mk-b is-q" data-fresh>${s.fresh}</button></div>` : ''}<p class="mk-say">${said ? s[said] : ''}</p>
        ${list.length ? `<h2>${s.shelf}</h2><ul class="mk-sl">${list.map((x) => `<li><button type="button" data-open="${x.n}"${x.n === t.n ? ' aria-current="true"' : ''}><span>${esc(nameOf(x, L))}</span></button><button type="button" class="mk-lk" data-del="${x.n}">${s.del}</button></li>`).join('')}</ul>` : ''}
        <p class="mk-wn">${s.note} <a href="https://scp-wiki.wikidot.com/how-to-write-an-scp" target="_blank" rel="noopener">${s.guide}</a>.</p></div>`
      const c = coverOf(t, 0.6)
      c.setAttribute('role', 'img')
      c.setAttribute('aria-label', s.plate)
      fs.querySelector('.mk-cvr')!.append(c)
      fs.querySelectorAll<HTMLElement>('[data-open]').forEach((b, k) => b.prepend(coverOf(list[k], 0.4)))
      const nm = fs.querySelector<HTMLTextAreaElement>('.mk-nm textarea')!
      const fit = () => {
        nm.style.height = 'auto'
        nm.style.height = `${nm.scrollHeight}px`
      }
      fit()
      nm.oninput = () => {
        t.name = nm.value.replace(/\n/g, ' ')
        store()
        fit()
        top()
      }
      nm.onkeydown = (e) => e.key === 'Enter' && (e.preventDefault(), nm.blur())
      if (marker) fs.querySelector<HTMLElement>('[data-w]')?.setAttribute('tabindex', '0')
      if (stamping) tips()
      if (news.length && all && !first) {
        const el = fs.querySelector<HTMLElement>('.is-new')
        if (el && !small()) fi.scrollTo({ top: el.offsetTop - 160, behavior: reducedMotion() ? 'auto' : 'smooth' })
      }
      known = new Set(l.map((x) => x.id))
      top()
    }
    /** On a phone the file is a sheet at the bottom: its edge shows the last thing written. */
    function top() {
      const l = lines(t, L, body)
      const x = l.filter((y) => y.sec === 'log').pop() ?? l.filter((y) => y.sec === 'des').pop()
      const up = q('.mk-up')
      up.innerHTML = sheetUp ? `<b>${s.closeFile}</b>` : `<b>${s.openFile}</b><span>${x ? esc(barred(t, x)) : s.empty}</span>`
      up.setAttribute('aria-expanded', String(sheetUp))
    }
    function open(on: boolean) {
      if (on === sheetUp) return
      sheetUp = on
      fi.classList.toggle('is-up', on)
      sfx('papel', { vol: 0.3 })
      top()
      sc.away(on)
      if (on) fi.scrollTop = 0
    }
    const tips = () => {
      const f = fs.querySelector<HTMLFormElement>('.mk-ki')!
      const c = KINDS.find((k) => k.c === Number((f.elements.namedItem('k') as RadioNodeList).value))
      f.querySelector('.mk-tp')!.innerHTML = (c?.tips ?? []).map((x) => `<button type="button" data-why>${x[i]}</button>`).join('')
    }
    fs.addEventListener('change', (e) => (e.target as HTMLElement).matches('.mk-ki [name=k]') && tips())
    fs.addEventListener('submit', (e) => {
      e.preventDefault()
      const f = e.target as HTMLFormElement
      if (f.matches('.mk-ki')) {
        const c = Number((f.elements.namedItem('k') as RadioNodeList).value)
        const why = f.querySelector<HTMLInputElement>('.mk-wy input')!
        const kind = (f.elements.namedItem('k') as RadioNodeList).value !== ''
        if (!kind || !why.value.trim()) {
          f.querySelector('.mk-er')!.textContent = s.needWhy
          return void (kind ? why : f.querySelector<HTMLElement>('input')!).focus()
        }
        if (t.cls !== 9 && t.cls !== c) {
          t.was = t.cls
          known.delete('add.cls')
        }
        t.cls = c
        t.why = why.value.trim()
        delete t.ed['con.cls']
        known.delete('con.cls')
        stamping = false
        store()
        stampSound()
        write()
        fs.querySelector('.mk-cl')!.classList.add('is-hit')
        fs.querySelector<HTMLElement>('[data-stamp]')?.focus({ preventScroll: true })
      } else if (f.matches('.mk-ed')) {
        const id = f.dataset.id!
        const v = f.querySelector('textarea')!.value.replace(/\s+/g, ' ').trim()
        const to = [at_(id), ...near(id)]
        if (id.startsWith('new.')) {
          const own = `own.${Date.now().toString(36)}`
          if (v) t.own.push({ id: own, sec: id.slice(4) as Sec, t: v }), to.unshift(at_(own))
        } else if (!v) t.cut.push(id)
        else if (id.startsWith('own.')) t.own = t.own.map((x) => (x.id === id ? { ...x, t: v } : x))
        else if (v !== lines(t, L, body).find((x) => x.id === id)?.t) t.ed[id] = v
        if (v !== undefined) delete t.bar[id]
        editing = ''
        store()
        sfx('caneta', { vol: 0.35 })
        write()
        back(...to, '[data-uncut]')
      }
    })
    const edit = (id: string) => {
      editing = id
      write()
      const ta = fs.querySelector<HTMLTextAreaElement>('.mk-ed textarea')
      ta?.focus({ preventScroll: true })
      ta?.setSelectionRange(ta.value.length, ta.value.length)
    }
    fs.addEventListener('keydown', (e) => {
      const el = e.target as HTMLElement
      if (el.matches('.mk-tx') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        edit(el.dataset.id!)
      } else if (el.matches('.mk-ed textarea')) {
        if (e.key === 'Escape') {
          const to = at_(editing)
          editing = ''
          write()
          back(to)
        }
        else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) e.preventDefault(), el.closest('form')!.requestSubmit()
      } else if (el.matches('[data-w]')) {
        const l = [...fs.querySelectorAll<HTMLElement>('[data-w]')]
        const k = l.indexOf(el)
        const to = { ArrowRight: k + 1, ArrowLeft: k - 1, ArrowDown: k + 8, ArrowUp: k - 8 }[e.key]
        if (to !== undefined) {
          e.preventDefault()
          const n = l[Math.max(0, Math.min(l.length - 1, to))]
          el.tabIndex = -1
          n.tabIndex = 0
          n.focus()
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          ink(el, !el.classList.contains('is-bar'))
        }
      }
    })
    // the marker: one stroke blacks out, or uncovers, whatever it passes over
    let stroke: boolean | null = null
    const ink = (w: HTMLElement, on: boolean) => {
      const id = w.closest<HTMLElement>('.mk-tx')!.dataset.id!
      const k = Number(w.dataset.w)
      const b = new Set(t.bar[id] ?? [])
      if (b.has(k) === on) return
      on ? b.add(k) : b.delete(k)
      if (b.size) t.bar[id] = [...b]
      else delete t.bar[id]
      w.classList.toggle('is-bar', on)
      w.setAttribute('aria-pressed', String(on))
      if (on) w.setAttribute('aria-label', s.black)
      else w.removeAttribute('aria-label')
      sfx('caneta', { vol: 0.22, rate: 0.8 })
      store()
      top()
    }
    const under = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('.mk-fs [data-w]')
    fs.addEventListener('pointerdown', (e) => {
      const w = marker && under(e)
      if (!w) return
      stroke = !w.classList.contains('is-bar')
      ink(w, stroke)
    })
    const drag = (e: PointerEvent) => {
      const w = stroke === null ? null : under(e)
      if (w) ink(w, stroke!)
    }
    const lift = () => void (stroke = null)
    window.addEventListener('pointermove', drag)
    window.addEventListener('pointerup', lift)
    window.addEventListener('pointercancel', lift)

    fs.addEventListener('click', async (e) => {
      const el = e.target as HTMLElement
      const tx = el.closest<HTMLElement>('.mk-tx')
      if (tx && !marker) return edit(tx.dataset.id!)
      const b = el.closest<HTMLElement>('button')
      if (!b) return
      const d = b.dataset
      if (d.md) {
        marker = d.md === '1'
        editing = ''
        write()
        fs.querySelector<HTMLElement>(`[data-md="${d.md}"]`)!.focus({ preventScroll: true })
      } else if (d.stamp !== undefined) {
        stamping = !stamping
        write()
        back(stamping ? '.mk-ki input' : '[data-stamp]')
      } else if (d.why !== undefined) {
        const f = fs.querySelector<HTMLInputElement>('.mk-wy input')!
        f.value = b.textContent!
        f.focus()
      } else if (d.new) edit(`new.${d.new}`)
      else if (d.cut !== undefined) {
        const id = b.closest('form')!.dataset.id!
        const to = id.startsWith('new.') ? [at_(id)] : near(id)
        if (id.startsWith('own.')) t.own = t.own.filter((x) => x.id !== id)
        else if (!id.startsWith('new.')) t.cut.push(id)
        editing = ''
        store()
        sfx('tesoura', { vol: 0.3 })
        write()
        back(...to, '[data-uncut]')
      } else if (d.orig !== undefined) {
        const id = b.closest('form')!.dataset.id!
        delete t.ed[id]
        delete t.bar[id]
        editing = ''
        store()
        write()
        back(at_(id))
      } else if (d.uncut !== undefined) {
        const to = t.cut.map(at_)
        t.cut = []
        store()
        write()
        back(...to)
      } else if (d.keep !== undefined) {
        if (!keep()) return
        stampSound()
        write()
        say('kept')
        back('[data-keep]')
        if (at === 'lab') advise()
      } else if (d.open) {
        const x = shelfOf().find((y) => y.n === Number(d.open))
        if (x && x.n !== t.n) {
          // whatever is on the table goes back to the shelf first, if it was there or has been worked on
          if (t.ops.length && !keep()) return
          start(x)
        } else open(false)
      } else if (d.del) {
        if (d.sure === undefined) {
          d.sure = ''
          b.textContent = s.sure
          return
        }
        const k = shelfOf().findIndex((x) => x.n === Number(d.del))
        setNote(LIST, kept().filter((x) => x.n !== Number(d.del)))
        sfx('papel', { vol: 0.3 })
        shelf()
        write()
        const left = shelfOf()
        back(`[data-del="${left[Math.min(k, left.length - 1)]?.n}"]`, '[data-keep]')
      } else if (d.fresh !== undefined) {
        if (t.ops.length && !keep()) return
        start()
      } else if (d.print !== undefined) print()
      else if (d.copy !== undefined) {
        try {
          await navigator.clipboard.writeText(plain())
          say('copied')
        } catch {
          say('nocopy')
        }
      } else if (d.img !== undefined) void picture()
    })

    function plain(): string {
      const l = lines(t, L, body)
      const out = [`${number(t, L)}: ${nameOf(t, L)}`, `${s.cls}: ${t.cls === 9 ? s.pend : CLASSES[t.cls]}`, ...(t.why ? [`${s.reason} ${t.why}`] : [])]
      for (const k of ['con', 'des', 'log', 'add'] as const) {
        const m = l.filter((x) => x.sec === k)
        if (m.length) out.push('', SECS[k][i], ...m.flatMap((x) => [...(x.label ? [x.label] : []), barred(t, x)]))
      }
      return [...out, '', s.by].join('\n')
    }
    async function picture() {
      const [wall] = inksOf(t.cls)
      const l = lines(t, L, body)
      const get = (...ids: string[]) => ids.flatMap((id) => l.filter((x) => x.id === id || (id.endsWith('*') && x.id.startsWith(id.slice(0, -1)))).slice(0, 1).map((x) => barred(t, x)))
      const text = [...get('des.what', 'des.o2', 'des.blend'), ...l.filter((x) => x.sec === 'des' && ACTS.some((a) => `des.${a.id}` === x.id)).slice(0, 2).map((x) => barred(t, x)), ...get('des.want', 'con.slip', 'con.cls')].slice(0, 5).join(' ')
      const s2 = sprite(t.ops, 1.8)
      await shareCard({ file: `${L === 'en' ? 'proposal' : 'proposta'}-${t.n}`, title: `${number(t, L)} · ${t.cls === 9 ? s.pend : CLASSES[t.cls]}`, big: nameOf(t, L), text, foot: s.by, colors: ['#f6f1e2', '#1d1512', t.cls === 1 || t.cls === 9 ? '#1d1512' : wall], art: (c, W, H) => {
        c.fillStyle = wall
        c.fillRect(0, 0, W, H)
        c.fillStyle = disc(t.cls)
        c.beginPath()
        c.arc(W / 2, H / 2 + 10, 270, 0, 7)
        c.fill()
        const f = Math.min((W * 0.8) / s2.w, (H - 60) / s2.h)
        c.drawImage(s2.c, W / 2 - (s2.w * f) / 2, H / 2 - (s2.h * f) / 2, s2.w * f, s2.h * f)
      } })
    }

    // ------------------------------------------------------------ the stage itself
    hot.addEventListener('click', () => {
      if (at === 'lab') return sc.poke()
      if (at !== 'crate') return
      nails++
      sfx(nails < 3 ? 'metal' : 'porta-madeira', { vol: 0.4 })
      if (nails < 3) {
        sc.crate(nails)
        hot.innerHTML = `<span>${s.nail[nails]}</span>`
      } else {
        sc.crate(3)
        lifted()
      }
    })
    q('.mk-no').addEventListener('click', (e) => (e.target as HTMLElement).closest('[data-x]') && (q('.mk-no').hidden = true))
    q('.mk-up').addEventListener('click', () => open(!sheetUp))
    fi.addEventListener('pointerenter', () => !small() && sc.away(true))
    fi.addEventListener('pointerleave', () => !small() && sc.away(false))
    fi.addEventListener('focusin', () => sc.away(true))
    st.addEventListener('focusin', () => sc.away(false))
    let raf = 0
    const follow = () => {
      raf = requestAnimationFrame(follow)
      if (hot.hidden) return
      const w = sc.where()
      hot.style.transform = `translate(${Math.round(w.x - w.w / 2)}px, ${Math.round(w.y - w.h / 2)}px)`
      hot.style.width = `${Math.round(w.w)}px`
      hot.style.height = `${Math.round(w.h)}px`
    }
    follow()
    let knock = 0
    const beat = window.setInterval(() => {
      if (at === 'crate' && nails < 3 && !document.hidden && knock++ < 12) sfx('batida-porta', { vol: 0.14, rate: 0.8 })
    }, 3400)
    hint = stuck(() => at === 'lab' && t.log.length === 0 && dock.querySelector('.mk-tr')?.classList.add('is-hint'), { after: 14, times: 1 })

    drawn()
    shelf()
    if (t.ops.length) sc.thing(spr)
    else if (at !== 'crate') sc.crate(3)
    if (first) known = new Set(lines(t, L, body).map((x) => x.id))
    fi.classList.toggle('is-up', sheetUp)
    write()
    go(at)
    end(() => {
      cancelAnimationFrame(raf)
      clearInterval(beat)
      timers.forEach(clearTimeout)
      hint?.stop()
      table?.stop()
      ro.disconnect()
      sc.stop()
      window.removeEventListener('pointermove', drag)
      window.removeEventListener('pointerup', lift)
      window.removeEventListener('pointercancel', lift)
    })
  })
}
