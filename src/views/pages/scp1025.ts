// SCP-1025: you are the one who takes notes. Somebody reads a page of the book behind the glass, you mark on the glass
// what looks like a symptom, and the pen finds the word: which word depends only on the title at the top of the sheet.
// Four people, one set of movements (scp1025-stage.ts). At the end the four recordings run side by side with your notes
// under them, and nobody was ever ill. A blank sheet is a good sheet: nothing here pushes anybody to mark.
// The people behind the glass come to no harm, and no line on this page is about the visitor's own body.
import './scp1025.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { write } from '../../ui/finger'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop as around, sfx, voice, type Line } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { FACT, PAGES, SAY, SIGNS, T, WHO, pagesOf, type PageId, type SayId, type Sign } from './scp1025-lines'
import { CAST, LONG, SPOT, WHEN, chair, coffeeAt, colleague, emptyTable, factAt, leaving, poseAt, readingAt, ring, room, seated, signAt, veil, wax, type Mark, type Pose } from './scp1025-stage'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const HERE = [
  x('Press the button under the window: the person reads a page, and you watch for half a minute.', 'Aperte o botão embaixo da janela: a pessoa lê uma página, e você observa por meio minuto.'),
  x('If something looks like a symptom, tap the glass or draw on it. With the keyboard, press Enter.', 'Se alguma coisa parecer sintoma, toque no vidro ou risque nele. No teclado, aperte Enter.'),
  x('You may also leave the sheet blank. After four people you see the four recordings together.', 'Você também pode deixar a ficha em branco. Depois de quatro pessoas, você vê as quatro gravações juntas.'),
  x('The illnesses here are old names that nobody diagnoses any more. Nothing on this page is medical advice.', 'As doenças daqui são nomes antigos, que ninguém mais diagnostica. Nada nesta página é orientação médica.'),
]
type State = 'wait' | 'read' | 'watch' | 'after' | 'exit' | 'empty' | 'ring' | 'phone' | 'end'
interface Sheet { page: PageId; signs: Map<Sign, { n: number; t: number }>; marks: Mark[]; wall: boolean }

/** Ballpoint capitals. `cross` strikes out the first letters, as the colleague does with his numbers. */
function ink(el: HTMLElement, text: string, w: number, h: number, cross = 0) {
  if (w < 20) return
  const step = (h / 6) * 5.3
  const rule = h * 1.72
  const per = Math.max(8, Math.floor((w - 4) / step))
  const rows: string[] = []
  for (const word of text.normalize('NFC').split(/\s+/)) {
    const last = rows[rows.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= per) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(word)
  }
  let d = rows.map((r, j) => write(r, 2 + ((j * 7) % 4), j * rule + (rule - h) * 0.7, 1e6, h).strokes.map((s) => `M${s.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`).join('')).join('')
  for (let i = 0; i < cross; i++) d += `M${(2 + i * 2 * step - 3).toFixed(1)} ${(rule * 0.72).toFixed(1)}L${(2 + i * 2 * step + step).toFixed(1)} ${(rule * 0.42).toFixed(1)}`
  el.innerHTML = `<span class="sr-only">${esc(text)}</span><svg width="${w}" height="${(rows.length * rule).toFixed(1)}" viewBox="0 0 ${w} ${(rows.length * rule).toFixed(1)}" aria-hidden="true"><path d="${d}"/></svg>`
}

