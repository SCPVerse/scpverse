// SCP-4001 to read: Theopoles, the last man of the old library, writes in his own scroll on the night he is taken up to see the
// sky. What is written there happens, so apart from the line of the day he only tells what is already past: no wish, no
// tomorrow, no "if". The place of the next line is left empty and nobody comments on it. Below the end of the scroll, a printed
// label by Dr. Abrams, from long after, says what Theopoles could not know. The ash is only in the last block, with the file's
// facts and no cause. Left out for the age rating: every test but the cure, and the infants of the oldest books.
import './r4001.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { flat } from './r4001-hand'
import { hole, lamp, rooms } from './r4001-room'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  day: x('One more day', 'Mais um dia'),
  tag: [
    x('A book for every person who has ever lived. Do not write in any of them.', 'Um livro para cada pessoa que já viveu. Não escreva em nenhum.'),
    x('What is written in one happens to its owner.', 'O que se escreve num deles acontece com o dono.'),
    x('Library SCP-4001, under Alexandria, Egypt.', 'Biblioteca SCP-4001, sob Alexandria, no Egito.'),
    x('This is the scroll of Theopoles.', 'Este é o rolo de Theopoles.'),
  ],
  wait: x('Wait', 'Espera'),
  who: [
    x('My name was Theopoles.', 'Meu nome era Theopoles.'),
    x('I learned in the great library of Alexandria, from the Watcher before me. Few of us knew of the secret door, and of the other library underneath, Alexandria Eternal. Not even the pharaohs knew.', 'Aprendi na grande biblioteca de Alexandria, com o Vigia anterior. Poucos de nós sabiam da porta secreta e da outra biblioteca, embaixo: Alexandria Eterna. Nem os faraós souberam.'),
  ],
  fire: [
    x('The Romans came in ships, burning, and the fire reached the library above.', 'Os romanos vieram em navios, queimando, e o fogo chegou à biblioteca de cima.'),
    x('I came down here for shelter. The way out caved in, and I did not have the strength to dig.', 'Desci para me abrigar. A saída desabou, e não tive força para cavar.'),
  ],
  blood: [
    x('Before a moon had passed, the water was gone and I was starving.', 'Em menos de uma lua, a água acabou, e eu morria de fome.'),
    x('I found my own scroll and wrote in it, in blood, that I was well. The hunger went away.', 'Achei meu próprio rolo e escrevi nele, com sangue, que estava bem. A fome passou.'),
    x('After that, each time I felt death come near, I pricked my finger with a sliver of metal and wrote another line. I was never immortal. I bought one day at a time.', 'Depois, sempre que senti a morte perto, furei o dedo com uma lasca de metal e escrevi mais uma linha. Nunca fui imortal. Comprei um dia de cada vez.'),
  ],
  years: [
    x('I stayed because Alexandria needed someone to walk her aisles and love her.', 'Fiquei porque Alexandria precisava de alguém que andasse por ela e a amasse.'),
    x('In the dark she whispered to me, and she left messages in this scroll. She told me to wait. I waited.', 'No escuro ela me falava baixinho, e deixou recados neste rolo. Mandou esperar. Esperei.'),
    x('The torches turned into candles, then oil lamps. The scrolls all turned into books, except mine.', 'As tochas viraram velas, depois lâmpadas a óleo. Os rolos viraram livros, menos o meu.'),
  ],
  sky: [
    x('Then I was found, and a philosopher, Koudopolis, spoke my language.', 'Então me encontraram, e um filósofo, Koudopolis, falou a minha língua.'),
    x('I asked who the pharaoh was. There were none left. Rome had fallen too, and I had spent some nineteen hundred years down here.', 'Perguntei quem era o faraó. Não havia mais nenhum. Roma também tinha caído, e eu tinha passado uns mil e novecentos anos aqui.'),
    x('I asked him for one kindness: to see the sky again. He agreed to ask his superiors, and I called him Watcher.', 'Pedi a ele uma gentileza: ver o céu de novo. Ele aceitou pedir aos chefes, e eu o chamei de Vigia.'),
    x('His superiors said yes.', 'Os chefes dele deixaram.'),
  ],
  lh: x('Archive note, from long after', 'Nota do arquivo, de bem depois'),
  label: [
    x('Theopoles went up with Dr. Koudopolis on a clear night. He died shortly after sunrise. The doctor will only say that they talked about nothing important.', 'Theopoles subiu com o Dr. Koudopolis numa noite limpa. Morreu pouco depois do nascer do sol. O doutor só diz que a conversa não teve importância.'),
    x('The SCP Foundation hides the entrance inside a fake warehouse. Fire, guns and blades are forbidden, and a pen only comes in if the council votes for it.', 'A Fundação SCP esconde a entrada num galpão falso. Fogo, arma e lâmina são proibidos, e caneta só entra com o voto do conselho.'),
    x('With one sentence in her book, we cured a colleague of cancer. The cancer was back in seven months. The second cure lasted two years.', 'Uma frase no livro dela curou o câncer de uma colega. Voltou em sete meses. A segunda cura durou dois anos.'),
    x('Alexandria judges, too. In the book of the man who ran the tests, I read her contempt.', 'Alexandria também julga. No livro do responsável pelos testes, li o desprezo dela.'),
  ],
  ash: [
    x('We cut out one square metre of the carpet. Underneath there was ash, from wood and paper, 70 to 80 thousand years old. It seems to lie under almost the whole floor.', 'Cortamos um metro quadrado do tapete. Embaixo havia cinza de madeira e papel, com 70 a 80 mil anos. Parece estar sob quase todo o piso.'),
    x('I asked for the carpet to be put back. No book tells of that fire.', 'Pedi que pusessem o tapete de volta. Nenhum livro conta esse fogo.'),
  ],
  sign: [x('Dr. Lincoln Abrams', 'Dr. Lincoln Abrams'), x('Archive Manager, Watcher of Alexandria Eternal', 'Chefe do arquivo, Vigia de Alexandria Eterna')],
}

