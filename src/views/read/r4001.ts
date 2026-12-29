// SCP-4001 to read: Theopoles, the last man of the old library, writes in his own scroll on the night he is taken up to see the
// sky. What is written there happens, so apart from the line of the day he only tells what is already past: no wish, no
// tomorrow, no "if". The place of the next line is left empty and nobody comments on it. Below the end of the scroll the aisle
// goes on: a walk back in time from camp to camp, with the distances of the file, in the voice of Dr. Abrams. The room goes
// round, so the walk ends at the camp where it began, and that is where the carpet was cut. The age of the first books and
// the age of the ash are both said and never joined. The tests have a dry sentence or two each; for the age rating the page
// leaves out which crime, which word, the illness of Henry Adams, the morphine, the suicide and the infants of the oldest books.
import './r4001.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { flat } from './r4001-hand'
import { hole, lamp, rooms } from './r4001-room'
import { T } from './r4001-text'
import { robots, sewn, shelves } from './r4001-walk'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const view = () => readPage({
  id: '4001',
  name: x('Alexandria Eternal', 'Alexandria Eterna'),
  hook: x('Under Alexandria there is a library with one book for each person who has ever lived, and what is written in a book happens. Read the scroll of Theopoles, who lived down there one day at a time, and then walk along the shelves to the first books.', 'Debaixo de Alexandria há uma biblioteca com um livro para cada pessoa que já viveu, e o que se escreve num livro acontece. Leia o rolo de Theopoles, que viveu lá embaixo um dia de cada vez, e depois ande pelas estantes até os primeiros livros.'),
  author: 'GentleGifts',
  acs: {
    contain: 'safe',
    origin: 'ours',
    why: {
      disrupt: x('The room stays where it is, but a sentence written in it changes anybody’s life, wherever they are.', 'A sala não sai do lugar, mas uma frase escrita nela muda a vida de qualquer pessoa, onde ela estiver.'),
      risk: x('Reading does no harm. The danger is in writing: some changes gave other people nosebleeds and headaches.', 'Ler não faz mal. O perigo é escrever: algumas mudanças fizeram o nariz de outras pessoas sangrar e a cabeça doer.'),
    },
  },
  ours: x('The night of writing, the words of the scroll, the scroll unrolled along the aisle and left below, the empty line, the walk, the notes and slips in the voice of Dr. Abrams, and the place of each case along the shelves are SCPVerse creations, and so are the drawings. What they tell, the camps and their distances, and the letter to Waylon come from the file.', 'A noite da escrita, as palavras do rolo, o rolo aberto no corredor e deixado lá embaixo, a linha vazia, a caminhada, as notas e fichas na voz do Dr. Abrams e o lugar de cada caso nas estantes são criação do SCPVerse, e os desenhos também. O que elas contam, os acampamentos com as distâncias e a carta a Waylon vêm da ficha. O nome em português é tradução nossa.'),
  left: [
    x('The traps in the warehouse, and the 300 tonnes of iron that would melt and seal the tunnel.', 'As armadilhas do galpão e as 300 toneladas de ferro que derreteriam para fechar o túnel.'),
    x('The tests step by step, with heavy parts that we left out.', 'Os testes passo a passo, com partes pesadas que deixamos de fora.'),
    x('The books with no title, up to half of them all, and the ones of babies who died before they had a name.', 'Os livros sem título, que podem ser metade de todos, e os de bebês que morreram antes de ter nome.'),
    x('The author wrote a tale, “Alexandria Burning”, that says where the ash came from. The file does not say.', 'O autor escreveu um conto, “Alexandria Burning”, que diz de onde veio a cinza. A ficha não diz.'),
  ],
  kin: [
    { id: '2000', name: x('Deus Ex Machina', 'Deus Ex Machina'), why: x('Another secret under the ground, with a disguised entrance. That one can make humanity over again.', 'Outro segredo debaixo da terra, com a entrada disfarçada. Aquele pode refazer a humanidade.') },
    { id: '6000', name: x('The Serpent, the Moose, and the Wanderer’s Library', 'A Serpente, a Moose e a Biblioteca do Viajante'), why: x('Another library without end. That one spreads out over the Earth.', 'Outra biblioteca sem fim. Aquela se espalha pela Terra.') },
  ],
  next: { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('Another book where ink changes the past. In that one, it is a whole empire that gets more days.', 'Outro livro em que a tinta muda o passado. Nele, quem ganha mais tempo é um império inteiro.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    const hand = T.day[L].toUpperCase()
    const wait = `<p class="k-wait"><span>${t(T.wait)}</span></p>`
    const flag = ([km, who]: Text[], cls = '') => `<h2 class="k-camp ${cls}"><b>${t(km)}</b><span>${t(who)}</span></h2>`
    return `
    <svg class="k-defs" aria-hidden="true"><filter id="k4ink" x="-2%" y="-6%" width="104%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".012 .3" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.500 1.720"/><feComposite in="d" operator="in"/></filter></svg>
    <div class="k-aisle">${rooms(hand)}</div>
    <article class="k-scroll" aria-label="${L === 'en' ? 'The scroll of Theopoles' : 'O rolo de Theopoles'}">
      <h1><span class="sr-only">${t(T.day)}</span>${flat(hand, 21)}</h1>
      <div class="k-tag"><svg class="k-tie" viewBox="0 0 90 60" aria-hidden="true"><path d="M88 6C60 0 44 34 14 34M88 14C66 14 44 44 14 34"/></svg><p>${t(T.tag[0])}</p><p>${t(T.tag[1])}</p><p>${t(T.tag[2])}</p><p><b>${t(T.tag[3])}</b></p></div>
      <section class="k-part is-who">${lamp('torch')}<div>${ps(T.who)}</div></section>
      <section class="k-part is-fire">${wait}<div>${ps(T.fire)}${ps(T.blood)}</div></section>
      <section class="k-part is-years">${lamp('candle')}<div>${ps(T.years)}</div>${wait}</section>
      <section class="k-part is-found">${lamp('oil')}<div>${ps(T.found)}</div></section>
      <section class="k-part is-sky"><div>${ps(T.sky)}</div></section>
      <div class="k-days"><p aria-hidden="true">${flat(hand, 77, 'is-old')}</p><p aria-hidden="true">${flat(hand, 78, 'is-old')}</p><p><span class="sr-only">${t(T.day)}</span>${flat(hand, 21, 'is-new')}</p><i></i></div>
    </article>
    <section class="k-after">${shelves}
      <div class="k-label is-out">${lamp('bulb')}<h2>${t(T.lh)}</h2>${ps(T.out)}</div>
      <div class="k-stop is-base">${flag(T.base)}<div class="k-label">${ps(T.room)}</div>
        <div class="k-label is-in">${ps(T.inn)}${p.bar}</div>
        <div class="k-duo">${robots(t(T.mm))}<div class="k-label"><h3>${t(T.mm)}</h3>${ps(T.bots)}</div></div></div>
      <div class="k-stop is-tests">${flag(T.k20)}<div class="k-label">${ps(T.rule)}</div>
        <ul class="k-slips">${T.slips.map(([c, h, s]) => `<li class="is-${c}"><b>${t(h)}</b>${t(s)}</li>`).join('')}</ul>
        <div class="k-label is-claire">${ps(T.claire)}</div></div>
      <div class="k-stop is-torn">${sewn}<div class="k-label"><h2>${t(T.torn)}</h2>${ps(T.pet)}</div></div>
      <div class="k-stop is-einstein">${flag(T.camps[0])}<div class="k-label">${ps([T.bones])}</div></div>
      <div class="k-long">${flag(T.camps[1])}${flag(T.camps[2])}<p>${t(T.far)}</p>${flag(T.camps[3])}${flag(T.camps[4])}</div>
      <div class="k-stop is-first"><h2>${t(T.firsth)}</h2><ul class="k-spines">${T.spines.map((s, i) => `${i % 2 ? '' : '<li class="is-none" aria-hidden="true"></li>'}<li><span>${t(s)}</span></li>`).join('')}<li class="is-none" aria-hidden="true"></li></ul><div class="k-label">${ps(T.first)}</div></div>
      <div class="k-stop is-again">${flag(T.again)}<div class="k-under">${hole}<div class="k-label is-last">${ps(T.ash)}</div></div></div>
      <div class="k-letter">${ps(T.letter)}<p class="k-sign"><b>${t(T.sign[0])}</b><br>${t(T.sign[1])}</p></div>
    </section>
    <footer class="k-foot"><div class="k-slip">${p.next}</div><div class="k-small">${p.left}<p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // the library writes in the margin while he is telling
    root.classList.add('is-live')
    const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target) } }), { rootMargin: '99999px 0px -22% 0px' })
    root.querySelectorAll('.k-wait').forEach((e) => seen.observe(e))
    onEnd(() => seen.disconnect())
  },
  scene: () => {
    const air = loop('vento', 0.07)
    return { nodes: [], end: () => air.stop(1) }
  },
})
