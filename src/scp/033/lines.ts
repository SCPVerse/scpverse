// SCP-033: everything said or written on its page. The three things that may not match, the thirty metres, the times of the
// loose sheet and the fire come from the file; every sentence is ours. There is not one figure in the room, on purpose.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What the assistant says. The keys are the ones of pesquisa/falas/033.json, with "033." before them. */
export const SAY = {
  tear: x('Tear it by hand. No scissors. Scissors know what they are doing.', 'Rasga com a mão. Tesoura não. Tesoura sabe o que está fazendo.'),
  square: x('My square fits that corner. Too nice. Spoil it.', 'O esquadro encaixou nesse canto. Bonito demais. Estraga.'),
  square2: x('Still a square corner there. Go in at a slant.', 'Ainda tem canto reto ali. Entra enviesado.'),
  along: x('Those two sides run the same way. Tilt one of them.', 'Esses dois lados correm juntos. Entorta um deles.'),
  same: x('One bit of string fits both those sides. Take some off one.', 'O mesmo barbante serve nesses dois lados. Tira um pedaço de um.'),
  small: x('Too small now, it needs room. Here, have another sheet.', 'Ficou pequena, ele precisa de espaço. Toma outra folha.'),
  spare: x('Too small for it now. Take this one, I tore it yesterday.', 'Ficou pequena para ele. Toma esta, que eu rasguei ontem.'),
  ugly: x('What an ugly sheet. That is just what I need.', 'Que folha feia. É dessa que eu preciso.'),
  copy: x('I dictate with my back to you. Rub the charcoal all over the paper, and do not try to read it.', 'Eu dito de costas. Passa o carvão no papel todo e não tenta ler.'),
  sum: x('It is a plain whole number. We left it out, and then we built everything without it.', 'É um número inteiro, bem comum. Ficou de fora, e nós construímos tudo sem ele.'),
  shelf: x('The professor used to picture a shelf with no gap left, and somebody arriving with one more book.', 'O professor falava de uma estante sem nenhum vão, e de alguém chegando com mais um livro.'),
  find: x('See it run to the longest side? It is looking for a way out. Tear a strip off there.', 'Viu como ele corre para o lado mais comprido? Procura uma saída. Rasga uma tira dali.'),
  found1: x('Now it has found a square corner. Tear where it is.', 'Agora ele achou um canto reto. Rasga onde ele está.'),
  found2: x('It has found two sides that match. Tear one of them.', 'Ele achou dois lados que combinam. Rasga um.'),
  calm: x('There. With nothing to hold on to, it stays quiet for a few days.', 'Pronto. Sem ter onde se agarrar, ele fica quieto por uns dias.'),
  office: x('Who left printer paper in here? It is already coming through. Put that in the stove.', 'Quem deixou papel de impressora aqui? Já está passando para ele. Põe no fogão.'),
  burned: x('Thank you. Paper made by a machine is all doors.', 'Obrigada. Papel feito em máquina é cheio de porta.'),
  board: x('Do not try to read it. It has changed already.', 'Não tenta ler. Já mudou.'),
  gone: x('It has faded off the board. I will write it out again.', 'Sumiu do quadro sozinho. Eu escrevo de novo.'),
  turn: x('Wait. It has to stay thirty metres from any computer. What is that in front of you?', 'Espera. Ele tem que ficar a trinta metros de qualquer computador. O que é isso na sua frente?'),
  turnHand: x('Wait. It has to stay thirty metres from any computer. What is that in your hand?', 'Espera. Ele tem que ficar a trinta metros de qualquer computador. O que é isso na sua mão?'),
  lend: x('The page has no room for it either. Lend it the shape of your sheet: hold it up to the edge.', 'A página também não tem lugar para ele. Empresta a forma da sua folha: encosta na borda.'),
  done: x('That is it. Now the page is as ugly as the sheet, and it can rest.', 'Isso. Agora a página está tão feia quanto a folha, e ele sossega.'),
  again: x('Another one, then. This sheet is far too tidy as well.', 'Mais uma, então. Essa folha também está certinha demais.'),
  back: x('Your sheet is still holding it. The page kept the shape, look.', 'A sua folha ainda está segurando. E a página ficou com a forma dela, olha.'),
  late: x('You were gone for days. The paper shrank and it found a way out. Tear a strip off there.', 'Você sumiu uns dias. O papel encolheu e ele achou uma saída. Rasga uma tira dali.'),
  stuck: x('Shut your eyes and pull, from one edge to the other.', 'Fecha os olhos e puxa, de uma beirada até a outra.'),
  stuck2: x('Even a tap on the edge will tear a strip off.', 'Até um toque na beirada já rasga uma tira.'),
}
export type Key = keyof typeof SAY

