// P23: the first red string (#/prova/fio-antigo while developing; #/board is views/prova/pvfio2.ts since 26/12/2026). Somebody pinned a note: get from this file to that one. Every string says why its two files
// belong together (data/links.ts, reasons checked by tools/build-links.py), and pulling one brings its card to your hand.
// The wool itself lives in find-board-string.ts.
import { work } from '../ui/together'
import './find-board.css'
import type { Lang } from '../i18n'
import type { View } from '../router'
import { put, room, tr } from '../ui/room'
import { esc } from '../ui/scp-page'
import { cover, inksOf } from '../ui/cover'
import { lineOf } from '../data/cases'
import { reducedMotion } from '../ui/calm'
import { best, record } from '../ui/game'
import { focusEnd, setHere, stuck } from '../ui/here'
import { getNote, setNote } from '../store'
import { hush, note, tick } from '../audio/sound'
import { hasSfx, sfx } from '../audio/samples'
import { hookOf, hrefOf, loadFiles, titleOf, type FileRow, type Files } from '../data/files'
import { PT } from '../data/cases-pool'
import { copyText, dayKey, dayText } from '../data/cases-day'
import { deal, far, kindOf, linkOf, loadWeb, way, whyOf, type Deal, type Level, type Link, type Web } from '../data/links'
import { yuleNow } from '../data/yule'
import { along, brush, draw, lay, swing, wool, type Pin, type Wool } from './find-board-string'

const T = {
  en: {
    h: 'The red string', load: 'Taking the files out of the box…', fail: 'The box did not open. Reload the page to try again.', find: 'Get to SCP-{id}', from: 'Start at SCP-{a}. Read the yellow slips and pull the string that seems to lead there.', goalSay: 'You are looking for SCP-{id}, {t}. {w}', goal: 'Find this one', start: 'Start', read: 'Open the file', other: 'Another note', close: 'Fold the note',
    lv: { day: 'Today’s note, the same for everybody', short: 'Close by: 2 strings', mid: 'A walk: 3 strings', long: 'Far away: 4 or 5 strings' }, pull: 'SCP-{id}, {t}. {k}: {w} Pull this string', pullGoal: 'This is the one you are looking for.', used: 'It is already on your string.', back: 'Go back to SCP-{id}, {t}', undo: 'Take out the last pin',
    more: 'Other strings of this card', hint: 'Lost? Tug at SCP-{id}', hint2: 'Tug again', quit: 'Let go and see the way',
    warm: 'Closer to SCP-{id}.', cold: 'Further from SCP-{id}.', even: 'Neither closer nor further.', next: 'SCP-{id} is on this board. Pull it.', dead: 'Nothing else is tied here. Take out the last pin and try another string.', loose: 'One of the strings tied to SCP-{id} says: “{w}”', shiver: 'When you tug, one of the strings here trembles.', behind: 'When you tug, the string behind you trembles. Go back one pin.',
    won: ['There it is! You got here in {n} strings.', 'There it is! And no way is shorter than yours.'], lost: 'You let go of the string.', mine: 'Your string', short: 'The shortest way takes {n} strings', copy: 'Copy the result', copied: 'Copied. Paste it wherever you like.', nocopy: 'The browser did not let it be copied.', again: 'Pin up another note',
    share: 'The red string, {d}\nFrom SCP-{a} to SCP-{b} in {n} strings (the shortest way takes {p})', free: 'a loose note',
    tips: ['Read the yellow slips. Each one says what ties the two cards. Pull the one that seems to lead to SCP-{id}.', 'Lost? Use the button to tug at SCP-{id} and see which string trembles.'],
  },
  'pt-BR': {
    h: 'O fio vermelho', load: 'Tirando as fichas da caixa…', fail: 'A caixa não abriu. Recarregue a página para tentar de novo.', find: 'Chegue ao SCP-{id}', from: 'Saia do SCP-{a}. Leia os papéis amarelos e puxe o fio que parece levar até lá.', goalSay: 'Você procura o SCP-{id}, {t}. {w}', goal: 'Procure esta', start: 'Início', read: 'Abrir a ficha', other: 'Outro recado', close: 'Dobrar o recado',
    lv: { day: 'O recado de hoje, igual para todo mundo', short: 'Pertinho: 2 fios', mid: 'Uma caminhada: 3 fios', long: 'Longe: 4 ou 5 fios' }, pull: 'SCP-{id}, {t}. {k}: {w} Puxar este fio', pullGoal: 'É a que você procura.', used: 'Já está no seu fio.', back: 'Voltar para o SCP-{id}, {t}', undo: 'Tirar o último alfinete',
    more: 'Outros fios desta ficha', hint: 'Perdido? Puxe o SCP-{id}', hint2: 'Puxar de novo', quit: 'Largar o fio e ver o caminho',
    warm: 'Mais perto do SCP-{id}.', cold: 'Mais longe do SCP-{id}.', even: 'Nem mais perto, nem mais longe.', next: 'O SCP-{id} está no quadro. É só puxar.', dead: 'Daqui não sai mais nenhum fio. Tire o último alfinete e tente outro.', loose: 'Um dos fios presos no SCP-{id} diz: “{w}”', shiver: 'Quando você puxa, um dos fios daqui treme.', behind: 'Quando você puxa, treme o fio de trás. Volte um alfinete.',
    won: ['Achou! Você chegou em {n} fios.', 'Achou! E não existe caminho mais curto que o seu.'], lost: 'Você largou o fio.', mine: 'O seu fio', short: 'O caminho mais curto tem {n} fios', copy: 'Copiar o resultado', copied: 'Copiado. É só colar onde quiser.', nocopy: 'O navegador não deixou copiar.', again: 'Pregar outro recado',
    share: 'O fio vermelho, {d}\nDe SCP-{a} até SCP-{b} em {n} fios (o mais curto tem {p})', free: 'recado avulso',
    tips: ['Leia os papéis amarelos. Cada um diz o que liga as duas fichas. Puxe o que parece levar ao SCP-{id}.', 'Perdeu o rumo? Use o botão para puxar o SCP-{id} e veja qual fio treme.'],
  },
}
const HERE = [
  tr('Get from one file to the other by pulling strings. Each string says why its two files belong together.', 'Vá de uma ficha até a outra puxando fios. Cada fio diz por que as duas fichas se ligam.'),
  tr('Touch a card to pull its string. To go back, touch a card you already passed, or take out the last pin.', 'Toque numa ficha para puxar o fio dela. Para voltar, toque numa por onde já passou ou tire o último alfinete.'),
  tr('You can also drag a card onto the one in your hand. If you let go anywhere else, it swings back to its pin.', 'Também dá para arrastar uma ficha até a que está na sua mão. Se soltar em outro lugar, ela volta para o alfinete.'),
  tr('On the keyboard: arrows go from card to card, Enter pulls, Backspace takes out the last pin.', 'No teclado: as setas passam de uma ficha para outra, Enter puxa, Backspace tira o último alfinete.'),
  tr('The strings are SCPVerse’s own work. Each reason was checked in the files on the wiki.', 'Os fios foram ligados pelo SCPVerse. Cada motivo foi conferido nas fichas da wiki.'),
]
interface Play extends Deal { key: string; lv: 'day' | Level; path: string[]; hints: number; over?: 'won' | 'lost' }
interface Body extends Pin { el: HTMLElement; r: number; tx: number; ty: number; tr: number; vx: number; vy: number; vr: number; held?: boolean; low?: number }

