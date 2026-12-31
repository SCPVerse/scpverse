// SCP-914 (S9, J7): put a piece of this site in, pick a setting, wind the key, open the other door.
// What comes out can go back in, up to three times over; the test list itself goes in last. After the first test the lab
// starts sending orders: one easy, one that needs the same thing refined three times, and one the machine cannot do.
// No totals anywhere (M12): a brass plate says what to do, every test is written on a clipboard, what came
// out waits on a shelf, and a guard pencils in a suggestion when you are stuck, then collects the list.
import { work } from '../../ui/together'
import './style.css'
import { gsap } from 'gsap'
import { scpPage, tastePick, type PageCtx } from '../../ui/scp-page'
import { live } from '../../data/scps'
import { getMine, getNote, setNote } from '../../store'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { cap } from '../../ui/captions'
import { hush, note, stampSound } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import { svgOf } from '../../data/insignias'
import { arrowSvg, ITEMS, SETTINGS, type Fx } from './items'
import { CHAINS, CLUES, DULL, ENDS, nextOf, outOf, STEP_IDS, TOTAL, type Api, type Step } from './chains'
import { answerFor, hole, LIVING, newGame, ORDERS } from './more'

const HERE = [
  { en: 'Put something in the intake, choose a setting, wind the key and see what comes out.', 'pt-BR': 'Ponha uma coisa na entrada, escolha um ajuste, dê corda e veja o que sai.' },
  { en: 'The knob and the key turn with your finger or the mouse: grab them and go round. A tap or a press does it too.', 'pt-BR': 'O botão e a chave giram com o dedo ou com o mouse: segure e dê a volta. Um toque também serve.' },
  { en: 'Rough destroys, Coarse takes apart, 1:1 trades, Fine improves, Very Fine cannot be predicted.', 'pt-BR': 'Rough destrói, Coarse desmonta, 1:1 troca, Fine melhora, Very Fine ninguém prevê.' },
  { en: 'What came out can go back in. When the button is orange, one of the settings still changes it.', 'pt-BR': 'O que saiu pode voltar para a entrada. Botão laranja quer dizer que algum ajuste ainda muda aquilo.' },
  { en: 'Every test is written on the clipboard before the key turns, and what came out waits on the shelf. Tap a piece on the shelf to put it in the machine.', 'pt-BR': 'Todo teste vai para a prancheta antes de a chave girar, e o que saiu espera na prateleira. Toque numa peça da prateleira para pôr na máquina.' },
  { en: 'The lab leaves its orders on the brass plate. When what is in the output looks right, press “Send”.', 'pt-BR': 'O laboratório deixa os pedidos na placa de latão. Quando o que está na saída parecer certo, aperte “Mandar”.' },
  { en: 'Once the orders are answered, the list itself can go in, and the session ends. There is no way to lose.', 'pt-BR': 'Com os pedidos respondidos, a própria lista pode entrar na máquina, e a sessão acaba. Não dá para perder.' },
]
const T = {
  en: {
    mine: 'The badge in your folder now looks like this one. There is a button there to undo it.',
    plate: 'Put it in the intake. Choose a setting. Wind the key.',
    intake: 'Intake', output: 'Output', sets: 'Setting', key: 'Wind the key', tray: 'The bench: what can go in', send: 'Send', cant: 'Write “it cannot be done”', sent: 'Sent: {x}.', gOrder: 'For the lab: {x}, {c}.', gSend: 'I think the lab would take that one.', gNo: 'Between us: that order has no answer. Write that down.', logDone: 'The orders are answered. There is one thing on the bench that was not there before: the list.',
    start: 'In the file, refining takes 5 to 10 minutes. Here, a few seconds.',
    loaded: '{x} is in the booth. The door is shut.', busy: 'Refining. Nothing inside can be seen.',
    list: 'Today’s tests', hIn: 'In', hSet: 'Setting', hOut: 'Out', rule: 'The guard reads each line before the key turns.', live: 'Nothing alive goes in. Why?', hand: 'Put your hand in the intake', slack: 'Not wound enough yet. Keep turning.', pulled: 'The bell rang, the door moved and the guard pulled your arm back. There is a note for you on the clipboard.',
    caught: 'You pressed it. What happened next was removed from the list.',
    back: 'Put it back in', more: 'One of the settings can still change this.', fast: 'Run faster', shelf: 'The shelf: what already came out', toIn: 'Put in the intake: {x}',
    log: 'The test list', logSay: 'There is nothing left to test. Only one thing has not been in the machine yet: the list.', capGo: 'gears turning', capEnd: 'a bell: it is done',
    guard: 'Note from the guard', gPick: 'Start with any piece up there.', gWind: 'It is in. Now wind the key.', gTry: '{x} on {k}. Nobody has tried it.', gChain: '{x}: {c}.', gLog: 'Only the list is left. Put it in.',
    over: 'List collected. The tests approved for today are over.', by: 'Guard, cell 109-B', again: 'Clip on a new sheet', copy: 'Take a copy of the list', card: 'SCP-914, test list', signed: 'Collected and signed',
  },
  'pt-BR': {
    mine: 'O crachá da sua pasta ficou igual a este. Lá tem um botão para desfazer.',
    plate: 'Ponha na entrada. Escolha o ajuste. Dê corda.',
    intake: 'Entrada (Intake)', output: 'Saída (Output)', sets: 'Ajuste', key: 'Dar corda', tray: 'A bancada: o que pode entrar', send: 'Mandar', cant: 'Escrever “não dá”', sent: 'Mandado: {x}.', gOrder: 'Para o laboratório: {x}, {c}.', gSend: 'Acho que esse aí o laboratório aceita.', gNo: 'Cá entre nós: esse pedido não tem resposta. Escreva isso.', logDone: 'Os pedidos foram respondidos. Na bancada tem uma coisa que não estava lá antes: a lista.',
    start: 'Na ficha, refinar leva de 5 a 10 minutos. Aqui, alguns segundos.',
    loaded: '{x} está na cabine. A porta fechou.', busy: 'Refinando. Não dá para ver nada lá dentro.',
    list: 'Testes de hoje', hIn: 'Entrada', hSet: 'Ajuste', hOut: 'Saída', rule: 'O guarda lê cada linha antes de a chave girar.', live: 'Nada vivo entra. Por quê?', hand: 'Pôr a mão na entrada', slack: 'Falta corda. Continue girando.', pulled: 'O sino tocou, a porta andou e o guarda puxou o seu braço. Tem um bilhete para você na prancheta.',
    caught: 'Você apertou. O que aconteceu depois foi removido da lista.',
    back: 'Pôr de volta', more: 'Um dos ajustes ainda muda isto.', fast: 'Mais rápido', shelf: 'A prateleira: o que já saiu', toIn: 'Pôr na entrada: {x}',
    log: 'A lista de testes', logSay: 'Não sobrou nada para testar. Só uma coisa ainda não entrou na máquina: a própria lista.', capGo: 'engrenagens girando', capEnd: 'um sino: terminou',
    guard: 'Bilhete do guarda', gPick: 'Comece por qualquer peça ali em cima.', gWind: 'Já está lá dentro. Agora dê corda.', gTry: '{x} em {k}. Ninguém testou.', gChain: '{x}: {c}.', gLog: 'Só falta a lista. Ponha ela lá dentro.',
    over: 'Lista recolhida. Os testes aprovados para hoje acabaram.', by: 'Guarda da cela 109-B', again: 'Prender uma folha nova', copy: 'Levar uma cópia da lista', card: 'SCP-914, lista de testes', signed: 'Recolhida e assinada',
  },
}
const SIGN = '<svg viewBox="0 0 190 56" width="170" aria-hidden="true"><path d="M8 40C18 4 34 4 28 34c-3 14-10 12-6 0 6-16 18-16 18-6 0 12 8 10 12 0 3-8 9-8 9 0s7 10 12 0c6-14 12-28 16-24s-8 34-4 36 10-22 18-20-2 14 6 14 10-14 16-12-2 12 6 12c14 0 20-12 52-16M20 50c44-8 92-8 138-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'

