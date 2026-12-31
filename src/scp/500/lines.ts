// SCP-500: everything that is written and said on the page. The keeper of the jar, the copy that got mixed in and the
// count of fifty are SCPVerse creations; the numbers of the book are the numbers of the file, from fifty-four on.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** The keeper: about fifty, exact and gentle. */
export const SAY = {
  start: x('The last line says fifty-four. Tip the jar out and let’s see if it is still true.', 'A última linha diz cinquenta e quatro. Vire o pote na bandeja e vamos ver se ainda é verdade.'),
  count: x('Count with me. On my own I stop at thirty and think about who will not get one.', 'Conte comigo. Sozinha eu paro no trinta para pensar em quem não vai receber.'),
  write: x('Now write down what is in the trough.', 'Agora escreva quantos estão na canaleta.'),
  wrong: x('Look at the rows again. There are five in each one.', 'Olhe as fileiras de novo. Cada uma tem cinco.'),
  sign: x('Now sign. Whoever comes next has only your handwriting to go by.', 'Agora assine. Quem vier depois só vai ter a sua letra para confiar.'),
  one: x('The paper has the stamp. Put one in the capsule and send it.', 'O papel tem o carimbo. Ponha um na cápsula e mande.'),
  stamped: x('That one has the level 4 stamp. It gets what it asks for.', 'Esse tem o carimbo do nível 4. Leva o que pediu.'),
  only: x('Only what the paper asks for.', 'Só o que o papel pede.'),
  calls: x('Level 2. That phone rings every week.', 'Nível 2. Esse telefone toca toda semana.'),
  other: x('A pill went into the machine and that came out. It has a number of its own now. One less for us.', 'Entrou um comprimido na máquina e saiu isso. Agora tem número próprio. Para nós, é um a menos.'),
  home: x('Two to keep at home. Everybody would like two to keep at home.', 'Dois para ter em casa. Todo mundo queria dois para ter em casa.'),
  nostamp: x('No stamp on this one. They go back to the row.', 'Esse veio sem carimbo. Voltam para a fileira.'),
  five: x('Five at once. Take the whole row.', 'Cinco de uma vez. Leve a fileira inteira.'),
  three: x('Three back. Write it down before the project changes its mind.', 'Três de volta. Anote antes que o projeto mude de ideia.'),
  cold: x('That’s all for today. It goes back to the cold, away from the light.', 'Por hoje chega. Ele volta para o frio, longe da luz.'),
  next: x('Another count. It should come to forty-nine.', 'Conferência de novo. Tem que dar quarenta e nove.'),
  full: x('Look at the last row. There is no gap in it.', 'Olhe a última fileira. Ela está completa.'),
  fifty: x('Fifty? Count again.', 'Cinquenta? Conte de novo.'),
  night: x('See that capsule? It came during the night, with no paper.', 'Está vendo aquela cápsula? Chegou de noite, sem papel.'),
  copy: x('One of them is a copy. A good one. I don’t know which either.', 'Um deles é imitação. Boa imitação. Eu também não sei qual.'),
  tree: x('SCP-038 makes them. They work about three times in ten, and a little less with every day that goes by.', 'Quem faz é o SCP-038. Funciona umas três vezes em dez, e cada dia um pouco menos.'),
  choose: x('The book wants forty-nine. There is an envelope there, if you want to take one out.', 'O livro pede quarenta e nove. Tem um envelope ali, se você quiser tirar um.'),
  cures: x('The book only counts the ones that cure. There are forty-nine of those.', 'O livro só conta os que curam. Desses, são quarenta e nove.'),
  took: x('It may have been a good one. Sign it.', 'Pode ter saído um bom. Assine.'),
  left: x('Forty-nine in the book, fifty in the trough. If that is your number, sign it.', 'Quarenta e nove no livro, cinquenta na canaleta. Se o seu número é esse, assine.'),
  last: x('Two, with a stamp. Do you want to choose which, or would you rather close your eyes?', 'Dois, com carimbo. Quer escolher quais, ou prefere fechar os olhos?'),
  signed: x('Forty-seven. That is what we signed for.', 'Quarenta e sete. Foi o que nós assinamos.'),
  end: x('Forty-seven. Sign there. It has to be your handwriting.', 'Quarenta e sete. Assine embaixo. A letra tem que ser sua.'),
  again: x('You came back. It opens at your handwriting. Count them anyway.', 'Você voltou. O livro abriu na sua letra. Conte assim mesmo.'),
  // for whoever is stuck
  'h-pot': x('The jar is that one there, with 500 on the lid. Tip it over the tray.', 'O pote é aquele ali, com 500 na tampa. Vire na bandeja.'),
  'h-push': x('Drag the spatula and push them into the trough. In fives, it is less tiring.', 'Arraste a espátula e empurre todos para a canaleta. De cinco em cinco cansa menos.'),
  'h-pick': x('Take it from the trough and put it in the capsule.', 'Pegue na canaleta e ponha na cápsula.'),
  'h-home': x('Paper without a stamp goes back the way it came. Just send the capsule.', 'Papel sem carimbo volta como veio. É só mandar a cápsula.'),
  'h-write': x('Five in each row, and two rows between one line and the next.', 'Cinco em cada fileira, e duas fileiras entre um traço e outro.'),
  'h-sign': x('Run the pen along the line. An X will do as well.', 'Passe a caneta na linha. Um X também serve.'),
  'h-sweep': x('Run the spatula down the rows, slowly.', 'Desça a espátula pelas fileiras, devagar.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

/** She counts out loud, in fives. */
export const FIVES: Record<number, Text> = {
  5: x('Five.', 'Cinco.'), 10: x('Ten.', 'Dez.'), 15: x('Fifteen.', 'Quinze.'), 20: x('Twenty.', 'Vinte.'), 25: x('Twenty-five.', 'Vinte e cinco.'),
  30: x('Thirty.', 'Trinta.'), 35: x('Thirty-five.', 'Trinta e cinco.'), 40: x('Forty.', 'Quarenta.'), 45: x('Forty-five.', 'Quarenta e cinco.'), 50: x('Fifty.', 'Cinquenta.'),
}
export const PHONE = x('It’s only a headache. Just the one.', 'É só uma dor de cabeça. Unzinho.')

export interface Slip { from: Text; ask: Text; stamp?: true }
export const SLIPS: Record<'r1' | 'r2' | 'r3' | 'home' | 'oly' | 'oret' | 'last', Slip> = {
  r1: { from: x('Experiment 447-a', 'Experimento 447-a'), ask: x('One pill.', 'Um comprimido.'), stamp: true },
  r2: { from: x('Test with SCP-208', 'Teste com o SCP-208'), ask: x('One pill.', 'Um comprimido.'), stamp: true },
  r3: { from: x('SCP-914, set to Fine', 'SCP-914, ajuste Fine'), ask: x('One pill.', 'Um comprimido.'), stamp: true },
  home: { from: x('Personal medkit', 'Maleta particular'), ask: x('Two pills, to keep at home.', 'Dois comprimidos, para ter em casa.') },
  oly: { from: x('Olympia Project', 'Projeto Olímpia'), ask: x('Five pills.', 'Cinco comprimidos.'), stamp: true },
  oret: { from: x('Olympia Project', 'Projeto Olímpia'), ask: x('We used two. Three are coming back.', 'Usamos dois. Voltam três.'), stamp: true },
  last: { from: x('Experiment 217', 'Experimento 217'), ask: x('Two pills.', 'Dois comprimidos.'), stamp: true },
}
/** The lines of the book. */
export const ROW = {
  prev: x('Last count', 'Última conferência'),
  count: x('Count', 'Conferência'),
  r1: x('Experiment 447-a', 'Experimento 447-a'),
  r2: x('SCP-208', 'SCP-208'),
  r3: x('SCP-914', 'SCP-914'),
  home: x('To keep at home', 'Para ter em casa'),
  oly: x('Olympia, five', 'Olímpia, cinco'),
  oret: x('Olympia, back', 'Olímpia, devolução'),
  last: x('Experiment 217', 'Experimento 217'),
} satisfies Record<string, Text>
export type RowKey = keyof typeof ROW

export const T = {
  h: x('How many are left?', 'Quantos restam?'),
  sub: x('Count of the jar', 'Conferência do pote'),
  keeper: x('Keeper of the jar', 'Guardiã do pote'),
  you: x('On the phone', 'No telefone'),
  pour: x('Tip into the tray', 'Virar na bandeja'),
  shake: x('Shake the jar', 'Balançar o pote'),
  tray: x('Tray. Right arrow or Enter pushes five into the trough, left arrow brings them back.', 'Bandeja. Seta para a direita ou Enter empurra cinco para a canaleta, seta para a esquerda devolve.'),
  trayPick: x('Trough. Right arrow or Enter takes one pill out, left arrow puts it back.', 'Canaleta. Seta para a direita ou Enter tira um comprimido, seta para a esquerda devolve.'),
  traySweep: x('Rows of the trough. Down arrow or Enter goes over one more row.', 'Fileiras da canaleta. Seta para baixo ou Enter passa por mais uma fileira.'),
  send: x('Send', 'Mandar'),
  eyes: x('Close my eyes', 'Fechar os olhos'),
  dark: x('Touch the rows, twice.', 'Toque nas fileiras, duas vezes.'),
  loupe: x('Go over them with the magnifier', 'Passar a lupa'),
  phone: x('Pick up the phone', 'Atender o telefone'),
  stamp: x('LEVEL 4', 'NÍVEL 4'),
  nostamp: x('level 4 stamp', 'carimbo do nível 4'),
  book: x('Book of SCP‑500', 'Livro do SCP‑500'),
  left: x('Left', 'Restam'),
  denied: x('denied', 'negado'),
  digit: x('Write the number', 'Escreva o número'),
  del: x('Rub out', 'Apagar'),
  signHere: x('Sign on the line', 'Assine na linha'),
  signB: x('Close the line', 'Fechar a linha'),
  signX: x('Sign with an X', 'Assinar com um X'),
  redo: x('Again', 'De novo'),
  recount: x('Count them again', 'Conferir outra vez'),
  restart: x('Turn back to fifty-four', 'Voltar o livro ao 54'),
  night: x('That night, the tube brings a capsule.', 'Naquela noite, o tubo traz uma cápsula.'),
  tookNote: x('46, maybe.', '46, talvez.'),
  leftNote: x('There are 48. I didn’t tell them either.', 'São 48. Eu também não contei a eles.'),
  rowOf: x('row of five, {n} so far', 'fileira de cinco, total {n}'),
  rest: x('{n} in the trough', '{n} na canaleta'),
  inCar: x('{n} in the capsule', '{n} na cápsula'),
  inEnv: x('{n} in the envelope', '{n} no envelope'),
  same: x('Red, round, a line across the middle. All of them.', 'Vermelho, redondo, um risco no meio. Todos.'),
} satisfies Record<string, Text>

export const HERE: Text[] = [
  x('Count the pills of a jar in fives, answer the requests that come through the tube, and sign for what is left.', 'Conte os comprimidos de um pote de cinco em cinco, responda aos pedidos que chegam pelo tubo e assine o número que sobrou.'),
  x('Drag the spatula to push the pills into the trough on the right. It takes five at a time and shuts until you draw back. Then take pills from the trough to the capsule by dragging or touching them.', 'Arraste a espátula para empurrar os comprimidos até a canaleta da direita. Ela aceita cinco por vez e trava até você recuar. Depois, leve comprimidos da canaleta para a cápsula arrastando ou tocando neles.'),
  x('With the keyboard: right arrow pushes five or takes one, left arrow undoes it, the digits write in the book and Enter signs.', 'No teclado: a seta para a direita empurra cinco ou tira um, a da esquerda desfaz, os números escrevem no livro e Enter assina.'),
]
export const ABOUT: Text[] = [
  x('A small plastic jar of red pills. One of them, swallowed, cures every disease a person has within two hours. How long it takes depends on how many diseases there are and how bad they are.', 'Um potinho de plástico com comprimidos vermelhos. Um deles, engolido, cura todas as doenças da pessoa em até duas horas. O tempo depende de quantas são e de quanto estão avançadas.'),
  x('Every attempt to make more has failed. SCP-038 can copy them, but the copies work about 30% of the time, and less as they get older.', 'Todas as tentativas de fabricar mais falharam. O SCP-038 consegue copiar, mas as cópias só funcionam em cerca de 30% das vezes, e menos conforme envelhecem.'),
  x('Almost every note in the file ends with how many are left. It goes from 57 down to 47. Sometimes a few come back: five that were lent all returned, and of another five, three did.', 'Quase toda anotação da ficha termina com quantos sobraram. Vai de 57 a 47. Às vezes alguns voltam: cinco emprestados voltaram todos, e de outros cinco voltaram três.'),
]
export const CONTAIN: Text[] = [
  x('Somewhere cool and dry, away from bright light.', 'Em lugar fresco e seco, longe de luz forte.'),
  x('Only staff with level 4 clearance may get to the jar, so that the pills are not wasted. Requests are made in writing, and some are denied: among them, two pills for somebody’s own medkit, and one to find out whether the jar causes an obsession.', 'Só quem tem nível 4 chega ao pote, para que nenhum comprimido seja desperdiçado. Os pedidos são feitos por escrito, e há recusas: entre elas, dois comprimidos para a maleta particular de um doutor e uma investigação para saber se o pote causa obsessão.'),
]
export const OURS = x('The keeper, the tray, the book, the tube, the copy mixed in with the others and the count of fifty are SCPVerse creations. The file mentions no such mix-up. The sums from 54 to 47, who asked and what was denied come from the file.', 'A guardiã, a bandeja, o livro, o tubo, a cópia misturada e a contagem de cinquenta são criação do SCPVerse. A ficha não fala em mistura nenhuma. A conta de 54 a 47, quem pediu e o que foi negado vêm da ficha.')
export const WARN = x('These pills only exist in fiction. Nothing on this page is medical advice.', 'Estes comprimidos só existem na ficção. Nada nesta página é orientação médica.')
