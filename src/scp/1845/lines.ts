// SCP-1845: every word on the page. The requests and their answers are the ones in the file; the sentences are ours.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Ask = 'beans' | 'ice' | 'plant' | 'tree' | 'life' | 'manger' | 'crown' | 'plow' | 'stone' | 'tractor' | 'meet' | 'letter'
export type Gift = 'wool' | 'fruit' | 'wood'
/** What he wants, one wall after another. In each of them the order is up to whoever plays. */
export const GROUPS: Ask[][] = [['beans', 'ice', 'plant'], ['tree', 'life', 'manger'], ['crown', 'plow', 'stone', 'tractor'], ['meet'], ['letter']]
export const GRANTED: Ask[] = ['ice', 'tree', 'manger', 'letter']
export const GIFTS: Gift[] = ['wool', 'fruit', 'wood']

export const HERE: Text[] = [
  x('You ask in the name of a fox who says he is king. The drawings on the wall are what he wants. Take one to the keyboard: he types the request, and the answer comes on the screen.', 'Você pede em nome de uma raposa que se diz rei. Os desenhos da parede são o que ela quer. Leve um até o teclado: ela digita o pedido, e a resposta aparece na tela.'),
  x('Drag a drawing, or just tap it. On a keyboard, the arrows choose and Enter takes it.', 'Arraste um desenho, ou só toque nele. No teclado, as setas escolhem e o Enter leva.'),
  x('There is no wrong choice. Being refused is part of the story, and if you stop, the fox goes on asking by himself.', 'Não existe escolha errada. Ouvir um não faz parte da história, e, se você parar, a raposa continua pedindo sozinha.'),
]

export const T = {
  stage: x('A closed forest, a fox at a keyboard, and drawings on a wall', 'Uma floresta fechada, uma raposa diante de um teclado e desenhos numa parede'),
  h: x('The king requests', 'O rei pede'),
  sign: x('Eugenio II, King of the Forest', 'Eugênio II, Rei da Floresta'),
  yes: x('Granted.', 'Concedido.'), no: x('Denied.', 'Negado.'),
  yesLetter: x('Granted. It may be sent.', 'Concedido. Pode ser enviada.'),
  wall: x('Drawings of what the king wants', 'Desenhos do que o rei quer'),
  lamps: x('Light the Christmas tree', 'Acender a árvore de Natal'),
  open: x('Go to the door of the habitat', 'Ir até a porta do viveiro'),
  again: x('Ask for everything again', 'Pedir tudo de novo'),
  types: x('keys clicking', 'teclas batendo'),
}

/** On the wall, under each drawing. */
export const LABEL: Record<Ask, Text> = {
  beans: x('Dried coffee beans', 'Café seco em grão'), ice: x('Coffee ice cream', 'Sorvete de café'), plant: x('Fresh coffee, for planting', 'Café fresco, para plantar'),
  tree: x('Christmas tree', 'Árvore de Natal'), life: x('Life-size Nativity scene', 'Presépio em tamanho real'), manger: x('Manger and costumes', 'Manjedoura e fantasias'),
  crown: x('Jeweled crown', 'Coroa de joias'), plow: x('Plow', 'Arado'), stone: x('Huge stone for a throne', 'Pedra enorme para um trono'), tractor: x('Tractor', 'Trator'),
  meet: x('A talk with who is in charge', 'Conversa com quem manda'), letter: x('A letter', 'Uma carta'),
}
/** What he types. */
export const SAYS: Record<Ask, Text> = {
  beans: x('We desire coffee, dried, in the bean.', 'Desejamos café seco, em grão.'),
  ice: x('We desire coffee ice cream.', 'Desejamos sorvete de café.'),
  plant: x('We desire fresh coffee beans, that We may plant them.', 'Desejamos grãos de café frescos, para plantar.'),
  tree: x('We desire a Christmas tree.', 'Desejamos uma árvore de Natal.'),
  life: x('We desire a Nativity scene as large as life.', 'Desejamos um presépio em tamanho real.'),
  manger: x('We desire a manger, and costumes for a living Nativity.', 'Desejamos uma manjedoura e fantasias, para um presépio vivo.'),
  crown: x('We desire a crown of jewels.', 'Desejamos uma coroa de joias.'),
  plow: x('We desire a plow.', 'Desejamos um arado.'),
  stone: x('We desire a very large stone, to carve Our throne in it.', 'Desejamos uma pedra enorme, para esculpir nela o Nosso trono.'),
  tractor: x('We desire a tractor.', 'Desejamos um trator.'),
  meet: x('We request an audience with the most serene and glorious Holy Roman Emperor.', 'Pedimos audiência com o sereníssimo e glorioso Sacro Imperador Romano.'),
  letter: x('We ask that Our letter be sent to him.', 'Pedimos que a Nossa carta seja enviada a ele.'),
}

