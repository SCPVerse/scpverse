// SCP-1425 to read: ten nights over the same street. Five windows, each with its own light, frame, lettering and wish, and one
// star that all of them look at. The book makes the wishes alike, and the page does it to them: first the words, then the letters,
// the frame and the light (never colour alone), until three windows are one. Two escape: one read out of order, one gave the book back
// on the Monday of the notice, which is when the file has it. Nobody tells this. The tenth night has no star, and nothing explains it.
// Left out: every real person, the violence, the broadcasts and the words of the book. The church is invented and never wins.
// The equal sentence and the forgetting are for the end: not in the hook, the class or the first screen.
import './r1425.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { month, night, sky } from './r1425-sky'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** The sentence of the ninth night, and what is left of it on the tenth: not one vowel left, and the three windows still say all of it, alike. */
const SAME = x('We want the world to change until it fits inside us.', 'Queremos que o mundo mude até caber em nós.')
const GONE = x('W wnt th wrld t chng ntl t fts nsd s.', 'Qrms q mnd md t cbr m ns.')
const DAYS = [x('Monday', 'segunda'), x('Tuesday', 'terça'), x('Wednesday', 'quarta'), x('Thursday', 'quinta'), x('Friday', 'sexta'), x('Saturday', 'sábado'), x('Sunday', 'domingo')]
/** One row per night, always in this order: the car, the sister, the singer, the swimmer, the roof. */
const WISH: Text[][] = [
  [
    x('I want a red car. The star is that one, the brightest in the bow.', 'Eu quero um carro vermelho. A estrela é aquela, a mais forte do arco.'),
    x('My sister asked this book for a job, and they called her the next week. I want her to come back.', 'Minha irmã pediu emprego a este livro, e ligaram na outra semana. Eu quero que ela volte.'),
    x('Whoever bought it is looking at the same star now. I want to sing without fear.', 'Quem comprou olha a mesma estrela agora. Eu quero cantar sem medo.'),
    x('Self-help: ten chapters, one a night. I want to learn to swim.', 'Autoajuda: dez capítulos, um por noite. Eu quero aprender a nadar.'),
    x('I want a new roof. My neighbour read it all, and now she wants what the book wants.', 'Eu quero um telhado novo. Minha vizinha leu tudo, e agora quer o que o livro quer.'),
  ],
  [
    x('Red, with a roof that opens.', 'Vermelho, com teto que abre.'),
    x('My sister, right across the road.', 'Minha irmã, aqui na frente.'),
    x('One whole song.', 'Uma música inteira.'),
    x('To swim out to the buoy.', 'Nadar até a boia.'),
    x('The roof, before it rains.', 'O telhado, antes da chuva.'),
  ],
  [
    x('I dreamed of the red car.', 'Sonhei com o carro vermelho.'),
    x('My sister called. She misses me.', 'Minha irmã ligou. Está com saudade.'),
    x('I sang with the window open.', 'Cantei de janela aberta.'),
    x('I read five before three.', 'Li o cinco antes do três.'),
    x('I won the lottery. It pays for the roof.', 'Ganhei na loteria. Paga o telhado.'),
  ],
  [
    x('I want the car soon.', 'Eu quero logo o carro.'),
    x('I want my sister soon.', 'Eu quero logo a minha irmã.'),
    x('I want them to hear me soon.', 'Eu quero logo que me ouçam.'),
    x('I lost the order. Nothing happened.', 'Perdi a ordem. Nada aconteceu.'),
    x('The roof is done. What do I ask for now?', 'Telhado pronto. Peço o quê agora?'),
  ],
  [
    x('The car. I want more.', 'O carro. Eu quero mais.'),
    x('Her, here. I want more.', 'Ela aqui. Eu quero mais.'),
    x('Everybody. I want more.', 'Todo mundo. Eu quero mais.'),
    x('I dropped the book.', 'Larguei o livro.'),
    x('I want more.', 'Eu quero mais.'),
  ],
  [
    x('The car came. That is fine.', 'O carro chegou. Tudo bem.'),
    x('She came. That is fine.', 'Ela chegou. Tudo bem.'),
    x('They heard me. That is fine.', 'Me ouviram. Tudo bem.'),
    x('Today I floated. I swallowed water.', 'Hoje boiei. Engoli água.'),
    x('The newspaper said to take it back. I got 25 dollars.', 'O jornal mandou devolver. Ganhei 25 dólares.'),
  ],
  [
    x('Let the garage change, and the street.', 'Que mude a garagem, a rua.'),
    x('Let the house change, and the street.', 'Que mude a casa, a rua.'),
    x('Let the song change, and the street.', 'Que mude a música, a rua.'),
    x('I swam ten metres!', 'Nadei dez metros!'),
    x('It rained. Not one drip.', 'Choveu. Nem uma goteira.'),
  ],
  [
    x('We want the world to change.', 'Queremos que o mundo mude.'),
    x('We want the world to change.', 'Queremos que o mundo mude.'),
    x('We want the world to change.', 'Queremos que o mundo mude.'),
    x('Tomorrow I try for the buoy.', 'Amanhã tento a boia.'),
    x('My neighbour is keeping hers.', 'A vizinha não devolve o dela.'),
  ],
  [
    SAME,
    SAME,
    SAME,
    x('I touched the buoy.', 'Encostei na boia.'),
    x('She had a visit. They took the book.', 'Ela recebeu visita. Levaram o livro.'),
  ],
  [
    GONE,
    GONE,
    GONE,
    x('Such a dark night.', 'Que noite escura.'),
    x('The neighbours are all talking together, and I do not understand.', 'Os vizinhos falam todos juntos, e eu não entendo.'),
  ],
]
const T = {
  title: x('Star Signals', 'Sinais das Estrelas'),
  cover: x('Ask, and look up.', 'Peça e olhe para cima.'),
  notice: x('According to the newspaper, chapter eleven was missing. There are only ten.', 'Segundo o jornal, faltava o capítulo onze. Só há dez.'),
  who: x('A secret group, the Fifth Church, used famous people to sell it. The Foundation burned the copies, treated the confused and made everyone forget three weeks. It worked, by luck.', 'Um grupo secreto, a Quinta Igreja, usou famosos para vender. A Fundação queimou os livros, tratou os confusos e fez todos esquecerem três semanas. Por sorte, deu certo.'),
  car: x('There is a red car in the garage. Nobody remembers buying it.', 'Tem um carro vermelho na garagem. Ninguém lembra da compra.'),
}

