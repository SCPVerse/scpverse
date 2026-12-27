// SCP-096 on the move. The whole hunt lives here, so it goes on whatever page is open; src/views/pages/scp096.ts
// only draws it. Two hunts, never both: "her" (it runs to the woman who saw the photograph, and the visitor works
// from the control room) and "you" (the visitor looked too, and it comes to them first). On the other pages a small
// seal goes along, in a spot the page is not using: the time and somebody running. When there is news, or when it is
// touched, it opens into the bar that says where he is and the one thing to do. It survives a reload and dies with the tab.
import { pageAt } from '../address'
import './chase.css'
import { getLang, onLang, type Lang } from '../i18n'
import { isCalm } from './calm'
import { cap } from './captions'
import { record } from './game'
import { focusEnd } from './here'
import { hush, note } from '../audio/sound'
import { hasSfx, sfx, voice } from '../audio/samples'
import { getNote, setNote } from '../store'

const KEY = 'scpverse.096'
const SHAPE = 5 // hunts saved by an older version are dropped
const READ = 12 // seconds on a file before it is remembered
const HOME = '/scp/096'

// ------------------------------------------------------------------ the route
/** One second in the room is a minute out there. Everything below is in minutes after 17:30. */
export const TOWNS = [
  { name: 'Alto da Cinza', at: 64, need: 24 },
  { name: 'Vau do Sino', at: 172, need: 56 },
  { name: 'Moinho Velho', at: 226, need: 30 },
] as const
/** Rain reaches the third town here, and the helicopters cannot land in it any more. */
export const RAIN = 96
const WET = 10
export const ROAD = 118
/** The desk rings her if the visitor does not. */
const AUTO = 130
/** The archive's print comes to the table, face down. */
export const ENV = 156
export const BAG = 262
export const POSTBY = 268
export const SLOW = 284
export const DOOR = 290
export const WHO = 'Ivone Prado'
export type Post = '' | 'bridge' | 'road' | 'door'
const KM = [[0, 0], [64, 205], [118, 410], [172, 640], [226, 885], [284, 1187], [290, 1190]]
export const FAR = 1190
export function kmAt(t: number): number {
  for (let i = 1; i < KM.length; i++) if (t <= KM[i][0]) return KM[i - 1][1] + ((KM[i][1] - KM[i - 1][1]) * (t - KM[i - 1][0])) / (KM[i][0] - KM[i - 1][0])
  return FAR
}
export function clock(t: number, L: Lang): string {
  const m = 17 * 60 + 30 + Math.floor(t)
  const mm = String(m % 60).padStart(2, '0')
  return L === 'en' ? `${Math.floor(m / 60)}:${mm}` : `${Math.floor(m / 60)}h${mm}`
}

// ------------------------------------------------------------------ what is kept
interface Snap { t: number; gone: number[]; busy: number }
export interface Her {
  v: number; kind: 'her'; t: number; read: string[]
  /** Minutes of evacuation done in each town, and where the helicopters are (-1: free). */
  gone: number[]; busy: number
  /** The telephones that have been ruled out. */
  calls: string[]
  found: boolean; post: Post; bag: boolean
  /** The envelope was offered, and stays closed. */
  kept?: boolean
  /** Seconds it has been standing at the door. */
  d: number
  /** How it ended: 'sat', or the reason it went wrong. */
  over: string
  /** Led back to the cube, with the bag on. */
  home?: boolean
  snaps: Snap[]; back: number
}
export interface You { v: number; kind: 'you'; t: number; read: string[]; from: number; bag: boolean }
export type Hunt = Her | You
let S: Hunt | null = null
let timer = 0
let last = 0
let el: HTMLElement | null = null
let off = () => {}
let page = { id: '', at: 0 }
let stage = 0
let told = -1
const subs = new Set<() => void>()
const ears = new Set<(what: string) => void>()
const save = () => {
  try {
    if (S) sessionStorage.setItem(KEY, JSON.stringify(S))
    else sessionStorage.removeItem(KEY)
  } catch {
    /* private mode */
  }
}
export const chased = () => !!S
export const hunt = () => S
/** Called when a hunt starts, turns or is over. */
export function onChase(f: () => void): () => void {
  subs.add(f)
  return () => subs.delete(f)
}
/** What happens on the way: 'clear:1', 'pass:0', 'found', 'post', 'bag', 'door', 'over', 'back'. */
export function onHunt(f: (what: string) => void): () => void {
  ears.add(f)
  return () => ears.delete(f)
}
const emit = (what: string) => ears.forEach((f) => f(what))
/** The monitor draws it on the scope: { left, total } once a second, null when it is over. */
const shout = (detail: { left: number; total: number } | null) => window.dispatchEvent(new CustomEvent('scpverse:096', { detail }))

/** Who has seen the face, for the next visit. The bag calms him; it takes nothing back. */
export type Saw = '' | 'her' | 'you' | 'you-bag'
export const whoSaw = (): Saw => getNote<Saw>('096.seen', '')
const remember = (w: Saw) => {
  if (w !== 'her' || !whoSaw()) setNote('096.seen', w)
}

