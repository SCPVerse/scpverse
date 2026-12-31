// SCP-003: every word on the page, in both languages. While it lasts, the room only says "do not let go"; the reason comes at the end.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('The power is out. Take off the glove, rest your bare hand on the board and do not let go until the shape it is making is finished.', 'A energia acabou. Tire a luva, encoste a mão nua na placa e não solte até a forma que ela está fazendo ficar pronta.'),
  x('Press on the board and keep your finger there, or just tap: a tap leaves the hand resting. Drag slowly to slide it. On a keyboard, Enter puts the hand down and lifts it, and the arrows slide it.', 'Aperte a placa e fique com o dedo ali, ou só dê um toque: o toque deixa a mão pousada. Arraste devagar para deslizar. No teclado, Enter pousa e tira a mão, e as setas deslizam.'),
  x('Staying still is enough: the shape finishes by itself, slowly. Sliding makes it quicker and leaves another drawing. The fly only lands on the board if you let go.', 'Ficar com a mão parada basta: a forma se completa sozinha, devagar. Deslizar apressa e deixa outro desenho. A mosca só pousa na placa se você soltar.'),
]

export const LINE = {
  start: x('The power went out, and the board is getting cold.', 'A energia acabou, e a placa está esfriando.'),
  rubber: x('The glove became board and your hand came out clean. The board only reads the living.', 'A luva virou placa e a mão saiu limpa. A placa só lê o que está vivo.'),
  bare: x('Your hand is bare. The board is still getting colder.', 'Sua mão está sem luva. A placa continua esfriando.'),
  touch: x('The branches turned to your hand. With you there, they grow more slowly.', 'Os ramos viraram para a sua mão. Com você ali, eles crescem mais devagar.'),
  dive: x('The fly is coming down, and some of the branches turn to it. Do not let go.', 'A mosca está descendo, e uma parte dos ramos se vira para ela. Não solte.'),
  dive2: x('The fly is coming down again. The shape already has two of your fingers.', 'A mosca desce de novo. A forma já tem dois dedos seus.'),
  stay: x('You stayed, and the fly went back up. The branches returned to your fingers.', 'Você ficou, e a mosca subiu. Os ramos voltaram para os seus dedos.'),
  stay2: x('The fly almost landed. With your hand there, the board only reads you.', 'A mosca quase pousou. Com a sua mão ali, a placa só lê você.'),
  cover: x('You got there first. The branches came back to your fingers.', 'Você chegou antes. Os ramos voltaram para os seus dedos.'),
  snap: x('Too fast: a thread broke. It takes hold again if you slide slowly.', 'Rápido demais: um fio arrebentou. Devagar, ele se prende de novo.'),
  perch: x('The fly landed on your hand and is walking on it. It tickles, but do not let go.', 'A mosca pousou na sua mão e está andando nela. Faz cócega, mas não solte.'),
  spook: x('The fly almost dropped onto the board. More slowly.', 'A mosca quase caiu na placa. Mais devagar.'),
  carried: x('The fly went to the lit rune. The branches chose your hand again.', 'A mosca foi para a runa acesa. Os ramos escolheram a sua mão de novo.'),
  left: x('You did not let go, and the fly left for the lit rune.', 'Você não soltou, e a mosca foi embora para a runa acesa.'),
  off: x('You let go. The branches are turning to the fly.', 'Você soltou. Os ramos estão virando para a mosca.'),
  back: x('Your hand is back on it. The branches left the fly.', 'Sua mão voltou. Os ramos largaram a mosca.'),
  landed: x('The shape took a piece of the fly. The stone stopped it all for a moment: go back.', 'A forma pegou um pedaço da mosca. A pedra parou tudo por um instante: volte.'),
  landed2: x('The fly landed again, and an eye opened in the palm of the shape. Go back.', 'A mosca pousou de novo, e um olho se abriu na palma da forma. Volte.'),
  landed3: x('Now the fingers of the shape have the hairs of the fly. Go back.', 'Agora os dedos da forma têm os pelos da mosca. Volte.'),
  landed4: x('Another eye opened, and the shape is forgetting your hand. Go back.', 'Outro olho se abriu, e a forma está esquecendo a sua mão. Volte.'),
  landed5: x('The shape has grown wings. It still waits for your hand.', 'A forma ganhou asas. Ela ainda espera a sua mão.'),
  power: x('The power is back. The heating is coming on.', 'A energia voltou. O aquecimento está ligando.'),
  little: x('It is getting warm, and the shape has no little finger yet.', 'Está esquentando, e a forma ainda não tem o dedo mínimo.'),
  offer: x('The shape is whole, and it has opened its hand.', 'A forma ficou inteira e abriu a mão.'),
  clasp: x('The shape closed its fingers over yours, without squeezing.', 'A forma fechou os dedos nos seus, sem apertar.'),
  free: x('The shape is finished. Now you can lift your hand.', 'A forma está pronta. Agora você pode tirar a mão.'),
  ash: x('You let go at the right time. Now the stone shrinks everything that grew.', 'Você soltou na hora certa. Agora a pedra encolhe tudo o que cresceu.'),
}
export type LineId = keyof typeof LINE
/** For whoever has stopped: what to do, said plainly. */
export const HINT: Partial<Record<LineId, Text>> = {
  start: x('Pull the glove off by the fingers, or use the button below.', 'Puxe a luva pelos dedos, ou use o botão embaixo.'),
  bare: x('Rest your hand in the middle of the board.', 'Pouse a mão no meio da placa.'),
  touch: x('Stay there: a shape is growing from your hand. Sliding slowly makes it quicker.', 'Fique aí: uma forma está nascendo da sua mão. Deslizar devagar apressa.'),
  dive: x('Staying is enough. If you like, slide slowly to where the branches point.', 'Ficar basta. Se quiser, deslize devagar até onde os ramos apontam.'),
  perch: x('Staying is enough. If you like, take the fly slowly to the lit rune.', 'Ficar basta. Se quiser, leve a mosca devagar até a runa acesa.'),
  off: x('Put your hand back on the board.', 'Volte com a mão para a placa.'),
  offer: x('Wait, and it comes to your hand. Or slide your hand onto it.', 'Espere, e ela vem até a sua mão. Ou deslize a mão até ela.'),
  free: x('The room is warming up, and the shape is finished. Lift your hand.', 'A sala está esquentando, e a forma está pronta. Tire a mão.'),
}

