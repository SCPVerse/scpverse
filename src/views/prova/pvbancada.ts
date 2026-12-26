// The examination bench, second version (#/prova/bancada, beside #/bench). The loupe is still here, for three parts of each
// object. What closes the sheet is the trial: the object is put to work on the table and does what its file says it does.
// The stage is in pvbancada-stage.ts, the loupe in pvbancada-kit.ts and each object has its own file. The table remembers
// what happened for as long as the visitor stays on the site; nothing is written in the browser.
// Tests: ?obj=109 opens an object, &go=1 goes straight to its trial.
import './pvbancada.css'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { scpById } from '../../data/scps'
import { hush, setPageScene, telexTick, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { whenEntered } from '../../ui/gate'
import { OBJECTS } from '../bench/objects'
import * as THREE from 'three'
import { Stage, type Hand } from './pvbancada-stage'
import { exam, SLOTS, tape, type Ctx, type Trial } from './pvbancada-kit'
import { drop } from './pvbancada-mat'
import { canteen } from './pvbancada-water'
import { toothbrush } from './pvbancada-brush'
import { key } from './pvbancada-key'
import { toaster } from './pvbancada-toast'
import { pills } from './pvbancada-pills'
import { teddy } from './pvbancada-bear'

const TRIALS: Trial[] = [canteen, key, toaster, toothbrush, pills, teddy]
const HERE = [
  tr('Look at the three numbered parts with the loupe. Then put the object to work and see what it does.', 'Olhe com a lupa as três partes numeradas. Depois ponha o objeto para trabalhar e veja o que ele faz.'),
  tr('Drag to turn the object. The loupe follows the mouse; with a finger, drag it by the handle.', 'Arraste para girar o objeto. A lupa segue o mouse; com o dedo, puxe pelo cabo dela.'),
  tr('With the keyboard, click the table or reach it with Tab. The arrows move and Enter does what the line at the top says.', 'No teclado, chegue até a mesa com Tab. As setas movem e Enter faz o que está escrito no alto.'),
  tr('What each object leaves behind stays at the back of the table until you wipe it.', 'O que cada objeto deixa fica no fundo da mesa até você passar o pano.'),
]
const S: Record<Lang, Record<string, string>> = {
  en: { h: 'Examination bench', exam: 'Turn the object and bring the loupe to the numbers.', exam426: 'Turn me and bring the loupe to my numbers.', nudge426: 'There is still a number on me to look at. Turn me.', keys426: 'Arrows turn me. Enter reads my next number.', keys: 'Arrows turn it. Enter reads the next number.', trial: 'On the table', tray: 'Another object', objs: 'Objects', again: 'Do it again', next: 'Bring the next one: {n}', wipe: 'Wipe the table', all: 'The tray is empty', allp: 'Everything that is still at the back of the table was left by you.', read: 'Read the file', orig: 'Read the original', done: 'examined', table: 'The table. {o}', now: 'On the table: {n}.', nudge: 'There is still a number to look at. Turn the object.', by: 'Facts from “SCP-{id}” by {a}, CC BY-SA 3.0. {ours}' },
  'pt-BR': { h: 'Bancada de exame', exam: 'Gire o objeto e leve a lupa até os números.', exam426: 'Me gire e leve a lupa até os meus números.', nudge426: 'Ainda falta olhar um número em mim. Me gire.', keys426: 'As setas me giram. Enter lê o meu próximo número.', keys: 'As setas giram. Enter lê o próximo número.', trial: 'Na mesa', tray: 'Outro objeto', objs: 'Objetos', again: 'Fazer de novo', next: 'Trazer o próximo: {n}', wipe: 'Passar um pano na mesa', all: 'A bandeja está vazia', allp: 'O que ficou no fundo da mesa foi você que deixou.', read: 'Ler a ficha', orig: 'Ler o original', done: 'examinado', table: 'A mesa. {o}', now: 'Na mesa: {n}.', nudge: 'Ainda falta olhar um número. Gire o objeto.', by: 'Fatos de “SCP-{id}”, de {a}, CC BY-SA 3.0. {ours}' },
}
/** What SCPVerse made up in each trial, said at the foot of the sheet. */
const OURS: Record<string, Text> = {
  109: tr('The tank, the scale and this pouring are SCPVerse creations.', 'A cuba, a balança e este despejo são criação do SCPVerse.'),
  '005': tr('The padlock and the box with the ornaments are SCPVerse creations. The rule on the note is from the file.', 'O cadeado e a caixa dos enfeites são criação do SCPVerse. A regra do bilhete é da ficha.'),
  '426': tr('The bread and this sheet are SCPVerse creations.', 'O pão e esta folha são criação do SCPVerse.'),
  '500': tr('The seal, your request, the answer to it and this count are SCPVerse creations.', 'O lacre, o seu pedido, a resposta e esta contagem são criação do SCPVerse.'),
  '1048': tr('The cotton, the crayon, the dark and your verdict are SCPVerse creations. The file never says which bear is on this table.', 'O algodão, o giz, a luz apagada e o seu veredito são criação do SCPVerse. A ficha não diz qual urso está nesta mesa.'),
  '063': tr('The file never tests the bristles on a hand. The plate, the glove and your hand are SCPVerse creations.', 'A ficha não testa as cerdas numa mão. A chapa, a luva e a sua mão são criação do SCPVerse.'),
}

interface Log { found: number[]; lines: [string, string][]; L: Lang | null; data: unknown }
/** Lives as long as the tab does not reload. */
const logs = new Map<string, Log>()
/** What was on the table when the page was last drawn, for when the language changes. */
let onTable = -1
const log = (id: string): Log => logs.get(id) ?? (logs.set(id, { found: [], lines: [], L: null, data: null }), logs.get(id)!)

export function view(): View {
  setHere(...HERE)
  return room('pv-bancada', tr('Examination bench', 'Bancada de exame'), (main, L, onEnd) => {
    const s = S[L]
    const q = new URLSearchParams(location.search)
    const calm = reducedMotion()
    const first = onTable < 0
    let cur = first ? Math.max(0, TRIALS.findIndex((t) => t.id === q.get('obj'))) : onTable
    onTable = cur
    let phase: 'exam' | 'trial' | 'end' = 'exam'
    let alive = true
    // lines are written in one language; in the other, the ending still says how it went
    logs.forEach((l) => { if (l.L !== L) l.lines = [] })
    const obj = (i = cur) => OBJECTS.find((o) => o.id === TRIALS[i].id)!
    // once somebody has written about it, there is only one way to call the toaster
    const name = (i: number) => (TRIALS[i].id === '426' && log('426').data !== null ? tr('Me', 'Eu')[L] : obj(i).name[L])
    main.innerHTML = `<div class="bc"><section class="bc-stage" aria-label="${s.h}"><div class="bc-ring" aria-hidden="true" hidden><i></i></div>
      <div class="bc-top"><h1>${s.h}</h1><p class="bc-do"></p><p class="bc-keys" aria-hidden="true"></p></div>
      <button type="button" class="bc-tb" data-tray aria-expanded="false">${s.tray}</button><div class="bc-nav" role="group" aria-label="${s.objs}"></div></section>
      <aside class="bc-sheet"></aside></div><p class="sr-only" role="status"></p>`
    const $ = <E extends HTMLElement = HTMLElement>(x: string) => main.querySelector<E>(x)!
    const host = $('.bc-stage')
    const sheet = $('.bc-sheet')
    const nav = $('.bc-nav')
    const voice = main.querySelector<HTMLElement>(':scope > [role=status]')!
    const live = (t: string) => { voice.textContent = t }
    const st = new Stage(host, $('.bc-ring'), calm)
    const cv = st.gl.domElement
    cv.tabIndex = 0
    cv.setAttribute('role', 'application')

    // ---------------------------------------------------------------- the sheet
    const flash = () => {
      const el = $('.bc-do')
      el.classList.remove('is-new')
      void el.offsetWidth
      el.classList.add('is-new')
    }
    const say = (t: string, keys?: string) => {
      const el = $('.bc-do')
      if (el.textContent !== t) {
        el.textContent = t
        flash()
      }
      if (keys !== undefined) $('.bc-keys').textContent = keys
      cv.setAttribute('aria-label', `${s.table.replace('{o}', t)} ${$('.bc-keys').textContent}`)
    }
    let typing: number[] = []
    const type = (el: HTMLElement) => {
      if (calm) return
      const text = el.textContent!
      el.innerHTML = `<span class="sr-only">${esc(text)}</span><span aria-hidden="true"><span></span><span class="bc-yet">${esc(text)}</span></span>`
      // the words still to come already have their place, so nothing below them moves
      const [out, yet] = [...el.lastElementChild!.children]
      for (let i = 1; i <= text.length; i++) typing.push(window.setTimeout(() => { out.textContent = text.slice(0, i); yet.textContent = text.slice(i); if (i % 2) telexTick() }, i * 13))
    }
    const down = () => { sheet.scrollTo({ top: sheet.scrollHeight, behavior: calm ? 'instant' : 'smooth' }) }
    const paper = (fresh = -1) => {
      typing.forEach(clearTimeout)
      typing = []
      const t = TRIALS[cur], o = obj(), l = log(t.id)
      const own = scpById(t.id)
      const author = (own ?? o.src!).author
      sheet.className = `bc-sheet is-${phase} o-${t.id}`
      sheet.innerHTML = `<h2>${esc(o.title[L])}</h2>
        <ol class="bc-ex">${t.spots.map(([, a, b], k) => (l.found.includes(k) ? `<li data-k="${k}"><i>${k + 1}</i><b>${esc(a[L])}</b> <span>${esc(b[L])}</span></li>` : `<li class="is-blank" aria-hidden="true"><i>${k + 1}</i></li>`)).join('')}</ol>
        <div class="bc-go">${phase === 'exam' && l.found.length === t.spots.length ? `<button type="button" class="bc-b" data-go>${esc(t.go[L])}</button>` : ''}</div>
        <section class="bc-tr" ${phase !== 'trial' && !l.lines.length ? 'hidden' : ''}><h3>${s.trial}</h3><ul>${phase === 'end' ? l.lines.map(([, h]) => `<li>${h}</li>`).join('') : ''}</ul><div class="bc-ask"></div></section>
        <div class="bc-end">${phase === 'end' ? closing() : ''}</div>
        <footer class="bc-by"><p>${own?.route ? `<a href="${own.route}">${s.read}</a>` : `<a href="https://scp-wiki.wikidot.com/scp-${t.id}" target="_blank" rel="noopener noreferrer">${s.orig}${newTab()}</a>`}</p><p>${s.by.replace('{id}', t.id).replace('{a}', esc(author === 'Unknown Author' && L === 'pt-BR' ? 'autoria desconhecida' : author)).replace('{ours}', OURS[t.id][L])}</p></footer>`
      if (fresh >= 0) type(sheet.querySelector<HTMLElement>(`[data-k="${fresh}"] span`)!)
    }
    const left = () => TRIALS.map((_, k) => (cur + 1 + k) % TRIALS.length).find((k) => log(TRIALS[k].id).data === null)
    const closing = () => {
      const t = TRIALS[cur], l = log(t.id), n = left()
      return `<div class="bc-cl">${t.close(l.data as never, L)}</div>
        ${n === undefined ? `<div class="bc-all"><h3>${s.all}</h3><p>${s.allp}</p><button type="button" class="bc-b" data-wipe>${s.wipe}</button></div>` : `<button type="button" class="bc-b" data-obj="${n}">${s.next.replace('{n}', name(n))}</button>`}<button type="button" class="bc-x" data-again>${s.again}</button>`
    }
    const paintNav = () => {
      nav.innerHTML = TRIALS.map((t, i) => `<button type="button" data-obj="${i}" aria-pressed="${i === cur}">${name(i)}${log(t.id).data !== null ? `<span class="sr-only">, ${s.done}</span>` : ''}</button>`).join('')
    }
    const tray = (open: boolean) => {
      nav.classList.toggle('is-open', open)
      $('[data-tray]').setAttribute('aria-expanded', String(open))
    }

    // ---------------------------------------------------------------- the table
    /** What the other trials left: at the back, and on the linoleum. */
    const setBack = (except: string | null) => {
      for (const g of [st.back, st.marks]) { drop(g); g.clear() }
      TRIALS.forEach((t, i) => {
        const l = log(t.id)
        if (l.data === null || t.id === except) return
        const { o, mark } = t.remain(l.data as never, L)
        const slot = new THREE.Group()
        slot.position.set(SLOTS[i], 0, -3.35)
        const tp = tape(name(i))
        tp.position.z = 0.78
        slot.add(o, tp)
        st.back.add(slot)
        if (mark) st.marks.add(mark)
      })
    }
    const ctx = (): Ctx => {
      const t = TRIALS[cur], l = log(t.id)
      const ul = () => sheet.querySelector('.bc-tr ul')!
      return {
        L, st, calm,
        model: () => obj().build(),
        say: (x, k) => { say(x[L], k?.[L]) },
        write(html, id = `l${l.lines.length}`) {
          const had = l.lines.findIndex(([i]) => i === id)
          if (had >= 0) {
            l.lines[had][1] = html
            const li = ul().querySelector(`[data-l="${id}"]`)
            if (li) li.innerHTML = html
            return
          }
          l.lines.push([id, html])
          const li = document.createElement('li')
          li.dataset.l = id
          li.innerHTML = html
          li.className = 'is-new'
          ul().append(li)
          sfx('caneta', { vol: 0.25 })
          down()
        },
        live,
        ask(html, on) {
          const box = sheet.querySelector<HTMLElement>('.bc-ask')!
          const had = box.contains(document.activeElement)
          box.innerHTML = html
          on?.(box)
          // the button that was pressed is gone: the hands go back to the table
          if (had && !box.contains(document.activeElement)) cv.focus({ preventScroll: true })
          if (html) sheet.scrollTo({ top: Math.min(box.offsetTop - 12, sheet.scrollHeight), behavior: calm ? 'instant' : 'smooth' })
        },
        ok: () => help.ok(),
        end(data) {
          l.data = data
          phase = 'end'
          window.setTimeout(() => {
            if (!alive || TRIALS[cur] !== t || phase !== 'end') return
            paper()
            paintNav()
            // the last one: step back and see the whole table
            if (left() === undefined) table()
            say(status(), '')
            const el = sheet.querySelector<HTMLElement>('.bc-cl')!
            focusEnd(el)
            // all of the ending in sight when it fits; if not, from its first line
            const box = sheet.querySelector<HTMLElement>('.bc-end')!
            sheet.scrollTo({ top: Math.min(box.offsetTop - 10, box.offsetTop + box.offsetHeight + 14 - sheet.clientHeight), behavior: calm ? 'instant' : 'smooth' })
          }, calm ? 200 : 1300)
        },
      }
    }
    // nobody speaks of SCP-426 as an object, and neither does the table
    const own = (k: string) => s[k + TRIALS[cur].id] ?? s[k]
    const status = () => (left() === undefined ? s.all : s.now.replace('{n}', name(cur)))
    const table = () => {
      setBack(null)
      st.put({ group: new THREE.Group(), frame: { at: [0, 0.62, -3], w: 7.3, h: 2, pitch: 0.24 }, tick: () => false })
    }
    const toExam = (now = false) => {
      const t = TRIALS[cur], l = log(t.id)
      phase = l.data === null ? 'exam' : 'end'
      setBack(null)
      st.put(exam(ctx(), obj(), t, l.found, (k) => {
        l.found.push(k)
        help.ok()
        paper(k)
        live(`${t.spots[k][1][L]}. ${t.spots[k][2][L]}`)
        const li = sheet.querySelector<HTMLElement>(`[data-k="${k}"]`)!
        const ready = l.found.length === t.spots.length && phase === 'exam'
        ;(ready && sheet.scrollHeight > sheet.clientHeight ? sheet.querySelector('.bc-go')! : li).scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }), now)
      paper()
      paintNav()
      say(phase === 'end' ? status() : own('exam'), own('keys'))
      sheet.scrollTop = 0
    }
    const toTrial = () => {
      const t = TRIALS[cur], l = log(t.id)
      l.lines = []
      l.L = L
      l.data = null
      phase = 'trial'
      paper()
      paintNav()
      setBack(t.id)
      sfx('metal', { vol: 0.2 })
      st.put(t.start(ctx()))
      sheet.scrollTo({ top: sheet.querySelector<HTMLElement>('.bc-tr')!.offsetTop - 14 })
      cv.focus({ preventScroll: true })
    }
    const help = stuck(() => {
      if (phase === 'exam' && log(TRIALS[cur].id).found.length < 3) say(own('nudge'))
      else if (!st.act?.key?.('hint')) flash()
      hush({ f: 700, dur: 0.1, vol: 0.05 })
    }, { after: 25, times: 5, when: () => phase !== 'end' })

    // ---------------------------------------------------------------- hands
    const at = (e: PointerEvent): Hand => {
      const r = cv.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top, touch: e.pointerType !== 'mouse' }
    }
    let busy = -1
    cv.addEventListener('pointerdown', (e) => {
      if (busy >= 0 || e.button) return
      tray(false)
      host.classList.add('is-hand')
      if (!st.act?.down?.(at(e))) return
      busy = e.pointerId
      cv.setPointerCapture(e.pointerId)
      st.kick()
    })
    cv.addEventListener('pointermove', (e) => {
      const h = at(e)
      if (busy === e.pointerId) st.act?.move?.(h)
      else if (busy < 0 && !h.touch) cv.style.cursor = st.act?.hover?.(h) || ''
      else return
      st.kick()
    })
    const up = (e: PointerEvent) => {
      if (busy !== e.pointerId) return
      busy = -1
      st.act?.up?.(at(e))
      st.kick()
    }
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    // the end of a drag must not swallow the next tap
    cv.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false })
    cv.addEventListener('keydown', (e) => {
      host.classList.remove('is-hand')
      if (e.ctrlKey || e.metaKey || e.altKey || !st.act?.key?.(e.key)) return
      e.preventDefault()
      st.kick()
    })
    main.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (!b) return
      const d = b.dataset
      if (d.obj !== undefined) {
        cur = onTable = Number(d.obj)
        tray(false)
        hush({ f: 240, type: 'lowpass', dur: 0.2, vol: 0.2 })
        sfx('gaveta', { vol: 0.25 })
        toExam()
        if (b.closest('.bc-nav')) nav.querySelector<HTMLElement>(`[data-obj="${cur}"]`)?.focus({ preventScroll: true })
        else cv.focus({ preventScroll: true })
      } else if ('tray' in d) { tick(); tray(!nav.classList.contains('is-open')) }
      else if ('go' in d) toTrial()
      else if ('again' in d) toTrial()
      else if ('wipe' in d) {
        sfx('tecido', { vol: 0.6 })
        logs.clear()
        cur = onTable = 0
        toExam()
        cv.focus({ preventScroll: true })
      }
    })
    main.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !nav.classList.contains('is-open')) return
      tray(false)
      $('[data-tray]').focus()
    })

    if (import.meta.env.DEV) Object.assign(window, { bancada: st }) // the tests ask it where things are
    const ro = new ResizeObserver(() => { st.fit(); st.kick() })
    st.fit()
    if (first && q.get('go')) { log(TRIALS[cur].id).found = [0, 1, 2]; toExam(true); toTrial() } else toExam(true)
    ro.observe(host)
    // the paint on labels and dials needs the letters to be here
    void document.fonts.load('700 20px "Sofia Sans"').then(() => alive && st.kick())
    void whenEntered().then(() => {
      if (!alive) return
      setPageScene('bancada', (c, out) => ({
        nodes: [100, 200.6].map((f, i) => {
          const o = c.createOscillator()
          const g = c.createGain()
          o.frequency.value = f
          g.gain.value = i ? 0.003 : 0.009
          o.connect(g).connect(out)
          o.start()
          return o
        }),
      }))
    })
    onEnd(() => {
      alive = false
      help.stop()
      ro.disconnect()
      typing.forEach(clearTimeout)
      st.end()
    })
  })
}
