// What the thermometer of SCP-009 says, from the cold end to the hot one and then in metres. Each line carries the facts it tells,
// as numbered in folhas/009.md. Left out on purpose (part 9 of the sheet): what happens under the skin, how long the hunters lasted,
// the tests on prisoners, the drying of living things, the age and the wound of the one at the mouth of the cave.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Line = readonly [facts: string, text: Text]

export const STEAM: Line = ['12', x('It is so cold that the water has turned to steam.', 'Faz tanto frio que a água virou vapor.')]
export const WHAT: Line = ['11 15', x('This is the red water. It melts in the cold and freezes in the heat, and any ordinary water that touches it learns to do the same.', 'É a água vermelha. Ela derrete no frio e congela no calor, e a água comum que encosta nela aprende a fazer igual.')]
export const GUIDE: Line = ['12', x('The glass at the side is a thermometer. Here at the top it is colder than −100 °C, and every step down is warmer.', 'O vidro ao lado é um termômetro. Aqui no alto faz mais frio que −100 °C, e cada passo para baixo é mais quente.')]

export const RUNS: Line = ['11', x('From −100 °C up to zero, it runs.', 'De −100 °C até zero, ela corre.')]
export const LOOKS: Line[] = [
  ['9 10', x('It could pass for distilled water, if it were not bright red. The ice is red, the water is red and the steam is red. The colour shows before anything else happens, so it is the best way to find what has been contaminated.', 'Passaria por água destilada, se não fosse de um vermelho vivo. O gelo é vermelho, a água é vermelha e o vapor é vermelho. A cor aparece antes de todo o resto, e por isso é o melhor jeito de achar o que foi contaminado.')],
  ['13 14', x('Seen from the inside it matches ordinary water, except for one detail. A specialist thinks it may come from a universe with other laws. That is a guess.', 'Vista por dentro, é igual à água comum, menos num detalhe. Um especialista acha que ela pode ter vindo de um universo com outras leis. É um palpite.')],
]

export const TANK: Line[] = [
  ['1', x('A closed tank, at least 2 metres long, wide and high. The metal is an alloy that stands up to heat.', 'Um tanque fechado, com pelo menos 2 metros de comprimento, largura e altura. O metal é uma liga que aguenta calor.')],
  ['4', x('At least three machines keep it cold, and the sensors are watched all the time.', 'Pelo menos três máquinas fazem o frio, e os sensores são vigiados o tempo todo.')],
  ['53 55', x('Command thought of giving it a stricter class and decided not to. With the power on and people kept away, there should be no trouble.', 'O comando pensou em dar a ela uma classe mais severa e decidiu que não. Com a energia ligada e gente longe, não deve haver problema.')],
]
export const ALARM: Line = ['5', x('Lock the room.', 'Tranquem a sala.')]
export const FLOOD: Line = ['5', x('Any warmer than this, and the place is shut and flooded with coolant, until it is back between −30 and −25 °C.', 'Mais quente do que isto, o lugar é trancado e inundado de líquido de resfriar, até voltar para entre −30 e −25 °C.')]
export const ZERO: Line = ['11', x('The two waters trade places.', 'As duas águas trocam de lugar.')]
export const TRADE: Line[] = [
  ['11', x('The frozen puddle in the street melts. The red water goes hard.', 'A poça congelada da rua derrete. A água vermelha endurece.')],
  ['2', x('Outside of a test, it is never allowed to get this warm.', 'Fora de um teste, ela nunca pode chegar a este calor.')],
]

export const PASS: Line = ['15', x('The worst thing about it is that it passes on.', 'O pior dela é que ela passa adiante.')]
/** The list of the file: each one has already turned. The last entry is blacked out there. */
export const TAKEN: readonly Text[] = [x('ice', 'gelo'), x('steam', 'vapor'), x('tea', 'chá'), x('fruit juice', 'suco de fruta'), x('seawater', 'água do mar'), x('blood', 'sangue')]
export const LIST: Line = ['16', x('All of these have touched the red water and become red water. A seventh name is blacked out in the file.', 'Tudo isto já encostou na água vermelha e virou água vermelha. Um sétimo nome está apagado na ficha.')]
export const TIME: Line = ['17', x('It takes 3 minutes at the quickest, and hours at the slowest. It depends on the heat and on what the water is mixed with.', 'Leva 3 minutos, no mais rápido, e horas, no mais lento. Depende do calor e do que está misturado na água.')]
export const HAND: Line = ['18', x('Someone touches it, and feels almost nothing. A little warmth.', 'Alguém encosta nela e quase não sente nada. Só um calorzinho.')]
export const FROST: Line[] = [
  ['19', x('After the warmth comes frost, on the skin. The body gives off heat, and so does the red water. Together they push it past zero.', 'Depois do calorzinho vem a geada, na pele. O corpo solta calor, e a água vermelha também. Juntos, fazem ela passar de zero.')],
  ['20', x('It keeps getting hotter, faster and faster. The water inside the body goes the same way.', 'Ela esquenta cada vez mais, e cada vez mais depressa. A água de dentro do corpo vai pelo mesmo caminho.')],
]

