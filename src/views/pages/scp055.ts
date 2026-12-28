// SCP-055 (S12, J12, M15): what you read here goes away as you read it. Only what it is NOT stays, on a yellow
// pad, in your own hand. When the last passage is gone the page has no ending: it greets you as if you had just
// come in, and so does every later visit. The pad is the only thing that knows better.
import './scp055.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { write } from '../../ui/finger'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { reader } from '../scp173/reader'
import type { Lang } from '../../i18n'
import { strain } from './scp055-not'
import { under } from './scp055-end'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/**
 * [what the file says for a moment, the note that survives it]. The last one is only for a pad that already has notes.
 * A bar marks where the reading can be cut: each piece is a recording of its own (055.0.0, 055.0.1...), so the voice
 * can leave out what is already forgotten. The bars are never shown, and both languages have the same number of them.
 */
const PASS: [Text, Text][] = [
  [x('The survey team went in, |looked at it for two hours |and came out |with a full description. |The first line gives its shape, |which is', 'A equipe entrou, |olhou para ele por duas horas |e saiu |com uma descrição completa. |A primeira linha diz a forma, |que é'), x('It is not round.', 'Não é redondo.')],
  [x('A guard watched it on camera |for a whole shift. |The guard left exhausted. |Asked what was on the screen, |the guard said', 'Uma pessoa vigiou a câmera |por um turno inteiro. |Saiu exausta. |Quando perguntaram o que havia na tela, |respondeu'), x('It is not invisible.', 'Não é invisível.')],
  [x('There are photographs of it. |They are filed in the third drawer, |and they show |very clearly', 'Existem fotografias dele. |Estão na terceira gaveta |e mostram |com toda a clareza'), x('It is not hard to photograph.', 'Não é difícil de fotografar.')],
  [x('Nobody remembers |bringing it to Site-19. |There is no signature on the form. |The date says', 'Ninguém se lembra |de ter trazido isto para o Site-19. |O formulário não tem assinatura. |A data diz'), x('We do not know who brought it.', 'Não se sabe quem trouxe.')],
  [x('The room is five metres by five, |of concrete, |inside a Faraday cage. |Whoever ordered it built |had a reason. |The reason was', 'A sala tem cinco metros por cinco, |de concreto, |dentro de uma gaiola de Faraday. |Quem mandou construir |tinha um motivo. |O motivo era'), x('The room is not empty.', 'A sala não está vazia.')],
  [x('It may have killed |hundreds of people. |We would not know. |The list of names |is attached here:', 'Ele pode ter matado |centenas de pessoas. |A gente não saberia. |A lista de nomes |está anexada aqui:'), x('It is not safe to forget it.', 'Não é seguro esquecer.')],
  [x('You have read this page before. |The last time, |you wrote in the margin |that it looked like', 'Você já leu esta página. |Da última vez, |anotou na margem |que ele parecia'), x('It is not the first time.', 'Não é a primeira vez.')],
]
const HERE = [
  x('Read the file. Each passage disappears while you read it; press the button for the next one.', 'Leia a ficha. Cada trecho some enquanto você lê; aperte o botão para o próximo.'),
  x('After each passage, one note with a “not” stays on the yellow pad.', 'Depois de cada trecho, uma anotação com “não” fica no bloco amarelo.'),
  x('You can write on the pad too. What says what it is not stays. What says what it is goes, even in the middle of the sentence.', 'Você também pode anotar no bloco. O que diz o que ele não é fica. O que diz o que ele é some, até no meio da frase.'),
  x('To start clean, tear off the page of the pad.', 'Para começar do zero, arranque a folha do bloco.'),
]
const T = {
  en: {
    lead: 'Read quickly.', read: 'Read the next part', wait: 'What were you reading?', seen: 'I have read it', notes: 'What it is not',
    ask: 'So, what is SCP-055?', ph: 'It is…', keep: 'Write it down', gone: 'You wrote something. It is gone. Try saying what it is not.', kept: 'That one stayed.', half: 'One part is gone. The part with the “not” stayed.', empty: 'Write something first.',
    who: 'I do not know who wrote these. It looks like my handwriting.', help: 'Note to me: press the black button and read. Only what says NOT will stay.', wipe: 'Tear off this page', torn: 'A clean page.',
  },
  'pt-BR': {
    lead: 'Leia depressa.', read: 'Ler o próximo trecho', wait: 'O que você estava lendo?', seen: 'Já li', notes: 'O que ele não é',
    ask: 'Então, o que é o SCP-055?', ph: 'Ele é…', keep: 'Anotar', gone: 'Você escreveu alguma coisa. Sumiu. Tente dizer o que ele não é.', kept: 'Essa ficou.', half: 'Um pedaço sumiu. O que tinha “não” ficou.', empty: 'Escreva alguma coisa primeiro.',
    who: 'Não sei quem escreveu isto. Parece a minha letra.', help: 'Para mim: aperte o botão preto e leia. Só fica o que diz NÃO.', wipe: 'Arrancar esta folha', torn: 'Folha em branco.',
  },
}
type Kept = number | string
const shuffle = <V,>(a: V[]) => {
  const o = [...a]
  for (let i = o.length; i-- > 1; ) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[o[i], o[k]] = [o[k], o[i]]
  }
  return o
}

