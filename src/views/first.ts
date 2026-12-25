// S8, M7. Orientation (#/first): five slides for whoever has never read a file. Skippable, and it remembers where you stopped.
import '../styles/first.css'
import { gsap } from 'gsap'
import { applyI18n, getLang, onLang } from '../i18n'
import type { View } from '../router'
import { bindTopbar, topbar } from '../ui/topbar'
import { reducedMotion } from '../ui/calm'
import { icons } from '../ui/icons'
import { getNote, setNote } from '../store'
import { denySound, hush, note } from '../audio/sound'
import type { Text } from '../ui/scp-page'

const T = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const U = {
  title: T('Orientation', 'Orientação'),
  next: T('Next slide', 'Próximo slide'),
  back: T('Previous slide', 'Slide anterior'),
  skip: T('Skip to the globe', 'Pular e ir ao globo'),
  again: T('Start over', 'Começar de novo'),
  of: T('Slide {n} of 5', 'Slide {n} de 5'),
  saved: T('You can leave whenever you like. The projector stops on this slide.', 'Pode sair quando quiser. O projetor fica parado neste slide.'),
  credit: T('Classes, procedures and SCP-173 (by Moto42), SCP-500 (by snorlison) and SCP-4666 (by Hercules Rockefeller) come from the SCP Wiki, CC BY-SA 3.0. The slides are ours, black bar included.', 'As classes, os procedimentos e o SCP-173 (de Moto42), o SCP-500 (de snorlison) e o SCP-4666 (de Hercules Rockefeller) vêm da SCP Wiki, CC BY-SA 3.0. Os slides são nossos, e a tarja do exemplo também.'),
}
const site = `<svg viewBox="0 0 600 420" aria-hidden="true"><rect y="250" width="600" height="170" fill="#7a3a1c"/><path d="M0 250 110 170l80 50 120-110 130 120 70-40 90 60z" fill="#1f6d68"/><circle cx="476" cy="86" r="44" fill="#f3c14b"/><path d="M190 250v-46h220v46z" fill="#f4e6c4"/><path d="M214 216h22v20h-22zM250 216h22v20h-22zM286 216h22v20h-22zM322 216h22v20h-22zM358 216h22v20h-22z" fill="#1f3b3a"/><path d="M288 250h24v58h-24z" fill="#1f1c18"/><rect x="180" y="308" width="240" height="90" fill="#1f1c18"/><path d="M196 324h56v58h-56zM272 324h56v58h-56zM348 324h56v58h-56z" fill="#f4e6c4"/><circle cx="224" cy="358" r="15" fill="#e06a2b"/><path d="M288 372l12-34 12 34z" fill="#1f6d68"/><path d="M362 362q14-28 28 0t-28 0" fill="#c22f1d"/></svg>`
const statue = '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M30 146 26 62q0-14 14-16l4-30 16-10 18 4 6 32q14 4 12 20l-6 84H64l-3-20-3 20z" fill="#8b8068"/><circle cx="53" cy="24" r="5" fill="#1f1c18"/><circle cx="69" cy="24" r="5" fill="#1f1c18"/></svg>'
const pills = '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M34 30h52v16H34z" fill="#1f1c18"/><path d="M28 46h64v96H28z" fill="#e06a2b"/><path d="M28 70h64v42H28z" fill="#f4e6c4"/><circle cx="48" cy="128" r="8" fill="#c22f1d"/><circle cx="68" cy="130" r="8" fill="#c22f1d"/></svg>'
const man = '<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M0 116h120v34H0z" fill="#dfe8ef"/><path d="M58 18q12-4 14 10t-10 14q-10-2-10-12 0-10 6-12zM48 48h26l8 40-6 2-8-24-4 34 6 40h-8l-6-36-6 36h-8l4-40-2-34-8 26-6-2z" fill="#1f1c18"/></svg>'

