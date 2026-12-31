// Every word of SCP-002, in both languages. What is ours and not the file's is said in OURS, one by one.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: [Text, Text] = [
  x('You send things through the hatch and compare the photographs of the room, before and after. Touch what is new.', 'Você manda coisas pela escotilha e compara as fotos da sala, antes e depois. Toque no que é novo.'),
  x('To swap the two photographs: hold the picture, slide it sideways, use the two buttons or the left and right arrows. Space or Enter presses the button in focus. If you stop, the page shows you the next step after a while.', 'Para trocar as fotos: segure a imagem, deslize para o lado, use os dois botões ou as setas para a esquerda e para a direita. Espaço ou Enter aperta o botão em foco. Se você parar, a página mostra o próximo passo depois de um tempo.'),
]

export const T = {
  h: x('The “Living” Room', 'O Quarto “Vivo”'),
  stage: x('The warehouse of SCP-002', 'O galpão do SCP-002'),
  open: x('From outside, a lump of flesh the size of a room. Inside, a cheap flat, already furnished. Seven members of staff have vanished in there. This is the day one of them went in.', 'Por fora, um caroço de carne do tamanho de um quarto. Por dentro, um apartamento barato, já mobiliado. Sete pessoas da equipe sumiram lá dentro. Este é o dia em que uma delas entrou.'),
  task: x('Send something through the hatch and compare the photographs.', 'Mande uma coisa pela escotilha e compare as fotos.'),
  task2: x('Now the other one.', 'Agora o outro.'),
  cage: x('A live monkey', 'Um macaco vivo'),
  bed: x('A dead body', 'Um cadáver'),
  person: x('A living person', 'Uma pessoa viva'),
  sendCage: x('Send the monkey through the hatch', 'Mandar o macaco pela escotilha'),
  sendBed: x('Send the dead body through the hatch', 'Mandar o cadáver pela escotilha'),
  enter: x('Send them in', 'Mandar entrar'),
  hatch: x('The hatch', 'A escotilha'),
  first: x('First the cage and the trolley.', 'Primeiro a gaiola e a maca.'),
  goes: x('In it goes.', 'Vai para dentro.'),
  hatchSay: x('It is open. Send something in.', 'Está aberta. Mande uma coisa.'),
  heads: x('There is a covered body here and, in the report, the killing of villagers.', 'Tem um cadáver coberto e, no laudo, uma matança numa aldeia.'),
  onlyThen: x('Neither did anything. That leaves a living person.', 'Nenhum dos dois fez efeito. Falta testar com uma pessoa viva.'),
  tied: x('They clip a rope to their belt and go in. You hold the other end.', 'A pessoa prende uma corda no cinto e entra. Você segura a outra ponta.'),
  runs: x('The rope runs.', 'A corda corre.'),
  stops: x('The rope has stopped.', 'A corda parou.'),
  pull: x('Pull the rope', 'Puxar a corda'),
  pullDo: x('Pull it downwards.', 'Puxe para baixo.'),
  notUp: x('It comes when pulled down.', 'Ela vem para baixo.'),
  light: x('It weighs almost nothing.', 'Quase não pesa.'),
  belt: x('The belt came back fastened and empty.', 'O cinto voltou fechado, sem ninguém.'),
  toPhoto: x('See the next photograph', 'Ver a foto seguinte'),
  skip: x('Skip', 'Pular'),

  before: x('Before', 'Antes'),
  after: x('After', 'Depois'),
  today: x('The latest one', 'A mais nova'),
  same: x('Nothing changed', 'Nada mudou'),
  what: x('What changed? Touch what is new.', 'O que mudou? Toque no que é novo.'),
  noCage: x('Nothing changed. Animals do nothing to it, not even monkeys and apes.', 'Nada mudou. Bicho não faz efeito, nem macaco.'),
  noBed: x('Nothing changed. Dead bodies do nothing to it either.', 'Nada mudou. Cadáver também não faz efeito.'),
  there: x('was already there in the first photograph.', 'já estava na primeira foto.'),
  thereMany: x('were already there in the first photograph.', 'já estavam na primeira foto.'),
  empty: x('Nothing new there.', 'Aí não tem nada novo.'),
  look: x('It did. Check the floor, and beside the sofa.', 'Mudou. Olhe o chão e o lado do sofá.'),
  more: x('One more thing.', 'Tem mais uma coisa.'),
  more2: x('There is more.', 'Ainda tem mais coisa nova.'),
  back: x('Back to the warehouse', 'Voltar ao galpão'),
  goPerson: x('Back to the hatch', 'Voltar à escotilha'),

  lens: x('Two new things, and the room looks nicer. Hold the glass over each one.', 'Duas coisas novas, e a sala ficou mais bonita. Passe a lupa em cada uma.'),
  lensLamp: x('Glass on the lamp', 'Lupa no abajur'),
  lensRug: x('Glass on the rug', 'Lupa no tapete'),
  close: x('Look closer', 'Olhar de perto'),
  lensWin: x('From outside, this window does not exist.', 'Do lado de fora, esta janela não existe.'),
  bone: x('From a distance, turned wood. Up close, carved bone.', 'De longe, madeira torneada. De perto, osso esculpido.'),
  hair: x('From a distance, wool. Up close, woven hair.', 'De longe, lã. De perto, cabelo trançado.'),
  dna: x('Every object tested in the room has DNA that is separate or in pieces.', 'Cada objeto testado da sala tem um DNA separado ou em pedaços.'),
  toPile: x('See the other photographs', 'Ver as outras fotos'),

  pile: x('These are the photographs of the following days, up to the latest.', 'Estas são as fotos dos dias seguintes, até a mais nova.'),
  next: x('Next photograph', 'Próxima foto'),
  latest: x('This is the latest photograph.', 'Esta é a foto mais nova.'),
  turn: x('Turn it over', 'Virar a foto'),
  verso: x('Seven members of staff have vanished to date. The file does not say who they were.', 'Até hoje, sete pessoas da equipe sumiram. A ficha não diz quem eram.'),
  toPast: x('See the first time', 'Ver a primeira vez'),

  past: x('Before it came here, in northern Portugal. General Mulhausen sent in three men from the village, one at a time. All three vanished.', 'Antes de vir para cá, no norte de Portugal. O general Mulhausen mandou entrar três homens da aldeia, um de cada vez. Os três sumiram.'),
  pastDo: x('When it was time to take it away, four guards stood round the hatch. Compare.', 'Na hora de levar embora, quatro guardas estavam em volta da escotilha. Compare.'),
  drawn: x('The four guards were pulled inside and vanished at once.', 'Os quatro guardas foram puxados para dentro e sumiram na hora.'),
  toRoom: x('See the room that day', 'Ver a sala naquele dia'),
  roomDo: x('The room, before and after the four guards. Compare.', 'A sala, antes e depois dos quatro guardas. Compare.'),
  grown: x('New furniture. The place was starting to look like a flat. That sofa was already there when you arrived.', 'Móveis novos. O lugar começava a parecer um apartamento. Aquele sofá já estava lá quando você chegou.'),
  toEnd: x('Back to the latest photograph', 'Voltar à foto mais nova'),
  truth: x('Everything suggests that the furniture is the people.', 'Tudo indica que os móveis são as pessoas.'),
  truth2: x('When somebody vanishes in there, the room gains furniture. With animals and dead bodies nothing happens: it seems to work only with living people.', 'Quando alguém some lá dentro, a sala ganha móveis. Com bicho e com cadáver nada acontece: parece que só funciona com gente viva.'),
  report: x('Read the report', 'Ler o laudo da vistoria'),
  again: x('Inspect again', 'Refazer a vistoria'),

  capDoor: x('[iron door closing]', '[porta de ferro fechando]'),
  capWheel: x('[a wheel turning]', '[volante girando]'),
  capRope: x('[rope running over iron]', '[corda correndo no ferro]'),
  capShot: x('[camera click]', '[clique da câmera]'),
  capBreath: x('[a long breath]', '[uma respiração longa]'),
} satisfies Record<string, Text>