// ------------------------------------------------------------------ the hunt on her
/** What is waiting for the visitor right now. */
export function pending(h: Her): '' | 'town' | 'who' | 'post' | 'bag' | 'over' {
  if (h.over) return 'over'
  if (h.t >= BAG && h.post) return 'bag'
  if (h.busy < 0 && nextTown(h) >= 0) return 'town'
  if (!h.found) return 'who'
  if (!h.post) return 'post'
  return ''
}
/** The next town in its way that still has people in it, or -1. */
export const nextTown = (h: Her) => TOWNS.findIndex((w, i) => h.gone[i] < w.need && h.t < w.at)
/** Minutes per second. With nothing to decide the clock runs faster, except over the highway; at the end it slows down with him. */
let busy = false
/** Somebody is on the telephone, or over the envelope: the clock goes slowly, so there is one thing to follow. */
export const oneThing = (on: boolean) => void (busy = on)
/** Nobody has touched anything yet. */
export const untouched = (h: Her) => h.snaps.length === 1 && !h.calls.length && !h.found
export const paceOf = (h: Her) => (h.over ? 0 : h.t >= SLOW ? 0.3 : busy || (untouched(h) && h.t > 9) ? 0.45 : pending(h) === '' && Math.abs(h.t - ROAD - 1) > 11 ? 2 : 1)
const work = (i: number, t: number) => (i === 2 && t >= RAIN ? 1 / WET : 1)
/** Can the towns that are left still be emptied, starting at t? */
function solvable(gone: number[], t: number): boolean {
  const left = [0, 1, 2].filter((i) => gone[i] < TOWNS[i].need)
  return !left.length || left.some((i) => {
    let u = t
    let g = gone[i]
    for (; g < TOWNS[i].need; u++) g += work(i, u)
    return u < TOWNS[i].at && solvable(gone.map((x, j) => (j === i ? TOWNS[i].need : x)), u)
  })
}
const snap = (h: Her) => h.snaps.push({ t: h.t, gone: [...h.gone], busy: -1 })
function lose(h: Her, how: string, back: number) {
  h.over = how
  h.back = back
  // these three are told from the open door, so the clock shows when he got to it
  if (how === 'nobody' || how === 'road' || how === 'early') h.t = DOOR
  save()
  emit('over')
}
function step(h: Her, dt: number, real: number) {
  if (h.over) return
  if (h.t >= DOOR) {
    const was = h.d
    h.d += real
    if (was < 1 && h.d >= 1) emit('door')
    if (h.d > 1 + doorTime()) lose(h, h.bag ? 'late' : 'nobag', SLOW - 3)
    return
  }
  h.t = Math.min(DOOR, h.t + dt)
  if (h.busy >= 0) {
    const i = h.busy
    h.gone[i] += dt * work(i, h.t)
    if (h.gone[i] >= TOWNS[i].need) {
      h.gone[i] = TOWNS[i].need
      h.busy = -1
      snap(h)
      emit(`clear:${i}`)
    }
  }
  for (const [i, w] of TOWNS.entries()) {
    if (h.t < w.at || h.t - dt >= w.at) continue
    if (h.gone[i] < w.need) {
      const s = [...h.snaps].reverse().find((x) => solvable(x.gone, x.t + 10)) ?? h.snaps[0]
      return lose(h, `town${i}`, s.t)
    }
    emit(`pass:${i}`)
  }
  if (!h.found && h.t >= AUTO + (busy ? 40 : 0)) find()
  if (h.t >= POSTBY && !h.post) return lose(h, 'nobody', BAG - 22)
  if (h.t >= SLOW - 1 && h.post === 'bridge') return lose(h, 'bridge', BAG - 14)
  if (h.t >= SLOW + 3 && h.post === 'road') return lose(h, 'road', BAG - 14)
}
/** The moment for the bag: while it bends down to get through the door. Longer in calm mode. */
export const doorTime = () => (isCalm() ? 14 : 7)

/** at: the minute the way out of the cube hands him over. */
export function startHunt(at = 0): void {
  if (S) return
  const h: Her = { v: SHAPE, kind: 'her', t: at, read: [], gone: [0, 0, 0], busy: -1, calls: [], found: false, post: '', bag: false, d: 0, over: '', snaps: [], back: 0 }
  snap(h)
  S = h
  begin()
}
/** Sends the helicopters. False when they are busy or there is nobody to fetch. */
export function send(i: number): boolean {
  if (S?.kind !== 'her' || S.over || S.busy >= 0 || S.gone[i] >= TOWNS[i].need || S.t >= TOWNS[i].at) return false
  snap(S)
  S.busy = i
  save()
  emit(`send:${i}`)
  return true
}
export function find(): void {
  if (S?.kind !== 'her' || S.found) return
  S.found = true
  save()
  emit('found')
}
/** One telephone less: it was not them. */
export function ruleOut(who: string): void {
  if (S?.kind !== 'her' || S.calls.includes(who)) return
  S.calls.push(who)
  save()
}
/** The envelope stays closed, for good. */
export function keep(): void {
  if (S?.kind !== 'her') return
  S.kept = true
  save()
}
export function place(p: Post): void {
  if (S?.kind !== 'her' || S.over || S.t >= POSTBY) return
  S.post = p
  save()
  emit('post')
}
/** First the bag is made ready, then it goes over the head. Too early, and it knocks them over. */
export function useBag(): void {
  if (S?.kind !== 'her' || S.over || S.t < BAG) return
  if (!S.bag) {
    S.bag = true
    save()
    return emit('bag')
  }
  if (S.t < DOOR || S.d < 1) return lose(S, 'early', Math.max(BAG, Math.min(S.t - 1, SLOW - 3)))
  S.over = 'sat'
  remember('her')
  record('scp-096', S.read.length)
  save()
  emit('over')
}
/** He lets himself be led. */
export function takeHome(): void {
  if (S?.kind !== 'her' || S.over !== 'sat' || S.home) return
  S.home = true
  save()
  emit('home')
}
/** Back to the moment it went wrong. What was learnt stays learnt. */
export function goBack(): void {
  if (S?.kind !== 'her' || !S.over || S.over === 'sat') return
  const h = S
  const town = h.over.startsWith('town')
  h.t = h.back
  if (town) {
    const i = h.snaps.map((x) => x.t).lastIndexOf(h.back)
    const s = h.snaps[Math.max(0, i)]
    h.gone = [...s.gone]
    h.snaps = h.snaps.slice(0, Math.max(0, i) + 1)
    h.busy = -1
  } else {
    if (h.over !== 'early' && h.over !== 'late' && h.over !== 'nobag') h.post = ''
    h.bag = false
  }
  h.d = 0
  h.over = ''
  last = Date.now()
  save()
  emit('back')
  draw()
}

