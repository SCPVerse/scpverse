// SCP-682 (P20): the observation room beside its chamber. Ten things on a bench, each one an entry of the
// article's own log of attempts. You put one in, something happens, the animal keeps what it learned, and
// the building keeps the damage. Somebody stops signing after every test. When nobody signs, it leaves
// through whatever was broken last, and the last note asks for another idea.
import './scp682.css'
import { esc, newTab, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { cap } from '../../ui/captions'
import { duck, hush, note, stampSound } from '../../audio/sound'
import { hasSfx, sfx, voice } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { clock, tank, type Tank } from './scp682-art'
import { EXITS, SCENES, type Exit, type Scars, type Scene, type Test } from './scp682-scenes'
import { DEPTS, IDEAS, LEAVING, NOIDEA, NUDGE, OUT, TESTS, TWICE, type Dept } from './scp682-lines'
import { CORRIDOR, CRACK, SHADOW, SMASH, SKY, THING } from './scp682-room'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: {
    pic: 'A huge rotting reptile standing in a tank of yellow-green acid, seen through a window. Ribs show through its side. It is looking at you.',
    form: 'Test request', again: 'Same item, second time', item: 'Item', piece: 'Tissue sample', test: 'Test', obs: 'Notes', slip: 'Incident report', sigs: 'Signatures', none: 'It is all on the bench.', bench: 'The bench', used: ' (tried)', quit: '{x} crossed out the signature.', said: 'It said: ',
    denied: 'Denied', nobody: 'Nobody signs any more.', day: 'Day', his: 'Scratched on the back of the form:', next: 'Bring me the next idea.',
    note: 'Recaptured. In all six escapes in the file, people died. The body is already different. What it still remembers, we do not know. Does anybody have another idea?', idea: 'Next idea', hand: 'Hand it in', take: 'Take this form', card: 'It learned from you', fresh: 'Same chamber, more boards. We signed again. Do not ask why.',
    old: 'Earlier sheets', oldX: 'Back to this sheet', waking: 'The window is fogged. Wait a moment.',
    src: 'The tests come from <a>Experiment Log T-98816-OC108/682</a>, written by many people on the SCP Wiki, under CC BY-SA 3.0.',
  },
  'pt-BR': {
    pic: 'Um réptil enorme, meio apodrecido, de pé num tanque de ácido verde-amarelo, visto por uma janela. As costelas aparecem na lateral do corpo. Ele está olhando para você.',
    form: 'Pedido de teste', again: 'O mesmo item, segunda vez', item: 'Item', piece: 'Amostra de tecido', test: 'Teste', obs: 'Observações', slip: 'Aviso de incidente', sigs: 'Assinaturas', none: 'Está tudo na bancada.', bench: 'A bancada', used: ' (já testado)', quit: '{x}: assinatura riscada.', said: 'Ele disse: ',
    denied: 'Negado', nobody: 'Ninguém mais assina.', day: 'Dia', his: 'Riscado no verso do formulário:', next: 'Tragam a próxima ideia.',
    note: 'Recapturado. Nas seis fugas da ficha, morreu gente. O corpo já é outro. O que ele ainda lembra, não sabemos. Alguém tem outra ideia?', idea: 'Próxima ideia', hand: 'Entregar', take: 'Levar este formulário', card: 'Ele aprendeu com você', fresh: 'Mesma câmara, mais tábuas. Assinamos de novo. Não perguntem por quê.',
    old: 'Folhas anteriores', oldX: 'Voltar a esta folha', waking: 'A janela está embaçada. Espere um instante.',
    src: 'Os testes vêm do <a>Experiment Log T-98816-OC108/682</a>, escrito por muita gente na SCP Wiki, sob CC BY-SA 3.0.',
  },
}
/** For the settings panel. */
const HERE = [
  x('Take something from the bench and see what it does to SCP-682. Nothing has ever destroyed it.', 'Pegue algo da bancada e veja o que acontece com o SCP-682. Nada nunca destruiu ele.'),
  x('It keeps something from each test, and you can see it on its body. The same thing does not work twice.', 'De cada teste ele guarda alguma coisa, e dá para ver no corpo. A mesma coisa não funciona duas vezes.'),
  x('The building keeps the damage. After each test, one department stops signing the form.', 'O prédio fica com o estrago. Depois de cada teste, um setor para de assinar o formulário.'),
  x('When nobody signs, it leaves through what was broken last. Then you may write an idea of your own.', 'Quando ninguém mais assina, ele sai pelo que quebrou por último. Aí você pode escrever uma ideia sua.'),
  x('In a few tests somebody has to press a button at the window. The arrow keys also move along the bench.', 'Em alguns testes, alguém precisa apertar um botão na janela. As setas do teclado também andam pela bancada.'),
]
const ORDER: Test[] = ['nitro', 'water', 'peanut', 'broom', 'statue', 'heat', 'vacuum', 'shop', 'sun', 'toaster']
/** What each test breaks in the chamber, the moment the corridor shows it, and the way out it opens. */
const BREAKS: Partial<Record<Test, { scar?: keyof Scars; at: string; out?: Exit }>> = {
  nitro: { scar: 'hole', at: 'burn', out: 'floor' }, heat: { at: 'shatter' }, water: { at: 'steam', out: 'drain' }, vacuum: { scar: 'soot', at: 'boom', out: 'door' }, peanut: { scar: 'wall', at: 'swell', out: 'wall' },
  broom: { at: 'toss' }, statue: { at: 'end' }, shop: { at: 'wrong', out: 'box' }, sun: { scar: 'roof', at: 'launch', out: 'roof' }, toaster: { at: 'end' },
}

