// /logo-ali and /round-the-corner: the address on Mr. Lost's paper. A post where every sign says the same thing, and the
// gatehouse of Site-207, which the Foundation built around him and then could not find (file: SCP-920). The visitor turns a
// sign, he goes that way and comes back on the other side. In the end one sign gives up and points at the ground.
// He is never taken anywhere: he only thinks he has arrived. The man, his walk and his words are the ones of lost-920.ts.
import './lost-near.css'
import { cap } from '../ui/captions'
import { loop, sfx } from '../audio/samples'
import { getNote, setNote } from '../store'
import { room, tr } from '../ui/room'
import { reducedMotion } from '../ui/calm'
import { setHere } from '../ui/here'
import { PAPER, UI, type Dir } from './lost-920-lines'
import type { Act, Scene } from './lost-920'
import { ground, spots } from './lost-near-art'

type Side = 'left' | 'right'
const T = {
  en: { h: 'It’s just round the corner', p: 'You typed the address on Mr. Lost’s paper. He got here first, and he is still looking.', go: ['Find a file', 'All rooms', 'Operations room'], sign: 'Round the corner', at: ['Top sign', 'Middle sign', 'Bottom sign'], left: 'points left', right: 'points right', down: 'points at the ground', turn: 'Turn it', post: 'A post with three signs', note: 'Back soon. Gone to find the way in.', house: 'An empty gatehouse. The coffee is still on the counter.', site: 'SITE-207', flip: 'Turn the paper', up: 'Fix the sign' },
  'pt-BR': { h: 'É logo ali', p: 'Você digitou o endereço do papel do Sr. Perdido. Ele chegou antes e ainda está procurando.', go: ['Procurar uma ficha', 'Todas as salas', 'Sala de operações'], sign: 'Logo ali', at: ['Placa de cima', 'Placa do meio', 'Placa de baixo'], left: 'aponta para a esquerda', right: 'aponta para a direita', down: 'aponta para o chão', turn: 'Virar', post: 'Um poste com três placas', note: 'Volto logo. Fui procurar a entrada.', house: 'Uma portaria vazia. O café ainda está no balcão.', site: 'SITE-207', flip: 'Virar o papel', up: 'Endireitar a placa' },
}
const START: Side[] = ['right', 'left', 'right']
/** Kept while the visitor stays: changing the language or calm mode goes on from the same point. */
interface State { dirs: Side[]; trip: number; hello: boolean; down: number; back: boolean; chat: number }
let S: State | null = null
addEventListener('scpverse:go', () => (S = null))