// ------------------------------------------------------------------ the hunt on you
const RUN = 230 // seconds it needs to get here
const NEAR = 48 // the bag is within reach from here on
const stand = () => (isCalm() ? 26 : 14)
/** The visitor looked. He turns, and whoever he was after is left for later. */
export function lookYourself(): void {
  const from = S?.kind === 'her' ? 640 + Math.round(kmAt(S.t) * 0.9) : 1700
  remember('you')
  S = { v: SHAPE, kind: 'you', t: 0, read: S?.read ?? [], from, bag: false }
  begin()
}
export const kmToYou = (y: You) => y.from * Math.max(0, 1 - y.t / RUN) ** 1.7

// ------------------------------------------------------------------ the bar
const T = {
  en: {
    lab: 'SCP-096 is running', km: 'km', m: 'm', stop: 'End this', back: 'Back to the room', see: 'See what happened',
    line: 'SCP-096 is running to whoever saw his face', her: (d: string) => `SCP-096 is ${d} from ${WHO}`, atDoor: `SCP-096 is at ${WHO}’s door`,
    todo: {
      town: (n: string, m: number) => `${n} still has people in it. He gets there in ${m} min.`, who: 'Nobody knows who saw him yet. There are telephones to ring.', post: 'The team is asking you where to wait.',
      bag: 'The bag goes on when you say so.', '': 'Nothing for you to do right now. Listen to the steps.', over: 'The radio went quiet. You can still go back to before it.',
    },
    inTown: (n: string) => `SCP-096 went into ${n}, and there were people in it`, open: `Nobody answers at ${WHO}’s house`,
    sat: 'SCP-096 sat down, with the bag on his head',
    you: (d: string) => `SCP-096 is ${d} from you`, stood: 'SCP-096 has stopped at the door behind you',
    far: 'You saw his face, and nothing undoes that. No door stops him. When he is close, get the bag.', near: 'The steps are close. Get the bag.', wait: 'You have the bag. At a run nobody can reach his head. Wait for the steps to stop.', now: 'He is bending down to come in. Cover his head without looking.', now0: 'He is bending down to come in. Get the bag.',
    tab: 'Tab goes to the button.', take: 'Get the bag', bag: 'Cover his head',
    end: ['He sat down', 'You got the bag over his head without looking, and the crying stopped. The bag calms him. It does not take back what you saw: in the file you are still SCP-096-1. For as long as he is covered, he lets them lead him, and he does not come.', 'Step away slowly'],
    came: ['He got here', 'File SCP-096', 'Who saw the face', 'Found', 'No trace.', 'Last file open', 'SCP-096 today', 'He sat for a few minutes and calmed down.', 'Go back to when he was getting close', 'Close the file'], none: 'none', yours: 'your name',
    why: ['He stood at the door for a few seconds, bent down, and the bag stayed in your hand.', 'He stood at the door for a few seconds, bent down, and nobody had picked up the bag.'],
    caps: ['running steps, far away', 'running steps, nearer', 'running steps, close', 'running steps, right behind you', 'the steps stop'],
  },
  'pt-BR': {
    lab: 'O SCP-096 está correndo', km: 'km', m: 'm', stop: 'Encerrar', back: 'Voltar à sala', see: 'Ver o que houve',
    line: 'O SCP-096 corre até quem viu o rosto dele', her: (d: string) => `O SCP-096 está a ${d} de ${WHO}`, atDoor: `O SCP-096 está na porta de ${WHO}`,
    todo: {
      town: (n: string, m: number) => `${n} ainda tem gente. Ele chega lá em ${m} min.`, who: 'Ninguém sabe ainda quem viu. Faltam telefones para ligar.', post: 'A equipe pergunta a você onde esperar.',
      bag: 'O saco só entra quando você mandar.', '': 'Agora não há nada para fazer. Escute os passos.', over: 'O rádio ficou mudo. Ainda dá para voltar atrás.',
    },
    inTown: (n: string) => `O SCP-096 entrou em ${n}, e tinha gente lá`, open: `Ninguém atende na casa de ${WHO}`,
    sat: 'O SCP-096 se sentou, com o saco na cabeça',
    you: (d: string) => `O SCP-096 está a ${d} de você`, stood: 'O SCP-096 parou na porta atrás de você',
    far: 'Você viu o rosto, e nada desfaz isso. Porta nenhuma segura ele. Quando chegar perto, pegue o saco.', near: 'Os passos estão perto. Pegue o saco.', wait: 'O saco está na sua mão. Com ele correndo, ninguém alcança a cabeça. Espere os passos pararem.', now: 'Ele está se abaixando para entrar. Cubra a cabeça dele sem olhar.', now0: 'Ele está se abaixando para entrar. Pegue o saco.',
    tab: 'A tecla Tab leva ao botão.', take: 'Pegar o saco', bag: 'Cobrir a cabeça dele',
    end: ['Ele se sentou', 'Você pôs o saco na cabeça dele sem olhar, e o choro parou. O saco acalma, mas não apaga o que você viu: na ficha, você continua sendo o SCP-096-1. Enquanto ele estiver coberto, deixa que o levem e não vem.', 'Sair de perto, devagar'],
    came: ['Ele chegou', 'Ficha do SCP-096', 'Quem viu o rosto', 'Encontrado', 'Nenhum vestígio.', 'Última ficha aberta', 'O SCP-096 hoje', 'Ficou sentado alguns minutos e se acalmou.', 'Voltar para quando ele estava chegando', 'Fechar a ficha'], none: 'nenhuma', yours: 'o seu nome',
    why: ['Ele ficou alguns segundos parado na porta, abaixado, e o saco não saiu da sua mão.', 'Ele ficou alguns segundos parado na porta, abaixado, e ninguém tinha pegado o saco.'],
    caps: ['passos correndo, longe', 'passos correndo, mais perto', 'passos correndo, perto', 'passos correndo, logo atrás de você', 'os passos param'],
  },
}
export const sayKm = (d: number, L: Lang) => {
  const s = T[L]
  return d >= 10 ? `${Math.round(d).toLocaleString(L)} ${s.km}` : d >= 1 ? `${d.toLocaleString(L, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} ${s.km}` : `${Math.max(1, Math.round(d * 100)) * 10} ${s.m}`
}
const atHome = () => pageAt() === HOME
/** The file on screen, if there is one. */
const here = () => {
  const m = pageAt().match(/^\/(?:scp|file)\/([\w-]+)$/)
  return m && m[1] !== '096' ? m[1] : ''
}
/** Something new to do: the next Tab goes to its button, from anywhere on the page, and Tab after it goes back. */
let due = false
let from: Element | null = null
const visible = (e: HTMLElement | null | undefined) => (e && !e.hidden ? e : null)
function giveBack() {
  const to = from instanceof HTMLElement && from.isConnected && from !== document.body ? from : document.querySelector<HTMLElement>('main')
  from = null
  to?.focus({ preventScroll: true })
}
function onTab(e: KeyboardEvent) {
  if (e.key === 'Escape' && el && open === 'asked') {
    const inside = el.contains(document.activeElement)
    fold()
    if (!inside) return
    // the page behind must not take the same key as its own way out
    e.preventDefault()
    e.stopPropagation()
    quiet = true
    el.querySelector<HTMLElement>('.hunt-seal')!.focus({ preventScroll: true })
    quiet = false
    return
  }
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey || !el || el.hidden || document.querySelector('dialog[open]')) return
  const first = visible(el.querySelector<HTMLElement>('.hunt-do')) ?? visible(el.querySelector<HTMLElement>('.hunt-go'))
  const at = document.activeElement
  if (!el.contains(at)) {
    if (!due || !first) return
    due = false
    from = at
    e.preventDefault()
    unfold('asked')
    first.focus({ preventScroll: true })
  } else if (from && at === (e.shiftKey ? first : el.querySelector('.hunt-stop'))) {
    e.preventDefault()
    giveBack()
  }
}
function draw() {
  if (!el || !S) return
  // in the control room the whole screen is about her: no bar over it
  const gone = S.kind === 'her' && atHome()
  if (el.hidden !== gone) {
    el.hidden = gone
    // out of the room: say it once in full
    if (!gone) turn(true)
  }
  if (gone) return
  const L = getLang()
  const s = T[L]
  const set = (q: string, t: string) => {
    const e = el!.querySelector(q)!
    if (e.textContent !== t) e.textContent = t
  }
  const act = el.querySelector<HTMLButtonElement>('.hunt-do')!
  const go = el.querySelector<HTMLAnchorElement>('.hunt-go')!
  let where = ''
  let what = ''
  let key = ''
  let urgent = false
  const held = document.activeElement === act
  if (S.kind === 'her') {
    const p = pending(S)
    const i = nextTown(S)
    where = S.over === 'sat' ? s.sat : S.over.startsWith('town') ? s.inTown(TOWNS[+S.over[4]].name) : S.over ? s.open : S.t >= DOOR ? s.atDoor : S.found ? s.her(sayKm(FAR - kmAt(S.t), L)) : s.line
    what = S.over === 'sat' ? '' : p === 'town' ? s.todo.town(TOWNS[i].name, Math.ceil(TOWNS[i].at - S.t)) : s.todo[p]
    set('.hunt-go', p === 'over' ? s.see : s.back)
    act.hidden = true
    go.hidden = false
    key = p + (p === 'town' ? i : '')
    urgent = p === 'bag' || p === 'over'
    el.classList.toggle('is-now', urgent)
  } else {
    const left = RUN - S.t
    const st = left <= 0
    where = st ? s.stood : s.you(sayKm(kmToYou(S), L))
    what = st ? (S.bag ? s.now : s.now0) : S.bag ? s.wait : left <= NEAR ? s.near : s.far
    const can = st || (left <= NEAR && !S.bag)
    urgent = can
    act.hidden = !can
    set('.hunt-do', st && S.bag ? s.bag : s.take)
    go.hidden = true
    key = `${st}${S.bag}${left <= NEAR}`
    el.classList.toggle('is-now', st)
  }
  set('.hunt-n', where)
  set('.hunt-t', what)
  set('.hunt-stop', s.stop)
  const time = S.kind === 'her' ? clock(S.t, L) : S.t >= RUN ? '' : sayKm(kmToYou(S), L)
  set('.hunt-c', time)
  el.dataset.fig = S.kind === 'her' && S.over === 'sat' ? 'sat' : S.t >= (S.kind === 'her' ? DOOR : RUN) ? 'stop' : 'run'
  el.classList.toggle('is-due', urgent)
  const seal = el.querySelector('.hunt-seal')!
  const name = time ? `${s.lab}, ${time}` : where
  if (seal.getAttribute('aria-label') !== name) seal.setAttribute('aria-label', name)
  el.setAttribute('aria-label', s.lab)
  // said out loud only when there is something new to do: the button never takes the focus by itself
  if (el.dataset.k !== key) {
    el.dataset.k = key
    due = urgent && !el.contains(document.activeElement)
    news = true
    tried = 0
    set('.hunt-sr', `${where}. ${what}${due ? ` ${s.tab}` : ''}`)
  }
  // the bag is in the hand and its button is gone: back to the page, never on to the button that ends it
  if (held && act.hidden) giveBack()
}

