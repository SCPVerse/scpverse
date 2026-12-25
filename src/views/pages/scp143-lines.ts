// The words of SCP-143, in both languages. Okabe looks after the grove of Area-12 and speaks from beside the visitor.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const T = {
  title: x('The Bladewood Grove', 'O Bosque das Lâminas'),
  sub: x('The petals came down yesterday. Today they can be picked up.', 'As pétalas caíram ontem. Hoje dá para recolher.'),
  who: x('Okabe, who looks after the grove', 'Okabe, que cuida do bosque'),
  scene: x('A valley of cherry trees seen from a shelter, with petals on the ground. Left and right arrows choose a petal, Enter brings it to the frame, Space moves the blind.', 'Um vale de cerejeiras visto de um abrigo, com pétalas no chão. As setas para os lados escolhem uma pétala, Enter leva até a moldura, Espaço move a persiana.'),
  lower: x('Lower the blind', 'Baixar a persiana'),
  raise: x('Raise the blind', 'Levantar a persiana'),
  blow: x('Pull the bellows', 'Puxar o fole'),
  back: x('Take the slat back', 'Levar a ripa'),
  fit: x('Fit the slat', 'Encaixar a ripa'),
  again: x('Wait for the next fall', 'Esperar a próxima queda'),
  end: x('The wind has gone by. Your slat rang with the others, and in half a year the trees will let go again.', 'O vento passou. A sua ripa soou junto com as outras, e daqui a meio ano as árvores soltam tudo de novo.'),
}

export const SAY = {
  hello: x('Slide the paddle under a petal and bring it to the frame, lying flat. Never with your fingers.', 'Passe a pá por baixo de uma pétala e traga deitada até a moldura. Com o dedo, nunca.'),
  hello2: x('The slat you made held through the last fall. There is another to make. Paddle under the petal, and keep the petal flat.', 'A ripa que você fez aguentou a última queda. Falta fazer outra. Pá por baixo da pétala, e a pétala sempre deitada.'),
  slow: x('Slower. Your hand makes wind too, and wind stands a petal on edge.', 'Mais devagar. A sua mão também faz vento, e o vento põe a pétala de pé.'),
  good: x('That’s it. The blind is missing a slat, and a full frame makes one.', 'Isso. Falta uma ripa na persiana, e uma moldura cheia dá uma ripa.'),
  hear: x('Hear the glass? Wind, coming down the valley. Lower the blind.', 'Está ouvindo o vidro? É vento, descendo o vale. Baixe a persiana.'),
  three: x('Three of our people were out there picking petals, the day after a fall. A gust came up.', 'Três dos nossos estavam lá fora recolhendo pétalas, no dia seguinte a uma queda. Bateu uma rajada.'),
  days: x('It blew all that day. To go in for them, we had to wait for the wind to drop.', 'Ventou aquele dia inteiro. Para ir buscar os três, a gente teve que esperar o vento passar.'),
  paper: x('Watch the paper. While it moves, petals are still coming down.', 'Olhe o papel. Enquanto ele mexe, ainda está caindo pétala.'),
  early: x('Too soon. A petal got in and trimmed the paper. Look at the end of it.', 'Cedo demais. Entrou uma pétala e aparou o papel. Olhe a ponta dele.'),
  late: x('A petal cut the cord, and that drops the blind. You lost one from the frame.', 'Uma pétala cortou a corda, e aí a persiana cai. Você perdeu uma da moldura.'),
  late0: x('A petal cut the cord, and that drops the blind. We hung it that way on purpose.', 'Uma pétala cortou a corda, e aí a persiana cai. A gente pendurou assim de propósito.'),
  ear: x('You heard it before I did.', 'Você ouviu antes de mim.'),
  still: x('The paper is hanging straight. You can raise the blind.', 'O papel está reto. Pode levantar a persiana.'),
  fire: x('The frame is full. In the forge the wind is ours: pull the bellows.', 'A moldura encheu. Na forja o vento é nosso: puxe o fole.'),
  white: x('Past fifteen hundred degrees. Now the petals join.', 'Passou de mil e quinhentos graus. Agora as pétalas se juntam.'),
  nara: x('A family of swordsmiths in Nara taught us this. The first trees are still in their care.', 'Quem ensinou foi uma família de ferreiros de espada, em Nara. As primeiras árvores ainda estão com ela.'),
  fit: x('Seven petals, one slat. Put it where the paper is patching the blind.', 'Sete pétalas, uma ripa. Ponha no lugar onde o papel remenda a persiana.'),
  last: x('The wind is coming back. Leave the blind down and listen.', 'O vento está voltando. Deixe a persiana baixada e escute.'),
}
export type Say = keyof typeof SAY