interface Sheet { id: Test; again: boolean; log: string[]; done: boolean; quit: Dept | null; why: string }
/** Kept while the site is open: leaving the page or changing the language does not repair anything. */
interface Visit { seed: number; parts: Test[]; tried: Test[]; broken: Test[]; round: Test[]; signs: Dept[]; sheets: Sheet[]; total: number; end: Exit | 'nuts' | null; margin: Text | null }
const fresh = (): Visit => ({ seed: 1 + Math.floor(Math.random() * 99999), parts: [], tried: [], broken: [], round: [], signs: DEPTS.map((d) => d.id), sheets: [], total: 0, end: null, margin: null })
let visit = fresh()
const scarsOf = (): Scars => {
  const z: Scars = { hole: 0, wall: 0, roof: 0, soot: 0 }
  for (const id of visit.broken) {
    const k = BREAKS[id]?.scar
    if (k) z[k] = 1
  }
  return z
}

/** Six different hands, and what it looks like when somebody takes theirs back. */
const SIGN = ['M4 26c6-20 14-22 12-8-1 9-9 15-11 9-2-7 16-14 24-13 6 1-2 11 4 11 7 0 8-10 13-10s-1 10 5 9c8-1 10-12 20-12 8 0 10 6 24 2', 'M5 14c14-10 22-7 15 3-6 9-15 12-13 6 3-8 24-10 30-9-6 3-10 12-4 12s9-14 13-13c3 1-5 12 1 13 6 0 10-13 14-12s-6 12 2 12c12-1 16-6 30-14', 'M8 28 18 6l6 20L36 8l2 18c6-2 7-9 12-9s-2 10 4 9c6 0 7-8 12-8 5 1 0 8 6 8 8 0 12-5 24-6',
  'M6 20c10-16 16-14 14-2s-12 12-8 2 20-12 24-4 6 8 10 0 8-6 10 2 8 4 12-2 10-4 22 0', 'M10 8v20M10 18c10-12 18-8 16 2M34 28c-6-12 12-22 14-10s-12 12-6 4 18-8 20 2 8 2 12-6 6-4 14-2', 'M4 22c20-26 30-16 18-2S8 30 20 16s26-6 24 4 10 6 14-4 10-8 10 2 10 4 24-10']
const SCRAWL = 'M2 20 92 10 6 26 95 16 10 30 88 8 4 14 94 27'

