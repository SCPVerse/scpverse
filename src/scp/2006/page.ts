// SCP-2006: it can become anything, and it wants to frighten people. It learned how from very bad films, and the staff
// take an acting course so that it never finds out. The visitor walks in, it jumps, and the visitor has to be terrified:
// after the jump, with the hands, and only for as long as it holds the pose. Then it asks friendly questions, and one
// answer on the page is always true. What it learns stays with it.
import './style.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { arm, cast, rock, sphere, type Act } from './cast'
import { AGAIN, ASKS, BAD, FILMS, FOOLED, HUSHED, NOTE, POSTER, SCREAM, TEACH, type Film } from './lines'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  t1: x('Too Spooky', 'Assustador Demais'), enter: x('Walk in, whistling', 'Entrar assobiando'),
  noteH: x('From your acting teacher', 'Do seu professor de atuação'), glass: x('A sheet of paper against the glass:', 'Um papel encostado no vidro:'),
  noteL: [x('Wait for the jump.', 'Espere ele pular.'), x('Then hold to scream, and move your hands: up or to the side, or fall back.', 'Aí segure para gritar e mexa as mãos: para cima, para o lado, ou caia para trás.'), x('Let go when it lowers its arms.', 'Solte quando ele abaixar os braços.')],
  scream: x('Hold to scream', 'Segure para gritar'), gaspB: x('Hold to gasp', 'Segure para se assustar'), jumpB: x('Let it jump again', 'Deixar pular de novo'), it: x('SCP-2006', 'SCP-2006'), you: x('You', 'Você'), page: x('What you answer', 'O que você responde'), truth: x('written by hand, in the margin', 'escrito à mão, na margem'),
  film: x('First Friday of the month. It gets one new film, and it must be terrible. Which can do you open?', 'Primeira sexta-feira do mês. Ele ganha um filme novo, que precisa ser péssimo. Qual lata você abre?'), filmIt: x('Popcorn! Doc, sit here. No, HERE. You can hold my antenna.', 'Pipoca! Doc, senta aqui. Não, AQUI. Pode segurar a minha antena.'),
  look: x('It turned to look at you. Hold to gasp!', 'Ele se virou para ver a sua cara. Segure para se assustar!'), gasp: x('See? SEE? Masters.', 'Viu? VIU? Mestres.'), nogasp: x('You are not even scared. Is it the dubbing?', 'Você nem se assustou. É a dublagem?'),
  after: x('I have so many ideas now. Close your eyes. No, open them. Look over there!', 'Agora estou cheio de ideias. Fecha os olhos. Não, abre. Olha para lá!'), afterNews: x('…There was no monster in that one.', '…Nesse não tinha monstro.'),
  hiding: x('(behind the rock) I am a rock. I am a rock.', '(atrás da pedra) Eu sou uma pedra. Eu sou uma pedra.'), hid2: x('(giggling)', '(risadinha)'),
  own: x('This one is mine. I made it up. From nothing! Well, from everything.', 'Este é meu. Fui eu que inventei. Do nada! Bom, de tudo.'),
  // the quiet
  q1: x('Doc.', 'Doc.'), q2: x('I kept the things you told me. They do not have a shape.', 'Eu guardei o que você me contou. São coisas que não têm forma.'), q3: x('What are you really afraid of?', 'Do que você tem medo de verdade?'), qi: x('Your answer', 'Sua resposta'),
  cut: x('Cut.', 'Corta.'), cutP: x('The recording stops here. The rest is not shown to people in training. The director of Site 118 has only written this on the can: “It may look like a joke. It has no known limits. Do not teach it.”', 'A gravação para aqui. O resto não é mostrado para quem está em treinamento. O diretor do Sítio 118 só escreveu isto na lata: “Pode parecer piada. Não conhecemos limite para ele. Não ensinem nada.”'),
  told: x('What it wrote down', 'O que ele anotou'), retake: x('Take two, from the door', 'Tomada dois, desde a porta'),
  // the certificate
  cH: x('Certificate of Fear and Surprise', 'Certificado de Medo e Surpresa'), cS: x('Acting course for staff in contact with SCP-2006, Site 118', 'Curso de atuação para quem trabalha com o SCP-2006, Sítio 118'), cT: x('We certify that the bearer was frightened {n} by the least frightening monster at Site 118, and was believed.', 'Certificamos que a pessoa portadora se assustou {n} com o monstro menos assustador do Sítio 118, e que ele acreditou.'), times: [x('once', 'uma vez'), x('twice', 'duas vezes'), x('three times', 'três vezes'), x('four times', 'quatro vezes')],
  cN: x('Notes from the teacher', 'Observações do professor'), cIt: x('At the bottom, in crayon: “BEST SCREAMER. DO NOT CHANGE JOBS.”', 'Embaixo, em giz de cera: “MELHOR GRITO. NÃO MUDE DE EMPREGO.”'), again: x('Go back in for another shift', 'Entrar para mais um turno'),
}
const HERE = [
  x('It jumps out to scare you. Wait for the jump, hold to scream, move your hands, and let go when it lowers its arms.', 'Ele pula para assustar você. Espere o pulo, segure para gritar, mexa as mãos e solte quando ele abaixar os braços.'),
  x('With the keyboard: hold the space bar to scream and use the arrows for the hands.', 'No teclado: segure a barra de espaço para gritar e use as setas para as mãos.'),
  x('When it asks something, answer with a joke.', 'Quando ele perguntar alguma coisa, responda com bobagem.'),
  x('Nothing on this page jumps at you without warning.', 'Nada nesta página aparece de surpresa sem aviso.'),
]
type Hand = 'up' | 'side' | 'down' | 'none'
type Phase = 'door' | 'hide' | 'leap' | 'done' | 'ask' | 'cans' | 'film' | 'turn' | 'quiet' | 'end'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bm-stage')
  const mon = $<SVGGElement>('.bm-mon')
  const say = $('.bm-say')
  const big = $('.bm-line')
  const cry = $('.bm-cry')
  const act = $<HTMLButtonElement>('.bm-act')
  const skip = $<HTMLButtonElement>('.bm-skip')
  const sheet = $('.bm-sheet')
  const slow = reduced ? 1.7 : 1

  let ph: Phase = 'door'
  let who: Act = 'roman'
  let tLeap = 0
  let relaxed = 0
  let down = 0
  let hand: Hand = 'none'
  let last: Hand = 'none'
  let hands: Hand[] = []
  let learned: Text[] = []
  let misses = 0
  let good = 0
  let tries = 0
  let run = 0
  let resolveLeap: ((r: string) => void) | null = null
  const at = (ms: number, fn: () => void) => {
    const r = run
    return later(ms, () => r === run && fn())
  }
  const wait = (ms: number) => new Promise<void>((ok) => at(ms, ok))
  const read = (t: Text) => 900 + t[L].length * 42

  /** Ends the line it is saying now. */
  let skipLine = () => {}
  const set = (p: Phase) => {
    ph = p
    root.dataset.ph = p
    // during the film the sign asks for a gasp, and the button says the same
    act.textContent = (p === 'turn' ? T.gaspB : T.scream)[L]
    if (skip === document.activeElement) stage.focus({ preventScroll: true })
    skip.hidden = true
    const on = p === 'leap' || p === 'turn' || p === 'hide'
    if (!on && act === document.activeElement) stage.focus({ preventScroll: true })
    act.hidden = !on
    if (!on && down) letGo()
  }
  const talk = async (t: Text, key = '', extra = '') => {
    say.innerHTML = `<b>${T.it[L]}</b> ${esc(t[L])}${extra}`
    say.hidden = false
    if (!reduced) gsap.fromTo(say, { scale: 0.94, rotate: -2 }, { scale: 1, rotate: -0.8, duration: 0.35, ease: 'back.out(2.4)', overwrite: true })
    const l = key ? await voice(`2006.${key}`, {}) : { on: false, done: Promise.resolve() }
    const skipped = new Promise<void>((ok) => (skipLine = () => ('stop' in l && l.stop(), ok())))
    await Promise.race([l.on ? l.done : wait(read(t)), wait(read(t) + 5000), skipped])
  }
  const theremin = (up = true) => {
    const f = up ? [220, 330, 294, 466] : [466, 392, 330, 220]
    f.forEach((v, i) => {
      note({ f: v, to: f[i + 1] ?? v * 1.03, dur: 0.34, vol: 0.05, at: i * 0.3, attack: 0.08 })
      note({ f: v * 1.011, to: (f[i + 1] ?? v) * 1.02, dur: 0.34, vol: 0.028, at: i * 0.3 + 0.03, attack: 0.08 })
    })
  }

  // ------------------------------------------------ how it looks
  const colours = (a: Act) => {
    const c = POSTER[a].c
    c.forEach((v, i) => root.style.setProperty(`--bm${i + 1}`, v))
    root.dataset.act = a
  }
  const drain = () => {
    root.style.setProperty('--bm-drain', String(Math.min(1, learned.length * 0.42)))
    root.dataset.told = String(learned.length)
  }
  const wear = (a: Act | 'ball') => {
    who = a === 'ball' ? who : a
    mon.innerHTML = a === 'ball' ? sphere : cast(a)
    mon.dataset.a = a
  }
  /** From one shape to the next it is a ball for a moment. */
  const morph = async (a: Act) => {
    if (reduced) return wear(a)
    await gsap.to(mon, { scaleY: 0.5, scaleX: 1.2, duration: 0.16, transformOrigin: '50% 100%' })
    wear('ball')
    note({ f: 130, to: 420, dur: 0.22, vol: 0.08 })
    await gsap.fromTo(mon, { scaleY: 0.7, scaleX: 1.15 }, { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'back.out(3)' })
    wear(a)
    gsap.fromTo(mon, { scale: 0.6 }, { scale: 1, duration: 0.4, ease: 'back.out(2)', transformOrigin: '50% 100%' })
  }
  const poster = (t: string) => {
    big.innerHTML = t ? t.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ') : ''
    big.classList.toggle('is-long', t.length > 38)
  }

  // ------------------------------------------------ screaming
  let grow = 0
  const HA = ['none', 'up', 'side', 'down'] as const
  const pose = (h: Hand) => {
    if (h !== 'none') hand = h
    HA.forEach((k) => stage.classList.toggle(`h-${k}`, k === h))
  }
  const start = () => {
    if (down || !(ph === 'leap' || ph === 'hide' || ph === 'turn')) return
    down = performance.now()
    hand = 'none'
    help.ok()
    if (ph === 'hide') return void letGo('early')
    stage.classList.add('is-cry')
    let n = 1
    cry.textContent = 'A'
    clearInterval(grow)
    grow = window.setInterval(() => {
      n++
      cry.textContent = 'A'.repeat(Math.min(26, n))
      cry.style.setProperty('--n', String(Math.min(26, n)))
      const f = 520 + Math.sin(n * 0.9) * 40 + n * 6
      note({ f, to: f * 1.02, type: 'sawtooth', dur: 0.12, vol: 0.016, attack: 0.02 })
      note({ f: f * 1.5, type: 'triangle', dur: 0.12, vol: 0.02, attack: 0.02 })
    }, 95 * slow)
    cry.style.setProperty('--n', '1')
    hush({ f: 1400, to: 2400, q: 1.5, dur: 0.18, vol: 0.05 })
  }
  const letGo = (why = '') => {
    if (!down) return
    const from = down
    down = 0
    clearInterval(grow)
    if (stage.classList.contains('is-cry')) cry.textContent += '!'
    at(700, () => !down && (stage.classList.remove('is-cry'), (cry.textContent = ''), pose('none')))
    if (!resolveLeap) return
    const now = performance.now()
    const held = (now - from) / 1000 / slow
    const late = (from - tLeap) / 1000 / slow
    const over = relaxed ? (now - relaxed) / 1000 / slow : 0
    const r = why || (held < 0.65 ? 'short' : late > 1.7 ? 'late' : over > 1.25 ? 'long' : ph === 'turn' ? 'ok' : hand === 'none' ? 'still' : hand === last ? 'same' : 'ok')
    const f = resolveLeap
    resolveLeap = null
    f(r)
  }
  let sx = 0
  let sy = 0
  const pd = (e: PointerEvent) => {
    const el = e.target as HTMLElement
    if (el.closest('button:not(.bm-act), a, .bm-sheet, .bm-note')) return
    sx = e.clientX
    sy = e.clientY
    if (ph === 'leap' || ph === 'hide' || ph === 'turn') e.preventDefault()
    start()
  }
  const pm = (e: PointerEvent) => {
    if (!down) return
    const dx = e.clientX - sx
    const dy = e.clientY - sy
    if (Math.hypot(dx, dy) < 26) return
    pose(Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'up' : 'down')
  }
  const pu = () => letGo()
  const kd = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    // during the shift the space bar is the scream: pressed too early or held too long, it must not roll the page away
    if (e.key === ' ' && ph !== 'door' && ph !== 'end' && (el === stage || el === act)) e.preventDefault()
    if (!(ph === 'leap' || ph === 'hide' || ph === 'turn')) return
    if (el.closest('a, input') || (el.closest('button') && el !== act)) return
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) start()
    } else if (down && e.key.startsWith('Arrow')) {
      e.preventDefault()
      pose(e.key === 'ArrowUp' ? 'up' : e.key === 'ArrowDown' ? 'down' : 'side')
    }
  }
  const ku = (e: KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && letGo()
  stage.addEventListener('pointerdown', pd)
  stage.addEventListener('contextmenu', (e) => down && e.preventDefault())
  addEventListener('pointermove', pm, { passive: true })
  addEventListener('pointerup', pu)
  addEventListener('pointercancel', pu)
  addEventListener('keydown', kd)
  addEventListener('keyup', ku)
  addEventListener('blur', pu)

  // ------------------------------------------------ one scare
  const leap = (a: Act): Promise<string> => new Promise((ok) => {
    const r0 = run
    const P = POSTER[a]
    root.classList.remove('is-hid')
    stage.classList.add('is-up')
    poster(P.line[L].toUpperCase())
    say.hidden = true
    set('leap')
    tLeap = performance.now()
    relaxed = 0
    resolveLeap = ok
    theremin()
    note({ f: 82, to: 58, type: 'triangle', dur: 0.6, vol: 0.14 })
    hush({ f: 260, to: 120, q: 0.7, dur: 0.3, vol: 0.2 })
    void voice(`2006.${a}`, {})
    cap(x('a theremin, and somebody very pleased with himself', 'um teremim, e alguém muito satisfeito'))
    if (!reduced) {
      gsap.fromTo(mon, { y: 60, scale: 0.7 }, { y: 0, scale: 1, duration: 0.42, ease: 'back.out(2.6)', transformOrigin: '50% 100%' })
      gsap.fromTo(big.children, { y: 90, opacity: 0, rotate: 9 }, { y: 0, opacity: 1, rotate: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(1.9)' })
    }
    const relax = () => {
      if (r0 !== run || ph !== 'leap') return
      relaxed = performance.now()
      stage.classList.remove('is-up')
      // the arms coming down can be heard too: this is when to stop screaming
      note({ f: 294, to: 147, type: 'triangle', dur: 0.4, vol: 0.06 })
      $('.bm-low').textContent = x('It lowers its arms.', 'Ele abaixa os braços.')[L]
      later(1500, () => $('.bm-low') && ($('.bm-low').textContent = ''))
    }
    later(P.long * 1000 * slow, relax)
    // nobody screamed
    later((P.long + 2.4) * 1000 * slow, () => {
      if (r0 !== run || ph !== 'leap' || down || resolveLeap !== ok) return
      resolveLeap = null
      ok('none')
    })
  })
  const hide = async (a: Act, first = false) => {
    stage.classList.remove('is-up')
    poster('')
    root.classList.add('is-hid')
    if (first) wear(a)
    else await morph(a)
    colours(a)
    set('hide')
    let early = ''
    resolveLeap = (r) => (early = r)
    say.hidden = true
    void talk(first ? T.hiding : T.hid2)
    const t0 = performance.now()
    const ms = (first ? 2600 : 1500 + Math.random() * 1500) * (reduced ? 1.2 : 1)
    while (performance.now() - t0 < ms && !early) await wait(60)
    resolveLeap = null
    return early
  }
  /** Hides, jumps and listens. Twice at most for each monster. */
  const scare = async (a: Act, first = false): Promise<string> => {
    let r = await hide(a, first)
    if (!r) r = await leap(a)
    set('done')
    poster('')
    stage.classList.remove('is-up')
    if (r === 'ok') {
      good++
      if (hand !== 'none') last = hand
      hands.push(hand)
      const g = SCREAM.good[(good - 1) % 3]
      laugh()
      await talk(g, `good-${(good - 1) % 3}`)
      return r
    }
    misses++
    help.miss()
    if (hand !== 'none') last = hand
    hint(r)
    if (FOOLED.includes(r)) {
      // it is a poor judge of people: a weak scream is still a scream
      good++
      if (hand !== 'none') hands.push(hand)
      laugh()
    }
    // nobody screamed and it will jump again: the button does not leave while it says so
    let hurried = false
    if (r === 'none' && tries < 3) {
      skip.hidden = false
      skip.onclick = () => ((hurried = true), skipLine())
    }
    await talk(BAD[r as keyof typeof BAD], `bad-${r}`)
    if (FOOLED.includes(r)) return r
    // too much is not a failure: it is an answer, and it wants the rest
    if (r === 'long') return good++, r
    if (tries++ < 1 || r === 'early' || r === 'none') {
      if (tries < 4) {
        if (!hurried) await talk(AGAIN, 'again')
        return scare(a)
      }
    }
    return r
  }
  /** The teacher, behind the glass, sees what it does not. */
  let hinted = 0
  const hint = (r: string) => {
    const m = $('.bm-mark')
    m.innerHTML = `<span class="sr-only">${T.glass[L]} </span>${esc(TEACH[r][L])}`
    m.hidden = false
    sfx('papel', { vol: 0.3 })
    if (!reduced) gsap.fromTo(m, { y: 30, rotate: 4, opacity: 0 }, { y: 0, rotate: -2, opacity: 1, duration: 0.4, ease: 'back.out(1.8)' })
    clearTimeout(hinted)
    hinted = at(5200, () => (m.hidden = true))
  }
  const laugh = () => {
    for (let i = 0; i < 6; i++) note({ f: 330 - i * 14, to: 240 - i * 10, type: 'triangle', dur: 0.11, vol: 0.07, at: i * 0.15 })
    if (!reduced) gsap.fromTo(mon, { y: 0 }, { y: -10, duration: 0.09, repeat: 7, yoyo: true })
    // the two behind the glass try not to
    $('.bm-glass').classList.add('is-ha')
    later(2600, () => $('.bm-glass')?.classList.remove('is-ha'))
  }

  // ------------------------------------------------ one question
  const ask = (id: string) => new Promise<void>((ok) => {
    const q = ASKS[id]
    $('.bm-mark').hidden = true
    set('ask')
    poster('')
    void talk(q.q, `ask-${id}`)
    sheet.className = 'bm-sheet'
    sheet.innerHTML = `<h2>${T.page[L]}</h2><ul>${q.lines.map((l, i) => `<li><button type="button" class="${l.real ? 'is-true' : ''}" data-l="${i}"><span class="sr-only">${l.real ? `(${T.truth[L]}) ` : ''}</span>${esc(l.t[L])}</button></li>`).join('')}</ul>`
    sheet.hidden = false
    if (!reduced) gsap.fromTo(sheet, { y: 60, rotate: 2, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.5, ease: 'power3.out' })
    sfx('papel', { vol: 0.4 })
    const quiet = at(16000, () => ph === 'ask' && talk(HUSHED, 'hushed'))
    later(120, () => ph === 'ask' && matchMedia('(pointer: fine)').matches && sheet.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }))
    const pick = async (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-l]')
      if (!b) return
      sheet.removeEventListener('click', pick)
      clearTimeout(quiet)
      const l = q.lines[+b.dataset.l!]
      if (sheet.contains(document.activeElement)) stage.focus({ preventScroll: true })
      sheet.hidden = true
      if (l.real) {
        learned.push(l.t)
        drain()
        stopTune()
        if (!reduced) gsap.to(mon, { rotate: 0, y: 0, duration: 0.3 })
        note({ f: 71, dur: 2.6, vol: 0.09, attack: 0.5 })
        cap(x('a very low note', 'uma nota muito grave'))
        // it looks at the lens, and the arms do not move
        root.classList.add('is-still')
        await wait(1200)
        await talk(l.re, `${id}-${b.dataset.l}`)
        root.classList.remove('is-still')
      } else await talk(l.re, `${id}-${b.dataset.l}`)
      ok()
    }
    sheet.addEventListener('click', pick)
    ctx.onEnd(() => sheet.removeEventListener('click', pick))
  })

  // ------------------------------------------------ the film night
  const cans = () => new Promise<Film>((ok) => {
    set('cans')
    poster('')
    say.hidden = true
    sheet.className = 'bm-sheet is-cans'
    sheet.innerHTML = `<h2>${T.film[L]}</h2><ul>${FILMS.map((f, i) => `<li><button type="button" data-f="${i}"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="84" r="72" fill="#000" opacity=".2"/><circle cx="80" cy="78" r="72" fill="${['#58a83c', '#8f82e0', '#e84a5f', '#8f908c'][i]}"/><circle cx="80" cy="78" r="60" fill="none" stroke="#2b1a12" stroke-opacity=".35" stroke-width="4"/><path d="M12 58h136v42H12z" fill="#fff6dc"/><path d="M12 58h8l-4 5 4 5-4 5 4 5-4 5 4 5-4 6 4 6h-8z" fill="#fff" opacity=".6"/></svg><b>${esc(f.can[L])}</b><i>${f.year}</i></button></li>`).join('')}</ul>`
    sheet.hidden = false
    if (!reduced) gsap.fromTo(sheet.querySelectorAll('li'), { y: 90, rotate: 30, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.6, stagger: 0.09, ease: 'back.out(1.5)' })
    focusEnd(sheet.querySelector('h2')!)
    const pick = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-f]')
      if (!b) return
      sheet.removeEventListener('click', pick)
      if (sheet.contains(document.activeElement)) stage.focus({ preventScroll: true })
      sheet.hidden = true
      sfx('metal', { vol: 0.4 })
      hush({ f: 1800, to: 700, q: 2, dur: 0.12, vol: 0.12 })
      ok(FILMS[+b.dataset.f!])
    }
    sheet.addEventListener('click', pick)
    ctx.onEnd(() => sheet.removeEventListener('click', pick))
  })
  const show = async (f: Film) => {
    set('film')
    root.classList.add('is-film')
    root.classList.toggle('is-news', !f.act)
    await morph('roman')
    void talk(T.filmIt, 'popcorn')
    const scr = $('.bm-screen')
    const reel = bed((c, out, noise) => {
      const n = noise()
      const q = c.createBiquadFilter()
      const g = c.createGain()
      const o = c.createOscillator()
      const og = c.createGain()
      q.type = 'bandpass'
      q.frequency.value = 1500
      g.gain.value = 0.012
      o.type = 'square'
      o.frequency.value = 14
      og.gain.value = 0.009
      o.connect(og).connect(g.gain)
      n.connect(q).connect(g).connect(out)
      n.start()
      o.start()
      return { nodes: [n, o] }
    })
    for (let i = 0; i < 3; i++) {
      scr.innerHTML = f.act
        ? `<svg viewBox="-420 -520 840 560" aria-hidden="true"><path d="M-420-150l120-90 90 60 130-120 110 110 120-70 150 90 120-40V40h-840z" fill="#8d8d8d"/><path d="M-420-40h840V40h-840z" fill="#5a5a5a"/><g class="f-act" style="--x:${[-190, 150, 0][i]}px;--s:${[0.62, 0.72, 1.02][i]}">${cast(f.act)}</g></svg><p>${esc(f.cards[i][L])}</p>`
        : `<svg viewBox="-420 -520 840 560" aria-hidden="true">${['<path d="M-420-520h260V40h-260zM170-520h250V40H170z" fill="#4a4a4a"/><path d="M-160-90h330V40h-330z" fill="#777"/><path d="M-360-430h60v90h-60zM-360-280h60v90h-60zM240-430h60v90h-60zM240-280h60v90h-60z" fill="#2a2a2a"/>', '<path d="M-420-40h840V40h-840z" fill="#5a5a5a"/><path d="M-40-330H40V40H-40z" fill="#444"/><path d="M-92-392q92-50 184 0l-30 62H-62z" fill="#333"/><path d="M210-300h130V40H210z" fill="#2a2a2a"/><path d="M196 24q18-22 40-8l30 8v16h-70z" fill="#111"/>', '<path d="M-420-40h840V40h-840z" fill="#5a5a5a"/><path d="M-60-40q-12-110 20-130 14-34 40-34t40 34q32 20 20 130z" fill="#333"/>'][i]}</svg><p>${esc(f.cards[i][L])}</p>`
      if (f.act) theremin(i % 2 === 0)
      else note({ f: 220, to: 330, dur: 2.4, vol: 0.02, attack: 1 })
      await wait(f.act ? 3000 : 3800)
      if (i < 2 && f.act) {
        // it turns round to see whether it works
        root.classList.add('is-turned')
        tLeap = performance.now()
        relaxed = 0
        hand = 'none'
        const r = await new Promise<string>((ok) => {
          resolveLeap = ok
          set('turn')
          say.innerHTML = `${esc(T.look[L])}`
          say.hidden = false
          at(4600 * slow, () => ph === 'turn' && !down && resolveLeap === ok && ((resolveLeap = null), ok('none')))
        })
        set('film')
        root.classList.remove('is-turned')
        if (r === 'none' || r === 'long') misses++
        void talk(r === 'none' ? T.nogasp : T.gasp)
        await wait(1500)
      }
    }
    reel()
    root.classList.remove('is-film', 'is-news')
    scr.innerHTML = ''
    if (f.act) await talk(T.after, 'after')
    else {
      learned.push(f.cards[2])
      drain()
      stopTune()
      root.classList.add('is-still')
      await talk(T.afterNews, 'after-news')
      await wait(900)
      root.classList.remove('is-still')
    }
  }

  // ------------------------------------------------ the shift
  const shift = async () => {
    run++
    learned = []
    hands = []
    misses = good = tries = 0
    last = 'none'
    drain()
    const r0 = run
    const go = () => r0 === run
    $('.bm-door').hidden = true
    root.classList.remove('is-door')
    startTune()
    let r = await scare('roman', true)
    if (!go()) return
    const told = r === 'long'
    await ask(told ? 'part' : 'night')
    if (!go()) return
    tries = 0
    r = await scare('crab')
    if (!go()) return
    await ask(r === 'long' && !told ? 'part' : 'phone')
    if (!go()) return
    if (learned.length > 1) return void quiet()
    const f = await cans()
    await show(f)
    if (!go()) return
    if (learned.length > 1) return void quiet()
    tries = 0
    if (f.act) {
      await scare(f.act)
      if (!go()) return
    }
    await ask(f.act && misses > 2 ? 'wallet' : 'whisper')
    if (!go()) return
    if (learned.length > 1) return void quiet()
    tries = 0
    await talk(T.own, 'own-intro')
    await scare('own')
    if (!go()) return
    diploma()
  }
  const quiet = async () => {
    set('quiet')
    stopTune()
    root.classList.add('is-quiet')
    poster('')
    say.hidden = true
    if (!reduced) await gsap.to(mon, { scaleY: 0.5, scaleX: 1.1, duration: 1.4, ease: 'power2.inOut', transformOrigin: '50% 100%' })
    wear('ball')
    if (!reduced) gsap.fromTo(mon, { scaleY: 0.8 }, { scaleY: 1, scaleX: 1, duration: 1.2, ease: 'power2.out', transformOrigin: '50% 100%' })
    const w = $('.bm-hush')
    w.hidden = false
    const line = async (t: Text, key: string) => {
      const p = document.createElement('p')
      p.textContent = t[L]
      w.append(p)
      if (!reduced) gsap.from(p, { opacity: 0, duration: 1.4 })
      const l = await voice(`2006.${key}`, {})
      await (l.on ? l.done : wait(read(t) + 600))
      await wait(700)
    }
    w.innerHTML = ''
    await wait(1500)
    await line(T.q1, 'q1')
    await line(T.q2, 'q2')
    await line(T.q3, 'q3')
    const f = document.createElement('input')
    f.setAttribute('aria-label', T.qi[L])
    f.autocomplete = 'off'
    w.append(f)
    f.focus({ preventScroll: true })
    let over = false
    // the first letter is as far as this recording goes
    const end = () => {
      if (over) return
      over = true
      f.value = ''
      cut()
    }
    f.addEventListener('beforeinput', (e) => (e.preventDefault(), end()))
    f.addEventListener('keydown', (e) => e.key.length === 1 && (e.preventDefault(), end()))
    f.addEventListener('input', end)
    at(14000, end)
  }
  const cut = () => {
    set('end')
    record('scp-2006', 1, 'cut')
    setNote('2006.end', 'cut')
    root.classList.add('is-cut')
    $('.bm-hush').hidden = true
    hush({ f: 900, to: 200, q: 1, dur: 0.12, vol: 0.12 })
    const e = $('.bm-end')
    e.className = 'bm-end is-black'
    e.innerHTML = `<h2>${T.cut[L]}</h2><p>${T.cutP[L]}</p><h3>${T.told[L]}</h3><ul>${learned.map((l) => `<li>${esc(l[L])}</li>`).join('')}</ul><button type="button" data-a="again">${T.retake[L]}</button>`
    e.hidden = false
    focusEnd(e.querySelector('h2')!)
  }
  const diploma = () => {
    set('end')
    stopTune()
    $('.bm-mark').hidden = true
    poster('')
    say.hidden = true
    record('scp-2006', good, 'scares')
    setNote('2006.end', learned.length ? 'pass' : 'best')
    const fav = (['up', 'side', 'down'] as const).map((h) => [h, hands.filter((k) => k === h).length] as const).sort((a, b) => b[1] - a[1])[0]
    const notes = [fav[1] ? NOTE[fav[0]] : null, misses === 0 ? NOTE.clean : misses < 4 ? NOTE.some : NOTE.rough, learned.length ? NOTE.one : NOTE.none].filter(Boolean) as Text[]
    const e = $('.bm-end')
    e.className = 'bm-end is-paper'
    e.innerHTML = `<div class="bm-dip"><svg class="bm-seal" viewBox="-60 -60 120 130" aria-hidden="true"><path d="M-22 26l-12 40 20-8 10 14 10-40zM22 26l12 40-20-8-10 14-10-40z" fill="#1f8f8a"/><circle r="46" fill="#e8402a"/><circle r="36" fill="none" stroke="#ffd21f" stroke-width="4"/><path d="M-16-14q0-10 7-10t7 10-7 10-7-10zM2-14q0-10 7-10t7 10-7 10-7-10z" fill="#fff"/><ellipse cy="14" rx="12" ry="15" fill="#fff"/></svg><p class="bm-sub">${T.cS[L]}</p><h2>${T.cH[L]}</h2><p class="bm-cert">${T.cT[L].replace('{n}', (T.times[Math.max(0, Math.min(3, good - 1))])[L])}</p><h3>${T.cN[L]}</h3><ul>${notes.map((n) => `<li>${esc(n[L])}</li>`).join('')}</ul>${learned.length ? '' : `<p class="bm-cray">${T.cIt[L]}</p>`}<button type="button" data-a="again">${T.again[L]}</button></div>`
    e.hidden = false
    if (!reduced) gsap.fromTo('.bm-dip', { y: 80, rotate: -7, opacity: 0 }, { y: 0, rotate: -1, opacity: 1, duration: 0.8, ease: 'back.out(1.4)' })
    ;[523, 659, 784, 1047].forEach((f, i) => note({ f, type: 'triangle', dur: 0.4, vol: 0.06, at: i * 0.13 }))
    sfx('carimbo', { vol: 0.5, at: 0.6 })
    focusEnd(e.querySelector('h2')!)
  }
  const door = () => {
    run++
    set('door')
    root.classList.add('is-door', 'is-hid')
    root.classList.remove('is-quiet', 'is-cut', 'is-still', 'is-film', 'is-news', 'is-turned')
    learned = []
    drain()
    colours('roman')
    gsap.killTweensOf(mon)
    gsap.set(mon, { clearProps: 'all' })
    wear('roman')
    poster('')
    say.hidden = sheet.hidden = $('.bm-mark').hidden = true
    $('.bm-hush').hidden = true
    $('.bm-end').hidden = true
    $('.bm-door').hidden = false
    stopTune()
  }
  main.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'enter') {
      sfx('porta-metal', { vol: 0.4 })
      ;[784, 880, 988, 784, 659].forEach((f, i) => note({ f, to: f * 1.02, dur: 0.16, vol: 0.05, at: i * 0.17 }))
      cap(x('you, whistling', 'você, assobiando'))
      stage.focus({ preventScroll: true })
      void shift()
    }
    if (a === 'again') door(), scrollTo(0, 0), $<HTMLElement>('[data-a="enter"]').focus({ preventScroll: true })
  })

  // ------------------------------------------------ the music of the shift: plucked strings, on tiptoe
  let tune = 0
  let beat = 0
  const startTune = () => {
    stopTune()
    tune = window.setInterval(() => {
      if (document.hidden || ph === 'film' || ph === 'turn') return
      const f = [147, 0, 175, 0, 139, 0, 165, 156, 147, 0, 208, 0, 196, 0, 175, 0][beat++ % 16]
      if (f) note({ f, type: 'triangle', dur: 0.1, vol: ph === 'hide' ? 0.06 : 0.026 })
    }, 260)
  }
  const stopTune = () => clearInterval(tune)

  const help = stuck(() => {
    if (ph === 'door') return
    $('.bm-note').classList.add('is-loud')
    later(4000, () => $('.bm-note')?.classList.remove('is-loud'))
  }, { after: 9, times: 6, when: () => ph === 'leap' || ph === 'turn' || ph === 'ask' })

  door()
  ctx.onEnd(() => {
    run++
    stopTune()
    clearInterval(grow)
    help.stop()
    gsap.killTweensOf(mon)
    removeEventListener('pointermove', pm)
    removeEventListener('pointerup', pu)
    removeEventListener('pointercancel', pu)
    removeEventListener('keydown', kd)
    removeEventListener('keyup', ku)
    removeEventListener('blur', pu)
    root.classList.remove('is-door', 'is-hid', 'is-quiet', 'is-cut', 'is-still', 'is-film', 'is-news', 'is-turned')
  })
}

