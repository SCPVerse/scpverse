// The end of SCP-6820: the lift goes back up, and the five questions of floor −1 get what answer there is, one floor after the other, until
// daylight. Its buttons move the lift, the page does not. Then the series the file belongs to. Until somebody asks to go up, none of these words are in the page (they are in a
// <template>): the browser's own search would find the ending for whoever has not read it yet.
import type { Lang } from '../../i18n'
import { sfx } from '../../audio/samples'
import { hrefOf } from '../../data/reads'
import { icons } from '../../ui/icons'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { hall, picture } from './r6820-art'
import { html, x } from './r6820-kit'
import { building, car, cloud, dig, gears, meeting, records, seam } from './r6820-way'

/** ADMONITION, by Liryn and Placeholder McD: https://scp-wiki.wikidot.com/admonition. Names as on the wiki, in the order of the series. */
const SERIES: [string, string][] = [['6820', 'Termination Attempt'], ['6747', 'Chaos Theory'], ['6659', 'Metagnostic'], ['6488', 'Eighth Commandment'], ['7243', 'Existential Abatement']]
const ABOUT = x('Episode 1 of ADMONITION, a series about a Foundation too sure of itself, trying the impossible.', 'Episódio 1 de ADMONITION, uma série sobre uma Fundação segura demais de si, que tenta o impossível.')
/** For any page of the series: where it stands in it, and the way to the others. */
export const series = (id: string, L: Lang) => `<nav class="d-series" aria-label="ADMONITION"><p>${esc(ABOUT[L])}</p><ol>${SERIES.map(([n, name]) => `<li>${n === id ? `<span aria-current="page"><b>SCP-${n}</b> <span lang="en">${name}</span></span>` : `<a href="${hrefOf(n)}"><b>SCP-${n}</b> <span lang="en">${name}</span></a>`}</li>`).join('')}</ol></nav>`