// ------------------------------------------------------------------ where the seal stands
/** 'news': it opened by itself, and gives way to anything. 'asked': the visitor opened it, and closes it. */
let open: '' | 'news' | 'asked' = ''
let news = false
let tried = 0
let shutAt = 0
/** Nothing is measured before this: the page is still arriving, or being scrolled. */
let calmAt = 0
let nextLook = 0
let leaving: Element | null = null
let leftAt = 0
let spot: { x: number; y: number } | null = null
let quiet = false
let held = false
const SHOWN = 7000
/** The scroll bar is not ours to stand on. */
const wide = () => document.documentElement.clientWidth
interface Box { q: DOMRect; k: number; e: Element; ok?: boolean }
const CONTROL = 'a[href],button,input,select,textarea,summary,label,video[controls],[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
const HELD = /(pointer|grab|grabbing|move|resize)$/
/** Is it really on screen there, or cut off by the box it scrolls in? */
function seen(e: Element, q: DOMRect): boolean {
  if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
  if (e instanceof SVGElement || getComputedStyle(e).pointerEvents === 'none') return true
  const x = (Math.max(0, q.left) + Math.min(wide(), q.right)) / 2
  const y = (Math.max(0, q.top) + Math.min(innerHeight, q.bottom)) / 2
  return document.elementsFromPoint(x, y).some((h) => h === e || e.contains(h))
}
/** Everything that can be used or read, by position only. k: how bad it is to cover it. Whether it can really be seen
    is asked later, and only of what is in the way: asking is the slow part. */
