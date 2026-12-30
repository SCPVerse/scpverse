// Part 3, the antenna: two teams follow the signal, five people first and then four who are not easy to kill.
import { bobble, doors, hands } from './r1730-art'
import { box, line, log, nm, pic, say, scene, x, type Bit } from './r1730-kit'

const [ross, houston, ohalo, vigo] = ['Ross', 'Houston', 'Ohalo', 'Vigo'].map(nm)
const [irantu, onru, nanku, bob, hollis] = ['Irantu', 'Onru', 'Nanku', 'Bobble', 'Hollis'].map(nm)
const cmd = x('Command', 'Comando')
export const three: Bit[] = [
  scene(x('Down the stairs', 'Escada abaixo')),
  log(
    x('Ross, Houston, Noah, Ohalo and Vigo, of team Apollo-3, follow the signal down a staircase with no light in it.', 'Ross, Houston, Noah, Ohalo e Vigo, da equipe Apollo-3, seguem o sinal por uma escada sem luz.'),
    x('On a landing there is a locked door. They look through it with the heat camera. They are silent for ten seconds.', 'Num patamar há uma porta trancada. Eles olham através dela com a câmera de calor. Ficam dez segundos calados.'),
  ),
  say(ross, x('“No. I’m not even going to start on that. Keep going.”', '“Não. Nisso aí eu nem começo a mexer. Vamos em frente.”')),
  log(x('The stairs end in a black with no bottom and no shine.', 'A escada termina num preto sem fundo e sem brilho.')),
  say(vigo, x('“Ross, look. That’s not empty. That’s liquid.”', '“Ross, olha. Isso não está vazio. É líquido.”')),
  log(x('It begins to rise. They run. Houston falls, and it covers his legs. By the time they have shut a door behind them, he has nothing below the knees.', 'Aquilo começa a subir. Eles correm. Houston cai, e o preto cobre as pernas dele. Quando conseguem fechar uma porta, ele não tem mais nada abaixo dos joelhos.')),
  say(houston, x('“I can still feel them. It doesn’t hurt. I think I can stand.”', '“Eu ainda sinto as duas. Não dói. Acho que consigo ficar de pé.”')),
  box('m-fig', pic('legs', x('Four small card figures on their feet. One of them stands in the air, with no legs from the knees down.', 'Quatro bonequinhos de papelão em pé. Um deles está em pé no ar, sem pernas do joelho para baixo.')), line('m-log', x('He stands up. Vigo passes a hand under his knees and touches nothing. Houston walks on with the others.', 'Ele se levanta. Vigo passa a mão debaixo dos joelhos dele e não toca em nada. Houston segue andando com os outros.'))),
  log(x('On this wall too somebody has asked what happened to Site-13. The words have been tested and do no harm. The tests did not explain why they keep turning up.', 'Nesta parede também alguém perguntou o que aconteceu com o Sítio-13. A frase foi testada e não faz mal nenhum. Os testes não explicaram por que ela aparece tanto.')),

  scene(nm('Zachary')),
  log(x('At a corner, somebody is waiting.', 'Numa esquina, alguém espera.')),
  say(ross, x('“Good to see a familiar face at last. Relax, it’s only Zachary.”', '“Até que enfim um rosto conhecido. Calma, gente, é só o Zachary.”')),
  say(ohalo, x('“Thank God. Zachary, how did you get down here?”', '“Graças a Deus. Zachary, como você veio parar aqui?”')),
  say(houston, x('“Same with us, man. Look at my legs.”', '“A gente também, cara. Olha as minhas pernas.”')),
  say(cmd, x('“Team, something is acting on your minds. We are sending a filter to your visors.”', '“Equipe, alguma coisa está agindo na mente de vocês. Estamos mandando um filtro para os visores.”')),
  say(vigo, x('“No need, Command. It’s Zachary. We go way back, don’t we, buddy?”', '“Não precisa, Comando. É o Zachary. A gente se conhece há anos, não é, amigão?”')),
  say(houston, x('“Hey, he’s right. Where’s Noah?”', '“Ei, ele tem razão. Cadê o Noah?”')),
  log(x('The filter loads.', 'O filtro carrega.')),
  say(ross, x('“Oh. Command, there’s a body in the wall down here.”', '“Ah. Comando, tem um corpo na parede aqui embaixo.”')),
  log(
    x('There was a dead man fixed to the wall. He had not said a word.', 'Havia um morto preso à parede. Ele não tinha dito uma palavra.'),
    x('Noah had been taken by something that bends the space around it. When they found Noah, he was part of the wall. He was no longer alive.', 'Uma coisa que entorta o espaço em volta dela tinha pegado Noah. Quando acharam Noah, ele fazia parte da parede. Não estava mais vivo.'),
  ),
  say(ross, x('“Whatever is ahead can’t be worse than what we’d meet on the way back. Let’s go on.”', '“O que vier pela frente não pode ser pior do que o que a gente ia ver na volta. Vamos continuar.”')),

  scene(x('A hundred metres high', 'Cem metros de altura')),
  box('m-tall', doors(), line('', x('They go past cells a hundred metres high. A sign calls them “Olympia”.', 'Passam por celas de cem metros de altura. Uma placa as chama de “Olympia”.'))),
  log(x('Further on, in a room full of screens, one television is lit. It shows a cell, a red lamp, and somebody huddled in the corner.', 'Mais adiante, numa sala cheia de telas, uma televisão está acesa. Mostra uma cela, uma luz vermelha e alguém encolhido no canto.')),
  say(houston, x('“It’s Bobble the Clown.”', '“É o Bobble, o palhaço.”')),
  box('m-tv', bobble(), say(bob,
    x('“I am a thing that used to be Bobble.”', '“Eu sou uma coisa que já foi o Bobble.”'),
    x('“Whatever the Foundation found, whatever the Coalition caught, it all came to Site-13. When we had nothing more to give, they ground us up.”', '“Tudo o que a Fundação achava, tudo o que a Coalizão pegava, vinha parar no Sítio-13. Quando a gente não tinha mais nada para dar, eles moíam a gente.”'),
    x('“They burned the Library, did you know?”', '“Eles queimaram a Biblioteca, sabia?”'),
    x('“Daddy Emerson enjoyed it. He watched it all, every single time.”', '“O papai Emerson gostava. Ele assistia a tudo, toda vez.”'))),

  scene(x('Half an hour', 'Meia hora')),
  log(x('The signal drops out for thirty minutes. Then Houston answers.', 'O sinal some por trinta minutos. Aí Houston responde.')),
  say(houston, x('“We found the survivors. Twenty people, maybe thirty. There are some of ours as well, from the lost teams. Every cell down here is open, Command, and something out there is looking for us.”', '“Achamos os sobreviventes. Umas vinte pessoas, talvez trinta. Tem gente nossa também, das equipes perdidas. Todas as celas daqui estão abertas, Comando, e tem alguma coisa lá fora procurando a gente.”')),
  say(cmd, x('“How long have you been down there?”', '“Há quanto tempo vocês estão aí?”')),
  say(houston, x('“Three days, maybe?”', '“Uns três dias?”')),

  scene(x('Four who talk alike', 'Quatro que falam igual')),
  log(x('Command sends in team Samsara: Irantu, Munru, Onru and Nanku. Their bodies are part machine, and they discuss everything in the same calm voice.', 'O Comando manda a equipe Samsara: Irantu, Munru, Onru e Nanku. Eles têm partes de máquina no corpo e falam de tudo com a mesma calma.')),
  say(nanku, x('“What if we get killed?”', '“E se nos matarem?”')),
  say(irantu, x('“Don’t get killed.”', '“Não deixem.”')),
  say(nanku, x('“Understood.”', '“Entendido.”')),
  log(
    x('Their way goes through the furnace of the pit, hundreds of metres deep and choked with what was thrown into it. They switch it on to clear a passage. The noise wakes what lives below.', 'O caminho passa pela fornalha do poço, com centenas de metros de fundo, entupida do que jogaram nela. Eles a ligam para abrir passagem. O barulho acorda o que vive embaixo.'),
    x('Further down hangs a plant that glows. When they speak, it lets go thousands of seeds of light, and the shadows on the wall hold out their hands.', 'Mais abaixo há uma planta que brilha. Quando eles falam, ela solta milhares de sementes de luz, e as sombras na parede estendem as mãos.'),
    x('Small black leeches push their way out of the cracks. Onru asks for one, and reads its mind.', 'Sanguessugas pretas e pequenas abrem caminho pelas rachaduras. Onru pede uma e lê a mente dela.'),
  ),
  say(onru, x('“These are like fingers. They all belong to one creature, far below us, and it is huge. They heard the furnace. They are hungry.”', '“Estas são como dedos. Todas são de uma criatura só, bem abaixo de nós, e ela é enorme. Elas ouviram a fornalha. Estão com fome.”'), x('“I made a map out of what they know. You should have it in your eyes now.”', '“Fiz um mapa com o que elas sabem. Já deve estar nos olhos de vocês.”')),
  log(x('On the map there is one room that the leeches cross very quietly, without looking round. It is the fastest way, so the four take it. They pass Bobble’s television on the way. One of the screens has been broken from the inside.', 'No mapa há uma sala que as sanguessugas atravessam bem quietas, sem olhar em volta. É o caminho mais rápido, e os quatro vão por ele. No trajeto, passam pela sala da televisão de Bobble. Uma das telas foi quebrada de dentro para fora.')),
  box('m-hush',
    line('', x('In this room there is no sound.', 'Nesta sala não existe som.')),
    hands(),
    line('', x('A figure floats in the middle. It has eighteen arms and seventy-two hands, and they never stop moving.', 'Uma figura flutua no meio. Tem dezoito braços e setenta e duas mãos, que nunca param de fazer gestos.')),
    line('', x('Where the head should be there is a disc, with a man tied to it. On his skin is one word: Emerson.', 'No lugar da cabeça há um disco, com um homem amarrado. Na pele dele há uma palavra: Emerson.')),
    line('', x('At the other Site-13 they called it Malidramagiuan.', 'No outro Sítio-13, o nome dela era Malidramagiuan.'))),
  log(x('When the door shuts behind them, Nanku has one arm.', 'Quando a porta se fecha atrás deles, Nanku está com um braço só.')),
  say(nanku, x('“I will probably miss that one later.”', '“Acho que mais tarde vou sentir falta daquele.”')),

  scene(x('The crate', 'O caixote')),
  log(x('At last, a barricade. Irantu calls out. No answer. Then a crate moves, and there is a face in the gap.', 'Enfim, uma barricada. Irantu chama. Nenhuma resposta. Aí um caixote se mexe, e um rosto aparece no vão.')),
  say(irantu, x('“Captain.”', '“Capitã.”')),
  log(x('It is Hollis, the captain of Z-9. The last that anybody saw of her was a lamp going out.', 'É Hollis, a capitã da Z-9. A última coisa que se viu dela foi uma lanterna se apagando.')),
  say(hollis, x('“Well, look at that. The Power Rangers. You look as if a train hit you.”', '“Olha só. Os Power Rangers. Parece que um trem passou por cima de vocês.”')),
  log(x('On the walls behind them, black cracks open. Leeches begin to drop out.', 'Nas paredes atrás deles, abrem-se rachaduras pretas. Sanguessugas começam a cair delas.')),
  say(onru, x('“Irantu, look.”', '“Irantu, olhe.”')),
  say(irantu, x('“Ah.”', '“Ah.”')),
]
