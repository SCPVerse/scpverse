// Part 1, the front door: how the building was found, and the three groups that went in by the front.
import { alone, box, line, log, nm, say, scene, wall, x, type Bit } from './r1730-kit'

export const one: Bit[] = [
  scene(x('It came with its own trees', 'Veio com as próprias árvores')),
  log(
    x('The ruins stand in a desert park in Texas, 15 kilometres from the Mexican border. The papers and the marks on the walls belong to Site-13. The plants around the buildings are from Alaska.', 'As ruínas estão num parque do deserto do Texas, a 15 quilômetros da fronteira com o México. Os papéis e as marcas nas paredes são do Sítio-13. As plantas em volta são do Alasca.'),
    x('Guards close off two kilometres on every side. Whoever goes in wears a sealed suit and is scrubbed on the way out. Anybody who cannot be made clean may be put to death.', 'Guardas fecham dois quilômetros para cada lado. Quem entra usa um traje vedado e passa por uma limpeza na saída. Quem não puder ser limpo pode ser morto.'),
    x('The power station is broken, and parts of the place are on fire, but it is still running. The lights fail and come back.', 'A usina está quebrada, há fogo em vários pontos, e mesmo assim ela continua ligada. A luz cai e volta.'),
    x('Underground there are cells, from the second basement to the fifteenth. How far down the building really goes is not known. A later guess is twice the size of Site-19, or more.', 'Debaixo da terra há celas, do segundo subsolo ao décimo quinto. Não se sabe até onde o prédio desce de verdade. Um cálculo feito depois fala no dobro do Sítio-19, ou mais.'),
  ),
  say(x('Site-13, recorded warning', 'Sítio-13, aviso gravado'), x('“Containment has failed. The nuclear device of this Site is not responding. Thresher Protocol has been started.”', '“A contenção falhou. A bomba nuclear deste Sítio não responde. O Protocolo Thresher foi acionado.”')),
  box('m-scrawl', line('is-a', x('danger', 'perigo')), line('is-b', x('don’t look at the walls', 'não olhe para as paredes')), line('is-c', x('not my body', 'não é o meu corpo')), line('is-d', x('bleed', 'sangre'))),
  wall(x('What happened to Site-13?', 'O que aconteceu com o Sítio-13?'), x('This one is written on wall after wall.', 'Esta aparece escrita em parede atrás de parede.')),

  scene(x('Six people', 'Seis pessoas')),
  log(x('Team D-12 goes in by the front door, which is not even locked. In the lobby there is another question.', 'A equipe D-12 entra pela porta da frente, que nem trancada está. No saguão há outra pergunta.')),
  wall(x('What did we do?', 'O que nós fizemos?'), undefined, 'is-low'),
  log(x('They ride the lift down to the third basement. Two of them stay to hold it. The other four walk on, through a black mud that smells of metal. Behind a barricade there are bodies, and something long crawls out of the mouth of one. They shoot it and turn back.', 'Descem de elevador até o terceiro subsolo. Dois ficam para segurá-lo. Os outros quatro seguem, por uma lama preta com cheiro de metal. Atrás de uma barricada há corpos, e uma coisa comprida sai da boca de um deles. Eles atiram nela e voltam.')),
  say(x('One of the four', 'Um dos quatro'), x('“Wasn’t this a left turn before?”', '“Aqui não virava para a esquerda?”')),
  say(x('Another', 'Outro'), x('“It was. Where’s the lift?”', '“Virava. Cadê o elevador?”')),
  say(x('The captain of D-12', 'O capitão da D-12'), x('“There’s a wall here. It looks as if it was always here.”', '“Tem uma parede aqui. Parece que sempre esteve.”')),
  log(x('They look for another way up and come to a door marked “silence”. They kick it in. Inside is somebody with fire coming out of the ears. There is a white flash, and the four are lost.', 'Procuram outra saída e chegam a uma porta marcada “silêncio”. Eles a arrombam. Lá dentro há alguém com fogo saindo dos ouvidos. Vem um clarão branco, e os quatro se perdem.'), x('Then the two at the lift come on the radio.', 'Aí os dois do elevador aparecem no rádio.')),
  box('m-calm', say(x('The two at the lift', 'Os dois do elevador'), x('“Oh, hi, Command. We thought the radios had died down here. We’re just waiting for the others to get back.”', '“Ah, oi, Comando. Achamos que os rádios tinham pifado aqui embaixo. Estamos só esperando os outros voltarem.”'))),
  log(x('Command gets the picture from their cameras.', 'O Comando consegue a imagem das câmeras deles.')),
  alone(x('There is no lift. They are in a boiler room, white as chalk, and neither of them is moving.', 'Não há elevador nenhum. Estão numa sala de caldeiras, brancos como giz, e nenhum dos dois se mexe.')),

  scene(x('A robot', 'Um robô')),
  log(
    x('Next they send a robot. The lift stops halfway, so it climbs down the shaft on its own cable and gets out on a floor of cells, the eighth basement.', 'Depois mandam um robô. O elevador para no meio, então ele desce pelo poço no próprio cabo e sai num andar de celas, o oitavo subsolo.'),
    x('Something tall glides down the dark corridor and pays it no attention. It wets one long finger in the black mud and draws on a wall. When it has gone, the robot photographs the drawings and sends them out.', 'Um vulto alto desliza pelo corredor escuro e não liga para ele. Molha um dedo comprido na lama preta e desenha numa parede. Quando o vulto se vai, o robô fotografa os desenhos e manda as fotos para fora.'),
    x('One of the cells is open. There is a plate by the door.', 'Uma das celas está aberta. Há uma placa ao lado da porta.'),
  ),
  box('m-plate', line('is-n', x('Entity 324', 'Entidade 324')), line('is-t', x('Scheduled for termination: 13 December 1975', 'Marcada para eliminação: 13 de dezembro de 1975'))),
  log(x('Another was locked from the inside. In it lies a dead woman with a badge that says Lachlan Cairns. Her right eye is missing.', 'Outra tinha sido trancada por dentro. Nela há uma mulher morta, com um crachá em nome de Lachlan Cairns. Falta-lhe o olho direito.'), x('The robot takes the stairs down one floor. The sign at the bottom says it is on the fifth floor.', 'O robô desce um andar pela escada. A placa lá embaixo diz que ele está no quinto andar.')),
  box('m-sun', line('', x('A wide office, full of sunlight. The stairs it came down are no longer there.', 'Um escritório amplo, cheio de sol. A escada por onde ele desceu não existe mais.')), '<i aria-hidden="true"></i>'),
  log(
    x('On a desk is a computer labelled “M. Hadley”, and it still works. The robot starts to send out every file on it.', 'Numa mesa há um computador com a etiqueta “M. Hadley”, e ele ainda funciona. O robô começa a mandar para fora todos os arquivos.'),
    x('Outside, everybody who had looked at the photographs of the drawings goes quiet. Fire comes out of their ears. From then on, any sound sets off an explosion that makes no noise.', 'Lá fora, todos os que tinham olhado as fotos dos desenhos se calam. Sai fogo dos ouvidos deles. Daí em diante, qualquer som provoca uma explosão que não se ouve.'),
    x('The files arrive. The robot is never found. Seen from outside, the upper floors were empty.', 'Os arquivos chegam. O robô nunca é achado. Vistos de fora, os andares de cima estavam vazios.'),
  ),

  scene(x('Five more', 'Mais cinco')),
  log(x('Team Z-9 has experience with buildings that do not behave. Five go in, and a sixth watches the readings from outside. On the sixth basement the floor gives way under one of them, Randall. His leg is hurt. The captain takes two people to look for stairs, and Brett stays at the edge of the hole.', 'A equipe Z-9 tem prática em prédios que não se comportam. Cinco entram, e uma sexta pessoa acompanha as medições de fora. No sexto subsolo o chão cede debaixo de um deles, Randall. Ele machuca a perna. O resto do grupo vai com a capitã procurar uma escada, e Brett fica na beira do buraco.')),
  say(nm('Randall'), x('“I think I can hear something down here.”', '“Acho que estou ouvindo alguma coisa aqui embaixo.”')),
  say(nm('Brett'), x('“It’s probably the pipes.”', '“Deve ser o encanamento.”')),
  say(nm('Randall'), x('“No. It’s slithering.”', '“Não. Está rastejando.”')),
  log(x('A black leech as long as an arm gets to Randall. Brett tries to help, and the floor breaks under him too. Both men die.', 'Uma sanguessuga preta do tamanho de um braço alcança Randall. Brett tenta ajudar, e o chão se abre debaixo dele também. Os dois morrem.'), x('Of a third member of the team, only one side of a conversation comes through.', 'De uma terceira pessoa da equipe, só chega metade de uma conversa.')),
  say(x('Somebody from Z-9', 'Alguém da Z-9'), x('“What floor is this, anyway?”', '“Que andar é este, afinal?”'), x('“I thought there were only fifteen.”', '“Achei que só tinha quinze.”')),
  log(x('Then Randall’s camera comes on again. It shows an enormous hall. People stand along the walls, very quiet, each with a small fire in the ears. In the middle there is a creature covered in smaller creatures.', 'Aí a câmera de Randall volta a ligar. Mostra um salão enorme. Há gente parada junto às paredes, em silêncio, cada um com um foguinho nos ouvidos. No meio está uma criatura coberta de outras menores.'), x('Hours later it is the captain’s turn. She is alone, in a very high room, in front of a huge machine. She wipes the dust off its label.', 'Horas depois, é a vez da câmera da capitã. Ela está sozinha, numa sala muito alta, diante de uma máquina enorme. Limpa o pó da placa.')),
  wall(nm('Thresher'), undefined, 'is-dark'),
  log(x('Her lamp hits something and goes out.', 'A lanterna dela bate em alguma coisa e se apaga.'), x('Footsteps.', 'Passos.'), x('She runs. She falls. The picture is gone, and the Foundation stops sending people in.', 'Ela corre. Ela cai. A imagem some, e a Fundação para de mandar gente.')),
]