/** The same clock with no picture: for a browser without 3D, the form and the building tell it all. */
function blind(calm: boolean): Tank {
  let id = 0
  let c: ReturnType<typeof clock> | null = null
  return {
    play: (sc, _next, beat) => new Promise((done) => {
      c = clock(sc, calm, beat)
      const go = c
      id = window.setInterval(() => {
        go.tick(0.1)
        if (!go.over) return
        clearInterval(id)
        done()
      }, 100)
    }),
    go: () => c?.go(), scar() {}, empty() {}, back() {}, look() {}, snap() {}, picture: () => document.createElement('canvas'), end: () => clearInterval(id),
  }
}

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const root = $('.rz')
  const win = $('.rz-w')
  const cor = $('.rz-cor')
  const bench = $('.rz-bench')
  const pad = $('.rz-cb')
  const paper = $('.rz-pp')
  const sheet = $('.rz-in')
  const act = $<HTMLButtonElement>('.rz-act')
  const say = $('.rz-say')
  const sky = $('.rz-sky')
  const live = $('.rz-live')
  type Step = 'idle' | 'run' | 'breach' | 'over'
  let step: Step = 'idle'
  let awake = false
  let alive = true
  let view: Tank | null = null
  const fine = innerWidth < 700 ? 0.82 : 1
  const spec = (parts: Test[]) => ({ seed: visit.seed, parts, fine })
  const dept = (id: Dept) => DEPTS.find((d) => d.id === id)!
  const btn = (id: Test) => bench.querySelector<HTMLButtonElement>(`[data-test="${id}"]`)!

  // ---- sound. A recorded one when there is one, a small made one when there is not
  const play = (name: string, vol: number, or: () => void, at = 0) => {
    if (hasSfx(name)) sfx(name, { vol: reduced ? vol * 0.6 : vol, at })
    else or()
  }
  const growl = (v = 1) => {
    if (reduced) v *= 0.4
    note({ f: 64, to: 41, type: 'sawtooth', dur: 1.7, vol: 0.1 * v, attack: 0.25 })
    note({ f: 97, to: 52, type: 'triangle', dur: 1.5, vol: 0.13 * v, attack: 0.2, at: 0.05 })
    hush({ f: 420, to: 130, q: 2, dur: 1.6, vol: 0.4 * v, attack: 0.25 })
  }
  const boom = (v = 1) => {
    if (reduced) v *= 0.4
    note({ f: 72, to: 30, type: 'triangle', dur: 1.1, vol: 0.26 * v, attack: 0.02 })
    hush({ f: 900, to: 90, q: 0.5, dur: 1.4, vol: 0.4 * v, attack: 0.02 })
  }
  const thud = (v = 1, at = 0) => (note({ f: 110, to: 52, type: 'triangle', dur: 0.22, vol: 0.16 * v, at, attack: 0.01 }), hush({ f: 380, to: 160, q: 0.8, dur: 0.16, vol: 0.2 * v, at }))
  const air = (f: number, to: number, dur: number, vol: number) => hush({ f, to, q: 0.8, dur, vol, attack: dur * 0.25 })
  const pen = (n = 3) => play('caneta', 0.4, () => {
    for (let i = 0; i < n; i++) hush({ f: 2600 + (i % 2) * 900, to: 1900, q: 1.4, dur: 0.09, vol: 0.08, at: i * 0.1 })
  })
  let unhush: (() => void) | null = null
  const SOUND: Record<string, () => void> = {
    pour: () => (play('vapor', 0.4, () => air(2400, 900, 2.4, 0.22)), cap(x('something cold pouring', 'alguma coisa gelada caindo'))),
    frozen: () => (play('gelo', 0.5, () => [0, 0.14, 0.4, 0.52].forEach((a, i) => note({ f: 1900 - i * 260, to: 1200, dur: 0.07, vol: 0.05, at: a }))), cap(x('ice cracking', 'gelo estalando'))),
    melt: () => play('vapor', 0.35, () => air(1200, 2600, 1.8, 0.14)),
    burn: () => (play('metal', 0.4, () => note({ f: 190, to: 120, type: 'sawtooth', dur: 1.8, vol: 0.05, attack: 0.5 })), growl(0.5), cap(x('steel groaning', 'aço rangendo'))),
    coils: () => (play('alavanca', 0.5, () => thud(0.7)), note({ f: 58, to: 116, type: 'sawtooth', dur: 2.4, vol: 0.03, attack: 1 })),
    shell: () => play('gelo', 0.4, () => [0, 0.2, 0.45, 0.8, 1.1].forEach((a, i) => note({ f: 1400 + i * 210, dur: 0.12, vol: 0.035, at: a, type: 'triangle' }))),
    shatter: () => (play('vidro-quebra', 0.5, () => { for (let i = 0; i < 9; i++) note({ f: 1500 + Math.random() * 2400, to: 900, dur: 0.16, vol: 0.03, at: i * 0.05 }) }), boom(0.5), cap(x('the shell bursts, the window cracks', 'a casca estoura, o vidro trinca'))),
    tap: () => (play('agua', 0.45, () => air(700, 420, 3, 0.2)), cap(x('water filling the chamber', 'água enchendo a câmara'))),
    drink: () => ([0, 0.24, 0.48, 0.72, 0.96, 1.2].forEach((a) => note({ f: 190, to: 90, dur: 0.16, vol: 0.14, at: a, type: 'triangle' })), cap(x('huge gulps', 'goles enormes'))),
    steam: () => (play('vapor', 0.6, () => air(1700, 3200, 3, 0.26)), cap(x('steam', 'vapor'))),
    out: () => (air(2600, 160, 1.9, 0.24), cap(x('the air going out, then nothing', 'o ar saindo, depois nada'))),
    sleep: () => { unhush ??= duck() },
    gas: () => air(240, 380, 2.4, 0.1),
    boom: () => { unhush?.(); unhush = null; play('explosao', 0.55, () => boom(1)); cap(x('explosion', 'explosão')) },
    toss: () => play('tecido', 0.3, () => air(1200, 500, 0.4, 0.14)),
    snap: () => (note({ f: 210, to: 120, dur: 0.06, vol: 0.18, type: 'triangle' }), hush({ f: 1900, to: 900, q: 1, dur: 0.05, vol: 0.2 }), cap(x('jaws closing on one peanut', 'a boca fechando num amendoim só'))),
    swell: () => (note({ f: 90, to: 210, dur: 2, vol: 0.09, type: 'triangle', attack: 0.4 }), thud(0.8, 1.4), cap(x('skin stretching', 'pele esticando'))),
    rain: () => (play('despeja', 0.5, () => { for (let i = 0; i < 26; i++) hush({ f: 900 + Math.random() * 900, to: 500, q: 1.4, dur: 0.05, vol: 0.1, at: i * 0.12 }) }), cap(x('five thousand peanuts', 'cinco mil amendoins'))),
    more: () => note({ f: 70, to: 260, dur: 2.8, vol: 0.12, type: 'triangle', attack: 0.6 }),
    break: () => (play('explosao', 0.5, () => boom(1)), cap(x('a wall coming down', 'uma parede caindo'))),
    throw: () => (play('vassoura', 0.4, () => air(800, 1700, 0.35, 0.16)), thud(0.7, 0.42), cap(x('a broom, then a thud', 'uma vassoura, depois um baque'))),
    wake: () => growl(0.3),
    crane: () => (play('corrente', 0.4, () => [0, 0.2, 0.4, 0.6, 0.8].forEach((a) => note({ f: 640, to: 520, dur: 0.05, vol: 0.04, at: a, type: 'square' }))), cap(x('chains', 'correntes'))),
    dark: () => (play('botao', 0.5, () => note({ f: 300, dur: 0.04, vol: 0.12, type: 'square' })), cap(x('the light goes off. Stone scraping', 'a luz apaga. Pedra raspando')), air(220, 300, 0.6, 0.24)),
    back: () => growl(0.7),
    dark2: () => play('botao', 0.5, () => note({ f: 300, dur: 0.04, vol: 0.12, type: 'square' })),
    crate: () => (play('corrente', 0.4, () => [0, 0.2, 0.4, 0.6].forEach((a) => note({ f: 520, to: 430, dur: 0.05, vol: 0.05, at: a, type: 'square' }))), thud(1, 1.1)),
    cart: () => play('maquina', 0.25, () => note({ f: 130, to: 170, dur: 1.4, vol: 0.05, type: 'sawtooth', attack: 0.3 })),
    boxes: () => { for (let i = 0; i < 9; i++) thud(0.4, i * 0.16); cap(x('eighteen boxes landing', 'dezoito caixas caindo')) },
    burst: () => (play('papel-grande', 0.5, () => air(2200, 700, 0.6, 0.3)), growl(0.5), cap(x('cardboard tearing from the inside', 'papelão rasgando por dentro'))),
    launch: () => (play('explosao', 0.35, () => boom(0.7)), note({ f: 52, to: 120, dur: 2.4, vol: 0.14, type: 'sawtooth', attack: 0.3 }), cap(x('a rocket', 'um foguete'))),
    d5: () => play('metal', 0.4, () => note({ f: 420, to: 150, dur: 0.7, vol: 0.06, type: 'sawtooth' })),
    d12: () => air(260, 520, 2.4, 0.14),
    d28: () => (air(180, 420, 2.2, 0.26), cap(x('wings, enormous ones', 'asas, enormes'))),
    crash: () => (play('impacto', 0.6, () => boom(1)), cap(x('it lands', 'ele pousa'))),
    rise: () => play('metal', 0.25, () => note({ f: 520, dur: 0.1, vol: 0.05, type: 'triangle' })),
    pop: () => (play('torradeira', 0.6, () => (note({ f: 190, to: 520, dur: 0.12, vol: 0.12, type: 'triangle' }), note({ f: 1240, dur: 0.5, vol: 0.05, at: 0.06 }))), cap(x('toast', 'torrada pulando'))),
    deny: () => play('carimbo', 0.6, stampSound),
    alarm: () => [0, 1.1, 2.2].forEach((a) => (note({ f: 466, dur: 0.5, vol: 0.05, at: a, type: 'triangle', attack: 0.05 }), note({ f: 370, dur: 0.5, vol: 0.05, at: a + 0.5, type: 'triangle', attack: 0.05 }))),
    roar: () => (growl(1), cap(x('it roars', 'ele ruge'))),
    leave: () => play('impacto', 0.5, () => boom(0.6)),
    again: () => growl(0.25),
  }

  // ---- the form
  const lines = (q: Sheet) => {
    const e = TESTS[q.id]
    const map = q.again ? { ...e.log, ...e.log2 } : e.log
    return q.log.map((k) => `<li>${esc(map[k][L])}</li>`).join('')
  }
  const itemOf = (q: Sheet) => (q.again && TESTS[q.id].item2 ? TESTS[q.id].item2![L] : TESTS[q.id].item[L])
  const page = (q: Sheet, full = true) => {
    const e = TESTS[q.id]
    const obs = q.done ? [!q.again && e.grows ? e.grows[L] : '', `${s.said}“${(q.again ? e.say2 : e.say)[L]}”`].filter(Boolean).join(' ') : ''
    return `<div class="rz-row rz-item"><h3>${s.item}${q.again && !e.item2 ? `<span>${s.again}</span>` : ''}</h3><p>${esc(itemOf(q))}.</p></div>
      ${q.again ? '' : `<div class="rz-row"><h3>${s.piece}</h3><p>${esc(e.piece[L])}</p></div>`}
      <div class="rz-row rz-ter"><h3>${s.test}</h3><ul>${lines(q)}</ul></div>
      ${obs ? `<div class="rz-row rz-obs"><h3>${s.obs}</h3><p>${esc(obs)}</p></div>` : ''}
      ${q.done && !q.again ? `<div class="rz-slip"><h3>${s.slip}</h3><p>${esc(e.slip[L])}</p></div>` : ''}
      ${full && q.why ? `<p class="rz-mg">${esc(q.why)}<span>${q.quit ? dept(q.quit).name[L] : ''}</span></p>` : ''}`
  }
  const now = () => visit.sheets[0]
  /** The note in the margin: on top of a sheet still to be filled, under a report, which it must not push away. */
  const tip = () => (visit.margin ? `<p class="rz-mg rz-tip">${esc(visit.margin[L])}</p>` : '')
  const paint = () => {
    root.dataset.step = step
    const q = now()
    const done = step !== 'run' && step !== 'over' && !!q?.done && visit.round.length > 0
    stopRoll()
    if (!done) root.style.removeProperty('--more')
    if (step !== 'over')
      sheet.innerHTML = `<header><h2>${s.form}</h2></header>${done ? '' : tip()}${q && visit.round.length ? page(q) : `<div class="rz-row"><h3>${s.item}</h3><p class="rz-wait">${s.none}</p></div><div class="rz-row rz-blank"><h3>${s.test}</h3><p></p></div><div class="rz-row rz-blank"><h3>${s.obs}</h3><p></p></div>`}${done ? tip() : ''}`
    $('.rz-old').hidden = visit.sheets.length < 2 || step === 'over' || step === 'breach'
    // what is broken stays broken
    cor.dataset.has = visit.broken.join(' ')
    win.dataset.has = visit.broken.join(' ')
    for (const id of ORDER) {
      const b = btn(id)
      const did = visit.tried.includes(id)
      b.classList.toggle('is-used', did)
      b.setAttribute('aria-disabled', String(step !== 'idle'))
      b.querySelector('.rz-t')!.innerHTML = `${esc((did && TESTS[id].tag2 ? TESTS[id].tag2! : TESTS[id].tag)[L])}${did ? `<span class="sr-only">${s.used}</span>` : ''}`
    }
    names()
  }
  const names = () => main.querySelectorAll<HTMLElement>('.rz-sg').forEach((el) => {
    const id = el.dataset.id as Dept
    el.dataset.s = visit.signs.includes(id) ? 'on' : 'off'
    el.querySelector('span')!.textContent = id === 'head' && visit.round.includes('toaster') && visit.signs.includes('head') ? 'SCP-426' : dept(id).name[L]
  })
  // only as far as the start of what is new, never to the end of the sheet: the title and the item asked for stay in sight
  // where the paper has room, and on a short paper the item holds the top (.rz-item)
  const showNew = (q: string) => {
    const el = sheet.querySelector<HTMLElement>(q)
    if (!el) return
    const end = sheet.offsetTop + sheet.offsetHeight + 10
    const start = el.offsetTop + Math.min(el.offsetHeight + 8, 80)
    paper.scrollTo({ top: Math.max(0, Math.min(end, start) - paper.offsetTop - paper.clientHeight), behavior: reduced ? 'instant' : 'smooth' })
  }

  // a finished sheet is rolled to its end, without hurry: the incident report and why the name was crossed out
  let roll = 0
  const stopRoll = () => cancelAnimationFrame(roll)
  for (const k of ['pointerdown', 'wheel']) paper.addEventListener(k, stopRoll, { passive: true })
  const reveal = () => {
    stopRoll()
    const from = sheet.querySelector<HTMLElement>('.rz-slip') ?? sheet.querySelector<HTMLElement>('.rz-obs')
    const last = sheet.lastElementChild as HTMLElement | null
    if (!from || !last) return
    const y = (el: Element) => el.getBoundingClientRect().top - paper.getBoundingClientRect().top + paper.scrollTop
    // the item row stays on top of the paper and covers that much of it
    const held = sheet.querySelector<HTMLElement>('.rz-item')!.offsetHeight
    root.style.removeProperty('--more')
    const end = y(last) + last.offsetHeight + 10
    // on a phone the paper is too short for it, and takes what is missing from the window (--more)
    const short = end - y(from) + held - paper.clientHeight
    if (short > 0) root.style.setProperty('--more', `${Math.min(short, Math.max(0, win.offsetHeight - 112))}px`)
    // where it still does not fit, the report wins over what comes after it
    const to = Math.max(0, Math.min(end - paper.clientHeight, y(from.querySelector('p')!) - held))
    const at = paper.scrollTop
    if (reduced) return void (paper.scrollTop = to)
    const ms = Math.min(2600, 500 + Math.abs(to - at) * 6)
    let t0 = 0
    const tick = (t: number) => {
      t0 ||= t
      const k = Math.min(1, (t - t0) / ms)
      paper.scrollTop = at + (to - at) * k * k * (3 - 2 * k)
      if (k < 1) roll = requestAnimationFrame(tick)
    }
    roll = requestAnimationFrame(tick)
  }

  // ---- it speaks
  let mute = 0
  const rest = (ms: number) => new Promise<void>((done) => void ctx.later(ms, done))
  /** Puts the words over the acid, and answers how long they should stay. */
  const tell = async (t: string, key: string) => {
    say.textContent = t
    say.classList.add('is-on')
    clearTimeout(mute)
    const v = await voice(key)
    if (!alive) v.stop()
    return Math.max(4200, v.on ? v.seconds * 1000 + 1200 : 2200 + t.length * 60)
  }
  const speak = async (id: Test, again: boolean) => {
    growl(0.35)
    const ms = await tell((again ? TESTS[id].say2 : TESTS[id].say)[L], `682.${id}${again ? '2' : ''}`)
    if (alive) mute = ctx.later(ms, () => say.classList.remove('is-on'))
  }

  // ---- the sky, while it is away
  const K = (q: string) => sky.querySelector<SVGElement>(q)!
  let lastSky = ''
  const drawSky = (day: number, night: number) => {
    const key = `${day.toFixed(2)}${night.toFixed(2)}`
    if (key === lastSky) return
    lastSky = key
    sky.style.opacity = String(night)
    sky.style.visibility = night > 0.01 ? 'visible' : 'hidden'
    if (day < 0) return
    const again = now()?.again
    const d = again ? 12 + (day - 1) * 5.4 : day
    const c = (v: number) => Math.max(0, Math.min(1, v))
    const a = c(d / 5)
    const w = c((d - 5) / 7)
    const h = c((d - 12) / 16)
    sky.querySelector('.rz-day')!.textContent = `${s.day} ${Math.floor(day)}`
    K('.k-ship').style.transform = `translate(${90 + a * 300}px, ${500 - a * 190}px) scale(${1.5 - a * 0.5})`
    K('.k-ship').style.opacity = d < 5 ? '1' : '0'
    K('.k-bits').style.opacity = d < 5 ? '0' : String(1 - w)
    K('.k-bits').style.transform = `translate(390px, 310px) scale(${1 + w * 5}) rotate(${w * 60}deg)`
    K('.k-beast').style.opacity = d < 5 ? '0' : '1'
    K('.k-beast').style.transform = `translate(${390 - w * 30 + h * 30}px, ${310 + w * 10 - h * 20}px) scale(${0.62 + w * 0.3 + h * h * 1.9}) rotate(${(1 - w) * 80 - 8 + h * 8}deg)`
    K('.k-wing.is-l').style.transform = `scale(${0.02 + w}, ${0.02 + w * (1 + Math.sin(d * 2.6) * 0.14 * h)})`
    K('.k-wing.is-r').style.transform = `scale(${0.02 + w}, ${0.02 + w * (1 + Math.sin(d * 2.6) * 0.14 * h)})`
    K('.k-sun').style.transform = `translate(${h * 120}px, ${h * 90}px) scale(${1 - h * 0.35})`
    K('.k-shadow').style.transform = `translateY(${-104 + c((h - 0.62) / 0.38) * 104}%) scale(${1 + h * 0.3})`
  }

  // ---- the thing somebody has to do in the middle of it
  let auto = 0
  const letGo = () => {
    if (act.hidden) return
    clearTimeout(auto)
    const had = document.activeElement === act
    act.hidden = true
    play('alavanca', 0.5, () => thud(0.6))
    if (had && now()) btn(now().id).focus({ preventScroll: true })
    view?.go()
  }
  act.addEventListener('click', letGo)

  const beat = (id: Test, again: boolean) => (n: string) => {
    if (!alive) return
    const e = TESTS[id]
    const q = now()
    if (n === 'hold') {
      act.textContent = e.act![L]
      act.hidden = false
      live.textContent = e.act![L]
      if (bench.contains(document.activeElement)) act.focus({ preventScroll: true })
      auto = ctx.later(reduced ? 24000 : 17000, letGo)
      return
    }
    SOUND[n]?.()
    const line = (again ? { ...e.log, ...e.log2 } : e.log)[n]
    if (line && !(again && !e.log2[n])) {
      q.log.push(n)
      sheet.querySelector('.rz-ter ul')?.insertAdjacentHTML('beforeend', `<li class="is-new">${esc(line[L])}</li>`)
      live.textContent = line[L]
      showNew('.rz-ter li:last-child')
    }
    if (n === 'end') void speak(id, again)
    if (!again && BREAKS[id]?.at === n && !visit.broken.includes(id)) {
      visit.broken.push(id)
      cor.dataset.has = win.dataset.has = visit.broken.join(' ')
    }
    const sill = $('.rz-sill')
    if (id === 'toaster') {
      if (n === 'rise') sill.classList.add('is-up')
      if (n === 'pop') sill.classList.add('is-pop')
      if (n === 'deny' || (again && n === 'again')) $('.rz-stamp').classList.add('is-on')
      if (n === 'end') (sill.classList.remove('is-up', 'is-pop'), $('.rz-stamp').classList.remove('is-on'))
    }
  }

  const test = async (id: Test) => {
    if (step !== 'idle' || !awake || !view) return
    const again = visit.round.includes(id)
    visit.margin = null
    visit.total++
    record('scp-682', visit.total)
    visit.sheets.unshift({ id, again, log: [], done: false, quit: null, why: '' })
    visit.round.push(id)
    step = 'run'
    showOld(false)
    if (!visit.tried.includes(id)) visit.tried.push(id)
    btn(id).classList.add('is-out')
    play('papel', 0.4, () => air(2400, 1500, 0.16, 0.1))
    paint()
    paper.scrollTop = 0
    live.textContent = `${s.item}: ${itemOf(now())}.`
    clearTimeout(mute)
    say.classList.remove('is-on')
    if (again) help.miss()
    else help.ok()
    const grown = !again && id !== 'toaster' ? [...visit.parts, id] : null
    const nuts = id === 'peanut' && again
    win.classList.toggle('is-cold', id === 'heat' && !again)
    await view.play(SCENES[id][again ? 1 : 0], grown ? spec(grown) : null, beat(id, again))
    // people died: its words go, and the room stays still for a moment before anybody writes
    if (id === 'heat' && !again) await rest(4800)
    if (!alive) return
    unhush?.()
    unhush = null
    if (grown) visit.parts = grown
    view.scar(scarsOf())
    // somebody takes their name off, with a reason
    const e = TESTS[id]
    const q = now()
    q.done = true
    btn(id).classList.remove('is-out')
    win.classList.remove('is-cold')
    if (id !== 'toaster' || again) {
      const by = !again && e.by && visit.signs.includes(e.by) ? e.by : visit.signs[0]
      if (by && !nuts) {
        q.quit = by
        // after the deaths in the heat, whoever is left says the same thing: the stock lines are jokes
        q.why = again ? TWICE[L] : (by === e.by || id === 'heat' ? e.quit! : dept(by).quit)[L]
        visit.signs = visit.signs.filter((d) => d !== by)
        pen(6)
      }
    }
    const end = nuts || !visit.signs.length
    step = end ? 'breach' : 'idle'
    paint()
    reveal()
    live.textContent = [e.grows && !again ? e.grows[L] : '', !again ? `${s.slip}: ${e.slip[L]}` : '', q.quit ? `${s.quit.replace('{x}', dept(q.quit).name[L])} “${q.why}”` : ''].filter(Boolean).join(' ')
    if (nuts) return ctx.later(reduced ? 1200 : 2400, () => over('nuts'))
    if (end) ctx.later(reduced ? 2600 : 4200, breach)
  }

  // ---- nobody signs: it leaves
  const breach = async () => {
    // through what broke last; if this round broke nothing, an older hole will do
    const last = [...visit.broken, ...visit.round].reverse().map((id) => BREAKS[id]?.out).find(Boolean) ?? 'glass'
    clearTimeout(mute)
    say.classList.remove('is-on')
    sheet.insertAdjacentHTML('beforeend', `<p class="rz-st">${s.nobody}</p>`)
    live.textContent = s.nobody
    reveal()
    // one sentence, with no growl under it; then the alarm
    const ms = await tell(LEAVING[L], '682.leaving')
    if (!alive) return
    await rest(ms)
    say.classList.remove('is-on')
    root.classList.add('is-alarm')
    // it leaves through the whole window
    root.style.removeProperty('--more')
    const sc: Scene = EXITS[last]
    await view!.play(sc, null, (n) => {
      SOUND[n]?.()
      if (n === 'leave') cor.classList.add('is-leaving', `is-by-${last}`), win.classList.add(`is-by-${last}`)
    })
    if (alive) over(last)
  }
  const over = (exit: Exit | 'nuts') => {
    visit.end = exit
    step = 'over'
    view?.empty(exit)
    root.classList.remove('is-alarm')
    cor.classList.remove('is-leaving')
    ending()
  }
  const words = (e: Exit | 'nuts') => [...OUT[e].his.map((q) => q[L]), s.next]
  const ending = () => {
    const o = OUT[visit.end!]
    const his = words(visit.end!)
    const pic = view && !win.classList.contains('is-flat') ? view.picture(1080, 500) : null
    showOld(false)
    paint()
    let n = 0
    // letters dragged out one by one, none of them straight
    const claw = his.map((q) => `<span>${q.split(' ').map((w) => `<span>${[...w].map((c) => {
      const k = Math.sin(++n * 12.9898) * 43758.5453
      const j = k - Math.floor(k)
      return `<i style="--r:${(j * 16 - 8).toFixed(1)}deg;--y:${(((j * 7) % 1) * 5 - 2.5).toFixed(1)}px;--d:${(n * 0.04).toFixed(2)}s">${esc(c)}</i>`
    }).join('')}</span>`).join(' ')}</span>`).join('')
    sheet.innerHTML = `<header><h2>${esc(o.title[L])}</h2></header><p class="rz-le">${esc(o.how[L])}</p><div class="rz-row rz-his-b"><h3>${s.his}</h3><p class="rz-his"><span class="sr-only">${esc(his.join(' '))}</span><span aria-hidden="true">${claw}</span></p></div><p class="rz-mg is-ask">${s.note}</p>
      <form class="rz-idea"><label for="r-id">${s.idea}</label><div><input id="r-id" name="idea" type="text" maxlength="80" autocomplete="off" enterkeyhint="done"><button type="submit" class="rz-go">${s.hand}</button></div></form><button type="button" class="rz-no">${s.take}</button>`
    sheet.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault()
      again(sheet.querySelector('input')!.value.trim())
    })
    sheet.querySelector('.rz-no')!.addEventListener('click', () => void shareCard({
      file: 'scp-682', title: `SCP-682. ${o.title[L]}`, big: s.card, text: his.join(' '), colors: ['#fff8e6', '#3a0f16', '#a01f16'], art: (c, w, h) => pic && c.drawImage(pic, 0, 0, w, h),
    }))
    paper.scrollTop = 0
    focusEnd(sheet)
    ctx.later(reduced ? 0 : 700, () => (hush({ f: 1500, to: 900, q: 2, dur: 1.4, vol: 0.1 }), cap(x('claws on paper', 'garras no papel'))))
  }
  /** The next idea: one of the ten, or an honest answer. */
  const again = (idea: string) => {
    const hit = idea ? IDEAS.find(([re]) => re.test(idea))?.[1] ?? NOIDEA : null
    visit = { ...visit, seed: fresh().seed, parts: [], tried: [], round: [], signs: DEPTS.map((d) => d.id), end: null, margin: hit && typeof hit !== 'string' ? hit : T_FRESH }
    step = 'idle'
    for (const el of [cor, win]) el.className = el.className.replace(/ ?is-by-\w+/g, '')
    view?.back(spec([]))
    paint()
    paper.scrollTop = 0
    pen(6)
    live.textContent = visit.margin![L]
    if (typeof hit === 'string') {
      btn(hit).focus({ preventScroll: true })
      ctx.later(reduced ? 600 : 2200, () => void test(hit))
    } else btn('nitro').focus({ preventScroll: true })
  }

  // ---- hands
  bench.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-test]')
    if (b) void test(b.dataset.test as Test)
  })
  bench.addEventListener('keydown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-test]')
    const cols = getComputedStyle(bench).gridTemplateColumns.split(' ').length
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]
    if (!b || !d) return
    const to = ORDER[ORDER.indexOf(b.dataset.test as Test) + d]
    e.preventDefault()
    if (to) btn(to).focus({ preventScroll: true })
  })
  const showOld = (on: boolean) => {
    pad.classList.toggle('is-old', on)
    const b = $('.rz-old')
    const had = document.activeElement === b
    b.textContent = on ? s.oldX : s.old
    const all = $('.rz-all')
    all.innerHTML = on ? visit.sheets.slice(1).map((q) => `<li>${page(q)}</li>`).join('') : ''
    all.hidden = !on
    paper.hidden = on
    if (on) {
      const li = document.createElement('li')
      li.className = 'rz-back'
      li.append(b)
      all.prepend(li)
      all.scrollTop = 0
    } else paper.append(b)
    if (had) b.focus()
  }
  $('.rz-old').addEventListener('click', () => showOld(!pad.classList.contains('is-old')))
  win.addEventListener('pointermove', (e) => {
    const r = win.getBoundingClientRect()
    view?.look(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  })
  // whoever is on duty leaves a note in the margin
  const help = stuck(() => {
    visit.margin = NUDGE[!visit.round.length ? 'first' : now()?.again ? 'again' : 'more']
    if (step === 'idle') {
      // a report on the paper stays where it is: the note goes under it
      if (sheet.querySelector('.rz-obs')) {
        sheet.querySelector('.rz-tip')?.remove()
        sheet.insertAdjacentHTML('beforeend', tip())
        reveal()
      } else {
        paint()
        paper.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
      }
      live.textContent = visit.margin[L]
      pen(4)
    }
  }, { after: 14, times: 4, when: () => awake && step === 'idle' })
  ctx.onEnd(help.stop)

  paint()
  ctx.later(40, () => {
    const wake = () => {
      awake = true
      win.classList.add('is-in')
      if (visit.end) return
      // six names were gone and the page was left before it got out
      if (!visit.signs.length) {
        step = 'breach'
        return void ctx.later(1500, breach)
      }
      void ctx.entered.then(() => ctx.later(900, () => {
        if (step !== 'idle') return
        view?.snap()
        growl(0.6)
        cap(x('something large growls under the acid', 'alguma coisa grande rosna dentro do ácido'))
      }))
    }
    view = tank($<HTMLCanvasElement>('.rz-w canvas'), reduced, spec(visit.parts), scarsOf(), { sky: drawSky }, wake)
    if (!view) {
      win.classList.add('is-flat')
      view = blind(reduced)
      wake()
    }
    if (visit.end) {
      step = 'over'
      view.empty(visit.end)
      win.classList.add('is-in', `is-by-${visit.end}`)
      cor.classList.add(`is-by-${visit.end}`)
      ending()
    }
  })
  ctx.onEnd(() => {
    alive = false
    stopRoll()
    unhush?.()
    // a test that was cut short never happened
    if (now() && !now().done) {
      const q = visit.sheets.shift()!
      visit.round.pop()
      if (!q.again) {
        visit.broken = visit.broken.filter((id) => id !== q.id)
        visit.tried = visit.tried.filter((id) => id !== q.id)
      }
    }
    view?.end()
  })
}
const T_FRESH: Text = { en: T.en.fresh, 'pt-BR': T['pt-BR'].fresh }