/** Your handwriting: ballpoint capitals, one ruled line at a time. The words stay as text for screen readers. */
function ink(el: HTMLElement, text: string, w: number, rule: number, h = 13) {
  const step = (h / 6) * 5.3
  const per = Math.max(8, Math.floor((w - 8) / step))
  const rows: string[] = []
  for (const word of text.normalize('NFC').split(/\s+/)) {
    const last = rows[rows.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= per) rows[rows.length - 1] = `${last} ${word}`
    else for (let r = word; r; r = r.slice(per)) rows.push(r.slice(0, per))
  }
  const d = rows
    .map((r, j) => write(r, 4 + ((j * 7) % 5), j * rule + (rule - h) * 0.62, 1e6, h).strokes.map((st) => `M${st.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`).join(''))
    .join('')
  // letters the pen does not know (another alphabet) stay in type
  el.innerHTML = d ? `<span class="sr-only">${esc(text)}</span><svg width="${w}" height="${rows.length * rule}" viewBox="0 0 ${w} ${rows.length * rule}" aria-hidden="true"><path d="${d}"/></svg>` : esc(text)
}

function mount(ctx: PageCtx) {
  under(ctx)
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const page = $('.an')
  const text = $('.an-x')
  const pad = $('.an-l')
  const block = $('.an-p')
  const read = $<HTMLButtonElement>('.an-r')
  const say = $('.an-s')
  const form = $<HTMLFormElement>('.an-p form')
  const inp = $<HTMLInputElement>('.an-p input')
  let notes = getNote<Kept[]>('055.not', [])
  let timers: number[] = []
  const aloud = reader()
  const clear = () => {
    timers.forEach(clearTimeout)
    timers = []
    aloud.stop()
  }
  ctx.onEnd(clear)
  const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))

  // ---- the pad
  let pen = () => {}
  let tear = () => {}
  ctx.onEnd(() => (pen(), tear()))
  let strange = false // there were notes here when you came in
  let helped = false
  const words = (n: Kept) => (typeof n === 'number' ? PASS[n][1][L] : n)
  const paper = (at = -1) => {
    const w = Math.floor(pad.clientWidth)
    const rule = parseFloat(getComputedStyle(block).lineHeight)
    if (!w) return
    ink($('.an-t'), s.notes, w, rule, rule * 0.52)
    const line = (q: string, on: boolean, t: string) => {
      $(q).hidden = !on
      if (on) ink($(q), t, w, rule)
    }
    line('.an-k', strange && !!notes.length, s.who)
    // said aloud once: only drawn again when it appears or the paper changes width
    if (helped !== !$('.an-m').hidden || at < -1) line('.an-m', helped, s.help)
    pad.replaceChildren(
      ...notes.map((n, i) => {
        const li = document.createElement('li')
        ink(li, words(n), w, rule)
        if (i === at) li.className = 'is-new'
        return li
      }),
    )
    $('.an-w').hidden = !notes.length
  }
  let wide = 0
  const ro = new ResizeObserver(() => {
    if (pad.clientWidth === wide) return
    wide = pad.clientWidth
    paper(-2)
  })
  ro.observe(pad)
  ctx.onEnd(() => ro.disconnect())
  /** The same note, whatever the capitals and the full stop. */
  const same = (n: Kept) => words(n).toLowerCase().replace(/[.!\s]+$/, '')
  const keep = (n: Kept) => {
    const i = notes.findIndex((o) => same(o) === same(n))
    if (i >= 0) {
      // it was already there, in this same hand
      const li = pad.children[i]
      li.classList.remove('is-hit')
      void (li as HTMLElement).offsetWidth
      li.classList.add('is-hit')
    } else {
      notes = [...notes, n].slice(-14)
      setNote('055.not', notes)
      paper(notes.length - 1)
      pen()
      pen = sfx('caneta', { vol: 0.4 })
    }
    hush({ f: 3200, to: 2100, q: 2, dur: 0.22, vol: 0.12 })
  }

  // ---- words that leave while you read them
  let fading = () => {}
  const vanish = (i: number, stay: number, done: () => void) => {
    clear()
    const parts = PASS[i][0][L].split('|')
    const t = parts.join('')
    text.classList.remove('is-q')
    // the machine reads it aloud once; the eyes get it a word at a time
    text.innerHTML = `<span class="sr-only">${esc(t)}</span><span aria-hidden="true">${t.split(' ').map((w) => `<i>${esc(w)}</i>`).join(' ')} <i class="an-b"></i></span>`
    fading = done
    const el = [...text.querySelectorAll<HTMLElement>('i')]
    // the voice is slower than the forgetting: a piece whose first word has gone is no longer there to be read
    const first = parts.map((_, k) => el[parts.slice(0, k).join('').split(' ').length - 1])
    aloud.read(
      parts.map((_, k) => `055.${i}.${k}`),
      { vol: 0.8, hole: 260, skip: (key) => first[Number(key.split('.')[2])].classList.contains('is-off') },
    )
    if (reduced) return // calm: it stays until you say you have read it
    const pace = 190
    el.forEach((w, k) => {
      later(stay + k * pace, () => {
        w.classList.add('is-off')
        if (k % 3 === 0) hush({ f: 5200, to: 2600, q: 1, dur: 0.12, vol: 0.025 })
      })
    })
    later(stay + el.length * pace + 700, done)
  }
  const blank = (t: string) => {
    clear()
    text.innerHTML = `<span>${t}</span>`
    text.classList.add('is-q')
  }
  type Mode = 'reading' | 'between' | 'last' | 'gone'
  let mode: Mode = 'between'
  let plan: number[] = []
  let at = 0
  const show = () => {
    const i = plan[at]
    mode = 'reading'
    say.textContent = ''
    read.textContent = s.seen
    vanish(i, 1500, () => {
      at++
      mode = at < plan.length ? 'between' : 'last'
      keep(i)
      blank(s.wait)
      read.textContent = s.read
      note({ f: 196, to: 185, dur: 1.4, vol: 0.05, attack: 0.3 })
      if (mode === 'last') {
        later(5200, () => leave())
      }
    })
  }
  /** What everybody gets on coming in, first time or not. */
  const arrive = () => {
    clear()
    strange = !!notes.length
    plan = [0, ...shuffle([1, 2, 3, 4, 5]), ...(strange ? [6] : [])]
    at = 0
    mode = 'between'
    say.textContent = ''
    text.textContent = ''
    text.classList.remove('is-q')
    read.textContent = s.read
    paper()
    page.classList.remove('is-gone')
    later(1500, () => mode === 'between' && show())
  }
  /** The file is over. Nothing says so: the page empties and you have just come in. */
  const leave = (asked = false) => {
    if (inp.value) return void later(3000, () => leave(asked)) // never take the pen out of somebody's hand
    mode = 'gone'
    clear()
    page.classList.add('is-gone')
    note({ f: 311, to: 300, dur: 1.6, vol: 0.03, attack: 0.5 })
    later(reduced ? 500 : 1900, () => {
      if (asked) window.scrollTo({ top: 0, behavior: 'instant' }) // otherwise you may be reading the pad
      arrive()
    })
  }
  read.addEventListener('click', () => {
    help.ok()
    if (mode === 'reading') return fading()
    if (mode === 'last') return leave(true)
    if (mode === 'between') show()
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = inp.value.trim().slice(0, 90)
    if (!v) return void (say.textContent = s.empty)
    const left = strain(v, L)
    if (left) {
      keep(left)
      inp.value = ''
      say.textContent = left === v ? s.kept : s.half
      help.ok()
      return
    }
    // a plain statement about it cannot be held in the mind, or in a text box
    const eat = () => {
      inp.value = inp.value.slice(1)
      if (inp.value) return void ctx.later(reduced ? 0 : 45, eat)
      say.textContent = s.gone
      help.miss()
    }
    eat()
  })
  $('.an-w').addEventListener('click', () => {
    if (!reduced) {
      const old = block.cloneNode(true) as HTMLElement
      old.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'))
      old.querySelectorAll('form, button').forEach((e) => e.remove())
      old.removeAttribute('aria-labelledby')
      old.setAttribute('aria-hidden', 'true')
      old.className = 'an-p is-torn'
      old.style.height = `${block.offsetHeight}px`
      block.append(old)
      ctx.later(900, () => old.remove())
    }
    notes = []
    strange = helped = false
    setNote('055.not', notes)
    paper()
    say.textContent = s.torn
    read.focus({ preventScroll: true })
    hush({ f: 1800, to: 4200, q: 0.7, dur: 0.4, vol: 0.2 })
    pen()
    tear = sfx('papel-grande', { vol: 0.25 })
  })
  // nobody reads, or everything they write is eaten: an old note to yourself turns up on the pad
  const help = stuck(
    () => {
      helped = true
      paper()
      $('.an-m').classList.add('is-new')
    },
    { when: () => mode === 'between' && at > 0 },
  )
  ctx.onEnd(help.stop)
  page.classList.add('is-gone')
  void ctx.entered.then(arrive)
}