export const T = {
  h: x('Biological Motherboard', 'Placa-mãe Biológica'),
  stage: x('A dark table seen from above. On it, a stone with glowing runes, and on the stone a pale board made of nail, hair and insect shell.', 'Uma mesa escura vista de cima. Nela, uma pedra com runas acesas e, em cima da pedra, uma placa clara feita de unha, cabelo e casca de inseto.'),
  cardH: x('If the power fails', 'Se faltar energia'),
  card: [x('Put bare skin on the board.', 'Encoste a pele na placa.'), x('Do not let go, even if it gets warm.', 'Não solte, nem se o calor voltar.'), x('Wait for the shape to be finished.', 'Espere a forma ficar pronta.')],
  exam: x('Checked at the door: clean hair, no bugs.', 'Exame na entrada: cabelo limpo, sem bichos.'),
  glove: x('Take off the glove', 'Tirar a luva'),
  down: x('Rest your hand', 'Pousar a mão'),
  up: x('Lift your hand', 'Tirar a mão'),
  keys: x('The arrow keys slide the hand.', 'As setas deslizam a mão.'),
  buzz: x('[A fly, close by]', '[Uma mosca, bem perto]'),
  click: x('[A switch, and the heating starts to tick]', '[Uma chave liga, e o aquecimento começa a estalar]'),
  pulse: x('[A low hum from the stone]', '[Um zumbido grave, vindo da pedra]'),
  endH: [
    x('The room went past a hundred degrees, and everything that had grown turned to dust. The outline of your hand stayed.', 'A sala passou de cem graus, e tudo o que tinha crescido virou pó. Ficou o contorno da sua mão.'),
    x('The room went past a hundred degrees, and everything that had grown turned to dust. The outline of your hand stayed, with a few lines that belong to the fly.', 'A sala passou de cem graus, e tudo o que tinha crescido virou pó. Ficou o contorno da sua mão, com uns traços que são da mosca.'),
  ],
  endP: x('The board models itself on the first creature to touch it, and wants to make a paradise for that creature. That is why they looked through your hair at the door: a louse would do.', 'A placa toma como molde o primeiro bicho que encosta nela e quer fazer um paraíso para ele. Por isso olharam o seu cabelo na entrada: um piolho serviria.'),
  again: x('It has gone cold again', 'Esfriou de novo'),
}