/** Beside the scene: what is happening (t), and what a hand can do now (d). */
export const TELL: Record<'coffee' | 'court' | 'feast' | 'light' | 'lit' | 'realm' | 'alone' | 'none' | 'meet' | 'who' | 'letter' | 'write' | 'sent', { t: Text; d?: Text }> = {
  coffee: { t: x('This fox says he is a king and a prisoner of war. Locked in with his court of animals, he asks for things on the keyboard.', 'Esta raposa diz que é rei e prisioneira de guerra. Presa com a sua corte de bichos, ela pede coisas pelo teclado.'), d: x('Take a drawing to the keyboard.', 'Leve um desenho até o teclado.') },
  court: { t: x('In this court the tiger is a serf, and carries. The duck is a noble, and sees that it is done.', 'Nesta corte, o tigre é servo e carrega. O pato é nobre e supervisiona.') },
  feast: { t: x('The king says he is Catholic and keeps the holy days. The next requests are for Christmas.', 'O rei se diz católico e guarda os dias santos. Os próximos pedidos são para o Natal.'), d: x('Take another drawing to him.', 'Leve outro desenho até ele.') },
  light: { t: x('The tree came in.', 'A árvore entrou.'), d: x('Pass your hand over it to light it.', 'Passe a mão por ela para acender as luzes.') },
  lit: { t: x('The clearing is quiet.', 'A clareira fica quieta.') },
  realm: { t: x('Now, what his kingdom is missing.', 'Agora, o que falta ao reino dele.'), d: x('Take one more to the keyboard.', 'Leve mais um ao teclado.') },
  alone: { t: x('He asks for the others by himself.', 'Os outros, ele mesmo pede.') },
  none: { t: x('None of it came into the forest.', 'Nada disso entrou na floresta.') },
  meet: { t: x('Next, the king wants to talk to whoever is in charge.', 'Depois, o rei quer falar com quem manda.'), d: x('Take the drawing to him.', 'Leve o desenho até ele.') },
  who: { t: x('That is his name for one of the heads of the organisation that holds him.', 'É assim que ele chama um dos chefes da organização que o prendeu.') },
  letter: { t: x('One drawing is left on the wall.', 'Resta um desenho na parede.'), d: x('Take the letter to the king.', 'Leve a carta até o rei.') },
  write: { t: x('The king dictates, and the raccoon writes in Latin. Only those two have been seen to understand writing.', 'O rei dita, e o guaxinim escreve em latim. Só os dois foram vistos entendendo escrita.'), d: x('Put on the sheet what the king promises.', 'Ponha na folha o que o rei promete.') },
  sent: { t: x('The letter has gone out. In it, the king asks for his freedom.', 'A carta saiu. Nela, o rei pede a liberdade.') },
}
/** The last line, outside the king's screen. It is written into the page only when its moment comes. */
export const LAST = x('Whoever got the letter chose to do nothing.', 'Quem recebeu a carta escolheu não fazer nada.')