export const view = () => readPage({
  id: '4001',
  name: x('Alexandria Eternal', 'Alexandria Eterna'),
  hook: x('Under Alexandria there is a library with one book for each person who has ever lived, and what is written in a book happens. This page is the scroll of Theopoles, who lived down there one day at a time.', 'Debaixo de Alexandria há uma biblioteca com um livro para cada pessoa que já viveu, e o que se escreve num livro acontece. Esta página é o rolo de Theopoles, que viveu lá embaixo um dia de cada vez.'),
  author: 'GentleGifts',
  acs: {
    contain: 'safe',
    origin: 'ours',
    why: {
      disrupt: x('The room stays where it is, but a sentence written in it changes anybody’s life, wherever they are.', 'A sala não sai do lugar, mas uma frase escrita nela muda a vida de qualquer pessoa, onde ela estiver.'),
      risk: x('Reading does no harm. The danger is in writing: some changes gave other people nosebleeds and headaches.', 'Ler não faz mal. O perigo é escrever: algumas mudanças fizeram o nariz de outras pessoas sangrar e a cabeça doer.'),
    },
  },
  ours: x('The night of writing, the words of the scroll, the scroll unrolled along the aisle and left below, the empty line and the printed labels are SCPVerse creations. The story of Theopoles, the message to wait, the cures and what was under the carpet are in the file.', 'A noite da escrita, as palavras do rolo, o rolo aberto no corredor e deixado lá embaixo, a linha vazia e as etiquetas são criação do SCPVerse. A história de Theopoles, o recado para esperar, as curas e o que havia sob o tapete estão na ficha. O nome em português é tradução nossa.'),
  next: { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('Another book where ink changes the past. In that one, it is a whole empire that gets more days.', 'Outro livro em que a tinta muda o passado. Nele, quem ganha mais tempo é um império inteiro.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    const hand = T.day[L].toUpperCase()
    const wait = `<p class="k-wait"><span>${t(T.wait)}</span></p>`
    return `
    <svg class="k-defs" aria-hidden="true"><filter id="k4ink" x="-2%" y="-6%" width="104%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".012 .3" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.500 1.720"/><feComposite in="d" operator="in"/></filter></svg>
    <div class="k-aisle">${rooms(hand)}</div>
    <article class="k-scroll" aria-label="${L === 'en' ? 'The scroll of Theopoles' : 'O rolo de Theopoles'}">
      <h1><span class="sr-only">${t(T.day)}</span>${flat(hand, 21)}</h1>
      <div class="k-tag"><svg class="k-tie" viewBox="0 0 90 60" aria-hidden="true"><path d="M88 6C60 0 44 34 14 34M88 14C66 14 44 44 14 34"/></svg><p>${t(T.tag[0])}</p><p>${t(T.tag[1])}</p><p>${t(T.tag[2])}</p><p><b>${t(T.tag[3])}</b></p></div>
      <section class="k-part is-who">${lamp('torch')}<div>${ps(T.who)}</div></section>
      <section class="k-part is-fire">${wait}<div>${ps(T.fire)}${ps(T.blood)}</div></section>
      <section class="k-part is-years">${lamp('candle')}<div>${ps(T.years)}</div>${wait}</section>
      <section class="k-part is-sky">${lamp('oil')}<div>${ps(T.sky)}</div></section>
      <div class="k-days"><p aria-hidden="true">${flat(hand, 77, 'is-old')}</p><p aria-hidden="true">${flat(hand, 78, 'is-old')}</p><p><span class="sr-only">${t(T.day)}</span>${flat(hand, 21, 'is-new')}</p><i></i></div>
    </article>
    <section class="k-after">
      <div class="k-label">${lamp('bulb')}<h2>${t(T.lh)}</h2>${ps(T.label)}${p.bar}</div>
      <div class="k-under">${hole}<div class="k-label is-last">${ps(T.ash)}<p class="k-sign"><b>${t(T.sign[0])}</b><br>${t(T.sign[1])}</p></div></div>
    </section>
    <footer class="k-foot"><div class="k-slip">${p.next}</div><div class="k-small"><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div></footer>`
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
