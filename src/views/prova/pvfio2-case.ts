// The red string (#/board): what a record is, and the investigation that ends at SCP-085. In each record one name is missing, and
// three cards are offered for it. The facts are those of pvfio-cases-a.ts, checked in the files; what would have happened with
// the wrong card is ours, from what the file of that card says about it.
import { x, type Text } from './pvfio-types'

export interface Hole {
  from: string
  to: string
  src: string
  /** The question above the record. */
  q: Text
  /** The whole record, with {?} where the name was. */
  a: Text
  /** The words of the record that point to the card (exact piece of `a`), and the words of the card that answer (exact piece of its line). */
  key: Text
  has: Text
  /** What the string ties, written on its label. */
  tie: Text
  /** What the file says next. */
  b: Text
  /** If it had been that other card. */
  no: Record<string, Text>
}

export const CASSY: Hole[] = [
  {
    from: '131', to: '173', src: 'scp-131',
    q: x('Who was in that room?', 'Quem estava naquela sala?'),
    a: x('The two of them rolled into the room ahead of the cleaner and stared at {?} without a blink. While they watched, the cleaning went on in peace.', 'Os dois entraram na sala antes do faxineiro e encararam o {?} sem piscar. Enquanto eles olhavam, a limpeza foi feita em paz.'),
    key: x('While they watched', 'Enquanto eles olhavam'), has: x('not while somebody looks at it', 'fica parada enquanto olham para ela'),
    tie: x('still while it is watched', 'parada enquanto é vista'),
    b: x('The statue only moves when nobody is looking, and those two never blink. Since then there has been talk of making them its guards.', 'A estátua só se mexe quando ninguém olha, e aqueles dois nunca piscam. Desde então se fala em pôr a dupla de guarda.'),
    no: {
      '096': x('Staring at SCP-096? Whoever sees that face is hunted to the end. The cleaner would have lost both helpers before the mop was wet.', 'Encarar o SCP-096? Quem vê aquele rosto é caçado até o fim. O faxineiro ficaria sem ajudantes antes de molhar o pano.'),
      999: x('SCP-999 would have come out to hug all three. The cleaning would have ended in a tickle fight, with orange slime on the floor.', 'O SCP-999 sairia para abraçar os três. A limpeza acabaria em guerra de cócegas, com gosma laranja no chão.'),
    },
  },
  {
    from: '173', to: '682', src: 'experiment-log-t-98816-oc108-682',
    q: x('Who was locked in with the statue?', 'Quem foi trancado com a estátua?'),
    a: x('They locked the statue in with {?}, who backed against the wall and stared at it for six hours. Marksmen shot out its eyes. It healed and grew new ones.', 'Trancaram a estátua com o {?}, que encostou na parede e a encarou por seis horas. Atiradores furaram os olhos dele. Ele sarou e criou olhos novos.'),
    key: x('It healed and grew new ones', 'Ele sarou e criou olhos novos'), has: x('It heals, and its body changes', 'Sara de tudo e muda de corpo'),
    tie: x('heals and changes', 'sara e muda de corpo'),
    b: x('With its new eyes it stared at the statue for twelve more hours, until they let it out of there.', 'Com os olhos novos, encarou a estátua por mais doze horas, até o tirarem de lá.'),
    no: {
      '049': x('SCP-049 would not keep still for six hours. The doctor would lean in to examine the statue, and blink only once.', 'O SCP-049 não ficaria seis horas parado. Ia examinar a estátua bem de perto, e piscar uma vez só.'),
      914: x('SCP-914 is a room full of clockwork. It has no eyes to shoot, and standing still for six hours is what it does every day.', 'O SCP-914 é uma sala cheia de engrenagens. Não tem olhos para furar, e ficar seis horas parado é o que ele faz todo dia.'),
    },
  },
  {
    from: '682', to: '999', src: 'scp-999',
    q: x('Who came to visit the reptile?', 'Quem foi visitar o réptil?'),
    a: x('They let {?} into the cage of the reptile, which called it disgusting and stamped it flat. Soon the reptile was belly up, roaring with laughter, shouting for the tickling to stop.', 'Soltaram o {?} na jaula do réptil, que o achou nojento e pisou em cima. Logo depois o réptil estava de barriga para cima, gargalhando e gritando que parasse com as cócegas.'),
    key: x('shouting for the tickling to stop', 'gritando que parasse com as cócegas'), has: x('It loves to tickle people', 'Adora fazer cócegas'),
    tie: x('tickles everybody', 'faz cócegas em todos'),
    b: x('When they took it out, the reptile broke loose laughing, and its laughter knocked people down. Many died. SCP-999 still wants to play with it.', 'Quando o tiraram dali, o réptil fugiu rindo, e a risada derrubava quem estava perto. Muita gente morreu. O SCP-999 ainda quer brincar com ele.'),
    no: {
      447: x('SCP-447 is slime too, but all it does is ooze. The best joke in it would have been the reptile slipping.', 'O SCP-447 também é gosma, mas só escorre. O máximo de graça seria ver o réptil escorregar.'),
      1370: x('SCP-1370 would have marched in promising to destroy the reptile. That might even get a laugh, but the little robot would not come out in one piece.', 'O SCP-1370 entraria prometendo acabar com o réptil. Podia até render uma risada, só que o robozinho não sairia inteiro.'),
    },
  },
  {
    from: '999', to: '914', src: 'experiment-log-914',
    q: x('Where did they put the slime?', 'Onde puseram a gosma?'),
    a: x('It gave five bottles of its own slime, and each one went through {?}. One came out as gas, one as candy, and the last came out blue, alive and angry.', 'Ele deu cinco frascos da própria gosma, e cada um passou pelo {?}. Um saiu gás, outro saiu bala, e o último saiu azul, vivo e bravo.'),
    key: x('One came out as gas, one as candy', 'Um saiu gás, outro saiu bala'), has: x('What goes in one door comes out changed', 'O que entra por uma porta sai mudado'),
    tie: x('goes in and comes out changed', 'entra e sai mudado'),
    b: x('SCP-999 met the blue one and dissolved it. It is the only time anybody saw it attack something.', 'O SCP-999 conheceu o azul e o dissolveu. Foi a única vez que o viram atacar alguma coisa.'),
    no: {
      294: x('SCP-294 only takes coins. Five bottles later somebody would still be looking for the slot where the slime goes.', 'O SCP-294 só aceita moeda. Cinco frascos depois, alguém ainda estaria procurando a fenda da gosma.'),
      107: x('SCP-107 would take the slime, and then it would rain slime. Good fun, until somebody asked who was going to mop up.', 'O SCP-107 receberia a gosma, e em seguida choveria gosma. Divertido, até alguém perguntar quem ia limpar.'),
    },
  },
  {
    from: '914', to: '085', src: 'scp-085',
    q: x('Who came out of the machine?', 'Quem saiu da máquina?'),
    a: x('A pen that draws by itself made a young woman in a summer dress, with the name Cassandra under her. They put the sheet into the machine. What came out, walking and answering, was {?}.', 'Uma caneta que desenha sozinha fez uma moça de vestido de verão, com o nome Cassandra embaixo. Puseram a folha na máquina. Quem saiu de lá, andando e respondendo, foi a {?}.'),
    key: x('made a young woman in a summer dress', 'fez uma moça de vestido de verão'), has: x('A young woman drawn with a pen', 'Moça desenhada a caneta'),
    tie: x('drawn, and alive', 'desenhada, e viva'),
    b: x('She would rather be called Cassy. It was her file that somebody tore off the board.', 'Ela prefere ser chamada de Cassy. Foi a ficha dela que arrancaram do quadro.'),
    no: {
      '067': x('SCP-067 is the pen that made the drawing. Pens do not walk. If this one did, it would go straight back to sign the sheet.', 'O SCP-067 é a caneta que fez o desenho. Caneta não anda. Se esta andasse, voltaria para assinar a folha.'),
      1048: x('SCP-1048 is a teddy bear, and it does love drawing. In a summer dress it would be the worst portrait of a young woman ever made.', 'O SCP-1048 é um ursinho, e adora desenhar. De vestido de verão, seria o pior retrato de uma moça já feito.'),
    },
  },
]