function scan(): Box[] {
  const out: Box[] = []
  const all = wide() * innerHeight
  const on = (q: DOMRect) => q.width > 3 && q.height > 3 && q.right > 0 && q.bottom > 0 && q.left < wide() && q.top < innerHeight
  const near = new Map<Element, number>()
  for (const e of document.body.querySelectorAll(CONTROL)) {
    if (el!.contains(e)) continue
    if (e.parentElement) near.set(e.parentElement, (near.get(e.parentElement) ?? 0) + 1)
    const q = e.getBoundingClientRect()
    // a whole scene that takes clicks is not a button: a corner of it is fair ground
    if (on(q) && q.width * q.height < all * 0.3) out.push({ q, e, k: 20 })
  }
  // a tray of things to pick up is one thing, edges and all
  for (const [e, n] of near) {
    const q = e.getBoundingClientRect()
    if (n > 2 && on(q) && q.width * q.height < all * 0.12) out.push({ q, e, k: 5 })
  }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const r = document.createRange()
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const e = n.parentElement
    if (!e || !n.nodeValue?.trim() || !on(e.getBoundingClientRect()) || el!.contains(e)) continue
    r.selectNodeContents(n)
    for (const q of r.getClientRects()) if (on(q)) out.push({ q, e, k: 1 })
  }
  return out
}
/** 0: nothing under it. It stops counting at `most`. */
function cost(x: number, y: number, w: number, h: number, boxes: Box[], most = Infinity): number {
  let c = 0
  const gap = w < 32 ? 0 : 4
  for (const b of boxes) {
    const a = Math.min(x + w + gap, b.q.right) - Math.max(x - gap, b.q.left)
    const d = Math.min(y + h + gap, b.q.bottom) - Math.max(y - gap, b.q.top)
    if (a <= 0 || d <= 0 || !(b.ok ??= seen(b.e, b.q))) continue
    c += b.k * (0.2 + (a * d) / (w * h))
    if (c >= most) return c
  }
  if (c) return c
  // things to drag have no tag of their own: the pointer gives them away
  const nx = Math.max(2, Math.ceil(w / 40))
  const ny = Math.max(2, Math.ceil(h / 24))
  const got = new Set<Element>()
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= ny; j++) {
      const e = document.elementsFromPoint(Math.min(wide() - 1, x + (w * i) / nx), Math.min(innerHeight - 1, y + (h * j) / ny)).find((o) => !el!.contains(o))
      if (e) got.add(e)
    }
  for (let e of got) {
    const s = getComputedStyle(e)
    if (!HELD.test(s.cursor) && s.touchAction !== 'none') continue
    const same = (p: Element | null): p is Element => !!p && getComputedStyle(p).cursor === s.cursor && getComputedStyle(p).touchAction === s.touchAction
    while (same(e.parentElement)) e = e.parentElement
    const q = e.getBoundingClientRect()
    if (q.width * q.height < wide() * innerHeight * 0.3) c += 10
  }
  return c
}
/** Around the edge of the screen: the two lower corners, up both sides, along the bottom, along the top. */
function* edge(w: number, h: number, bar: boolean): Generator<[number, number]> {
  const m = wide() < 721 ? 8 : 14
  const R = wide() - w - m
  const B = innerHeight - h - m
  if (bar) {
    for (let y = 0; y <= 150; y += 10) yield [(wide() - w) / 2, B - y]
    for (let y = m; y <= 170; y += 10) yield [(wide() - w) / 2, y]
    return
  }
  for (let y = B; y >= m; y -= 12) yield* [[m, y], [R, y]] as [number, number][]
  for (const y of [B, m]) for (let x = m; x <= R; x += 16) yield [x, y]
}
function* inside(w: number, h: number): Generator<[number, number]> {
  for (let y = innerHeight - h - 8; y >= 8; y -= 20) for (let x = 8; x <= wide() - w - 8; x += 24) yield [x, y]
}
function* side(w: number, h: number): Generator<[number, number]> {
  for (let y = innerHeight - h - 8; y >= 8; y -= 12) yield* [[0, y], [wide() - w, y]] as [number, number][]
}
function put(x: number, y: number) {
  spot = { x, y }
  el!.style.left = `${Math.round(x)}px`
  el!.style.top = `${Math.round(y)}px`
  el!.classList.remove('is-away')
}
const SIZES = ['is-open', 'is-card', 'is-act', 'is-mini', 'is-slim', 'is-slip']
function size(...on: string[]): [number, number] {
  for (const c of SIZES) el!.classList.toggle(c, on.includes(c))
  el!.querySelector('.hunt-seal')!.setAttribute('aria-expanded', String(on.includes('is-open')))
  return [el!.offsetWidth, el!.offsetHeight]
}
/** Finds it a spot where nothing is covered; the smaller it is, the more there are. */
function settle(boxes = scan()) {
  if (!el || el.hidden) return
  let best = { c: Infinity, x: 0, y: 0, as: [] as string[] }
  const attempt = (as: string[], where: (w: number, h: number) => Iterable<[number, number]>) => {
    const [w, h] = size(...as)
    for (const [x, y] of where(w, h)) {
      if (x < 0 || y < 0 || x + w > wide() || y + h > innerHeight) continue
      const c = cost(x, y, w, h, boxes, best.c)
      if (c < best.c) best = { c, x, y, as }
      if (!c) return true
    }
    return false
  }
  const done = () => {
    size(...best.as)
    put(best.x, best.y)
  }
  if (open) {
    if ((wide() > 720 && attempt(['is-open'], (w, h) => edge(w, h, true))) || attempt(['is-open', 'is-card'], (w, h) => edge(w, h, false)) || open === 'asked') return done()
    open = ''
    best.c = Infinity
  }
  const stay = function* (w: number, h: number): Generator<[number, number]> {
    if (spot) yield [spot.x, spot.y]
    yield* edge(w, h, false)
  }
  const act = !el.querySelector<HTMLElement>('.hunt-do')!.hidden
  if (act && (attempt(['is-act'], stay) || attempt(['is-act'], inside))) return done()
  best.c = Infinity
  // on a full page there is always the margin: a slip of paper sticking out of the side
  void (attempt([], stay) || attempt(['is-mini'], stay) || attempt([], inside) || attempt(['is-mini'], inside) || attempt(['is-slim'], side) || attempt(['is-slip'], side))
  done()
}
function unfold(how: 'news' | 'asked') {
  if (!el || el.hidden) return
  open = how
  shutAt = Date.now() + SHOWN
  settle()
  if (open) {
    news = false
    el.classList.remove('is-new')
  }
}
function fold() {
  open = ''
  spot = null
  settle()
}
/** The page under it changed. */
function turn(tell = false) {
  open = ''
  spot = null
  news ||= tell
  tried = 0
  calmAt = Date.now() + 700
  nextLook = 0
  el?.classList.add('is-away')
}
/** The visitor is on it: it does not move from under a hand. */
const inUse = () => !!el && ((matchMedia('(hover: hover)').matches && el.matches(':hover')) || !!el.querySelector(':focus-visible'))
/** Four times a second: is there still nothing under it? */
function look() {
  const now = Date.now()
  if (!el || el.hidden || document.hidden || now < calmAt || document.querySelector('.gate:not([hidden]), dialog[open]')) return
  if (leaving) {
    if (leaving.isConnected && now - leftAt < 5000) return
    leaving = null
    calmAt = now + 500
    return
  }
  if (open === 'asked' || (inUse() && !el.classList.contains('is-away'))) return
  if (open === 'news' && now > shutAt) return fold()
  if (news && !open && tried < 1) {
    tried++
    unfold('news')
    if (!open) el.classList.add('is-new')
    return
  }
  if (now < nextLook) return
  const t0 = performance.now()
  const boxes = scan()
  const act = !el.querySelector<HTMLElement>('.hunt-do')!.hidden
  const q = el.getBoundingClientRect()
  if (!spot || (!open && act !== el.classList.contains('is-act')) || q.right > wide() || q.bottom > innerHeight || cost(q.left, q.top, q.width, q.height, boxes)) {
    if (open) open = ''
    settle(boxes)
  }
  // a long page is measured less often
  nextLook = now + Math.min(800, Math.max(200, (performance.now() - t0) * 25))
}
let scrolled = 0
function onScroll(e: Event) {
  const now = Date.now()
  if (!el || el.hidden) return
  // going on with the page is an answer too, unless the keyboard is in here
  if (el.querySelector(':focus-visible')) return
  if (open === 'asked' && e.target === document) fold()
  if (open === 'asked') return
  calmAt = Math.max(calmAt, now + 220)
  nextLook = 0
  if (news && el.classList.contains('is-due')) tried = 0
  if (now - scrolled < 90 || el.classList.contains('is-away')) return
  scrolled = now
  const q = el.getBoundingClientRect()
  if (!cost(q.left, q.top, q.width, q.height, scan())) return
  open = ''
  el.classList.add('is-away')
}
function onResize() {
  spot = null
  if (open === 'asked') settle()
  else nextLook = 0
}
/** A press on the page closes what was opened, and nothing of ours is in the way of a drag. */
function onPress(e: Event) {
  if (!el) return
  held = el.contains(e.target as Node)
  if (held) return
  if (open === 'asked') fold()
  el.classList.add('is-through')
}
const onLift = () => {
  held = false
  el?.classList.remove('is-through')
}
const onHash = () => {
  turn()
  // the page that is leaving stays up while the next one loads: nothing is said over it
  leaving = document.querySelector('main')
  leftAt = Date.now()
  draw()
}