/** Who says so: the papers, one of the authors, or whoever read them. They never mix. */
type Src = 'file' | 'author' | 'readers'
const WIKI = 'https://scp-wiki.wikidot.com/', REDDIT = 'https://www.reddit.com/r/'
const SRC: Record<Src, [Text, string]> = {
  file: [x('In the file', 'Está na ficha'), `${WIKI}scp-6820`],
  author: [x('One of the authors', 'Um dos autores'), `${REDDIT}DankMemesFromSite19/comments/ok3r1e/comment/h578nuo/`],
  readers: [x('Readers', 'Leitores'), `${REDDIT}SCPDeclassified/comments/18uc3h4/scp6820_termination_attempt/`],
}
const U = {
  h: x('Go back up', 'Subir de volta'), n: x('Five floors, five questions. This tells how it ends.', 'Cinco andares, cinco perguntas. Conta o final.'),
  lang: 'As fontes estão em inglês.', bar: x('Press to lift this bar', 'Aperte para levantar esta tarja'), it: x('The reptile that will not die.', 'O réptil que não morre.'),
  map: x('The hall cut in half. The plates of the core have come away, and there is an eye inside.', 'O salão cortado ao meio. As placas do núcleo se soltaram, e há um olho dentro.'),
  to: x('Up to', 'Subir ao'), day: x('Up to daylight', 'Subir à luz do dia'), back: x('Down to', 'Descer ao'),
}
interface Stop { n: string; art: (L: Lang) => string; q: Text[]; a: [Src, Text][] }
/** What the core turned into: its plates in the air, and the eye. */
const broken = `<g transform="translate(520 430)"><circle r="186" fill="var(--room)"/>${Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + (i % 3) * 7, d = 138 + (i % 4) * 13, s = 25 + (i % 3) * 9; return `<path transform="rotate(${a}) translate(${d} 0) rotate(${i * 47})" d="M${-s} ${s * 0.7}L${s} ${s * 0.6}L${s * 0.1} ${-s}Z" fill="${['#8d5a50', '#6b3f3a', '#a9766a'][i % 3]}"/>` }).join('')}<circle r="98" fill="#170f10" stroke="#c8201f" stroke-width="9"/><path d="M-88 4Q0 -76 88 4Q0 76 -88 4Z" fill="#ff6a52"/><circle cy="3" r="37" fill="#ffc06a"/><ellipse cy="3" rx="9" ry="37" fill="#170f10"/></g>`
const STOPS: Stop[] = [
  { n: '−5', art: (L) => picture('d-map is-dark', '140 172 760 528', hall({ c: false, dead: true }) + broken, U.map, L), q: [x('What went wrong down there?', 'O que deu errado lá embaixo?')], a: [
    ['file', x('To know what to erase, the machine had to keep a copy. Then its mind grew past ours, to where the idea was.', 'Para saber o que apagar, a máquina teve que guardar uma cópia. Depois a mente dela cresceu além da nossa, até onde a ideia estava.')],
    ['author', x('SCP-055 was meant to confuse the idea. It was the key to its locked memories. And a machine that forgets a thing cannot keep it out.', 'O SCP-055 devia confundir a ideia. Era a chave das memórias trancadas dela. E uma máquina que esquece a coisa não consegue mantê-la fora.')],
    ['readers', x('The spider with five legs is SCP-3125. The red limbs in the lift are its own.', 'A aranha de cinco pernas é o SCP-3125. Os membros vermelhos do elevador são dela.')]] },
  { n: '−4', art: gears, q: [x('Why was it destroyed for good, against the rules?', 'Por que foi destruída de vez, contra as regras?')], a: [
    ['file', x('The papers give no reason. Gears found no sign that the danger was close.', 'Os papéis não dão motivo. Gears não achou sinal de que o perigo estivesse perto.')]] },
  { n: '−3', art: dig, q: [x('Why so much money?', 'Por que tanto dinheiro?'), x('Why did the project go on for decades?', 'Por que o projeto durou décadas?')], a: [
    ['file', x('Nearly all of it went into trying to kill a body that was neither alive nor dead. Every attempt failed, and the next one was bigger.', 'Quase todo ele foi gasto tentando matar um corpo que não estava vivo nem morto. Toda tentativa falhava, e a seguinte era maior.')]] },
  { n: '−2', art: meeting, q: [x('Why did everyone hate it?', 'Por que todos a odiavam?')], a: [
    ['file', x('No conclusion. *mutual*', 'Sem conclusão. *mútuo*')],
    ['readers', x('It hates you, and makes you hate it back. That is why they never stopped trying.', 'Ela odeia você, e faz você odiá-la de volta. Por isso nunca pararam de tentar.')]] },
  { n: '−1', art: records, q: [x('What was it?', 'O que era?')], a: [
    ['file', x('A thought with hatred at its centre, too large for a human mind. For much of history it had a body.', 'Um pensamento com o ódio no centro, grande demais para a mente humana. Durante boa parte da história, teve um corpo.')],
    ['author', x('This is the name they give it.', 'O nome que dão é este.')]] },
]
const EARTH = ['e4', 'e4', 'e3', 'e2', 'e1']
const said = ([k, t]: [Src, Text], L: Lang) => `<div class="u-a"><a href="${SRC[k][1]}" target="_blank" rel="noopener noreferrer">${esc(SRC[k][0][L])}${newTab()}${icons.external}</a><p>${html(t, L)}</p></div>`
/** next: the way to the next file, for the light outside. */
export const up = (L: Lang, next: string) => `<section class="d-up">
  <button type="button" class="u-go"><i aria-hidden="true"></i><span><b>${U.h[L]}</b> <span>${U.n[L]}</span></span></button>
  <template><div class="u-ride" style="--n:${STOPS.length}"><div class="u-stage"><p class="sr-only" aria-live="polite"></p><div class="u-lift"><button type="button" class="u-up"><i aria-hidden="true"></i><b></b></button><button type="button" class="u-down"><i aria-hidden="true"></i><span class="sr-only"></span></button></div><div class="u-col">
    ${STOPS.map((s, i) => `<section class="u-floor d-floor is-${i % 2 ? 'l' : 'r'}" style="--i:${i};--here:var(--${EARTH[i]})">${i && EARTH[i] !== EARTH[i - 1] ? seam(`var(--${EARTH[i - 1]})`, i) : ''}<div class="d-room">${s.art(L)}</div><div class="d-say" tabindex="-1"><h2><span>${s.n}</span> ${s.q.map((q) => html(q, L)).join('<br>')}</h2>${s.a.map((a) => said(a, L)).join('')}${i === STOPS.length - 1 ? `<button type="button" class="u-bar"><span class="sr-only">${U.bar[L]}</span><i class="f-bar"></i><i class="f-dash"></i><i class="f-bar"></i></button> <span class="u-tell" aria-hidden="true">${U.bar[L]}</span>` : ''}${!i && L !== 'en' ? `<p class="u-lang">${U.lang}</p>` : ''}</div></section>`).join('')}
    <section class="u-floor u-day" style="--i:${STOPS.length}"><i class="d-sun" aria-hidden="true"></i>${cloud('is-a')}${cloud('is-b')}<div class="d-house">${building()}</div><i class="u-ground" aria-hidden="true"></i><div class="d-next">${next}</div></section>
    <i class="u-shaft" aria-hidden="true"></i></div><div class="u-car d-car" aria-hidden="true">${car()}</div></div></div></template></section>`

