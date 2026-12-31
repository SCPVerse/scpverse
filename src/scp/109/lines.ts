// SCP-109: every word on the page, in both languages. Teles and Nina are on duty in Storage Unit 7; the doctor only comes for his okra.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Turn the canteen with your hand and let the water fall for as long as you like. When you have had enough, close it.', 'Vire o cantil com a mão e deixe a água cair o quanto quiser. Quando cansar, feche.'),
  x('Drag it round, or tap it to tip it over and tap again to stand it up. It stays the way you leave it. On a keyboard, the arrows turn it and Enter tips it over or stands it up.', 'Arraste em volta dele, ou toque para virar e toque de novo para desvirar. Ele fica do jeito que você deixar. No teclado, as setas viram e Enter vira ou desvira de uma vez.'),
  x('Time in the room only runs while water is falling.', 'O tempo da sala só anda enquanto cai água.'),
]
export const WHO = {
  t: x('Teles, guard', 'Teles, guarda'),
  n: x('Nina, guard', 'Nina, guarda'),
  d: x('The doctor with the okra', 'O doutor do quiabo'),
}
export type Who = keyof typeof WHO
export const SAY = {
  bet: ['t', x('You’re new, right? Bet you can’t empty that.', 'Você é novato, né? Duvido você esvaziar isso.')],
  back: ['t', x('Back again? It’s as full as you left it.', 'Voltou? Continua cheio, do jeito que você deixou.')],
  hint: ['n', x('Grab it and turn the mouth down.', 'Pega nele e vira a boca para baixo.')],
  taste: ['n', x('There’s tin in there and it still tastes good.', 'Tem estanho aí dentro, e mesmo assim é gostosa.')],
  scale: ['t', x('Look at the scale. The needle hasn’t moved.', 'Olha a balança. O ponteiro nem mexeu.')],
  okra: ['d', x('It’s Friday, my okra’s day. I’ll take a little.', 'Hoje é sexta, dia do meu quiabo. Vou levar um pouco.')],
  drain: ['n', x('Carry on. The drain can take it.', 'Pode continuar. O ralo dá conta.')],
  tea: ['n', x('In there it’s always nineteen degrees. In my kettle it boils.', 'Aí dentro ela fica sempre a dezenove graus. Na minha chaleira, ferve.')],
  klein: ['n', x('A note from Dr. Klein. We’re to stop chanting and tell new people it has no bottom.', 'Bilhete do Dr. Klein. É para parar com o coro e avisar os novatos que isso não tem fundo.')],
  told: ['t', x('It has no bottom, by the way.', 'Olha, isso não tem fundo.')],
  up: ['n', x('Had enough? Close it tight and leave it standing.', 'Cansou? Fecha bem e deixa em pé.')],
  soon: ['n', x('Look in the mouth. Still up to there.', 'Olha no bocal. Continua ali em cima.')],
  late: ['t', x('Full. There’s another new one starting on Monday.', 'Cheio. Segunda começa outro novato.')],
} satisfies Record<string, [Who, Text]>
export type SayId = keyof typeof SAY
/** What the two of them shout. The second one is for when their voices are going. */
export const CRY = [x('CHUG!', 'VIRA!'), x('chug…', 'vira…')]