// ------------------------------------------------------------------ steps
/** k: 0 far … 1 here. Recorded steps when there are any, ours when there are not. */
function steps(k: number, floor: string, soft: number) {
  const each = k > 0.75 ? 0.2 : k > 0.4 ? 0.25 : 0.3
  // from one side, far away, to straight behind
  const pan = (1 - k) * (S!.kind === 'you' ? 0.85 : -0.5)
  for (let at = 0; at < 0.49; at += each) {
    const vol = (0.05 + k * k * 0.6) * soft
    if (hasSfx(floor)) sfx(floor, { vol, rate: 0.82 + k * 0.12, pan, at })
    else hush({ f: 130 + k * 190, to: 55, type: 'lowpass', dur: 0.13, vol: vol * 0.55, at, pan })
    if (k > 0.6) note({ f: 52, to: 34, dur: 0.12, vol: 0.05 * k * soft, at, pan })
  }
}
function hear() {
  if (!S || document.hidden) return
  let k = 0
  let floor = 'passo-concreto'
  let soft = 1
  let stop = false
  if (S.kind === 'you') {
    k = Math.min(1, S.t / RUN)
    stop = S.t >= RUN
  } else {
    if (S.over) return
    k = S.t >= SLOW ? 1 : (S.t / DOOR) * 0.7
    floor = S.t < 78 ? 'passo-neve' : S.t > 283 && S.t < 284.5 ? 'passo-madeira' : 'passo-concreto'
    soft = atHome() ? 0.7 : 0.45
    stop = S.t >= DOOR
  }
  const n = stop ? 4 : k > 0.9 ? 3 : k > 0.7 ? 2 : k > 0.4 ? 1 : 0
  if (n > stage || (n === 0 && stage < 0)) cap(((c) => ({ en: T.en.caps[c], 'pt-BR': T['pt-BR'].caps[c] }))(n))
  if (stop && stage < 4) note({ f: 96, to: 70, dur: 1.6, vol: 0.05, type: 'triangle', attack: 0.2 })
  stage = n
  if (stop || isCalm()) return
  steps(k, floor, soft)
}

