// SCP-049, rebuilt (P19), an afternoon in his cell, seen from the visitor's chair. The
// intercom asks what the Pestilence is. He talks, eats, shows his notebook, and each time something troubles him his
// body says so and he opens one finger of the hand he keeps closed on the table. An open hand touches, and his touch
// kills. One thing at a time, as in a film: he speaks and the light is on his face; his hand moves and nobody speaks;
// then the light comes down to the table and it is up to you, in one place only.
// The rules are in pv049-play.ts, the words in pv049-lines.ts, the cell in pv049-room.ts, how it moves in
// pv049-body.ts, what is written on paper in pv049-paper.ts.
import './pv049.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { best, record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hush as quiet, loop, sfx, voice } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { plate } from '../pages/scp049-end'
import { cell, type Pose, type Room } from './pv049-room'
import { atHand, begin, onTable, play, quiet as unlabelled, type Cue, type End, type Move, type S } from './pv049-play'
import { BODY, FACTS, LINES, OPEN, SAY, THING, WHY, type Key } from './pv049-lines'
import { ASK, MEAN, PENCIL, ROWS, SHAPE, handSvg, picSvg, signSvg, strip, wrong, type Sign } from './pv049-paper'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  pic: x('A cell seen from the visitor’s side of a table. The Plague Doctor sits behind it: dark hood, a long beak that is part of his face, eyes turning behind round lenses, one hand writing in a notebook and the other closed on the wood. The dark hide of the hands is the same as the robe’s, with no seam.', 'Uma cela vista do lado de quem visita. O Médico da Peste está atrás da mesa: capuz escuro, um bico comprido que faz parte do rosto, olhos que se mexem atrás de lentes redondas, uma mão escrevendo num caderno e a outra fechada na madeira. O couro escuro das mãos é o mesmo do manto, sem costura.'),
  ham: x('Doctor Hamm, on the intercom', 'Doutor Hamm, no interfone'), guard: x('Guard', 'Guarda'),
  things: x('On the table', 'Na mesa'), say: x('Your turn', 'Sua vez'), next: x('Go on', 'Continuar'),
  book: x('The notebook, turned towards you', 'O caderno, virado para você'), slip: x('Your paper', 'O seu papel'), read: x('hear it', 'ouvir'), last: x('last sign on the line', 'último da linha'),
  shut: x('Give the notebook back', 'Devolver o caderno'),
  to: x('For Doctor Hamm', 'Para o doutor Hamm'), learnt: x('What I learnt about the Pestilence:', 'O que eu aprendi sobre a Pestilência:'), none: x('Almost nothing. I left too early.', 'Quase nada. Saí cedo demais.'),
  unasked: x('I did not find out:', 'Fiquei sem saber:'),
  what: x('What it is, I still cannot say. I do not think he can either.', 'O que ela é, eu continuo sem saber. Acho que ele também.'),
  after: x('Filed with Addendum 049.3. On 16 April 2017, SCP-049 asked Doctor Hamm if he was feeling well, and decided that he was not. Doctor Hamm did not reach for the button.', 'Arquivado com o Adendo 049.3. Em 16 de abril de 2017, SCP-049 perguntou ao doutor Hamm se ele estava se sentindo bem, e decidiu que não. O doutor Hamm não apertou o botão.'),
  back: x('Go back to his last question', 'Voltar à última pergunta dele'), again: x('Come in again, another afternoon', 'Entrar de novo, em outra tarde'),
  illh: x('One finger for each doubt', 'Um dedo para cada dúvida'), illt: x('He was counting while you talked, and he remembers each one. Touch a moment to go back to it.', 'Ele foi contando enquanto vocês conversavam, e lembra de cada uma. Toque num momento para voltar a ele.'),
  here: x('Here I was sure.', 'Aqui eu tive certeza.'),
}
const HERE = [
  x('You visit SCP-049 to find out what the Pestilence is, without letting him think that you have it.', 'Você visita o SCP-049 para descobrir o que é a Pestilência, sem deixar que ele ache que você tem.'),
  x('Watch his body. When something troubles him he stops writing, stares at your hands, leans over you or breathes hard, and opens one finger of the hand that was closed on the table.', 'Observe o corpo dele. Quando algo o preocupa, ele para de escrever, olha para as suas mãos, se debruça ou respira forte, e abre um dedo da mão que estava fechada na mesa.'),
  x('Each sign has an answer on the table: show your hands, move the chair back, change the subject. The lavender calms any worry, but there are only three sprigs.', 'Cada sinal tem uma resposta na mesa: mostrar as mãos, afastar a cadeira, mudar de assunto. A lavanda acalma qualquer preocupação, mas são só três ramos.'),
  x('With one finger left, put your hand on the button or leave. What lies on the table answers at any time, and so does the door. Afterwards you can go back to his last question or, if he touched you, to each moment that made him doubt.', 'Quando faltar um dedo, ponha a mão no botão ou saia. O que está na mesa responde a qualquer hora, e a porta também. Depois você pode voltar à última pergunta ou, se ele tocou em você, a cada momento que deixou ele em dúvida.'),
]
/** Where things are if the picture cannot be drawn. */
const FLAT_AT: Record<string, [number, number]> = { seat: [0.5, 0.7], hands: [0.5, 0.78], chair: [0.16, 0.74], closer: [0.16, 0.74], lav: [0.68, 0.7], button: [0.86, 0.74], press: [0.86, 0.74], door: [0.88, 0.3], bag: [0.16, 0.5], book: [0.36, 0.56], cheese: [0.26, 0.56], pork: [0.52, 0.56], cracker: [0.34, 0.66], none: [0.62, 0.66], beak: [0.5, 0.3] }
const fast = new URLSearchParams(location.search).has('fast')