const FLAT = `<svg class="rz-flat" viewBox="0 0 900 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#f59a84" d="M0 0h900v520H0z"/><path fill="none" stroke="#8c3430" stroke-width="5" d="M0 130h900M180 0v280M420 0v280M660 0v280"/><path fill="#c9d62b" d="M0 270h900v250H0z"/><path fill="#4b2a22" d="M90 300q60-120 220-150 130-24 230 40 40-60 110-46l130 44q20 20 4 40l-60 6-100 30q-40 40-110 36z"/><path fill="#c5341f" d="M250 230q60-50 130-10 10 50-60 60-70 4-70-50z"/><path stroke="#f3e2b8" stroke-width="9" d="M276 206v66M304 198v80M332 200v78M358 212v60"/><path fill="#f7e8b8" d="M650 226l10 40 10-38 10 40 10-38 10 40 10-38 12 40 10-40 12 40 10-42 8 38 6-40z"/><circle cx="640" cy="176" r="12" fill="#ffb71c"/><path stroke="#1a0508" stroke-width="5" d="M640 166v20"/><path fill="#8b9a0c" opacity=".55" d="M0 300h900v220H0z"/></svg>`

const body = (L: Lang) => {
  const s = T[L]
  // content-visibility: scrolled away to the file, the things on the bench stop moving too
  return `<section class="rz" style="content-visibility: auto" data-step="idle" aria-labelledby="r-h">
    <div class="rz-w"><canvas role="img" aria-label="${s.pic}"></canvas>${FLAT}<h1 id="r-h"><span>SCP-</span>682</h1><div class="rz-sky" aria-hidden="true">${SKY}${SHADOW}<p class="rz-day"></p></div>${CRACK}${SMASH}<div class="rz-sill" aria-hidden="true">${THING.toaster}</div><p class="rz-stamp" aria-hidden="true">${s.denied}</p><p class="rz-say" aria-live="polite"></p><button type="button" class="rz-act" hidden></button><p class="rz-tag">${s.waking}</p></div>
    <div class="rz-cor" aria-hidden="true">${CORRIDOR}</div>
    <div class="rz-bench" role="group" aria-label="${s.bench}">${ORDER.map((id) => `<button type="button" class="rz-o o-${id}" data-test="${id}">${THING[id]}<span class="rz-t">${esc(TESTS[id].tag[L])}</span></button>`).join('')}</div>
    <div class="rz-cb"><i class="rz-clip" aria-hidden="true"></i><div class="rz-pp" tabindex="-1"><div class="rz-in"></div><button type="button" class="rz-old" hidden>${s.old}</button></div><ol class="rz-all" hidden></ol>
      <div class="rz-ft"><div class="rz-sgs" role="group" aria-label="${s.sigs}">${DEPTS.map((q, i) => `<p class="rz-sg" data-id="${q.id}" data-s="on"><svg viewBox="0 0 98 34" aria-hidden="true"><path class="ink" pathLength="1" d="${SIGN[i]}"/><path class="cut" pathLength="1" d="${SCRAWL}"/></svg><span>${q.name[L]}</span></p>`).join('')}</div></div>
    </div><p class="rz-live sr-only" role="status"></p></section>
    <p class="rz-src">${s.src.replace('<a>', '<a href="https://scp-wiki.wikidot.com/experiment-log-t-98816-oc108-682" target="_blank" rel="noopener noreferrer">').replace('</a>', `${newTab()}</a>`)}</p>`
}