export const SNOW: Line = ['58', x('In another universe, it snowed red for 27 minutes.', 'Em outro universo, nevou vermelho por 27 minutos.')]
export const REPORT: Line[] = [
  ['57 58', x('The report came back with SCP-507, a man who falls into other universes without meaning to. There, the red water had been tested with SCP-107, a turtle shell that turns the liquid poured into it into rain. The grass froze within minutes.', 'O relatório veio com o SCP-507, um homem que cai em outros universos sem querer. Lá, tinham testado a água vermelha com o SCP-107, um casco de tartaruga que faz chover o líquido posto dentro dele. A grama congelou em minutos.')],
  ['59 60', x('The other plants grew, turned red and put out bluish tentacles with little beads of red water. They may look like the plants of the place it comes from. Whether any of this holds for our universe is still being studied.', 'As outras plantas cresceram, ficaram vermelhas e soltaram tentáculos azulados, com gotinhas da água vermelha. Talvez se pareçam com as plantas do lugar de onde ela veio. Se isso vale para o nosso universo, ainda se estuda.')],
]

export const FOUND: Line[] = [
  ['23', x('In ours, it was found in Alaska on a 5 November. The year and the exact spot are blacked out.', 'No nosso, ela foi achada no Alasca, num 5 de novembro. O ano e o ponto exato estão apagados.')],
  ['24 25', x('A native people of the region came upon a group of seal hunters, who seem to have been shipwrecked some kilometres from the village. They were all inside the red ice. None of them was alive.', 'Um povo nativo da região encontrou um grupo de caçadores de foca, que parece ter naufragado a alguns quilômetros da aldeia. Estavam todos dentro do gelo vermelho. Nenhum estava vivo.')],
  ['29 30', x('A Foundation team went to collect samples and counted three bodies, all of them men. From the way they lay, a doctor supposed that it began with one, and that the others touched the red water while helping him back to the boat.', 'Uma equipe da Fundação foi buscar amostras e contou três corpos, todos de homens. Pela posição, um doutor supôs que tudo começou por um deles, e que os outros encostaram na água vermelha ao ajudá-lo a voltar para o barco.')],
]
export const TURN = x('The degrees end here. From now on, the glass measures metres.', 'Aqui acabam os graus. Daqui em diante, o vidro mede metros.')