export type Thing = 'curtain' | 'sofa' | 'table' | 'chair' | 'lampA' | 'rug' | 'lampB' | 'tv' | 'radio' | 'bean' | 'books' | 'toys' | 'plant' | 'window'
/** Name with its article, and whether it is one thing or several. */
export const NAME: Record<Thing, Text & { many?: boolean }> = {
  sofa: x('The sofa', 'O sofá'), table: x('The table', 'A mesa'), chair: x('The chair', 'A cadeira'), curtain: { ...x('The curtains', 'A cortina') }, window: x('The window', 'A janela'),
  lampA: x('The lamp', 'O abajur'), rug: x('The rug', 'O tapete'), lampB: x('The second lamp', 'O segundo abajur'), tv: x('The television', 'A televisão'), radio: x('The radio', 'O rádio'), bean: x('The beanbag', 'O pufe'), books: x('The books', 'Os livros'), toys: x('The toys', 'Os brinquedos'), plant: x('The plant', 'A planta'),
}
/** What is said when each new thing is found. */
export const FOUND: Partial<Record<Thing, Text>> = {
  lampA: x('A lamp, already on.', 'Um abajur, já aceso.'), rug: x('A rug.', 'Um tapete.'), lampB: x('Another lamp.', 'Mais um abajur.'), tv: x('A television.', 'Uma televisão.'), radio: x('A radio.', 'Um rádio.'),
  bean: x('A beanbag chair.', 'Um pufe.'), books: x('Three books, in a language nobody recognises.', 'Três livros, numa língua que ninguém reconhece.'), toys: x('Four children’s toys.', 'Quatro brinquedos de criança.'), plant: x('A small potted plant.', 'Um vasinho de planta.'),
}
/** The later photographs: the picture, what is new in it, and where to look for whoever sees nothing. */
export const LATER: [string, Thing[], Text][] = [
  ['f-radio', ['lampB', 'tv', 'radio'], x('It did. Check the table and the right corner.', 'Mudou. Olhe a mesa e o canto direito.')],
  ['f-books', ['bean', 'books'], x('It did. Check the floor and the table.', 'Mudou. Olhe o chão e a mesa.')],
  ['hoje', ['toys', 'plant'], x('It did. Check the rug and the window.', 'Mudou. Olhe o tapete e a janela.')],
]

