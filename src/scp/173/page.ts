// /scp/173: SCP-173 with an end of its own. The people who go in every two weeks to clean painted the instructions on
// the cell door: the red side is what you read in the corridor, the bare side is what you read once locked in, and the red
// side comes back when you are out. The order of the text is the order of staying alive. Two strips of tape run down beside
// it, one for each pair of eyes: they start when the door opens, only break one at a time, and end when it is locked again.
// The lid in the door opens with the level-2 card won in the cell (clearance.ts); the old sheet is only printed.
// The painted figure keeps still while it is on the screen, and is somewhere further down when you come back to it.
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scp173View } from './game'
import './end.css' // after the page's own sheet: the end is worn on top of it
import { silhouetteSvg } from './statue'
import { hasClearance, onClearance } from './clearance'
import { sfx } from '../../audio/samples'
import { acsBar, bindAcs } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'
import { reducedMotion } from '../../ui/calm'
import type { Lang } from '../../i18n'
import { pieces, say, trial, type Two } from '../../ui/end-kit'

const T = {
  h: ['Go in, clean, come out', 'Entrar, limpar e sair'] as Two,
  by: ['Painted by the cleaning crew. Cell of SCP-173, Site-19.', 'Pintado pela equipe da limpeza. Cela do SCP-173, Sítio-19.'] as Two,
  who: ['What is in there', 'O que tem aí dentro'] as Two,
  is: [
    ['A statue made of concrete and rebar, with traces of spray paint. Nobody knows where it came from.', 'Uma estátua de concreto e vergalhão, com restos de tinta spray. Ninguém sabe de onde ela veio.'],
    ['It is alive, and it attacks people. While somebody is looking straight at it, it cannot move. When nobody is looking, even for the length of a blink, it comes and kills: it snaps the neck or strangles.', 'Ela está viva e ataca gente. Enquanto alguém olha direto para ela, não consegue se mexer. Quando ninguém está olhando, nem que seja pelo tempo de uma piscada, ela vem e mata: quebra o pescoço ou estrangula.'],
    ['That is why it stays locked in this container all the time. We only go in to clean.', 'Por isso ela fica trancada neste contêiner o tempo todo. A gente só entra para limpar.'],
  ] as Two[],
  key: ['Do it in this order. The two strips of tape beside the steps are the eyes of the two people on watch. Where one breaks, the other goes on.', 'Façam nesta ordem. As duas fitas coladas ao lado dos passos são os olhos das duas pessoas que vigiam. Onde uma se interrompe, a outra continua.'] as Two,
  tape: ['EYES', 'OLHOS'] as Two,
  steps: [
    { h: ['Get three people', 'Juntem três pessoas'], t: ['Two to watch and one to clean. With fewer than three, nobody goes in.', 'Duas para vigiar e uma para limpar. Com menos de três, ninguém entra.'] },
    { h: ['Door open, eyes on the statue', 'Abriu a porta, olhos na estátua'], t: ['From here on, the two people on watch do not look at anything else.', 'Daqui em diante, as duas pessoas que vigiam não olham para mais nada.'] },
    { h: ['Lock the door behind you', 'Tranquem a porta atrás de vocês'], t: ['With all three of you inside.', 'Com as três pessoas do lado de dentro.'] },
    { h: ['Need to blink? Say so first', 'Vai piscar? Avise antes'], t: ['Say it out loud. The other person keeps their eyes open and on the statue until you are back. Then you swap.', 'Fale em voz alta. A outra pessoa continua de olhos abertos, olhando para a estátua, até você voltar. Depois vocês trocam.'], bad: ['If you both blink at once, the statue moves and attacks.', 'Se as duas piscarem juntas, a estátua anda e ataca.'] },
    { h: ['Clean the floor', 'Limpem o chão'], t: ['The reddish brown stuff is faeces and blood. Nobody knows where it comes from. Whoever is on watch does not look down at it.', 'A sujeira marrom-avermelhada é fezes e sangue. Ninguém sabe de onde vem. Quem vigia não olha para o chão.'] },
    { h: ['All three come out', 'Saiam as três'], t: ['The two on watch come out still looking at the statue.', 'As duas que vigiam saem ainda olhando para a estátua.'] },
    { h: ['Lock it again', 'Tranquem de novo'], t: ['Now you may look away.', 'Agora podem desviar os olhos.'] },
  ] as { h: Two; t: Two; bad?: Two }[],
  bolt: [['LOCKED, WITH YOU INSIDE', 'TRANCADA, COM VOCÊS DENTRO'], ['LOCKED, WITH YOU OUTSIDE', 'TRANCADA, COM VOCÊS FORA']] as Two[],
  out: ['Until the next cleaning', 'Até a próxima limpeza'] as Two,
  after: ['We come back every two weeks. With nobody in there, you can hear stone scraping. That is normal. If the noise changes, tell the supervisor on duty.', 'A gente volta a cada duas semanas. Sem ninguém lá dentro, dá para ouvir pedra raspando. É normal. Se o barulho mudar, avisem quem supervisiona o plantão.'] as Two,
  lid: ['Level 2 only', 'Só nível 2'] as Two,
  need: ['This lid opens with a level 2 card. Whoever gets through a shift in the cell comes out with one.', 'Esta tampa abre com um cartão de nível 2. Quem cumpre um turno na cela sai com um.'] as Two,
  have: ['You have the card.', 'Você tem o cartão.'] as Two,
  go: ['Go to the cell', 'Ir para a cela'] as Two,
  pass: ['Swipe the card', 'Passar o cartão'] as Two,
  under: [
    ['When it snaps a neck, it is at the base of the skull.', 'Quando ela quebra um pescoço, é na base do crânio.'],
    ['It was not always here. It was brought to Site-19 in 1993, and the file does not say from where.', 'Ela nem sempre esteve aqui. Foi trazida para o Sítio-19 em 1993, e a ficha não diz de onde.'],
    ['The spray paint on it has a brand: Krylon.', 'A tinta spray que ela tem no corpo tem marca: Krylon.'],
  ] as Two[],
  bar: ['How it is classed', 'Como ela é classificada'] as Two,
  ours: ['The crew that signs this, one person cleaning while two watch, the paint on the door, the lid, the tapes and the figure that changes place are SCPVerse creations too.', 'A equipe que assina, a divisão entre duas pessoas que vigiam e uma que limpa, a pintura na porta, a tampa, as fitas e a figura que muda de lugar também são criação do SCPVerse.'] as Two,
}
const shut = '<svg class="pt-shut" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 7c9 11 25 11 34 0M9 13l-4 6M20 15.500v7M31 13l4 6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>'

