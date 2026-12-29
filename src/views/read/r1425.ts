// SCP-1425 to read: ten nights over the same street. Five windows, each with its own light, frame, lettering and wish, and one
// star that all of them look at. The book makes the wishes alike, and the page does it to them: first the words, then the letters,
// the frame and the light (never colour alone), until three windows are one. Two escape: one read out of order, one gave the book back
// on the Monday of the notice, which is when the file has it. Nobody tells this. The tenth night has no star, and nothing explains it.
// Then the same nights from outside: the record of the file, day by day, on a calendar somebody rubbed out. The ten nights are days 8 to
// 12 and 15 to 19, so each has there the star it had above. Day 21 is blank, and only Erlenmeyer, in the file's own letter, says why.
// Violence is one sober sentence, never a scene. One broadcast is told, the last one, without blood (the owner, 29/12/2026). Left out: every real person and the words and titles of the
// book (what a chapter says is told in ours). The church is invented and never wins; whoever reads the book falls ill, never "mad".
// No month or date: the file's do not match its weekdays. The equal sentence, the forgetting and the blank Sunday are for the end.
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
    x('I want a new roof. My neighbour is past the middle, and has begun to want what the book wants.', 'Eu quero um telhado novo. Minha vizinha já passou da metade, e começou a querer o que o livro quer.'),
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
    x('I read it out of order, and the book does not work.', 'Li fora de ordem, e o livro não funciona.'),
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
  cover: x('Self-help, 2005. It grants what you wish for and, little by little, changes what you wish for.', 'Autoajuda, 2005. Realiza o que você deseja e, aos poucos, muda o que você deseja.'),
  out: x('What was going on outside', 'O que acontecia lá fora'),
  outP: x('The ten nights at the windows begin on day 8. Each one has its star here.', 'As dez noites das janelas começam no dia 8. Cada uma tem aqui a sua estrela.'),
  day: x('Day', 'Dia'),
  blank: x('Nothing is written on this day.', 'Neste dia não há nada escrito.'),
  gone: x('All of this was erased from people’s memory and from the records: the book, the illness, the three weeks.', 'Tudo isto foi apagado da memória das pessoas e dos registros: o livro, a doença, as três semanas.'),
  car: x('There is a red car in the garage. Nobody remembers buying it.', 'Tem um carro vermelho na garagem. Ninguém lembra da compra.'),
  two: x('Two books are left, both held by the Foundation. One is behind two locks. The other is in a place only the council knows. Newspapers and television are still watched, and any copy that turns up is destroyed.', 'Sobraram dois livros, guardados pela Fundação. Um está atrás de duas trancas. O outro, num lugar que só o conselho conhece. Jornais e TV continuam vigiados, e todo exemplar que aparece é destruído.'),
}
/** What the chapter of that night says, told in our words, under the name of the day. By night: 0 is the first Monday. */
const CHAPTER: Record<number, Text> = {
  1: x('Tonight’s chapter says the emptiness in your chest is good, because your wish fits in it. It warns that nothing in the book is a figure of speech.', 'O capítulo de hoje diz que o vazio no peito é bom, porque nele cabe o seu desejo. E avisa que nada no livro é modo de dizer.'),
  5: x('Tonight’s chapter promises the Fifth World: you do not have to change, because the whole world will twist until it fits you.', 'O capítulo de hoje promete o Quinto Mundo: você não precisa mudar, porque o mundo inteiro vai se torcer até servir em você.'),
  8: x('Tonight’s chapter says mirrors are meant for others, and asks for an hour a day in the dark. Whoever feels a soul growing inside must go out and walk after the smoke.', 'O capítulo de hoje diz que espelho é para os outros e pede uma hora por dia no escuro. Quem sentir que está ganhando uma alma deve sair de casa e ir atrás da fumaça.'),
  9: x('The last chapter says there is no waking up. The rest is in a language nobody understands.', 'O último capítulo diz que não há como acordar. O resto está numa língua que ninguém entende.'),
}
const REST = [x('The book says to drop everything for two days, and not even to think about it.', 'O livro manda largar tudo por dois dias, e nem pensar nele.'), x('For these two days, it says, your will is being used.', 'Nesses dois dias, ele diz, a sua vontade está sendo usada.')]
/** The record of the file, by day. A day that is not here has nothing in the file; day 21 is told in the letter. */
const LOG: Record<number, Text> = {
  1: x('The book reaches the shops in the United States and the British Isles. It was written and published by the Fifth Church, a cult made up mostly of famous people, which had already passed a first batch to family and friends. The back cover boasts of four countries and hundreds of languages.', 'O livro chega às lojas dos Estados Unidos e das ilhas britânicas. Quem escreveu e publicou foi a Quinta Igreja, um culto feito quase só de gente famosa, que já tinha passado uma primeira leva a parentes e amigos. A contracapa se gaba de quatro países e centenas de línguas.'),
  8: x('A TV host gives her whole programme to the book. Sales grow to more than fifty times what they were. With the famous members of the Church praising it, it is the country’s best-seller within two weeks.', 'Uma apresentadora de TV dedica o programa inteiro ao livro. As vendas passam de cinquenta vezes o que eram. Com os famosos da Igreja recomendando, ele vira o mais vendido do país em duas semanas.'),
  12: x('In Ojai, California, a father, a mother and their grown daughter speak in the street in a language nobody understands. They attack a passer-by who comes near, to force them to repeat it.', 'Em Ojai, na Califórnia, pai, mãe e filha adulta falam na rua uma língua que ninguém entende. Atacam quem chega perto, para obrigar a pessoa a repetir.'),
  13: x('The Foundation finds the book in the family’s home. It has been on sale for almost two weeks, and not one newspaper or channel has reviewed it. On the internet, 80% of the reviews were deleted. Whoever reads it cannot talk about what it says.', 'A Fundação acha o livro na casa da família. Ele está à venda há quase duas semanas, e nenhum jornal ou canal fez resenha. Na internet, 80% das críticas foram apagadas. Quem lê não consegue falar do que ele diz.'),
  14: x('They do the sums. The book grants about 80% of the wishes, with no effort at all. Out of every ten who read it to the end, six fall ill. Whoever bought it on the day of the programme finishes next Friday, and that is when it will be worst.', 'Fazem as contas. O livro realiza uns 80% dos pedidos, sem esforço nenhum. De cada dez que leem até o fim, seis adoecem. Quem comprou no dia do programa acaba na próxima sexta, e é aí que vai ser pior.'),
  15: x('Protocol Ophiuchus begins. The Foundation takes over the publisher, which was a front for the Church, and three printing works, which resist with weapons. The newspaper says chapter eleven was left out and ten came out wrong: return the book and get a 25 dollar voucher. There are only ten chapters.', 'Começa o Protocolo Ophiuchus. A Fundação toma a editora, que era fachada da Igreja, e três gráficas, que resistem armadas. O jornal diz que faltou o capítulo onze e o dez saiu errado: devolva o livro e ganhe um vale de 25 dólares. Só há dez capítulos.'),
  16: x('Dozens of cases in the street. The press names the illness after the town, Ojai syndrome, without knowing the cause. The drug that erases memory cures it.', 'Dezenas de casos na rua. A imprensa dá à doença o nome da cidade, síndrome de Ojai, sem saber a causa. O remédio que apaga memória cura.'),
  17: x('The Foundation burns some 200,000 books. It also spreads the story that they are poisoned. All this week, well-known people talk nonsense live on TV, and the Foundation cuts them off.', 'A Fundação queima uns 200 mil livros. Também espalha que estão envenenados. Durante toda a semana, gente conhecida diz coisas sem sentido ao vivo na TV, e a Fundação corta o sinal.'),
  18: x('Whoever still has the book will not hand it over. Agents go from door to door in protective suits. Between today and tomorrow, thirteen readers who resist are killed.', 'Quem ainda tem o livro não quer entregar. Agentes vão de porta em porta, com roupa de proteção. Entre hoje e amanhã, treze leitores que resistem são mortos.'),
  19: x('The worst day. People walk the streets after a smoke, as the book told them to. Some 700 are treated: 400 in the United States and 300 in Britain, where it all seemed settled. The host from day 8 goes on air alone, in a dark studio, holding a candle and talking to someone nobody can see. Twenty minutes in, a gloved hand pulls her out of frame. Six minutes later the Foundation gets there, and the studio is empty.', 'O pior dia. Gente anda pela rua atrás de uma fumaça, como o livro mandava. Uns 700 são tratados: 400 nos Estados Unidos e 300 na Grã-Bretanha, onde parecia tudo resolvido. A apresentadora do dia 8 entra no ar sozinha, num estúdio escuro, com uma vela na mão, falando com alguém que ninguém vê. Aos vinte minutos, uma mão de luva a puxa para fora da imagem. A Fundação chega seis minutos depois, e o estúdio está vazio.'),
  20: x('The end, according to the report. Another 200 are cured over the following week. Twenty-four celebrities apologise for what they did, and none of them remembers any of it.', 'O fim, segundo o relatório. Mais 200 são curados na semana seguinte. Vinte e quatro famosos pedem desculpa pelo que fizeram, e nenhum se lembra de nada.'),
}
/** The letter that closes the file. Erlenmeyer counts to five; the file does not say whether this is a man or a woman. */
const LETTER = {
  who: x('One year later, J. Erlenmeyer, who runs one of the Foundation’s departments, the EID, writes to those who are only now hearing about the case.', 'Um ano depois, J. Erlenmeyer, que dirige um setor da Fundação, a EID, escreve para quem só agora fica sabendo do caso.'),
  open: x('They say the Foundation can do anything and is ready for anything. The truth is that we got lucky.', 'Dizem que a Fundação pode tudo e está pronta para tudo. A verdade é que tivemos sorte.'),
  five: [
    x('It was much worse than it looked. One book like this out there is a leak. A million of them nearly swapped our world for another.', 'Era muito pior do que parecia. Um livro desses solto por aí é um vazamento. Um milhão deles quase trocou o nosso mundo por outro.'),
    x('On Sunday, day 21, with everything officially over, London was unrecognisable for 45 minutes, in the middle of a parade. Nobody remembers. An old camera recorded it, and we have the tape.', 'No domingo, dia 21, já com tudo oficialmente encerrado, Londres ficou irreconhecível por 45 minutos, no meio de um desfile. Ninguém lembra. Uma câmera velha gravou, e nós temos a fita.'),
    x('The Church itself helped us to hide it, to protect itself. It did half the job.', 'A própria Igreja nos ajudou a esconder, para se proteger. Fez metade do serviço.'),
    x('It was not enough. We used another SCP, kept for the very last resort, and we are still dealing with the consequences. I have no regrets.', 'Não bastou. Usamos outro SCP, guardado para o último caso, e ainda lidamos com as consequências. Não me arrependo.'),
    x('We were betrayed. The Church had people inside our bases in England, for a year or more.', 'Fomos traídos. Havia gente da Igreja dentro das nossas bases na Inglaterra, por um ano ou mais.'),
  ],
  end: x('Those at the top say we got them all out. I do not believe it. If you smell a lie, or smoke, tell me. And if you are one of them, congratulations: it worked.', 'A chefia diz que tiramos todos. Eu não acredito. Se você sentir cheiro de mentira, ou de fumaça, me avise. E, se você é um deles, parabéns: deu certo.'),
}