/** The end of the page: whoever checks people at the door, one thing for each finger. */
export const DOOR = {
  h: x('Before I open the door', 'Antes de eu abrir a porta'),
  open: x('I am the one who checks whoever goes into the room of SCP-003, a living circuit board that must not get cold. While I look between your fingers, I tell you five things.', 'Sou eu que examino quem entra na sala do SCP-003, uma placa de circuito viva que não pode esfriar. Enquanto olho entre os seus dedos, vou contando cinco coisas.'),
  f: [
    { h: x('What the board is made of', 'Do que a placa é feita'), p: x('Nail, hair and chitin, the stuff of insect shells. We have not worked out which animal they came from. It looks like the board inside a computer, and it is thousands of years older than the first circuit.', 'Unha, cabelo e quitina, que é o material da casca dos insetos. Ainda não descobriram de que animal vieram. Parece a placa de dentro de um computador, e é milhares de anos mais velha que o primeiro circuito.') },
    { h: x('What is underneath', 'O que tem embaixo'), p: x('A stone with runes in a language we do not know. It gives off light and heat, and was probably made to hold the board. Its own power has been running out for centuries, so today it lives plugged into our generators.', 'Uma pedra com runas de uma língua que não conhecemos. Ela solta luz e calor, e deve ter sido feita para prender a placa. A energia própria dela vem acabando há séculos, e hoje ela vive ligada nos nossos geradores.') },
    { h: x('What the cold does', 'O que o frio faz'), p: x('Below 35 °C the board grows, faster and faster, and changes what is around it. First metal, stone and even air. Then dead things, such as loose skin and fallen hair. We keep it above 35 °C, and above 100 °C when we can.', 'Abaixo de 35 °C a placa cresce, cada vez mais rápido, e transforma o que está em volta. Primeiro metal, pedra e até o ar. Depois coisa morta, como pele solta e cabelo caído. Ela fica sempre acima de 35 °C e, se der, acima de 100 °C.') },
    { h: x('What you do', 'O que você faz'), p: x('If the power fails and it starts to grow, touch it with bare skin. With your hand there it grows 20 to 90% more slowly. Even if the heat comes back, do not let go until it has finished taking its new shape.', 'Se faltar energia e ela começar a crescer, encoste a pele nela. Com a sua mão ali, ela cresce de 20 a 90% mais devagar. Mesmo que o calor volte, não solte até ela terminar de tomar a forma nova.') },
    { h: x('How the board goes back', 'Como a placa volta ao normal'), p: x('Above 100 °C, a pulse from the stone makes what grew shrink and fall to dust. After the biggest one the runes went grey for three hours. Whoever touched the board goes from there to decontamination.', 'Acima de 100 °C, um pulso da pedra faz encolher o que cresceu, e isso vira pó. Depois do maior deles, as runas ficaram cinza por três horas. Quem encostou na placa sai de lá para a descontaminação.') },
  ],
  why: x('And why look for lice?', 'E por que procurar piolho?'),
  later: x('That one I only tell on your way out.', 'Isso eu só conto na sua saída.'),
  go: x('Go in and see the board', 'Entrar e ver a placa'),
  under: x('Because it copies the first living thing that touches it. The doctor who studied it says it wants to remake the world as a paradise for that creature. It could be you, a dog or a fly. We need it to be you.', 'Porque ela copia o primeiro ser vivo que encosta nela. A doutora que a estudou diz que ela quer refazer o mundo como um paraíso para esse ser. Pode ser você, um cachorro ou uma mosca. Precisamos que seja você.'),
  bar: x('How the board is classed', 'Como a placa é classificada'),
}

export const OURS = x('The night without power, the glove, the fly in the room, the rune that lights up for it, the small chitin hand, the outline in the dust and the person who checks you at the door are SCPVerse creations. The file gives the order to touch the board and never tells of anybody carrying it out. Tying the parasite check to the shape it takes is our reading too.', 'A noite sem energia, a luva, a mosca na sala, a runa que acende para ela, a mão pequena de quitina, o contorno no pó e a pessoa que examina na entrada são criação do SCPVerse. A ficha traz a ordem de encostar na placa e não conta de ninguém que a tenha cumprido. Ligar o exame de parasitas à forma que ela toma também é leitura nossa.')