/** What each way out leaves on paper, above the note. */
const LEFT: Record<Exclude<End, 'ill'>, { h: Text; t: (s: S, L: Lang) => string }> = {
  page: {
    h: x('He tore the page out for you', 'Ele arrancou a página para você'),
    t: (_, L) => `<div class="pg is-torn">${strip('goat', ['P', '3', 'C', 'W', 'N'], [ASK[0].slot[L], '', ASK[1].slot[L], '', L === 'en' ? 'not yet' : 'ainda não'])}</div>`,
  },
  well: {
    h: x('He says you are well', 'Ele diz que você está bem'),
    t: (s, L) => `<div class="pg">${strip('you', ['', 'N'], ['', s.solved === 3 ? (L === 'en' ? 'not yet' : 'ainda não') : '?'])}</div><p>${esc((s.solved === 3
      ? x('He wrote it down and gave me the slip, very happy. Where the Pestilence would go, a blank. And at the end, the sign I learnt to read.', 'Ele anotou e me deu o papel, muito contente. No lugar da Pestilência, nada. E no fim, o sinal que eu aprendi a ler.')
      : x('He wrote it down and gave me the slip, very happy. There is one sign at the end. Nobody here knows what it says.', 'Ele anotou e me deu o papel, muito contente. Tem um sinal no fim. Aqui ninguém sabe o que ele diz.'))[L])}</p>`,
  },
  early: {
    h: x('You left before the end', 'Você saiu antes do fim'),
    t: (s, L) => `<p>${esc((s.say.includes('end.run')
      ? x('He got up when I ran, and stopped at the line on the floor. He was not angry. He kept telling the guard that I needed help.', 'Ele se levantou quando eu corri, e parou na linha do chão. Não estava com raiva. Ficou dizendo ao guarda que eu precisava de ajuda.')
      : x('The door closed and he stayed at the table, with two plates. Through the window I saw him put the crackers back, one by one.', 'A porta fechou e ele ficou na mesa, com dois pratos. Pela janelinha eu vi ele guardar as bolachas, uma por uma.'))[L])}</p>`,
  },
  guards: {
    h: x('The guards ended the visit', 'Os guardas acabaram com a visita'),
    t: (s, L) => `<p class="pg-g">${esc((s.say.includes('end.guards')
      ? x('Button pressed. When we came in he had his hand out, a palm’s length from the visitor. The subject took it back when told, and asked us to be gentle with the visitor.', 'Botão apertado. Quando entramos, ele estava com a mão estendida, a um palmo da visita. O sujeito recolheu a mão quando mandamos e pediu cuidado com a visita.')
      : x('Button pressed. When we came in, his hands were on the table. The subject asked what he had done. We had no answer.', 'Botão apertado. Quando entramos, as mãos dele estavam na mesa. O sujeito perguntou o que tinha feito. Ficamos sem resposta.'))[L])}</p>`,
  },
}

/** Switching the language builds the page again: the visit goes on from the same moment. */
let kept: { s: S; hist: S[]; at: number } | null = null

