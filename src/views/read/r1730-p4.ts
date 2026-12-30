// Part 4, under the snow: the way out. The machine, the hole, the three giants, and the two women who stay behind.
import { crater, giant, toy } from './r1730-art'
import { box, line, log, nm, pic, say, scene, x, type Bit } from './r1730-kit'

const [onru, hollis, irantu, munru, houston, ohalo] = ['Onru', 'Hollis', 'Irantu', 'Munru', 'Houston', 'Ohalo'].map(nm)
export const four: Bit[] = [
  scene(x('The plan', 'O plano')),
  log(x('There are twenty-seven people from the other Site-13 to bring out. Dr. Scott is one of them. Several are hurt.', 'Há vinte e sete pessoas do outro Sítio-13 para tirar dali. O Dr. Scott é uma delas. Várias estão feridas.')),
  say(onru, x('“The Thresher is what makes the corridors shift. We cannot shut it down completely. We can only lower its power for a while.”', '“É a Thresher que faz os corredores mudarem. Não dá para desligá-la de todo. Só dá para baixar a força por um tempo.”')),
  say(irantu, x('“Then we have less than an hour to get out.”', '“Aí temos menos de uma hora para sair.”')),
  say(hollis, x('“I’ve been in that room. I got lost right after we came in and ended up there. Things attacked me. I got away.”', '“Eu já estive nessa sala. Me perdi logo que a gente entrou e fui parar lá. Umas coisas me atacaram. Escapei.”')),
  log(x('Hollis has one more thing to say to the four from Samsara, who die and come back.', 'Hollis tem mais um recado para os quatro da Samsara, que morrem e voltam.')),
  say(hollis, x('“You guys can do what you like. The rest of us are mortal.”', '“Vocês podem fazer o que quiserem. O resto de nós é mortal.”')),
  log(
    x('They set off. In a corridor Samsara shoots the tall thing that draws on walls. The floor breaks open under it, and the creature from below swallows it.', 'Eles partem. Num corredor, a Samsara atira no vulto que desenha nas paredes. O chão se quebra embaixo dele, e a criatura do fundo o engole.'),
    x('A cloud of crystal butterflies drops out of an air vent. Their wings cut. Irantu runs into the cloud with fire and comes out in shreds.', 'Uma nuvem de borboletas de cristal sai de um duto de ar. As asas delas cortam. Irantu corre para dentro da nuvem com fogo e sai em farrapos.'),
  ),
  say(houston, x('“Man, are you all right?”', '“Cara, você está bem?”')),
  say(irantu, x('“Yes. Why wouldn’t I be?”', '“Estou. Por que não estaria?”')),

  scene(x('The Thresher', 'A Thresher')),
  log(x('The machine is behind a vault door. Hollis can’t open it. Neither can Scott, who was never allowed in, and neither can Onru. Then the lock clicks and the door opens by itself. On the monitor beside it, Bobble is waving.', 'A máquina fica atrás de uma porta de cofre. Hollis não sabe abri-la. Scott, que nunca teve acesso à sala, também não. Nem Onru. Aí a tranca estala e a porta se abre sozinha. No monitor ao lado, Bobble acena.')),
  box('m-mach', pic('machine', x('A drum of black card with green pins in it, and one small white figure standing in front.', 'Um tambor de papelão preto com alfinetes verdes espetados e um bonequinho branco parado na frente.')),
    box('m-machp', log(
      x('Inside it is dark, with green lights far apart. On the ceiling hang hundreds of things that the eye can hardly hold on to. They feed on the power of the machine.', 'Lá dentro é escuro, com luzes verdes muito longe umas das outras. No teto há centenas de coisas que o olho mal consegue segurar. Elas se alimentam da força da máquina.'),
      x('An arm of the creature smashes through the wall. The things on the ceiling fall on it, and on everybody else. In the middle of that, Onru reaches the controls. The machine winds down.', 'Um braço da criatura arrebenta a parede. As coisas do teto caem em cima dele, e de todo mundo. No meio disso, Onru chega aos controles. A máquina perde força.'),
      x('Vigo dies in there.', 'Vigo morre ali.')))),
  log(x('The corridors stop moving. Munru, who had fallen behind, comes on the radio.', 'Os corredores param de mudar. Munru, que tinha ficado para trás, chama pelo rádio.')),
  say(munru, x('“Something was chasing us. Now there is a wall where it was.”', '“Uma criatura vinha atrás de nós. Agora há uma parede no lugar dela.”')),
  log(x('The way up crosses a flooded corridor. There are pale people just under the water.', 'O caminho para cima passa por um corredor alagado. Há gente pálida logo abaixo da água.')),
  say(onru, x('“Do not look at them. You do not recognise them. Keep walking.”', '“Não olhem. Vocês não os reconhecem. Andem.”')),
  log(x('At the end is the question again. This time a name has been written over the first word.', 'No fim dele está a pergunta outra vez. Agora há um nome escrito por cima do começo.')),
  (L) => L === 'en'
    ? '<div class="m-wall is-over"><p class="m-cut"><span class="m-old">What <i>Emerson</i></span> happened to Site-13</p><p class="m-cut is-small">Have we become blasphemous</p></div>'
    : '<div class="m-wall is-over"><p class="m-cut"><span class="m-old">O que <i>Emerson</i></span> aconteceu com o Sítio-13</p><p class="m-cut is-small">Será que viramos blasfemos</p></div>',
  log(x('In a garage, a heap of machine parts gets to its feet.', 'Numa garagem, um monte de peças de máquina se põe de pé.')),
  say(x('The heap', 'O monte de peças'), x('“I am the herald of your doom!”', '“Eu sou o arauto da sua ruína!”')),
  box('m-toy', toy(), line('m-log', x('On top there is a little toy robot, waving its arms. Onru jumps, pulls it off and throws it at the wall. The heap falls down.', 'Lá no alto há um robozinho de brinquedo, sacudindo os braços. Onru pula, arranca o robô e o joga na parede. O monte desaba.'))),

  scene(x('The floor opens', 'O chão se abre')),
  log(
    x('Something has dug its way through dozens of floors. At the bottom lies a black mass, and red eyes open all over it.', 'Alguma coisa cavou através de dezenas de andares. No fundo há uma massa preta, e olhos vermelhos se abrem nela inteira.'),
    x('Its arms come up after them. Moros, of Z-9, slips and is lost. So are some of the researchers. The others run into a dead end.', 'Os braços dela sobem atrás do grupo. Moros, da Z-9, escorrega e se perde. Alguns pesquisadores também. Os outros correm até um beco sem saída.'),
  ),
  say(ohalo, x('“We’re trapped. This is it.”', '“Estamos presos. Acabou.”')),
  say(hollis, x('“Wait. I think I know where we are. Come on. We’re not dying here!”', '“Espera. Acho que sei onde a gente está. Venham. Aqui a gente não morre!”')),
  log(x('She takes them down the stairs, not up.', 'Ela leva todos escada abaixo, e não para cima.')),
  say(munru, x('“Captain Hollis, what are you doing?”', '“Capitã Hollis, o que a senhora está fazendo?”')),
  say(hollis, x('“You’ll have to trust me on this one.”', '“Nessa você vai ter que confiar em mim.”')),
  log(x('They come out among the Olympia cells, in front of huge steel doors. Hollis points at two of them and tells Onru and Munru to get them open. The researchers are to run. The others stay and shoot.', 'Saem no meio das celas Olympia, diante de portas de aço enormes. Hollis aponta duas e manda Onru e Munru abrirem. Os pesquisadores que corram. Os outros ficam e atiram.')),

  box('m-giants',
    box('m-giant is-deep', giant('deep'), box('m-gt', line('', x('The wall comes down, and the creature pours in. It is some two hundred metres tall, all arms, red eyes and rows of teeth.', 'A parede cai, e a criatura entra. Tem uns duzentos metros de altura, toda feita de braços, olhos vermelhos e fileiras de dentes.')), line('', x('In its mouth there is a woman, joined to it. The file does not say who she is.', 'Na boca dela há uma mulher, presa a ela. A ficha não diz quem é.')))),
    box('m-giant is-fire', giant('fire'), box('m-gt', line('', x('The first door glows red, then white, and gives way. A giant in flames floats out. It does not move at all. It holds a sword, and wings of fire open from its back.', 'A primeira porta fica vermelha, depois branca, e cede. Um gigante em chamas sai flutuando. Não mexe um dedo. Segura uma espada, e asas de fogo se abrem nas costas dele.')))),
    box('m-giant is-deer', giant('deer'), box('m-gt', line('', x('Out of the other, through cold fog, steps something like a deer. Blue light runs along its antlers.', 'Da outra, no meio de uma névoa gelada, sai uma coisa parecida com um cervo. Uma luz azul corre pela galhada.')), line('is-big', x('For a moment there is no sound anywhere.', 'Por um instante, tudo fica em silêncio.'))))),
  log(x('Then the three of them go for one another.', 'Aí os três se atacam.')),
  say(hollis, x('“Yes! Go get them, big guy! Time to go, kids!”', '“Isso! Vai lá, grandão! Hora de correr, pessoal!”')),

  scene(x('On the stairs', 'Na escada')),
  log(x('Nanku dies on the run to the door. Irantu dies on the stairs. A little higher up, Hollis stops.', 'Nanku morre na corrida até a porta. Irantu morre na escada. Um pouco mais acima, Hollis para.')),
  say(munru, x('“What are you doing?”', '“O que a senhora está fazendo?”')),
  say(hollis, x('“Giving you some more time. And… one more thing, I think.”', '“Dando mais tempo a vocês. E… mais uma coisa, acho.”')),
  say(munru, x('“I can stay instead, Hollis. Your life ends.”', '“Eu posso ficar no seu lugar, Hollis. A sua vida acaba.”')),
  say(hollis, x('“Yeah, yeah. Get these people out of here. I’ll catch up with you later.”', '“Tá, tá. Tira essa gente daqui. Depois eu alcanço vocês.”')),
  say(munru, x('“I understand. Thank you for looking out for us, Hollis.”', '“Entendo. Obrigado por cuidar da gente, Hollis.”')),
  say(hollis, x('“Ha! For a second you almost sounded like a person.”', '“Rá! Por um segundo você quase pareceu gente.”')),
  log(
    x('They climb. The head of the deer breaks through a wall and turns towards them, and two researchers become columns of some unknown material.', 'Eles sobem. A cabeça do cervo atravessa uma parede e se vira para o grupo, e dois pesquisadores viram colunas de um material desconhecido.'),
    x('Close to the way out, Ross asks where Onru is. She is not with them any more. Another team, the Holy Divers, pulls the survivors clear while the buildings sink into the ground.', 'Perto da saída, Ross pergunta por Onru. Ela não está mais com eles. Outra equipe, a Holy Divers, puxa os sobreviventes para longe enquanto os prédios afundam no chão.'),
  ),

  box('m-white',
    line('', x('One last picture arrives, from the room of the machine.', 'Chega uma última imagem, da sala da máquina.')),
    line('', x('Onru and Hollis are firing side by side. Onru falls.', 'Onru e Hollis atiram lado a lado. Onru cai.')),
    line('', x('Hollis has taken off her helmet. She is laughing. Behind her the machine grows whiter and whiter.', 'Hollis está sem o capacete. Está rindo. Atrás dela, a máquina fica cada vez mais branca.')),
    line('is-gone', x('A crack. The air trembles, as if seen through water, and Site-13 is gone.', 'Um estalo. O ar treme, como visto através da água, e o Sítio-13 some.')),
    crater(),
    line('is-dark', x('What is left is a crater more than a kilometre wide.', 'Fica uma cratera de mais de um quilômetro.'))),
]