/** Trees that grow in both languages. The vaults are named after them. */
export const TREES = [x('Cedar', 'Cedro'), x('Willow', 'Salgueiro'), x('Walnut', 'Nogueira'), x('Fig tree', 'Figueira'), x('Olive', 'Oliveira'), x('Laurel', 'Loureiro')]

export const T = {
  h1: x('Tear this sheet, badly', 'Rasgue esta folha bem torta'),
  note: x('So that it can rest', 'Para ele sossegar'),
  rule: [x('no square corner', 'nenhum canto reto'), x('no two sides that run the same way', 'nenhum lado na direção de outro'), x('no two sides the same length', 'nenhum lado do tamanho de outro')],
  her: x('The assistant', 'A assistente'),
  side: x('Side', 'Lado'),
  board: x('Blackboard', 'Quadro-negro'),
  off: x('Loose sheet of printer paper: put it in the stove', 'Folha solta de impressora: pôr no fogão'),
  rub: x('Rub the charcoal on the paper', 'Passar o carvão no papel'),
  lend: x('Hold the sheet up to the edge of the page', 'Encostar a folha na borda da página'),
  how: x('Left and right tilt, up and down go deeper, Enter tears', 'Esquerda e direita inclinam, cima e baixo mudam a largura, Enter rasga'),
  left: x('Still matches', 'Ainda combina'),
  none: x('Nothing on the sheet matches any more', 'Nada mais combina na folha'),
  here: x('the signs are pressed against it', 'os símbolos estão encostados nele'),
  corner: x('corner', 'canto'), square: x('square', 'reto'),
  along: x('run the same way', 'correm na mesma direção'), same: x('are the same length', 'têm o mesmo tamanho'),
  wet: x('The straight edge of the page begins to drip.', 'A borda reta da página começa a escorrer.'),
  still: x('The dripping stops. The page has the crooked outline of your sheet.', 'Para de escorrer. A página está com o contorno torto da sua folha.'),
  book: x('Vault notebook', 'Caderno dos cofres'),
  tree: x('I have given up on numbering the vaults. Yours is called {t}.', 'Desisti de numerar os cofres. O seu se chama {t}.'),
  due: x('New paper by {d}. Sooner or later it finds something that matches.', 'Papel novo até {d}. Uma hora ele acha alguma coisa que combina.'),
  burnt: x('Blackboard burned, as always.', 'Quadro queimado, como sempre.'),
  loose: x('I burned the printer sheet too. It was soaking wet.', 'Queimei também a folha de impressora. Estava encharcada.'),
  looseDry: x('I burned the printer sheet too, to be safe.', 'Queimei também a folha de impressora, por garantia.'),
  shape: x('Outline of the sheet you tore', 'Contorno da folha que você rasgou'),
  again: x('Take another sheet', 'Pegar outra folha'),
}
const SIDES: Record<string, Text> = { t: x('top', 'de cima'), r: x('right', 'da direita'), b: x('bottom', 'de baixo'), l: x('left', 'da esquerda'), tr: x('top right', 'de cima, à direita'), br: x('bottom right', 'de baixo, à direita'), bl: x('bottom left', 'de baixo, à esquerda'), tl: x('top left', 'de cima, à esquerda') }
/** A direction in words, from the angle seen from the middle of the sheet. */
export const where = (a: number) => SIDES[['r', 'br', 'b', 'bl', 'l', 'tl', 't', 'tr'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]]