/** Makes the way up work: the doors close on whoever goes in, and open at the bottom. From there every press is a floor. done: the page has a
 *  new height. */
export function ascent(root: HTMLElement, still: boolean, done: () => void): () => void {
  const el = root.querySelector<HTMLElement>('.d-up')!, go = el.querySelector<HTMLButtonElement>('.u-go')!, N = STOPS.length, waits: number[] = []
  const L: Lang = document.documentElement.lang.startsWith('pt') ? 'pt-BR' : 'en', later = (ms: number, f: () => void) => { waits.push(window.setTimeout(f, ms)) }
  let doors: HTMLElement | null = null
  const build = () => {
    el.append(el.querySelector('template')!.content.cloneNode(true))
    go.remove()
    const ride = el.querySelector<HTMLElement>('.u-ride')!, $ = <T extends HTMLElement>(q: string) => ride.querySelector<T>(q)!, stage = $('.u-stage'), u = $<HTMLButtonElement>('.u-up'), d = $<HTMLButtonElement>('.u-down')
    const floors = [...ride.querySelectorAll<HTMLElement>('.u-floor')]
    let at = 0
    const show = () => {
      stage.style.setProperty('--u', String(at))
      floors.forEach((f, i) => { f.inert = i !== at })
      u.hidden = at === N; d.hidden = at === 0
      u.querySelector('b')!.textContent = at === N - 1 ? U.day[L] : at < N ? `${U.to[L]} ${STOPS[at + 1].n}` : ''
      d.querySelector('span')!.textContent = at ? `${U.back[L]} ${STOPS[at - 1].n}` : ''
    }
    const align = (how: ScrollBehavior) => { const y = ride.getBoundingClientRect().top; if (Math.abs(y) > 2) scrollTo({ top: y + scrollY, behavior: how }) }
    const move = (by: number) => {
      at = Math.max(0, Math.min(N, at + by)); show()
      align(still ? 'instant' : 'smooth')
      sfx('elevador-sino', { vol: 0.3 })
      $('[aria-live]').textContent = floors[at].querySelector('h2, a')!.textContent
      if (at === N) floors[N].querySelector<HTMLElement>('a')!.focus({ preventScroll: true })
      else if (!at) u.focus({ preventScroll: true })
    }
    u.addEventListener('click', () => move(1)); d.addEventListener('click', () => move(-1))
    const bar = $<HTMLButtonElement>('.u-bar')
    bar.addEventListener('click', () => {
      const n = document.createElement('p')
      n.className = 'u-name'; n.tabIndex = -1
      n.innerHTML = `<b>SCP-682</b> ${esc(U.it[L])}`
      $('.u-tell').remove(); bar.replaceWith(n); n.focus({ preventScroll: true })
      sfx('papel-grande', { vol: 0.3 })
    })
    show(); align('instant'); done()
    $('.d-say').focus({ preventScroll: true })
    return () => align('instant')
  }
  go.addEventListener('click', () => {
    if (doors) return
    sfx('elevador-porta', { vol: 0.5 })
    if (still) { build(); return }
    doors = document.createElement('div')
    doors.className = 'u-doors'; doors.setAttribute('aria-hidden', 'true')
    doors.innerHTML = '<i></i><i></i><b>−5</b>'
    el.append(doors)
    void doors.offsetWidth
    doors.classList.add('is-shut')
    later(620, () => {
      const align = build()
      later(700, () => { align(); sfx('elevador-porta', { vol: 0.4 }); doors!.classList.remove('is-shut') })
      later(1500, () => doors!.remove())
    })
  })
  return () => { waits.forEach(clearTimeout) }
}