// ------------------------------------------------------------------ gear train: every pair really meshes
interface Gear { x: number; y: number; n: number; r: number; phase: number; ratio: number; tone: number }
const MOD = 7.4
function train(): Gear[] {
  const gears: Gear[] = [{ x: 330, y: 250, n: 34, r: (34 * MOD) / 2, phase: 0, ratio: 1, tone: 0 }]
  const add = (from: number, n: number, deg: number, tone: number) => {
    const a = gears[from]
    const th = (deg * Math.PI) / 180
    const r = (n * MOD) / 2
    // teeth of one must meet the gaps of the other along the line between the centres
    const pA = ((th - a.phase) * a.n) / (2 * Math.PI)
    const phase = th + Math.PI - ((0.5 - pA) * 2 * Math.PI) / n
    gears.push({ x: a.x + Math.cos(th) * (a.r + r), y: a.y + Math.sin(th) * (a.r + r), n, r, phase, ratio: (-a.ratio * a.n) / n, tone })
  }
  add(0, 16, -28, 1)
  add(1, 20, 62, 2)
  add(2, 14, 110, 0)
  add(0, 18, 205, 2)
  add(4, 13, 100, 1)
  add(5, 15, 75, 0)
  add(0, 11, 95, 1)
  add(1, 12, -20, 0)
  add(0, 9, 260, 2)
  return gears
}
const TONES = [['#e09661', '#a35c31'], ['#d3dbd6', '#8f9c96'], ['#c07a49', '#7e4524']]
function gearPath(g: Gear): string {
  const ro = g.r + MOD * 0.82
  const ri = g.r - MOD * 0.95
  let d = ''
  for (let i = 0; i < g.n; i++) {
    const s = (Math.PI * 2) / g.n
    const a = i * s
    const p = (rad: number, k: number) => `${(Math.cos(a + k * s) * rad).toFixed(1)} ${(Math.sin(a + k * s) * rad).toFixed(1)}`
    d += `${i ? 'L' : 'M'}${p(ri, -0.27)}L${p(ro, -0.12)}L${p(ro, 0.12)}L${p(ri, 0.27)}`
  }
  d += 'Z'
  // holes, cut out with even-odd
  const spokes = g.n > 22 ? 6 : g.n > 14 ? 5 : 0
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2
    const hr = g.r * 0.2
    const cx = Math.cos(a) * g.r * 0.56
    const cy = Math.sin(a) * g.r * 0.56
    d += `M${(cx + hr).toFixed(1)} ${cy.toFixed(1)}A${hr} ${hr} 0 1 0 ${(cx - hr).toFixed(1)} ${cy.toFixed(1)}A${hr} ${hr} 0 1 0 ${(cx + hr).toFixed(1)} ${cy.toFixed(1)}Z`
  }
  return d
}
const GEARS = train()
const LOG = '<span class="c9-log"><i></i><i></i><i></i><i></i><i></i><b></b></span>'
/** The big winding key, seen from the front: two wings on a square shaft. One wing carries a dot, so a full turn shows. */
const KEY = '<svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="53" fill="#22110a"/><g fill="#cfd6d1" stroke="#5c6863" stroke-width="2" fill-rule="evenodd"><path d="M46 47C38 32 8 34 8 55s30 23 38 8zM38 55c0 7-19 7-19 0s19-7 19 0z"/><path d="M64 47c8-15 38-13 38 8s-30 23-38 8zM72 55c0 7 19 7 19 0s-19-7-19 0z"/><circle cx="55" cy="55" r="14"/></g><path d="M50 50h10v10H50z" fill="#22110a"/><circle cx="97" cy="55" r="2.600" fill="#9a2f17"/></svg>'
/** An open hand: four fingers and a thumb. */
const HAND = '<svg class="g9-hand" viewBox="0 0 100 150" width="96" aria-hidden="true"><g fill="none" stroke="#c98f6b" stroke-linecap="round" stroke-width="13"><path d="M33 66L26 24M48 62V12M63 63l5-46M77 72l11-36"/><path d="M30 96L8 70" stroke-width="15"/></g><path d="M26 62h58c2 20-2 40-14 50H40C30 104 24 88 26 62z" fill="#c98f6b"/><path d="M36 104h38v46H36z" fill="#c98f6b"/><path d="M30 122h50v28H30z" fill="#24524a"/></svg>'
const CHAIR = '<svg viewBox="0 0 80 110" width="78" aria-hidden="true"><path d="M20 4v100M20 60h42v44M20 60V8h8v52" fill="none" stroke="#d58550" stroke-width="7"/><path d="M16 56h50v9H16z" fill="#f0a56a"/></svg>'
function machineSvg(): string {
  const tube = (d: string) => `<path d="${d}" fill="none" stroke="#7b4122" stroke-width="30"/><path d="${d}" fill="none" stroke="#d58550" stroke-width="22"/><path d="${d}" fill="none" stroke="#f3b688" stroke-width="5" transform="translate(-4 -4)"/>`
  return `<svg viewBox="0 0 720 500" aria-hidden="true" focusable="false">
    <defs>${TONES.map(([a, b], i) => `<linearGradient id="g9t${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs>
    ${tube('M-40 330H60V440H160')}${tube('M760 330H664V440H560')}${tube('M-40 390H20V480H200')}${tube('M760 390H704V480H520')}
    <path d="M70 60H650V500H70Z" fill="#0f2622"/><path d="M70 60H650V500H70Z" fill="none" stroke="#7b4122" stroke-width="10"/>
    ${GEARS.map((g, i) => `<g class="gear" data-i="${i}" transform="translate(${g.x.toFixed(1)} ${g.y.toFixed(1)})"><g class="gr"><path fill-rule="evenodd" d="${gearPath(g)}" fill="url(#g9t${g.tone})" stroke="#0b1a17" stroke-width="1.5"/></g><circle r="${Math.max(6, g.r * 0.13).toFixed(1)}" fill="#eef2ef" stroke="#0b1a17" stroke-width="2"/></g>`).join('')}
    <g transform="translate(${GEARS[0].x} ${GEARS[0].y})"><circle r="58" fill="#0f2622" stroke="#7b4122" stroke-width="7"/><path class="spring" fill="none" stroke="#eef2ef" stroke-width="3.4" stroke-linecap="round"/><circle r="8" fill="#e09a67" stroke="#0b1a17" stroke-width="2"/></g>
    ${['M-40 330H60V440H160', 'M-40 390H20V480H200', 'M560 440H664V330H760', 'M520 480H704V390H760'].map((d) => `<path class="flow" d="${d}" fill="none" stroke="#ffe9b0" stroke-width="9" stroke-linecap="round" stroke-dasharray="26 210"/>`).join('')}
    <path d="M70 60H650" stroke="#e09a67" stroke-width="16"/>
  </svg>`
}

/** The mainspring: `w` from slack to fully wound. */
const springPath = (w: number) => {
  const turns = 3 + w * 5
  const end = 50 - w * 14
  let d = ''
  for (let i = 0; i <= 90; i++) {
    const k = i / 90
    const a = k * turns * Math.PI * 2
    const q = 9 + (end - 9) * k
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`
  }
  // it is hooked to the drum: that end never moves
  return `${d}L52 0`
}
const BELL = '<svg class="ding" viewBox="0 0 24 26" width="20" height="22" aria-hidden="true"><path d="M12 3c6 0 7 5 7.500 11 .2 3 1.500 4 2.500 6H2c1-2 2.300-3 2.500-6C5 8 6 3 12 3z" fill="#f6dc8e" stroke="#5b3f0e" stroke-width="1.600"/><circle cx="12" cy="22.500" r="2.500" fill="#5b3f0e"/><path d="M12 0v3" stroke="#5b3f0e" stroke-width="2.500"/></svg>'
/** Speed of the train, shake and roughness of each setting. */
const HOW = [{ v: 0.075, q: 3, f: 420 }, { v: 0.058, q: 2, f: 560 }, { v: 0.05, q: 0.7, f: 760 }, { v: 0.036, q: 0.4, f: 1050 }, { v: 0.12, q: 1.6, f: 1500 }]
interface Lab { n: number; tries: number }
type Found = Record<string, number[]>
const chainNote = () => getNote<string[]>('914.chain', []).filter((i) => STEP_IDS.includes(i))
const isFound = (id: string) => {
  const p = id.split('.')
  return p.length === 2 ? !!getNote<Found>('914.found', {})[p[0]]?.includes(Number(p[1])) : chainNote().includes(id)
}
const total = () => ITEMS.reduce((n, it) => n + it.out.filter((_, k) => isFound(`${it.id}.${k}`)).length, 0) + chainNote().length
/** Every test of this sheet, oldest first: what went in, a dot and the setting. The sheet can be changed; what you found cannot. */
const sheet = (): string[] => {
  const kept = getNote<string[] | null>('914.log', null)
  if (kept) return kept
  // somebody who was here before the clipboard: what they found, written down in order
  const f = getNote<Found>('914.found', {})
  return [...ITEMS.flatMap((it) => (f[it.id] ?? []).map((k) => `${it.id}.${k}`)), ...chainNote()]
}
/** In the intake: a piece of the tray, an output on its way back, or the log itself. */
type Load = { i: number } | { id: string } | 'log'

