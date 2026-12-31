// SCP-343: everything anybody says or writes here. He never claims anything about himself on this page, and nobody else does it for him.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Say = 'hello' | 'again' | 'floor' | 'pencil' | 'hungry' | 'burger' | 'stay' | 'done' | 'half' | 'guard' | 'blank' | 'undone' | 'who' | 'send' | 'letter'
export const SAY: Record<Say, Text> = {
  hello: x('Good morning. Come to draw me? Then pull up a chair.', 'Bom dia. Veio me desenhar? Então puxe uma cadeira.'),
  again: x('You came back. I kept your chair where it was.', 'Você voltou. Deixei a sua cadeira no lugar.'),
  floor: x('That’s better. The floor in here was freezing.', 'Assim é melhor. O chão daqui era gelado.'),
  pencil: x('The lead in that pencil used to be a forest.', 'O grafite desse lápis já foi uma floresta.'),
  hungry: x('You haven’t had lunch. I’ll only be a moment.', 'Você não almoçou. É só um instante.'),
  burger: x('I got two. Yours is the one without onion.', 'Trouxe dois. O seu é o sem cebola.'),
  stay: x('No need to hurry. You’ll find there’s time.', 'Não precisa correr. Você vai ver que dá tempo.'),
  done: x('Let me see. Yes, that’s me. Come back any time.', 'Deixa eu ver. Sou eu mesmo. Volte sempre.'),
  half: x('You can finish it another day. I’m not going anywhere.', 'Você termina outro dia. Eu não vou a lugar nenhum.'),
  guard: x('Done already? You only just went in.', 'Já acabou? Você entrou agora mesmo.'),
  blank: x('A blank sheet? Go back in. He likes company.', 'Folha em branco? Volte lá. Ele gosta de companhia.'),
  undone: x('It isn’t finished. Go back in, he likes company.', 'Falta terminar. Volte lá, ele gosta de companhia.'),
  who: x('Who’s that? Look at mine, top left. That’s him.', 'Quem é esse? Olhe o meu, em cima à esquerda. Esse é ele.'),
  send: x('Send a friend in with a pad. I bet they come out with another man.', 'Mande um amigo entrar com o bloco. Aposto que ele sai com outro homem.'),
  letter: x('Found that at the back of a drawer. I asked the whole section, and it isn’t anybody’s handwriting.', 'Achei isso no fundo de uma gaveta. Perguntei no setor inteiro, e a letra não é de nenhum de nós.'),
}
export const HIS: Say[] = ['hello', 'again', 'floor', 'pencil', 'hungry', 'burger', 'stay', 'done', 'half']
export const T = {
  h: x('A portrait for the file', 'Um retrato para a ficha'),
  him: x('SCP-343', 'SCP-343'),
  guard: x('Nivaldo, guard', 'Nivaldo, guarda'),
  slip: x('From the archive: his file has no portrait. Draw the man you find in there.', 'Do arquivo: a ficha dele está sem retrato. Desenhe o homem que você encontrar lá dentro.'),
  take: x('Take the pad', 'Pegar o bloco'),
  enter: x('Go in', 'Entrar'),
  paper: x('Your drawing. Hold Space or an arrow key to draw.', 'O seu desenho. Segure Espaço ou uma seta para desenhar.'),
  rub: x('Move the pencil over the paper.', 'Passe o lápis no papel.'),
  leave: x('Leave the room', 'Sair do quarto'),
  knock: x('Knock on the wall', 'Bater na parede'),
  solid: x('It’s a wall. Not even a hollow one.', 'É parede. Nem oca é.'),
  bite: x('Your burger. Take a bite.', 'O seu hambúrguer. Dê uma mordida.'),
  board: x('The board outside his door', 'O mural do lado de fora'),
  pin: x('Pin it to the board', 'Prender no mural'),
  empty: x('Room for one more', 'Cabe mais um'),
  you: x('Yours', 'O seu'),
  back: x('Visit him again', 'Visitar de novo'),
  finish: x('Go back in', 'Voltar para o quarto'),
  read: x('Read the letter', 'Ler a carta'),
  gone: x('He walked into the wall.', 'Ele entrou na parede.'),
} satisfies Record<string, Text>
/** The five sheets, in the order of THEIRS: who drew it, and what they say about it. */
export const WHO: [Text, Text][] = [
  [x('Nivaldo', 'Nivaldo'), x('“That’s him to the life.”', '“É ele, sem tirar nem pôr.”')],
  [x('The kitchen', 'A cozinha'), x('“How did you all miss the moustache?”', '“Como é que vocês não viram o bigode?”')],
  [x('The infirmary', 'A enfermaria'), x('“His glasses sit crooked. I nearly fixed them.”', '“Os óculos ficam tortos. Quase arrumei.”')],
  [x('Maintenance', 'A manutenção'), x('“Bald, same as me.”', '“Careca, que nem eu.”')],
  [x('Dr. Beck', 'Dr. Beck'), x('“Three visits, three drawings, the same man each time.”', '“Três visitas, três desenhos, sempre o mesmo homem.”')],
]
export const LETTER = x('From tomorrow, whoever leaves this room will be questioned about why they came and what was said. My orders keep going missing, so I will take it up with him in person.', 'A partir de amanhã, quem sair deste quarto vai responder por que veio e o que conversou. As minhas ordens continuam sumindo, então vou tratar disso com ele em pessoa.')

