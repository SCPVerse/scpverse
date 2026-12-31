// S25/J5/J6/P26. Dispatch room (/dispatch): the phone rings, you ask questions, you plug the line into one of the
// twelve task forces on duty and see the van arrive. Two calls of the night are long: each question opens others, you
// tell the person what to do until the team gets there, and later the same person rings again. A wrong plug gets that team calling back, and a team that has
// been sent is out for the next two calls. From the third call on, two lines ring at once. The lamp over the plates
// can be switched off, for whoever knows the teams by heart. The night ends in the logbook.
import { work } from '../../ui/together'
import './dispatch.css'
import './dispatch-more.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { room, put, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { calls, MTF_PAGE, ON_DUTY, PER, plan, teams, type Call, type Team } from '../../data/dispatch'
import { WHY } from '../../data/dispatch-why'
import { ASK, deep, linesOf, placeOf, type Ask, type Deep, type Tell } from '../../data/dispatch-asks'
import { scene } from './scene'
import { hush, note, scratchSound, telexTick } from '../../audio/sound'
import { hasSfx, sfx, voice, type Line } from '../../audio/samples'

/** How many later calls a team misses after it is sent. */
const OUT = 2
const WAIT = { easy: 55, hard: 30 }
const T = {
  en: { h: 'Dispatch room', start: 'Answer the phone', lamp: 'Work without the labels', lampOn: 'Light the labels', n: 'Call {n} of {m}', before: 'Before you hang up, tell them what to do until the team gets there.', told: 'I told them: “{x}.”', mean: 'Until the team gets there, tell them:', again2: 'The phone, again', bye: 'Say good night', asks: 'What do you ask?', all: 'That is all they said. Who goes?', plug: 'Drag the plug to a team, or press the team', board: 'Task forces on duty', sent: '{t} is on the way', rep: 'Report from the street', clue: 'The clue:', back2: 'They called back', was: 'It was a case for {t}: {d}.', wasOut: 'It was a case for {t}, who were still out on your last call.', next: 'Answer the next one', back: 'Back to the other line', fin: 'Close the logbook', made: 'The teams are from the wiki; the calls are SCPVerse creations.', kept: 'I kept your chair and did not touch the board.', late: 'All six calls are done. Somebody is still going to ring back.',
    end: ['Not one right team. You have a talent, we just do not know for what.', 'One went to the right people. You sent that one very well.', 'Two worked out. The others make good stories.', 'Half the city is fine.', 'They are going to give you the night shift for good.', 'We do not talk about the other one.', 'The phone is going to be disappointed.'], again: 'Work one more night', src: 'Task force list, SCP Wiki', out: ['Out, back after 1 call', 'Out, back after {n} calls'], lines: 'Two lines are ringing', line: 'Line {n}', waits: ['on hold', 'tapping the receiver', 'about to hang up'], gone: 'The other line hung up.', card: 'My night in the dispatch room', rings: '[phone ringing]',
    book: 'Logbook, night of {d}', ok: 'I sent {a}. Sorted.', no: 'I sent {a}. It was one for {b}.', lost: 'They hung up before I got back to them.', dark: 'Worked all night with the label lamp off.', shut: 'Logbook closed', boss: 'Seen by the supervisor', keep: 'Tear out this page',
    tips: { read: 'The plate under each socket says what that team deals with.', dark: 'If you cannot tell them apart, light the lamp over the plates.', out: 'Whoever deals with this is still out. Answer the other line first.', more: 'If in doubt, ask something else.' } },
  'pt-BR': { h: 'Sala de despacho', start: 'Atender o telefone', lamp: 'Trabalhar sem as etiquetas', lampOn: 'Acender as etiquetas', n: 'Chamada {n} de {m}', before: 'Antes de desligar, diga o que a pessoa deve fazer até a equipe chegar.', told: 'Pedi: “{x}.”', mean: 'Até a equipe chegar, você pede:', again2: 'O telefone, de novo', bye: 'Desejar boa noite', asks: 'O que você pergunta?', all: 'Foi tudo o que disseram. Quem vai?', plug: 'Arraste o plugue até uma equipe, ou aperte a equipe', board: 'Forças-tarefa de plantão', sent: '{t} a caminho', rep: 'Notícia da rua', clue: 'A pista:', back2: 'Ligaram de volta', was: 'Era caso para {t}: {d}.', wasOut: 'Era caso para {t}, que ainda estava na rua por causa de outra chamada.', next: 'Atender a próxima', back: 'Voltar para a outra linha', fin: 'Fechar o livro', made: 'As equipes são da wiki; as chamadas são criação do SCPVerse.', kept: 'Guardei a sua cadeira e não mexi na mesa.', late: 'As seis chamadas acabaram. Ainda falta gente ligar de volta.',
    end: ['Nenhuma equipe certa. Você tem um dom, só não sabemos qual.', 'Uma foi para quem devia. Essa foi muito bem mandada.', 'Duas deram certo. As outras rendem boas histórias.', 'Metade da cidade passa bem.', 'Vão deixar você na madrugada para sempre.', 'Da outra a gente não fala.', 'O telefone vai ficar decepcionado.'], again: 'Atender mais uma noite', src: 'Lista de forças-tarefa, SCP Wiki', out: ['Na rua, volta depois de 1 chamada', 'Na rua, volta depois de {n} chamadas'], lines: 'Duas linhas tocando', line: 'Linha {n}', waits: ['na espera', 'batucando no fone', 'quase desligando'], gone: 'A outra linha desligou.', card: 'Minha noite na sala de despacho', rings: '[telefone tocando]',
    book: 'Livro do plantão, noite de {d}', ok: 'Mandei {a}. Resolvido.', no: 'Mandei {a}. Era para {b}.', lost: 'Desligou antes de eu voltar para a linha.', dark: 'Noite inteira com a lâmpada das etiquetas apagada.', shut: 'Livro fechado', boss: 'Visto da supervisão', keep: 'Arrancar esta página',
    tips: { read: 'A plaquinha embaixo de cada tomada diz do que aquela equipe cuida.', dark: 'Se não dá para saber quem é quem, acenda a lâmpada das etiquetas.', out: 'Quem cuida disso ainda está na rua. Atenda a outra linha antes.', more: 'Na dúvida, pergunte mais alguma coisa.' } },
}
const HERE = [
  tr('Answer the phone, listen, and send the team that deals with that kind of thing.', 'Atenda o telefone, escute e mande a equipe que cuida desse tipo de coisa.'),
  tr('Touch a question to ask it. Then press a team, or drag the plug to it.', 'Toque numa pergunta para fazer. Depois aperte uma equipe, ou arraste o plugue até ela.'),
  tr('In the longer calls, each question opens others, and you tell the person what to do while they wait. It comes back to you before the night is over.', 'Nas chamadas mais longas, cada pergunta abre outras, e você diz o que a pessoa deve fazer enquanto espera. Isso volta para você antes de a noite acabar.'),
  tr('The plate says what each team does. A team you send is out for the next two calls.', 'A plaquinha diz o que cada equipe faz. A equipe que você manda fica fora pelas duas chamadas seguintes.'),
  tr('Later, two lines ring together. Swap between them. If you need a team that is out, solve the other line first. Whoever waits too long hangs up.', 'Mais tarde, duas linhas tocam juntas. Troque entre elas. Se precisar de uma equipe que está na rua, resolva a outra linha antes. Quem espera demais desliga.'),
  tr('The lamp over the plates can be switched off if you know the teams by heart. Then nobody waits long on the line.', 'A lâmpada das etiquetas pode ser apagada, se você conhece as equipes de cor. Aí ninguém espera muito na linha.'),
  tr('In calm mode nobody hangs up. While this panel is open, nobody does either.', 'No modo calmo ninguém desliga. Com este painel aberto, também não.'),
]
const PHONE = `<svg viewBox="0 0 260 190" aria-hidden="true"><ellipse cx="130" cy="176" rx="112" ry="10" fill="#232a12"/><path d="M62 74h136l34 92a8 8 0 0 1-8 10H36a8 8 0 0 1-8-10z" fill="#b01d14"/><path d="M62 74h136l6 16H56z" fill="#e2493c"/><circle cx="130" cy="128" r="36" fill="#7d120c"/><circle cx="130" cy="128" r="30" fill="#f5eed3"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${(130 + Math.cos(i * 0.58 - 2.4) * 21).toFixed(1)}" cy="${(128 + Math.sin(i * 0.58 - 2.4) * 21).toFixed(1)}" r="4.6" fill="#7d120c"/>`).join('')}<circle cx="130" cy="128" r="9" fill="#b01d14"/><g class="hs"><path d="M22 62c0-34 48-50 108-50s108 16 108 50c0 12-6 18-18 18h-24c-9 0-14-6-14-14V56c-32-8-72-8-104 0v10c0 8-5 14-14 14H40C28 80 22 74 22 62z" fill="#d2281e"/><path d="M34 50C48 30 88 22 130 22s82 8 96 28" fill="none" stroke="#ff8d7e" stroke-width="5" stroke-linecap="round"/></g></svg>`
/** The settings panel is open: nobody loses patience while you read. */
const reading = () => !!document.querySelector('.mn-p:not([hidden])')
const plate = (x: Team) => `${x.code}, ${x.nick}`
const teamOf = (id: string) => teams.find((k) => k.id === id)!
/** said: what is on the page, with the number of its recording. asks, pair, tells: the questions open now (which of the
 *  two are left in a short call; the two of this step, or what to tell them, in a long one). tell: what you told them.
 *  wait: the team chosen before telling them anything; held: that choice came back from the browser, and stays. Nothing
 *  here is in one language: the night outlives a change of it. */
interface Said { q?: Text; a: Text; n: number }
interface Slot { c: Call; said: Said[]; asks: number[]; pair: [Ask, Ask] | null; tells: boolean; tell: number; wait: string; held: boolean; heard: boolean; left: number; max: number; done: boolean }
interface Log { c: Call; got: string; tell?: number; wasOut?: boolean }
interface Back { id: string; from: Text; at: number; key: string; text: Text }
const isDeep = (c: Call): c is Deep => 'tell' in c
/** The night under way, as the browser keeps it: ids and numbers only, the words come from the data. `hand`: the calls
 *  on the lines, and whether each is dealt with. `wait`: the team chosen on a long call, what was told and the lines
 *  heard. `shut`: when its book was opened, for a night that is over. */
const NIGHT = 'dispatch.night'
interface Night { hard: boolean; dark: boolean; duty: string[]; queue: string[]; hand: [string, boolean][]; log: { id: string; got: string; tell: number; wasOut: boolean }[]; out: [string, number][]; backs: string[]; wait?: [string, number, number[]]; shut?: number }
/** For how long the book of a night that is over still waits on the table. */
const BOOK = 12 * 3600e3
const callOf = (id: string): Call => [...calls, ...deep].find((c) => c.id === id)!
/** A line already heard on a long call, found again by its number. */
const saidOf = (c: Deep, n: number): Said => {
  const a = linesOf(c)[n - 1]
  return { q: [...c.ask.flatMap((x) => [x, ...(x.then ?? [])]), ...c.tell].find((x) => x.a === a)?.q, a, n }
}
/** What was kept, if it still adds up to one night: six calls that exist, none twice, their teams on duty. */
function recall(): Night | null {
  try {
    const n = getNote<Night | null>(NIGHT, null)
    if (!n) return null
    const on = (id: string) => n.duty.includes(id)
    const ids = [...n.queue, ...n.hand.filter(([, done]) => !done).map(([id]) => id), ...n.log.map((x) => x.id)]
    const whole = n.duty.length === ON_DUTY && new Set(n.duty).size === ON_DUTY && n.duty.every((id) => teams.some((x) => x.id === id))
      && ids.length === PER && new Set(ids).size === PER && ids.every((id) => on(callOf(id).ok))
      && n.hand.length <= 2 && n.hand.every(([id, done]) => !done || n.log.some((x) => x.id === id))
      && n.log.every((x) => (x.got === '' || on(x.got)) && [-1, 0, 1].includes(x.tell))
      && n.out.every(([id, left]) => on(id) && left >= 1 && left <= OUT)
      && n.backs.every((id) => n.log.some((x) => x.id === id && x.got && x.tell >= 0 && isDeep(callOf(id))))
      && (!n.wait || (on(n.wait[0]) && !n.out.some(([id]) => id === n.wait![0]) && [-1, 0, 1].includes(n.wait[1]) && n.hand.some(([id, done]) => {
        const c = callOf(id)
        return !done && isDeep(c) && n.wait![2].every((k) => linesOf(c)[k - 1])
      })))
    return whole && (!n.shut || (n.log.length === PER && !n.backs.length && Date.now() - n.shut < BOOK)) ? n : null
  } catch {
    return null // not a night, or one of an older shape: another one is dealt
  }
}

export function dispatchView(): View {
  setHere(...HERE)
  // ---- the night, kept here so that changing the language in the middle of it only changes the words, and in the
  // browser so that leaving the room does not lose it
  let hard = false
  /** The lamp was off from the first call to the last. */
  let dark = false
  let duty: Team[] = []
  let queue: Call[] = []
  let slots: Slot[] = []
  let cur = 0
  let log: Log[] = []
  const out = new Map<string, number>()
  /** Whoever you gave advice to rings again, two calls later or before the book is closed. */
  let backs: Back[] = []
  /** What is on the table: nothing yet, a call, a plug on its way to a team, the report, somebody ringing back, the book. */
  let at_: 'hi' | 'call' | 'sent' | 'slip' | 'back' | 'book' = 'hi'
  /** When the book was opened. */
  let shut = 0
  let sent = ''
  let again: Back | null = null
  /** Whoever was given advice after the call in this line of the log. */
  const backOf = ({ c, got, tell }: Log, at: number): Back => {
    const ok = got === c.ok
    const d = c as Deep
    return { id: c.id, from: c.from, at, key: `${c.id}.${ok ? 10 + tell! : 12}`, text: ok ? d.tell[tell!].back : d.cross }
  }
  const slotOf = (c: Call, done = false): Slot => ({ c, said: [], asks: [], pair: null, tells: false, tell: -1, wait: '', held: false, heard: false, left: hard ? WAIT.hard : WAIT.easy, max: hard ? WAIT.hard : WAIT.easy, done })
  /** Six calls and the twelve teams of a night that has not started: the board seen before the phone is answered. */
  const newNight = () => {
    const only = import.meta.env.DEV ? new URLSearchParams(location.search).get('call') : null
    const p = plan(getNote<string[]>('dispatch.heard', []), only ?? undefined)
    queue = p.list
    duty = p.duty
    out.clear()
    log = []
    backs = []
    slots = []
  }
  /** A team chosen and the report not yet in: it is kept, or reloading would be a second choice. */
  const waiting = (): Pick<Night, 'wait'> => {
    const s = slots.find((x) => !x.done && x.wait)
    return s ? { wait: [s.wait, s.tell, s.said.map((x) => x.n)] } : {}
  }
  /** Written down at each step that counts, the book included: it is still on the table for whoever comes back. */
  const keep = () => setNote(NIGHT, {
    ...waiting(),
    hard, dark, duty: duty.map((x) => x.id), queue: queue.map((c) => c.id), hand: slots.map((s) => [s.c.id, s.done]),
    log: log.map((x) => ({ id: x.c.id, got: x.got, tell: x.tell ?? -1, wasOut: !!x.wasOut })), out: [...out],
    backs: [...(at_ === 'back' && again ? [again] : []), ...backs].map((b) => b.id),
    ...(at_ === 'book' ? { shut } : {}),
  } satisfies Night)
  const kept = recall()
  if (kept) {
    hard = !!kept.hard
    dark = !!kept.dark
    duty = kept.duty.map(teamOf)
    queue = kept.queue.map(callOf)
    slots = kept.hand.map(([id, done]) => slotOf(callOf(id), done))
    if (kept.wait) {
      const [team, tell, said] = kept.wait
      const s = slots.find((x) => !x.done)!
      Object.assign(s, { wait: team, held: true, heard: true, tell, tells: tell < 0, said: said.map((n) => saidOf(s.c as Deep, n)) })
    }
    log = kept.log.map((x) => ({ c: callOf(x.id), got: x.got, tell: x.tell, wasOut: x.wasOut }))
    kept.out.forEach(([id, left]) => out.set(id, left))
    backs = kept.backs.map((id) => {
      const k = log.findIndex((x) => x.c.id === id)
      return backOf(log[k], k + 1)
    })
    if (kept.shut) {
      at_ = 'book'
      shut = kept.shut
    }
  } else {
    newNight()
    keep()
  }
  return room('dp', tr('Dispatch room', 'Sala de despacho'), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const small = matchMedia('(max-width: 900px)')
    main.innerHTML = `<div class="dp-c"><div class="dp-h"><h1>${t.h}</h1><p class="dp-n sr-only" role="status"></p></div>
        <div class="line"></div></div>
      <section class="dp-b" aria-label="${t.board}"></section>
      <svg class="cord" aria-hidden="true"><path class="sh"/><path class="cb"/><path class="hl"/></svg>
      <button type="button" class="plug" aria-label="${t.plug}" tabindex="-1" hidden><svg viewBox="0 0 30 84" aria-hidden="true"><rect x="11" y="0" width="8" height="24" rx="4" fill="#ecc566"/><rect x="11" y="12" width="8" height="3" fill="#2c331c"/><rect x="5" y="22" width="20" height="44" rx="5" fill="#d2281e"/><path d="M8 32H22M8 40H22M8 48H22" stroke="#7d120c" stroke-width="3"/><rect x="10" y="64" width="10" height="20" rx="4" fill="#7d120c"/></svg></button>`
    const $ = <E extends Element>(q: string) => main.querySelector<E>(q)!
    const line = $<HTMLElement>('.line')
    const board = $<HTMLElement>('.dp-b')
    const count = $<HTMLElement>('.dp-n')
    // six lamps on the panel, one for each call of the night
    const row = document.createElement('ol')
    row.className = 'lamps'
    row.setAttribute('aria-hidden', 'true')
    row.innerHTML = '<li></li>'.repeat(PER)
    const lamps = [...row.children] as HTMLElement[]
    const plug = $<HTMLButtonElement>('.plug')
    const paths = [...main.querySelectorAll<SVGPathElement>('.cord path')]
    const tip = { x: 0, y: 0 }
    let socks: HTMLButtonElement[] = []
    let open = false
    let typing = 0
    let ring = 0
    let tw: gsap.core.Tween | null = null
    let into: HTMLElement | null = null
    /** Somebody who sat here before left notes about the job. */
    const help = stuck(() => {
      const ask = line.querySelector('.ask')
      if (!ask) return
      const s = slot()
      const x = (out.get(s.c.ok) ?? 0) > 0 && other() >= 0 ? t.tips.out : hard ? t.tips.dark : s.said.length < 2 ? t.tips.more : t.tips.read
      line.querySelector('.nt')?.remove()
      ask.insertAdjacentHTML('afterend', `<p class="nt" role="status">${x}</p>`)
      relay()
    }, { after: 25, times: 6, when: () => open && line.querySelectorAll('.w:not(.on)').length === 0 })
    end(help.stop)

    // ---- the cord: from the jack under the call to the tip of the plug (wide screens only)
    const at = (el: Element, fx: number, fy: number) => {
      const a = el.getBoundingClientRect()
      const b = main.getBoundingClientRect()
      return { x: a.left - b.left + a.width * fx, y: a.top - b.top + a.height * fy }
    }
    const draw = () => {
      const jack = line.querySelector('.jack')
      if (small.matches) plug.hidden = true
      const on = !!jack && !plug.hidden
      paths.forEach((p) => p.toggleAttribute('hidden', !on))
      if (!on) return
      const a = at(jack, 0.5, 0.5)
      const e = { x: tip.x, y: tip.y + 80 }
      const d = Math.hypot(e.x - a.x, e.y - a.y)
      const sag = 56 + Math.min(d, 520) * 0.32
      const p = `M${a.x} ${a.y}C${a.x + (e.x - a.x) * 0.1} ${a.y + sag} ${e.x} ${e.y + sag} ${e.x} ${e.y}`
      paths.forEach((x) => x.setAttribute('d', p))
      plug.style.transform = `translate(${tip.x - 15}px, ${tip.y}px)`
    }
    const rest = () => {
      const r = line.querySelector('.rest')
      if (!r) return
      const p = at(r, 0.5, 0)
      tip.x = p.x
      tip.y = p.y
      draw()
    }
    const relay = () => {
      if (plug.hidden) return draw()
      if (into) {
        const p = at(into.querySelector('i')!, 0.5, 0.5)
        tip.x = p.x
        tip.y = p.y - 4
        draw()
      } else rest()
    }
    const ro = new ResizeObserver(relay)
    ro.observe(main)
    addEventListener('scroll', relay, { passive: true })
    end(() => { ro.disconnect(); removeEventListener('scroll', relay); clearInterval(typing); clearTimeout(ring); clearInterval(hold); tw?.kill(); hangUp() })

    let talk: Line | null = null
    let turn = 0
    const hangUp = () => { turn++; talk?.stop(); talk = null }
    const bell = () => { if (hasSfx('telefone')) sfx('telefone', { vol: 0.7 }); cap(tr(T.en.rings, T['pt-BR'].rings), -0.4); if (!hasSfx('telefone')) for (let k = 0; k < 7; k++) note({ f: k % 2 ? 1180 : 940, type: 'triangle', dur: 0.07, vol: 0.07, at: k * 0.06 }) }

    /** Write a sentence out, at the pace of the recording when there is one. */
    const say = (el: HTMLElement, s: string, key: string, done: () => void) => {
      clearInterval(typing)
      hangUp()
      const mine = turn
      const words = s.split(' ')
      el.innerHTML = calm ? esc(s) : words.map((w) => `<span class="w">${esc(w)}</span>`).join(' ')
      const ws = [...el.querySelectorAll<HTMLElement>('.w')]
      const read = (step: number) => {
        let k = 0
        clearInterval(typing)
        typing = window.setInterval(() => {
          ws[k]?.classList.add('on')
          if (++k >= ws.length) { clearInterval(typing); done() }
        }, step)
      }
      void voice(`dispatch.${key}`, { through: 'phone' }).then((l) => {
        if (mine !== turn || !main.isConnected) return l.stop()
        if (l.on) talk = l
        if (calm) return done()
        read(l.on ? Math.max(40, (l.seconds * 1000) / words.length) : 75)
      })
    }
    const skip = () => line.querySelectorAll('.w').forEach((w) => w.classList.add('on'))

    // ---- the board
    const deal = () => {
      board.innerHTML = `<div class="sw"><button type="button"><i aria-hidden="true"></i><span></span></button></div>` + duty.map((x) => `<button type="button" class="so" data-t="${x.id}" disabled><i aria-hidden="true"></i><span class="lb"><b>${x.nick}</b><small>${x.code}</small><span class="do"${hard ? ' hidden' : ''}>${esc(x.does[L])}</span><span class="ou" hidden></span></span></button>`).join('')
      socks = [...board.querySelectorAll<HTMLButtonElement>('.so')]
      socks.forEach((s) => s.addEventListener('click', () => send(s)))
      board.querySelector('.sw')!.prepend(row)
      board.querySelector('.sw button')!.addEventListener('click', () => {
        hard = !hard
        if (!hard) dark = false
        note({ f: hard ? 300 : 460, to: hard ? 120 : 520, type: 'square', dur: 0.06, vol: 0.07 })
        lamp()
        plates()
        relay()
        keep()
      })
      lamp()
    }
    const sock = (id: string) => socks.find((x) => x.dataset.t === id)!
    /** The lamp over the plates: off, they are only names. */
    const lamp = () => {
      board.classList.toggle('is-dark', hard)
      board.querySelector('.sw span')!.textContent = hard ? t.lampOn : t.lamp
    }
    const plates = () =>
      socks.forEach((s) => {
        const n = out.get(s.dataset.t!) ?? 0
        const held = slots[cur]?.held && s.dataset.t !== slots[cur].wait
        s.disabled = !open || n > 0 || held
        s.classList.toggle('is-out', n > 0)
        s.classList.remove('is-ok', 'is-no', 'is-in')
        // yellow only while it waits for what you tell the person
        s.classList.toggle('is-near', open && slots[cur]?.wait === s.dataset.t)
        s.querySelector<HTMLElement>('.do')!.hidden = hard || n > 0
        const o = s.querySelector<HTMLElement>('.ou')!
        o.hidden = !n
        o.textContent = n ? put(t.out[n > 1 ? 1 : 0], { n }) : ''
      })
    const arm = (on: boolean) => {
      open = on
      plates()
      main.classList.toggle('is-open', on)
    }

    // ---- a call
    const slot = () => slots[cur]
    /** The questions that are open, and what each one opens. */
    const opts = (s: Slot): { q: Text; run: () => void }[] => {
      const c = s.c
      if (!isDeep(c)) return s.asks.map((i) => ({ q: ASK[c.id][i], run: () => hear(s, { q: ASK[c.id][i], a: c.clues[i + 1], n: i + 2 }, () => void (s.asks = s.asks.filter((x) => x !== i))) }))
      const ask = (x: Ask | Tell, then: () => void) => ({ q: x.q, run: () => hear(s, { q: x.q, a: x.a, n: linesOf(c).indexOf(x.a) + 1 }, then) })
      if (s.tells) return c.tell.map((x, i) => ask(x, () => {
        s.tell = i
        s.tells = false
        s.pair = null
      }))
      return (s.pair ?? []).map((x) => ask(x, () => {
        s.pair = x.then ?? null
        s.tells = !x.then
      }))
    }
    /** Slips under what was said. */
    const slips = () => {
      const s = slot()
      const o = opts(s)
      const box = line.querySelector<HTMLElement>('.qs')!
      box.innerHTML = o.map((x, i) => `<button type="button" data-q="${i}">${esc(x.q[L])}</button>`).join('')
      line.querySelector('.ask')!.textContent = s.wait ? t.before : s.tells ? t.mean : o.length ? '' : t.all
      relay()
    }
    const heading = (x: Said) => (x.q ? `<p class="yo">${esc(x.q[L])}</p>` : '')
    const hear = (s: Slot, x: Said, then: () => void) => {
      s.said.push(x)
      const box = line.querySelector('.said')!
      box.insertAdjacentHTML('beforeend', heading(x))
      const p = document.createElement('p')
      box.append(p)
      then()
      if (s.wait) keep() // what was told, before the sentence is over
      // the next questions take their place at once, unseen: on a phone the board does not move again when they show
      slips()
      line.classList.add('is-talking')
      say(p, x.a[L], `${s.c.id}.${x.n}`, () => {
        if (slot() !== s || !open) return
        if (s.wait && s.tell >= 0) return send(sock(s.wait))
        line.classList.remove('is-talking')
      })
      relay()
    }
    /** First words, and what they let you ask. */
    const greet = () => {
      const s = slot()
      hear(s, { a: s.c.clues[0], n: 1 }, () => {
        if (isDeep(s.c)) s.pair = s.c.ask
        else s.asks = [0, 1]
      })
    }
    const other = () => slots.findIndex((s, k) => k !== cur && !s.done)
    const tabs = () => {
      const box = line.querySelector<HTMLElement>('.lns')
      if (!box) return
      box.innerHTML = slots.length < 2 ? '' : slots.map((s, k) => `<button type="button" class="tb${k === cur ? ' is-cur' : ''}" data-l="${k}" aria-pressed="${k === cur}"${s.done ? ' disabled' : ''}><u aria-hidden="true"></u><b>${put(t.line, { n: k + 1 })}</b> <span>${k === cur || s.done ? esc(s.c.from[L]) : t.waits[mood(s)]}</span></button>`).join('')
      paint()
    }
    /** How a caller on hold is taking it: 0 waiting, 1 tapping, 2 about to go. */
    const mood = (s: Slot) => (s.left / s.max > 0.55 ? 0 : s.left / s.max > 0.25 ? 1 : 2)
    const paint = () => line.querySelectorAll<HTMLElement>('.tb').forEach((b, k) => (b.dataset.mood = k === cur || slots[k].done ? '' : String(mood(slots[k]))))
    const show = (fresh: boolean) => {
      const s = slot()
      into = null
      line.classList.remove('has-slip', 'is-talking')
      line.innerHTML = `<div class="lns" role="group" aria-label="${t.lines}"></div><p class="who"><b>${esc(s.c.from[L])}</b></p><div class="said" aria-live="polite" tabindex="-1"></div><p class="ask"></p><div class="qs" role="group" aria-label="${t.asks}"></div><div class="desk"><i class="jack"></i><i class="rest"></i><span>${t.plug}</span></div>`
      count.textContent = put(t.n, { n: Math.min(PER, log.length + 1), m: PER })
      lamps.forEach((l, j) => l.classList.toggle('is-on', j >= log.length && j < log.length + slots.filter((x) => !x.done).length))
      tabs()
      arm(true)
      plug.hidden = small.matches
      rest()
      if (fresh) return greet()
      // coming back to a line: what was said is still there
      line.querySelector('.said')!.innerHTML = s.said.map((x) => `${heading(x)}<p>${esc(x.a[L])}</p>`).join('')
      slips()
      // they had been told what to do, and the team was only waiting for the end of the sentence
      if (at_ === 'call' && s.wait && s.tell >= 0) send(sock(s.wait))
    }
    line.addEventListener('click', (e) => {
      const ask = (e.target as HTMLElement).closest<HTMLElement>('[data-q]')
      if (ask && open) {
        hush({ f: 1800, dur: 0.12, vol: 0.05 })
        opts(slot())[Number(ask.dataset.q)]?.run()
        line.querySelector<HTMLElement>('.said')!.focus({ preventScroll: true })
        return
      }
      const b = (e.target as HTMLElement).closest<HTMLElement>('.tb')
      if (!b || !open || Number(b.dataset.l) === cur) return
      clearInterval(typing)
      swap(Number(b.dataset.l))
      line.querySelector<HTMLElement>('.tb.is-cur')?.focus({ preventScroll: true })
    })
    const swap = (k: number) => {
      tw?.kill()
      hangUp()
      cur = k
      note({ f: 420, to: 300, type: 'square', dur: 0.05, vol: 0.05 })
      const fresh = !slot().heard
      slot().heard = true
      at_ = 'call'
      show(fresh)
    }
    // the line you are not on loses patience
    let since = performance.now()
    const hold = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min(0.5, (now - since) / 1000)
      since = now
      const k = other()
      if (calm || reading() || !open || document.hidden || slots.length < 2 || k < 0) return
      const s = slots[k]
      s.left -= dt
      const tab = line.querySelector<HTMLElement>(`.tb[data-l="${k}"]`)
      if (tab && tab.dataset.mood !== String(mood(s))) {
        tab.querySelector('span')!.textContent = t.waits[mood(s)]
        paint()
        for (let q = 0; q < 3; q++) hush({ f: 1500, q: 3, dur: 0.04, vol: 0.09, at: q * 0.12 })
      }
      if (s.left > 0) return
      s.done = true
      lamps[log.length].className = 'is-no'
      log.push({ c: s.c, got: '' })
      cap(tr(T.en.gone, T['pt-BR'].gone), 0.4)
      ;[0, 0.35, 0.7].forEach((a) => note({ f: 425, dur: 0.2, vol: 0.05, at: a }))
      tabs()
      const ask = line.querySelector('.ask')!
      ask.textContent = t.gone
      ask.classList.add('is-now')
      count.textContent = put(t.n, { n: Math.min(PER, log.length + 1), m: PER })
      keep()
    }, 200)

    const ringUp = () => {
      const n = PER - queue.length
      // two single calls, then two lines at a time
      const two = n >= 2 && queue.length >= 2 && !queue.slice(0, 2).some(isDeep)
      if (!two && (out.get(queue[0].ok) ?? 0) > 0) {
        const k = queue.findIndex((c) => !(out.get(c.ok) ?? 0))
        if (k > 0) queue.unshift(...queue.splice(k, 1))
      }
      // alone on the line, with nobody else to solve first: the team has just come back
      if (!two) out.delete(queue[0].ok)
      slots = queue.splice(0, two ? 2 : 1).map((c) => slotOf(c))
      const heard = new Set([...getNote<string[]>('dispatch.heard', []), ...slots.map((s) => s.c.id)])
      setNote('dispatch.heard', heard.size >= calls.length + deep.length ? [] : [...heard])
      answer()
    }
    /** The phone is picked up: the first line not yet dealt with is heard. */
    const answer = () => {
      bell()
      if (slots.filter((s) => !s.done).length > 1) ring = window.setTimeout(bell, 520)
      swap(slots.findIndex((s) => !s.done))
      // the button that was pressed is gone: the keyboard goes on from the first question
      line.querySelector<HTMLElement>('.qs button, .said')?.focus({ preventScroll: true })
      if (small.matches && main.classList.contains('is-play')) {
        scrollTo({ top: main.getBoundingClientRect().top + scrollY, behavior: calm ? 'instant' : 'smooth' })
      }
      keep()
    }
    /** The same night, picked up where it was left: a call that was half way is heard from its first words. */
    const carryOn = () => {
      main.classList.add('is-play')
      if (slots.some((s) => !s.done)) answer()
      else nextUp()
    }

    const nextUp = () => {
      const b = backs[0]
      if (!b || (queue.length && log.length - b.at < 2)) return queue.length ? ringUp() : over(true)
      backs.shift()
      ringBack(b, true)
    }
    const ringBack = (b: Back, fresh: boolean) => {
      at_ = 'back'
      again = b
      arm(false)
      into = null
      plug.hidden = true
      slots = []
      line.classList.remove('has-slip')
      line.innerHTML = `<p class="who is-back"><b>${esc(b.from[L])}</b><span>${t.again2}</span></p><div class="said" aria-live="polite" tabindex="-1"><p></p></div><button type="button" class="go">${t.bye}</button><div class="rb">${PHONE}</div>`
      if (fresh) {
        keep()
        bell()
        say(line.querySelector('.said p')!, b.text[L], b.key, () => {})
        line.querySelector<HTMLElement>('.said')!.focus({ preventScroll: true })
        if (small.matches) scrollTo({ top: main.getBoundingClientRect().top + scrollY, behavior: calm ? 'instant' : 'smooth' })
      } else line.querySelector('.said p')!.textContent = b.text[L]
      draw()
      line.querySelector('.go')!.addEventListener('click', () => {
        clearInterval(typing)
        hangUp()
        if (hasSfx('telefone-poe')) sfx('telefone-poe')
        else note({ f: 300, to: 120, type: 'square', dur: 0.05, vol: 0.08 })
        nextUp()
      }, { once: true })
    }

    const report = (got: string) => {
      const c = slot().c
      const ok = got === c.ok
      const wasOut = (out.get(c.ok) ?? 0) > 0
      slot().done = true
      lamps[log.length].className = ok ? 'is-ok' : 'is-no'
      log.push({ c, got, tell: slot().tell, wasOut })
      for (const [k, n] of out) n > 1 ? out.set(k, n - 1) : out.delete(k)
      out.set(got, OUT)
      if (isDeep(c) && slot().tell >= 0) backs.push(backOf(log[log.length - 1], log.length))
      ok ? help.ok() : help.miss()
      at_ = 'slip'
      keep()
      slipOf(slot(), log[log.length - 1], true)
    }
    /** The report on the call that has just ended, over the call itself. */
    const slipOf = (now: Slot, { c, got, wasOut }: Log, fresh: boolean) => {
      const ok = got === c.ok
      const team = teamOf(got)
      const right = teamOf(c.ok)
      sock(got).classList.add(ok ? 'is-ok' : 'is-no')
      const told = isDeep(c) ? c.tell[now.tell] : null
      const text = ok ? (told?.good ?? c.good) : (c.bad?.[got] ?? team.miss)
      const left = other()
      const go = left >= 0 ? t.back : queue.length ? t.next : t.fin
      line.insertAdjacentHTML('beforeend', `<article class="slip" tabindex="-1">${scene(placeOf(c.id), team.code, ok)}<h2>${ok ? t.rep : t.back2}</h2><p class="sl-t">${plate(team)}</p><p>${esc(text[L])}</p>${ok ? '' : `<p class="sl-w">${put(wasOut ? t.wasOut : t.was, { t: plate(right), d: right.does[L] })}</p>`}<p class="sl-y"><b>${t.clue}</b> ${esc(WHY[c.id][L])}</p><button type="button" class="go">${go}</button></article>`)
      line.classList.add('has-slip')
      relay()
      const slip = line.querySelector<HTMLElement>('.slip')!
      if (fresh && !calm) {
        gsap.fromTo(slip, { clipPath: 'inset(0 0 100% 0)', y: -26 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.9, ease: 'steps(14)', onComplete: () => gsap.set(slip, { clearProps: 'clipPath,transform' }) })
        for (let k = 0; k < 12; k++) setTimeout(telexTick, k * 70)
      }
      if (fresh) {
        if (ok) note({ f: 520, to: 780, dur: 0.18, vol: 0.09, at: 0.2 })
        else note({ f: 240, to: 150, dur: 0.3, vol: 0.09, at: 0.2 })
        slip.focus({ preventScroll: true })
        if (!small.matches) slip.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' })
      }
      slip.querySelector('.go')!.addEventListener('click', () => {
        if (left >= 0) swap(left)
        else nextUp()
      }, { once: true })
    }
    const send = (s: HTMLButtonElement) => {
      if (!open || s.disabled) return
      line.classList.remove('is-talking')
      const now = slot()
      if (isDeep(now.c) && now.tell < 0) {
        // the person is still on the line, and nobody has told them what to do
        now.wait = s.dataset.t!
        clearInterval(typing)
        hangUp()
        skip()
        now.tells = true
        keep()
        socks.forEach((x) => x.classList.toggle('is-near', x === s))
        rest()
        slips()
        line.querySelector<HTMLElement>('.qs button')?.focus({ preventScroll: true })
        if (small.matches) scrollTo({ top: main.getBoundingClientRect().top + scrollY, behavior: calm ? 'instant' : 'smooth' })
        return
      }
      open = false
      at_ = 'sent'
      sent = s.dataset.t!
      hangUp()
      clearInterval(typing)
      skip()
      line.querySelector('.qs')!.innerHTML = ''
      line.querySelector('.ask')!.textContent = put(t.sent, { t: plate(teamOf(s.dataset.t!)) })
      socks.forEach((x) => (x.disabled = true))
      main.classList.remove('is-open')
      into = s
      const land = () => {
        s.classList.add('is-in')
        note({ f: 160, to: 70, type: 'square', dur: 0.06, vol: 0.12 })
        hush({ f: 2600, dur: 0.05, vol: 0.14 })
        ring = window.setTimeout(() => report(sent), calm ? 200 : 900)
      }
      tw?.kill()
      if (small.matches) return land()
      const p = at(s.querySelector('i')!, 0.5, 0.5)
      if (calm) { tip.x = p.x; tip.y = p.y - 4; draw(); land() }
      else tw = gsap.to(tip, { x: p.x, y: p.y - 4, duration: 0.42, ease: 'power3.inOut', onUpdate: draw, onComplete: land })
    }

    // ---- dragging the plug
    plug.addEventListener('pointerdown', (e) => {
      if (!open) return
      e.preventDefault()
      plug.setPointerCapture(e.pointerId)
      tw?.kill()
      main.classList.add('is-drag')
      const over_ = (x: number, y: number) => {
        plug.style.pointerEvents = 'none'
        const hit = document.elementsFromPoint(x, y).map((n) => n.closest<HTMLButtonElement>('.so')).find(Boolean) ?? null
        plug.style.pointerEvents = ''
        return hit?.disabled ? null : hit
      }
      const move = (m: PointerEvent) => {
        const b = main.getBoundingClientRect()
        tip.x = m.clientX - b.left
        tip.y = m.clientY - b.top - 34
        draw()
        const h = over_(m.clientX, m.clientY - 24)
        socks.forEach((x) => x.classList.toggle('is-near', x === h))
      }
      const up = (m: PointerEvent) => {
        plug.removeEventListener('pointermove', move)
        plug.removeEventListener('pointerup', up)
        plug.removeEventListener('pointercancel', up)
        main.classList.remove('is-drag')
        socks.forEach((x) => x.classList.remove('is-near'))
        const h = m.type === 'pointerup' ? over_(m.clientX, m.clientY - 24) : null
        if (h) return send(h)
        const r = line.querySelector('.rest')
        if (!r) return
        const q = at(r, 0.5, 0)
        tw = gsap.to(tip, { x: q.x, y: q.y, duration: calm ? 0 : 0.5, ease: 'back.out(1.4)', onUpdate: draw })
      }
      plug.addEventListener('pointermove', move)
      plug.addEventListener('pointerup', up)
      plug.addEventListener('pointercancel', up)
    })

    // ---- end of the shift
    const art = (c: CanvasRenderingContext2D, w: number, h: number) => {
      c.fillStyle = '#59663a'
      c.fillRect(0, 0, w, h)
      const dot = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      for (let k = 0; k < PER; k++) {
        const x = 115 + k * 170
        const y = 170
        dot(x, y, 62, '#7e5b18')
        dot(x, y, 54, '#f0cb74')
        dot(x, y, 34, '#0c0f06')
        const good = log[k] && log[k].got === log[k].c.ok
        c.lineCap = 'round'
        for (const [col, lw] of [['#2c331c', 30], ['#d2281e', 22]] as const) {
          c.strokeStyle = col
          c.lineWidth = lw
          c.beginPath()
          if (good) { c.moveTo(x, y + 20); c.bezierCurveTo(x, y + 220, x + 40, y + 260, x - 30 + k * 6, h + 40) }
          else { c.moveTo(x - 46, h - 96); c.bezierCurveTo(x - 40, h - 40, x + 30, h - 60, x + 20, h + 30) }
          c.stroke()
        }
        dot(x, 52, 20, '#141809')
        dot(x, 52, 14, good ? '#7fe07a' : '#ff5a48')
      }
    }
    /** The night as it was written down: one line for each call. */
    const over = (fresh: boolean) => {
      at_ = 'book'
      if (fresh) shut = Date.now()
      out.clear()
      arm(false)
      slots = []
      line.classList.remove('has-slip')
      plug.hidden = true
      draw()
      main.classList.remove('is-play')
      count.textContent = ''
      const n = log.filter((x) => x.got === x.c.ok).length
      if (fresh) record('dispatch', n), n && work('case')
      if (fresh && dark) record('dispatch', n, 'hard')
      const says = (x: Log) => (!x.got ? t.lost : put(x.got === x.c.ok ? t.ok : t.no, { a: teamOf(x.got).nick, b: teamOf(x.c.ok).nick }))
      const day = new Date(shut).toLocaleDateString(L, { day: 'numeric', month: 'long' })
      line.innerHTML = `<section class="bk" aria-label="${put(t.book, { d: day })}"><h2>${put(t.book, { d: day })}</h2><ol>${log.map((x) => `<li><b>${esc(x.c.from[L])}.</b> ${esc(says(x))}${isDeep(x.c) && (x.tell ?? -1) >= 0 ? ` ${esc(put(t.told, { x: x.c.tell[x.tell!].q[L].replace(/\.$/, '') }))}` : ''}</li>`).join('')}${dark ? `<li>${t.dark}</li>` : ''}</ol><p class="bk-s">${t.end[n]}<span>${t.boss}</span></p></section>
        <div class="bk-a"><button type="button" class="go">${t.again}</button><button type="button" class="more" data-keep>${t.keep}</button></div>${SRC}`
      line.querySelector('.go')!.addEventListener('click', shift)
      line.querySelector('[data-keep]')!.addEventListener('click', () => void shareCard({ file: 'scpverse-dispatch', title: t.card, big: t.shut, text: t.end[n], colors: ['#f5eed3', '#242a14', '#b01d14'], art }))
      if (!fresh) return
      keep()
      scratchSound()
      focusEnd(line.querySelector<HTMLElement>('.bk')!)
      scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
    }
    const SRC = `<p class="src">${t.made} <a href="${MTF_PAGE}" target="_blank" rel="noopener noreferrer">${t.src}${newTab()}</a></p>`
    const shift = () => {
      // after the book, another night; the first one was dealt when the room was opened
      if (log.length) newNight()
      dark = hard
      deal()
      lamps.forEach((l) => (l.className = ''))
      main.classList.add('is-play')
      ringUp()
    }
    /** The same night, in the other language: everything where it was, nothing said again. */
    const resume = () => {
      if (at_ === 'book') return over(false)
      main.classList.add('is-play')
      if (at_ === 'back') return ringBack(again!, false)
      const to = at_
      show(false)
      if (to === 'call') return
      // the plug was on its way, or the report was already here
      plug.hidden = small.matches
      into = sock(sent)
      line.querySelector('.qs')!.innerHTML = ''
      line.querySelector('.ask')!.textContent = put(t.sent, { t: plate(teamOf(sent)) })
      open = false
      main.classList.remove('is-open')
      socks.forEach((x) => (x.disabled = true))
      if (to === 'sent') report(sent)
      else slipOf(slot(), log[log.length - 1], false)
    }
    deal()
    if (import.meta.env.DEV) (window as unknown as { __dp: unknown }).__dp = () => ({ ok: slot()?.c.ok, out: [...out.keys()], other: other(), slots })
    lamps.forEach((l, i) => (l.className = !log[i] ? '' : log[i].got === log[i].c.ok ? 'is-ok' : 'is-no'))
    if (at_ !== 'hi') return resume()
    /** Back in the chair with a night under way. With nothing left to hear, the book is opened. */
    const begun = log.length > 0 || slots.length > 0
    if (begun && !queue.length && !backs.length && slots.every((s) => s.done)) return over(true)
    line.innerHTML = `<div class="hi">${begun ? `<p class="nt">${t.kept} ${log.length < PER ? put(t.n, { n: log.length + 1, m: PER }) + '.' : t.late}</p>` : ''}<button type="button" class="ph">${PHONE}<b class="go">${t.start}</b></button>${SRC}</div>`
    lamps[log.length]?.classList.add('is-on')
    if (begun) arm(false) // the teams still out show as out
    line.querySelector('.ph')!.addEventListener('click', begun ? carryOn : shift)
    if (!calm) {
      const r = window.setInterval(() => { if (!line.querySelector('.hi')) clearInterval(r); else if (!reading() && !document.hidden) bell() }, 3200)
      end(() => clearInterval(r))
    }
    draw()
  })
}