export const SHEET = {
  gives: x('The king promises', 'O rei promete'), loyal: x('loyalty, as a vassal', 'lealdade de vassalo'),
  asks: x('In return, he asks for', 'Em troca, pede'), free: x('freedom', 'a liberdade'),
  help: x('military help against Duke Baxter, the deer who, he says, rose against him', 'ajuda militar contra o Duque Baxter, o cervo que, diz ele, se revoltou'),
}
export const GIFT: Record<Gift, Text> = { wool: x('wool', 'lã'), fruit: x('fresh-picked fruit', 'frutas colhidas na hora'), wood: x('things made of wood', 'peças de madeira') }

export const OURS = x(
  'In the game, these are ours: the exact words of the king, the ochre drawings of his requests, your hand choosing them, the answers on his screen, the order in which things are asked, his red cape and the red colour of the paint, which animals carry each thing, the bow of the tiger and the duck, the lights on the tree, that the raccoon wrote this sheet for the king, and the night that falls. In the reading part, ours are the person at the door, the suitcase, the searching, the things in it going in with the priest, and the pieces found lying outside the habitat. The file says there is an inspection before the priest’s visit, and not of what, or by whom. It gives no dates and no reasons for any answer.',
  'No jogo, são nossos: as palavras exatas do rei, os desenhos em ocre dos pedidos, a sua mão que os escolhe, as respostas na tela dele, a ordem em que as coisas são pedidas, a capa vermelha e a cor vermelha da tinta, que bichos trazem cada coisa, a reverência do tigre e do pato, as luzes da árvore, o guaxinim escrever esta folha do rei e a noite que cai. Na parte de ler, são nossos a pessoa da porta, a mala, a revista, as coisas entrarem junto com o padre e as peças achadas estarem fora do viveiro. A ficha diz que há uma inspeção antes da visita do padre, sem dizer do quê nem por quem. Ela não dá datas nem o motivo de nenhuma resposta.',
)
export const WARN = x('The article tells of a war with deaths, and of an execution.', 'O artigo conta uma guerra com mortes e uma execução.')