export const view = () => readPage({
  id: '1425',
  name: x('Star Signals', 'Sinais das Estrelas'),
  hook: x('A self-help book that really grants wishes, and little by little changes what the reader wishes for. Read the five windows, night by night.', 'Um livro de autoajuda que realiza desejos de verdade e, aos poucos, muda o que o leitor deseja. Leia as cinco janelas, noite por noite.'),
  author: 'Silberescher',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('It was a bestseller in the United States and reached England. With many readers at once, the world itself starts to change.', 'Foi campeão de vendas nos Estados Unidos e chegou à Inglaterra. Com muitos leitores ao mesmo tempo, o próprio mundo começa a mudar.'),
      risk: x('Whoever reads to the end may get the wish and start wanting what the book wants. There is a treatment.', 'Quem lê até o fim pode ganhar o que pediu e passar a querer o que o livro quer. Há tratamento.'),
    },
  },
  ours: x('The five windows, their wishes, the sentence three of them share, the words on the cover and the car that stays are SCPVerse creations. We left out the real people in the original.', 'As cinco janelas, os pedidos, a frase que três delas repetem, a chamada da capa e o carro que sobra são criação do SCPVerse. Deixamos de fora as pessoas reais do original.'),
  next: { id: '2662', name: x('A God Who Would Rather Be Left Alone', 'O Deus que Quer Sossego'), why: x('This one never asked anybody to look at him.', 'Esse nunca pediu que olhassem para ele.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const day = (i: number) => `<p class="n-day">${t(DAYS[i])}</p>`
    const book = `<div class="n-book"><h1>${t(T.title)}</h1><p>${t(T.cover)}</p><b>SCP-1425</b></div>`
    const rest = [5, 6].map((d) => `<section class="n-rest">${day(d)}</section>`).join('')
    return `<div class="n-sky" style='--stars:${sky()}'>
      ${WISH.map((w, i) => night(i, w.map(t), day(i % 5), i ? '' : book) + (i === 4 ? rest : '')).join('')}
      <section class="n-after">
        <div class="n-cal">${month(DAYS.map((d) => d[L].slice(0, 3)))}<div class="n-blank"><p>${t(T.notice)}</p><p>${t(T.who)}</p><p class="n-car">${t(T.car)}</p></div></div>
        <div class="n-bar">${p.bar}</div>
        <div class="n-foot">${p.next}<div><p>${p.credit}</p><p>${p.ours}</p><p class="n-li">${p.source}${p.licence}</p></div></div>
      </section>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // the windows of a night light up one after the other when the street comes into view, once
    const eye = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.remove('is-dim')
      eye.unobserve(e.target)
    }), { rootMargin: '0px 0px -22% 0px' })
    root.querySelectorAll<HTMLElement>('.n-night').forEach((n, i) => { if (i) { n.classList.add('is-dim'); eye.observe(n) } })
    onEnd(() => eye.disconnect())
  },
  scene: () => {
    const dark = loop('noite', 0.14)
    return { nodes: [], end: () => dark.stop(1.2) }
  },
})
