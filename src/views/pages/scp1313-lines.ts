// SCP-1313: the sum and everything that is said. The sum is ours and it is a true one: every line comes out at x = 7, and
// so does the sum with a line left out. The line that is missing is never written here, on the board or for a screen reader.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** One line of the board. A term is written with these marks: + - / = x @ and digits; @ is the bear. */
export interface Line {
  row: string[]
  /** Which term goes across, and what the line looks like once it has. */
  move: number
  /** How that term is written on the other side. */
  to: string
  after: string[]
  /** What it comes to, one line below. */
  next: string[]
}
export type LineId = 'warm' | 'l1' | 'l2' | 'l4' | 'back'
export const LINES: Record<LineId, Line> = {
  warm: { row: ['x', '+4', '=', '9'], move: 1, to: '-4', after: ['x', '=', '9', '-4'], next: ['x', '=', '5'] },
  l1: { row: ['3x', '+5', '=', 'x', '+19'], move: 3, to: '-x', after: ['3x', '-x', '+5', '=', '19'], next: ['2x', '+5', '=', '19'] },
  // what comes next is on the strip that is not there
  l2: { row: ['2x', '+5', '=', '19'], move: 1, to: '-5', after: [], next: [] },
  l4: { row: ['2', 'x', '=', '14'], move: 0, to: '/2', after: ['x', '=', '14', '/2'], next: ['x', '=', '7'] },
  back: { row: ['x', '=', '@'], move: 2, to: '-@', after: ['x', '-@', '=', '0'], next: [] },
}
/** The strips, by number. The third is a card. */
export const STRIPS: Record<number, string> = { 1: '3x + 5 = x + 19', 2: '2x + 5 = 19', 4: '2x = 14', 5: 'x = 7' }

const WORD: Record<'en' | 'pt-BR', Record<string, string>> = {
  en: { '+': 'plus', '-': 'minus', '/': 'divided by', '=': 'equals', '@': 'bear' },
  'pt-BR': { '+': 'mais', '-': 'menos', '/': 'dividido por', '=': 'igual a', '@': 'ursa' },
}
/** A term, or a whole line, said aloud. */
export const spoken = (t: string | string[], L: 'en' | 'pt-BR'): string =>
  (Array.isArray(t) ? t : [t]).map((q) => q.replace(/[+\-/=@]/g, (c) => ` ${WORD[L][c]} `).replace(/(\d)x/g, '$1 x')).join(' ').replace(/\s+/g, ' ').trim()

/** Said aloud, so also recorded: h is Hutchinson on the telephone, c is the head of the Answer Key team. */
export const SAY: Record<string, { who: 'h' | 'c'; t: Text }> = {
  seven: { who: 'h', t: x('Seven? What a relief. Also a bit of a shame.', 'Deu sete? Que alívio. Que pena também.') },
  split: { who: 'h', t: x('Now split up the strips. Two in a row never go in the same envelope.', 'Agora separe as tiras. Duas seguidas nunca vão no mesmo envelope.') },
  wrote: { who: 'h', t: x('Oh. You filled it in. Leave the board alone, she is reading it.', 'Ah. Você completou. Não mexa no quadro, ela está lendo.') },
  thought: { who: 'h', t: x('Oh. You thought it through to the end. That counts too. Leave the board alone, she is reading it.', 'Ah. Você pensou até o fim. Isso também conta. Não mexa no quadro, ela está lendo.') },
  back: { who: 'h', t: x('Running it backwards does not send her back. Now she wants to see how it ends.', 'Fazer a conta ao contrário não leva a ursa embora. Agora ela quer ver como termina.') },
  wipe: { who: 'h', t: x('Rub out what you like. She is already the answer.', 'Pode apagar tudo. A resposta já é ela.') },
  who: { who: 'c', t: x('Good evening. Who got it right?', 'Boa noite. Quem foi que acertou?') },
  honey: { who: 'c', t: x('Slide the jar along the sill, as far as the crate. She will come after it.', 'Leve o pote pelo peitoril até a caixa. Ela vai atrás.') },
  go: { who: 'c', t: x('You too, madam. This way, please.', 'A senhora também. Por aqui, por favor.') },
  post: { who: 'c', t: x('Now the strips, in three envelopes. Two in a row never go together.', 'Agora as tiras, em três envelopes. Duas seguidas nunca vão juntas.') },
  pair: { who: 'c', t: x('Not those two. Side by side they start doing the sum.', 'Essas duas, não. Uma do lado da outra, elas começam a conta.') },
  pairh: { who: 'h', t: x('Not those two, they are neighbours. Together they start doing the sum.', 'Essas duas, não: são vizinhas. Juntas elas começam a conta.') },
  bath: { who: 'c', t: x('One envelope per person. And try to think about something else in the shower.', 'Um envelope para cada pessoa. E tente pensar em outra coisa no banho.') },
}
export const WHO = { h: x('Prof. Hutchinson, on the telephone', 'Prof.ª Hutchinson, ao telefone'), c: x('Answer Key team', 'Equipe do gabarito') }