export const HERE: Text[] = [
  x('Tear the sheet until it has no square corner, no two sides that run the same way and no two of the same length. The number needs a place where nothing matches.', 'Rasgue a folha até não sobrar canto reto, nem dois lados na mesma direção, nem dois do mesmo tamanho. O número precisa de um lugar onde nada combine.'),
  x('Pull across the paper from one edge to another, or tap an edge to take off a strip. On the keyboard, Tab picks a side, the arrows tilt it and Enter tears. When she is speaking, a tap or Enter moves on.', 'Puxe pelo papel de uma beirada até a outra, ou toque numa beirada para tirar uma tira. No teclado, Tab escolhe o lado, as setas inclinam e Enter rasga. Quando ela estiver falando, um toque ou Enter passa adiante.'),
]
export const OURS = x(
  'The assistant, the square, the laths and the string, tearing by hand, the signs that run to what matches, the edge of the page that gives way and the vaults named after trees are SCPVerse creations. The crooked handmade paper, the thirty metres, the lock without a combination, the times of the loose sheet and the burned board come from the file, where the value is never told. Neither do we.',
  'A assistente, o esquadro, as varetas e o barbante, o rasgo com a mão, os símbolos que correm para o que combina, a borda da página que cede e os cofres com nome de árvore são criação do SCPVerse. O papel torto feito à mão, os trinta metros, a fechadura sem combinação, os tempos da folha solta e o quadro queimado vêm da ficha, que nunca diz o valor. Nós também não.',
)
export const FILE = {
  about: [
    x('SCP-033 is a field of mathematical signs, from the simplest to some that only specialists can follow. Together they come to a whole number that mathematics had never noticed. The file blacks out the two numbers it sits between.', 'O SCP-033 é um campo de símbolos matemáticos, dos mais simples a alguns que só especialista entende. Juntos, eles dão um número inteiro que a matemática nunca tinha notado. A ficha cobre com tarja os dois números entre os quais ele fica.'),
    x('Everything we calculate was worked out without it. When it gets into something built that way, the figures go wrong first and then the thing itself: a sheet of ordinary paper gets wet, turns to pulp and is gone in 1,280 seconds. The sheet lying next to it takes twice as long.', 'Tudo o que calculamos foi feito sem ele. Quando ele entra em algo montado assim, primeiro falham as contas e depois a própria coisa: uma folha de papel comum fica molhada, vira uma pasta e some em 1.280 segundos. A folha que estava ao lado leva o dobro.'),
    x('Professor Hutchinson, who studied it, thinks it means no harm. It tries to fit in with our numbers, and there is no space.', 'O professor Hutchinson, que o estudou, acha que ele não quer estragar nada. Ele tenta se encaixar entre os nossos números, e não há espaço.'),
  ],
  contain: [
    x('It is kept on a single sheet made by hand, with no parallel sides, no right angles and no two sides of the same length. The best guess is that it gets lost looking for a pattern.', 'Fica numa única folha feita à mão, sem lados paralelos, sem ângulo reto e sem dois lados do mesmo tamanho. O melhor palpite é que ele se perde procurando um padrão.'),
    x('The sheet goes into a vault with a lock and no combination, at least 30 metres from any computer or recorder.', 'A folha vai para um cofre com chave e sem combinação, a pelo menos 30 metros de qualquer computador ou gravador.'),
    x('To be studied it is copied onto a blackboard that is just as crooked. After 2,000 seconds it goes to a new sheet, and the board is burned.', 'Para estudo, ele é copiado num quadro igualmente torto. Aos 2.000 segundos passa para uma folha nova, e o quadro é queimado.'),
  ],
}