// ------------------------------------------------------------------ the clock
/** ?pace=8 runs it faster, for tests. */
const PACE = Number(new URLSearchParams(location.search).get('pace')) || 1
function tick() {
  if (!S) return
  const now = Date.now()
  // a tab nobody is looking at stands still, and so does a computer that was asleep
  let real = document.hidden || document.querySelector('.gate:not([hidden])') ? 0 : Math.min(2, (now - last) / 1000) * PACE
  last = now
  const id = here()
  if (id !== page.id) page = { id, at: now }
  if (document.hidden && page.id) page.at = Math.max(page.at, now - 500)
  if (page.id && !S.read.includes(page.id) && now - page.at >= READ * 1000) S.read.push(page.id)
  if (S.kind === 'her') {
    const h = S
    while (real > 0 && !h.over) {
      const r = Math.min(0.5, real)
      step(h, r * paceOf(h), r)
      real -= r
    }
  } else {
    S.t += real
    if (S.t >= RUN + stand()) return finish('came')
  }
  save()
  const total = S.kind === 'her' ? DOOR : RUN
  const sec = Math.floor(now / 1000)
  if (sec !== told) {
    shout({ left: Math.max(0, total - S.t), total })
    told = sec
  }
  draw()
}
let beat = 0
const loop = () => {
  tick()
  look()
  if (beat++ % 2 === 0) hear()
}
/** Minutes, between two ticks: for whoever draws every frame. */
export function smooth(): number {
  if (!S) return 0
  const more = PACE * Math.min(0.3, (Date.now() - last) / 1000)
  return S.kind === 'her' ? Math.min(DOOR, S.t + paceOf(S) * more) : S.t + more
}

function begin() {
  last = Date.now()
  stage = -1
  told = -1
  save()
  mount()
  subs.forEach((f) => f())
}
/** Long arms, running; standing at a door; sitting with the bag on. */
const FIGURE = `<svg class="hunt-fig" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><g class="f-a"><circle cx="15.5" cy="4" r="1.6"/><path d="M14 8l-3 7M14 8.5l5 3.5 3.5-2M13.5 8.5 8 10.5 4.5 15M11 15l5 3-1 5M11 15l-4 3H1.5"/></g><g class="f-b"><circle cx="15.5" cy="4.5" r="1.6"/><path d="M14 8.5l-3 7M14 9l2 5-2.5 4.5M13.5 9 10 13l2 5M11 15.5l2.5 3.5L10 23M11 15.5l-1 4-5 1.5"/></g><g class="f-stop"><circle cx="12" cy="3.5" r="1.6"/><path d="M12 7.5V15M12 8l-3 6v6M12 8l3 6v6M12 15l-2 8M12 15l2 8"/></g><g class="f-sat"><path d="M9.5 4.5h5v5h-5z" fill="currentColor"/><path d="M12 12l-3 9 8-6 1.5 7M12 13l5 4"/></g></svg>`
function mount() {
  if (!el) {
    el = document.createElement('aside')
    el.className = 'hunt is-away'
    el.style.bottom = 'auto' // the old bar's rules for pages with tabs still give it a foot
    el.innerHTML = `<button type="button" class="hunt-seal" aria-expanded="false">${FIGURE}<span class="hunt-c"></span></button><p><b class="hunt-n"></b><span class="hunt-t"></span></p><button type="button" class="hunt-do" hidden></button><a class="hunt-go" href="${HOME}" hidden></a><button type="button" class="hunt-stop"></button><span class="hunt-sr sr-only" role="status"></span>`
    el.querySelector('.hunt-do')!.addEventListener('click', () => {
      if (S?.kind !== 'you') return
      if (!S.bag) {
        S.bag = true
        save()
        if (hasSfx('tecido')) sfx('tecido')
        else hush({ f: 2600, to: 1200, q: 0.7, dur: 0.4, vol: 0.14 })
        draw()
      } else if (S.t >= RUN) finish('sat')
    })
    el.querySelector('.hunt-stop')!.addEventListener('click', end)
    el.querySelector('.hunt-seal')!.addEventListener('click', () => (open ? fold() : unfold('asked')))
    // the keyboard opens it by getting there, and closes it by leaving
    el.addEventListener('focusin', (e) => {
      if (!quiet && open !== 'asked' && (e.target as Element).matches(':focus-visible')) unfold('asked')
    })
    el.addEventListener('focusout', (e) => {
      // past the last button there may be nothing to land on; a press on our own words is not leaving
      const to = e.relatedTarget as Node | null
      window.setTimeout(() => {
        if (open === 'asked' && !held && !el?.contains(to ?? document.activeElement)) fold()
      })
    })
    document.body.append(el)
    timer = window.setInterval(loop, 250)
    const l = onLang(draw)
    window.addEventListener('scpverse:go', onHash)
    window.addEventListener('resize', onResize)
    document.addEventListener('keydown', onTab, true)
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    document.addEventListener('pointerdown', onPress, true)
    for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, onLift, true)
    turn(true)
    off = () => {
      l()
      document.removeEventListener('keydown', onTab, true)
      document.removeEventListener('scroll', onScroll, true)
      document.removeEventListener('pointerdown', onPress, true)
      for (const n of ['pointerup', 'pointercancel']) document.removeEventListener(n, onLift, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scpverse:go', onHash)
    }
  }
  page = { id: here(), at: Date.now() }
  draw()
}
/** Nothing is after anybody any more. Also the visitor's way out. */
export function end(): void {
  clearInterval(timer)
  off()
  off = () => {}
  S = null
  save()
  if (el?.contains(document.activeElement)) giveBack()
  due = false
  el?.remove()
  el = null
  open = ''
  news = false
  shout(null)
  subs.forEach((f) => f())
}