export const view = () => {
  let item: Load | null = null
  let set = 2
  let shown: string | null = null
  let busy = false
  let over = false
  setHere(...HERE)

  const mount = (ctx: PageCtx) => {
    const L = ctx.L
    const s = T[L]
    const { root, main } = ctx
    const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
    const up = (x: string) => x[0].toUpperCase() + x.slice(1)
    const say = (x: string) => ($('.g9-say').textContent = x)
    let fxOff: (() => void)[] = []
    const clearFx = () => {
      fxOff.forEach((f) => f())
      fxOff = []
    }
    busy = over = false
    root.classList.remove('is-closed')

    // ---- gears
    const rot = [...main.querySelectorAll<SVGGElement>('.gr')]
    const drive = { a: 0, v: 0, w: 0 }
    const spring = $('.spring')
    let tight = -1
    const wind = () => {
      if (Math.abs(drive.w - tight) < 0.004) return
      tight = drive.w
      spring.setAttribute('d', springPath(drive.w))
    }
    wind()
    const real = (name: Parameters<typeof sfx>[0], vol: number, at = 0) => hasSfx(name) && !!sfx(name, { vol, at })
    const place = () => rot.forEach((el, i) => el.setAttribute('transform', `rotate(${(((GEARS[i].phase + drive.a * GEARS[i].ratio) * 180) / Math.PI).toFixed(2)})`))
    place()
    let raf = 0
    let lastTick = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      wind()
      if (Math.abs(drive.v) < 0.0002) return
      drive.a += drive.v
      place()
      const k = Math.floor(drive.a * 9)
      if (k !== lastTick) {
        lastTick = k
        note({ f: 1900 + (k % 3) * 260, to: 900, type: 'square', dur: 0.025, vol: 0.012, pan: ((k % 5) - 2) / 4 })
        if (k % 4 === 0) hush({ f: 700, q: 4, dur: 0.07, vol: 0.05 })
      }
    }
    if (!ctx.reduced) raf = requestAnimationFrame(loop)

    // ---- effects some outputs have on the page itself
    const listen = <K extends keyof DocumentEventMap>(t: EventTarget, k: K, fn: (e: DocumentEventMap[K]) => void) => {
      t.addEventListener(k, fn as EventListener)
      fxOff.push(() => t.removeEventListener(k, fn as EventListener))
    }
    /** Where the visitor is: the pointer, or whatever the Tab key is on. */
    const follow = (fn: (x: number, y: number) => void) => {
      listen(document, 'pointermove', (e) => fn(e.clientX, e.clientY))
      listen(document, 'focusin', (e) => {
        const r = (e.target as HTMLElement).getBoundingClientRect()
        fn(r.left + r.width / 2, r.top + r.height / 2)
      })
    }
    const MEL = [587.33, 698.46, 880, 783.99, 698.46, 659.25, 587.33, 440, 523.25, 587.33]
    const run = (fx: Fx | undefined, box: HTMLElement) => {
      const next = box.querySelector<HTMLAnchorElement>('[data-next]')
      if (next) {
        const others = live.filter((x) => x.id !== '914')
        const pick = tastePick('914') ?? others[Math.floor(Math.random() * others.length)]
        next.href = pick.route!
        next.textContent = `SCP-${pick.id}`
      }
      if (fx === 'lights') {
        const b = box.querySelector<HTMLElement>('[data-lights]')!
        b.setAttribute('aria-pressed', String(root.classList.contains('is-dark')))
        listen(b, 'click', () => {
          b.setAttribute('aria-pressed', String(root.classList.toggle('is-dark')))
          note({ f: 900, to: 300, type: 'square', dur: 0.04, vol: 0.05 })
        })
      } else if (fx === 'click') {
        listen(box.querySelector('[data-click]')!, 'click', () => note({ f: 1500, to: 500, type: 'square', dur: 0.03, vol: 0.06 }))
      } else if (fx === 'auto') {
        const b = box.querySelector<HTMLElement>('.o-auto')!
        const t = window.setInterval(() => {
          if (!ctx.reduced) gsap.fromTo(b, { scale: 1 }, { scale: 0.9, duration: 0.09, yoyo: true, repeat: 1 })
          note({ f: 700, to: 320, type: 'square', dur: 0.03, vol: 0.03 })
        }, 2000)
        fxOff.push(() => clearInterval(t))
      } else if (fx === 'flee') {
        const b = box.querySelector<HTMLElement>('[data-flee]')!
        let x = 0
        let y = 0
        const flee = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return
          const r = b.getBoundingClientRect()
          const dx = r.left + r.width / 2 - e.clientX
          const dy = r.top + r.height / 2 - e.clientY
          if (Math.hypot(dx, dy) > 110) return
          const h = box.getBoundingClientRect()
          const mx = Math.max(0, (h.width - r.width) / 2)
          const my = Math.max(0, (h.height - r.height) / 2)
          x = Math.max(-mx, Math.min(mx, x + Math.sign(dx || 1) * 70))
          y = Math.max(-my, Math.min(my, y + Math.sign(dy || 1) * 50))
          // cornered: it jumps to the other side
          if (Math.abs(x) >= mx - 1 && Math.abs(y) >= my - 1) {
            x = -x
            y = -y
          }
          gsap.to(b, { x, y, duration: ctx.reduced ? 0 : 0.16, ease: 'power3.out' })
        }
        listen(document, 'pointermove', flee)
        listen(b, 'click', () => say(s.caught))
      } else if (fx === 'stamp') {
        const m = $('.g9-m')
        listen(m, 'click', (e) => {
          const own = (e.target as HTMLElement).closest('button, a')
          // the stamp itself, pressed with a key, lands somewhere on the machine
          const byKey = !!own?.matches('[data-stamp]') && !e.detail
          if (own && !own.matches('[data-stamp]')) return
          const r = m.getBoundingClientRect()
          const d = document.createElement('span')
          d.className = 'g9-stamp'
          d.style.left = `${byKey ? r.width * (0.1 + Math.random() * 0.8) : e.clientX - r.left}px`
          d.style.top = `${byKey ? r.height * (0.2 + Math.random() * 0.6) : e.clientY - r.top}px`
          d.style.rotate = `${Math.random() * 50 - 25}deg`
          d.innerHTML = svgOf('keter')
          m.append(d)
          stampSound()
          if (m.querySelectorAll('.g9-stamp').length > 14) m.querySelector('.g9-stamp')!.remove()
        })
        fxOff.push(() => m.querySelectorAll('.g9-stamp').forEach((x) => x.remove()))
      } else if (fx === 'cycle') {
        const b = box.querySelector<HTMLElement>('[data-cycle]')!
        let k = 0
        const t = window.setInterval(() => {
          k++
          const c = (['safe', 'keter', 'euclid'] as const)[k % 3]
          b.innerHTML = `<span class="o-seal is-${c}">${svgOf(c)}</span>`
        }, 1600)
        fxOff.push(() => clearInterval(t))
      } else if (fx === 'gauge') {
        const tag = document.createElement('span')
        tag.className = 'g9-gauge'
        tag.hidden = true
        root.append(tag)
        root.classList.add('is-gauge')
        follow((X, Y) => {
          tag.hidden = false
          tag.textContent = `${(X / 37.8).toFixed(2)} × ${(Y / 37.8).toFixed(2)} cm`
          tag.style.transform = `translate(${Math.min(innerWidth - 150, X + 18)}px, ${Y + 18}px)`
        })
        fxOff.push(() => {
          tag.remove()
          root.classList.remove('is-gauge')
        })
      } else if (fx === 'ghost') {
        const gh = document.createElement('span')
        gh.className = 'g9-ghost'
        gh.setAttribute('aria-hidden', 'true')
        gh.innerHTML = arrowSvg.replace('width="48" height="58"', 'width="18" height="22"')
        root.append(gh)
        const p = { x: innerWidth * 0.7, y: innerHeight * 0.4 }
        gsap.set(gh, p)
        // it mirrors you, a moment late
        follow((X, Y) => gsap.to(gh, { x: innerWidth - X, y: Y, duration: ctx.reduced ? 0 : 0.7, ease: 'power2.out', overwrite: true }))
        fxOff.push(() => gh.remove())
      } else if (fx === 'title') {
        const h = $('h1')
        listen(h, 'pointerover', (e) => {
          const sp = (e.target as HTMLElement).closest<HTMLElement>('h1 span')
          if (!sp) return
          const n = Number(sp.dataset.r ?? 0) + 360
          sp.dataset.r = String(n)
          sp.style.transform = `rotate(${n}deg)`
          note({ f: 1400 + Math.random() * 600, to: 800, type: 'square', dur: 0.03, vol: 0.02 })
        })
      } else if (fx === 'waves') {
        listen(box, 'click', (e) => {
          const w = (e.target as HTMLElement).closest<HTMLElement>('[data-wave]')
          if (w) note({ f: [293.66, 349.23, 440][Number(w.dataset.wave)], type: 'triangle', dur: 1.4, vol: 0.12 })
        })
      } else if (fx === 'musicbox') {
        listen(box.querySelector('[data-box]')!, 'click', () =>
          MEL.forEach((f, i) => {
            note({ f: f * 2, dur: 1.1, vol: 0.05, at: i * 0.34 })
            note({ f: f * 4, dur: 0.5, vol: 0.012, at: i * 0.34 })
          }),
        )
      } else if (fx === 'hush') hush({ f: 4000, type: 'highpass', dur: 1.6, vol: 0.06, attack: 0.2 })
    }

    // ---- the title of the page really goes: while it is in the machine there is a gap up there
    const h1 = $('h1')
    const letters = (t: string) => [...t].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')
    const title = (k: number | null | 'away') => {
      h1.classList.toggle('is-away', k === 'away')
      h1.classList.toggle('is-bits', k === 0)
      h1.classList.toggle('is-long', k === 3)
      const t = k === 1 ? '-149CPS' : k === 2 ? 'SCP-915' : k === 3 ? (L === 'en' ? 'THE CLOCKWORKS' : 'A MÁQUINA DE ENGRENAGENS') : 'SCP-914'
      if (h1.textContent!.replace(/\u00a0/g, ' ') !== t) h1.innerHTML = letters(t)
    }
    const ding = (which: 'in' | 'out', at = 0) => ctx.later(at, () => {
      const b = $(`.b-${which} .ding`)
      b.classList.remove('is-on')
      void b.getBoundingClientRect()
      b.classList.add('is-on')
      if (real('sino-mao', 0.35)) return
      note({ f: which === 'in' ? 2093 : 1568, dur: 1.4, vol: 0.05 })
      note({ f: which === 'in' ? 3140 : 2349, dur: 0.8, vol: 0.025, at: 0.02 })
    })
    const doorSound = () => real('porta-metal', 0.4) || hush({ f: 300, type: 'lowpass', dur: 0.3, vol: 0.16 })

    // ---- the lab: a slip of paper over the brass plate
    const lab = () => getNote<Lab>('914.order', { n: 0, tries: 0 })
    const labDone = () => lab().n >= ORDERS.length
    const paintLab = (fresh = false) => {
      const el = $('.slip')
      const o = ORDERS[lab().n]
      const on = !!o && sheet().length > 0 && !over
      el.hidden = !on
      $('.plate').classList.toggle('is-under', on)
      if (!on) return
      $('.slip p').textContent = o.t[L]
      // never "disabled": it is often the button under the finger, and the focus would fall off the page
      $('.send').setAttribute('aria-disabled', String(busy || !shown))
      $('.cant').hidden = !!o.ok.length || !lab().tries
      if (fresh) {
        if (!ctx.reduced) gsap.fromTo(el, { y: -26, rotate: -5, opacity: 0 }, { y: 0, rotate: -0.6, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' })
        if (!real('papel', 0.5)) hush({ f: 4200, to: 2600, q: 0.8, dur: 0.22, vol: 0.12 })
      }
    }
    const nextOrder = (yes: string) => {
      setNote('914.order', { n: lab().n + 1, tries: 0 })
      say(yes)
      ;[392, 523, 659].forEach((f, i) => note({ f, dur: 0.7, vol: 0.05, at: 0.2 + i * 0.13, type: 'triangle' }))
      // the order leaves with the button that was pressed: the bench is where the next one begins
      if ($('.slip').contains(document.activeElement)) $('.tray button').focus({ preventScroll: true })
      $('.slip').hidden = true
      ctx.later(ctx.reduced ? 300 : 2600, () => {
        if (over) return
        paintLab(true)
        paintTray()
        if (labDone()) {
          pencil(s.logDone)
          nudge('.tray')
        }
      })
    }
    const sendLab = () => {
      const o = ORDERS[lab().n]
      if (!o || busy || over || !shown) return
      const id = shown
      const thing = s.sent.replace('{x}', outOf(id)!.name[L])
      clearFx()
      shown = null
      $('.back').hidden = true
      const el = outBox.firstElementChild
      const answer = () => {
        outBox.innerHTML = ''
        if (o.ok.includes(id)) return nextOrder(`${thing} ${o.yes[L]}`)
        const l = lab()
        setNote('914.order', { ...l, tries: l.tries + 1 })
        // nearly: the right road, stopped too soon
        const near = !!o.path && o.path.startsWith(id)
        const no = o.ok.length ? o.no[near ? o.no.length - 1 : l.tries % Math.max(1, o.no.length - (o.path.length > 8 ? 1 : 0))] : o.no[l.tries % o.no.length]
        say(`${thing} ${no[L]}`)
        note({ f: 220, to: 196, dur: 0.5, vol: 0.07, type: 'triangle' })
        paintLab()
        paintShelf()
      }
      if (!real('papel-grande', 0.4)) hush({ f: 900, to: 2400, q: 1, dur: 0.3, vol: 0.12 })
      paintLab()
      if (!el || ctx.reduced) return answer()
      gsap.to(el, { x: 260, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: answer })
    }

    // ---- state on screen
    const paintSets = () => {
      main.querySelectorAll<HTMLElement>('.sets button').forEach((b, i) => {
        b.setAttribute('aria-checked', String(i === set))
        b.tabIndex = i === set ? 0 : -1
      })
      $('.knob').style.rotate = `${angleOf(set)}deg`
    }
    const angleOf = (i: number) => (i - 2) * 52
    const pickSet = (i: number) => {
      set = i
      hush({ f: 1800, q: 5, dur: 0.05, vol: 0.12 })
      paintSets()
    }
    /** Something round under a finger: it turns by as much as the finger goes round its middle, from where it was taken. */
    const turning = (el: HTMLElement, mid: HTMLElement | SVGElement, o: { ready: () => boolean; move: (by: number) => void; end: (moved: boolean, e: PointerEvent) => void }) =>
      el.addEventListener('pointerdown', (e) => {
        if (e.button || !e.isPrimary || !o.ready()) return
        const r = mid.getBoundingClientRect()
        const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2]
        const at = (q: PointerEvent) => (Math.atan2(q.clientY - cy, q.clientX - cx) * 180) / Math.PI
        let last = at(e)
        let moved = false
        el.setPointerCapture(e.pointerId)
        const move = (q: PointerEvent) => {
          if (q.pointerId !== e.pointerId) return
          if (Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY) > 5) moved = true
          const a = at(q)
          const by = ((a - last + 540) % 360) - 180
          last = a
          // right over the middle a pixel would be half a turn
          if (Math.hypot(q.clientX - cx, q.clientY - cy) > 9) o.move(by)
        }
        const end = (q: PointerEvent) => {
          if (q.pointerId !== e.pointerId) return
          el.removeEventListener('pointermove', move)
          el.removeEventListener('pointerup', end)
          el.removeEventListener('pointercancel', end)
          o.end(moved, q)
        }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerup', end)
        el.addEventListener('pointercancel', end)
      })
    const knob = $('.knob')
    let held = 0
    turning(knob, knob, {
      ready: () => {
        if (over) return false
        held = angleOf(set)
        knob.classList.add('is-held')
        return true
      },
      move: (by) => {
        // it stops at Rough and at Very Fine, and comes back as soon as the finger does
        held = Math.max(-104, Math.min(104, held + by))
        const near = Math.max(0, Math.min(4, Math.round(held / 52) + 2))
        if (near !== set) pickSet(near)
        knob.style.rotate = `${held}deg`
      },
      end: (moved, e) => {
        knob.classList.remove('is-held')
        if (moved || e.type === 'pointercancel') return paintSets()
        // a tap turns it one word to the side that was tapped
        const r = knob.getBoundingClientRect()
        pickSet(Math.max(0, Math.min(4, set + (e.clientX < r.left + r.width / 2 ? -1 : 1))))
      },
    })
    // the key: a ratchet. Clockwise winds the spring, back only clicks, and the machine starts when it is let go
    const key = $<HTMLButtonElement>('.key')
    const wing = $('.key svg')
    const hand = { a: 0 }
    const paintKey = () => (wing.style.rotate = `${hand.a}deg`)
    let notch = 0
    let dragged = false
    const need = () => (getNote('914.fast', false) ? 120 : 300)
    turning(key, wing, {
      ready: () => {
        dragged = false
        return !busy && !over && !!item
      },
      move: (by) => {
        if (busy) return
        const was = drive.w
        if (by > 0) {
          const go = Math.min(by, (1 - was) * need())
          drive.w = Math.min(1, was + go / need())
          hand.a += go
          if (was < 1 && drive.w >= 0.999) {
            drive.w = 1
            hush({ f: 500, q: 3, dur: 0.09, vol: 0.2 })
          }
        } else hand.a += by
        paintKey()
        wind()
        const n = Math.floor(hand.a / 24)
        if (n === notch) return
        notch = n
        hush({ f: by > 0 ? 2300 + drive.w * 1000 : 1700, q: 6, dur: 0.03, vol: by > 0 ? 0.1 : 0.05 })
        if (by > 0) note({ f: 150 + drive.w * 80, to: 120 + drive.w * 80, dur: 0.05, vol: 0.05, type: 'triangle' })
      },
      end: (moved) => {
        dragged = moved
        if (!moved || busy) return
        if (drive.w >= 0.97) refine(true)
        else if (drive.w > 0.02) say(s.slack)
      },
    })
    // ---- a hand in the empty booth: the guard answers with what the file says of that setting
    const living = () => {
      const t = LIVING[set][L]
      pencil('')
      pencil(t)
    }
    let reach = 0
    const reachIn = () => {
      if (busy || over || item) return
      living()
      // on a wide screen the note itself is in sight, on the clipboard
      if (innerWidth > 1080) say(s.pulled)
      ding('in')
      const box = $('.b-in .booth-in')
      const mine = ++reach
      box.innerHTML = HAND
      if (!ctx.reduced) {
        $('.b-in').classList.add('is-near')
        doorSound()
      }
      ctx.later(ctx.reduced ? 2400 : 1500, () => {
        if (mine !== reach) return
        $('.b-in').classList.remove('is-near')
        if (!item) box.innerHTML = ''
      })
    }
    /** Nothing left to try, or nobody left to answer: the list may go in. */
    const full = () => total() >= Math.min(TOTAL, 54) || labDone()
    const paintTray = () => {
      main.querySelectorAll<HTMLButtonElement>('.tray button').forEach((b) => {
        const on = b.dataset.item === 'log' ? item === 'log' : !!item && item !== 'log' && 'i' in item && String(item.i) === b.dataset.item
        b.setAttribute('aria-pressed', String(on))
        b.disabled = busy || over
        b.classList.toggle('is-out', on)
      })
      const last = full() && sheet().length > 0
      $('.hand').hidden = busy || over || !!item
      $('.tray ul').classList.toggle('is-full', last)
      $('.t-log').hidden = !last
      $('.key').setAttribute('aria-disabled', String(busy || over || !item))
      const runs = getNote('914.runs', 0)
      const f = $<HTMLButtonElement>('.fast')
      f.hidden = runs < 3
      f.setAttribute('aria-pressed', String(getNote('914.fast', false)))
      $<HTMLButtonElement>('.back').disabled = busy
      paintLab()
    }
    /** One line of the list: what went in, the setting, what came out. */
    const test = (t: string) => {
      const at = t.lastIndexOf('.')
      const from = t.slice(0, at)
      const k = parseInt(t.slice(at + 1))
      const o = outOf(t)
      const list = from === 'log'
      return { k, in: list ? s.log : (ITEMS.find((q) => q.id === from) ?? outOf(from))!.name[L], out: list ? ENDS[k][L] : (o ?? DULL[k]).name[L], id: o && t }
    }
    /** open: the line of the test that is running. It is written before the key turns, as the guards want it. */
    const paintList = (fresh = false, open?: { in: string; k: number }) => {
      const rows = sheet().slice().reverse().map((t, i) => {
        const r = test(t)
        return `<tr${fresh && !i ? ' class="is-out"' : ''}><td>${r.in}</td><td>${SETTINGS[r.k]}</td><td>${r.id ? `<button type="button" data-see="${r.id}">${r.out}</button>` : `<span>${r.out}</span>`}</td></tr>`
      })
      if (open) rows.unshift(`<tr class="is-new"><td>${open.in}</td><td>${SETTINGS[open.k]}</td><td></td></tr>`)
      // the empty lines of the form
      for (let i = rows.length; i < 6; i++) rows.push('<tr class="is-blank" aria-hidden="true"><td></td><td></td><td></td></tr>')
      $('.cb tbody').innerHTML = rows.join('')
      if (fresh || open) $('.cb-s').scrollTop = 0
    }
    /** What came out before and is in neither booth. */
    let onShelf = -1
    const paintShelf = () => {
      const inside = item && item !== 'log' && 'id' in item ? item.id : null
      const all = [...ITEMS.flatMap((it) => it.out.map((_, k) => `${it.id}.${k}`)).filter(isFound), ...chainNote()].filter((id) => id !== shown && id !== inside)
      $('.shelf').hidden = !all.length
      $('.shelf ul').innerHTML = all.map((id) => `<li><span inert>${outOf(id)!.html(L)}</span><button type="button" data-put="${id}" aria-label="${s.toIn.replace('{x}', outOf(id)!.name[L])}" title="${outOf(id)!.name[L]}"></button></li>`).join('')
      main.querySelectorAll<HTMLElement>('.shelf li > span > *').forEach((el) => {
        const { w, h } = measure(el)
        el.style.scale = String(Math.min(0.72, 66 / Math.max(1, w), 66 / Math.max(1, h)))
      })
      // on a wide screen the shelf sits under the fold: when a piece lands there, show it
      if (onShelf >= 0 && all.length > onShelf && innerWidth > 820) ctx.later(80, () => $('.shelf').scrollIntoView({ block: 'nearest', behavior: ctx.reduced ? 'auto' : 'smooth' }))
      onShelf = all.length
    }
    const shake = () => {
      if (!ctx.reduced) gsap.fromTo('.g9-m, .g9-p', { x: -4 }, { x: 0, duration: 0.9, ease: 'elastic.out(1.2, 0.18)', clearProps: 'x' })
    }
    const api = (): Api => ({
      L, root, machine: $('.g9-m'), reduced: ctx.reduced, say, note, shake, on: listen, off: (f) => fxOff.push(f),
      visits: Object.values(getMine().seen).reduce((a, b) => a + b.n, 0),
      tune: [...ITEMS.flatMap((it, i) => (getNote<Found>('914.found', {})[it.id] ?? []).map((k) => i * 2 + k)), ...chainNote().map((id) => STEP_IDS.indexOf(id))],
    })
    const outBox = $('.b-out .booth-in')
    /** How much room a thing needs around its middle. */
    const measure = (el: Element) => {
      const c = el.getBoundingClientRect()
      const [x, y] = [c.left + c.width / 2, c.top + c.height / 2]
      let [w, h] = [c.width, c.height]
      // loose pieces lie outside their own box, so every one is measured
      for (const q of el.querySelectorAll('*')) {
        if (q.parentElement?.closest('svg, .c9-list, .c9-snow')) continue
        const r = q.getBoundingClientRect()
        w = Math.max(w, 2 * (x - r.left), 2 * (r.right - x))
        h = Math.max(h, 2 * (y - r.top), 2 * (r.bottom - y))
      }
      return { x, y, w, h }
    }
    /** Fills the booth without anything being cut, on a small phone too. */
    const fit = (box: HTMLElement) => {
      const el = box.querySelector<HTMLElement>('.o-big')
      if (!el) return
      el.style.scale = '1'
      el.style.translate = 'none'
      // the booth slides its content in: measure it where it will stop
      const slide = el.parentElement!
      slide.style.animation = 'none'
      const b = box.getBoundingClientRect()
      const { x, y, w, h } = measure(el)
      el.style.translate = `${b.left + b.width / 2 - x}px ${b.top + b.height / 2 - y}px`
      el.style.scale = String(Math.min(innerWidth > 820 ? 1.45 : 1.1, (b.width - 8) / w, (b.height - 8) / h))
      slide.style.animation = ''
    }
    /** Shows an output. `dull` is a setting that did nothing new to it. */
    const deliver = (id: string, dull?: number) => {
      clearFx()
      const o = outOf(id)!
      const d = dull === undefined ? null : DULL[dull]
      shown = d && !d.keep ? null : id
      const html = o.html(L)
      outBox.innerHTML = `<div class="o-out"><div class="o-big">${d ? d.html(html) : html}</div></div>`
      $('.b-out').classList.remove('is-shut')
      const k = dull ?? parseInt(id.split('.').pop()!)
      const more = shown ? nextOf(id) !== null : false
      say(`${SETTINGS[k]}: ${(d ?? o).say[L]}${more && !d ? ` ${s.more}` : ''}`)
      const b = $('.back')
      b.hidden = !shown
      b.classList.toggle('is-hot', more)
      if (!d) (o as Step).act?.(outBox, api())
      fit(outBox)
      if (!d) run(o.fx, outBox)
      if (shown?.startsWith('word.') && shown.split('.').length === 2) {
        // the name of the thing itself, even when the setting did nothing new to it
        title(Number(shown.split('.')[1]))
        fxOff.push(() => title(null))
      }
      paintShelf()
      paintLab()
    }
    const nameOf = (l: Load) => (l === 'log' ? s.log : 'i' in l ? ITEMS[l.i].name[L] : outOf(l.id)!.name[L])
    const htmlOf = (l: Load) => (l === 'log' ? LOG : 'i' in l ? ITEMS[l.i].html(L) : `<span inert>${outOf(l.id)!.html(L)}</span>`)
    const load = (l: Load, from?: DOMRect) => {
      if (busy || over) return
      item = l
      reach++
      $('.b-in').classList.remove('is-near')
      if (l !== 'log' && 'i' in l && ITEMS[l.i].id === 'chess') newGame()
      title(l !== 'log' && 'i' in l && ITEMS[l.i].id === 'word' ? 'away' : null)
      const box = $('.b-in .booth-in')
      box.innerHTML = `<div class="o-big">${htmlOf(l)}</div>`
      const el = box.firstElementChild as HTMLElement
      fit(box)
      if (from && !ctx.reduced) {
        const b = box.getBoundingClientRect()
        gsap.from(el, { x: from.left + from.width / 2 - b.left - b.width / 2, y: Math.max(-260, Math.min(260, from.top - b.top)), duration: 0.5, ease: 'power3.out' })
      }
      $('.b-in').classList.remove('is-shut')
      ctx.later(ctx.reduced ? 0 : 620, () => {
        if (busy || item !== l) return
        $('.b-in').classList.add('is-shut')
        doorSound()
        // the file: a small bell when the Intake door shuts
        ding('in', ctx.reduced ? 0 : 520)
      })
      say(s.loaded.replace('{x}', up(nameOf(l))))
      paintTray()
      paintShelf()
    }
    const putBack = () => {
      if (busy || over || !shown) return
      const id = shown
      const from = outBox.getBoundingClientRect()
      clearFx()
      shown = null
      outBox.innerHTML = ''
      $('.back').hidden = true
      load({ id }, from)
      $('.key').focus({ preventScroll: true })
    }
    // ---- the end: the guard shuts the booths, signs the list and takes it
    /** quiet: the page opened, or changed language, with the list already signed. */
    const finish = (quiet = false) => {
      over = true
      root.classList.add('is-closed')
      main.querySelectorAll('.booth').forEach((b) => b.classList.add('is-shut'))
      if (!quiet) doorSound()
      pencil('')
      paintTray()
      const el = $('.cb-e')
      el.innerHTML = `<p>${s.over}</p><p class="cb-by">${SIGN}<span>${s.by}</span></p><div><button type="button" data-new>${s.again}</button><button type="button" data-take>${s.copy}</button></div>`
      el.hidden = false
      if (quiet) return say(s.over)
      hush({ f: 4200, to: 2600, q: 3, dur: 0.6, vol: 0.06, at: 0.5 })
      focusEnd(el)
      ctx.later(80, () => $('.cb').scrollIntoView({ block: 'nearest', behavior: ctx.reduced ? 'auto' : 'smooth' }))
    }
    const newSheet = () => {
      over = false
      setNote('914.log', [])
      setNote('914.order', { n: 0, tries: 0 })
      root.classList.remove('is-closed')
      main.querySelectorAll('.booth').forEach((b) => b.classList.remove('is-shut'))
      outBox.innerHTML = ''
      $('.cb-e').hidden = true
      hush({ f: 1200, to: 3000, q: 1, dur: 0.35, vol: 0.1 })
      paintTray()
      paintList()
      paintShelf()
      say(s.start)
      if (!ctx.reduced) gsap.from('.cb-p', { y: -40, rotate: -3, duration: 0.5, ease: 'power3.out', clearProps: 'all' })
      $('.tray button').focus({ preventScroll: true })
      $('.g9-m').scrollIntoView({ block: 'center', behavior: ctx.reduced ? 'auto' : 'smooth' })
    }
    const copy = () => {
      const text = sheet().slice(-6, -1).reverse().map(test).map((r) => `${r.in}, ${SETTINGS[r.k]}: ${r.out}.`).join(' ')
      void shareCard({
        file: 'scpverse-914', title: s.card, big: s.signed, colors: ['#14302b', '#f4efe3', '#f0a56a'], text,
        art: (c, w, h) => {
          c.fillStyle = '#0f2622'
          c.fillRect(0, 0, w, h)
          c.translate(w / 2 - 330 * 1.25, h / 2 - 270 * 1.25)
          c.scale(1.25, 1.25)
          for (const g of GEARS) {
            c.save()
            c.translate(g.x, g.y)
            c.rotate(g.phase)
            c.fillStyle = TONES[g.tone][0]
            c.fill(new Path2D(gearPath(g)), 'evenodd')
            c.restore()
          }
        },
      })
    }

    // ---- stuck: the guard pencils something at the top of the list
    const pencil = (t: string) => {
      const n = $('.cb-n')
      n.hidden = !t
      if (n.textContent === t) return
      // on a phone the clipboard hangs lower down: the same words come up under the machine, and are read out only there
      const low = innerWidth <= 1080
      n.setAttribute('aria-live', low ? 'off' : 'polite')
      n.textContent = t
      if (t && low) say(`${s.guard}: ${t}`)
    }
    const nudge = (q: string) => {
      const e = $(q)
      e.classList.remove('is-nudge')
      void e.offsetWidth
      e.classList.add('is-nudge')
      ctx.later(2600, () => e.classList.remove('is-nudge'))
    }
    /** Something nobody has tried yet, near what you were doing. */
    const idea = (): string => {
      if (item) return s.gWind
      const mine = sheet()
      if (!mine.length && !full()) return s.gPick
      if (full()) return $('.t-log').hidden ? s.gPick : s.gLog
      const o = ORDERS[lab().n]
      if (o && shown && o.ok.includes(shown)) return s.gSend
      if (o && !o.ok.length && lab().tries) return s.gNo
      if (o?.path) {
        // the next step on the way to what the lab wants
        const p = o.path.split('.')
        let at = 1
        while (at < p.length - 1 && isFound(p.slice(0, at + 1).join('.'))) at++
        const from = p.slice(0, at).join('.')
        return s.gOrder.replace('{x}', up((ITEMS.find((q) => q.id === from) ?? outOf(from))!.name[L])).replace('{c}', at === 1 ? SETTINGS[Number(p[1])] : CLUES[Number(p[at])][L])
      }
      const chain = CHAINS.map((c) => c.findIndex((id) => !isFound(id)) > 0 && c.find((id) => !isFound(id))).find(Boolean)
      if (chain && mine.length > 2) {
        const at = chain.lastIndexOf('.')
        return s.gChain.replace('{x}', outOf(chain.slice(0, at))!.name[L]).replace('{c}', CLUES[Number(chain.slice(at + 1))][L])
      }
      const last = mine[mine.length - 1].split('.')[0]
      const it = [...ITEMS].sort((a, b) => +(b.id === last) - +(a.id === last)).find((q) => q.out.some((_, k) => !isFound(`${q.id}.${k}`)))
      if (!it) return s.gPick
      return s.gTry.replace('{x}', it.name[L]).replace('{k}', SETTINGS[it.out.findIndex((_, k) => !isFound(`${it.id}.${k}`))])
    }
    const help = stuck(() => {
      pencil(idea())
      nudge(item ? '.key' : sheet().length ? '.knob' : '.tray')
      hush({ f: 4600, q: 3, dur: 0.4, vol: 0.05 })
    }, { times: 60, when: () => !busy && !over })
    ctx.onEnd(help.stop)
    /** byHand: the spring was wound by going round with the key, so the machine starts at once. */
    const refine = (byHand = false) => {
      if (busy || over || !item) return
      busy = true
      pencil('')
      clearFx()
      const was = item
      const k = set
      const fast = getNote('914.fast', false)
      shown = null
      paintTray()
      paintList(false, { in: up(nameOf(was)), k })
      $('.back').hidden = true
      $('.b-in').classList.add('is-shut')
      $('.b-out').classList.add('is-shut')
      $('.key').classList.add('is-wound')
      const how = HOW[k]
      if (was !== 'log' && 'id' in was) answerFor(was.id)
      const clicks = fast ? 4 : 9
      if (!byHand && !real('chave', 0.6)) for (let c = 0; c < clicks; c++) {
        // every click of the ratchet is a little higher: the spring is getting tighter
        hush({ f: 2300 + c * 120, q: 6, dur: 0.03, vol: 0.1, at: c * 0.095 })
        note({ f: 150 + c * 9, to: 120 + c * 9, dur: 0.05, vol: 0.05, at: c * 0.095, type: 'triangle' })
      }
      cap({ en: T.en.capGo, 'pt-BR': T['pt-BR'].capGo })
      say(s.busy)
      const spin = fast ? 0.35 : 0.9
      const early = byHand ? (fast ? 0.1 : 0.6) : 0
      const from0 = (fast ? 0.15 : 0.7) - early
      const stop = (fast ? 0.95 : 3.6) - early
      gsap.killTweensOf(drive)
      if (!ctx.reduced) {
        if (!byHand) {
          gsap.to(drive, { w: 1, duration: fast ? 0.3 : 0.85, ease: `steps(${clicks})` })
          gsap.to(hand, { a: `+=${Math.round((1 - drive.w) * need())}`, duration: fast ? 0.3 : 0.85, ease: `steps(${clicks})`, onUpdate: paintKey })
        }
        // the spring gives back what it was given, and the key goes round with it
        gsap.to(hand, { a: `-=${need()}`, duration: stop - from0 + 0.3, delay: from0 + 0.2, ease: 'sine.in', overwrite: false, onUpdate: paintKey })
        gsap.to(drive, { w: 0, duration: stop - from0 + 0.3, delay: from0 + 0.2, ease: 'sine.in' })
        gsap.to(drive, { v: how.v * (fast ? 1.6 : 1), duration: spin, delay: from0, ease: 'power2.in' })
        gsap.to(drive, { v: 0, duration: fast ? 0.4 : 0.8, delay: stop, ease: 'power2.out' })
        ctx.later(from0 * 1000, () => root.classList.add('is-running'))
        ctx.later(stop * 1000 + 200, () => root.classList.remove('is-running'))
        gsap.fromTo('.g9-w svg', { x: -how.q, y: how.q * 0.5 }, { x: how.q, y: -how.q * 0.5, duration: 0.09, repeat: Math.round((stop - from0) / 0.09), yoyo: true, delay: from0, ease: 'none', clearProps: 'transform' })
      }
      const long = ctx.reduced ? 0.8 : stop - from0 + 0.3
      if (!real('engrenagem', 0.55, from0)) {
        hush({ f: how.f * 0.5, to: how.f, q: 1.2, dur: long, vol: 0.09, at: from0, attack: 0.5 })
        note({ f: 54 + k * 7, to: 62 + k * 9, dur: long, vol: 0.09, at: from0, attack: 0.5, type: 'sawtooth' })
      }
      if (k === 0) [0.4, 0.95, 1.6, 2.3].forEach((at) => !fast && hush({ f: 240, to: 110, q: 1.5, dur: 0.22, vol: 0.4, at: from0 + at }))
      if (k === 1) [0.5, 1.1, 1.7, 2.3].forEach((at) => !fast && note({ f: 900, to: 500, dur: 0.05, vol: 0.06, at: from0 + at, type: 'square' }))
      if (k === 3) [0.6, 1.2, 1.8, 2.4].forEach((at, i) => !fast && note({ f: 740 * 2 ** (i / 6), dur: 0.5, vol: 0.03, at: from0 + at, type: 'sine' }))
      if (k === 4) note({ f: 300, to: 2400, dur: long, vol: 0.022, at: from0, attack: 0.8, type: 'triangle' })
      ctx.later(ctx.reduced ? 900 : (fast ? 1300 : 4300) - early * 1000, () => {
        busy = false
        drive.w = 0
        wind()
        item = null
        $('.key').classList.remove('is-wound')
        $('.b-in .booth-in').innerHTML = ''
        $('.b-in').classList.remove('is-shut')
        setNote('914.runs', getNote('914.runs', 0) + 1)
        root.classList.remove('is-running')
        doorSound()
        ding('out')
        cap({ en: T.en.capEnd, 'pt-BR': T['pt-BR'].capEnd })
        const before = full()
        const first = !sheet().length
        title(null)
        const from = was === 'log' ? 'log' : 'i' in was ? ITEMS[was.i].id : was.id
        // another equal watch on the same setting is another answer
        const again = from === 'watch' && k === 3 ? sheet().filter((t) => /^watch\.3(\+\d)?$/.test(t)).length % 3 : 0
        const id = `${from}.${k}${again ? `+${again}` : ''}`
        setNote('914.log', [...sheet(), id].slice(-160))
        work('test')
        if (was === 'log') {
          outBox.innerHTML = `<div class="o-out"><div class="o-big">${k === 4 ? CHAIR : LOG}</div></div>`
          fit(outBox)
          $('.b-out').classList.remove('is-shut')
          say(`${SETTINGS[k]}: ${ENDS[k][L]}`)
          over = true
          ctx.later(ctx.reduced ? 1200 : 3400, () => finish())
        } else {
          if (!outOf(id)) {
            deliver(from, k)
            help.miss()
          } else {
            help.ok()
            if ('i' in was) {
              const f = { ...getNote<Found>('914.found', {}) }
              if (!f[from]?.includes(k)) f[from] = [...(f[from] ?? []), k].sort()
              setNote('914.found', f)
              // I3: the badge in the folder comes out of here as well; the folder can undo it
              if (from === 'badge') {
                setNote('me.finish', k)
                ctx.later(ctx.reduced ? 400 : 3200, () => !busy && say(s.mine))
              }
            } else if (!isFound(id)) setNote('914.chain', [...chainNote(), id])
            deliver(id)
          }
        }
        paintTray()
        paintList(true)
        paintShelf()
        if (first) ctx.later(ctx.reduced ? 0 : 2400, () => !busy && paintLab(true))
        if (!before && full()) {
          say(s.logSay)
          ;[0, 4, 7, 12].forEach((q, n) => note({ f: 392 * 2 ** (q / 12), dur: 1, vol: 0.06, at: 0.5 + n * 0.14, type: 'triangle' }))
        }
      })
    }
    main.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (!b) return
      if (b.dataset.item) load(b.dataset.item === 'log' ? 'log' : { i: Number(b.dataset.item) }, b.getBoundingClientRect())
      else if (b.dataset.set) pickSet(Number(b.dataset.set))
      else if (b.matches('.hand')) reachIn()
      else if (b.matches('.cb-live')) living()
      else if (b.matches('.send')) sendLab()
      else if (b.matches('.cant')) nextOrder(ORDERS[lab().n].yes[L])
      else if (b.matches('.key')) {
        // letting go after a turn is also a click
        if (!item && !busy && !over) say(s.plate)
        else if (!dragged || !(e as MouseEvent).detail) refine()
        dragged = false
      }
      else if (b.matches('.back')) putBack()
      else if (b.matches('.fast')) {
        setNote('914.fast', !getNote('914.fast', false))
        paintTray()
      } else if (b.dataset.see) {
        if (busy || over) return
        deliver(b.dataset.see)
        $('.g9-m').scrollIntoView({ block: 'center', behavior: ctx.reduced ? 'auto' : 'smooth' })
      } else if (b.dataset.put) {
        if (busy || over) return
        load({ id: b.dataset.put }, b.getBoundingClientRect())
        $('.g9-m').scrollIntoView({ block: 'nearest', behavior: ctx.reduced ? 'auto' : 'smooth' })
        $('.key').focus({ preventScroll: true })
      } else if (b.matches('[data-new]')) newSheet()
      else if (b.matches('[data-take]')) copy()
    })
    $('.sets').addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[(e as KeyboardEvent).key]
      if (!d) return
      e.preventDefault()
      set = (set + d + 5) % 5
      paintSets()
      main.querySelectorAll<HTMLElement>('.sets button')[set].focus()
    })
    paintSets()
    paintTray()
    paintList()
    paintShelf()
    hole(root, L)
    // the words on the shelf are measured, and the letters may arrive later
    void document.fonts?.ready.then(paintShelf)
    if (sheet().at(-1)?.startsWith('log.')) {
      item = shown = null
      finish(true)
    } else if (item) load(item)
    else if (shown) deliver(shown)
    else if (!$('.t-log').hidden) say(s.logSay)
    ctx.onEnd(() => {
      clearFx()
      cancelAnimationFrame(raf)
      gsap.killTweensOf(drive)
    })
  }

  return scpPage({
    id: '914',
    body: (L) => {
      const s = T[L]
      return `<section class="g9" aria-labelledby="g9-t">
        <h1 id="g9-t" aria-label="SCP-914">${[...'SCP-914'].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h1>
        <section class="tray" aria-label="${s.tray}"><ul>${ITEMS.map((it, i) => `<li><button type="button" data-item="${i}"><span aria-hidden="true">${it.html(L)}</span><span>${it.name[L].replace(/SCP-\d+/, '<span class="nw">$&</span>')}</span></button></li>`).join('')}<li class="t-log" hidden><button type="button" data-item="log"><span aria-hidden="true">${LOG}</span><span>${s.log}</span></button></li></ul></section>
        <div class="g9-c"><div class="g9-l">
          <div class="g9-m">
            <div class="booth b-in"><p class="booth-n">${BELL}${s.intake}</p><div class="booth-in"></div><button type="button" class="hand" aria-label="${s.hand}"></button><button type="button" class="back" hidden>${s.back}</button><div class="door" aria-hidden="true"><i></i><i></i></div></div>
            <div class="g9-w">${machineSvg()}</div>
            <div class="booth b-out"><p class="booth-n">${BELL}${s.output}</p><div class="booth-in"></div><div class="door" aria-hidden="true"><i></i><i></i></div></div>
            <button type="button" class="fast" aria-pressed="false" hidden>${s.fast}</button>
          </div>
          <div class="g9-p">
            <div class="dial"><div class="sets" role="radiogroup" aria-label="${s.sets}">${SETTINGS.map((x, i) => `<button type="button" role="radio" data-set="${i}">${x}</button>`).join('')}</div><span class="knob" aria-hidden="true"><svg viewBox="0 0 92 92"><path d="M46 7l11 17h-7v22h-8V24h-7z" fill="#9a2f17"/></svg></span></div>
            <button type="button" class="key">${KEY}<span>${s.key}</span></button>
            <div class="pl"><p class="plate">${s.plate}</p><div class="slip" role="group" hidden><p></p><div><button type="button" class="send">${s.send}</button><button type="button" class="cant" hidden>${s.cant}</button></div></div></div>
          </div>
          <p class="g9-say" role="status">${s.start}</p>
          <div class="g9-ask"></div>
          <section class="shelf" aria-label="${s.shelf}" hidden><ul></ul></section>
        </div>
        <section class="cb" aria-labelledby="g9-f"><i class="cb-k" aria-hidden="true"></i><div class="cb-p"><h2 id="g9-f">${s.list}</h2><p class="cb-r">${s.rule}</p><button type="button" class="cb-live">${s.live}</button>
          <p class="cb-n" role="status" hidden></p><div class="cb-e" role="group" aria-label="${s.signed}" hidden></div>
          <div class="cb-s" tabindex="0" role="region" aria-labelledby="g9-f"><table><thead><tr><th scope="col">${s.hIn}</th><th scope="col">${s.hSet}</th><th scope="col">${s.hOut}</th></tr></thead><tbody></tbody></table></div></div></section></div>
      </section>`
    },
    mount,
    scene: (c, out, noise) => {
      // a big slow escapement in an empty hall
      const n = noise()
      const f = c.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = 180
      const g = c.createGain()
      g.gain.value = 0.1
      n.connect(f).connect(g).connect(out)
      n.start()
      let k = 0
      const t = window.setInterval(() => {
        const o = c.createOscillator()
        const og = c.createGain()
        o.type = 'triangle'
        o.frequency.value = k++ % 2 ? 190 : 240
        og.gain.setValueAtTime(0.035, c.currentTime)
        og.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.09)
        o.connect(og).connect(out)
        o.start()
        o.stop(c.currentTime + 0.1)
      }, 1000)
      return { nodes: [n], end: () => clearInterval(t) }
    },
    file: {
      about: [
        { en: 'A clockwork machine that covers 18 square metres, with over eight million moving parts, mostly tin and copper. It has no electronics. A mainspring, wound by a key, is its only power.', 'pt-BR': 'Uma máquina de relojoaria que ocupa 18 metros quadrados, com mais de oito milhões de peças móveis, quase todas de estanho e cobre. Não tem nada eletrônico. A única força vem de uma mola, em que se dá corda com uma chave.' },
        { en: 'Whatever goes in the Intake booth comes out changed in the Output booth. Rough cuts it to pieces, Coarse takes it apart, 1:1 trades it for something alike, Fine improves it. Very Fine gives results nobody can predict.', 'pt-BR': 'O que entra na cabine Intake sai mudado na cabine Output. Rough faz em pedaços, Coarse desmonta, 1:1 troca por algo parecido, Fine melhora. Very Fine dá resultados que ninguém consegue prever.' },
      ],
      contain: [
        { en: 'It stays in cell 109-B with two guards. Every test needs approval and a written list, and leaving the list ends the session.', 'pt-BR': 'Fica na cela 109-B, com dois guardas. Todo teste precisa de aprovação e de uma lista por escrito, e sair da lista encerra a sessão.' },
        { en: 'Nothing alive goes in. Tests with people ended in deaths.', 'pt-BR': 'Nada vivo entra. Os testes com pessoas terminaram em mortes.' },
      ],
    },
    ours: { en: 'The machine’s drawing, the pieces of the site, the badge, the lab’s orders, the clipboard’s notes and most results are SCPVerse creations. From “Experiment Log 914”, by Dr Gears and others (SCP Wiki, CC BY-SA), in our words: the watch that turns into a clockwork bird and a train, the ball refined until it left the planet, the equal watches that come out different, and the chess game on 1:1, which in the log stops at the queen. What the guard tells about living things is in the file.', 'pt-BR': 'O desenho da máquina, os pedaços do site, o crachá, os pedidos do laboratório, os bilhetes da prancheta e a maioria dos resultados são criação do SCPVerse. De “Experiment Log 914”, de Dr Gears e outros (SCP Wiki, CC BY-SA), com as nossas palavras: o relógio que vira passarinho e trem, a bola refinada até sair do planeta, os relógios iguais que saem diferentes e o jogo de xadrez em 1:1, que no registro para na dama. O que o guarda conta sobre coisas vivas está na ficha.' },
  })
}