/** Hutchinson's note, on both sides. */
export const NOTE = {
  first: x('Could you copy this out? Only I can read my writing. One line is missing. Leave it missing.', 'Pode passar a limpo? A minha letra só eu entendo. Falta uma linha. Deixe faltando.'),
  seven: x('Received: one sum, one step short. Thank you.', 'Recebi uma conta com um passo faltando. Obrigada.'),
  bear: x('The chair next door is iron now. And remember: thinking it through to the end also counts.', 'A cadeira da sala ao lado agora é de ferro. E lembre: pensar até o fim também conta.'),
  cross: x('Take {t} over to the other side of the equals sign. It changes sign on the way.', 'Leve {t} para o outro lado do sinal de igual. No caminho, o sinal troca.'),
  halve: x('Take the 2 over to the other side. There it cuts the 14 in half.', 'Leve o 2 para o outro lado. Lá ele corta o 14 ao meio.'),
  rub: x('Rub out the line above before you go on.', 'Apague a linha de cima antes de continuar.'),
  gap: x('Rub out the line above and the sum jumps to the next strip.', 'Apague a linha de cima e a conta pula para a próxima tira.'),
  know: x('If you already know what is missing, better still: do not write it.', 'Se você já sabe o que falta, melhor ainda: não escreva.'),
  sign: x('N. Hutchinson', 'N. Hutchinson'),
}