// ------------------------------------------------ the suitcase, at the door
export const BAG = {
  h: x('The priest’s suitcase', 'A mala do padre'),
  open: [
    x('Today the priest goes in, and his suitcase passes through me. Coffee ice cream may go. Coffee beans may not.', 'Hoje é dia de o padre entrar, e a mala dele passa por mim. O sorvete de café pode. Café em grão, não.'),
    x('Behind this door is a habitat closed on every side, with the climate of a North American rainforest. A fox who says he is king lives there with his court. He asked for a priest every week. He got one a month, for confession and Mass: a Foundation agent who is also a priest.', 'Atrás desta porta há um viveiro todo fechado, com o clima de uma floresta úmida da América do Norte. Ali mora uma raposa que se diz rei, com a sua corte. Ela pediu um padre por semana. Tem um por mês, para a confissão e a missa: um agente da Fundação que também é padre.'),
  ],
  rule: x('The director decides each request, one at a time. What counts is the thing itself, and how willing the fox is to cooperate.', 'O diretor decide cada pedido, um por vez. Contam a própria coisa e a boa vontade da raposa em cooperar.'),
  may: x('May go in', 'Pode entrar'), mayNot: x('May not', 'Não pode'), wait: x('No answer yet', 'Ainda sem resposta'),
  yes: [x('coffee ice cream', 'sorvete de café'), x('cinnamon, black pepper and cloves', 'canela, pimenta-do-reino e cravo'), x('a battery CD player, with sacred music', 'tocador de CD a pilha, com música sacra'), x('a Catholic Bible', 'uma Bíblia católica'), x('fresh fish, only during Lent', 'peixe fresco, só na Quaresma'), x('the manger, the costumes, the tree', 'a manjedoura, as fantasias, a árvore')],
  no: [x('coffee beans, fresh or dried', 'café em grão, fresco ou seco'), x('live fish for the pond', 'peixe vivo para o lago'), x('a television', 'televisão'), x('a tractor, a plow', 'trator, arado'), x('a jeweled crown, a stone for a throne', 'coroa de joias, pedra para um trono'), x('a church inside the habitat', 'uma igreja dentro do viveiro'), x('a vote in the next conclave', 'votar no próximo conclave')],
  maybe: x('a female fox of noble blood', 'uma raposa fêmea de sangue nobre'),

  books: x('The books', 'Os livros'),
  spines: [x('Goodnight Moon', 'Boa Noite, Lua'), x('The Prince', 'O Príncipe'), x('The Man in the Iron Mask', 'O Homem da Máscara de Ferro')],
  works: x('Shakespeare', 'Shakespeare'),
  moon: x('Goodnight Moon, for getting children to sleep, went in. The Prince, by Machiavelli, did not. Neither did The Man in the Iron Mask.', 'Boa Noite, Lua, de fazer criança dormir, entrou. O Príncipe, de Maquiavel, não. O Homem da Máscara de Ferro também não.'),
  plays: x('He asked for all of Shakespeare and got a shorter edition. These are missing:', 'Ele pediu Shakespeare completo e recebeu uma edição mais curta. Faltam nela:'),
  gone: [x('Hamlet', 'Hamlet'), x('Macbeth', 'Macbeth'), x('Julius Caesar', 'Júlio César'), x('Henry VI', 'Henrique VI'), x('Richard III', 'Ricardo III')],

  theses: x('Luther’s Ninety-Five Theses: granted. He destroyed the document in a public ceremony.', 'As 95 Teses de Lutero: concedidas. Ele destruiu o documento em uma cerimônia pública.'),

  sign: x('How he signs', 'Como ele assina'),
  title: [x('His Royal Highness,', 'Sua Alteza Real,'), x('Eugenio the Second,', 'Eugênio II,'), x('by the Grace of God,', 'pela Graça de Deus,'), x('King of the Forest,', 'Rei da Floresta,'), x('Lord of the Plains,', 'Senhor das Planícies,'), x('Duke of the Grand Fir and the Undergrowth,', 'Duque do Grande Abeto e do Mato Rasteiro,'), x('Count of the Swamp,', 'Conde do Pântano,'), x('Margrave of ██ ███████,', 'Margrave de ██ ███████,'), x('Warden of All the Streams and Rivers,', 'Guardião de Todos os Riachos e Rios,'), x('and Lord Protector of the Cities of Man,', 'e Lorde Protetor das Cidades dos Homens,'), x('Defender of the Faith', 'Defensor da Fé')],
  who: [
    x('Under the title is a male red fox, about three years old when he was caught. In the body he and the others are ordinary animals. Their intelligence is almost human.', 'Embaixo do título há uma raposa-vermelha macho, com uns três anos quando foi capturada. No corpo, ele e os outros são bichos comuns. A inteligência é quase a de uma pessoa.'),
    x('He cannot speak. He reads and understands English, French and Latin, modern and old, and likes best to write in Middle French, centuries old. A keyboard and a screen stand near his den so that authorised staff can talk with him. He is the only one of them ever seen using it. He always writes “we”, as kings did.', 'Ele não fala. Lê e entende inglês, francês e latim, de hoje e antigos, e prefere escrever em francês médio, de séculos atrás. Perto da toca há um teclado e uma tela, para agentes autorizados conversarem com ele. Só ele, de todo o grupo, foi visto usando o teclado. Escreve sempre “nós”, como os reis.'),
    x('He says he and his people are Catholic. He prays before eating, keeps the holy days, and orders punishment for those he finds lacking in devotion.', 'Diz que ele e os seus são católicos. Reza antes de comer, guarda os dias santos e manda castigar quem acha pouco devoto.'),
    x('Nobody knows where the intelligence, the government and his learning came from. When we ask, he does not answer. He writes about his bloodline, which he says goes back to Time Immemorial, and about the divine right of kings.', 'Ninguém sabe de onde vieram a inteligência, o governo e o que ele sabe. Quando perguntamos, ele não responde. Escreve sobre a sua linhagem, que diz vir de Tempos Imemoriais, e sobre o direito divino dos reis.'),
  ],

  tray: x('What came out of there', 'O que saiu de lá'),
  trayP: x('Twice a month, and whenever something looks odd, the habitat is inspected. They make things out of what grows there and what they are given. The inspections have found a flute, drums, a small canoe, crosses carved in wood, rosary beads, a stone knife and even a small catapult. On this tray are three other finds.', 'Duas vezes por mês, e sempre que algo parece estranho, o viveiro é inspecionado. Eles fabricam coisas com o que nasce ali e com o que recebem. As inspeções já acharam flauta, tambores, uma canoa pequena, cruzes esculpidas em madeira, contas de rosário, uma faca de pedra e até uma catapulta pequena. Nesta bandeja estão outros três achados.'),
  cape: x('A woollen cape', 'Uma capa de lã'),
  capeP: [
    x('Their government copies the feudalism of medieval Europe. The serfs make the tools, gather the food and dig the earthworks. The nobles supervise them, and answer to the king. He makes knights of some and gives out titles, such as Duke of the Elm and Knight of the Thistle. The rest he calls serfs, or common folk.', 'O governo deles copia o feudalismo da Europa medieval. Os servos fazem as ferramentas, juntam a comida e cuidam das obras na terra. Os nobres supervisionam, e respondem ao rei. Ele faz de alguns cavaleiros e dá títulos, como Duque do Olmo e Cavaleiro do Cardo. Os outros ele chama de servos, ou de gente comum.'),
    x('Violence is severely punished. Two pigeons were killed in there. A muskrat was tried for it, found guilty and executed. There have been births too, and the young grow up as intelligent as their parents.', 'Violência é punida com rigor. Dois pombos foram mortos lá dentro. Um rato-almiscarado foi julgado por isso, condenado e executado. Também houve nascimentos, e os filhotes crescem tão inteligentes quanto os pais.'),
  ],
  nobles: x('Nobles', 'Nobres'), servants: x('Serfs', 'Servos'),
  nobleList: x('14 muskrats, 12 ducks, 6 bald eagles, 3 feral cats, 2 gray wolves, 2 deer, 2 crows', '14 ratos-almiscarados, 12 patos, 6 águias-americanas, 3 gatos ferais, 2 lobos-cinzentos, 2 cervos, 2 corvos'),
  servantList: x('26 pigeons, 16 cougars, 12 squirrels, 11 sheep, 8 black bears, 6 raccoons, 1 Bengal tiger', '26 pombos, 16 pumas, 12 esquilos, 11 ovelhas, 8 ursos-negros, 6 guaxinins, 1 tigre-de-bengala'),
  quill: x('A quill and ink', 'Pena e tinta'),
  quillP: x('A raccoon writes with these. He is a serf, and besides the king only he has been seen to understand writing. The king dictates, and he takes it down in Latin. When the staff tell him to write something, he refuses. With the nobles and the serfs, nobody on the staff has managed to talk directly.', 'Quem escreve com elas é um guaxinim. Ele é servo e, fora o rei, só ele foi visto entendendo escrita. O rei dita, e ele escreve em latim. Quando a equipe manda escrever alguma coisa, ele se recusa. Com os nobres e os servos, a equipe nunca conseguiu conversar direto.'),
  paint: x('Paint in several shades, of ochre and crushed insects', 'Tinta de ocre e insetos esmagados, em vários tons'),
  war: [
    x('The Foundation came because of reports of animals acting strangely and attacking people and other animals. The first team had to retreat. Raccoons, ducks, squirrels and cats had come at them with war paint on their faces.', 'A Fundação chegou por relatos de bichos agindo de um jeito estranho e atacando gente e outros bichos. A primeira equipe teve de recuar. Guaxinins, patos, esquilos e gatos tinham vindo para cima dela com pintura de guerra na cara.'),
    x('There were two armies of animals, one in red and one in black, at war across hundreds of square kilometres and moving into the areas of two cities. The fox commanded the red one.', 'Eram dois exércitos de bichos, um de vermelho e outro de preto, em guerra por centenas de quilômetros quadrados e entrando na região de duas cidades. A raposa comandava o vermelho.'),
    x('A task force went in with non-lethal weapons. There was a battle, and people from the team and animals died. Then the fox gave one loud cry. Both sides stopped and surrendered.', 'Uma força-tarefa entrou com armas não letais. Houve uma batalha, e morreram pessoas da equipe e bichos. Então a raposa soltou um grito alto. Os dois lados pararam e se renderam.'),
  ],
  red: x('What the king says', 'O que o rei conta'),
  redP: [
    x('He says he did not start the war. He was answering a revolt by a subject, a deer called Duke Baxter of the West Bay. By his account, Baxter made a false accusation of witchcraft, murdered the queen, took the prince and the other children, and turned nobles and peasants against the crown.', 'Ele diz que não começou a guerra. Respondia à revolta de um súdito, um cervo chamado Duque Baxter da Baía Oeste. Pelo que ele conta, Baxter fez uma acusação falsa de bruxaria, matou a rainha, levou o príncipe e os outros filhos e virou nobres e camponeses contra a coroa.'),
    x('He says Baxter is still free and gathering forces, and that he will defeat him once he gets out. We found no deer like the one he describes, among the living or the dead.', 'Ele diz que Baxter continua solto, juntando forças, e que vai vencê-lo quando sair daqui. Não achamos nenhum cervo como o que ele descreve, nem entre os vivos nem entre os mortos.'),
  ],

  pocket: x('What does not go in the suitcase', 'O que não vai na mala'),
  pocketShut: x('This pocket opens when the king has nothing left to ask for.', 'Este bolso se abre quando o rei não tiver mais nada a pedir.'),
  pocketP: [
    x('The king wrote to one of the heads of the Foundation. He offered loyalty, tribute in wool, fruit and woodwork, for his freedom and for help against Baxter. The letter was sent. Whoever got it chose to do nothing.', 'O rei escreveu a um dos chefes da Fundação. Ofereceu lealdade e tributo em lã, frutas e peças de madeira, pela liberdade e por ajuda contra Baxter. A carta foi enviada. Quem a recebeu escolheu não fazer nada.'),
    x('The group must never learn that SCP-1006 exists, or that there are other SCPs among mammals and birds. The rule does not say why.', 'O grupo não pode saber, de jeito nenhum, que existe o SCP-1006, nem que há outros SCPs entre os mamíferos e as aves. A regra não diz por quê.'),
    x('The king believes that he and his people are prisoners of war, and that his allies will soon pay the ransom or come for them. It is forbidden to take that idea away from him.', 'O rei acredita que ele e os seus são prisioneiros de guerra, e que os aliados logo vão pagar o resgate ou vir buscá-los. É proibido tirar dele essa ideia.'),
  ],
  shut: x('The suitcase is closed. The priest goes in.', 'A mala está fechada. O padre entra.'),

  bar: x('The class of the file', 'A classe da ficha'),
  left: x('What we left out', 'O que ficou de fora'),
  leftList: [
    x('Eleven other books he asked for, each with its answer.', 'Outros onze livros que ele pediu, cada um com a sua resposta.'),
    x('Two procedures the file names and does not explain: Escheat, for weapons, fire and escape plans, and Novel Disseisin, for an escape.', 'Dois procedimentos que a ficha cita e não explica: Escheat, para armas, fogo e planos de fuga, e Novel Disseisin, para uma fuga.'),
    x('The story told to the public, about a chemical spill, and the teams that still search the region for animals left behind.', 'A história contada ao público, de um vazamento químico, e as equipes que ainda procuram na região bichos que tenham ficado soltos.'),
  ],
  kin: x('Linked to this one', 'Ligados a este'),
  kinList: [
    ['1006', x('intelligent spiders', 'aranhas inteligentes'), x('They have a government of their own, with communist ideas. The king must never hear of them.', 'Têm governo próprio, de ideias comunistas. O rei nunca pode saber delas.')],
    ['1867', x('a gentleman', 'um cavalheiro'), x('A sea slug who is sure he is an English lord.', 'Uma lesma-do-mar que tem certeza de ser um lorde inglês.')],
    ['2662', x('another one who makes requests', 'outro que faz pedidos'), x('He asks for a newspaper and games, and stays because he wants to.', 'Pede jornal e jogos, e fica porque quer.')],
  ] as [string, Text, Text][],
}