type Slide = { h: Text; html: (L: 'en' | 'pt-BR') => string; ok?: boolean }
const CLS = ['Safe', 'Euclid', 'Keter']
const THINGS: { id: string; art: string; n: Text; want: number; why: Text }[] = [
  { id: '500', art: pills, n: T('Pills that cure anything', 'Comprimidos que curam tudo'), want: 0, why: T('Put it in a locked box and it stays there. That is Safe.', 'Tranque numa caixa e ela continua lá. Isso é Safe.') },
  { id: '173', art: statue, n: T('A statue that kills when nobody looks', 'Uma estátua que mata quando ninguém olha'), want: 1, why: T('In a locked box you cannot be sure what it will do. That is Euclid.', 'Numa caixa trancada, não dá para ter certeza do que ela fará. Isso é Euclid.') },
  { id: '4666', art: man, n: T('A man who gets into any house', 'Um homem que entra em qualquer casa'), want: 2, why: T('No box has ever held him. That is Keter.', 'Nenhuma caixa jamais segurou esse homem. Isso é Keter.') },
]
const PARTS: { k: string; h: Text; t: Text }[] = [
  { k: 'n', h: T('SCP-173', 'SCP-173'), t: T('', '') },
  { k: 'c', h: T('Object class: Euclid', 'Classe do objeto: Euclid'), t: T('', '') },
  { k: 'p', h: T('Containment procedures', 'Procedimentos de contenção'), t: T('Locked cell. Never fewer than three people inside. Two keep looking at it.', 'Cela trancada. Nunca menos de três pessoas dentro. Duas não tiram os olhos dela.') },
  { k: 'd', h: T('Description', 'Descrição'), t: T('Concrete, rebar and spray paint. It is alive, and arrived in ████.', 'Concreto, vergalhão e tinta spray. Está viva, e chegou em ████.') },
]
const ASKS: { q: Text; want: string; yes: Text }[] = [
  { q: T('You have to go in. Which part keeps you alive?', 'Você precisa entrar. Que parte mantém você vivo?'), want: 'p', yes: T('The procedures. They come first in every file, for that reason.', 'Os procedimentos. É por isso que eles vêm primeiro em toda ficha.') },
  { q: T('And which part says what it is?', 'E que parte diz o que ela é?'), want: 'd', yes: T('The description. Read it second.', 'A descrição. Leia em segundo lugar.') },
  { q: T('One last thing: what is somebody hiding from you?', 'Uma última: o que alguém está escondendo de você?'), want: 'x', yes: T('The black bar. Someone decided you should not know. Half the fun is guessing.', 'A tarja preta. Alguém decidiu que você não deve saber. Metade da graça é imaginar.') },
]
const CALLS: { t: Text; ok: boolean; r: Text }[] = [
  { t: T('Send one person, fast. In and out.', 'Mandar uma pessoa, rápido. Entrou, saiu.'), ok: false, r: T('One person blinks every few seconds. Read the file again.', 'Uma pessoa pisca a cada poucos segundos. Leia a ficha de novo.') },
  { t: T('Send three. Before anyone blinks, they warn the others.', 'Mandar três. Antes de piscar, cada uma avisa as outras.'), ok: true, r: T('Three went in, three came out, and the cell is clean. You read the file and you used it. That is the whole job.', 'Três entraram, três saíram e a cela está limpa. Você leu a ficha e usou. O trabalho é esse.') },
  { t: T('Turn off the lamp that is failing and wait.', 'Apagar a lâmpada que está falhando e esperar.'), ok: false, r: T('In the dark, nobody is looking at it. Read the file again.', 'No escuro, ninguém está olhando para ela. Leia a ficha de novo.') },
]

