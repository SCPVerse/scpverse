// SCP-662: a silver bell with no clapper, in a bare test room. Shake it and Mr. Deeds is in the room, but he only moves
// while nobody is looking: outside the part of the room on the screen, behind closed eyes, or with the tab in the
// background. What he brings stays, and the room stops being bare.
import './scp662.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { hasSfx, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { bell, caseBack, caseFront, caseShut, deeds, FLOOR, parcel, room, TABLE, THINGS, WORLD } from './scp662-room'
import { ENDS, HELLO, label, OBJ, SAY, SEEN, THANKS, understand, USE, type Ask, type Kind } from './scp662-lines'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  name: x('Butler’s Hand Bell', 'Sino de Mão do Mordomo'),
  tag: x('Hold the bell and shake it. Then look somewhere else.', 'Segure o sino e balance. Depois olhe para outro lado.'),
  tagS: x('High Value Storage, locker 23C', 'Cofre de alto valor, armário 23C'),
  bell: x('Shake the silver bell', 'Balançar o sino de prata'),
  left: x('Look left', 'Olhar para a esquerda'), right: x('Look right', 'Olhar para a direita'),
  shut: x('Close your eyes', 'Fechar os olhos'), put: x('Put the bell away', 'Guardar o sino'),
  field: x('Your request', 'Seu pedido'), lastField: x('One last request', 'Um último pedido'), give: x('Hand it to him', 'Entregar a ele'),
  ph: [x('A ham sandwich', 'Um sanduíche de presunto'), x('A blue Corvette', 'Um Corvette azul'), x('Something to do tonight', 'Alguma coisa para fazer hoje à noite'), x('Anything at all', 'Qualquer coisa')],
  rest: x('That is all. Go and rest.', 'É só isso. Pode descansar.'), mute: x('Close it without a word', 'Fechar sem dizer nada'), stay: x('Not yet', 'Ainda não'),
  door: x('The corridor behind the door', 'O corredor atrás da porta'), screen: x('Behind the folding screen', 'Atrás do biombo'), inside: x('The bell case', 'O estojo do sino'),
  stage: x('The room', 'A sala'), hands: x('Mr. Deeds', 'Sr. Deeds'), butler: x('Mordomo', 'Mordomo'),
  list: x('What was asked', 'O que foi pedido'), yes: x('brought', 'trazido'), no: x('politely declined', 'recusado com educação'), did: x('done', 'feito'), told: x('answered', 'respondido'),
  ring: x('Take the bell out again', 'Tirar o sino do estojo'), bare: x('Give the room back as it was', 'Devolver a sala como era'),
  struck: x('The archive struck out what he called you. He got it right, and nobody had told him.', 'O arquivo riscou o nome pelo qual ele chamou você. Estava certo, e ninguém tinha contado a ele.'),
  open: x('A test room with a table, a door and a folding screen. The bell is the only thing here worth taking.', 'Uma sala de teste com uma mesa, uma porta e um biombo. O sino é a única coisa aqui que vale a pena levar.'), back: x('The room is as you left it. The bell is in its case.', 'A sala está como você deixou. O sino está no estojo.'),
  eyes: x('Closing your eyes also counts.', 'Fechar os olhos também vale.'), walls: x('If you would close your eyes a moment, there is something I should like to do about these walls.', 'Se puder fechar os olhos um instante, eu gostaria de dar um jeito nestas paredes.'),
}
const HERE = [
  x('Shake the bell to call Mr. Deeds, ask him for anything in your own words, then look away so that he can fetch it.', 'Balance o sino para chamar o sr. Deeds, peça qualquer coisa com as suas palavras e olhe para outro lado para ele poder buscar.'),
  x('To look around: drag the room, use the left and right arrows, or the arrows at the sides. Closing your eyes also counts, and so does changing tabs.', 'Para olhar em volta: arraste a sala, use as setas do teclado ou as setas dos lados. Fechar os olhos também vale, e trocar de aba também.'),
  x('What he brings stays in the room and can be used. When you are done, put the bell away.', 'O que ele traz fica na sala e pode ser usado. Quando terminar, guarde o sino.'),
]
const NAME = '████ ███████'
/** Where he can stand: the corridor, beside the table on each side, the folding screen. */
const SPOTS = [{ x: 300, y: 742 }, { x: 1352, y: 846 }, { x: 2440, y: 846 }, { x: 3476, y: 846 }]
interface Room { have: string[]; drink: [string, boolean]; paper: boolean; clean: boolean; label: string; game: number; log: [string, string][]; off: boolean }
const FRESH: Room = { have: [], drink: ['#a5561c', false], paper: false, clean: false, label: '', game: 0, log: [], off: false }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bt-stage')
  const world = $('.bt-world')
  const things = $<SVGGElement>('.b-things')
  const him = $<SVGGElement>('.b-deeds')
  const field = $<HTMLInputElement>('#b-i')
  const bellB = $<HTMLButtonElement>('.bt-bell')
  const R: Room = { ...FRESH, ...getNote<Partial<Room>>('662.room', {}) }
  R.have = R.have.filter((t) => t === 'rug' || t === 'parcel' || THINGS[t])
  R.log = []
  const keep = () => setNote('662.room', { ...R, log: [] })
  const slow = reduced ? 0 : 1

  // ------------------------------------------------ looking
  let W = 0
  let u = 1
  let view = 1000
  let cam = 0
  let to = 0
  let shut = false
  let ended = false
  const most = () => Math.max(0, WORLD - view)
  const middle = () => most() / 2
  const put = () => (world.style.transform = `translate3d(${(-cam * u).toFixed(2)}px,0,0)`)
  const size = () => {
    // while the layout settles the stage can be so low that the whole room fits: that is the middle
    const mid = view > 1 && W && view < WORLD ? cam + view / 2 : WORLD / 2
    W = stage.clientWidth
    u = stage.clientHeight / 900
    view = W / u
    stage.style.setProperty('--u', `${u}px`)
    cam = to = Math.max(0, Math.min(most(), mid - view / 2))
    put()
  }
  const blind = () => shut || document.hidden
  const seen = (at: number, half: number) => !blind() && at + half > cam + 6 && at - half < cam + view - 6
  const look = (n: number, snap = false) => {
    to = Math.max(0, Math.min(most(), n))
    if (snap || reduced) (cam = to), put()
    arrows()
  }
  const arrows = () => {
    // at the end of the room the arrow is out of reach, but it does not drop the focus of whoever pressed it
    for (const [q, end] of [['.bt-l', to <= 2], ['.bt-r', to >= most() - 2]] as const) {
      const b = $<HTMLButtonElement>(q)
      b.setAttribute('aria-disabled', String(end))
      b.tabIndex = end && b !== document.activeElement ? -1 : 0
    }
  }
  const turn = (d: number) => {
    const stops = [0, middle(), most()]
    // on a narrow screen the room has more places to stop at
    const all = view < 1100 ? [0, most() * 0.26, middle(), most() * 0.74, most()] : stops
    look(d > 0 ? all.find((s) => s > to + 8) ?? most() : [...all].reverse().find((s) => s < to - 8) ?? 0)
  }

  // ------------------------------------------------ words
  const sayEl = $('.bt-say')
  const seeEl = $('.bt-see')
  let hold = 0
  const speak = (t: Text, key = '') => {
    const s = t[L].replace('{n}', NAME)
    sayEl.innerHTML = s ? `<b class="sr-only">${T.hands[L]}: </b>${esc(s).replace(NAME, `<span class="bt-x" aria-label="${L === 'en' ? 'your name, struck out' : 'seu nome, riscado'}">${NAME}</span>`)}` : ''
    sayEl.classList.toggle('is-long', s.length > 84)
    seeEl.textContent = ''
    hold = performance.now() + 1200 + s.length * 45
    if (!reduced) gsap.fromTo(sayEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, overwrite: true })
    if (key) void voice(`662.${key}`, { pan: seen(spot().x, 60) ? 0 : Math.sign(spot().x - cam - view / 2) * 0.6 })
  }
  const tell = (t: Text, sub: Record<string, string> = {}) => {
    let s = t[L]
    for (const [k, v] of Object.entries(sub)) s = s.replace(`{${k}}`, v)
    seeEl.textContent = s
    if (!reduced) gsap.fromTo(seeEl, { opacity: 0 }, { opacity: 1, duration: 0.6, overwrite: true })
  }

  // ------------------------------------------------ him
  type State = 'none' | 'called' | 'here' | 'sent' | 'away' | 'hold'
  let st: State = 'none'
  let at = -1
  let t = 0
  let waits = 0
  let job: Ask | null = null
  let jobLabel = ''
  let greeted = false
  
  let goneFrom = -1
  let goneAt = 0
  let served = 0
  const spot = () => SPOTS[Math.max(0, at)]
  const face = $<SVGGElement>('.d-face')
  const side = (n: number) => (at < 0 || Math.abs(n - cam - view / 2) < view * 0.2 ? SEEN.near : n < cam + view / 2 ? SEEN.left : SEEN.right)
  const panOf = (n: number) => Math.max(-0.9, Math.min(0.9, (n - cam - view / 2) / view))
  const stand = (n: number) => {
    at = n
    him.style.display = n < 0 ? 'none' : ''
    if (n >= 0) him.setAttribute('transform', `translate(${SPOTS[n].x} ${SPOTS[n].y}) scale(${n === 0 ? 0.9 : 1.04})`)
    // the lens on the wall loses its light each time he moves
    root.classList.add('is-moved')
    later(700, () => root.classList.remove('is-moved'))
  }
  const steps = (n: number) => {
    const p = panOf(n)
    if (hasSfx('passo-madeira')) [0, 0.42, 0.86].forEach((d) => sfx('passo-madeira', { pan: p, at: d, vol: 0.4 }))
    else [0, 0.42, 0.86].forEach((d) => (hush({ f: 420, to: 180, q: 1.2, dur: 0.09, vol: 0.12, at: d, pan: p }), note({ f: 92, to: 60, dur: 0.1, vol: 0.05, at: d, pan: p })))
    cap(x('two or three steps, and then nothing', 'dois ou três passos, e depois nada'), p)
  }
  /** The nearest place that nobody is looking at. Behind closed eyes, any of them. */
  const free = (not = -1) => {
    const c = cam + view / 2
    const ok = SPOTS.map((s, i) => ({ i, d: Math.abs(s.x - c) })).filter(({ i }) => i !== not && !seen(SPOTS[i].x, 130))
    ok.sort((a, b) => a.d - b.d)
    return ok[0]?.i ?? -1
  }
  const load = (html: string) => {
    $('.d-load').innerHTML = html
    him.classList.toggle('has-tray', !!html)
  }
  const go = (s: State) => {
    st = s
    t = 0
    root.dataset.st = s
    const busy = !(s === 'here' || s === 'hold')
    // the request is handed over and the card leaves with him: the hand goes to what makes him work, closed eyes
    const wrote = busy && $('.bt-form').contains(document.activeElement)
    $('.bt-form').inert = busy
    $<HTMLButtonElement>('.bt-put').disabled = s !== 'here'
    if (wrote && s === 'sent') $('.bt-shut').focus({ preventScroll: true })
  }

  // ------------------------------------------------ what he brings
  const where = (id: string) => (id === 'rug' ? { x: 1900, half: 540 } : id === 'parcel' ? { x: 1900, half: 80 } : { x: THINGS[id].x, half: THINGS[id].w / 2 })
  const draw = (id: string) => {
    if (id === 'rug') return void root.classList.add('has-rug')
    let g = things.querySelector<SVGGElement>(`[data-t="${id}"]`)
    if (!g) {
      g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      g.dataset.t = id
      g.setAttribute('role', 'button')
      g.setAttribute('tabindex', '0')
      g.setAttribute('class', `b-t is-${id}`)
      things.append(g)
    }
    g.setAttribute('aria-label', OBJ[id][L])
    const o = THINGS[id]
    const px = o?.x ?? 1900
    const py = !o ? 800 : (o.on === 'table' ? TABLE - 4 : o.on === 'floor' ? FLOOR : 0) + (o.y ?? 0)
    g.setAttribute('transform', `translate(${px} ${py})`)
    g.innerHTML = `<g class="b-in">${id === 'parcel' ? parcel(esc(R.label)) : o.svg}</g><rect class="b-hit" x="${-(o?.w ?? 124) / 2}" y="${-(o?.on === 'wall' ? o.h / 2 : o?.h ?? 92)}" width="${o?.w ?? 124}" height="${o?.h ?? 96}"/>`
    if (id === 'drink') g.classList.toggle('is-glass', R.drink[1]), g.style.setProperty('--drink', R.drink[0])
    if (id === 'clock') hands()
    if (id === 'game') g.dataset.n = String(R.game)
    if (id === 'lamp') lampOn(!R.off)
  }
  const hands = () => {
    const d = new Date()
    main.querySelector('.b-hh')?.setAttribute('transform', `rotate(${((d.getHours() % 12) + d.getMinutes() / 60) * 30})`)
    main.querySelector('.b-mm')?.setAttribute('transform', `rotate(${d.getMinutes() * 6})`)
  }
  const lampOn = (on: boolean) => {
    R.off = !on
    root.classList.toggle('has-lamp', on && R.have.includes('lamp'))
  }
  const place = (id: string) => {
    if (!R.have.includes(id)) R.have.push(id)
    used.delete(id)
    things.querySelector(`[data-t="${id}"]`)?.removeAttribute('data-n')
    draw(id)
    const p = panOf(where(id).x)
    if (THINGS[id]?.on === 'table') sfx('copo', { pan: p, vol: 0.5 })
    note({ f: 1900, dur: 0.12, vol: 0.02, pan: p })
    hush({ f: 260, to: 120, q: 0.8, dur: 0.16, vol: 0.1, pan: p })
    if (id === 'gramophone') playing(true)
    keep()
  }
  const wash = () => ((R.clean = true), root.classList.add('is-clean'), keep())
  const papered = () => ((R.paper = true), root.classList.add('is-paper'), keep())
  const empty = () => {
    R.have = []
    R.label = ''
    things.replaceChildren()
    root.classList.remove('has-rug', 'has-lamp', 'is-paper')
    R.paper = false
    playing(false)
    keep()
  }
  /** Is the place where it goes out of sight? */
  const clearAt = (a: Ask) => (a.brings ? (({ x: px, half }) => !seen(px, half))(where(a.brings)) : a.does === 'clean' || a.does === 'hair' ? true : blind())
  const finish = (a: Ask) => {
    if (a.brings) place(a.brings)
    if (a.does === 'clean') wash()
    if (a.does === 'paper') papered()
    if (a.does === 'empty') empty()
    served++
    record('scp-662', served, 'served')
  }

  // ------------------------------------------------ time
  let stop = () => {}
  let playingNow = false
  const playing = (on: boolean) => {
    if (on === playingNow) return
    playingNow = on
    root.classList.toggle('is-music', on)
    stop()
    stop = () => {}
    if (!on) return
    // a slow waltz, one record, thin as a horn makes it
    const TUNE = [392, 0, 494, 587, 0, 494, 440, 0, 523, 659, 0, 523, 494, 0, 587, 784, 0, 587, 740, 659, 587, 523, 494, 440]
    let i = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      const f = TUNE[i % TUNE.length]
      if (f) note({ f, type: 'triangle', dur: 0.62, vol: 0.022, attack: 0.03 }), note({ f: f * 2, dur: 0.4, vol: 0.006 })
      if (i % 3 === 0) note({ f: [98, 98, 131, 131, 98, 147, 147, 98][(i / 3) % 8], type: 'triangle', dur: 0.5, vol: 0.03 })
      else note({ f: 247, type: 'triangle', dur: 0.16, vol: 0.01 })
      if (i % 5 === 0) hush({ f: 5200, q: 3, dur: 0.03, vol: 0.02 })
      i++
    }, 330)
    const hiss = bed((c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'highpass'
      f.frequency.value = 3800
      g.gain.value = 0.006
      n.connect(f).connect(g).connect(out)
      n.start()
      return { nodes: [n] }
    })
    stop = () => (clearInterval(id), hiss())
  }
  let gameSeen = true
  const step = (dt: number) => {
    t += dt
    const fast = blind() ? 0.35 : 1
    if (st === 'called' && t > 0.9 * fast) {
      const n = free()
      if (n >= 0) {
        stand(n)
        steps(SPOTS[n].x)
        go('here')
        const h = new Date().getHours()
        speak(greeted ? SAY.again[served % 3] : h < 5 || h >= 18 ? SAY.hello.night : h < 12 ? SAY.hello.am : SAY.hello.pm, greeted ? `again-${served % 3}` : h < 5 || h >= 18 ? 'hello-night' : h < 12 ? 'hello-am' : 'hello-pm')
        if (!greeted) later(4200, () => st === 'here' && !served && tell(T.struck))
        greeted = true
      }
    } else if (st === 'sent') {
      if (!seen(spot().x, 130)) {
        goneFrom = at
        goneAt = performance.now()
        stand(-1)
        go('away')
        steps(SPOTS[goneFrom].x)
      } else if (t > 5.5 && waits < 3) {
        speak(SAY.wait[waits++], `wait-${waits}`)
        if (waits > 1) later(1800, () => st === 'sent' && tell(T.eyes))
        t = 0
      }
    } else if (st === 'away' && job && t > 1.7 * fast) {
      const n = free(blind() ? -1 : goneFrom)
      if (n < 0) return
      const a = job
      stand(n)
      steps(SPOTS[n].x)
      if (clearAt(a)) {
        finish(a)
        job = null
        go('here')
        speak(a.done ?? SAY.again[0], `${a.brings === 'parcel' ? 'parcel' : slug(a.log.en)}.done`)
        if (R.have.length >= 4 && !R.paper && !asked) (asked = true), later(5200, () => st === 'here' && !ended && speak(T.walls, 'walls'))
      } else {
        load(a.brings && a.brings !== 'rug' && THINGS[a.brings]?.on === 'table' ? THINGS[a.brings].svg : a.brings === 'parcel' ? parcel(esc(jobLabel)) : '')
        him.querySelector('.d-load')?.classList.toggle('is-glass', R.drink[1])
        him.style.setProperty('--drink', R.drink[0])
        go('hold')
        speak(SAY.hold, 'hold')
      }
    } else if (st === 'hold' && job) {
      if (clearAt(job) && !seen(spot().x, 150)) {
        const a = job
        finish(a)
        job = null
        load('')
        stand(free())
        go('here')
        speak(a.done ?? SAY.again[0], `${a.brings === 'parcel' ? 'parcel' : slug(a.log.en)}.done`)
      } else if (t > 7 && waits < 3) {
        t = 0
        waits++
        tell(T.eyes)
      }
    }
    // things that only change when nobody looks
    if (blind() && asked && !R.paper && at >= 0) {
      papered()
      later(500, () => speak(SAY.paper, 'paper'))
    }
    const g = R.have.includes('game')
    if (g) {
      const now = seen(THINGS.game.x, 150)
      if (gameSeen && !now && R.game < 3 && at >= 0) {
        R.game++
        things.querySelector<SVGGElement>('[data-t="game"]')!.dataset.n = String(R.game)
        keep()
      }
      if (!gameSeen && now && R.game === 3 && st === 'here' && !won) (won = true), later(700, () => speak(SAY.won, 'won'))
      gameSeen = now
    }
    for (const id of ['drink', 'candle']) if (used.get(id) && !seen(where(id).x, where(id).half)) used.delete(id), things.querySelector(`[data-t="${id}"]`)?.removeAttribute('data-n')
  }
  let asked = R.paper
  let won = false
  const used = new Map<string, number>()

  // ------------------------------------------------ asking
  const send = (raw: string, last = false) => {
    const v = raw.trim().slice(0, 90)
    if (!v) return
    if (!last && THANKS.test(v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return speak(SAY.thanks, 'thanks')
    if (!last && HELLO.test(v.toLowerCase()) && v.split(' ').length < 4) return speak(SAY.hi, 'hi')
    let a = understand(v)
    const l = a ? null : label(v)
    if (!a && l) {
      jobLabel = l
      a = { re: /$^/, kind: 'thing', log: { en: l, 'pt-BR': l }, brings: 'parcel', say: SAY.parcel, done: SAY.parcelDone }
    }
    if (!a) {
      R.log.push([v, 'over'])
      speak(SAY.puzzled[R.log.length % 3], `puzzled-${R.log.length % 3}`)
      help.miss()
      return last ? later(2600 * (slow || 0.5), () => close('over')) : undefined
    }
    help.ok()

    const works = !a.no && !!(a.brings || a.does)
    R.log.push([a.log[L] === l ? l! : a.log[L], a.no ? 'no' : a.does ? 'did' : works ? 'yes' : 'told'])
    if (a.drink) R.drink = a.drink
    if (a.brings === 'parcel') R.label = jobLabel
    const more = !!a.brings && R.have.includes(a.brings) && !['parcel', 'drink', 'cloche', 'blanket'].includes(a.brings)
    const own = a.brings === 'parcel' ? 'parcel' : slug(a.log.en)
    speak(more ? SAY.have : a.say, more ? 'have' : `${own}.say`)
    hush({ f: 1400, to: 900, q: 0.6, dur: 0.12, vol: 0.06 })
    sfx('papel', { vol: 0.35 })
    waits = 0
    if (last) {
      job = null
      return void later(3400 * (slow || 0.7), () => close(a.kind, works ? a : null))
    }
    if (works) (job = a), go('sent')
  }
  const wantLast = () => {
    root.classList.add('is-last')
    speak(SAY.last, 'last')
    field.placeholder = T.ph[3][L]
    $('.bt-lab').textContent = T.lastField[L]
    field.value = ''
    focusSoon(field)
  }
  const notYet = () => {
    root.classList.remove('is-last')
    $('.bt-lab').textContent = T.field[L]
    ph()
    speak(SAY.again[0], 'again-0')
  }
  const focusSoon = (el: HTMLElement) => matchMedia('(pointer: fine)').matches && later(60, () => el.focus({ preventScroll: true }))
  const lids = (down: boolean) => {
    shut = down
    root.classList.toggle('is-shut', down)
  }
  const close = (how: Kind | 'proper' | 'silent', a: Ask | null = null) => {
    if (ended) return
    ended = true
    lids(true)
    playing(false)
    later(1500, () => {
      if (a) finish(a)
      go('none')
      root.classList.remove('is-last')
      root.classList.add('is-end')
      const card = $('.bt-end')
      const e = ENDS[how]
      card.innerHTML = `<div class="bt-card is-${how}"><p class="bt-mr">${how === 'harm' || how === 'silent' ? '' : 'Mr. Deeds'}</p><h2>${esc(e.t[L])}</h2><p class="bt-p">${esc(e.p[L])}</p></div>
        <div class="bt-after">${R.log.length ? `<h3>${T.list[L]}</h3><ol>${R.log.slice(-7).map(([q, r]) => `<li><span>${esc(q)}</span><i>${(T as unknown as Record<string, Text>)[r]?.[L] ?? '…'}</i></li>`).join('')}</ol>` : ''}
        <div class="bt-re"><button type="button" data-a="ring">${T.ring[L]}</button>${R.have.length ? `<button type="button" class="is-q" data-a="bare">${T.bare[L]}</button>` : ''}</div></div>`
      card.hidden = false
      record('scp-662', 1, how)
      stand(how === 'silent' ? 1 : -1)
      size()
      look(how === 'silent' && view < 1100 ? SPOTS[1].x - view * 0.4 : middle(), true)
      sfx('trinco', { vol: 0.5 })
      hush({ f: 500, to: 160, q: 0.8, dur: 0.18, vol: 0.18 })
      later(700, () => {
        lids(false)
        focusEnd(card.querySelector('h2')!)
        if (how !== 'silent') later(900, () => steps(cam + view * 1.4))
      })
    })
  }
  const again = (bare: boolean) => {
    if (bare) {
      Object.assign(R, { ...FRESH, have: [], log: [] })
      empty()
      root.classList.remove('is-clean')
    }
    R.log = []
    root.classList.remove('is-end')
    $('.bt-end').hidden = true
    ended = false
    greeted = false
    asked = R.paper
    served = 0
    stand(-1)
    notYet()
    sayEl.textContent = ''
    go('none')
    size()
    look(middle(), true)
    bellB.focus({ preventScroll: true })
  }

  // ------------------------------------------------ the bell
  const hangs = { x: 0, y: 0, r: 0 }
  const swing = () => (bellB.style.transform = `translate(${hangs.x}px, ${hangs.y}px) rotate(${hangs.r}deg)`)
  let lastRing = 0
  const ring = () => {
    const now = performance.now()
    if (ended || now - lastRing < 900) return
    lastRing = now
    // it is heard, but not from where the bell is
    const p = Math.random() < 0.5 ? -0.75 : 0.75
    if (hasSfx('sino-mao')) sfx('sino-mao', { pan: p, vol: 0.55 })
    else for (const [m, v, d] of [[1, 0.06, 2.4], [2.76, 0.03, 1.5], [5.4, 0.018, 0.8], [8.9, 0.008, 0.4]]) note({ f: 1396 * m, dur: d, vol: v, pan: p, attack: 0.002 }), note({ f: 1396 * m, dur: d * 0.8, vol: v * 0.6, pan: p, at: 0.17, attack: 0.002 })
    cap(x('a small clear bell', 'um sininho claro'), p)
    if (!reduced) gsap.fromTo('.bt-ring', { scale: 0.4, opacity: 0.8 }, { scale: 3.4, opacity: 0, duration: 1.5, ease: 'power2.out', stagger: 0.16, overwrite: true })
    tell(SEEN.rang)
    help.ok()
    if (st === 'none') go('called')
    else if (st === 'here') speak(SAY.still, 'still')
  }
  const shake = () => {
    if (reduced) return ring()
    gsap.timeline({ onUpdate: swing }).to(hangs, { y: -46 * u, duration: 0.16 }).to(hangs, { r: 26, duration: 0.08 }).to(hangs, { r: -26, duration: 0.11, repeat: 4, yoyo: true, onStart: ring }).to(hangs, { r: 0, y: 0, x: 0, duration: 0.3, ease: 'power2.out' })
  }
  let grab: { id: number; sx: number; sy: number; lx: number; dir: number; turns: number; last: number; far: number } | null = null
  bellB.addEventListener('pointerdown', (e) => {
    if (ended) return
    grab = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, dir: 0, turns: 0, last: 0, far: 0 }
    bellB.setPointerCapture(e.pointerId)
    bellB.classList.add('is-held')
  })
  bellB.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return
    const dx = e.clientX - grab.lx
    // it stays in the hand, wherever the hand goes inside the room
    const box = stage.getBoundingClientRect()
    hangs.x = Math.max(box.left + 20, Math.min(box.right - 20, e.clientX)) - grab.sx
    hangs.y = Math.max(box.top + 40, Math.min(box.bottom - 10, e.clientY)) - grab.sy
    hangs.r += (Math.max(-34, Math.min(34, -dx * 3)) - hangs.r) * 0.5
    swing()
    grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy))
    if (Math.abs(dx) > 2.5) {
      const d = Math.sign(dx)
      const now = performance.now()
      if (now - grab.last > 700) grab.turns = 0
      if (d !== grab.dir) (grab.turns++, (grab.last = now), (grab.dir = d))
      if (grab.turns >= 4) (grab.turns = 0), ring()
      grab.lx = e.clientX
    }
  })
  let dropped = 0
  const drop = () => {
    if (!grab) return
    if (grab.far > 8) dropped = performance.now()
    else if (performance.now() - lastRing > 900) later(40, () => performance.now() - lastRing > 900 && tell(SEEN.bell))
    grab = null
    bellB.classList.remove('is-held')
    if (reduced) (hangs.x = hangs.y = hangs.r = 0), swing()
    else gsap.to(hangs, { x: 0, y: 0, r: 0, duration: 0.5, ease: 'back.out(2)', onUpdate: swing, onComplete: () => { hush({ f: 900, to: 300, q: 1, dur: 0.05, vol: 0.06 }) } })
  }
  bellB.addEventListener('pointerup', drop)
  bellB.addEventListener('pointercancel', drop)
  bellB.addEventListener('click', (e) => {
    // the keyboard shakes it; a tap only lifts it, unless it has been tapped before
    if (e.detail === 0 || (taps++ >= 1 && performance.now() - dropped > 400)) shake()
    else if (performance.now() - dropped > 400 && !reduced) gsap.fromTo(hangs, { r: 0 }, { r: 9, duration: 0.09, repeat: 3, yoyo: true, onUpdate: swing })
  })
  let taps = 0

  // ------------------------------------------------ hands on the room
  const use = (g: SVGGElement) => {
    const id = g.dataset.t!
    const lines = USE[id]
    const n = used.get(id) ?? 0
    const line = id === 'game' ? lines[Math.min(2, Math.max(0, R.game - 1))] : lines[Math.min(n, lines.length - 1)]
    tell(line, { l: R.label })
    if (id === 'cloche') sfx('metal', { vol: 0.3 }), note({ f: 1240, dur: 0.5, vol: 0.03 })
    else if (id === 'drink') sfx('copo', { vol: 0.5 })
    else if (id === 'book' || id === 'parcel') sfx('papel', { vol: 0.4 })
    else if (id === 'gold' || id === 'silver') note({ f: 110, to: 80, dur: 0.2, vol: 0.12 })
    hush({ f: 700, to: 300, q: 0.8, dur: 0.1, vol: 0.05 })
    if (id === 'lamp') return lampOn(R.off), keep()
    if (id === 'gramophone') return playing(!playingNow)
    if (id === 'parcel' && n) used.set(id, 0), g.removeAttribute('data-n')
    else if (id !== 'game') used.set(id, n + 1), (g.dataset.n = String(Math.min(2, n + 1)))
    if (!reduced) gsap.fromTo(g.querySelector('.b-in'), { y: -6 }, { y: 0, duration: 0.4, ease: 'bounce.out' })
  }
  const spotClick = (k: string) => {
    if (k === 'case') return tell(SEEN.inside)
    const away = st === 'away' || st === 'none'
    tell(k === 'door' ? (away ? SEEN.doorAway : SEEN.door) : st === 'away' ? SEEN.screenAway : SEEN.screen)
  }
  const act = (el: Element) => {
    const g = el.closest<SVGGElement>('.b-t')
    if (g) return use(g), true
    const k = el.closest<SVGGElement>('[data-look]')
    if (k) return spotClick(k.dataset.look!), true
    return false
  }
  let pan: { id: number; x: number; cam: number; moved: boolean; v: number } | null = null
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) return
    pan = { id: e.pointerId, x: e.clientX, cam, moved: false, v: 0 }
  })
  const drag = (e: PointerEvent) => {
    if (!reduced && face && at >= 0) {
      const r = stage.getBoundingClientRect()
      const d = (e.clientX - r.left) / u + cam - spot().x
      face.style.transform = `translate(${Math.max(-4, Math.min(4, d / 90)).toFixed(1)}px, 0)`
    }
    if (!pan || pan.id !== e.pointerId) return
    const d = e.clientX - pan.x
    if (!pan.moved && Math.abs(d) > 6) {
      // from here on the wall stays under the finger
      pan.moved = true
      pan.x = e.clientX
      stage.classList.add('is-drag')
    } else if (pan.moved) {
      cam = to = Math.max(0, Math.min(most(), pan.cam - d / u))
      put()
    }
  }
  const up = (e: PointerEvent) => {
    if (!pan || pan.id !== e.pointerId) return
    const m = pan.moved
    pan = null
    stage.classList.remove('is-drag')
    arrows()
    if (!m) act(e.target as Element)
  }
  addEventListener('pointermove', drag, { passive: true })
  addEventListener('pointerup', up)
  const cancel = () => ((pan = null), stage.classList.remove('is-drag'))
  addEventListener('pointercancel', cancel)
  stage.addEventListener('wheel', (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && (e.preventDefault(), look(to + e.deltaX / u)), { passive: false })
  const key = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (el.matches?.('input, textarea, select') || e.ctrlKey || e.altKey || e.metaKey || ended || scrollY > innerHeight * 0.6) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault(), turn(e.key === 'ArrowRight' ? 1 : -1)
    else if ((e.key === 'Enter' || e.key === ' ') && el.closest?.('.b-t, [data-look]')) e.preventDefault(), act(el)
  }
  addEventListener('keydown', key)
  main.addEventListener('focusin', (e) => {
    // whatever takes the focus is brought into the view
    const g = (e.target as Element).closest<SVGGElement>('.b-t, [data-look]')
    if (!g || pan || !g.matches(':focus-visible')) return
    const r = g.getBoundingClientRect()
    const s = stage.getBoundingClientRect()
    if (r.left < s.left + 20 || r.right > s.right - 20) look(cam + ((r.left + r.right) / 2 - s.left) / u - view / 2)
  })
  main.addEventListener('scroll', () => (stage.scrollLeft = 0), true)

  const eyes = () => {
    if (shut || ended) return
    lids(true)
    hush({ f: 300, to: 160, q: 0.7, dur: 0.3, vol: 0.06 })
    // they open when he is done, or after a moment
    const t0 = performance.now()
    const id = window.setInterval(() => {
      const d = performance.now() - t0
      if (d < 1500 || (d < 4200 && (st === 'called' || st === 'sent' || st === 'away' || st === 'hold'))) return
      clearInterval(id)
      if (ended) return
      lids(false)
      // he is somewhere in the room now: turn until the whole of him is in sight
      if (at >= 0 && Math.abs(spot().x - cam - view / 2) > view / 2 - 190) look(spot().x - view * 0.5)
    }, 100)
    ctx.onEnd(() => clearInterval(id))
  }
  $('.bt-l').addEventListener('click', () => turn(-1))
  $('.bt-r').addEventListener('click', () => turn(1))
  $('.bt-shut').addEventListener('click', eyes)
  $('.bt-put').addEventListener('click', wantLast)
  $('.bt-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const v = field.value
    if (!v.trim()) return field.focus()
    field.value = ''
    const last = root.classList.contains('is-last')
    if (last) $('.bt-form').inert = true
    if (!matchMedia('(pointer: fine)').matches) field.blur()
    if (last && THANKS.test(v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return close('proper')
    send(v, last)
    ph()
  })
  main.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'rest') speak(SAY.thanks, 'thanks'), him.classList.add('is-bow'), later(1700 * (slow || 0.5), () => (him.classList.remove('is-bow'), close('proper')))
    if (a === 'mute') close('silent')
    if (a === 'stay') notYet(), $('.bt-put').focus({ preventScroll: true })
    if (a === 'ring' || a === 'bare') again(a === 'bare')
  })
  let phN = 0
  const ph = () => (field.placeholder = T.ph[phN++ % T.ph.length][L])
  const vis = () => {
    if (!document.hidden) return
    // time passes for him while the tab is away, even if the browser slows the clock down
    const b4 = st
    for (let i = 0; i < 12; i++) step(0.5)
    if (b4 !== st) later(900, () => tell(SAY.blur))
  }
  document.addEventListener('visibilitychange', vis)

  // ------------------------------------------------ the clock of the page
  let prev = performance.now()
  let wasSeen = false
  const every = window.setInterval(() => {
    const now = performance.now()
    const dt = Math.min(0.5, (now - prev) / 1000)
    prev = now
    if (!ended && !document.hidden) step(dt)
    // somebody turned back to catch him
    if (st === 'away' && goneFrom >= 0) {
      const s = seen(SPOTS[goneFrom].x, 40)
      if (s && !wasSeen && now - goneAt > 60 && now > hold - 2500) tell(SEEN.gone[served % 3])
      wasSeen = s
    } else wasSeen = false
    // where to look for him
    if ((st === 'here' || st === 'hold') && !ended) {
      const vis = seen(spot().x, 20)
      const hint = $('.bt-where')
      hint.textContent = vis || shut ? '' : SEEN.steps[L].replace('{s}', side(spot().x)[L])
      root.dataset.side = vis || shut ? '' : spot().x < cam + view / 2 ? 'l' : 'r'
    } else root.dataset.side = ''
    if (Math.round(now / 1000) % 30 === 0) hands()
  }, 90)
  let raf = 0
  const frame = () => {
    raf = requestAnimationFrame(frame)
    if (pan || Math.abs(to - cam) < 0.3) return
    cam += (to - cam) * 0.11
    if (Math.abs(to - cam) < 0.3) cam = to
    put()
  }
  if (!reduced) raf = requestAnimationFrame(frame)
  const ro = new ResizeObserver(size)
  ro.observe(stage)

  const help = stuck((n) => {
    if (st === 'none') tell(SEEN.bell)
    else if (st === 'here') speak(n ? SAY.wait[1] : SAY.first, n ? 'wait-2' : 'first')
    else tell(T.eyes)
  }, { after: 14, times: 4, when: () => !ended && scrollY < innerHeight * 0.5 })

  stand(-1)
  root.classList.toggle('is-paper', R.paper)
  root.classList.toggle('is-clean', R.clean)
  R.have.forEach(draw)
  go('none')
  ph()
  size()
  look(middle(), true)
  tell(R.have.length ? T.back : T.open)
  if (R.have.includes('gramophone')) void ctx.entered.then(() => later(400, () => !ended && playing(true)))
  ctx.onEnd(() => {
    clearInterval(every)
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    stop()
    gsap.killTweensOf(hangs)
    removeEventListener('pointermove', drag)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', cancel)
    removeEventListener('keydown', key)
    document.removeEventListener('visibilitychange', vis)
    root.classList.remove('is-paper', 'is-clean', 'is-end', 'is-last', 'is-shut', 'has-rug', 'has-lamp', 'is-music')
  })
}