export const HERE: Text[] = [
  x('Visit an old gentleman in his room and draw the man you see. Outside, compare your drawing with the others.', 'Visite um senhor no quarto dele e desenhe o homem que você vê. Do lado de fora, compare o seu desenho com os outros.'),
  x('Move the pencil over the paper, and the drawing comes out under it. You can leave whenever you want: the drawing goes with you as it is.', 'Passe o lápis pelo papel, e o desenho sai debaixo dele. Dá para ir embora quando quiser: o desenho vai com você do jeito que estiver.'),
  x('With the keyboard, Tab goes from one thing to the next, Enter uses it, and holding Space or an arrow key draws.', 'No teclado, Tab passa de uma coisa para outra, Enter usa, e segurar Espaço ou uma seta desenha.'),
]
export const ABOUT: Text[] = [
  x('A man who was seen vanishing from a street in Prague and turning up on a roof. He looks elderly, but each person who meets him describes different features. The staff nicknamed him “God”. He told Dr. Beck that he created the universe.', 'Um homem visto sumindo de uma rua de Praga e aparecendo em cima de um telhado. Parece idoso, mas cada pessoa que o encontra descreve outros traços. A equipe o apelidou de “Deus”. Ele disse ao Dr. Beck que criou o universo.'),
  x('Dr. Beck wanted proof. That amused him: he passed through the wall and was soon back, holding a hamburger. His cell was bare. On the next visit it had old English furniture and a lit fire, and looked far bigger inside than out.', 'O Dr. Beck pediu uma prova. Ele achou graça, atravessou a parede e logo estava de volta, de hambúrguer na mão. A cela era nua. Na visita seguinte tinha móveis ingleses antigos e uma lareira acesa, e parecia bem maior por dentro do que por fora.'),
  x('He enjoys conversation and seems to know about everything. Whoever visits him says they feel better afterwards.', 'Ele gosta de conversar e parece entender de tudo. Quem o visita conta que sai de lá melhor.'),
]
export const CONTAIN: Text[] = [
  x('A room of 6.1 by 6.1 metres at Site-17. He gets whatever he asks for, and somebody from the staff visits him every day.', 'Um quarto de 6,1 por 6,1 metros no Site-17. Ele recebe o que pedir, e uma pessoa da equipe o visita todos os dias.'),
  x('He stays because he wants to. Extra security was given up as useless, and guards posted at the door kept leaving their post. Today anybody on the staff may go in.', 'Ele fica porque quer. Desistiram de reforçar a segurança, porque não adiantava, e os guardas da porta largavam o posto. Hoje qualquer pessoa da equipe pode entrar.'),
  x('Two scraps recovered from a network drive mention a doctor who wanted visitors questioned and meant to confront him. There is no record of that doctor ever working with him.', 'Dois trechos recuperados de um disco da rede falam de um doutor que queria interrogar as visitas e ia enfrentá-lo. Não há registro de que esse doutor tenha trabalhado com ele.'),
]
export const OURS = x('The pad, the board, Nivaldo, the lines, the second burger, the clock and the wording of the letter are SCPVerse creations. In the file the room changes between one visit and the next; here it changes while you look at the paper. The face you find is picked once and kept in this browser. What he is, the file leaves open, and so do we.', 'O bloco, o mural, o Nivaldo, as falas, o segundo hambúrguer, o relógio e o texto da carta são criação do SCPVerse. Na ficha o quarto muda entre uma visita e outra; aqui, muda enquanto você olha para o papel. O rosto que você encontra é sorteado uma vez e fica guardado neste navegador. O que ele é, a ficha deixa em aberto, e nós também.')