/** A cough through a pane of glass: two short breaths, no pitch to speak of. */
const cough = (vol: number, pan = 0, k = 1) => {
  hush({ f: 1150 * k, to: 520 * k, q: 0.9, dur: 0.13, vol: 0.3 * vol, pan })
  note({ f: 210 * k, to: 120 * k, type: 'triangle', dur: 0.1, vol: 0.05 * vol, pan })
  hush({ f: 700 * k, to: 380 * k, q: 1.2, dur: 0.2, vol: 0.12 * vol, at: 0.1, pan })
}
/** What the room sounds like between two moments of the recording. */
function cues(a: number, b: number, vol: number, pan = 0, k = 1) {
  const at = (t: number) => a < t && b >= t
  if (at(3.2)) cough(vol, pan, k)
  if (at(3.68)) cough(vol * 0.8, pan, k * 0.94)
  for (const t of [6.75, 7.05, 7.35]) if (at(t)) hush({ f: 3600, to: 2600, q: 1.4, dur: 0.09, vol: 0.05 * vol, pan })
  for (let i = 0; i < 7; i++) if (at(10.15 + i * 0.4348)) hush({ f: 420, to: 190, q: 1.6, dur: 0.06, vol: 0.28 * vol, pan })
  if (at(15.1)) hush({ f: 900, to: 420, q: 0.7, dur: 1, vol: 0.12 * vol, pan, attack: 0.18 })
  for (const t of [17.75, 18.1, 18.45]) if (at(t)) hush({ f: 1500, to: 1000, q: 0.9, dur: 0.22, vol: 0.06 * vol, pan, attack: 0.05 })
  if (at(20.15)) sfx('cadeira', { vol: 0.16 * vol, pan })
}