// ------------------------------------------------------------------ how it ends for you
/** Snow, and somebody sitting in it with a bag over their head. */
export const seated = `<svg viewBox="0 0 800 420" aria-hidden="true"><path d="M0 0h800v420H0z" fill="#aab6bc"/><path d="M0 268 120 150l84 58L350 70l130 146 116-74 204 130v148H0z" fill="#8c999f"/><path d="M314 104l36-34 42 47-22-6-14 20-16-24z" fill="#e4eaed"/><path d="M0 292q400-46 800 6v122H0z" fill="#eef2f4"/><ellipse cx="418" cy="376" rx="168" ry="17" fill="#c3ced3"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M372 352q-12-86 30-142" stroke="#dedbd1" stroke-width="58"/><path d="M380 356 474 262l22 104h26" stroke="#f3f1ea" stroke-width="28"/><path d="M366 358 442 280l18 88h26" stroke="#cbc8be" stroke-width="26"/><path d="M414 214q66 44 62 74l-26 72" stroke="#f3f1ea" stroke-width="19"/><path d="M392 218q-44 60-36 88l-22 60" stroke="#d3d0c6" stroke-width="19"/></g>
  <path d="M398 206q-10-28-2-62 8-36 46-34 36 4 36 42 0 34-14 60-32 12-66-6z" fill="#8a6f4d"/><path d="M400 200q30 14 62 6l4 12q-34 12-68-4z" fill="#5f4a30"/><path d="M412 124q-6 34 0 66M440 116q8 38 2 86M464 130q2 30-6 62" fill="none" stroke="#6f5638" stroke-width="3.5"/>
  <g fill="#fff">${Array.from({ length: 46 }, (_, i) => `<circle cx="${Math.round(((i * 0.618034) % 1) * 800)}" cy="${Math.round(((i * i * 0.0917 + i * 0.37) % 1) * 420)}" r="${1.6 + (i % 4) * 0.8}"/>`).join('')}</g></svg>`
/** It sat down, or it got here. No scare either way: the lights go down, and it is quiet. */
function finish(how: 'sat' | 'came') {
  if (S?.kind !== 'you') return
  const was = S
  const L = getLang()
  const s = T[L]
  const lastRead = S.read[S.read.length - 1]
  record('scp-096', S.read.length)
  if (how === 'sat') remember('you-bag')
  end()
  const d = document.createElement('dialog')
  d.className = `hunt-end hunt-${how}`
  if (how === 'sat') {
    const [h, p, b] = s.end
    d.innerHTML = `<section aria-labelledby="hunt-h">${seated}<h2 id="hunt-h">${h}</h2><p class="hunt-p">${p}</p><button type="button">${b}</button></section>`
  } else {
    const [h, file, who, found, no, open, now, calm, again, close] = s.came
    d.innerHTML = `<section aria-labelledby="hunt-h"><h2 id="hunt-h">${h}</h2><p class="hunt-p">${s.why[was.bag ? 0 : 1]}</p><div class="hunt-pg"><p>${file}</p><dl><div><dt>${who}</dt><dd><s>${s.yours}</s> <b>SCP-096-1</b></dd></div><div><dt>${found}</dt><dd>${no}</dd></div><div><dt>${open}</dt><dd>${lastRead ? `SCP-${lastRead}` : s.none}</dd></div><div><dt>${now}</dt><dd>${calm}</dd></div></dl></div>
      <p class="hunt-ch"><button type="button" data-again>${again}</button><button type="button" class="is-2">${close}</button></p></section>`
  }
  d.querySelector('[data-again]')?.addEventListener('click', () => {
    S = { ...was, t: RUN - 16, bag: false }
    begin()
  })
  d.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => d.close()))
  d.addEventListener('close', () => d.remove())
  document.body.append(d)
  d.showModal()
  focusEnd(d.querySelector('section')!)
  void voice(how === 'sat' ? '096.you-sat' : '096.you-came', { through: 'radio', keep: true })
  if (how === 'came') hush({ f: 300, to: 40, type: 'lowpass', dur: 2.2, vol: 0.4 })
  else {
    if (hasSfx('tecido')) sfx('tecido')
    else hush({ f: 900, to: 300, q: 0.8, dur: 0.5, vol: 0.2, attack: 0.05 })
    note({ f: 220, to: 147, dur: 3.2, vol: 0.04, type: 'triangle', attack: 0.6, at: 0.5 })
  }
}
/** Called once at start-up: a reload of the tab does not shake it off. */
export function resumeChase(): void {
  if (S) return
  let v: Partial<Hunt> | null = null
  try {
    v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<Hunt> | null
  } catch {
    /* private mode, or something we did not write */
  }
  const ok = v && v.v === SHAPE && typeof v.t === 'number' && Array.isArray(v.read) && (v.kind === 'you' ? typeof v.from === 'number' : v.kind === 'her' && Array.isArray(v.gone) && v.gone.length === 3 && Array.isArray(v.calls) && Array.isArray(v.snaps) && v.snaps.length > 0)
  if (!ok) return save()
  S = v as Hunt
  begin()
}
if (import.meta.env.DEV) {
  // tests only: move the clock without waiting for it
  ;(window as unknown as Record<string, unknown>).__096 = { hunt, to: (t: number) => { if (S) S.t = t; draw() } }
}