function mount(ctx: PageCtx) {
  plate(ctx)
  const { main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const v = $('.v')
  const said = $('.v-said')
  const line = $('.v-line')
  const who = $('.v-who')
  const nextB = $<HTMLButtonElement>('.v-next')
  const tip = $('.v-tip')
  const tray = $('.v-r')
  const says = $('.v-c')
  const near = $('.v-o')
  const book = $('.v-bk')
  const endEl = $('.v-end')
  const live = $('.v-live')
  const tail = main.querySelector<SVGPathElement>('.v-tail path')!
  let room: Room | null = null
  let gone = false
  let s: S = begin()
  /** Every moment so far, to go back to. */
  let hist: S[] = []
  const again = kept && performance.now() - kept.at < 1500 ? kept : null
  if (again) ({ s, hist } = again)
  kept = null
  let typing = 0
  let hover = ''
  let token = 0
  /** Somebody is using the keyboard: the focus follows the scene. */
  let kb = false
  const wait = (ms: number, fn: () => void) => void ctx.later(fast ? Math.min(ms, 30) : reduced ? Math.min(ms, 250) : ms, fn)

  const air = loop('ventilacao', 0.12)
  const fire = loop('fogo', 0.07, { pan: 0.4 })
  ctx.onEnd(() => {
    gone = true
    kept = { s, hist, at: performance.now() }
    room?.end()
    clearInterval(typing)
    air.stop()
    fire.stop()
    quiet()
  })
  ctx.later(40, () => void cell($<HTMLCanvasElement>('.v canvas'), reduced).then((r) => {
    if (gone) return r?.end()
    room = r
    if (import.meta.env.DEV) (window as unknown as { __049: Room | null }).__049 = r // tools/check/jobs/r28-049-mao.cjs
    if (!r) v.classList.add('is-flat')
    else {
      r.onTap((d) => knock(d))
      pose(true)
      v.classList.add('is-in')
    }
    place()
    shine()
  }))

  // ---- what you hear
  const lute = (k: number, at = 0) => {
    const f = [146.8, 174.6, 196, 220, 261.6, 293.7][k % 6]
    note({ f, type: 'triangle', dur: 1.5, vol: 0.05, at, attack: 0.006 })
    note({ f: f * 2, dur: 0.7, vol: 0.016, at, attack: 0.004 })
  }
  const quill = () => {
    for (let k = 0; k < 7; k++) hush({ f: 3100 + Math.random() * 1600, to: 2200, q: 4, dur: 0.07 + Math.random() * 0.08, vol: 0.06, at: 0.15 + k * 0.17 + Math.random() * 0.05, pan: -0.3 })
    cap(x('a pen scratching on paper', 'uma pena riscando o papel'), -0.3)
  }
  const CUE: Record<Cue, () => void> = {
    hands: () => cap(x('the pen stops', 'a pena para')),
    still: () => cap(x('the pen stops', 'a pena para')),
    near: () => {
      sfx('cadeira', { vol: 0.4 })
      cap(x('his chair creaks, closer', 'a cadeira dele range, mais perto'))
    },
    breath: () => {
      for (let k = 0; k < 4; k++) hush({ f: 300, to: k % 2 ? 260 : 620, type: 'bandpass', q: 0.8, dur: 1, vol: 0.28, at: k * 1.05, attack: 0.4 })
      cap(x('heavy breathing inside the mask', 'respiração pesada dentro da máscara'))
    },
    glove: () => {
      note({ f: 61, dur: 3.4, vol: 0.12, attack: 0.8 })
      cap(x('a hand sliding over wood', 'uma mão deslizando na madeira'))
    },
  }
  /** One finger laid on the wood, or taken back into the hand. */
  const knock = (d: number) => {
    if (d > 0) {
      note({ f: 172, to: 96, type: 'triangle', dur: 0.12, vol: 0.2, attack: 0.002, pan: 0.25 })
      hush({ f: 1500, q: 1.4, dur: 0.05, vol: 0.2, pan: 0.25 })
    } else hush({ f: 620, to: 380, type: 'lowpass', dur: 0.22, vol: 0.14, pan: 0.25 })
  }
  const noise = (id: string) => {
    if (id === 'seat' || id === 'chair' || id === 'closer') {
      sfx('cadeira')
      hush({ f: 260, to: 160, type: 'lowpass', dur: 0.5, vol: 0.3 })
    } else if (id === 'bag') {
      sfx('tecido')
      if (s.bag === 3) {
        sfx('metal', { at: 0.5 })
        ;[523, 784, 1318].forEach((f, k) => note({ f, dur: 1.6, vol: 0.03, at: 0.5 + k * 0.02 }))
        cap(x('a long metal rod rings', 'uma vara de metal comprida ressoa'))
      } else sfx('copo', { at: 0.4, vol: 0.4 })
    } else if (id === 'lav') hush({ f: 700, to: 260, type: 'lowpass', dur: 1.6, vol: 0.2, attack: 0.6 })
    else if (id === 'button' || id === 'press') sfx('botao')
    else if (id === 'door') sfx('porta-metal')
    else if (id === 'book') sfx('livro')
    else if (id === 'hands' || id === 'none') hush({ f: 520, to: 340, type: 'lowpass', dur: 0.4, vol: 0.18 })
  }

  // ---- the picture follows the state, a little behind it: first the words, then the hand
  type Phase = 'act' | 'talk' | 'body' | 'hand' | 'turn' | 'over'
  /** What he shows right now. s already knows how this moment ends. */
  const shown = { f: s.f, mood: (s.cue ?? 'calm') as Pose['mood'], focus: 'all' as Pose['focus'], view: '' as Pose['view'] | '', door: 0 }
  const meal = () => s.at === 'bag' || (s.bag > 0 && (s.at === 'eat' || (s.at === 'ask1' && !!s.cue)))
  const pose = (now = false) => {
    if (!room) return
    const e = s.end
    const food = meal() || (e === 'early' && s.bag > 0)
    room.set({
      view: shown.view || (s.at === 'door' ? 'door' : s.at === 'signs' && !s.cue ? 'book' : s.far ? 'back' : 'seat'),
      mood: shown.mood, f: shown.f, focus: shown.focus, lav: s.lav, bag: s.bag, meal: food,
      ate: s.ate === 'none' ? '' : s.ate,
      book: !food && s.at !== 'signs',
      mine: s.did === 'hands' && shown.focus !== 'face' ? 'show' : (s.did === 'button' || s.did === 'press') && s.held ? 'button' : 'table',
      writes: s.at !== 'signs',
      door: shown.door,
      aside: v.classList.contains('has-sheet'),
    }, now)
    if (s.at !== 'signs') book.hidden = true
  }
  const spot = (id: string): [number, number] => room?.at(id) ?? FLAT_AT[id] ?? [0.5, 0.5]
  /** A name never hides behind the words of the moment: when something lies over it, it moves up to where it can be read. */
  const clear = (r: DOMRect) => {
    const over = [...(tray.hidden ? [] : [tip, ...says.children]), ...(said.hidden ? [] : [said])].map((e) => e.getBoundingClientRect()).filter((q) => q.height > 0)
    for (const b of near.querySelectorAll<HTMLElement>('button')) {
      if (b.classList.contains('is-quiet') && b.dataset.id !== hover) continue
      const t = b.firstElementChild as HTMLElement
      const q = t.getBoundingClientRect()
      const was = Number(t.dataset.up ?? 0)
      let top = Math.min(q.top + was, r.bottom - q.height - 6)
      for (let i = 0; i < 6; i++) {
        const o = over.find((k) => q.right > k.left - 4 && q.left < k.right + 4 && top + q.height > k.top - 4 && top < k.bottom + 4)
        if (!o) break
        top = o.top - q.height - 6
      }
      const up = Math.round(q.top + was - top)
      if (up === was) continue
      t.dataset.up = String(up)
      t.style.setProperty('--up', `${-up}px`)
    }
  }
  const place = () => {
    const r = v.getBoundingClientRect()
    const small = r.width < 900
    for (const b of near.querySelectorAll<HTMLElement>('button')) {
      const [a, c] = spot(b.dataset.id!)
      const w = b.offsetWidth / 2 + 3
      const X = Math.max(w, Math.min(r.width - w, a * r.width))
      const Y = Math.max(small ? 90 : 110, Math.min(r.height - b.offsetHeight / 2 - 8, c * r.height))
      b.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, -50%)`
    }
    clear(r)
    // his words come out of the beak
    if (said.hidden || said.classList.contains('is-wire') || s.at === 'signs') return void tail.setAttribute('d', '')
    const [bx, by] = spot('beak')
    const q = said.getBoundingClientRect()
    const X = bx * r.width
    const Y = by * r.height
    if (small) {
      const ty = q.top - r.top + 3
      const tx = Math.max(q.left - r.left + 24, Math.min(q.right - r.left - 50, X - 24))
      tail.setAttribute('d', Y < ty - 6 ? `M${X} ${Y + 4}Q${X + 4} ${(Y + ty) / 2} ${tx + 26} ${ty}H${tx}Q${X - 14} ${(Y + ty) / 2} ${X} ${Y + 4}Z` : '')
    } else {
      const tx = q.right - r.left - 3
      const ty = Math.max(q.top - r.top + 14, Math.min(q.bottom - r.top - 40, Y - 30))
      tail.setAttribute('d', X > tx + 20 && Y > q.top - r.top - 30 ? `M${X - 16} ${Y - 6}Q${(X + tx) / 2} ${Y - 14} ${tx} ${ty}V${ty + 24}Q${(X + tx) / 2} ${Y + 4} ${X - 16} ${Y - 6}Z` : '')
    }
  }
  let raf = 0
  const follow = () => {
    raf = requestAnimationFrame(follow)
    place()
  }
  if (!reduced) raf = requestAnimationFrame(follow)
  ctx.onEnd(() => cancelAnimationFrame(raf))
  const onSize = () => place()
  window.addEventListener('resize', onSize)
  ctx.onEnd(() => window.removeEventListener('resize', onSize))
  /** The outline goes to what is under the finger, to what lies there for you, or to what somebody has just named. */
  const shine = () => {
    const told = phase !== 'turn' ? '' : s.cue ? (s.hint === `h.${s.cue}` ? { hands: 'hands', near: 'chair', breath: s.lav ? 'lav' : 'chair', still: '', glove: s.held ? 'press' : 'button' }[s.cue] : '') : onTable(s).length === 1 ? onTable(s)[0] : ''
    room?.glow(hover || told || '')
    says.querySelectorAll<HTMLElement>('[data-id]').forEach((b) => b.classList.toggle('is-now', b.dataset.id === told))
  }

  // ---- one thing at a time. A move becomes a short list of steps, and only the last one gives you the table
  let phase: Phase = 'turn'
  interface Step { p: Phase; ms: number; go(): void }
  let steps: Step[] = []
  let stepAt = 0
  const after = (ms: number) => {
    clearTimeout(stepAt)
    stepAt = window.setTimeout(next, ms)
  }
  const next = () => {
    clearTimeout(stepAt)
    clearInterval(typing)
    token++
    const st = steps.shift()
    if (!st || gone) return
    phase = st.p
    v.dataset.phase = phase
    st.go()
    if (phase === 'turn' || phase === 'over') return
    if (fast) return next()
    if (Number.isFinite(st.ms)) after(reduced ? Math.min(st.ms, 700) : st.ms)
  }
  ctx.onEnd(() => clearTimeout(stepAt))
  /** A touch anywhere, or the button on the scroll: first all the words, then on. */
  const skip = () => {
    if (phase === 'turn' || phase === 'over' || !steps.length) return
    const left = said.querySelectorAll('.v-line b:not(.is-in)')
    if (phase === 'talk' && left.length) {
      clearInterval(typing)
      left.forEach((e) => e.classList.add('is-in'))
      return after(900 + line.textContent!.length * 34)
    }
    next()
  }
  const show = (o: Partial<typeof shown>) => {
    Object.assign(shown, o)
    pose()
    place()
    shine()
    // with less motion nothing follows the picture, so the scroll and its tail are measured once more when they have settled
    if (reduced) ctx.later(60, () => !gone && place())
  }
  const write = (keys: Key[]) => {
    const w = LINES[keys[0]].who
    said.hidden = false
    said.className = `v-said${w === 'd' ? '' : ' is-wire'}`
    who.textContent = w === 'd' ? '' : T[w === 'g' ? 'guard' : 'ham'][L]
    line.replaceChildren(...keys.flatMap((k) => LINES[k].t[L].split(/(?<=[.!?…])\s+/)).map((t) => {
      const e = document.createElement('span')
      e.append(...t.split(' ').map((q) => Object.assign(document.createElement('b'), { textContent: `${q} ` })))
      return e
    }))
    // folded, the scroll keeps only his last sentence, or two when it is very short
    const all = [...line.children] as HTMLElement[]
    for (let n = 0, i = all.length - 1; i >= 0 && n < 26; i--) {
      all[i].classList.add('is-last')
      n += all[i].textContent!.length
    }
  }
  /** What somebody says, alone on the stage: near his face, or on the strip of the intercom. */
  const speak = (keys: Key[]) => {
    write(keys)
    const d = LINES[keys[0]].who === 'd'
    const words = [...line.querySelectorAll('b')]
    if (!d) {
      hush({ f: 1900, q: 5, dur: 0.09, vol: 0.1 })
      cap(x('the intercom clicks', 'o interfone estala'))
    }
    const mine = token
    if (reduced || fast) words.forEach((e) => e.classList.add('is-in'))
    else {
      let k = 0
      typing = window.setInterval(() => {
        words[k++]?.classList.add('is-in')
        if (k >= words.length) clearInterval(typing)
      }, 55)
    }
    if (fast) return
    // time to read, when no voice sets the pace
    after(900 + words.length * (reduced ? 0 : 55) + line.textContent!.length * 34)
    void (async () => {
      let on = false
      for (const k of keys) {
        const l = await voice(`049.${k}`, { through: d ? 'dry' : 'pa' })
        if (mine !== token || gone) return
        if (!l.on) continue
        on = true
        clearTimeout(stepAt)
        await l.done
        if (mine !== token || gone) return
      }
      if (on) after(450)
    })()
  }
  const talk = (keys: Key[]): Step[] => {
    const out: Key[][] = []
    for (const k of keys) {
      const l = out[out.length - 1]
      if (l && LINES[l[0]].who === LINES[k].who) l.push(k)
      else out.push([k])
    }
    return out.map((g) => ({
      p: 'talk',
      ms: Infinity,
      go: () => {
        show({ focus: s.at !== 'door' && LINES[g[0]].who === 'd' ? 'face' : 'all' })
        speak(g)
        place()
        if (kb) nextB.focus({ preventScroll: true })
      },
    }))
  }
  const finger = (to: number, n = 1): Step => ({
    p: 'hand',
    ms: 1000 + n * 700,
    go: () => {
      said.hidden = true
      show({ focus: 'hand', f: to })
    },
  })

  // ---- words
  const bodyText = () => {
    const a = BODY[s.body === 'calm' && meal() ? 'wait' : s.body]?.[L] ?? ''
    return s.f || s.body === 'ease' ? `${a} ${OPEN[s.f][L]}` : a
  }
  const point = (b: HTMLElement, id: string) => {
    const on = () => {
      hover = id
      shine()
      place()
    }
    const off = () => {
      hover = ''
      shine()
    }
    b.addEventListener('pointerenter', on)
    b.addEventListener('pointerleave', off)
    b.addEventListener('focus', () => b.matches(':focus-visible') && on())
    b.addEventListener('blur', off)
  }
  const button = (k: 'say' | 'do', id: string, cls: string, html: string) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset[k === 'say' ? 'say' : 'id'] = id
    b.className = cls
    b.innerHTML = html
    b.addEventListener('click', () => move(k, id))
    if (k === 'do') point(b, id)
    return b
  }
  const giveHint = (k: Key) => {
    tip.className = 'v-tip is-ham'
    tip.innerHTML = `<b>${esc(T.ham[L])}</b> ${esc(LINES[k].t[L])}`
    tray.hidden = false
    void voice(`049.${k}`, { through: 'pa' })
  }
  /** Your turn: the light comes down, his words fold away, and the choice is in one place. */
  const turn = () => {
    show({ focus: s.at === 'door' ? 'all' : 'table', f: s.f, mood: s.cue ?? 'calm' })
    said.hidden = s.at === 'door' || s.at === 'signs' || said.classList.contains('is-wire') || !line.childElementCount
    said.classList.add('is-folded')
    line.querySelectorAll('b').forEach((e) => e.classList.add('is-in'))
    const hint = s.hint && s.at !== 'signs' ? s.hint : null
    const sees = s.cue || s.body === 'ease' ? bodyText() : ''
    const moves = atHand(s)
    tray.hidden = !moves.length && !hint
    tip.className = 'v-tip'
    tip.textContent = sees
    if (hint) giveHint(hint)
    says.dataset.acts = String(moves.filter((m) => m.k === 'do').length)
    says.replaceChildren(...moves.map((m) => (m.k === 'say' ? button('say', m.id, 'is-say', `<span>${esc(SAY[m.id][L])}</span>`) : button('do', m.id, 'is-do', `${glyph(m.id)}<span>${esc(THING[m.id][L])}</span>`))))
    const on = onTable(s)
    near.replaceChildren(...[...on, ...unlabelled(s)].map((id) => button('do', id, on.includes(id) ? '' : 'is-quiet', `<span>${esc(THING[id][L])}</span>`)))
    hover = ''
    v.classList.toggle('is-book', s.at === 'signs' && !s.end)
    if (s.at === 'signs') openBook()
    live.textContent = [sees || (s.f ? OPEN[s.f][L] : ''), hint ? `${T.ham[L]}: ${LINES[hint].t[L]}` : ''].join(' ')
    place()
    shine()
    const a = document.activeElement
    // with the keyboard the first choice is ready; with a finger or a mouse only the place is, and no ring is drawn
    const place0 = s.at === 'signs' ? book : moves.length ? tray : near
    if (!a || a === document.body || v.contains(a)) (kb ? place0.querySelector<HTMLElement>('button') : place0)?.focus({ preventScroll: true })
  }
  const stamp = () => {
    v.dataset.beat = s.at
    v.dataset.cue = s.cue ?? ''
    v.dataset.f = String(s.f)
    v.dataset.end = s.end ?? ''
  }
  /** Straight to your turn, with nothing told again: a moment that was kept, or another language. */
  const settle = () => {
    clearTimeout(stepAt)
    clearInterval(typing)
    token++
    steps = []
    phase = 'turn'
    v.dataset.phase = phase
    Object.assign(shown, { f: s.f, mood: s.cue ?? 'calm', view: '', door: 0 })
    stamp()
    const his = s.say.filter((k) => LINES[k].who === 'd')
    if (his.length) write(his)
    turn()
  }

  const move = (k: 'say' | 'do', id: string) => {
    if (phase !== 'turn' || s.end) return
    const old = s
    hist[s.turn] = s
    hist.length = s.turn + 1
    s = play(s, { k, id })
    stamp()
    noise(id)
    if (k === 'say') lute(s.turn)
    // the choice goes away before anything else happens
    near.replaceChildren()
    says.replaceChildren()
    tray.hidden = true
    v.classList.remove('is-book')
    live.textContent = s.say.map((q) => `${LINES[q].who === 'd' ? 'SCP-049' : T[LINES[q].who === 'g' ? 'guard' : 'ham'][L]}: ${LINES[q].t[L]}`).join(' ')
    steps = script(old, { k, id })
    next()
  }
  /** The order in which a move is told. */
  const script = (old: S, m: Move): Step[] => {
    const out: Step[] = []
    // 1. what you do
    if (m.k === 'do' && !['door', 'press', 'solve', 'shut'].includes(m.id)) out.push({ p: 'act', ms: m.id === 'bag' ? 1500 : m.id === 'seat' ? 1300 : 1100, go: () => {
      said.hidden = true
      show({ focus: m.id === 'hands' || m.id === 'button' ? 'mine' : ['chair', 'closer', 'seat'].includes(m.id) ? 'body' : 'table' })
    } })
    // 2. he takes a finger back
    if (s.f < old.f) out.push(finger(s.f, old.f - s.f))
    if (s.end) return [...out, ...ending(s.end, old)]
    out.push({ p: 'body', ms: 0, go: () => show({ mood: s.cue && s.cue === old.cue ? s.cue : 'calm' }) })
    const worse = s.f > old.f
    // 3. what he says; 4. what troubles him, first in his body and then in his hand
    if (worse && !s.cue) out.push(...talk(s.say.slice(0, 1)), finger(s.f), ...talk(s.say.slice(1)))
    else {
      out.push(...talk(s.at === 'signs' && s.hint ? [...s.say, s.hint] : s.say))
      if (s.cue) out.push({ p: 'body', ms: s.cue === old.cue ? 700 : 1300, go: () => {
        said.hidden = true
        if (s.cue !== old.cue) CUE[s.cue!]()
        show({ focus: 'body', mood: s.cue! })
      } })
      if (worse) out.push(finger(s.f, s.f - old.f))
    }
    // 5. your turn
    out.push({ p: 'turn', ms: Infinity, go: () => {
      if (!s.cue && !['signs', 'bag', 'eat'].includes(s.at)) {
        room?.ink(2)
        quill()
      }
      turn()
    } })
    return out
  }
  const ending = (e: End, old: S): Step[] => {
    setNote('pv049.ends', [...new Set([...getNote<End[]>('pv049.ends', []), e])])
    record('scp-049', (best('scp-049') ?? 0) + 1)
    v.classList.add('is-over')
    const last: Step = { p: 'over', ms: Infinity, go: () => sheet(e) }
    if (e === 'ill') return [...talk(s.say), { p: 'hand', ms: 5200, go: () => {
      said.hidden = true
      show({ focus: 'hand', mood: 'ill', f: 5 })
      note({ f: 61, dur: 5, vol: 0.13, attack: 1.4 })
      cap(x('one low note, and then nothing', 'uma nota grave, e depois nada'))
      const mine = token
      if (reduced || fast) return
      wait(2300, () => {
        const t0 = performance.now()
        const dim = () => {
          if (mine !== token || gone) return
          const k = Math.min(1, (performance.now() - t0) / 2400)
          room?.fade(k * 0.72)
          if (k < 1) ctx.later(16, dim)
        }
        dim()
      })
    } }, last]
    if (e === 'early') return [...talk(s.say), { p: 'act', ms: 1700, go: () => {
      said.hidden = true
      show({ view: 'out', focus: 'all', mood: 'wait', f: old.f })
    } }, last]
    if (e === 'guards') return [{ p: 'act', ms: 900, go: () => show({ focus: 'mine' }) }, { p: 'act', ms: 700, go: () => show({ focus: 'all', view: 'back', door: 1, mood: 'wait' }) }, ...talk(s.say), ...(old.f ? [finger(0, old.f)] : []), last]
    if (e === 'well') [0, 2, 4, 5].forEach((k, j) => lute(k, j * 0.24))
    else sfx('papel-grande')
    return [...(old.f ? [finger(0, old.f)] : []), ...talk(s.say), last]
  }
  /** Back to a moment that was kept: everything is as it was, and the choice is yours again. */
  const rewind = (n: number) => {
    if (!hist[n]) return
    s = hist[n]
    hist.length = n
    endEl.replaceChildren()
    endEl.hidden = true
    v.classList.remove('is-over', 'has-sheet')
    room?.fade(0)
    solvedN = false
    sfx('livro')
    settle()
  }

  // ---- the notebook
  let heard: string[] = []
  /** The skipped sign has been found; now, what it means. */
  let solvedN = false
  let misses = 0
  const openBook = () => {
    book.hidden = false
    book.innerHTML = `<div class="bk-p" role="group" aria-label="${esc(T.book[L])}">${ROWS.map((r, i) => `<div class="bk-r" role="group" aria-label="${esc(r.name[L])}" data-row="${i}"><button type="button" class="bk-d" data-read="${i}" aria-label="${esc(`${r.name[L]}: ${T.read[L]}`)}">${picSvg(r.pic)}<i>${esc(T.read[L])}</i></button>${r.signs.map((g, j) => `<button type="button" class="bk-s" data-sign="${g}" data-row="${i}" aria-label="${esc(SHAPE[g][L] + (j === r.signs.length - 1 ? `, ${T.last[L]}` : ''))}">${signSvg(g)}</button>`).join('')}<p class="bk-v">${heard.includes(r.id) ? esc(LINES[r.id].t[L]) : ''}</p></div>`).join('')}</div>
      <div class="bk-n" role="group" aria-label="${esc(T.slip[L])}"><p class="bk-q"></p><p class="bk-t" role="status"></p><div class="bk-m"></div><ul>${ASK.map((a, i) => `<li data-slot="${i}"><span class="bk-o"></span>${esc(a.slot[L])}</li>`).join('')}</ul><button type="button" class="bk-x">${esc(T.shut[L])}</button></div>`
    misses = 0
    solvedN = false
    slip(heard.length ? undefined : PENCIL.first)
  }
  const slip = (t?: Text) => {
    const step = s.solved
    book.classList.toggle('is-mean', solvedN)
    book.querySelector('.bk-q')!.textContent = (solvedN ? MEAN.q : ASK[Math.min(step, 2)].q)[L]
    if (t) book.querySelector('.bk-t')!.textContent = t[L]
    ASK.forEach((a, i) => {
      const got = i < step || (i === 2 && solvedN)
      const li = book.querySelector<HTMLElement>(`[data-slot="${i}"]`)!
      li.classList.toggle('is-got', got)
      li.querySelector('.bk-o')!.innerHTML = got ? signSvg(a.is) : ''
      if (got) book.querySelectorAll<HTMLElement>(`[data-sign="${a.is}"]`).forEach((b) => b.classList.add('is-got'))
    })
    const m = book.querySelector('.bk-m')!
    m.replaceChildren(...(solvedN ? MEAN.a : []).map((a) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = a.t[L]
      if (a.ok) b.dataset.ok = ''
      b.addEventListener('click', () => {
        if (!a.ok) return slip(a.no)
        slip(PENCIL.done)
        m.replaceChildren()
        ;[0, 2, 4].forEach((k, j) => lute(k, j * 0.2))
        sfx('caneta')
        book.querySelectorAll('button').forEach((q) => (q.disabled = true))
        wait(2600, () => s.at === 'signs' && move('do', 'solve'))
      })
      return b
    }))
  }
  const readRow = (i: number) => {
    const r = ROWS[i]
    if (!heard.includes(r.id)) heard.push(r.id)
    token++
    void voice(`049.${r.id}`, { through: 'dry' })
    live.textContent = `SCP-049: ${LINES[r.id].t[L]}`
    book.querySelectorAll('.bk-r').forEach((e, j) => {
      e.classList.toggle('is-read', i === j)
      if (i !== j) return
      e.classList.add('is-heard')
      e.querySelector('.bk-v')!.textContent = LINES[r.id].t[L]
    })
    help.ok()
  }
  book.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b || s.at !== 'signs') return
    if (b.classList.contains('bk-x')) return move('do', 'shut')
    if (b.dataset.read) return readRow(+b.dataset.read)
    if (!b.dataset.sign) return
    const row = +b.dataset.row!
    // the first touch on a line hears it; after that, touching a sign points at it
    if (!heard.includes(ROWS[row].id)) return readRow(row)
    if (solvedN) return readRow(row)
    const sign = b.dataset.sign as Sign
    const step = s.solved
    if (sign !== ASK[step].is) {
      misses++
      hush({ f: 1800, q: 2, dur: 0.12, vol: 0.08 })
      return slip(misses % 3 === 0 ? PENCIL.help[step] : wrong(step, sign, ROWS[row]))
    }
    misses = 0
    sfx('caneta')
    lute(step * 2)
    if (step < 2) s = { ...play(s, { k: 'do', id: 'solve' }), turn: s.turn }
    else solvedN = true
    slip(x(' ', ' '))
    if (solvedN) book.querySelector<HTMLElement>('.bk-m button')?.focus({ preventScroll: true })
  })

  // ---- the ways out
  const sheet = (e: End) => {
    said.hidden = true
    tray.hidden = true
    v.classList.add('has-sheet')
    if (e !== 'early') show({ view: '', focus: 'all' })
    else show({})
    const el = document.createElement('section')
    el.className = `en is-${e}`
    const go = (t: Text, n: number, k: string) => `<button type="button" data-to="${n}" class="${k}">${esc(t[L])}</button>`
    if (e === 'ill') {
      // one line for each doubt; two fingers that went together share a line
      const list: { k: string; at: number; n: number }[] = []
      s.why.forEach((w, i) => {
        const p = list[list.length - 1]
        if (p && p.k === w.k && p.at === w.at) p.n = i + 1
        else list.push({ ...w, n: i + 1 })
      })
      el.setAttribute('aria-label', T.illh[L])
      el.innerHTML = `<h2>${esc(T.illh[L])}</h2><p>${esc(T.illt[L])}</p><ol>${list.map((w, i) => `<li><button type="button" data-to="${w.at}" ${i === list.length - 1 ? 'class="is-last"' : ''}>${handSvg(w.n)}<span><b>${esc(WHY[w.k].did[L])}</b><i>${i === list.length - 1 ? `${esc(T.here[L])} ` : ''}${esc(WHY[w.k].saw[L])}</i></span></button></li>`).join('')}</ol><div class="en-b">${go(T.again, -1, 'is-plain')}</div>`
    } else {
      const got = Object.entries(FACTS).filter(([k]) => s.facts.includes(k))
      const not = Object.entries(FACTS).filter(([k]) => !s.facts.includes(k) && !(k === 'day' && e === 'well')).map(([, f]) => f.ask![L])
      const miss = not.length ? `${T.unasked[L]} ${not.join('; ')}.` : ''
      el.setAttribute('aria-label', LEFT[e].h[L])
      el.innerHTML = `<h2>${esc(LEFT[e].h[L])}</h2>${LEFT[e].t(s, L)}<div class="en-n"><p class="en-to">${esc(T.to[L])}</p><p>${esc((got.length ? T.learnt : T.none)[L])}</p>${got.length ? `<ul>${got.map(([, f]) => `<li>${esc(f.got[L])}</li>`).join('')}</ul>` : ''}${miss ? `<p class="en-m">${esc(miss)}</p>` : ''}<p>${esc(T.what[L])}</p></div><p class="en-f">${esc(T.after[L])}</p><div class="en-b">${go(T.back, s.turn - 1, '')}${go(T.again, -1, 'is-plain')}</div>`
    }
    el.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-to]')
      if (!b) return
      const n = +b.dataset.to!
      if (n >= 0) return rewind(n)
      hist = [begin()]
      rewind(0)
    })
    endEl.replaceChildren(el)
    endEl.hidden = false
    endEl.scrollTop = 0
    sfx('papel')
    hush({ f: 900, to: 400, type: 'lowpass', dur: 0.5, vol: 0.2 })
    v.dataset.sheet = e
    focusEnd(el)
  }

  // ---- somebody does not know what to do: Doctor Hamm says it again
  const help = stuck(() => {
    if (s.at === 'door') return giveHint('h.sit')
    if (s.at === 'signs') return slip(solvedN ? PENCIL.help[3] : heard.length < 3 ? PENCIL.first : PENCIL.help[s.solved])
    if (s.cue) {
      s = { ...s, hint: `h.${s.cue}` as Key }
      giveHint(s.hint!)
      shine()
    }
  }, { times: 9, after: 25, when: () => !s.end && phase === 'turn' })
  ctx.onEnd(help.stop)

  v.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const r = v.getBoundingClientRect()
    room?.look(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  })
  v.addEventListener('pointerdown', () => (kb = false))
  v.addEventListener('keydown', () => (kb = true), true)
  v.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button, a')
    if (b && b !== nextB) return
    skip()
  })
  // the folded scroll opens again when it is touched
  said.addEventListener('click', () => phase === 'turn' && said.classList.toggle('is-folded'))
  stamp()
  said.hidden = true
  tray.hidden = true
  if (again) {
    if (s.end) {
      v.classList.add('is-over')
      sheet(s.end)
    } else settle()
  } else void ctx.entered.then(() => !gone && wait(400, () => {
    if (s.turn) return
    steps = [...talk(s.say), { p: 'turn', ms: Infinity, go: turn }]
    next()
  }))
}

/** A small drawing for each thing you can do. */
const GLYPH: Record<string, string> = {
  hands: 'M9 29V21L5 16Q4 13 7 13L10 16V6Q11 4 12.500 6V13V4.500Q14 2.500 15.500 4.500V13V6Q17 4 18.500 6V14V9Q20 7.500 21 9.500V20Q20 24 18 26V29',
  chair: 'M10 3V29M10 16H23V29M10 6H13M10 11H13M23 16V20H10M27 8H31M27 8L29 6M27 8L29 10',
  lav: 'M16 30Q15 20 16 12M11 29Q13 20 9 12M21 29Q18 20 23 12M16 4V12M14 6L18 8M14 9L18 11M9 5V12M7 7L11 9M23 5V12M21 7L25 9',
  button: 'M5 24H27V29H5ZM9 24Q9 15 16 15Q23 15 23 24M16 3V10M13 7L16 10L19 7',
  press: 'M5 24H27V29H5ZM9 24Q9 20 16 20Q23 20 23 24M16 3V16M12 12L16 16L20 12',
  door: 'M8 29V4H22V29M4 29H28M18 17V19M25 12H31M28.500 9.500L31 12L28.500 14.500',
}
const glyph = (id: string) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${GLYPH[id] ?? ''}"/></svg>`

/** Without WebGL: his silhouette, cut in one piece. */
const FLAT = `<svg class="v-flat" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#efbf69" d="M0 0h600v600H0z"/><path fill="#8d9a97" d="M470 60h110v300H470z"/><path fill="#ffe39a" d="M500 110h50v32h-50z"/><path fill="#c98a45" d="M0 350h600v250H0z"/><path fill="#2b2638" d="M150 360c-6-120 30-170 84-190-8-80 14-130 66-130s76 50 68 130c56 20 92 70 84 190z"/><path fill="#fbf0cf" d="M262 130c0-36 16-52 40-52s42 18 42 54c0 20 26 42 40 88-34-12-62-32-76-42-26 2-46-16-46-48z"/><circle cx="284" cy="126" r="11" fill="#1c1322"/><circle cx="324" cy="124" r="11" fill="#1c1322"/><path fill="#f7eac5" d="M160 340h120l12 34H146z"/></svg>`

const body = (L: Lang) => `<section class="v" aria-labelledby="v-h" data-beat="door">
    <canvas role="img" aria-label="${esc(T.pic[L])}"></canvas>${FLAT}
    <svg class="v-tail" aria-hidden="true"><path/></svg>
    <h1 id="v-h">SCP-049</h1>
    <div class="v-said" hidden><p class="v-who" aria-hidden="true"></p><p class="v-line" aria-hidden="true"></p><button type="button" class="v-next" aria-label="${esc(T.next[L])}"><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 3L14 10L6 17Z" fill="currentColor"/></svg></button></div>
    <p class="v-live sr-only" role="status"></p>
    <div class="v-r" tabindex="-1" role="group" aria-label="${esc(T.say[L])}" hidden><p class="v-tip"></p><div class="v-c"></div></div>
    <div class="v-bk" tabindex="-1" hidden></div>
    <div class="v-o" tabindex="-1" role="group" aria-label="${esc(T.things[L])}"></div>
    <div class="v-end" hidden></div>
  </section>`

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '049',
    trial: true,
    body,
    mount,
    scene: (c, out) => {
      // a low viol and a fifth above it, far away
      const mk = (f: number, g0: number, det = 0) => {
        const o = c.createOscillator()
        const lp = c.createBiquadFilter()
        const g = c.createGain()
        o.type = 'sawtooth'
        o.frequency.value = f
        o.detune.value = det
        lp.type = 'lowpass'
        lp.frequency.value = 240
        g.gain.value = g0
        o.connect(lp).connect(g).connect(out)
        o.start()
        return o
      }
      const a = mk(73.4, 0.045)
      const b = mk(110, 0.024, 4)
      const slow = c.createOscillator()
      const sg = c.createGain()
      slow.frequency.value = 0.11
      sg.gain.value = 5
      slow.connect(sg)
      sg.connect(a.detune)
      sg.connect(b.detune)
      slow.start()
      const pop = window.setInterval(() => Math.random() < 0.4 && hush({ f: 2600 + Math.random() * 1400, q: 6, dur: 0.03, vol: 0.04, pan: 0.4 }), 1100)
      return { nodes: [a, b, slow], end: () => clearInterval(pop) }
    },
    file: {
      about: [
        x('A figure about 1.9 m tall that looks like a plague doctor from the Middle Ages. The robe and the gloves are a thick hide that grew on the body, and the mask is a kind of chitin that comes out of the bones of the face.', 'Uma figura de 1,9 m com cara de médico da peste da Idade Média. O manto e as luvas são um couro grosso que cresceu no corpo, e a máscara é um tipo de quitina que sai dos ossos do rosto.'),
        x('He was found in Montauban, in the south of France. He speaks politely, in several languages, and carries a black bag from which he takes things larger than the bag. He does not need to eat, but he once asked for crackers, salted pork and hard cheese.', 'Foi encontrado em Montauban, no sul da França. Fala com educação, em várias línguas, e carrega uma bolsa preta de onde tira coisas maiores que ela. Não precisa comer, mas já pediu bolachas, porco salgado e queijo curado.'),
        x('He senses in some people what he calls the Pestilence, and has never explained it. His touch stops a body for good. Then he operates, and often it moves again with nobody inside. He calls that a cure. His notebooks are in a language nobody has deciphered.', 'Ele percebe em algumas pessoas o que chama de Pestilência, e nunca explicou o que é. O toque dele para um corpo de vez. Depois ele opera, e muitas vezes o corpo se mexe outra vez, sem ninguém dentro. Ele chama isso de cura. Os cadernos estão numa língua que ninguém decifrou.'),
      ],
      contain: [
        x('A cell for humanoids at Site-19. To be moved he is sedated and put in a harness, with at least two armed guards. Lavender calms him.', 'Uma cela para humanoides no Site-19. Para sair, ele é sedado e preso num arnês, com pelo menos dois guardas armados. Lavanda acalma ele.'),
        x('On 16 April 2017 he asked Doctor Raymond Hamm, who had interviewed him for months, if he was feeling well, and killed him. Since then he may not meet staff or receive bodies to study.', 'Em 16 de abril de 2017 ele perguntou ao doutor Raymond Hamm, que o entrevistava havia meses, se ele estava se sentindo bem, e o matou. Desde então não pode encontrar funcionários nem receber corpos para estudar.'),
      ],
    },
    ours: x('This visit, set a few weeks before that April, is an SCPVerse creation: the dinner, everything he says here, the signs in the notebook, the goat’s three days and the endings. In the article nobody has read his journal, but the ox did take eight days, and the orangutan did not get up the fifth time. That he counts his doubts on his fingers is ours too: the gloves are his own skin and never come off, so here the hand opens instead.', 'Esta visita, algumas semanas antes daquele abril, é criação do SCPVerse: o jantar, tudo o que ele diz aqui, os sinais do caderno, os três dias da cabra e os finais. No artigo, ninguém leu o diário dele, mas o boi levou mesmo oito dias, e o orangotango não se levantou na quinta vez. Contar as dúvidas nos dedos também é nosso: as luvas são a pele dele e nunca saem, então aqui é a mão que se abre.'),
  })
}