function fit(cv: HTMLCanvasElement) {
  const r = cv.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.round(r.width * dpr)
  const h = Math.round(r.height * dpr)
  if (cv.width !== w || cv.height !== h) {
    cv.width = w
    cv.height = h
  }
  // the whole height, or a slice 600 wide on a narrow window
  const k = Math.max(h / 600, 0) * (w / Math.max(1, h) < 1 ? w / Math.max(1, h) : 1) || 1
  return { k, ox: w / 2 - 400 * k, oy: h - 600 * k, left: 400 - w / 2 / k, dpr, r, w, h }
}

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const page = $('.hy')
  const booth = $('.hy-b')
  const glass = $('.hy-g')
  const cv = $<HTMLCanvasElement>('.hy-g canvas')
  const g = cv.getContext('2d')!
  const go = $<HTMLButtonElement>('.hy-go')
  const box = $('.hy-say')
  const live = $('.hy-live')
  const list = $('.hy-l')
  const end = $('.hy-e')
  const timers = new Set<number>()
  const later = (ms: number, f: () => void) => {
    const id = window.setTimeout(() => (timers.delete(id), f()), ms)
    timers.add(id)
  }

  let state: State = 'wait'
  let i = 0
  let t = 0 // seconds of the recording
  let clock = 0 // seconds of this state
  let run = getNote<number>('1025.run', 0)
  let sheets: Sheet[] = []
  let wear = 0
  let light = reduced ? 1 : 0
  let talking = 0
  let told: Sign = 'still'
  let drawing: { m: Mark; from: number; ringed: boolean; len: number } | null = null
  let fresh = 0
  const cur = () => sheets[i]
  const deal = () => (sheets = pagesOf(run).map((p) => ({ page: p, signs: new Map(), marks: [], wall: false })))
  deal()

  // ---- voices: one at a time, words on the glass
  let line: Line | null = null
  let turn = 0
  const hushUp = () => {
    turn++
    line?.stop()
    line = null
    talking = 0
  }
  const say = (id: SayId, who: 'me' | 'o5' = 'me') => {
    hushUp()
    const mine = turn
    const text = SAY[id][L]
    box.innerHTML = `<b class="sr-only">${who === 'me' ? s.me : s.o5}:</b> ${esc(text)}`
    box.classList.add('is-on')
    box.classList.toggle('is-o5', who === 'o5')
    talking = who === 'me' ? performance.now() + text.length * 58 : 0
    void voice(`1025.${id}`, { through: who === 'o5' ? 'phone' : wear > 0 ? 'far' : 'dry', pan: who === 'o5' ? 0 : -0.35 }).then((l) => {
      if (mine !== turn) return l.stop()
      if (!l.on) return
      line = l
      if (talking) talking = performance.now() + l.seconds * 1000
    })
  }
  const shut = () => {
    hushUp()
    box.classList.remove('is-on')
  }

  // ---- the sheet
  const W = () => Math.floor(list.clientWidth)
  const H = () => (window.innerWidth < 700 ? 13 : 15)
  /** Rows written by the colleague, in red: his numbers, never yours. */
  let red: { text: string; cross: number }[] = []
  const paper = (only = '') => {
    const c = cur()
    const w = W()
    const p = PAGES[c.page]
    const read = c.page === 'none' || !['wait', 'read'].includes(state) || (state === 'read' && clock > 1.5)
    $('.hy-who').textContent = i < 3 ? WHO[i][L] : s.nobody
    const name = $('.hy-n')
    if (read && name.dataset.is !== c.page) {
      name.dataset.is = c.page
      ink(name, p.name[L], w, H() * 1.55)
      name.classList.remove('is-new')
      void name.offsetWidth
      name.classList.add('is-new')
      if (state === 'read') sfx('caneta', { vol: 0.4 })
    } else if (!read) {
      name.dataset.is = ''
      name.innerHTML = ''
    } else ink(name, p.name[L], w, H() * 1.55)
    $('.hy-a').textContent = read ? p.about[L] : ''
    const rows: { k: string; text: string; cls: string; cross: number }[] = red.map((r, k) => ({ k: `red${k}`, text: r.text, cls: 'is-red', cross: r.cross }))
    for (const [id, v] of c.signs) rows.push({ k: id, text: `${p.read[id][L]}${v.n > 1 ? ` ${'I'.repeat(Math.min(6, v.n))}` : ''}`, cls: '', cross: 0 })
    if (c.wall) rows.push({ k: 'wall', text: s.wall, cls: 'is-wall', cross: 0 })
    // a narrow window shows the word the pen has just found at the top of the list
    if (window.innerWidth <= 900 && !only.startsWith('red')) {
      rows.reverse()
      const j = rows.findIndex((r) => r.k === only)
      if (j > 0) rows.unshift(...rows.splice(j, 1))
    }
    list.replaceChildren(
      ...rows.map((r) => {
        const li = document.createElement('li')
        li.className = `${r.cls}${r.k === only ? ' is-new' : ''}`
        ink(li, r.text, w, H(), r.cross)
        return li
      }),
    )
  }
  const ro = new ResizeObserver(() => (state === 'end' ? void cards() : paper()))
  ro.observe(list)
  ctx.onEnd(() => ro.disconnect())

  // ---- marking
  const help = stuck(() => {
    if (state !== 'wait') return
    hushUp()
    box.textContent = i === 3 ? s.first4 : s.first
    box.classList.add('is-on')
    go.classList.add('is-hint')
  }, { after: 25, times: 2, when: () => state === 'wait' })
  ctx.onEnd(help.stop)
  const measure = () => {
    if (cur().wall) return
    cur().wall = true
    sfx('caneta', { vol: 0.35 })
    paper('wall')
  }
  const chalkKey = $<HTMLButtonElement>('.hy-chalk')
  chalkKey.addEventListener('click', measure)
  const count = (p: [number, number]) => {
    const c = cur()
    // yesterday's chalk line, or the ruler: that one can be checked
    if (i === 3 && p[0] < 340 && p[0] > 190 && (p[0] < 252 || (p[1] > 125 && p[1] < 185))) return measure()
    const id = signAt(t)
    const old = c.signs.get(id)
    if (old) old.n++
    else c.signs.set(id, { n: 1, t })
    sfx('caneta', { vol: 0.35 })
    paper(id)
  }
  const place = (e: PointerEvent): [number, number] => {
    const f = fit(cv)
    return [((e.clientX - f.r.left) * f.dpr - f.ox) / f.k, ((e.clientY - f.r.top) * f.dpr - f.oy) / f.k]
  }
  const squeak = () => hush({ f: 2100 + Math.random() * 500, to: 1700, q: 5, dur: 0.07, vol: 0.05 })
  const tapped = (at: [number, number]) => {
    const m: Mark = { pts: ring(at, sheets.reduce((n, c) => n + c.marks.length, 1) * 1.7), t }
    cur().marks.push(m)
    fresh = performance.now()
    squeak()
    return m
  }
  glass.addEventListener('pointerdown', (e) => {
    if (e.button) return
    if (state !== 'watch') {
      if (state === 'wait') help.miss()
      return
    }
    glass.setPointerCapture(e.pointerId)
    const p = place(e)
    drawing = { m: { pts: [p], t }, from: t, ringed: false, len: 0 }
    cur().marks.push(drawing.m)
    count(p)
    squeak()
  })
  glass.addEventListener('pointermove', (e) => {
    if (!drawing) return
    const p = place(e)
    const q = drawing.m.pts[drawing.m.pts.length - 1]
    const d = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (d < 3) return
    drawing.len += d
    drawing.m.pts.push(p)
    if (drawing.m.pts.length % 6 === 0) squeak()
  })
  const lift = () => {
    if (!drawing) return
    // a tap becomes a ring, a stroke stays as it was drawn
    if (drawing.len < 14) {
      const marks = cur().marks
      marks.splice(marks.indexOf(drawing.m), 1)
      tapped(drawing.m.pts[0]).t = drawing.from
    }
    drawing = null
  }
  glass.addEventListener('pointerup', lift)
  glass.addEventListener('pointercancel', lift)
  const byKey = () => {
    if (state !== 'watch') return void (state === 'wait' && help.miss())
    const [a, b] = SPOT[signAt(t)]
    const at: [number, number] = [CAST[i].mirror ? 800 - a : a, b]
    tapped(at)
    count(at)
  }
  // a screen reader presses without a finger
  glass.addEventListener('click', (e) => void (e.detail === 0 && byKey()))
  glass.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    if (!e.repeat) byKey()
  })

  // ---- the order of things
  const button = (text: string, on = true) => {
    go.querySelector('span')!.textContent = text
    go.setAttribute('aria-disabled', String(!on))
    go.classList.toggle('is-lit', !on)
  }
  const set = (to: State) => {
    state = to
    clock = 0
    page.dataset.state = to
  }
  const come = () => {
    red = i === 3 ? [{ text: s.taller, cross: 0 }] : []
    told = 'still'
    t = 0
    chalkKey.hidden = i !== 3
    set('wait')
    if (!reduced) light = 0
    paper()
    const sh = $('.hy-p')
    sh.classList.remove('is-in')
    void sh.offsetWidth
    sh.classList.add('is-in')
    button(i === 3 ? s.start : s.ask)
    say((['hi', 'open2', 'open3', 'open4'] as const)[i])
  }
  const watch = () => {
    set('watch')
    t = 0
    shut()
    button(s.busy, false)
    paper()
    note({ f: 880, dur: 0.09, vol: 0.02 })
  }
  const after = () => {
    lift()
    const any = cur().signs.size > 0
    if (i === 3) {
      set('exit')
      return
    }
    set('after')
    if (any) wear++
    page.dataset.wear = String(wear)
    say((any ? (['yes1', 'yes2', 'yes3'] as const) : (['no1', 'no2', 'no3'] as const))[i])
    if (any && i === 0) sfx('tecido', { vol: 0.35, pan: -0.4 })
    if (any && i === 1) {
      sfx('porta-metal', { vol: 0.3, pan: 0.5 })
      sfx('trinco', { vol: 0.4, pan: 0.5, at: 0.9 })
    }
    if (i === 2) {
      // his pen, his numbers: one cough becomes a lot of them
      const steps: { text: string; cross: number }[] = [{ text: '1', cross: 0 }, { text: '1 5', cross: 1 }, { text: `1 5 ${s.many}`, cross: 2 }]
      steps.forEach((r, k) => later(reduced ? 0 : 900 + k * 1100, () => {
        if (state !== 'after' || i !== 2) return
        red = [r]
        sfx('caneta', { vol: 0.45, pan: -0.3 })
        paper('red0')
      }))
    }
    button(s.next)
  }
  const emptied = () => {
    set('empty')
    const fear = wear > 0 || cur().signs.size > 0
    if (fear) wear = Math.max(1, wear)
    say(fear ? 'gone' : 'left')
    if (fear) sfx('cadeira', { vol: 0.4, pan: -0.4 })
    button(s.busy, false)
    // the phone waits until he has finished
    const call = () => {
      if (state !== 'empty') return
      if (talking > performance.now()) return later(300, call)
      set('ring')
      button(s.phone)
      bell()
    }
    later(4200, call)
  }
  let mute = () => {}
  const bell = () => {
    if (state !== 'ring') return
    mute = sfx('telefone', { vol: 0.35, pan: 0.4 })
    cap(x('a telephone', 'um telefone'), 0.4)
    later(4200, bell)
  }
  go.addEventListener('click', (e) => {
    help.ok()
    go.classList.remove('is-hint')
    if (state === 'watch' && e.detail === 0) return byKey() // the same key goes on working
    if (go.getAttribute('aria-disabled') === 'true') return
    sfx('botao', { vol: 0.4 })
    if (state === 'wait') {
      if (i === 3) return watch()
      shut()
      set('read')
      button(s.reading, false)
      later(500, () => sfx('livro', { vol: 0.3 }))
    } else if (state === 'after') {
      i++
      come()
    } else if (state === 'ring') {
      mute()
      sfx('telefone-tira', { vol: 0.4, pan: 0.4 })
      set('phone')
      wear = 0
      page.dataset.wear = '0'
      say('phone', 'o5')
      button(s.all)
    } else if (state === 'phone') finish()
  })

  // ---- drawing the window
  const hours = (at: number) => 9 + (at / LONG) * 3
  const scene = (c: CanvasRenderingContext2D, k: number, pose: Pose, at: number, chalk?: string) => {
    room(c, { clock: hours(at), chalk })
    seated(c, CAST[k], pose)
  }
  const strokes = (c: CanvasRenderingContext2D, sh: Sheet, all: boolean, now: number) =>
    sh.marks.forEach((m, k) => {
      if (!all && t < m.t) return
      const newest = all && !drawing && k === sh.marks.length - 1
      wax(c, m.pts, newest && !reduced ? Math.min(1, (now - fresh) / 320) : 1, all ? 1 : Math.max(0.28, 1 - (t - m.t - 1.4) / 1.6))
    })
  const paint = (now: number) => {
    const f = fit(cv)
    if (!f.w) return
    g.setTransform(f.k, 0, 0, f.k, f.ox, f.oy)
    const c = cur()
    const chalk = i === 3 ? (L === 'en' ? 'yesterday' : 'ontem') : undefined
    const rest = poseAt(1 + Math.sin(now / 1900) * 0.95, reduced)
    if (state === 'exit') {
      g.save()
      leaving(g, CAST[3], Math.min(1, clock / 7.4), { clock: 12, chalk })
      g.restore()
    } else if (state === 'empty' || state === 'ring' || state === 'phone') {
      room(g, { clock: 12, chalk })
      chair(g)
      emptyTable(g)
    } else scene(g, i, state === 'read' ? readingAt(Math.min(1, clock / 3.4)) : state === 'watch' ? poseAt(t, reduced) : rest, state === 'watch' ? t : state === 'after' ? LONG : 0, chalk)
    veil(g, light, 0)
    strokes(g, c, true, now)
    // the booth, in the glass
    const busy = state === 'exit'
    const talk = talking > now && !reduced ? Math.abs(Math.sin(now / 90)) * 0.8 : 0
    const small = f.w / f.k < 700
    const k = small ? 0.86 : 1.12
    colleague(g, f.left + (small ? 74 : 122) + (busy ? -26 : 0), small ? 440 : 400, k, wear, talk, busy)
  }

  // ---- the four recordings
  let playing = false
  let cup = 0
  let over = false
  const mini = () => [...end.querySelectorAll<HTMLCanvasElement>('canvas')]
  const cards = () => {
    end.querySelectorAll<HTMLElement>('[data-ink]').forEach((el) => ink(el, el.dataset.ink!, Math.floor(el.closest('article')!.clientWidth) - (window.innerWidth <= 900 ? 16 : 28), window.innerWidth <= 900 ? 11 : 12.5))
  }
  const title = (p: PageId) => (p === 'none' ? s.taller : PAGES[p].name[L])
  const finish = () => {
    shut()
    timers.forEach(clearTimeout)
    timers.clear()
    set('end')
    t = 0
    cup = 0
    over = false
    playing = !reduced
    sfx('fita-entra', { vol: 0.4 })
    const used = sheets.filter((c) => c.signs.size)
    const why = !used.length ? s.blank : used.length === 1 ? s.one(title(used[0].page)) : s.same
    const rows = SIGNS.filter((q) => q !== 'still' || used.some((c) => c.signs.has('still')))
    end.innerHTML = `<h2>${s.endH}</h2><p class="hy-f">${s.wait}</p><div class="hy-4">${sheets
      .map((c) => `<article><canvas aria-hidden="true"></canvas><h3>${esc(title(c.page))}</h3>
        <ol>${rows.map((q) => { const v = c.signs.get(q); return `<li data-q="${q}"${v ? '' : ' class="is-blank"'}><span class="sr-only">${FACT[q][L]}: ${v ? '' : s.none}</span>${v ? `<div data-ink="${esc(PAGES[c.page].read[q][L])}"></div>` : '<i aria-hidden="true"></i>'}</li>` }).join('')}${c.wall ? `<li class="is-wall"><div data-ink="${esc(s.wall)}"></div></li>` : ''}</ol></article>`)
      .join('')}</div>
      <div class="hy-w"><input type="range" min="0" max="${LONG}" step="0.2" value="0" aria-label="${s.slide}" /><button type="button" class="hy-r">${s.play}</button></div>
      <div class="hy-o"><p>${esc(why)}</p>${used.length ? `<p>${esc(s.sealed)}</p>` : ''}<p class="hy-calm">${esc(s.calm)}</p><button type="button" class="hy-again">${s.again}</button></div>`
    end.hidden = false
    booth.hidden = true
    const range = end.querySelector<HTMLInputElement>('input')!
    range.addEventListener('input', () => {
      playing = false
      t = Number(range.value)
      // the end of the tape is the coffee
      over = t >= LONG - 0.1
      if (over) cup = 1
      if (over) page.classList.add('is-over')
      mark()
    })
    end.querySelector('.hy-r')!.addEventListener('click', () => {
      t = 0
      over = false
      playing = true
      sfx('botao', { vol: 0.35 })
    })
    end.querySelector('.hy-again')!.addEventListener('click', () => {
      run++
      setNote('1025.run', run)
      deal()
      i = 0
      wear = 0
      page.dataset.wear = '0'
      page.classList.remove('is-over', 'is-done')
      end.hidden = true
      end.innerHTML = ''
      booth.hidden = false
      window.scrollTo({ top: 0, behavior: 'instant' })
      come()
      go.focus({ preventScroll: true })
    })
    cards()
    window.scrollTo({ top: 0, behavior: 'instant' })
    focusEnd(end)
    if (reduced) {
      t = 3.4
      range.value = '3.4'
      mark()
      page.classList.add('is-over')
    }
  }
  /** One fact, four readings, the same second. */
  const mark = () => {
    page.classList.toggle('is-done', over)
    const f = factAt(t)
    const el = end.querySelector<HTMLElement>('.hy-f')!
    const text = over ? s.well : f === 'still' ? s.wait : s.all4(FACT[f][L])
    if (el.textContent !== text) el.textContent = text
    end.querySelectorAll<HTMLElement>('article').forEach((a, k) => {
      const st = sheets[k].signs.get('still')
      const now: Sign | '' = f !== 'still' ? f : st && t >= st.t && t < st.t + 2 ? 'still' : ''
      a.querySelectorAll<HTMLElement>('li').forEach((li) => li.classList.toggle('is-now', !over && li.dataset.q === now))
    })
  }
  const paintAll = () => {
    if (end.getBoundingClientRect().bottom < 0) return
    mini().forEach((c, k) => {
      const q = c.getContext('2d')!
      const f = fit(c)
      if (!f.w) return
      q.setTransform(f.k, 0, 0, f.k, f.ox, f.oy)
      room(q, { clock: over ? 15 + cup / 60 : hours(t), plain: true, warm: over ? 1 : 0 })
      seated(q, CAST[k], over ? coffeeAt(cup + k * 0.9, reduced) : poseAt(t, reduced))
      veil(q, 1, over ? Math.min(1, cup) : 0)
      if (!over) strokes(q, sheets[k], false, 0)
    })
  }

  // ---- time
  let before = performance.now()
  let raf = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - before) / 1000)
    before = now
    clock += dt
    light = Math.min(1, light + dt * 1.4)
    if (state === 'end') {
      if (playing) {
        const was = t
        t = Math.min(LONG, t + dt)
        for (let k = 0; k < 4; k++) cues(was, t, 0.5, -0.6 + k * 0.4, 1.12 - (k % 2) * 0.24)
        mark()
        end.querySelector<HTMLInputElement>('input')!.value = String(t)
        if (t >= LONG) {
          playing = false
          over = true
          cup = 0
          mark()
          page.classList.add('is-over')
          sfx('copo', { vol: 0.3 })
          note({ f: 392, dur: 1.8, vol: 0.03, attack: 0.08 })
          note({ f: 587, dur: 2, vol: 0.022, attack: 0.1, at: 0.22 })
        }
      }
      if (over) cup += dt
      return paintAll()
    }
    if (state === 'read') {
      if (clock > 1.5 && !$('.hy-n').dataset.is) paper()
      if (clock > 3.6) watch()
    } else if (state === 'watch') {
      const was = t
      t = Math.min(LONG, t + dt)
      cues(was, t, 1)
      const f = WHEN.find(([, a, b]) => t >= a + 0.5 && t <= b)?.[0]
      if (f && f !== told) {
        told = f
        live.textContent = FACT[f][L]
        if (f === 'cough') cap(x('a cough', 'uma tosse'))
        if (f === 'foot') cap(x('a shoe on the floor', 'um sapato batendo no chão'))
        if (f === 'sigh') cap(x('a sigh', 'um suspiro'))
      }
      if (t >= LONG) after()
    } else if (state === 'exit') {
      const was = (clock - dt) / 7.4
      const k = clock / 7.4
      const hit = (v: number) => was < v && k >= v
      for (const v of [0.18, 0.25, 0.32, 0.39]) if (hit(v)) sfx('passo-concreto', { vol: 0.2, pan: v })
      for (const v of [0.48, 0.51, 0.54, 0.57]) if (hit(v)) note({ f: 1240, dur: 0.07, vol: 0.022, pan: 0.4 })
      if (hit(0.6)) {
        sfx('trinco', { vol: 0.35, pan: 0.5 })
        live.textContent = L === 'en' ? 'He gets up, types a code and leaves through the door.' : 'Ele se levanta, digita uma senha e sai pela porta.'
        cap(x('a door opens', 'uma porta se abre'), 0.5)
      }
      if (hit(0.96)) sfx('porta-madeira', { vol: 0.3, pan: 0.5 })
      if (k > 1.06) emptied()
    }
    paint(now)
  }
  raf = requestAnimationFrame(frame)

  const lamp = around('lampada', 0.1)
  const air = around('ventilacao', 0.1)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    timers.forEach(clearTimeout)
    hushUp()
    mute()
    lamp.stop()
    air.stop()
    offBed()
  })
  let offBed = () => {}
  void ctx.entered.then(() => {
    if (!page.isConnected) return
    // the tube on the ceiling: one low hum
    offBed = bed((c, out) => {
      const o = c.createOscillator()
      const v = c.createGain()
      o.frequency.value = 100
      v.gain.value = 0.012
      o.connect(v).connect(out)
      o.start()
      return { nodes: [o] }
    })
    come()
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1025',
    body: (L: Lang) => {
      const s = T[L]
      return `<section class="hy" data-wear="0" data-state="wait" aria-labelledby="hy-h"><div class="hy-b">
        <div class="hy-win"><div class="hy-g" tabindex="0" role="button" aria-label="${esc(s.glass)}"><canvas aria-hidden="true"></canvas><i class="hy-fog" aria-hidden="true"></i></div><p class="hy-say" role="status"></p></div>
        <div class="hy-sill"><button type="button" class="hy-go"><i aria-hidden="true"></i><span>${s.ask}</span></button><button type="button" class="hy-chalk" hidden>${s.check}</button><svg class="hy-pen" viewBox="0 0 190 26" aria-hidden="true"><path d="M20 4h150q8 0 8 9t-8 9H20z" fill="#1e46c9"/><path d="M20 4h150q6 0 8 5H20z" fill="#5f80ee"/><path d="M20 4L3 11q-2 2 0 4l17 7z" fill="#e8dcc0"/><path d="M9 8.500L3 11q-2 2 0 4l6 2.500z" fill="#1e46c9"/><path d="M112 4h5v18h-5zM122 4h3v18h-3z" fill="#f4e7bd"/></svg></div>
        <div class="hy-p"><i class="hy-clip" aria-hidden="true"></i><header><h1 id="hy-h">SCP-1025</h1><p>${s.book}</p></header>
          <dl><div><dt>${s.who}</dt><dd class="hy-who"></dd></div><div class="is-page"><dt>${s.page}</dt><dd><div class="hy-n"></div><p class="hy-a"></p></dd></div></dl>
          <h2>${s.signs}</h2><ol class="hy-l" aria-live="polite"></ol></div>
        <p class="hy-live sr-only" role="status"></p></div>
        <div class="hy-e" hidden></div></section>`
    },
    mount,
    file: {
      about: [
        x('A hardcover book of about 1,500 pages, “The Encyclopedia of Common Diseases”. Nobody has found another copy, or any trace of the publisher.', 'Um livro de capa dura com umas 1.500 páginas, a “Enciclopédia das doenças comuns”. Ninguém achou outro exemplar, nem sinal da editora.'),
        x('Whoever reads an entry seems to show what it describes. A cough, an itch, a stomach ache. Every exam came back clean.', 'Quem lê um verbete parece ter o que está escrito nele. Uma tosse, uma coceira, uma dor de barriga. Todos os exames deram limpos.'),
        x('The ones who got worse were the researchers. The numbers in their notes were crossed out and replaced by bigger words, and in the end they sealed themselves in, afraid of a colleague who had never opened the book.', 'Quem piorou foram os pesquisadores. Nas anotações, os números foram riscados e trocados por palavras maiores, e no fim eles se trancaram com medo de um colega que nunca tinha aberto o livro.'),
      ],
      contain: [
        x('It used to have a bunker, ten guards and a mine. That page was crossed out.', 'Já teve um cofre subterrâneo, dez guardas e uma mina. Essa página foi riscada.'),
        x('Today it is in a locker with a code. New research needs approval from the Council.', 'Hoje fica num armário com senha. Pesquisa nova só com aprovação do Conselho.'),
      ],
    },
    ours: x('In the article the entries are other ones. Here we use old names that nobody diagnoses any more: tarantism, nostalgia and bicycle face really were written about, and the chill is grandmothers’ talk. The marks on the glass, the matching gestures, the coffee and what the pen writes are SCPVerse creations. Nothing here is medical advice.', 'No artigo, os verbetes são outros. Aqui usamos nomes antigos, que ninguém mais diagnostica: já se escreveu a sério sobre tarantismo, nostalgia e cara de bicicleta, e friagem é conversa de avó. Os riscos no vidro, os gestos iguais, o café e o que a caneta escreve são criação do SCPVerse. Nada aqui é orientação médica.'),
    warn: x('The original describes people being killed during the tests.', 'O original descreve pessoas mortas durante os testes.'),
  })
}