// ------------------------------------------------------------------ the inspection report, to read
type Row = [Text, Text]
export const R = {
  h: x('Property inspection report', 'Laudo de vistoria do imóvel'),
  copy: x('2nd copy', '2ª via'),
  photo: x('The room today. Touch a piece to find it in the list.', 'A sala hoje. Toque numa peça para achar na lista.'),
  alt: x('Photograph of the room today: a small flat with wallpaper, a window, a sofa, a table and everything listed beside it.', 'Foto da sala hoje: um apartamento pequeno com papel de parede, janela, sofá, mesa e tudo o que está na lista ao lado.'),

  house: x('1. The property', '1. O imóvel'),
  houseRows: [
    [x('Property', 'Imóvel'), x('SCP-002', 'SCP-002')],
    [x('Outside', 'Por fora'), x('A lump of flesh that looks like a tumour. About 60 cubic metres.', 'Um caroço de carne, com jeito de tumor. Uns 60 metros cúbicos.')],
    [x('Way in', 'Entrada'), x('One iron hatch, on one side.', 'Uma escotilha de ferro, de um dos lados.')],
    [x('Inside', 'Por dentro'), x('An ordinary cheap flat, not very big.', 'Um apartamento barato e comum, não muito grande.')],
    [x('Windows', 'Janelas'), x('One, in a wall of the room. From outside there is no window at all.', 'Uma, numa parede da sala. Do lado de fora não existe janela nenhuma.')],
    [x('Missing', 'Sumiços'), x('Seven members of staff, to date. The file does not say whether the four guards in Portugal are among them.', 'Sete pessoas da equipe, até hoje. A ficha não diz se os quatro guardas de Portugal estão nessa conta.')],
  ] as Row[],

  plan: x('Floor plan of the flat. Outside, where the window should be, there is only flesh.', 'Planta do apartamento. Por fora, no lugar da janela, só tem carne.'),
  planAlt: x('Floor plan of the flat inside the lump: one room, one window in the wall, and the round hatch on the opposite side.', 'Planta do apartamento dentro do caroço: uma sala, uma janela na parede e a escotilha redonda do lado oposto.'),
  planWin: x('window', 'janela'), planHatch: x('hatch', 'escotilha'),

  goods: x('2. The furniture', '2. A mobília'),
  goodsP: x('Up close, it is carved bone, woven hair and other things that a human body makes. In every object tested so far, the laboratory found separate DNA, whole or in pieces.', 'De perto, é osso esculpido, cabelo trançado e outras coisas que o corpo humano produz. Em cada objeto testado até agora, o laboratório achou um DNA separado, inteiro ou em pedaços.'),
  here: x('Appeared since it came here', 'Apareceu depois que veio para cá'),
  hereList: [
    ['lampA', x('Two lamps', 'Dois abajures')], ['rug', x('One rug', 'Um tapete')], ['tv', x('One television', 'Uma televisão')], ['radio', x('One radio', 'Um rádio')], ['bean', x('One beanbag chair', 'Um pufe')],
    ['books', x('Three books in an unknown language', 'Três livros numa língua desconhecida')], ['toys', x('Four children’s toys. The file does not explain them', 'Quatro brinquedos de criança. A ficha não explica')], ['plant', x('One small potted plant', 'Um vasinho de planta')],
  ] as [Thing, Text][],
  came: x('Already there when it came', 'Já estava quando chegou'),
  cameList: [['sofa', x('Sofa', 'Sofá')], ['table', x('Table', 'Mesa')], ['chair', x('Chair', 'Cadeira')], ['curtain', x('Curtains', 'Cortina')]] as [Thing, Text][],
  tests: x('What makes the room change', 'O que faz a sala mudar'),
  testRows: [
    [x('Live animals', 'Bicho vivo'), x('Nothing happens, not even with apes.', 'Nada acontece, nem com macacos grandes.')],
    [x('Dead bodies', 'Cadáver'), x('Nothing happens.', 'Nada acontece.')],
    [x('Living people', 'Gente viva'), x('They may vanish, and then the room gains furniture. It turns organic matter into things for the house, and it seems that only a living person sets it off.', 'Pode sumir, e aí a sala ganha móveis. Ela transforma matéria orgânica em coisas de casa, e parece que só uma pessoa viva faz isso começar.')],
  ] as Row[],

  power: x('3. Electricity and air', '3. Luz e ar'),
  powerP: x('The lump stays plugged in all the time, as if it were charging. The air pressure round it is kept lower than outside, so that air only goes in.', 'O caroço fica ligado na tomada o tempo todo, como se estivesse carregando. A pressão do ar em volta dele é sempre mais baixa que a de fora, para o ar só entrar.'),
  outage: x('If the power goes out', 'Se a luz cair'),
  outageList: [
    x('Close the emergency barrier between the lump and the rest of the building.', 'Feche a barreira de emergência entre o caroço e o resto do prédio.'),
    x('Get everybody out of the area around it.', 'Tire todo mundo da área em volta.'),
    x('When the power is back, flash the area with X-rays and ultraviolet light, one after the other, until the lump is plugged in and charging again.', 'Quando a luz voltar, dispare na área clarões de raio X e de ultravioleta, um depois do outro, até o caroço estar de novo na tomada, carregando.'),
  ],

  visits: x('4. Visits', '4. Visitas'),
  visitRows: [
    [x('Within 20 metres', 'A menos de 20 metros'), x('Two people or more, touching each other all the time. Near the lump the senses can go dull or be deceived, and touch is how you know that the other person is there.', 'Duas pessoas ou mais, encostadas uma na outra o tempo todo. Perto do caroço os sentidos podem falhar ou ser enganados, e o toque é o que garante que a outra pessoa está ali.')],
    [x('To go in', 'Para entrar'), x('Level 3 or higher. The higher the number, the more a person may see and enter. Anybody below that needs written permission from two Level 4 administrators who work somewhere else.', 'Nível 3 para cima. Quanto maior o número, mais a pessoa pode ver e entrar. Quem está abaixo disso precisa de autorização por escrito de dois administradores de Nível 4 que trabalhem em outro lugar.')],
    [x('If it is a commander', 'Se for um chefe'), x('A commander who is given that permission first hands over rank and access, and goes with at least five Level 3 guards. Afterwards they are taken at least 5 km away, for 72 hours in isolation and a psychological examination. They get the rank back only if they pass.', 'O chefe que recebe essa autorização entrega antes o posto e o acesso, e vai com pelo menos cinco seguranças de Nível 3. Depois é levado para pelo menos 5 km dali, para 72 horas de isolamento e um exame psicológico. Só recebe o posto de volta se for aprovado.')],
  ] as Row[],

  came2: x('5. How it got here', '5. Como chegou aqui'),
  story: [
    x('The lump fell from space in northern Portugal and opened a small crater. It came inside a thick shell of rock. The shell cracked in the fall, and the flesh showed.', 'O caroço caiu do espaço no norte de Portugal e abriu uma cratera pequena. Vinha dentro de uma casca grossa de pedra. A casca rachou na queda, e a carne apareceu.'),
    x('A farmer found the crater and told the village elder. A Level 4 agent who worked in the region noticed a little radiation.', 'Um agricultor achou a cratera e avisou o ancião da aldeia. Um agente de Nível 4 que trabalhava na região notou um pouco de radiação.'),
    x('General Mulhausen came with a security team, put the lump in a large container and tested it on people from the village. Three men went in, one at a time. All three vanished.', 'O general Mulhausen veio com uma equipe de segurança, pôs o caroço num contêiner grande e testou com gente da aldeia. Três homens entraram, um de cada vez. Os três sumiram.'),
    x('So that nobody outside would know, Mulhausen ordered the witnesses killed: about a third of the village.', 'Para que ninguém de fora soubesse, Mulhausen mandou matar as testemunhas: cerca de um terço da aldeia.'),
    x('While they were getting it ready to travel, four guards were pulled inside, nobody knows how, and vanished at once. After that the room had new furniture and was starting to look like a flat.', 'Na preparação da viagem, quatro guardas foram puxados para dentro, ninguém sabe como, e sumiram na hora. Depois disso a sala tinha móveis novos e começava a parecer um apartamento.'),
    x('The guards who were left put on protective suits and loaded the container onto a cargo ship.', 'Os guardas que sobraram vestiram trajes de proteção e puseram o contêiner num navio de carga.'),
  ],

  keeper: x('6. Who went to collect it', '6. Quem foi buscar'),
  keeperName: x('General Mulhausen', 'General Mulhausen'),
  cut: x('passage censored', 'trecho censurado'),
  keeperP: [
    x('In the report on the find, which carries his name, these two passages are censored. Right after them, it already speaks of the general’s termination. It does not say who ordered it, or why.', 'No relatório da descoberta, que leva o nome dele, estes dois trechos estão censurados. Logo depois, já fala da eliminação do general. Não diz quem mandou, nem por quê.'),
    x('After that, Foundation staff secured the lump again and brought it here. Since his case, nobody below Level 3 has access to the container without the approval of at least two people from Level 4.', 'Depois disso, a equipe da Fundação prendeu o caroço de novo e o trouxe para cá. Desde o caso dele, quem está abaixo do Nível 3 só tem acesso ao contêiner com a aprovação de pelo menos duas pessoas de Nível 4.'),
  ],

  cls: x('7. Class', '7. Classe'),
  left: x('What the original also has', 'O que o original tem a mais'),
  leftList: [
    x('The rules exactly as staff receive them, in the dry language of the Foundation.', 'As regras do jeito que a equipe recebe, na língua seca da Fundação.'),
    x('The Mulhausen Report as a separate document, with its number and the code of the order against the village.', 'O Relatório Mulhausen como documento à parte, com o número dele e o código da ordem contra a aldeia.'),
    x('The places the file blacks out: where the lump was first taken, and where it is today.', 'Os lugares que a ficha risca: para onde o caroço foi levado primeiro e onde está hoje.'),
  ],
  kin: x('Go on from here', 'Continue por aqui'),
  kinList: [
    ['3008', x('The Shop With No Exit', 'A Loja Sem Saída'), x('A furniture shop with no end. People go in and do not find the door again.', 'Uma loja de móveis que não acaba. Quem entra não acha mais a porta.')],
    ['610', x('The Flesh that Hates', 'A Carne que Odeia'), x('Flesh again. This one spreads, over whole villages.', 'Carne, outra vez. Esta se espalha e toma aldeias inteiras.')],
  ] as [string, Text, Text][],
}