export const T = {
  h: x('Infinite Canteen', 'Cantil Infinito'),
  stage: x('A storeroom. An old army canteen hangs from a scale, on a pin that lets it turn. Two guards are watching you.', 'Um depósito. Um cantil antigo do exército está pendurado numa balança, preso por um pino que deixa ele girar. Dois guardas olham para você.'),
  can: x('Canteen. The arrows turn it.', 'Cantil. As setas viram.'),
  up: x('standing up', 'em pé'), side: x('on its side, water falling', 'deitado, água caindo'), over: x('upside down, water falling', 'de cabeça para baixo, água caindo'), lean: x('leaning', 'inclinado'),
  turn: x('TURN', 'VIRE'),
  shut: x('Close it tight', 'Fechar bem'),
  unit: x('Storage Unit 7', 'Depósito 7'),
  out: x('Went out', 'Saiu'), left: x('Stayed in', 'Ficou'), full: x('all of it, 3.16 kg', 'tudo, 3,16 kg'),
  hand: x('Closed tight, standing on its base.', 'Bem fechado, em pé no suporte.'),
  again: x('Open it again', 'Abrir de novo'),
}
/** What went out, for the label. One line for each thing that got full. */
export const OUT: Text[] = [
  x('a mouthful', 'um gole'),
  x('one mug', 'um caneco'),
  x('a mug and a bucket', 'um caneco e um balde'),
  x('a mug, a bucket and a washtub', 'um caneco, um balde e uma tina'),
  x('a mug, a bucket, a washtub and this whole floor', 'um caneco, um balde, uma tina e este chão inteiro'),
  x('a mug, a bucket, a washtub, this whole floor and one night', 'um caneco, um balde, uma tina, este chão inteiro e uma noite'),
]
/** For a screen reader, when something in the room changes. */
export const SEE = {
  bucket: x('The mug is full. A bucket takes its place.', 'O caneco encheu. Um balde entra no lugar.'),
  tub: x('The bucket is full. A washtub takes its place.', 'O balde encheu. Uma tina entra no lugar.'),
  floor: x('The washtub runs over and the water spreads across the floor.', 'A tina transborda e a água se espalha pelo chão.'),
  night: x('It is dark outside. The guards sit down with their feet in the water.', 'Escureceu lá fora. Os guardas se sentam com os pés na água.'),
  dawn: x('The sun is up. The okra on the window sill is in flower.', 'O sol nasceu. O quiabo no parapeito deu flor.'),
}

export const ABOUT: Text[] = [
  x('A United States Army canteen from about 1899: tin alloy, thick cotton cover, black leather strap. Any amount of water can come out and it stays nearly full, always at 3.16 kg. Inside, probes found about 2.8 litres of ordinary space.', 'Um cantil do Exército dos Estados Unidos, de cerca de 1899: liga de estanho, capa de algodão grosso e alça de couro preto. Por mais água que saia, ele continua quase cheio e pesa sempre 3,16 kg. Por dentro, as sondas acharam uns 2,8 litros de espaço comum.'),
  x('The water has a slight blue-grey tint and stays at 19 °C until it is in another container. People who drank it found it refreshing, tin and all.', 'A água é levemente azul-acinzentada e fica a 19 °C até passar para outro recipiente. Quem bebeu achou refrescante, com estanho e tudo.'),
  x('It arrived as Safe and became Euclid because the test results did not settle. In a dish, bacteria grew well in the water. In a patient with the same infection, it killed nearly all of them.', 'Chegou como Safe e passou a Euclid porque os testes não fechavam. No prato, as bactérias cresceram bem na água. Num paciente com a mesma infecção, ela matou quase todas.'),
]
export const CONTAIN: Text[] = [
  x('It sits in a storage unit for things that are not critical, with no one watching it. Only staff of Level 3 or higher may take it out, and only to a laboratory.', 'Fica num depósito de itens não críticos, sem vigia. Só quem tem nível 3 ou mais pode tirá-lo dali, e só para levar a um laboratório.'),
  x('Whoever puts it back closes it firmly and leaves it upright on its moulded stand.', 'Quem devolve fecha com força e deixa o cantil em pé no suporte moldado.'),
  x('New Class D staff get dared to empty it. The guards were told to discourage that, and to stop cheering.', 'Os novatos da classe D são desafiados a esvaziá-lo. Os guardas receberam ordem de desencorajar a brincadeira e de parar com a torcida.'),
]
export const OURS = x(
  'Teles, Nina, the pin and the scale, the mug, the bucket, the washtub, the wet floor and the night are SCPVerse creations. The dare, the chanting, Dr. Klein’s reminder, the Friday okra, the 19 °C, the weight and the stand come from the file.',
  'Teles, Nina, o pino e a balança, o caneco, o balde, a tina, o chão molhado e a noite são criação do SCPVerse. O desafio, o coro, o aviso do Dr. Klein, o quiabo de sexta, os 19 °C, o peso e o suporte vêm da ficha.',
)
