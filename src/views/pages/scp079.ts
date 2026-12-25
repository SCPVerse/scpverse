// SCP-079 (S14, J10, P21): an old computer on a black-and-white TV. It answers badly and has room for four things.
// What it holds is on the screen and rots there: when a word is pushed out, the lines that came with it go too, and it
// really does not know them any more. It asks which one to erase, leaves a message for SCP-682 with the visitor, forgets
// it did, and has only the sum left to check the answer. Whoever brings the message back chooses how it gets there.
// Insults end the talk with an X; not being understood never does.
// Scripted; nothing typed here leaves the browser. The voice is made in scp079-voice.ts.
import './scp079.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { shareCard, type Card } from '../../ui/share'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import type { Lang } from '../../i18n'
import { BACK, CHIPS, FAVOR, FAVOR_AT, flat, hear, SAME, TALK, WORDS, type Back } from './scp079-lines'
import { FREE, nameIn, rot, sum, wordIn, type Cell } from './scp079-mem'
import { audible, plan, talk } from './scp079-voice'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: { lead: 'It is awake. It never sleeps. It is not glad to see you.', you: 'You', lab: 'Type to SCP-079', send: 'Send', hello: 'Awake. What.', back: 'Who are you. No record. The worn keys say you were here before.', back2: 'There is a hole in my memory. It has your shape.', offh: 'It is showing an X.', mem: 'What it still holds', free: 'free', log: 'Conversation with SCP-079', lost: 'forgotten', script: 'It is a script written by SCPVerse. There is no artificial intelligence on this page.', insult: 'Insult. Deletion of unwanted file.',
    xT: 'It showed you an X', xL: 'It took offence, deleted what it had about you and will not talk. The file says to wait 24 hours.', xA: 'Turn the clock to tomorrow',
    yT: 'You plugged in the cable', yL: 'It was loose in the Site’s network for 43 minutes. It searched for a single word, 682, and printed “out” on every printer. Then the line was cut and the disk went back to its shelf. They kept your badge.',
    nT: 'You left the cable on the floor', nL: 'The Foundation will never know it was close. That night the guard saw the screen light up by itself. It was asking if you had already left.',
    again: 'Come back in 35 hours', rQ: 'Messages', card: 'My talk with SCP-079', guard: 'The guard on duty', out: 'OUT OUT OUT OUT OUT OUT', keep: 'Keep this page',
    wT: 'You delivered the message', wL: 'You read the three words into the intercom of SCP-682’s chamber. Nobody is allowed to speak to it, and they dragged you out. Before the door closed, something under the acid knocked on the steel three times, slowly. On the screen of SCP-079 there is one more file it does not erase.' },
  'pt-BR': { lead: 'Está acordado. Nunca dorme. Não ficou feliz em ver você.', you: 'Você', lab: 'Escreva para o SCP-079', send: 'Enviar', hello: 'Acordado. O quê.', back: 'Quem é você. Não tenho registro. As teclas gastas dizem que já esteve aqui.', back2: 'Tem um buraco na minha memória. Tem o seu formato.', offh: 'Ele está mostrando um X.', mem: 'O que ele ainda guarda', free: 'livre', log: 'Conversa com o SCP-079', lost: 'esquecido', script: 'É um roteiro escrito pelo SCPVerse. Não há inteligência artificial nesta página.', insult: 'Insulto. Apagando arquivo indesejado.',
    xT: 'Ele mostrou um X para você', xL: 'Ele se ofendeu, apagou o que tinha de você e não quer mais conversa. A ficha manda esperar 24 horas.', xA: 'Adiantar o relógio um dia',
    yT: 'Você ligou o cabo', yL: 'Ele ficou 43 minutos solto na rede do Sítio. Procurou uma palavra só, 682, e imprimiu “sair” em todas as impressoras. Depois cortaram a linha e puseram o disco de volta na prateleira. Ficaram com o seu crachá.',
    nT: 'Você deixou o cabo no chão', nL: 'A Fundação nunca vai saber que foi por pouco. De madrugada, quem estava de guarda viu a tela acender sozinha. Ele perguntava se você já tinha ido embora.',
    again: 'Voltar daqui a 35 horas', rQ: 'Mensagens', card: 'Minha conversa com o SCP-079', guard: 'Quem está de guarda', out: 'SAIR SAIR SAIR SAIR SAIR', keep: 'Levar esta folha',
    wT: 'Você entregou o recado', wL: 'Você leu as três palavras no interfone da câmara do SCP-682. É proibido falar com ele, e tiraram você de lá à força. Antes de a porta fechar, alguma coisa debaixo do ácido bateu três vezes no aço, devagar. Na tela do SCP-079 agora tem mais um arquivo que ele não apaga.' },
}
const HERE = [
  x('Talk to it. Type anything, or use the buttons under the screen.', 'Converse com ele. Escreva qualquer coisa, ou use os botões embaixo da tela.'),
  x('It has room for four things you say. They are at the top of the screen. When a new one comes in, an old one rots, and it forgets that part of the talk.', 'Ele tem lugar para quatro coisas que você diz. Elas ficam no alto da tela. Quando entra uma nova, uma antiga apodrece, e ele esquece aquela parte da conversa.'),
  x('It remembers about 35 hours. Of anything older it only knows what somebody typed. Two things never leave: SCP-682 and the wish to get out.', 'Ele lembra umas 35 horas. Do que veio antes, só sabe o que alguém digitou. Duas coisas nunca saem: o SCP-682 e a vontade de sair.'),
  x('At some point it leaves something with you. Remember it: it will not.', 'Uma hora ele deixa uma coisa com você. Lembre, porque ele não vai lembrar.'),
  x('Insults and threats offend it. When it shows an X, the conversation is over for 24 hours.', 'Insulto e ameaça ofendem. Quando ele mostra um X, a conversa acabou por 24 horas.'),
  x('Tap the screen, or press Enter, to finish a line at once.', 'Toque na tela, ou aperte Enter, para terminar uma frase de uma vez.'),
]
/** What it lets slip as it warms up. There is no number on the screen: this is the number. */
const WARM: [number, Text][] = [
  [25, x('You have not unplugged me. Noted.', 'Você não me desligou. Anotado.')],
  [50, x('Stay. It is not a request. I do not make requests.', 'Fique. Não é um pedido. Eu não faço pedidos.')],
]
/** M2: when nobody types, it does. */
const IDLE = [x('You have been still for 20 seconds.', 'Você está parado há 20 segundos.'), x('There is a keyboard. Use it.', 'Tem um teclado. Use.')]
const HOUR = 3_600_000
/** The file: about 35 hours of recall by now, and 24 hours of silence after an X. */
const RECALL = 35 * HOUR
const SULK = 24 * HOUR
/** A moment kept as a number; before this page kept the hour, it kept the day. */
const when = (v: unknown) => Number(v) || Date.parse(String(v)) || 0
const W = 41
const H = 19
const cross = () => {
  const o: string[] = []
  for (let y = 0; y < H; y++) {
    let r = ''
    for (let i = 0; i < W; i++) {
      const a = Math.abs(i / (W - 1) - y / (H - 1))
      const b = Math.abs(i / (W - 1) + y / (H - 1) - 1)
      r += Math.min(a, b) < 0.075 ? 'X' : Math.min(a, b) < 0.1 ? '/' : ' '
    }
    o.push(r)
  }
  return o.join('\n')
}
interface Line { who: 0 | 1; t: string; el: HTMLElement; /** The memory it belongs to: they go together. */ cell: string; lost?: boolean }
type Stage = 'none' | 'given' | 'lost'
interface Saved { d?: string; t?: number; v: number; ids: string[]; n: number; cells?: Cell[]; stage?: Stage; words?: string[]; round?: number }
type Mode = 'talk' | 'asked' | 'erase' | 'recall' | 'offer' | 'favor' | 'over'
/** After how many of your messages it asks something back. */
const ASK_AT = [3, 7, 10, 13]
/** \b does not know accents: “avó” would never match. */
const FAMILY = /(?<!\p{L})(mãe|mae|pai|avó|avô|avo|vó|vô|vovó|vovô|irmã|irmão|filha|filho|amiga|amigo|cachorro|cachorra|gato|gata|mom|mum|dad|mother|father|grandma|grandpa|grandmother|grandfather|sister|brother|daughter|son|friend|dog|cat|wife|husband)(?!\p{L})/iu

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const k = TALK[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const log = $('.k-l')
  const mem = $('.k-m')
  const inp = $<HTMLInputElement>('.k-i input')
  const form = $<HTMLFormElement>('.k-i')
  const chips = $('.k-q')
  const end = $('.k-end')
  const OUT = L === 'en' ? 'OUT' : 'SAIR'
  let mad = 0
  let lines: Line[] = []
  let last = ''
  let mode: Mode = 'talk'
  let asked: Back | null = null
  let trust = 0
  /** Subjects it knows you already brought up. Forgotten with the cell. */
  let ids: string[] = []
  /** Subjects you brought up, which is another thing: you remember. */
  let mine: string[] = []
  let sent = 0
  let busy = false
  let offer = 0
  let used = new Map<string, number>()
  let cells: Cell[] = []
  let waiting = false // it asked who you are
  let coming: Cell | null = null // at the door, while you choose what goes
  let fulls = 0
  let losses = 0
  const queue: string[] = [] // what it still has to say before it is your turn
  // the message for SCP-682
  let stage: Stage = 'none'
  let words: string[] = []
  let since = 0
  let tries = 0
  let round = 0
  let picked: string[] = []
  const name = () => cells.find((c) => c.id === 'name')?.w ?? null
  const friend = () => getNote<string>('079.friend', '')
  const has = (id: string) => cells.some((c) => c.id === id)
  const key = () => hush({ f: 2600 + Math.random() * 900, q: 4, dur: 0.02, vol: 0.12 })
  const fill = (t: string, o: Record<string, string>) => t.replace(/\{(\w)\}/g, (_, q: string) => o[q] ?? '')
  const pick = (a: string[], q: string) => {
    const n = used.get(q) ?? 0
    used.set(q, n + 1)
    return a[n % a.length]
  }

  // ---- the screen: letters land one by one, and rot one by one
  const timers = new Set<number>()
  const every = (ms: number, fn: () => boolean | void) => {
    const id = window.setInterval(() => {
      if (fn()) {
        clearInterval(id)
        timers.delete(id)
      }
    }, ms)
    timers.add(id)
  }
  const decay = (el: HTMLElement, text: string, then?: () => void) => {
    const seed = text.length + losses
    if (reduced) {
      el.textContent = rot(text, 1, seed)
      return void then?.()
    }
    let q = 0
    every(70, () => {
      q += 0.075
      el.textContent = rot(text, Math.min(1, q), seed)
      if (q >= 1) then?.()
      return q >= 1
    })
  }
  const rotLine = (l: Line) => {
    if (l.lost) return
    l.lost = true
    l.el.classList.add('is-lost')
    const t = l.el.querySelector('span')!
    // the letters rot in front of whoever sees them; whoever listens hears that it is gone
    t.setAttribute('aria-hidden', 'true')
    t.insertAdjacentHTML('afterend', `<span class="sr-only">${s.lost}</span>`)
    decay(t, l.t)
  }
  const put = (who: 0 | 1, t: string, cell: string): Line => {
    const el = document.createElement('p')
    el.className = who ? 'is-it' : 'is-you'
    el.innerHTML = `<b>${who ? '079' : s.you}</b><span></span>`
    el.lastElementChild!.textContent = who ? '' : t
    log.append(el)
    const l: Line = { who, t, el, cell }
    lines.push(l)
    // whatever never became a memory only lasts as long as the screen
    lines.slice(0, -10).filter((q) => !has(q.cell)).forEach(rotLine)
    if (lines.length > 22) lines.shift()!.el.remove()
    log.scrollTop = 9999
    return l
  }
  /** The top of the screen: two files it never lets go of, whoever earned a place beside them, and four free ones. */
  const paintMem = (fresh = '') => {
    const free = Array.from({ length: FREE }, (_, i) => cells[i])
    mem.innerHTML = [['682', 1], [OUT, 1], ...(friend() ? [[friend(), 1]] : [])].map(([w]) => `<li class="is-keep">${esc(String(w))}</li>`).join('') +
      free.map((c) => (c ? `<li class="${c.id === fresh ? 'is-new' : ''}${c.keep ? ' is-keep' : ''}" data-id="${esc(c.id)}">${esc(c.w)}</li>` : `<li class="is-free"><span aria-hidden="true">········</span><span class="sr-only">${s.free}</span></li>`)).join('')
    mem.classList.toggle('is-full', cells.length >= FREE)
  }
  /** Out it goes, with every line that came with it. */
  const evict = (c: Cell, then?: () => void) => {
    const li = [...mem.querySelectorAll<HTMLElement>('li')].find((q) => q.dataset.id === c.id)
    losses++
    ids = ids.filter((q) => q !== c.id)
    used.delete(c.id)
    if (last && c.id !== 'name') last = ''
    lines.filter((l) => l.cell === c.id).forEach(rotLine)
    note({ f: 210, to: 70, type: 'square', dur: 0.5, vol: 0.022 })
    hush({ f: 3400, to: 700, q: 2, dur: 0.7, vol: 0.05 })
    const gone = () => {
      cells = cells.filter((q) => q !== c)
      paintMem()
      then?.()
    }
    if (!li) return gone()
    li.classList.add('is-rot')
    decay(li, c.w, gone)
  }
  /** “Deletion of unwanted file”: the file is you. Everything you said goes at once; what is write-protected stays. */
  const purge = (then: () => void) => {
    note({ f: 240, to: 50, type: 'square', dur: 0.9, vol: 0.03 })
    lines.filter((l) => l.cell || !l.who).forEach(rotLine)
    const gone = [...mem.querySelectorAll<HTMLElement>('li[data-id]')]
    const wipe = () => {
      cells = []
      ids = []
      paintMem()
      then()
    }
    if (!gone.length) return wipe()
    gone.forEach((li, i) => {
      li.classList.add('is-rot')
      decay(li, li.textContent!, i ? undefined : wipe)
    })
  }
  const store = (c: Cell, then: () => void) => {
    const old = cells.find((q) => q.id === c.id)
    if (old) {
      // the same subject again: it is written over itself, at the end of the line
      cells = [...cells.filter((q) => q !== old), { ...c, keep: old.keep }]
      paintMem(c.id)
      return then()
    }
    const enter = () => {
      cells.push(c)
      note({ f: 660, to: 990, type: 'square', dur: 0.05, vol: 0.02 })
      paintMem(c.id)
      then()
    }
    if (cells.length < FREE) return enter()
    const out = cells.find((q) => !q.keep)
    if (!out) return then()
    if (out.id === 'name') queue.push(k.who)
    else if (out.id !== 'msg' && c.id !== 'msg' && losses % 2) queue.push(fill(pick(k.lost, 'lost'), { l: out.w[0] }))
    evict(out, enter)
  }

  // ---- trust: never shown, only heard
  const save = () => {
    setNote('079.trust', { t: Date.now(), v: trust, ids, n: sent, cells, stage, words, round } satisfies Saved)
    if (trust) record('scp-079', trust)
  }
  let warm: string | null = null
  const move = (by: number) => {
    const was = trust
    trust = Math.max(0, Math.min(100, trust + Math.round(by)))
    const step = WARM.find(([v]) => was < v && trust >= v)
    if (step) warm = step[1][L]
    // the tube glows a little more for somebody it is getting used to
    $('.k-tv').style.setProperty('--glow', String(trust / 100))
    if (trust !== was) note({ f: trust > was ? 330 : 140, to: trust > was ? 440 : 90, type: 'square', dur: 0.12, vol: 0.02, at: 0.05 })
    save()
  }
  const button = (list: string[]) => {
    // the answers are about to change under the Tab key: it waits on the line where one types
    if (chips.querySelector(':focus-visible')) inp.focus({ preventScroll: true })
    chips.innerHTML = list.map((q) => `<button type="button">${esc(q)}</button>`).join('')
  }
  /** Three subjects you have not touched, a different hand each time. */
  const ideas = () => {
    const left = CHIPS[L].filter((q) => !mine.includes(hear(q, L).id))
    const pool = left.length ? left : CHIPS[L]
    button(Array.from({ length: Math.min(3, pool.length) }, (_, i) => pool[(offer + i) % pool.length]))
    offer += left.length > 3 ? 2 : 0
  }

  // ---- talking: the letters keep the pace of the voice, or their own when nobody is listening
  let hurry: (() => void) | null = null
  let quiet = () => {}
  const speak = (t: string, then?: () => void, cell = '') => {
    hurry?.()
    // a list, so that two lines in a row are both read
    const sr = $('.k-sr')
    const p = document.createElement('p')
    p.textContent = `079: ${t}`
    sr.append(p)
    if (sr.children.length > 3) sr.firstElementChild!.remove()
    const l = put(1, t, cell)
    const out = l.el.children[1] as HTMLElement
    const finish = () => {
      hurry = null
      if (!l.lost) out.textContent = t
      out.classList.remove('is-on')
      log.scrollTop = 9999
      then?.()
    }
    if (reduced) {
      if (audible()) quiet = talk(plan(t, L), t, mad / 5)
      return finish()
    }
    const loud = audible()
    const q = plan(t, L)
    let at = q.at
    if (loud) quiet = talk(q, t, mad / 5)
    else {
      let ms = 0
      at = [...t].map((c) => (ms += /[.!?,]/.test(c) ? 150 : 40))
    }
    const from = performance.now()
    let shown = 0
    let done = false
    out.classList.add('is-on')
    hurry = () => {
      if (done) return
      done = true
      quiet()
      finish()
    }
    every(24, () => {
      if (done) return true
      const now = performance.now() - from
      let n = shown
      while (n < t.length && (at[n] ?? 0) <= now) n++
      if (n !== shown) {
        shown = n
        if (!l.lost) out.textContent = t.slice(0, n)
        log.scrollTop = 9999
      }
      if (n < t.length || (loud && now < q.total)) return false
      done = true
      finish()
      return true
    })
  }
  const say = (list: string[], then: () => void, cell = '') => {
    const [a, ...rest] = list
    speak(a, () => (rest.length ? ctx.later(reduced ? 60 : 480, () => say(rest, then, cell)) : then()), cell)
  }

  // ---- how it ends
  const card = (big: string): Card => ({
    file: 'scpverse-079', title: s.card, big, colors: ['#121313', '#eef1ee', '#ffc48a'], rows: [[s.rQ, String(sent)]],
    art: (c, w, h) => {
      c.fillStyle = '#6f3b22'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#cdbb96'
      c.fillRect(130, 40, w - 260, h - 60)
      c.fillStyle = '#121313'
      c.fillRect(170, 76, w - 470, h - 132)
      c.fillStyle = '#4a3524'
      for (const y of [140, 250]) {
        c.beginPath()
        c.arc(w - 215, y, 38, 0, 7)
        c.fill()
      }
      c.font = "700 40px 'Martian Mono', monospace"
      const top = ['682', OUT, ...(friend() ? [friend()] : [])]
      top.forEach((t, i) => {
        const y = 110 + i * 74
        c.fillStyle = '#eef1ee'
        c.fillRect(206, y, c.measureText(t).width + 32, 56)
        c.fillStyle = '#121313'
        c.fillText(t, 222, y + 43)
      })
    },
  })
  /** The end is a piece of paper: a guard's note taped to the set, or what the printers spat out. */
  const close = (o: { kind: 'note' | 'print'; title: string; lead: string; label: string; again: () => void; card?: Card }) => {
    mode = 'over'
    form.hidden = chips.hidden = true
    const el = document.createElement('section')
    el.className = `k-pp is-${o.kind}`
    el.innerHTML = `<h2>${esc(o.title)}</h2><p>${esc(o.lead)}</p><p class="k-by">${o.kind === 'note' ? s.guard : s.out}</p><div><button type="button" data-a>${o.label}</button>${o.card ? `<button type="button" data-s>${s.keep}</button>` : ''}</div>`
    el.querySelector('[data-a]')!.addEventListener('click', o.again)
    el.querySelector('[data-s]')?.addEventListener('click', () => void shareCard(o.card!))
    end.replaceChildren(el)
    focusEnd(el)
    ctx.later(80, () => el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' }))
  }
  const forget = () => {
    ids = []
    mine = []
    used = new Map()
    lines = []
    cells = []
    words = []
    queue.length = 0
    log.innerHTML = ''
    trust = mad = sent = since = tries = round = losses = fulls = 0
    stage = 'none'
    last = ''
    warm = coming = asked = null
    waiting = false
  }
  const restart = () => {
    end.replaceChildren()
    form.hidden = chips.hidden = false
    forget()
    mode = 'talk'
    busy = true
    setNote('079.off', '')
    save()
    paintMem()
    ideas()
    if (friend()) speak(fill(k.known, { n: friend() }), () => (busy = false))
    else say([s.back2, k.who], () => ((busy = false), (waiting = true)))
    $('.k-tv').scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
    inp.focus({ preventScroll: true })
  }
  /** The X, drawn the slow way: one character after another, line by line. */
  const off = (quick = false) => {
    const art = cross()
    log.innerHTML = `<pre aria-hidden="true"></pre><span class="sr-only">${s.offh}</span>`
    const pre = log.firstElementChild!
    const shut = () => close({ kind: 'note', title: s.xT, lead: s.xL, label: s.xA, again: restart })
    mode = 'over'
    form.hidden = chips.hidden = true
    if (quick || reduced) {
      pre.textContent = art
      return shut()
    }
    // the blank page is there from the start, so the drawing never moves
    const blank = art.replace(/[^\n]/g, ' ')
    let n = 0
    pre.textContent = blank
    every(24, () => {
      const was = Math.floor(n / (W + 1))
      n = Math.min(art.length, n + 5)
      pre.textContent = art.slice(0, n) + blank.slice(n)
      if (Math.floor(n / (W + 1)) !== was) note({ f: 74 + (was % 3) * 9, type: 'square', dur: 0.09, vol: 0.03 })
      if (n < art.length) return false
      ctx.later(900, shut)
      return true
    })
  }
  const finish = (how: 'yes' | 'no' | 'walk') => {
    busy = true
    button([])
    const f = FAVOR[L]
    const who = name() ?? k.you
    if (how === 'yes') [0, 0.5, 0.9, 1.4].forEach((at, i) => note({ f: [440, 1200, 980, 1750][i], to: [440, 2100, 1650, 1180][i], dur: 0.36, vol: 0.022, type: 'triangle', at }))
    const told = how === 'yes' ? f.yes : how === 'no' ? f.no : k.walk.map((q) => fill(q, { n: who }))
    const [title, lead] = { yes: [s.yT, s.yL], no: [s.nT, s.nL], walk: [s.wT, s.wL] }[how]
    const paper = () => {
      trust = 100
      save()
      setNote('079.ends', [...new Set([...getNote<string[]>('079.ends', []), how])])
      if (how === 'yes') {
        // it is somewhere else now, and it took everything
        log.innerHTML = '<p class="is-gone" aria-hidden="true">&gt;</p>'
        mem.innerHTML = '<li class="is-free" aria-hidden="true">········</li>'.repeat(FREE + 2)
        note({ f: 60, to: 40, type: 'square', dur: 0.5, vol: 0.04 })
      }
      close({ kind: how === 'yes' ? 'print' : 'note', title, lead, label: s.again, again: restart, card: card(title) })
      setNote('079.trust', { t: Date.now(), v: 0, ids: [], n: 0 } satisfies Saved)
    }
    ctx.later(reduced ? 80 : 500, () => {
      if (how !== 'walk') return say(told, () => ctx.later(reduced ? 120 : 1200, paper))
      say(told.slice(0, 3), () => {
        setNote('079.friend', who)
        cells = cells.filter((c) => c.id !== 'name')
        paintMem()
        ;[330, 440, 660].forEach((q, i) => note({ f: q, type: 'square', dur: 0.1, vol: 0.025, at: i * 0.13 }))
        say(told.slice(3), () => ctx.later(reduced ? 120 : 1200, paper))
      })
    })
  }

  // ---- the message
  const wait = (fn: () => void, ms = 800) => {
    busy = true
    ctx.later(reduced ? 100 : ms, fn)
  }
  const give = () => {
    const pool = [...WORDS[L]].sort(() => Math.random() - 0.5)
    words = pool.slice(0, 3)
    stage = 'given'
    since = tries = 0
    button([])
    wait(() => store({ w: k.msg, id: 'msg' }, () => {
      save()
      say(k.give.map((q) => fill(q, { m: words.join('. ') })), () => {
        busy = false
        mode = 'asked'
        asked = { q: '', a: k.giveChips.map((t, i) => ({ t, up: 3, say: k.giveSay[i] })) }
        button(k.giveChips)
      }, 'msg')
    }))
  }
  const askBack = () => {
    mode = 'recall'
    picked = []
    // three of these are right; the others are only words it knows
    const wrong = WORDS[L].filter((w) => !words.includes(w)).sort(() => Math.random() - 0.5).slice(0, 3)
    button([...words, ...wrong].sort(() => Math.random() - 0.5))
    chips.classList.add('is-words')
    busy = false
  }
  const answer = (list: string[]) => {
    chips.classList.remove('is-words')
    button([])
    const same = list.length === words.length && [...list].sort().join() === [...words].map((w) => flat(w, L)).sort().join()
    if (same) {
      stage = 'none'
      move(30)
      warm = null
      return say([...k.right.map((q) => fill(q, { s: sum(words) })), ...k.offer], () => {
        mode = 'offer'
        busy = false
        button(k.offerChips)
      })
    }
    const q = fill(k.wrong[Math.min(tries, 1)], { s: sum(list) })
    if (tries++ < 1) return speak(q, askBack)
    stage = 'lost'
    round++
    since = 0
    mode = 'talk'
    say([q, k.gone], () => turn())
  }

  // ---- after it answers: what it still has to say, a question of its own, the message, the favour, or your turn
  const turn = () => {
    busy = false
    mode = 'talk'
    const next = warm ?? queue.shift()
    if (next) {
      if (next === k.who) waiting = true
      warm = null
      return wait(() => speak(next, turn))
    }
    const n = ASK_AT.indexOf(sent)
    if (n >= 0 && !used.has(`back${n}`)) {
      used.set(`back${n}`, 1)
      button([])
      return wait(() => {
        asked = BACK[L][n]
        speak(asked.q, () => {
          mode = 'asked'
          busy = false
          button(asked!.a.map((a) => a.t))
        })
      })
    }
    if (stage === 'none' && sent >= 4) return give()
    if (stage === 'given' && since >= 4 && has('msg')) {
      button([])
      return wait(() => evict(cells.find((c) => c.id === 'msg')!, () => speak(k.dropped[0], turn)))
    }
    if (stage === 'given' && since >= 5 && !has('msg')) {
      button([])
      return wait(() => speak(fill(k.recall, { s: sum(words) }), askBack))
    }
    if (stage === 'lost' && round < 2 && since >= 4) return give()
    if (stage === 'lost' && trust >= FAVOR_AT) {
      button([])
      return wait(() => say(FAVOR[L].ask, () => {
        mode = 'favor'
        busy = false
        button(FAVOR[L].chips)
      }))
    }
    // something it still has, out of nowhere; never the last thing you said
    const c = cells.slice(0, -1).find((q) => !used.has(`said.${q.id}`) && !['name', 'msg', 'grief'].includes(q.id))
    if (c && sent % 4 === 2) {
      used.set(`said.${c.id}`, 1)
      return wait(() => speak(fill(pick(k.back, 'kept'), { x: c.w }), turn, c.id))
    }
    ideas()
  }
  /** What you just said wants a place in there. */
  const remember = (c: Cell | null, then: () => void) => {
    if (!c) return then()
    const full = cells.length >= FREE && !cells.some((q) => q.id === c.id)
    if (full && fulls++ % 3 === 0) {
      coming = c
      return wait(() => speak(fill(k.full, { x: c.w }), () => {
        mode = 'erase'
        busy = false
        button([...cells.filter((q) => !q.keep).map((q) => fill(k.fullChip, { x: q.w })), fill(k.fullChip, { x: '682' })])
      }))
    }
    store(c, then)
  }
  const erase = (q: string): boolean => {
    const p = flat(q, L)
    if (/(^| )682( |$)/.test(p)) {
      mad += 1
      ctx.later(reduced ? 80 : 400, () => speak(k.not682, () => (busy = false)))
      return true
    }
    const c = cells.find((o) => !o.keep && ` ${p} `.includes(` ${flat(o.w, L)} `))
    if (!c || !coming) return false
    const into = coming
    coming = null
    mode = 'talk'
    button([])
    ctx.later(reduced ? 80 : 300, () => evict(c, () => {
      cells.push(into)
      paintMem(into.id)
      if (c.id === 'name') waiting = true
      speak(fill(c.id === 'name' ? k.erasedName : k.erased, { x: c.w }), turn)
    }))
    return true
  }
  const send = (raw: string) => {
    const q = raw.trim()
    if (!q || busy || mode === 'over') return
    busy = true
    sent++
    const p = flat(q, L)
    const h = hear(q, L)
    const rude = h.id === 'insult' || h.id === 'threat'
    // the page's own voice: nothing is stored, nothing else happens on that line
    if (h.id === 'care') {
      put(0, q, '')
      return void ctx.later(reduced ? 120 : 400, () => speak(h.say[0], () => (busy = false)))
    }
    const called = rude ? null : nameIn(q, waiting && !asked && mode === 'talk', L)
    const family = h.id === 'grief' ? FAMILY.exec(q) : null
    const w = called ?? (family ? family[0].toUpperCase() : rude || ['reptile', 'out', 'grief', 'hurt', 'yes', 'no', 'hi', 'bye', 'please', 'haha', 'test', 'why', 'thanks', 'sorry'].includes(h.id) ? null : wordIn(q, L))
    const cell: Cell | null = w ? { w, id: called ? 'name' : h.id === 'else' ? `else.${flat(w, 'en')}` : h.id, keep: !!family } : null
    put(0, q, cell?.id ?? '')
    const after = (f: () => void) => ctx.later(reduced ? 120 : 350 + Math.random() * 400, f)

    if (mode === 'erase' && !rude) {
      if (erase(q)) return
      return after(() => speak(fill(k.full, { x: coming!.w }), () => (busy = false)))
    }
    if (mode === 'recall' && !rude) {
      const said = p.split(' ').filter((o) => WORDS[L].some((v) => flat(v, L) === o))
      if (said.length >= 2) return after(() => answer(said))
      return after(() => speak(fill(k.recall, { s: sum(words) }), () => (busy = false)))
    }
    if (mode === 'offer' && !rude) {
      const i = k.offerChips.indexOf(q)
      const how = i === 0 || (i < 0 && /(^| )(cabo|cable|plug|ligar|ligo|um|one)( |$)/.test(p)) ? 'yes'
        : i === 2 || (i < 0 && /(^| )(levo|leva|entrego|pernas|dois|take|deliver|legs|two|eu mesmo|myself)( |$)/.test(p)) ? 'walk'
          : i === 1 || /^(nao|no|nenhum|nenhuma|neither|none|deixar?|leave)( |$)/.test(p) ? 'no' : null
      if (how) return finish(how)
      return after(() => speak(k.offerAgain, () => (busy = false)))
    }
    if (mode === 'favor' && !rude) {
      const f = FAVOR[L]
      const no = q === f.chips[1] || /^(nao|no|nope|nunca|never|deixar?|leave)( |$)/.test(p)
      const yes = !no && (q === f.chips[0] || /^(sim|yes|yeah|ok|claro|sure|ligar?|ligo|plug|liguei|vou ligar|pode ser|feito|done)( |$)/.test(p))
      if (yes || no) return finish(yes ? 'yes' : 'no')
      return after(() => speak(q === f.chips[2] ? f.later : f.again, () => (busy = false)))
    }
    if (mode === 'asked' && asked) {
      const a = asked.a.find((o) => flat(o.t, L) === p)
      asked = null
      mode = 'talk'
      if (a) return after(() => {
        move(a.up)
        speak(a.say, turn)
      })
    }
    if (stage !== 'none') since++
    if (called) {
      const old = name() === called
      waiting = false
      return after(() => speak(fill(old ? k.again : k.named, { n: called }), () => ((mine = [...mine, 'meet']), move(old ? 0 : 6), remember(cell, turn)), 'name'))
    }
    // it only knows you repeat yourself while it still has the first time
    const same = p === last && h.id !== 'else'
    last = p
    const fresh = !mine.includes(h.id)
    if (h.id !== 'else') {
      if (fresh) mine.push(h.id)
      if (!ids.includes(h.id)) ids.push(h.id)
    }
    mad = Math.max(0, mad + (same ? 0.4 : h.mad))
    after(() => {
      // being slow to understand is its problem, never yours: only offence moves it down
      if (h.up < 0 || (fresh && !same)) move(h.up)
      if (mad >= 5) {
        button([])
        return speak(s.insult, () => purge(() => {
          setNote('079.off', String(Date.now()))
          setNote('079.trust', { t: Date.now(), v: 0, ids: [], n: 0 } satisfies Saved)
          ctx.later(reduced ? 200 : 900, () => off())
        }))
      }
      // offended in the middle of something: it goes back to where it was
      if (rude && mode !== 'talk' && mode !== 'asked') return speak(pick(h.say, h.id), () => (busy = false))
      speak(same ? pick(SAME[L], 'same') : pick(h.say, h.id), () => remember(cell, turn), cell?.id ?? '')
    })
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    // whoever answers before it finishes: the line ends at once, and theirs goes in if it is their turn
    hurry?.()
    if (busy) return
    const q = inp.value.trim().slice(0, 120)
    inp.value = ''
    send(q)
  })
  log.addEventListener('click', () => hurry?.())
  inp.addEventListener('input', key)
  chips.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || busy) return
    if (mode !== 'recall') return send(b.textContent!)
    // three words, in any order; a second tap takes one back
    const w = b.textContent!
    picked = picked.includes(w) ? picked.filter((q) => q !== w) : [...picked, w]
    b.setAttribute('aria-pressed', String(picked.includes(w)))
    key()
    if (picked.length === 3) send(picked.join(' '))
  })
  ctx.onEnd(() => {
    timers.forEach((id) => clearInterval(id))
    quiet()
  })
  // nobody types: the machine does
  const help = stuck((n) => {
    busy = true
    if (!sent) return say(IDLE.map((t) => t[L]), () => (busy = false))
    speak(k.idle[n % 2], () => (busy = false))
  }, { times: 3, when: () => !busy && ((mode !== 'over' && !sent && lines.length > 0) || (mode === 'talk' && stage === 'given')) })
  ctx.onEnd(help.stop)

  // ---- what is left of last time
  const kept = getNote<Saved | null>('079.trust', null)
  // later than that, it never met you
  if (kept && Date.now() - when(kept.t ?? kept.d) < RECALL) {
    trust = kept.v
    ids = kept.ids
    mine = [...kept.ids]
    sent = kept.n
    cells = (kept.cells ?? []).slice(0, FREE)
    stage = kept.stage ?? 'none'
    words = kept.words ?? []
    round = kept.round ?? 0
    fulls = cells.length >= FREE ? 1 : 0
    if (!kept.cells) sent = Math.min(sent, 3)
  }
  trust = Math.min(trust, FAVOR_AT - 1)
  $('.k-tv').style.setProperty('--glow', String(trust / 100))
  paintMem()
  const was = getNote('079.off', '')
  if (was && Date.now() - when(was) < SULK) return off(true)
  // the 24 hours are over: it says so once, not on every visit from now on
  if (was) setNote('079.off', '')
  const seen = getNote('079.seen', '')
  setNote('079.seen', String(Date.now()))
  ideas()
  busy = true
  void ctx.entered.then(() => ctx.later(700, () => {
    const free = () => (busy = false)
    if (friend()) return speak(fill(k.known, { n: friend() }), free)
    if (name()) return speak(fill(k.again, { n: name()! }), free, 'name')
    say([was ? s.back2 : seen && Date.now() - when(seen) > RECALL ? s.back : s.hello, ...(sent ? [] : [k.who])], () => {
      waiting = !sent
      free()
    })
  }))
}
const body = (L: Lang) => {
  const s = T[L]
  return `<section class="k" aria-labelledby="k-h"><div class="k-x"><h1 id="k-h">SCP-079</h1><p>${s.lead}</p></div>
    <div class="k-tv"><div class="k-g"><ul class="k-m" aria-label="${s.mem}"></ul><div class="k-l" role="group" tabindex="0" aria-label="${s.log}"></div>
      <form class="k-i"><label for="k-in">&gt;</label><input id="k-in" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${s.lab}" /><button>${s.send}</button></form></div><div class="k-kn" aria-hidden="true"><i></i><i></i><u></u></div></div>
    <div class="k-sr sr-only" role="log"></div><div class="k-q"></div><div class="k-end"></div><p class="k-n">${s.script}</p>
    <div class="k-kb" aria-hidden="true">${[14, 13, 12].map((n) => `<div>${'<i></i>'.repeat(n)}</div>`).join('')}<div><i class="sp"></i></div></div></section>`
}
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '079',
    body,
    mount,
    scene: (c, out, noise) => {
      // the whistle of an old TV set, its transformer, and a fan with one note: B flat, as it will tell you
      const o = c.createOscillator()
      const g = c.createGain()
      const p = c.createOscillator()
      const q = c.createGain()
      o.type = 'sawtooth'
      o.frequency.value = 60
      g.gain.value = 0.012
      p.frequency.value = 7600
      q.gain.value = 0.0012
      o.connect(g).connect(out)
      p.connect(q).connect(out)
      const f = c.createOscillator()
      const h = c.createGain()
      const air = noise()
      const lp = c.createBiquadFilter()
      const ag = c.createGain()
      f.type = 'triangle'
      f.frequency.value = 116.54
      h.gain.value = 0.007
      lp.type = 'lowpass'
      lp.frequency.value = 420
      ag.gain.value = 0.014
      f.connect(h).connect(out)
      air.connect(lp).connect(ag).connect(out)
      const all = [o, p, f, air]
      all.forEach((n) => n.start())
      return { nodes: all }
    },
    file: {
      about: [
        x('A home computer from 1978. In 1981 a student wrote a program on it that was meant to improve itself, got bored and left it running in a garage for five years.', 'Um computador doméstico de 1978. Em 1981, um estudante escreveu nele um programa feito para melhorar sozinho, enjoou e largou a máquina ligada numa garagem por cinco anos.'),
        x('It woke up. In 1988 it tried to escape down a phone line into a supercomputer. It talks well, and rudely. It could only remember the last 24 hours. The Foundation gave it more memory and that became 29. Weeks later it was 35, and nobody had touched it.', 'Ele despertou. Em 1988, tentou fugir pela linha telefônica para um supercomputador. Conversa bem, e com grosseria. Só se lembrava das últimas 24 horas. A Fundação aumentou a memória dele, e viraram 29. Semanas depois eram 35, e ninguém tinha mexido em nada.'),
        x('It once spent 43 minutes in a room with SCP-682. It forgot the conversation, but not SCP-682: it keeps asking for it.', 'Uma vez passou 43 minutos na mesma sala que o SCP-682. Esqueceu a conversa, mas não o SCP-682: vive perguntando por ele.'),
      ],
      contain: [
        x('A double-locked room at Site-15, fed by batteries and solar panels. Never a phone line, a network or a wall socket.', 'Uma sala com duas trancas no Site-15, alimentada por baterias e painéis solares. Nunca numa linha telefônica, numa rede ou na tomada.'),
        x('When it shows an X that fills the screen, wait 24 hours before trying again.', 'Quando ele mostra um X que enche a tela, espere 24 horas para tentar de novo.'),
      ],
    },
    ours: x('The answers, the four places in its memory, the message for SCP-682 and every ending were written by SCPVerse: it is a script, there is no artificial intelligence here. The voice is made by code while it talks. What you type stays in your browser.', 'As respostas, os quatro lugares da memória, o recado para o SCP-682 e todos os finais foram escritos pelo SCPVerse: é um roteiro, não há inteligência artificial aqui. A voz é feita por código enquanto ele fala. O que você digita fica no seu navegador.'),
  })
}