const paper = (vol = 0.5) => (hasSfx('papel') ? sfx('papel', { vol }) : hush({ f: 2600, to: 1100, q: 0.7, dur: 0.13, vol: vol * 0.24 }))
const pinSound = () => (hasSfx('caneta') ? sfx('caneta', { vol: 0.4 }) : tick(0.7))
const twang = () => note({ f: 118, to: 84, type: 'triangle', dur: 0.3, vol: 0.1 })
const rnd = (id: string, k: number) => ((Number(id) * 7919 + k * 104729) % 1000) / 1000 - 0.5

export const boardView = (): View => {
  setHere(...HERE)
  return room('fio', tr('The red string', 'O fio vermelho'), (main, L, end) => {
    let gone = false
    end(() => (gone = true))
    main.innerHTML = `<p class="fio-load">${T[L].load}</p>`
    Promise.all([loadFiles(), loadWeb()]).then(([d, web]) => !gone && board(main, L, end, d, web)).catch(() => !gone && (main.innerHTML = `<p class="fio-load">${T[L].fail}</p>`))
  })
}

function board(main: HTMLElement, L: Lang, end: (f: () => void) => void, d: Files, web: Web): void {
  const t = T[L]
  const file = (id: string): FileRow => d.byId.get(id)!
  const name = (id: string) => (L === 'pt-BR' && !file(id).pt && PT[id]) || titleOf(file(id), L)
  const known = [...web.ids].sort((a, b) => file(b).rating - file(a).rating).slice(0, 130)
  const today = dayKey(yuleNow())
  const begin = (lv: Play['lv']): Play => {
    const key = lv === 'day' ? today : `n${Date.now()}`
    const g = deal(web, known, key, lv === 'day' ? 'mid' : lv)
    return { ...g, key, lv, path: [g.a], hints: 0 }
  }
  const slot = (lv: Play['lv']) => (lv === 'day' ? 'fio.day' : 'fio.loose')
  const kept = (lv: Play['lv']) => {
    const p = getNote<Play | null>(slot(lv), null)
    if (!p || !sound(p)) return null
    // a loose note is taken up again only on the same day, and only while it is unfinished
    return lv === 'day' ? (p.key === today ? p : null) : !p.over && dayKey(new Date(Number(p.key.slice(1)))) === dayKey(new Date()) ? p : null
  }
  const sound = (p: Play) => p.path[0] === p.a && web.near.has(p.b) && p.path.every((x, i) => web.near.has(x) && (!i || linkOf(web, p.path[i - 1], x)))
  // the note in this step of the browser's history: Back, or another language, finds the web that was on the board, finished or not
  const was = (history.state as { fio?: Play } | null)?.fio
  let play = (was && sound(was) && (was.lv !== 'day' || was.key === today) ? was : null) ?? kept('short') ?? kept('day') ?? begin('day')
  let dist = far(web, play.b)
  const save = () => {
    setNote(slot(play.lv), play)
    history.replaceState({ ...history.state, fio: play }, '')
  }

  main.innerHTML = `<div class="fio-b"><canvas aria-hidden="true"></canvas><div class="fio-in"></div><p class="sr-only" aria-live="polite"></p></div>`
  const stage = main.querySelector<HTMLElement>('.fio-b')!
  const inn = main.querySelector<HTMLElement>('.fio-in')!
  const live = main.querySelector<HTMLElement>('.sr-only')!
  const canvas = main.querySelector('canvas')!
  const pen = canvas.getContext('2d')!

  let bodies: Body[] = []
  let ropes: Wool[] = []
  /** Slips that ride on a rope. */
  let riders: { el: HTMLElement; w: Wool; at: number; x: number }[] = []
  let page = 0
  let said = ''
  let raf = 0
  let still = 0
  let wide = false

  /** The phone's own row of rooms, at the foot of the screen. */
  const bar = () => {
    const el = document.querySelector<HTMLElement>('.tabs')
    return el && getComputedStyle(el).position === 'fixed' ? el.offsetHeight : 0
  }
  stage.style.backgroundImage = `url(${cork()})`

  // ---- movement
  const place = (b: Body) => (b.el.style.transform = `translate(${(b.x - b.el.offsetWidth / 2).toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.r.toFixed(2)}deg)`)
  const paint = () => {
    const k = Math.min(2, devicePixelRatio || 1)
    const w = stage.clientWidth, h = stage.clientHeight
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) {
      canvas.width = Math.round(w * k)
      canvas.height = Math.round(h * k)
    }
    pen.setTransform(k, 0, 0, k, 0, 0)
    pen.clearRect(0, 0, w, h)
    ropes.forEach((r) => draw(pen, r))
    // two slips in the same gap never cover each other: the lower one hangs a little further down
    const free = new Map<number, number>()
    const hung: [(typeof riders)[number], ReturnType<typeof along>, number][] = []
    for (const s of riders) {
      // it slides along the string to stay in the gap between the cards, whatever the slack
      const pts = s.w.pts, n = pts.length - 1
      const i = pts.findIndex((q, k) => k < n && (q.x - s.x) * (pts[k + 1].x - s.x) <= 0)
      if (i >= 0) {
        const t = (i + (s.x - pts[i].x) / (pts[i + 1].x - pts[i].x || 1)) / n
        s.at += (t - s.at) * (reducedMotion() ? 1 : 0.25)
      }
      const p = along(s.w, s.at)
      const y = Math.max(p.y - 12, free.get(s.x) ?? -99)
      free.set(s.x, y + s.el.offsetHeight + 8)
      hung.push([s, p, y])
    }
    for (const [s, p, y0] of hung) {
      // a gap too full goes up as one, so the last slip stays on the board
      const y = y0 - Math.max(0, free.get(s.x)! - h)
      s.el.style.transform = `translate(${(p.x - s.el.offsetWidth / 2).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${Math.max(-3, Math.min(3, p.lean * 0.1)).toFixed(2)}deg)`
    }
  }
  const step = () => {
    let e = 0
    for (const b of bodies) {
      if (!b.held) {
        b.vx = (b.vx + (b.tx - b.x) * 0.075) * 0.74
        b.vy = (b.vy + (b.ty - b.y) * 0.075) * 0.74
        b.x += b.vx
        b.y += b.vy
      }
      // the card swings from its pin
      b.vr = (b.vr + (b.tr - b.r) * 0.09 - b.vx * 0.09) * 0.87
      b.r += b.vr
      e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr))
      place(b)
    }
    for (const w of ropes) e = Math.max(e, swing(w))
    paint()
    still = e < 0.12 ? still + 1 : 0
    raf = still < 20 ? requestAnimationFrame(step) : 0
  }
  const wake = () => {
    still = 0
    if (reducedMotion()) {
      for (const b of bodies) {
        if (!b.held) Object.assign(b, { x: b.tx, y: b.ty, r: b.tr })
        place(b)
      }
      ropes.forEach(lay)
      paint()
    } else if (!raf) raf = requestAnimationFrame(step)
  }
  end(() => cancelAnimationFrame(raf))
  const body = (el: HTMLElement, tx: number, ty: number, tr: number, from?: { x: number; y: number; r: number }): Body => {
    const b: Body = { el, tx, ty, tr, x: from?.x ?? tx, y: from?.y ?? ty, r: from?.r ?? tr, vx: 0, vy: 0, vr: 0 }
    bodies.push(b)
    return b
  }
  const pin = (b: Body) => () => {
    const a = (b.r * Math.PI) / 180
    const h = b.low ?? 0
    return { x: b.x - Math.sin(a) * h, y: b.y + 5 + Math.cos(a) * h }
  }

  // ---- paper
  const card = (id: string, cls: string, extra = '', tag = 'button', attr = '') => {
    const [wall, ink] = inksOf(file(id).cls)
    return `<${tag} class="fio-c ${cls}" ${tag === 'button' ? 'type="button"' : ''} ${attr}><i class="fio-pin"></i><span class="fio-cv" style="background:${wall}">${cover(file(id), false)}</span><b style="background:${wall};color:${ink}">SCP-${id}</b><span class="fio-ti">${esc(name(id))}</span>${extra}</${tag}>`
  }
  const slip = (l: Link, cls = '', attr = '', more = '') => `<span class="fio-s ${l.kind === 'weak' ? 'is-thin' : ''} ${cls}" ${attr}><b>${kindOf(l, L)}</b>${esc(whyOf(l, L))}${more ? `<i>${esc(more)}</i>` : ''}</span>`
  const goalSay = () => put(t.goalSay, { id: play.b, t: name(play.b), w: hookOf(play.b, L) }).trim()
  const at = () => play.path[play.path.length - 1]
  const before = () => play.path[play.path.length - 2]
  /** The strings of the card in your hand, spread so that the same sentence never hangs twice while another is waiting. */
  const strings = () => {
    const seen = new Map<string, number>()
    const turn = (l: Link) => {
      const w = whyOf(l, L), n = seen.get(w) ?? 0
      seen.set(w, n + 1)
      return n + (l.kind === 'weak' ? 100 : 0)
    }
    return web.near.get(at())!.filter((l) => l.to !== before()).map((l) => ({ l, n: turn(l) })).sort((a, b) => a.n - b.n).map((x) => x.l)
  }
  /** The nearest one to the goal first when a hint needs it. */
  const good = () => web.near.get(at())!.filter((l) => dist.get(l.to)! < dist.get(at())!).sort((a, b) => Number(a.kind === 'weak') - Number(b.kind === 'weak'))
  let per = 6
  const pages = () => Math.max(1, Math.ceil(strings().length / per))
  const shown = () => {
    const l = strings()
    const g = l.findIndex((x) => x.to === play.b)
    if (g >= per) l.unshift(...l.splice(g, 1))
    return l.slice(page * per, page * per + per)
  }

  /** Lays the whole board out. `was`: where each card was a moment ago, so that it can slide to its new place. */
  function lays(was = new Map<string, { x: number; y: number; r: number }>(), thrown = false): void {
    cancelAnimationFrame(raf)
    raf = 0
    bodies = []
    ropes = []
    riders = []
    stage.classList.remove('is-end')
    stage.style.height = ''
    const top = stage.getBoundingClientRect().top + scrollY
    const W = stage.clientWidth
    const room = innerHeight - top - bar()
    wide = W >= 1270 && room >= 560
    per = wide ? (room < 680 ? 4 : room < 770 ? 5 : 6) : Math.max(4, Math.min(6, Math.floor((room - 296) / 88)))
    page = Math.min(page, pages() - 1)
    const id = at()
    const opts = shown()
    // when two strings here say the same thing, each slip also tells what waits at the other end
    const more = (l: Link) => (opts.some((x) => x !== l && whyOf(x, L) === whyOf(l, L)) ? lineOf(file(l.to), L) : '')
    stage.classList.toggle('is-wide', wide)
    const trail = play.path.slice(0, -1)
    const msg = said || put(t.from, { a: play.a })
    inn.innerHTML = `
      <div class="fio-n"><i class="fio-pin"></i><h1>${t.h}</h1><p>${put(t.find, { id: play.b })}</p><button type="button" data-notes aria-expanded="false">${t.other}</button></div>
      ${card(play.b, 'is-goal', `<em>${t.goal}</em><span class="fio-hk">${esc(hookOf(play.b, L))}</span>`, 'button', `data-goal aria-label="${esc(goalSay())}"`)}
      ${trail.map((x, i) => `<button type="button" class="fio-c is-past" data-back="${i}" aria-label="${esc(put(t.back, { id: x, t: name(x) }))}"><i class="fio-pin"></i><b style="background:${inksOf(file(x).cls)[0]};color:${inksOf(file(x).cls)[1]}">${x}</b><span class="fio-ti">${esc(name(x))}</span></button>`).join('')}
      ${card(id, 'is-now', `<span class="fio-hk">${esc(hookOf(id, L))}</span><a href="${hrefOf(id)}">${t.read}</a>`, 'div')}
      ${opts.map((l) => card(l.to, `is-opt${l.to === play.b ? ' is-it' : ''}`, '', 'button', `data-go="${l.to}" aria-label="${esc(put(t.pull, { id: l.to, t: name(l.to), k: kindOf(l, L), w: `${whyOf(l, L)} ${more(l)}`.trim() }))}${l.to === play.b ? `. ${t.pullGoal}` : play.path.includes(l.to) ? `. ${t.used}` : ''}"`) + slip(l, 'is-opt', `aria-hidden="true" data-go="${l.to}"`, more(l))).join('')}
      <p class="fio-m"><span>${esc(msg)}</span></p>
      <div class="fio-tl">${pages() > 1 ? `<button type="button" data-more>${t.more}</button>` : ''}${trail.length ? `<button type="button" data-undo>${t.undo}</button>` : ''}<button type="button" data-hint>${play.hints ? t.hint2 : put(t.hint, { id: play.b }).replace(/SCP-\S+/, '<span class="fio-nb">$&</span>')}</button>${play.hints > 2 ? `<button type="button" data-quit>${t.quit}</button>` : ''}</div>`
    const q = (s: string) => inn.querySelector<HTMLElement>(s)!
    const all = (s: string) => [...inn.querySelectorAll<HTMLElement>(s)]
    const goalEl = q('.is-goal'), nowEl = q('.is-now'), past = all('.is-past'), cards = all('button.is-opt'), slips = all('.fio-s'), m = q('.fio-m'), tools = q('.fio-tl')
    const throwFrom = (i: number) => (thrown && !reducedMotion() ? { x: W * 0.7 + i * 40, y: room + 160 + i * 90, r: 40 - i * 17 } : undefined)
    let goal: Body, now: Body
    if (wide) {
      const H = room
      stage.style.height = `${H}px`
      const w = Math.min(W, 1660)
      const x0 = (W - w) / 2
      // from left to right: your string, the card in your hand, slip, card, slip, card, and the one you are after
      const cw = 132
      const nowX = x0 + 212 + Math.max(0, (w - 1300) * 0.5) + nowEl.offsetWidth / 2
      const goalX = x0 + w - 112
      const from = nowX + nowEl.offsetWidth / 2
      const gapW = (goalX - 95 - 14 - from - cw * 2) / 2
      const nearX = from + gapW + cw / 2, farX = goalX - 95 - 14 - cw / 2
      slips.forEach((s) => (s.style.width = `${Math.min(208, gapW - 20)}px`))
      goal = body(goalEl, goalX, 26, 1.6, was.get('goal'))
      now = body(nowEl, nowX, Math.max(40, H * 0.5 - nowEl.offsetHeight * 0.52), -1.2, was.get(id))
      const y1 = q('.fio-n').offsetHeight + 62
      const gap = Math.min(78, (H - y1 - 70) / Math.max(1, past.length))
      past.forEach((el, i) => body(el, x0 + 106, y1 + i * gap, rnd(play.path[i], i) * 5, was.get(play.path[i])))
      const n = cards.length
      const tall = Math.max(...cards.map((c) => c.offsetHeight), 100)
      const y = (i: number) => (n === 1 ? H * 0.36 : 24 + (i * (H - tall - 50)) / (n - 1))
      cards.forEach((el, i) => {
        const near = i % 2 === 0
        const b = body(el, (near ? nearX : farX) + rnd(opts[i].to, 3) * 8, y(i), rnd(opts[i].to, 1) * 6, was.get(`o${opts[i].to}`) ?? throwFrom(i))
        const r = wool(pin(now), pin(b), opts[i].kind === 'weak' ? 'thin' : 'red')
        ropes.push(r)
        // the slip hangs in the gap on this side of its card
        const gapX = near ? (from + nearX - cw / 2) / 2 : (nearX + farX) / 2
        riders.push({ el: slips[i], w: r, at: (gapX - now.tx) / (b.tx - now.tx), x: gapX })
      })
      // the last word hangs from the card you are looking for
      m.style.left = `${goalX - m.offsetWidth / 2}px`
      m.style.top = `${26 + goalEl.offsetHeight + 34}px`
      const my = 26 + goalEl.offsetHeight + 40
      goal.low = goalEl.offsetHeight - 6
      ropes.push(wool(pin(goal), () => ({ x: goalX + 6, y: my }), 'loose', 0.3))
      tools.style.cssText = `left:${goalX - 95}px;width:190px;bottom:22px`
    } else {
      const w = Math.min(W, 620)
      const x0 = (W - w) / 2
      const L0 = x0 + 10, R0 = x0 + w - 10
      let y = q('.fio-n').offsetHeight + 14
      const cw = nowEl.offsetWidth
      now = body(nowEl, L0 + cw / 2, y, -0.8, was.get(id))
      goal = body(goalEl, R0 - goalEl.offsetWidth / 2, y, 1.2, was.get('goal'))
      now.low = nowEl.offsetHeight - 12
      past.forEach((el) => (el.hidden = true))
      y += Math.max(nowEl.offsetHeight, goalEl.offsetHeight) + 12
      m.style.cssText = `left:${L0 + 6}px;width:${w - 32}px;top:${y - 4}px`
      y += m.offsetHeight + 4
      cards.forEach((el, i) => {
        const left = i % 2 === 0
        const s = slips[i]
        s.style.width = `${w - 20 - el.offsetWidth - 5}px`
        const h = Math.max(el.offsetHeight, s.offsetHeight + 6)
        const b = body(el, left ? L0 + el.offsetWidth / 2 : R0 - el.offsetWidth / 2, y, left ? -1 : 1, was.get(`o${opts[i].to}`) ?? throwFrom(i))
        s.style.transform = `translate(${left ? L0 + el.offsetWidth + 5 : L0}px, ${y + 6}px) rotate(${left ? 0.5 : -0.5}deg)`
        ropes.push(wool(pin(now), pin(b), opts[i].kind === 'weak' ? 'thin' : 'red', 0.5))
        y += h + 8
      })
      const H = Math.max(room, y + tools.offsetHeight + 10)
      stage.style.height = `${H}px`
      tools.style.cssText = `bottom:${bar()}px`
    }
    // your own string, from the first pin to the card in your hand
    const mine = wide ? bodies.filter((b) => b.el.classList.contains('is-past')) : []
    mine.forEach((b, i) => ropes.unshift(wool(pin(b), pin(mine[i + 1] ?? now), 'red', 0.6)))
    cards.forEach((el, i) => el.style.setProperty('--i', String(i)))
    void goal
    drag()
    wake()
  }

  // ---- hands
  const spots = () => {
    const m = new Map<string, { x: number; y: number; r: number }>()
    for (const b of bodies) {
      const id = b.el.dataset.go ?? (b.el.dataset.back ? play.path[Number(b.el.dataset.back)] : b.el.classList.contains('is-goal') ? 'goal' : at())
      m.set(id, { x: b.x, y: b.y, r: b.r })
    }
    return m
  }
  /** The cards nobody pulled fall off the board. */
  const drop = (keep: string) => {
    if (reducedMotion()) return
    inn.querySelectorAll<HTMLElement>('.is-opt').forEach((el) => {
      if (el.dataset.go === keep) return
      const c = el.cloneNode(true) as HTMLElement
      c.classList.add('is-off')
      c.removeAttribute('data-go')
      c.setAttribute('aria-hidden', 'true')
      c.tabIndex = -1
      stage.append(c)
      setTimeout(() => c.remove(), 520)
    })
  }
  const say = (s: string) => {
    said = s
    live.textContent = s
    const m = inn.querySelector<HTMLElement>('.fio-m span')
    if (m) m.textContent = s
  }
  const help = stuck((n) => !play.over && say(put(t.tips[n], { id: play.b })), { after: 40, times: 2, when: () => !play.over })
  end(help.stop)

  function pull(id: string): void {
    const i = play.path.indexOf(id)
    if (i >= 0) return back(i)
    const was = spots()
    const d0 = dist.get(at())!
    drop(id)
    play.path.push(id)
    page = 0
    paper(0.6)
    twang()
    const d1 = dist.get(id)!
    if (id === play.b) {
      play.over = 'won'
      save()
      record('board', (best('board') ?? 0) + 1)
      work('case')
      return finish(true)
    }
    if (d1 > d0) help.miss()
    else help.ok()
    save()
    said = strings().length ? (d1 === 1 && strings().some((l) => l.to === play.b) ? put(t.next, { id: play.b }) : put(d1 < d0 ? t.warm : d1 > d0 ? t.cold : t.even, { id: play.b })) : t.dead
    lays(was, true)
    if (d1 < d0 && !reducedMotion()) {
      const g = bodies.find((b) => b.el.classList.contains('is-goal'))
      if (g) g.vr = 3.4
      const loose = ropes.find((r) => r.dye === 'loose')
      if (loose) loose.shake = 70
    }
    live.textContent = `SCP-${id}, ${name(id)}. ${said}`
    focusOn()
  }
  function back(i: number): void {
    const was = spots()
    was.delete(at())
    drop('')
    play.path.length = i + 1
    page = 0
    said = ''
    pinSound()
    save()
    lays(was, true)
    live.textContent = `SCP-${at()}, ${name(at())}`
    focusOn()
  }
  const focusOn = () => (inn.querySelector<HTMLElement>('button.is-opt') ?? inn.querySelector<HTMLElement>('[data-undo]'))?.focus({ preventScroll: true })
  function hint(): void {
    play.hints++
    save()
    twang()
    const g = good()[0]
    const wayTo = way(web, at(), play.b)
    if (play.hints === 1) {
      const last = linkOf(web, wayTo[wayTo.length - 2], play.b)!
      say(put(t.loose, { id: play.b, w: whyOf(last, L) }))
      lays(spots())
    } else {
      const back1 = g.to === before() && good().length === 1
      const to = back1 ? before() : good().find((l) => l.to !== before())!.to
      if (!back1) while (!shown().some((l) => l.to === to)) page = (page + 1) % pages()
      said = back1 ? t.behind : t.shiver
      lays(spots())
      say(said)
      const i = back1 ? -1 : shown().findIndex((l) => l.to === to)
      const el = back1 ? inn.querySelector<HTMLElement>('[data-undo]') : inn.querySelectorAll<HTMLElement>('button.is-opt')[i]
      el?.classList.add('is-shake')
      if (!back1) inn.querySelectorAll<HTMLElement>('.fio-s')[i].classList.add('is-shake')
      if (!back1) el?.setAttribute('aria-label', `${el.getAttribute('aria-label')}. ${t.shiver}`)
      const target = back1 ? ropes.find((r) => r.dye === 'red') : ropes[ropes.length - (wide ? 1 : 0) - shown().length + i]
      if (target) target.shake = 150
      wake()
    }
    inn.querySelector<HTMLElement>('[data-hint]')?.focus({ preventScroll: true })
  }
  /** When something was last let go: the click that follows a drag is not a pull. */
  let dropped = -1e9
  /** Every card follows the hand from the point where it was taken. One with a string, let go over the card in your hand, is pulled. */
  function drag(): void {
    const now = bodies.find((b) => b.el.classList.contains('is-now'))!
    const over = (b: Body) => {
      const a = b.el.getBoundingClientRect(), z = now.el.getBoundingClientRect()
      return a.left < z.right - 12 && a.right > z.left + 12 && a.top < z.bottom - 8 && a.bottom > z.top + 8
    }
    for (const b of bodies) {
      const id = b.el.dataset.go
      b.el.onpointerdown = (e) => {
        if ((e.pointerType === 'touch' && !id) || e.button || !e.isPrimary || (e.target as HTMLElement).closest('a')) return
        const x0 = e.clientX - b.x, y0 = e.clientY - b.y
        let far = false
        const hold = new AbortController()
        const move = (v: PointerEvent) => {
          if (v.pointerId !== e.pointerId) return
          const x = v.clientX - x0, y = v.clientY - y0
          if (!far && Math.hypot(x - b.x, y - b.y) < 7) return
          if (!far && id) now.el.classList.add('is-wait')
          far = b.held = true
          // no swing in the hand: the point you took stays under the finger
          b.vx = b.vy = 0
          b.x = x
          b.y = y
          b.el.classList.add('is-held')
          place(b)
          if (id) now.el.classList.toggle('is-near', over(b))
          wake()
        }
        const up = (v: PointerEvent) => {
          if (v.pointerId !== e.pointerId) return
          hold.abort()
          b.held = false
          b.el.classList.remove('is-held')
          now.el.classList.remove('is-wait', 'is-near')
          if (!far) return
          dropped = performance.now()
          if (id && v.type === 'pointerup' && over(b)) return pull(id)
          pinSound()
          wake()
        }
        addEventListener('pointermove', move, { signal: hold.signal })
        addEventListener('pointerup', up, { signal: hold.signal })
        addEventListener('pointercancel', up, { signal: hold.signal })
        end(() => hold.abort())
      }
    }
  }
  let px = 0, py = 0
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    if (!reducedMotion() && ropes.filter((w) => brush(w, x, y, x - px, y - py)).length) wake()
    px = x
    py = y
  })

  // ---- the end: the finished web
  function finish(fresh: boolean): void {
    cancelAnimationFrame(raf)
    raf = 0
    bodies = []
    ropes = []
    riders = []
    const won = play.over === 'won'
    const n = play.path.length - 1
    const best1 = way(web, play.a, play.b)
    const row = (ids: string[], cls: string) => `<ol class="fio-l ${cls}">${ids.map((x, i) => `<li>${card(x, 'is-end', '', 'a', `href="${hrefOf(x)}"`)}${ids[i + 1] ? slip(linkOf(web, x, ids[i + 1])!) : ''}</li>`).join('')}</ol>`
    stage.classList.add('is-end')
    stage.classList.remove('is-wide')
    stage.style.height = ''
    inn.innerHTML = `<div class="fio-w"><i class="fio-pin"></i><h1>${won ? put(t.won[n === play.par && !play.hints ? 1 : 0], { n }) : t.lost}</h1><p>SCP-${play.b}, ${esc(name(play.b))}. ${esc(hookOf(play.b, L))}</p></div>
      ${won ? `<section><h2>${t.mine}</h2>${row(play.path, 'is-red')}</section>` : ''}
      ${won && n === play.par ? '' : `<section><h2>${put(t.short, { n: play.par })}</h2>${row(best1, 'is-blue')}</section>`}
      <div class="fio-x">${won ? `<button type="button" data-take>${t.copy}</button>` : ''}<p role="status"></p><h2>${t.again}</h2>${notes()}</div>`
    // read each time: the lettering can arrive late and push the cards down
    const spot = (p: HTMLElement) => () => {
      const r = p.getBoundingClientRect(), box = stage.getBoundingClientRect()
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }
    }
    for (const l of inn.querySelectorAll<HTMLElement>('.fio-l')) {
      const pins = [...l.querySelectorAll<HTMLElement>('.fio-pin')].map(spot)
      pins.slice(1).forEach((p, i) => ropes.push(wool(pins[i], p, l.classList.contains('is-blue') ? 'blue' : 'red', 0.8)))
    }
    if (fresh) {
      scrollTo({ top: 0 })
      paper(0.8)
      focusEnd(inn.querySelector('.fio-w')!)
      ropes.forEach((r) => (r.shake = 60))
    }
    wake()
  }
  const notes = () => `<div class="fio-lv">${(['day', 'short', 'mid', 'long'] as const).map((k) => `<button type="button" data-lv="${k}">${t.lv[k]}</button>`).join('')}</div>`
  function start(lv: Play['lv']): void {
    // today's note is one: taking it up again never counts twice
    if (play.lv !== 'day') setNote(slot(play.lv), null)
    play = (lv === 'day' && kept('day')) || begin(lv)
    dist = far(web, play.b)
    page = 0
    said = ''
    save()
    paper(0.7)
    if (play.over) return finish(true)
    lays(undefined, true)
    scrollTo({ top: 0 })
    live.textContent = `${put(t.from, { a: play.a })} ${put(t.find, { id: play.b })}`
    focusOn()
  }
  // the room is drawn again on the same element when the language changes: the old hands must let go
  const hands = new AbortController()
  end(() => hands.abort())
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go], [data-back], [data-hint], [data-more], [data-undo], [data-quit], [data-notes], [data-lv], [data-take], [data-goal]')
    if (!b || performance.now() - dropped < 60) return
    const s = b.dataset
    if (s.go) pull(s.go)
    else if (s.back) back(Number(s.back))
    else if ('goal' in s) {
      say(goalSay())
      // on a phone the longer note pushes the cards down
      if (!wide) lays(spots())
      inn.querySelector<HTMLElement>('[data-goal]')?.focus({ preventScroll: true })
    }
    else if ('undo' in s) back(play.path.length - 2)
    else if ('hint' in s) hint()
    else if ('more' in s) {
      page = (page + 1) % pages()
      drop('')
      paper()
      const was = spots()
      lays(was, true)
      inn.querySelector<HTMLElement>('[data-more]')?.focus({ preventScroll: true })
    } else if ('quit' in s) {
      play.over = 'lost'
      save()
      finish(true)
    } else if (s.lv) start(s.lv as Play['lv'])
    else if ('notes' in s) {
      const open = b.getAttribute('aria-expanded') !== 'true'
      b.setAttribute('aria-expanded', String(open))
      b.textContent = open ? t.close : t.other
      inn.querySelector('.fio-lv')?.remove()
      paper(0.4)
      if (open) b.insertAdjacentHTML('afterend', notes())
    } else if ('take' in s) {
      const text = `${put(t.share, { d: play.lv === 'day' ? dayText(play.key, L) : t.free, a: play.a, b: play.b, n: play.path.length - 1, p: play.par })}`
      void copyText(text).then((ok) => (inn.querySelector('.fio-x p')!.textContent = ok ? t.copied : t.nocopy))
    }
  }, { signal: hands.signal })
  const keys = (e: KeyboardEvent) => {
    const on = e.target as HTMLElement
    if (play.over || e.ctrlKey || e.metaKey || e.altKey || (on !== document.body && !main.contains(on)) || on.closest('.fio-lv') || document.querySelector('dialog[open], .gate:not([hidden])')) return
    if (e.key === 'Backspace' && play.path.length > 1) return e.preventDefault(), back(play.path.length - 2)
    const go = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!go) return
    const l = [...inn.querySelectorAll<HTMLElement>('button.is-opt')]
    if (!l.length) return
    e.preventDefault()
    const i = l.indexOf(document.activeElement as HTMLElement)
    l[i < 0 ? (go > 0 ? 0 : l.length - 1) : (i + go + l.length) % l.length].focus({ preventScroll: wide })
  }
  addEventListener('keydown', keys)
  end(() => removeEventListener('keydown', keys))
  let size = `${innerWidth}`
  const resize = () => {
    // the phone's address bar coming and going is not a new board
    if (size === `${innerWidth}` && (!wide || play.over)) return
    size = `${innerWidth}`
    if (play.over) finish(false)
    else lays()
  }
  addEventListener('resize', resize)
  end(() => removeEventListener('resize', resize))
  // the finished web grew or shrank: the wool follows its pins
  const eye = new ResizeObserver(() => { if (play.over) wake() })
  eye.observe(inn)
  end(() => eye.disconnect())
  const show = () => (play.over ? finish(false) : lays(undefined, true))
  show()
  // measured again when the lettering arrives
  void document.fonts.ready.then(() => stage.isConnected && (play.over ? finish(false) : lays(spots())))
}

let bark = ''
/** Cork, drawn once: crumbs of three browns pressed together. */
function cork(): string {
  if (bark) return bark
  const c = document.createElement('canvas')
  c.width = c.height = 420
  const p = c.getContext('2d')!
  let s = 41
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  p.fillStyle = '#c48a4e'
  p.fillRect(0, 0, 420, 420)
  for (let i = 0; i < 2600; i++) {
    const big = r() ** 3
    const x = r() * 420, y = r() * 420, w = 2 + big * 11, h = 1.5 + big * 7, a = r() * 3.14
    p.fillStyle = ['#b67b41', '#d39c62', '#a96d36', '#cd9458', '#8f5a2b', '#dcab73'][Math.floor(r() * (big > 0.3 ? 4 : 6))]
    p.globalAlpha = 0.35 + r() * 0.4
    for (const [dx, dy] of [[0, 0], [420, 0], [-420, 0], [0, 420], [0, -420]]) {
      p.beginPath()
      p.ellipse(x + dx, y + dy, w, h, a, 0, 6.3)
      p.fill()
    }
  }
  return (bark = c.toDataURL('image/webp', 0.8))
}