const lines = (L: Lang) => T[L]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '055',
    body: (L) => {
      const s = lines(L)
      return `<section class="an is-gone" aria-labelledby="an-h"><div class="an-f"><h1 id="an-h"><span>SCP-0</span><span class="an-5" aria-hidden="true">55</span><span class="sr-only">55</span></h1><p class="an-lead">${s.lead}</p>
          <p class="an-x" role="status"></p><button type="button" class="an-r">${s.read}</button></div>
        <aside class="an-p" aria-labelledby="an-p"><h2 id="an-p" class="an-t">${s.notes}</h2><p class="an-k" hidden></p><ul class="an-l"></ul><p class="an-m" role="status" hidden></p>
          <form><label for="an-i">${s.ask}</label><div><input id="an-i" maxlength="90" autocomplete="off" spellcheck="false" placeholder="${s.ph}" /><button>${s.keep}</button></div><p class="an-s" role="status"></p></form>
          <button type="button" class="an-w" hidden>${s.wipe}</button></aside></section>`
    },
    mount,
    scene: (c, out) => {
      // one held tone that is always about to stop
      const o = c.createOscillator()
      const g = c.createGain()
      const l = c.createOscillator()
      const m = c.createGain()
      o.frequency.value = 311
      g.gain.value = 0.006
      l.frequency.value = 0.11
      m.gain.value = 0.006
      l.connect(m).connect(g.gain)
      o.connect(g).connect(out)
      o.start()
      l.start()
      return { nodes: [o, l] }
    },
    file: {
      about: [
        x('It is not invisible, and it is not hard to describe. People go in, look, take notes and photographs. Then they forget all of it.', 'Não é invisível, nem difícil de descrever. As pessoas entram, olham, anotam e fotografam. Depois esquecem tudo.'),
        x('Nobody knows who brought it, when, or who ordered the room. Everyone at Site-19 says it does not exist. Every so often somebody reads this file and panics. It lasts a few minutes.', 'Ninguém sabe quem trouxe, quando, nem quem mandou construir a sala. No Site-19, todo mundo diz que ele não existe. De vez em quando alguém lê esta ficha e entra em pânico. Dura alguns minutos.'),
        x('One thing does work: remembering what it is not. The survey team had agreed that it was not a sphere, and that they remembered. From there it can be worked out, over and over, that it exists.', 'Uma coisa funciona: lembrar o que ele não é. A equipe tinha combinado que ele não era uma esfera, e disso eles lembraram. A partir daí dá para descobrir, de novo e de novo, que ele existe.'),
      ],
      contain: [
        x('A concrete room inside a Faraday cage, with a heavy door that closes and locks by itself.', 'Uma sala de concreto dentro de uma gaiola de Faraday, com uma porta pesada que fecha e tranca sozinha.'),
        x('No guards at the door. People working nearby keep at least fifty metres away.', 'Nada de guardas na porta. Quem trabalha por perto fica a pelo menos cinquenta metros.'),
      ],
    },
    ours: x('From the article: it is not round, it is not invisible, it can be photographed, the tired guards, the room, and the not knowing who brought it, who had the room built and how many it may have killed. The words of the passages, the drawer, the form, the attached list and the pad in your handwriting are SCPVerse creations. What you write stays in your browser.', 'Vêm do artigo: ele não é redondo, não é invisível, dá para fotografar, o cansaço de quem vigia, a sala, e ninguém saber quem trouxe, quem mandou construir a sala e quantos ele pode ter matado. O texto dos trechos, a gaveta, o formulário, a lista anexada e o bloco com a sua letra são criação do SCPVerse. O que você escreve fica no seu navegador.'),
  })
}