/** The lid stays open for as long as this visit lasts, in either language. */
let lifted = false

/** Also worn by the cover of this SCP, at /scp/NNN (front.ts beside it). */
export const dress = (root: HTMLElement, L: Lang) => {
  const word = say(T.tape, L)
  // where each tape is in each step: [from, to] in hundredths of the step's height
  const TAPE: Record<number, [a: [number, number][], b: [number, number][]]> = { 1: [[[16, 100]], [[16, 100]]], 2: [[[0, 100]], [[0, 100]]], 3: [[[0, 16], [38, 100]], [[0, 58], [80, 100]]], 4: [[[0, 100]], [[0, 100]]], 5: [[[0, 100]], [[0, 100]]], 6: [[[0, 62]], [[0, 62]]] }
  const tapes = (i: number) => `<div class="pt-e" aria-hidden="true">${(TAPE[i] ?? [[], []]).map((side, k) => {
    const end = (q: number, p: number) => (q > 0 && q < 100 ? ` ${p ? 'is-bot' : 'is-top'}` : '')
    const strips = side.map(([a, b]) => `<i class="is-${k ? 'b' : 'a'}${end(a, 0)}${end(b, 1)}" style="top:${a}%;height:${b - a}%">${b - a < 34 ? '' : `<span>${word} ${k + 1}</span>`}</i>`).join('')
    const gap = side.length > 1 ? `<b class="is-${k ? 'b' : 'a'}" style="top:${side[0][1]}%;height:${side[1][0] - side[0][1]}%">${shut}</b>` : ''
    return strips + gap
  }).join('')}</div>`
  const step = (i: number) => {
    const s = T.steps[i]
    return `<li value="${i + 1}" class="${i === 6 ? 'is-last' : ''}">${tapes(i)}<span class="pt-n" aria-hidden="true">${i + 1}</span><div class="pt-t"><h3>${say(s.h, L)}</h3><p>${say(s.t, L)}</p>${s.bad ? `<p class="pt-bad">${say(s.bad, L)}</p>` : ''}</div>${i > 1 && i < 6 ? '<div class="pt-s" aria-hidden="true"></div>' : ''}</li>`
  }
  const bolt = (k: number) => `<li class="pt-bolt" role="presentation" aria-hidden="true"><div class="pt-e"><i class="is-a"></i><i class="is-b"></i></div><i></i><span>${say(T.bolt[k], L)}</span><i></i></li>`
  const el = document.createElement('section')
  el.className = 'pt'
  el.setAttribute('aria-labelledby', 'pt-h')
  el.innerHTML = `
    <div class="pt-door">
      <div class="pt-red"><h2 id="pt-h">${say(T.h, L)}</h2><p class="pt-by">${say(T.by, L)}</p>
        <div class="pt-who"><div><h3>${say(T.who, L)}</h3>${T.is.map((p) => `<p>${say(p, L)}</p>`).join('')}</div><div class="pt-s" aria-hidden="true"><div class="pt-g">${silhouetteSvg()}</div></div></div>
        <p class="pt-key">${say(T.key, L)}</p></div>
      <ol>${[0, 1].map(step).join('')}${bolt(0)}${[2, 3, 4, 5].map(step).join('')}${bolt(1)}${step(6)}</ol>
      <div class="pt-red is-after"><h3>${say(T.out, L)}</h3><p>${say(T.after, L)}</p>
        <section class="pt-lid" aria-labelledby="pt-lh"></section></div>
    </div>
    <div class="pt-bar"><h3>${say(T.bar, L)}</h3>${acsBar(acsOf('173')!, L)}</div>
    <footer class="pt-lab"></footer>`
  // the page keeps its own credit lines in step with the language: these are copies of them, and the originals are hidden
  const q = (s: string) => [...root.querySelectorAll<HTMLElement>(`.credit173 ${s}`)].map((e) => e.cloneNode(true) as HTMLElement)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  const under = root.querySelector('.credit173')
  if (under) {
    el.querySelector('.pt-lab')!.append(...q('> p:first-of-type'), ...q('> .cr-ours'), mine, ...q('> .cr-links'))
    root.querySelector('.pt')?.remove()
    under.before(el)
  } else {
    const { old, credit, ours, links } = pieces(root)
    el.querySelector('.pt-lab')!.append(credit, ours, mine, ...links)
    old.replaceWith(el)
  }
  const offBar = bindAcs(el)
  const lid = el.querySelector<HTMLElement>('.pt-lid')!
  const plate = () => {
    const card = hasClearance(), open = card && lifted
    lid.classList.toggle('is-open', open)
    lid.innerHTML = `<h3 id="pt-lh" tabindex="-1">${say(T.lid, L)}</h3>${open ? T.under.map((p) => `<p>${say(p, L)}</p>`).join('') : `<p>${say(card ? T.have : T.need, L)}</p><button type="button">${say(card ? T.pass : T.go, L)}</button>`}`
  }
  plate()
  lid.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('button')) return
    if (!hasClearance()) {
      if (!under) return root.querySelector<HTMLElement>('.fr-go')?.click()
      scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' })
      return root.querySelector<HTMLElement>('.cell-scene')?.focus({ preventScroll: true })
    }
    lifted = true
    sfx('gaveta', { vol: 0.5 })
    plate()
    lid.querySelector('h3')!.focus({ preventScroll: true })
    ScrollTrigger.refresh()
  })
  const offCard = onClearance(plate)
  ScrollTrigger.refresh()

  // ------------------------------------------------ the figure. One statue on the page: the one in the corners waits its turn.
  const fig = document.createElement('div')
  fig.className = 'pt-f'
  fig.innerHTML = silhouetteSvg()
  const slots = [...el.querySelectorAll<HTMLElement>('.pt-s')]
  let at = 0
  slots[0].append(fig)
  const on = new Set<Element>()
  const next = () => {
    if (reducedMotion() || at + 1 >= slots.length || (!document.hidden && (on.has(slots[at]) || on.has(slots[at + 1])))) return
    slots[++at].append(fig)
    fig.dataset.at = String(at)
  }
  let left = 0
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      if (e.target === el) root.classList.toggle('is-door', e.isIntersecting)
      else if (e.isIntersecting) on.add(e.target)
      else {
        on.delete(e.target)
        if (e.target === slots[at] && seen) clearTimeout(left), (left = window.setTimeout(next, 500))
      }
      if (e.target === slots[at] && e.isIntersecting) seen = true
    }
  }, { rootMargin: '30px' })
  let seen = false
  ;[el, ...slots].forEach((s) => io.observe(s))
  document.addEventListener('visibilitychange', next)
  return { el, off: () => { offBar(); offCard(); io.disconnect(); clearTimeout(left); document.removeEventListener('visibilitychange', next) } }
}
export const view = () => trial(scp173View(), 'fimestatua', dress)