const arrow = (d: string) => `<svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '662',
    body: (L) => `<section class="bt" aria-labelledby="b-h">
      <div class="bt-stage" role="group" aria-label="${T.stage[L]}">
        <div class="bt-world">
          <svg viewBox="0 0 ${WORLD} 900" class="bt-svg">${room('23C').replace('data-look="door"', `data-look="door" role="button" tabindex="0" aria-label="${T.door[L]}"`).replace('data-look="screen"', `data-look="screen" role="button" tabindex="0" aria-label="${T.screen[L]}"`)}
            <g data-look="case" class="b-case" role="button" tabindex="0" aria-label="${T.inside[L]}" transform="translate(1900 ${TABLE - 4})"><g class="b-open">${caseBack}${caseFront}</g><g class="b-closed">${caseShut}<g transform="translate(6 -92) rotate(-5)"><path d="M-58-66H58V0H-58z" fill="#fffaf0"/><path d="M-58-66H58V0H-58z" fill="none" stroke="#d9ccb1" stroke-width="3"/><path d="M-30-40h60M-20-24h40" stroke="#2a1a14" stroke-width="4"/></g><g class="b-glove" transform="translate(-74 -88) rotate(4)"><path d="M-34 0v-22q0-6 6-6h50q8 0 8 8v20z" fill="#fff"/><path d="M-34-12h64v12h-64z" fill="#dfe5e6"/><path d="M-20-28q-2-12 6-13 7 0 8 13M-4-28q0-14 8-14t8 14" fill="#fff" stroke="#c3ccce" stroke-width="2"/><path d="M-34-12h64M22-28v28" stroke="#b3bec1" stroke-width="2.4" fill="none"/></g></g></g>
            <g class="b-things"></g><g class="b-deeds" aria-hidden="true">${deeds}</g></svg>
          <div class="bt-title"><h1 id="b-h">SCP-662</h1><p>${T.name[L]}</p></div>
          <button type="button" class="bt-bell" aria-label="${T.bell[L]}"><i class="bt-ring"></i><i class="bt-ring"></i><svg viewBox="-44 -120 88 122" aria-hidden="true">${bell}</svg></button>
        </div>
        <button type="button" class="bt-l" aria-label="${T.left[L]}">${arrow('M25 7L12 20l13 13')}</button><button type="button" class="bt-r" aria-label="${T.right[L]}">${arrow('M15 7l13 13-13 13')}</button>
        <div class="bt-lids" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="bt-desk">
        <div class="bt-talk"><p class="bt-say" role="status"></p><p class="bt-see" role="status"></p><p class="bt-where"></p></div>
        <div class="bt-side">
          <p class="bt-tag"><b>${T.tag[L]}</b><span>${T.tagS[L]}</span></p>
          <form class="bt-form" autocomplete="off"><label class="bt-lab" for="b-i">${T.field[L]}</label><input id="b-i" maxlength="90" enterkeyhint="send"><button type="submit">${T.give[L]}</button></form>
          <div class="bt-row"><button type="button" class="bt-shut">${T.shut[L]}</button><button type="button" class="bt-put">${T.put[L]}</button></div>
          <div class="bt-row bt-bye"><button type="button" data-a="rest">${T.rest[L]}</button><button type="button" data-a="mute">${T.mute[L]}</button><button type="button" data-a="stay">${T.stay[L]}</button></div>
        </div>
        <div class="bt-end" hidden></div>
      </div></section>`,
    mount,
    scene: (c, out, noise) => {
      // the room: air in a duct, very low
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 190
      g.gain.value = 0.05
      n.connect(f).connect(g).connect(out)
      n.start()
      return { nodes: [n] }
    },
    file: {
      about: [
        x('A small bell of very pure silver, 4 cm tall, with no clapper. Inside it says “Forever Mine – S.J.W.” When somebody shakes it, a soft chime is heard, and it does not come from the bell.', 'Um sino pequeno, de prata muito pura, com 4 cm de altura e sem badalo. Dentro está escrito “Forever Mine – S.J.W.”. Quando alguém o balança, ouve-se um toque suave, que não vem do sino.'),
        x('Mr. Deeds then arrives from the nearest place nobody can see: a short, well-dressed butler who calls everyone by the right title and surname, and does not know how he knows. He brings food, flowers, even gold, but not cars, houses or anything too complex, and he needs to be out of sight to do it.', 'Então chega o sr. Deeds, vindo do lugar mais próximo que ninguém esteja vendo: um mordomo baixo e bem vestido, que chama cada pessoa pelo título e pelo sobrenome certos e não sabe como sabe. Ele traz comida, flores e até ouro, mas não carros, casas nem coisas complexas demais, e precisa sair de vista para isso.'),
        x('If he is hurt or killed he stays that way until nobody is looking. At the next ring he is well, and his suit is pressed. Every attempt to film him leaving has failed.', 'Se for ferido ou morto, fica assim até ninguém estar olhando. No toque seguinte está inteiro, de roupa passada. Todas as tentativas de filmar a saída dele falharam.'),
      ],
      contain: [
        x('It stays in its red velvet case, in locker 23C of high value storage, when nobody is testing it. It is safe to hold, and it needs polishing now and then.', 'Fica no estojo de veludo vermelho, no armário 23C do cofre de alto valor, quando não está em teste. É seguro segurar, e de vez em quando precisa de polimento.'),
        x('One doctor had his car washed, his hair cut and his laundry done by Mr. Deeds. Personal errands are now forbidden without approval from the top.', 'Um doutor mandou o sr. Deeds lavar o carro dele, cortar o cabelo dele e cuidar da roupa dele. Recados pessoais agora são proibidos sem aprovação lá de cima.'),
      ],
    },
    ours: x('The room, most of what he says, the refusals that are not in the addendum and the cards he leaves are SCPVerse creations.', 'A sala, quase tudo o que ele diz, as recusas que não estão no adendo e os cartões que ele deixa são criação do SCPVerse.'),
  })
}