export const view = () => {
  setHere(...HERE)
  return page()
}
const page = () =>
  scpPage({
    id: '682',
    body,
    mount,
    scene: (c, out, noise) => {
      // the tank: a pump, thick bubbles, and drops from the ceiling
      const pump = c.createOscillator()
      const pg = c.createGain()
      const trem = c.createOscillator()
      const tg = c.createGain()
      pump.type = 'triangle'
      pump.frequency.value = 46
      pg.gain.value = 0.12
      trem.frequency.value = 0.7
      tg.gain.value = 0.04
      trem.connect(tg).connect(pg.gain)
      pump.connect(pg).connect(out)
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 210
      g.gain.value = 0.16
      n.connect(f).connect(g).connect(out)
      ;[pump, trem, n].forEach((q) => q.start())
      const id = window.setInterval(() => {
        const p = Math.random() * 1.4 - 0.7
        if (Math.random() < 0.7) for (let i = 0; i < 1 + Math.random() * 3; i++) note({ f: 130 + Math.random() * 160, to: 380 + Math.random() * 240, dur: 0.09, vol: 0.05, at: i * 0.12, pan: p, attack: 0.02 })
        if (Math.random() < 0.18) note({ f: 1500, to: 900, dur: 0.12, vol: 0.02, pan: -p })
      }, 850)
      return { nodes: [pump, trem, n], end: () => clearInterval(id) }
    },
    file: {
      about: [
        x('A large creature, vaguely like a reptile. Nobody knows where it came from. It is very intelligent, and it hates everything that is alive.', 'Uma criatura grande, que lembra um réptil. Ninguém sabe de onde veio. É muito inteligente e odeia tudo que é vivo.'),
        x('It takes energy from anything it swallows, and grows or shrinks with what it eats or loses. It has been seen moving and speaking with 87% of its body destroyed or rotten.', 'Tira energia de qualquer coisa que engole, e cresce ou encolhe conforme o que come ou perde. Já foi visto andando e falando com 87% do corpo destruído ou podre.'),
        x('The file says to destroy it as soon as possible, and also that no means the Foundation has can do it. There is a very long log of attempts. Each idea is supposed to be tried on a piece of it first. Pieces do get destroyed. It does not.', 'A ficha manda destruí-lo assim que possível, e também diz que a Fundação não tem meios para isso. Existe um registro bem longo de tentativas. A regra é testar cada ideia antes num pedaço dele. Pedaço, às vezes, dá para destruir. Ele, não.'),
      ],
      contain: [
        x('A chamber of five by five by five metres, lined with 25 cm of acid-resistant steel. It is filled with hydrochloric acid until the animal is covered.', 'Uma câmara de cinco por cinco por cinco metros, forrada com 25 cm de aço resistente a ácido. Fica cheia de ácido clorídrico até cobrir o bicho.'),
        x('Nobody may talk to it. There is no town within fifty kilometres. The file counts 17 attempts to escape, and 6 of them worked.', 'Ninguém pode falar com ele. Não há cidade num raio de cinquenta quilômetros. A ficha conta 17 tentativas de fuga, e 6 deram certo.'),
      ],
    },
    ours: x('The ten tests, the tissue samples and what each test did come from the log, and so does the second round of peanuts. The exception is the toaster: in the log the request for SCP-426 was denied, and its scene at the window is an SCPVerse creation. What is also ours: this drawing, the button you press, the light going off for SCP-173 (in the log, the staff blinded it), the second try of everything else, what remains on its body and what breaks in the building when the log does not say, the corridor and its fog, the departments and their signatures, the ways out, and everything it says, except the line about the broom. In the file the acid covers the whole animal; here we lowered it so that you can see.', 'Os dez testes, as amostras de tecido e o que cada teste fez vêm do registro, e a segunda rodada de amendoim também. A exceção é a torradeira: no registro, o pedido do SCP-426 foi negado, e a cena dela na janela é invenção do SCPVerse. Também é criação nossa: este desenho, o botão que você aperta, a luz que apaga para o SCP-173 (no registro, a equipe cegou ele), a segunda tentativa de todo o resto, o que fica no corpo dele e o que quebra no prédio quando o registro não diz, o corredor e a neblina, os setores e as assinaturas, as saídas e tudo que ele fala, menos a frase da vassoura. Na ficha, o ácido cobre o bicho inteiro. Aqui baixamos o nível para você enxergar.'),
  })