export const OURS = x(
  'Ours on this page: the inspection and its photographs, the way the two tests are carried out, the person with the belt and the rope, and that this person is one of the seven. Also the order in which the things appeared, in which photographs, and which piece is made of bone and which of hair. The file does not link any object to any person. About Portugal it only says that there was new furniture after the four guards: the almost empty room before them, with a chair and curtains, and the sofa and the table after them are our choice. So are the look of the lump, the floor plan, the crate, the straps and where the guards were standing. The photographs are drawn by code.',
  'É nosso nesta página: a vistoria e as fotos, o jeito como os dois testes são feitos, a pessoa com o cinto e a corda, e que essa pessoa é uma das sete. Também a ordem em que as coisas apareceram, em quais fotos, e qual peça é de osso e qual é de cabelo. A ficha não liga nenhum objeto a nenhuma pessoa. De Portugal, ela só diz que havia móveis novos depois dos quatro guardas: a sala quase vazia de antes, com uma cadeira e a cortina, e o sofá e a mesa de depois são escolha nossa. Também são nossos o desenho do caroço, a planta do apartamento, o caixote, as cintas e o lugar onde os guardas estavam. As fotos são desenhadas por código.')
export const WARN = x('This file deals with the killing of villagers, a dead body and objects made from human remains.', 'Esta ficha fala da matança de moradores de uma aldeia, de um cadáver e de objetos feitos de restos humanos.')