/** The metres. `m` is the measure of the file, and gives the length of the red bar. */
export interface Step { m: number; mark: Text; lines: Line[] }
export const STEPS: Step[] = [
  { m: 30, mark: x('30 metres: how far any other water has to stay', '30 metros: a distância que toda outra água tem de manter'), lines: [
    ['3', x('That is the rule around the tank today. On that beach there was no tank.', 'Essa é a regra em volta do tanque, hoje. Naquela praia não havia tanque.')],
    ['31 32', x('Near the bodies, an agent called Hewes, captain of the team, finds footprints that look human. He follows them with two other agents, Whitmore and Cassidy. The footprints lead into a cave, through a crack in the ice perhaps one metre high.', 'Perto dos corpos, um agente chamado Hewes, capitão da equipe, acha pegadas que parecem de gente. Vai atrás delas com mais dois agentes, Whitmore e Cassidy. As pegadas entram numa caverna, por uma fenda no gelo de talvez um metro de altura.')],
    ['33 35', x('At the entrance, Whitmore finds one more person in the red ice. Beside the body is a harpoon gun, already fired. Hewes tells the others to shoot as little as they can, so that their guns do not get hot.', 'Na entrada, Whitmore acha mais uma pessoa no gelo vermelho. Ao lado do corpo há uma arma de arpão, já disparada. Hewes manda os outros atirarem o mínimo, para as armas não esquentarem.')],
  ] },
  { m: 5.5, mark: x('5 or 6 metres: the chamber in the cave', '5 ou 6 metros: a sala dentro da caverna'), lines: [
    ['36 38', x('It is full of red ice, and in the ice there are dozens of dead animals. Hewes sees seals and an Arctic fox. He sees no people.', 'Está cheia de gelo vermelho, e no gelo há dezenas de bichos mortos. Hewes vê focas e uma raposa-do-ártico, mas nenhuma pessoa.')],
    ['37', x('There are shouts and shots. It was a polar bear, and it was already dead.', 'Ouvem-se gritos e tiros. Era um urso-polar, e já estava morto.')],
  ] },
  { m: 3, mark: x('3 metres: the pool in the middle', '3 metros: o poço no meio da sala'), lines: [
    ['36', x('The pool is red too. Hewes cannot see the bottom, and he needs something long to measure it with.', 'O poço também é vermelho. Hewes não enxerga o fundo, e precisa de alguma coisa comprida para medir.')],
  ] },
  { m: 1.5, mark: x('1.5 metres: a spear', '1,5 metro: uma lança'), lines: [
    ['44', x('It was stuck in a spider. Hewes pulls the spear out and lowers it into the pool. More than a metre goes in without touching the bottom, and he stops before his hand gets too close.', 'Estava cravada numa aranha. Hewes arranca a lança e a desce no poço. Entra mais de um metro sem tocar o fundo, e ele para antes que a mão chegue perto demais.')],
  ] },
  { m: 1, mark: x('1 metre, at least: the spider, from leg to leg', '1 metro, no mínimo: a aranha, de uma perna à outra'), lines: [
    ['39', x('Cassidy found it, frozen. Hewes sees no animal inside the ice. The spider seems to be made of the red water itself.', 'Foi Cassidy quem a achou, congelada. Hewes não vê bicho nenhum dentro do gelo. A aranha parece feita da própria água vermelha.')],
    ['40', x('Cassidy recognises it. She has worked with SCP-3023, things that turn into spiders, and she is sure this is one of them. But those appear in Germany, a long way from here.', 'Cassidy a reconhece. Ela já trabalhou com a SCP-3023, coisas que viram aranha, e tem certeza de que esta é uma delas. Mas essas aparecem na Alemanha, muito longe dali.')],
    ['41 42', x('On the radio, Control answers that it is not possible, that the subject is secret, and that Cassidy is not to say another word about it. She mutters: so how did it get here?', 'Pelo rádio, o Controle responde que não é possível, que o assunto é secreto e que Cassidy não deve dizer mais nada sobre isso. Ela resmunga: então como veio parar aqui?')],
  ] },
  { m: 1, mark: x('1 metre again: the mouth of a tunnel', '1 metro de novo: a boca de um túnel'), lines: [
    ['45', x('Cassidy shouts from deeper in the cave. She thinks she knows where the spider came from.', 'Cassidy grita de mais fundo na caverna. Acha que sabe de onde a aranha veio.')],
    ['46 47', x('When Hewes gets there, he finds the tunnel. It has no ice inside. It is wet, with a faint light and a red puddle. Cassidy is gone. He thinks she went in. He calls her, and there is no answer.', 'Quando Hewes chega, encontra o túnel. Lá dentro não há gelo. Está molhado, com uma luz fraca e uma poça vermelha. Cassidy sumiu. Ele acha que ela entrou. Chama, e não vem resposta.')],
    ['48 49', x('Hewes wants to go in after her. Control forbids it, and says that prisoners will be sent instead. For 45 seconds the radio is silent. Then Hewes obeys and leaves with Whitmore. The recording ends there, and says nothing more about Cassidy.', 'Hewes quer entrar atrás dela. O Controle proíbe, e diz que vai mandar presos no lugar. Por 45 segundos o rádio fica em silêncio. Então Hewes obedece e vai embora com Whitmore. A gravação acaba aí, e não diz mais nada de Cassidy.')],
    ['50 27', x('Days later it was confirmed: the spider was an SCP-3023 that had never been recorded. Where it came from is blacked out. Where the red water came from is unknown.', 'Dias depois veio a confirmação: a aranha era uma SCP-3023 que nunca tinha sido registrada. De onde ela veio está apagado. De onde veio a água vermelha não se sabe.')],
  ] },
]

export const SEA: Line = ['52', x('A few metres from the sea.', 'A poucos metros do mar.')]
export const LASTMARK: Line = ['52', x('The last mark has no number, because it is blacked out in the file. It is how far the hunters, in their red ice, were from the water.', 'A última marca não tem número, porque está apagada na ficha. É a distância entre os caçadores, no gelo vermelho, e a água.')]
export const ROCK: Line[] = [
  ['51', x('The beach was bare rock, dry and cold, and almost nothing around it was contaminated.', 'A praia era de pedra nua, seca e fria, e quase nada em volta foi contaminado.')],
  ['52', x('Any closer to the sea, says the file, and it would have been an extinction.', 'Um pouco mais perto do mar, diz a ficha, e teria sido a extinção.')],
]
export const GREY = x('The sea is still grey.', 'O mar ainda está cinza.')