export const T = {
  h: x('Leave the line blank', 'Deixe a linha em branco'),
  board: x('A blackboard at night, and a dark window into the next room', 'Um quadro à noite, e uma janela escura para a sala ao lado'),
  move: x('{t}. Take it across the equals sign', '{t}. Levar para o outro lado do sinal de igual'),
  moveGap: x('{t}. It leans towards the other side. Pushing it across fills in the missing line', '{t}. Está inclinado para o outro lado. Empurrar completa a linha que falta'),
  moveBear: x('The bear, in chalk. Take her back across the equals sign', 'A ursa, em giz. Levar de volta para o outro lado do sinal de igual'),
  eraser: x('Eraser. Rub out the line above', 'Apagador. Apagar a linha de cima'),
  eraserGap: x('Eraser. Rub out the line above and skip the missing one', 'Apagador. Apagar a linha de cima e pular a que falta'),
  skipN: x('One is missing here', 'Aqui falta uma'), skip: x('skip it', 'pule esta'),
  line: x('On the board: {t}.', 'No quadro: {t}.'),
  copied: x('Below it: {t}. Rub out the line above.', 'Embaixo: {t}. Apague a linha de cima.'),
  gap: x('The next strip is missing. Rub out the line above to skip it.', 'Falta a próxima tira. Apague a linha de cima para pular.'),
  ears: x('The line is gone, but two small ears stayed. They moved down to the next x.', 'A linha saiu, mas sobraram duas orelhinhas. Elas desceram para o próximo x.'),
  bald: x('The ears crumbled into dust. It is an ordinary sum again.', 'As orelhas viraram pó. Voltou a ser uma conta comum.'),
  seven: x('x equals 7. An ordinary number.', 'x igual a 7. Um número comum.'),
  drawn: x('The chalk goes on by itself. x equals a bear, drawn from the ears down.', 'O giz continua sozinho. x é igual a uma ursa, desenhada das orelhas para baixo.'),
  lands: x('She drops off the board and lands in the next room, behind the glass. The chalk turns into brown fur.', 'Ela cai do quadro e vai parar na sala ao lado, atrás do vidro. O giz vira pelo marrom.'),
  chair: x('She sits on the chair. The chair gives up.', 'Ela se senta na cadeira. A cadeira desiste.'),
  bare: x('The board is bare. The bear is still behind the glass.', 'O quadro está vazio. A ursa continua atrás do vidro.'),
  glass: x('Knock on the glass', 'Bater no vidro'),
  huff: x('She huffs, and the glass fogs up.', 'Ela bufa e o vidro embaça.'),
  curious: x('She comes up to the glass to read the board.', 'Ela chega perto do vidro para ler o quadro.'),
  jar: x('Honey jar. Slide it along the sill to the crate with the left arrow', 'Pote de mel. Leve pelo peitoril até a caixa com a seta para a esquerda'),
  honey: x('HONEY', 'MEL'), crate: x('ANSWER', 'RESPOSTA'),
  shut: x('She walks into the crate after the honey, and the gate comes down.', 'Ela entra na caixa atrás do mel, e a grade desce.'),
  strips: x('The strips', 'As tiras'), strip: x('Strip {n}: {t}', 'Tira {n}: {t}'),
  fill: x('Fill in the line that is missing', 'Completar a linha que falta'),
  env: x('Envelope for {t}', 'Envelope para {t}'), into: x('Put strip {n} in the envelope for {t}', 'Pôr a tira {n} no envelope para {t}'),
  held: x('Strip {n} in your hand. Choose an envelope.', 'Tira {n} na mão. Escolha um envelope.'),
  inside: x('Strip {n} is in the envelope for {t}.', 'A tira {n} está no envelope para {t}.'),
  furry: x('Strips {n} and {m} are neighbours. The envelope grows fur, growls and throws one out.', 'As tiras {n} e {m} são vizinhas. O envelope cria pelo, rosna e cospe uma.'),
  end7h: x('It came to seven', 'Deu sete'),
  end7: x('One line short, the sum gives a number. With every line, from the first, it gives a bear.', 'Com uma linha a menos, a conta dá um número. Com todas, desde a primeira, dá uma ursa.'),
  end7b: x('The missing one was not hard to guess, was it?', 'A que faltava não era difícil de adivinhar, era?'),
  endBh: x('The answer now lives in the woods', 'A resposta foi solta no mato'),
  endB: x('The sum was right. It had every line, from the first, and that is what it comes to.', 'A conta estava certa. Tinha todas as linhas, desde a primeira, e é isso que ela dá.'),
  endT: x('You never even wrote the last one.', 'E a última você nem chegou a escrever.'),
  again: x('Copy it out again', 'Passar a limpo de novo'),
  sniff: x('the chalk sniffs', 'o giz funga'), growl: x('a growl inside the envelope', 'um rosnado dentro do envelope'), ring: x('a telephone', 'um telefone'), thud: x('something very heavy landing next door', 'uma coisa muito pesada caindo na sala ao lado'), crack: x('a chair giving way', 'uma cadeira cedendo'), huffs: x('a bear huffing', 'uma ursa bufando'), bars: x('a wooden gate coming down', 'uma grade de madeira descendo'),
}
export const PEOPLE: Text[] = [x('Rosa, kitchen', 'Rosa, cozinha'), x('Dr. Abreu, dentist', 'Dr. Abreu, dentista'), x('Nando, van driver', 'Nando, motorista')]

export const HERE = [
  x('Copy out the sum: drag the leaning term across the equals sign, then rub out the line above. When you reach the line that is missing, rub out the one above it and go on without filling it in.', 'Passe a conta a limpo: arraste o termo inclinado para o outro lado do sinal de igual e depois apague a linha de cima. Quando chegar à linha que falta, apague a de cima e siga sem completar.'),
  x('You do not need to know any mathematics. Each line has only one term that moves.', 'Não precisa saber matemática. Em cada linha só um termo se mexe.'),
  x('If you do fill it in, somebody comes to help. She likes honey.', 'Se você completar, vem gente ajudar. A ursa gosta de mel.'),
  x('With the keyboard: Tab chooses, Enter moves the term, Delete rubs out the line. The jar goes with the arrows.', 'No teclado: Tab escolhe, Enter leva o termo, Delete apaga a linha. O pote anda com as setas.'),
]