export const CAP = {
  far: x('glass ringing, far down the valley', 'vidro tinindo, no fundo do vale'),
  hits: x('petals striking the blind', 'pétalas batendo na persiana'),
  lull: x('the ringing stops, the paper still moves', 'o tinido para, o papel ainda mexe'),
  quiet: x('silence, the paper hangs straight', 'silêncio, o papel está reto'),
  slip: x('a petal rings and cuts the grass', 'uma pétala tine e corta o capim'),
  seat: x('glass on wood', 'vidro na madeira'),
}
export const petalOf = x('Petal chosen', 'Pétala escolhida')

export const HERE = [
  x('Pick up fallen petals without making wind, and wait behind the blind when the real wind comes.', 'Recolha as pétalas caídas sem fazer vento, e espere atrás da persiana quando vier o vento de verdade.'),
  x('Drag a petal slowly to the frame. Pull the blind down by its bar or with the button, and raise it when the hanging paper stops moving.', 'Arraste a pétala devagar até a moldura. Baixe a persiana pela barra ou pelo botão, e levante quando o papel pendurado parar de mexer.'),
  x('Keyboard: left and right choose a petal, Enter brings it, Space moves the blind.', 'Teclado: as setas para os lados escolhem a pétala, Enter leva, Espaço move a persiana.'),
]

export const ABOUT = [
  x('A grove of 300 trees that look like Japanese cherry trees. The petals are pale pink, let some light through and feel as smooth as glass, with an edge that cuts like a razor. The bark is light grey.', 'Um bosque de 300 árvores parecidas com cerejeiras japonesas. As pétalas são rosa-claras, deixam passar um pouco de luz e são lisas como vidro, com uma borda que corta feito navalha. A casca é cinza-clara.'),
  x('Wood and petals are much harder than most materials and lighter than aluminium, and they still bend like ordinary wood. Above 1500 °C, separate pieces can be fused into one. They are made into armour, shields and weapons.', 'A madeira e as pétalas são bem mais duras que a maioria dos materiais e mais leves que alumínio, e ainda assim dobram como madeira comum. Acima de 1500 °C, dá para fundir pedaços separados num só. Viram armadura, escudo e arma.'),
  x('The trees grew from saplings brought in 1905 from Nara Prefecture, in Japan, where a family of swordsmiths called the original grove jinki no kodachi (刃木の木立). That family taught the Foundation to work the material, and it still tends the first trees. The Japanese government says they do not exist.', 'As árvores cresceram de mudas trazidas em 1905 da província de Nara, no Japão, onde uma família de ferreiros de espada chamava o bosque original de jinki no kodachi (刃木の木立). Essa família ensinou a Fundação a trabalhar o material e cuida das primeiras árvores até hoje. O governo japonês diz que elas não existem.'),
  x('Three staff died in the grove. They were collecting petals the day after a fall when a gust shook more of them loose, and the wind kept up all day.', 'Três funcionários morreram no bosque. Eles recolhiam pétalas no dia seguinte a uma queda quando uma rajada soltou outras, e o vento durou o dia inteiro.'),
]
export const CONTAIN = [
  x('It fills a valley beside Bio-Research Area-12. The public is kept 20 km away, and off every hilltop with a view of it.', 'Ocupa um vale ao lado da Área de Pesquisa Biológica 12. O público fica a 20 km de distância e longe de todo morro de onde dê para ver o bosque.'),
  x('Sprinklers water the trees twice a day, unless it has rained. Going in takes level 4 clearance, and standing under them takes protective gear.', 'Aspersores regam as árvores duas vezes por dia, a não ser que tenha chovido. Para entrar é preciso autorização de nível 4, e para ficar embaixo delas, equipamento de proteção.'),
  x('The petals fall twice a year. Nobody may be inside when it starts. They are collected for tests after it is over.', 'As pétalas caem duas vezes por ano. Quando começa, não pode haver gente lá dentro. Elas são recolhidas para testes depois que acaba.'),
]
export const OURS = x('Okabe, the shelter, the paddle, the forge and its bellows, the seven petals to a slat, the blind made of petals and the hanging paper are an SCPVerse creation. The file only says that the material makes good shielding, and that it can be fused.', 'A Okabe, o abrigo, a pá, a forja com o fole, as sete pétalas por ripa, a persiana feita de pétalas e o papel pendurado são criação do SCPVerse. A ficha só diz que o material serve de proteção e que dá para fundir.')