const back = `<svg class="bm-set" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="s-moon"><path d="M980-10v150" stroke="#fff" stroke-width="3"/><circle cx="980" cy="270" r="136" class="k3"/><circle cx="930" cy="222" r="24" class="k3d"/><circle cx="1040" cy="300" r="34" class="k3d"/><circle cx="1010" cy="196" r="14" class="k3d"/></g><g class="s-star">${[[210, 170], [420, 90], [690, 190], [1180, 300], [1450, 330], [90, 330]].map(([a, b], i) => `<path d="M${a}-10v${b - 12}" stroke="#fff" stroke-width="2"/><path d="M${a} ${b - 26}l8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z" class="k${i % 2 ? 2 : 3}"/>`).join('')}</g><path class="k3" d="M0 640l170-190 110 90 150-220 170 210 130-110 170 180 160-230 190 200 120-120 230 230v220H0z"/><path class="k3d" d="M430 320l170 210-60 40-40-50-50 60-60-60-60 10zM1060 340l190 200-80 30-50-60-60 70-50-60-60 20z"/><path class="k2" d="M0 720q400-70 800-20t800-10v210H0z"/><path class="k2d" d="M0 800q500-60 900-14t700-10v124H0z"/><path d="M196 640l20 100M1440 640l-26 96" stroke="#c99a62" stroke-width="12"/></svg>`
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2006',
    body: (L) => `<section class="bm" aria-labelledby="bm-h"><div class="bm-stage h-none" tabindex="-1">
      <div class="bm-paint0">${back}<div class="bm-glass" aria-hidden="true"><svg viewBox="0 0 300 150"><path d="M0 0h300v150H0z" fill="#7d8a86"/><path d="M12 12h276v126H12z" fill="#1c2b33"/><g class="g1"><path d="M66 138q0-44 34-44t34 44z" fill="#fff"/><circle cx="100" cy="74" r="22" fill="#efc09a"/><path d="M78 70q2-24 24-22 20 2 20 20-20 4-44 2z" fill="#5a3422"/><path d="M92 82q8 8 16 0" stroke="#2b1a12" stroke-width="4" fill="none"/></g><g class="g2"><path d="M168 138q0-40 34-40t34 40z" fill="#fff"/><circle cx="202" cy="80" r="22" fill="#a86b44"/><path d="M180 78q0-26 24-24 22 2 20 26-8-12-22-12-14 2-22 10z" fill="#1c1210"/><path d="M194 90q8 7 16 0" stroke="#2b1a12" stroke-width="4" fill="none"/></g><path d="M40 12h36L24 138H12V84z" fill="#fff" opacity=".12"/></svg></div>
      <div class="bm-screen" aria-live="polite"></div></div>
      <p class="bm-line" aria-live="assertive"></p>
      <svg class="bm-fig" viewBox="-300 -600 600 640" role="img" aria-label="SCP-2006"><g class="bm-mon"></g><g class="bm-rock">${rock}</g></svg>
      <svg class="bm-arms" viewBox="-400 0 800 360" aria-hidden="true"><g class="a-l"><g transform="translate(-250 0)">${arm(1)}</g></g><g class="a-r"><g transform="translate(250 0)">${arm(-1)}</g></g></svg>
      <p class="bm-cry" aria-hidden="true"></p><p class="bm-low sr-only" aria-live="assertive"></p>
      <div class="bm-door"><h1 id="bm-h"><small>SCP-2006</small><span class="${L === 'en' ? '' : 'is-pt'}">${T.t1[L].split(' ').map((w) => `<b>${w}</b>`).join(' ')}</span></h1><button type="button" data-a="enter">${T.enter[L]}</button></div>
      <aside class="bm-note"><h2>${T.noteH[L]}</h2><ol>${T.noteL.map((n) => `<li>${n[L]}</li>`).join('')}</ol></aside>
      <p class="bm-say" role="status" hidden></p>
      <p class="bm-mark" role="status" hidden></p>
      <div class="bm-sheet" hidden></div>
      <button type="button" class="bm-act" hidden>${T.scream[L]}</button><button type="button" class="bm-skip" hidden>${T.jumpB[L]}</button>
      <div class="bm-hush" role="log" hidden></div>
      <div class="bm-end" hidden></div>
    </div></section>`,
    mount,
    scene: (c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'bandpass'
      f.frequency.value = 240
      g.gain.value = 0.025
      n.connect(f).connect(g).connect(out)
      n.start()
      return { nodes: [n] }
    },
    file: {
      about: [
        x('At rest it is a ball about 50 cm across. It can take any shape, size, weight and voice, and nobody has found a limit to that or a way to hurt it. All it wants is to frighten as many people as possible, because it is fun and because it is what it does.', 'Em repouso é uma bola de uns 50 cm. Pode ter qualquer forma, tamanho, peso e voz, e ninguém achou um limite para isso nem um jeito de feri-lo. Tudo o que ele quer é assustar o maior número de pessoas possível, porque é divertido e porque é o que ele faz.'),
        x('It is very bad at it. It learned from cheap horror and science fiction films, and its favourite shape is Ro-Man, the gorilla in a helmet from Robot Monster (1953). It cannot read small differences in how people feel. After the scare it is friendly and likes to talk.', 'Ele é péssimo nisso. Aprendeu com filmes baratos de terror e ficção científica, e a forma preferida é o Ro-Man, o gorila de capacete de Robot Monster (1953). Não percebe diferenças pequenas no que as pessoas sentem. Depois do susto fica simpático e gosta de conversar.'),
      ],
      contain: [
        x('An airtight cell at Site 118, watched all the time, and every change of shape is written down at once. Everyone who meets it takes an acting course in fear and surprise. People have been punished for laughing at it.', 'Uma cela vedada no Sítio 118, vigiada o tempo todo, e toda mudança de forma é anotada na hora. Quem entra em contato com ele faz um curso de atuação de medo e surpresa. Já houve punição para quem riu dele.'),
        x('At least one new and very bad horror film a month. It must go on believing that those films are the best there is.', 'Pelo menos um filme de terror novo e muito ruim por mês. Ele precisa continuar acreditando que esses filmes são o que há de melhor.'),
      ],
    },
    ours: x('The monsters after the first one, the films, the questions, the acting teacher and both endings are SCPVerse creations. Robot Monster is a real film; the costume here is our own drawing.', 'Os monstros depois do primeiro, os filmes, as perguntas, o professor de atuação e os dois finais são criação do SCPVerse. Robot Monster é um filme de verdade; a fantasia aqui é desenho nosso.'),
  })
}