export const view = () => readPage({
  id: '1425',
  name: x('Star Signals', 'Sinais das Estrelas'),
  hook: x('A self-help book that really grants wishes, and little by little changes what the reader wishes for. Follow five windows for ten nights, and then see what was going on outside.', 'Um livro de autoajuda que realiza desejos de verdade e, aos poucos, muda o que o leitor deseja. Siga cinco janelas por dez noites e depois veja o que acontecia do lado de fora.'),
  author: 'Silberescher',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('It was a bestseller in the United States and reached England. With many readers at once, the world itself starts to change.', 'Foi campeão de vendas nos Estados Unidos e chegou à Inglaterra. Com muitos leitores ao mesmo tempo, o próprio mundo começa a mudar.'),
      risk: x('Whoever reads to the end may get the wish and start wanting what the book wants. There is a treatment.', 'Quem lê até o fim pode ganhar o que pediu e passar a querer o que o livro quer. Há tratamento.'),
    },
  },
  ours: x('The five windows, their wishes, the sentence three of them share, the words on the cover, the last night with no star and the car that stays are SCPVerse creations. The file only says that the tenth chapter is an exception. The chapters, the calendar and the letter sum up the file in our words. We left out the real people in the original.', 'As cinco janelas, os pedidos, a frase que três delas repetem, a chamada da capa, a última noite sem estrela e o carro que sobra são criação do SCPVerse. A ficha só diz que o décimo capítulo é uma exceção. Os capítulos, o calendário e a carta resumem a ficha com as nossas palavras. Deixamos de fora as pessoas reais do original.'),
  left: [
    x('The TV broadcasts the Foundation cut off, word for word. They are the most violent part of the file.', 'As transmissões de TV que a Fundação cortou, palavra por palavra. São a parte mais violenta da ficha.'),
    x('Passages from the book, with the ritual of each night.', 'Trechos do livro, com o ritual de cada noite.'),
    x('The polished green stone the members of the Church wear round the neck or the wrist.', 'A pedra verde polida que os membros da Igreja usam no pescoço ou no pulso.'),
    x('The password that Erlenmeyer leaves at the end of the letter and does not explain.', 'A senha que Erlenmeyer deixa no fim da carta e não explica.'),
  ],
  kin: [
    { id: '1982', name: x('First Southern Fifthist', 'Primeiro Quintista do Sul'), why: x('Another church of the same group. A reverend invites celebrities in, and none has come back.', 'Outra igreja do mesmo grupo. Um reverendo convida famosos a entrar, e nenhum voltou.') },
    { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('Another book that changes the world outside its pages.', 'Outro livro que muda o mundo do lado de fora das páginas.') },
  ],
  next: { id: '2662', name: x('A God Who Would Rather Be Left Alone', 'O Deus que Quer Sossego'), why: x('This one never asked anybody to look at him.', 'Esse nunca pediu que olhassem para ele.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const day = (i: number, k = -1) => `<p class="n-day">${t(DAYS[i])}</p>${CHAPTER[k] ? `<p class="n-chap">${t(CHAPTER[k])}</p>` : ''}`
    const book = `<div class="n-book"><h1>${t(T.title)}</h1><p>${t(T.cover)}</p><b>SCP-1425</b></div>`
    const rest = [5, 6].map((d) => `<section class="n-rest">${day(d)}<p>${t(REST[d - 5])}</p></section>`).join('')
    return `<div class="n-sky" style='--stars:${sky()}'>
      ${WISH.map((w, i) => night(i, w.map(t), day(i % 5, i), i ? '' : book) + (i === 4 ? rest : '')).join('')}
      <section class="n-after">
        <h2>${t(T.out)}</h2><p class="n-outp">${t(T.outP)}</p>
        <div class="n-cal">${month(DAYS.map((d) => d[L]), t(T.day), Array.from({ length: 21 }, (_, d) => (LOG[d + 1] ? t(LOG[d + 1]) : '')), t(T.blank))}</div>
        <p class="n-gone">${t(T.gone)}</p><p class="n-car">${t(T.car)}</p>
        <p class="n-who">${t(LETTER.who)}</p>
        <div class="n-let"><p>${t(LETTER.open)}</p><ol>${LETTER.five.map((q) => `<li>${t(q)}</li>`).join('')}</ol><p>${t(LETTER.end)}</p><p class="n-sign">J. Erlenmeyer</p></div>
        <p class="n-two">${t(T.two)}</p>
        <div class="n-bar">${p.bar}</div>
        ${p.left}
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