export function firstView(): View {
  const root = document.createElement('div')
  root.className = 'fs'
  let at = Math.max(0, Math.min(4, getNote('first.step', 0)))
  let off: (() => void)[] = []
  const paint = (moved = false) => {
    const L = getLang()
    const x = (t: Text) => t[L]
    const say = (el: HTMLElement, t: Text, good: boolean) => {
      el.textContent = x(t)
      el.classList.toggle('is-good', good)
      if (good) [0, 5].forEach((n, i) => note({ f: 392 * 2 ** (n / 12), dur: 0.4, vol: 0.07, at: i * 0.1, type: 'triangle' }))
      else denySound()
    }
    const slides: Slide[] = [
      {
        h: T('Some things should not exist.', 'Tem coisas que não deveriam existir.'),
        html: () => `<div class="s-a"><div><h1>${x(slides[0].h)}</h1><p>${x(T('The Foundation finds them, locks them up and keeps you from knowing. Three words: secure, contain, protect.', 'A Fundação encontra, tranca e não deixa você saber. Três palavras: assegurar, conter, proteger.'))}</p><p>${x(T('It does not destroy them, and it does not worship them. It keeps them, and writes a file on each one.', 'Ela não destrói nem adora essas coisas. Ela guarda, e escreve uma ficha sobre cada uma.'))}</p><p>${x(T('Thousands of people write those files together, on a wiki, since 2008. You are about to read one.', 'Milhares de pessoas escrevem essas fichas juntas, numa wiki, desde 2008. Você está prestes a ler uma.'))}</p></div>${site}</div>`,
      },
      {
        h: T('How to read a file', 'Como se lê uma ficha'),
        html: () => `<div class="s-b"><div><h1>${x(slides[1].h)}</h1><p class="ask"></p><p class="ans" role="status"></p></div><div class="paper">${PARTS.map((p) => (p.k === 'n' ? `<b class="pn0">${x(p.h)}</b>` : `<button type="button" data-p="${p.k}"><b>${x(p.h)}</b>${x(p.t) ? `<span>${x(p.t).replace('████', '<mark data-p="x">████</mark>')}</span>` : ''}</button>`)).join('')}</div></div>`,
      },
      {
        h: T('What would a locked box do?', 'E se fosse uma caixa trancada?'),
        html: () => `<div class="s-c"><h1>${x(slides[2].h)}</h1><p>${x(T('The class does not say how deadly a thing is. It says how hard it is to keep. Imagine putting each one in a box, and choose.', 'A classe não diz o quanto a coisa mata. Diz o quanto é difícil guardar. Imagine cada uma numa caixa e escolha.'))}</p><ul>${THINGS.map((o, i) => `<li>${o.art}<b>${x(o.n)}</b><div role="group" aria-label="${x(o.n)}">${CLS.map((c, j) => `<button type="button" data-t="${i}" data-j="${j}">${c}</button>`).join('')}</div><p role="status"></p></li>`).join('')}</ul></div>`,
      },
      {
        h: T('Your first alert', 'Seu primeiro alerta'),
        html: () => `<div class="s-d"><div class="al"><b>SCP-173 · Euclid</b><h1>${x(slides[3].h)}</h1><p>${x(T('The cell must be cleaned today. One lamp is failing. It is your call.', 'A cela precisa ser limpa hoje. Uma lâmpada está falhando. A decisão é sua.'))}</p><p class="rule">${x(PARTS[2].t)}</p></div><div class="s-ch">${CALLS.map((c, i) => `<button type="button" data-c="${i}">${x(c.t)}</button>`).join('')}<p class="ans" role="status"></p></div></div>`,
      },
      {
        h: T('End of shift.', 'Fim do turno.'),
        html: () => `<div class="s-e"><h1>${x(slides[4].h)}</h1><p>${x(T('You know what the Foundation is, how to read a file and what a class means. The other nine thousand files work the same way, when they are not cheating.', 'Você sabe o que é a Fundação, como se lê uma ficha e o que a classe quer dizer. As outras nove mil funcionam assim também, quando não estão trapaceando.'))}</p><nav><a href="#/scp/173"><b>${x(T('Go into the 173 cell', 'Entrar na cela do 173'))}</b><span>${x(T('You already know the rule.', 'A regra você já sabe.'))}</span></a><a href="#/taste"><b>${x(T('Find out what you like', 'Descobrir do que você gosta'))}</b><span>${x(T('Seven quick choices.', 'Sete escolhas rápidas.'))}</span></a><a href="#/"><b>${x(T('Take the globe', 'Assumir o globo'))}</b><span>${x(T('A real alert is coming in.', 'Tem um alerta chegando.'))}</span></a></nav></div>`,
      },
    ]
    root.innerHTML = `${topbar('none')}<main id="main" tabindex="-1"><div class="fs-s"><div class="fs-i" tabindex="-1">${slides[at].html(L)}</div></div>
      <div class="fs-c"><button type="button" class="fs-b" data-go="-1" ${at ? '' : 'disabled'} aria-label="${x(U.back)}"><span>${icons.arrow}</span></button><ol aria-label="${x(U.of).replace('{n}', String(at + 1))}">${slides.map((s, i) => `<li><button type="button" data-at="${i}" aria-label="${x(s.h)}"${i === at ? ' aria-current="step"' : ''}></button></li>`).join('')}</ol>${at < 4 ? `<button type="button" class="fs-b fs-n" data-go="1">${x(U.next)}${icons.arrow}</button><a href="#/">${x(U.skip)}</a>` : `<button type="button" class="fs-b fs-n" data-at="0">${x(U.again)}</button>`}</div>
      <p class="fs-f">${at < 4 ? x(U.saved) : x(U.credit)}</p></main>`
    applyI18n(root)
    off.forEach((f) => f())
    off = [bindTopbar(root)]
    const inner = root.querySelector<HTMLElement>('.fs-i')!
    if (moved) {
      inner.focus({ preventScroll: true })
      window.scrollTo(0, 0)
      // the carousel: shutter, clack, and the lamp takes a moment to focus
      hush({ f: 700, q: 1.4, dur: 0.06, vol: 0.6 })
      hush({ f: 1900, q: 3, dur: 0.05, vol: 0.4, at: 0.16 })
      if (!reducedMotion()) {
        gsap.fromTo(inner, { yPercent: -104 }, { yPercent: 0, duration: 0.24, ease: 'power3.in' })
        gsap.fromTo(inner, { filter: 'blur(9px)' }, { filter: 'blur(0px)', duration: 0.7, delay: 0.24, ease: 'power2.out', clearProps: 'filter' })
      }
    }
    // slide 2
    const ask = root.querySelector<HTMLElement>('.ask')
    if (ask) {
      let n = 0
      const ans = root.querySelector<HTMLElement>('.ans')!
      ask.textContent = x(ASKS[0].q)
      root.querySelector('.paper')!.addEventListener('click', (e) => {
        const k = (e.target as HTMLElement).closest<HTMLElement>('[data-p]')?.dataset.p
        if (!k || n > 2) return
        const kb = (e as MouseEvent).detail === 0
        const good = k === ASKS[n].want || (kb && ASKS[n].want === 'x' && k === 'd')
        if (!good) return say(ans, T('Not that one. Look at the headings.', 'Não é essa. Olhe os títulos.'), false)
        root.querySelectorAll('.paper .is-hit').forEach((q) => q.classList.remove('is-hit'))
        ;(e.target as HTMLElement).closest('[data-p]')!.classList.add('is-hit')
        say(ans, ASKS[n].yes, true)
        n++
        ask.textContent = n < 3 ? x(ASKS[n].q) : x(T('That is a whole file.', 'Isso é uma ficha inteira.'))
      })
    }
    root.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) =>
      b.addEventListener('click', () => {
        const o = THINGS[Number(b.dataset.t)]
        const li = b.closest('li')!
        const good = Number(b.dataset.j) === o.want
        li.querySelectorAll('button').forEach((q) => q.classList.remove('is-hit', 'is-miss'))
        b.classList.add(good ? 'is-hit' : 'is-miss')
        say(li.querySelector('p')!, good ? o.why : T('Think of the box again.', 'Pense na caixa de novo.'), good)
      }),
    )
    root.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) =>
      b.addEventListener('click', () => {
        const c = CALLS[Number(b.dataset.c)]
        root.querySelectorAll('[data-c]').forEach((q) => q.classList.remove('is-hit', 'is-miss'))
        b.classList.add(c.ok ? 'is-hit' : 'is-miss')
        say(root.querySelector('.s-ch .ans')!, c.r, c.ok)
      }),
    )
  }
  const go = (n: number) => {
    if (n < 0 || n > 4 || n === at) return
    at = n
    setNote('first.step', at)
    paint(true)
  }
  const click = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go], [data-at]')
    if (b) go(b.dataset.go ? at + Number(b.dataset.go) : Number(b.dataset.at))
  }
  let offLang = () => {}
  return {
    el: root,
    title: () => `${U.title[getLang()]} · SCPVerse`,
    mount() {
      paint()
      root.addEventListener('click', click)
      offLang = onLang(() => paint())
    },
    unmount() {
      offLang()
      off.forEach((f) => f())
    },
  }
}