export const nearView = () =>
  room('fl is-near-920', tr('It’s just round the corner', 'É logo ali'), (main, L, end) => {
    const t = T[L]
    const s = (S ??= { dirs: [...START], trip: 0, hello: false, down: -1, back: false, chat: 0 })
    const still = reducedMotion()
    main.innerHTML = `<div class="nr9"><div class="nr9-h"></div><canvas class="nr9-bg" aria-hidden="true"></canvas>
      <div class="nr9-t"><h1>${t.h}</h1><p>${t.p}</p><div class="fi-go"><a class="b" href="/files">${t.go[0]}</a><a class="b is-l" href="/rooms">${t.go[1]}</a><a class="b is-l" href="/">${t.go[2]}</a></div></div>
      <div class="nr9-post" role="group" aria-label="${t.post}">${t.at.map((_, i) => `<button type="button" class="nr9-p" data-i="${i}"><span><b>${t.sign}</b></span></button>`).join('')}</div>
      <p class="sr-only">${t.house}</p><p class="nr9-n">${t.note}</p>
      <div class="nr9-c" hidden><button type="button" class="nr9-k" aria-label="${t.flip}"><i class="nr9-f">${PAPER[L]}</i><i class="nr9-b"><b>${UI.near[L]}</b><small>${UI.mine[L]}</small></i></button><div><button type="button" class="b nr9-o">${t.flip}</button><button type="button" class="b is-l nr9-u">${t.up}</button></div></div></div>`
    const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
    const box = $('.nr9')
    const plates = [...main.querySelectorAll<HTMLButtonElement>('.nr9-p')]
    setHere(
      tr('Turn a sign and Mr. Lost goes that way. He comes back, and you can turn another. Press him to talk.', 'Vire uma placa e o Sr. Perdido vai por ela. Ele volta, e você pode virar outra. Toque nele para conversar.'),
      tr('With the keyboard: Tab goes from sign to sign, Enter turns the one you are on.', 'No teclado: Tab passa de uma placa para outra, Enter vira a placa em que você está.'),
    )

    // ---------------------------------------------------------------- the place
    let at = spots(1, 1, 0)
    const place = () => {
      const [W, H] = [box.clientWidth, $('.nr9-h').clientHeight]
      if (!W) return
      at = spots(W, H, $('.nr9-t').offsetTop + $('.nr9-t').offsetHeight)
      const cv = $<HTMLCanvasElement>('.nr9-bg')
      const dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = W * dpr
      cv.height = H * dpr
      const g = cv.getContext('2d')!
      g.scale(dpr, dpr)
      ground(g, W, H, at, t.site)
      box.style.setProperty('--h', `${H}px`)
      plates.forEach((_, i) => hang(i))
      Object.assign($('.nr9-n').style, { left: `${at.note[0]}px`, top: `${at.note[1]}px`, width: `${at.note[2]}px` })
    }
    // the one that came loose slid down the post and stopped under the others
    const hang = (i: number) => Object.assign(plates[i].style, { left: `${at.post}px`, top: `${at.top + (s.down === i ? 3 : i) * at.gap}px`, width: `${at.plate}px` })
    const show = (i: number) => {
      hang(i)
      const b = plates[i]
      const d = s.down === i ? 'down' : s.dirs[i]
      b.dataset.d = s.dirs[i]
      b.classList.toggle('is-down', s.down === i)
      b.setAttribute('aria-label', `${t.at[i]}: ${t.sign}. ${d === 'down' ? t.down : `${t[d]}. ${t.turn}`}`)
    }
    plates.forEach((_, i) => show(i))
    place()
    const ro = new ResizeObserver(place)
    ro.observe(box)
    // the letters arrive after the first measure and may change the height of the words
    void document.fonts?.ready.then(place)
    const wind = loop('vento', 0.1)

    // ---------------------------------------------------------------- the signs
    let turned: Side | null = null
    const flip = (i: number) => {
      const b = plates[i]
      const face = b.firstElementChild as HTMLElement
      if (s.down === i) {
        // one nail left: it swings and hangs again
        sfx('metal', { vol: 0.16, rate: 1.3 })
        if (!still) face.animate([{ rotate: '0deg' }, { rotate: '14deg' }, { rotate: '-9deg' }, { rotate: '0deg' }], { duration: 620, easing: 'ease-out' })
        return
      }
      s.dirs[i] = s.dirs[i] === 'left' ? 'right' : 'left'
      turned = s.dirs[i]
      sfx('corrente', { vol: 0.12, rate: 1.5 })
      sfx('metal', { vol: 0.14, rate: 1.1 })
      if (still) return show(i)
      face.getAnimations().forEach((a) => a.cancel())
      face.animate([{ transform: 'perspective(700px) rotateY(0)' }, { transform: 'perspective(700px) rotateY(90deg)' }], { duration: 170, easing: 'ease-in' }).onfinish = () => {
        show(i)
        face.animate([{ transform: 'perspective(700px) rotateY(-90deg)' }, { transform: 'perspective(700px) rotateY(16deg)' }, { transform: 'perspective(700px) rotateY(0)' }], { duration: 330, easing: 'ease-out' })
      }
    }
    plates.forEach((b, i) => (b.onclick = () => { last = i; flip(i) }))
    let last = 0
    const fall = (i: number) => {
      s.down = i
      sfx('metal', { vol: 0.3 })
      cap(tr('a sign comes loose', 'uma placa se solta'), 0)
      show(i)
    }

    // ---------------------------------------------------------------- the paper he gives away
    const card = $('.nr9-c')
    const paper = $<HTMLButtonElement>('.nr9-k')
    const give = (fresh: boolean) => {
      card.hidden = false
      card.classList.toggle('is-new', fresh && !still)
      card.classList.toggle('is-back', s.back)
      if (fresh) sfx('papel', { vol: 0.35 })
    }
    paper.onclick = $('.nr9-o').onclick = () => { s.back = !s.back; card.classList.toggle('is-back', s.back); sfx('papel', { vol: 0.35 }) }
    let straight = false
    $('.nr9-u').onclick = () => (straight = true)

    // ---------------------------------------------------------------- what happens
    const scene: Scene = {
      size: () => ({ gy: at.gy, size: at.k, speed: at.wide ? 1.9 : 1.2 }),
      words: (w, h, me) => (me.sit ? [me.x - w / 2, at.gy - 128 * at.k - h] : at.wide ? [me.x - w - 46 * at.k, Math.max(at.low + 14, at.gy - 214 * at.k)] : [me.x - w / 2, at.gy + 12]),
      async run(a) {
        const seat = () => a.pose({ h: -62, sit: 1, paper: 0, nod: -0.1, brow: 1, sl: 1 })
        const bring = () => (s.trip === 0 ? a.item(null) : s.trip === 1 ? a.item('weed', 'passo-madeira') : a.item('snow', 'passo-neve'))
        await a.until(still ? 0.2 : 0.6)
        if (s.down >= 0) {
          bring()
          a.stand(at.seat, { h: -62, sit: 1, paper: 0, brow: 1 })
          give(false)
        } else if (s.hello) {
          bring()
          a.stand(at.home)
        } else {
          await a.enterBy('left', at.home)
          a.pose({ h: 0, brow: 1 })
          await a.say(getNote('920.near', false) ? 'back' : 'near1')
          s.hello = true
        }
        for (;;) {
          if (s.down >= 0) await rest(a)
          else {
            const d = await ask(a)
            if (++s.trip < 3) await trip(a, d)
            else {
              s.trip = 2
              await giveUp(a, d)
              seat()
              await a.until(still ? 0.2 : 0.7)
              await a.say('nearSit', { cut: false })
              setNote('920.near', true)
              give(true)
            }
          }
        }
      },
    }
    /** Resolves with the way a sign was turned. He looks up at them, asks again twice, and then just waits. */
    async function ask(a: Act): Promise<Side> {
      turned = null
      const line = () => a.say(s.trip ? 'nearAsk' : 'near2', { stay: true })
      a.open(true)
      a.pose({ h: 18, nod: -0.5, brow: 1 })
      let idle = 0
      void line()
      for (;;) {
        const had = a.taps()
        await a.until(idle > 1 ? 1e9 : 15, () => turned !== null || a.taps() > had)
        if (turned) { a.quiet(); a.open(false); return turned }
        if (a.taps() > had) await chat(a)
        else idle++
        a.pose({ h: 18, nod: -0.5, brow: 1 })
        if (!turned) void line()
      }
    }
    async function chat(a: Act): Promise<void> {
      a.pose({ nod: 0, brow: 0 })
      await a.say((['chat2', 'chat3', 'chat5', 'chat1', 'chat4'] as const)[s.chat++ % 5])
    }
    async function trip(a: Act, d: Side): Promise<void> {
      a.pose({ h: d === 'left' ? -38 : 38, nod: 0, brow: 1 })
      await a.say(s.trip === 1 ? 'nearGo1' : 'nearGo2', { cut: false })
      await a.leaveBy(d)
      s.trip === 1 ? a.item('weed', 'passo-madeira') : a.item('snow', 'passo-neve')
      await a.until(still ? 0.4 : 0.9)
      await a.enterBy(d === 'left' ? 'right' : ('left' satisfies Dir), at.home)
      a.pose({ h: 0, brow: 1 })
      await a.say(s.trip === 1 ? 'weed' : 'snow')
    }
    /** The third time the sign cannot take it: he hears it behind him, turns round, and takes it at its word. */
    async function giveUp(a: Act, d: Side): Promise<void> {
      const i = last
      a.pose({ h: d === 'left' ? -38 : 38, brow: 1 })
      await a.say('nearGo3', { cut: false })
      if (!still) await a.walkTo(at.home + (d === 'left' ? -1 : 1) * Math.min(70 * at.k, at.home * 0.4))
      fall(i)
      await a.until(still ? 0.3 : 0.9)
      a.pose({ h: d === 'left' ? 50 : 14, nod: -0.6, brow: 1 })
      await a.until(still ? 0.2 : 0.7)
      a.pose({ nod: 0.7 })
      await a.say('nearDown', { cut: false })
      a.pose({ nod: 0 })
      await a.walkTo(at.seat)
    }
    /** He has sat down. He can be talked to, and the sign can be put straight. */
    async function rest(a: Act): Promise<void> {
      a.open(true)
      straight = false
      for (;;) {
        const had = a.taps()
        await a.until(1e9, () => straight || a.taps() > had)
        if (straight) break
        await a.say((['chat2', 'chat3', 'chat5', 'chat1', 'chat4'] as const)[s.chat++ % 5])
      }
      a.quiet()
      a.open(false)
      card.hidden = true
      const i = s.down
      Object.assign(s, { down: -1, trip: 0, back: false })
      sfx('metal', { vol: 0.2, rate: 1.2 })
      show(i)
      // the button that was pressed is gone: the sign it put straight takes the focus
      plates[i].focus({ preventScroll: true })
      a.item(null)
      a.pose({ sit: 0, h: 0, paper: 1, brow: 1 })
      await a.until(still ? 0.2 : 0.7)
      await a.say('nearUp', { cut: false })
      await a.walkTo(at.home)
    }

    let leave = () => {}
    let left = false
    end(() => { left = true; leave(); ro.disconnect(); wind.stop() })
    void import('./lost-920').then((m) => { if (!left) leave = m.meet(box, { scene }) }, () => {})
  })
