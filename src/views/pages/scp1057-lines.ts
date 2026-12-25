// SCP-1057: every word on the page. The voices are in pesquisa/falas/1057.json, with the same texts.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** keep: who has looked after the tank for years · boy: the trainee · acct: accounting, on the telephone */
export type Who = 'keep' | 'boy' | 'acct'
export const WHO: Record<Who, Text> = {
  keep: x('Keeper', 'Tratadora'),
  boy: x('Trainee', 'Estagiário'),
  acct: x('Accounting, on the phone', 'Contabilidade, ao telefone'),
}
/** How each line sounds, for whoever records it. */
export const LINES = {
  where: { by: 'boy', ...x('But where is it?', 'Mas cadê?') },
  isnt: { by: 'keep', ...x('It isn’t. That’s the one.', 'Não está. É esse mesmo.') },
  lamp: { by: 'keep', ...x('Pull the lamp down and look at the floor of the tank.', 'Puxa a luminária para baixo e olha o fundo do tanque.') },
  seen: { by: 'keep', ...x('That bright patch going by? That’s his shadow.', 'Viu o claro que passou no fundo? É a sombra dele.') },
  five: { by: 'keep', ...x('Five kilos, three times a day. If you’re late he bumps the pump.', 'Cinco quilos, três vezes por dia. Se atrasar, ele bate na bomba.') },
  meat: { by: 'boy', ...x('And where did the meat go?', 'E a carne, foi para onde?') },
  acct: { by: 'acct', ...x('Fifteen kilos of fish a day for the empty tank. Is that right?', 'Quinze quilos de peixe por dia para o tanque vazio. Está certo isso?') },
  right: { by: 'keep', ...x('That’s right. Today half of it was beef.', 'Está certo. Hoje metade foi carne.') },
  dye: { by: 'keep', ...x('We had no dye for ten days. It came today. Pick a colour and stick it in the fish.', 'Ficamos dez dias sem tinta. Chegou hoje. Escolhe uma cor e espeta no peixe.') },
  redye: { by: 'keep', ...x('Dye day again. Pick a colour and stick it in the fish.', 'Dia de tinta outra vez. Escolhe uma cor e espeta no peixe.') },
  nodye: { by: 'keep', ...x('No dye today. He still has the last one in him.', 'Hoje não tem tinta. A última ainda está nele.') },
  plain: { by: 'keep', ...x('That one had no dye, so there is nothing left to see. Here’s another. It comes out of his breakfast.', 'Esse foi sem tinta, não sobrou nada para ver. Toma outro. Eu desconto do café da manhã dele.') },
  off: { by: 'keep', ...x('Now switch the white light off. The violet ones never go out.', 'Agora apaga a luz branca. As roxas não apagam nunca.') },
  belly: { by: 'keep', ...x('Now watch the belly.', 'Agora olha a barriga.') },
  nobelly: { by: 'boy', ...x('There is no belly.', 'Mas não tem barriga.') },
  inthere: { by: 'boy', ...x('So he is in there.', 'Então ele está aí dentro.') },
  dyeis: { by: 'keep', ...x('The dye is.', 'A tinta está.') },
  stick: { by: 'boy', ...x('And this striped pole, does it go in the water?', 'E esta vara listrada, vai na água?') },
  check: { by: 'keep', ...x('Take it out. He doesn’t like being checked.', 'Tira. Ele não gosta que confiram.') },
  nothing: { by: 'boy', ...x('It went right through. It didn’t touch anything.', 'Passou direto. Não encostou em nada.') },
  pole: { by: 'keep', ...x('I warned you. That was our last pole.', 'Eu avisei. Era a nossa última vara.') },
  tick: { by: 'keep', ...x('He has eaten. Go and tick the board.', 'Já comeu. Marca lá no quadro.') },
  draw: { by: 'keep', ...x('Draw what you saw. You can leave the middle blank.', 'Desenha o que você viu. Pode deixar o meio em branco.') },
  clean: { by: 'keep', ...x('Tomorrow you go in and clean the glass from the inside.', 'Amanhã você entra e limpa o vidro por dentro.') },
  outside: { by: 'boy', ...x('There’s nothing in there, right? I’ll do the outside.', 'Não tem nada aí dentro, né? Eu limpo por fora.') },
  night: { by: 'keep', ...x('Good night, Walter. Tank. Good night, tank.', 'Boa noite, Walter. Tanque. Boa noite, tanque.') },
  late: { by: 'keep', ...x('He has dinner at seven. With you or without you.', 'Ele janta às sete. Com você ou sem você.') },
  latem: { by: 'keep', ...x('He eats on time. With you or without you.', 'Ele come na hora. Com você ou sem você.') },
  back: { by: 'keep', ...x('You came back. So did his appetite.', 'Você voltou. A fome dele também.') },
  fading: { by: 'boy', ...x('He’s fading.', 'Ele está sumindo.') },
  gone: { by: 'boy', ...x('And now? Where did he go?', 'E agora, ele foi para onde?') },
  same: { by: 'keep', ...x('Nowhere. What left was the dye.', 'Para lugar nenhum. Quem saiu foi a tinta.') },
} satisfies Record<string, { by: Who } & Text>
export type Say = keyof typeof LINES

export const MEALS = [7, 13, 19]
export const hour = (h: number, L: 'en' | 'pt-BR') => (L === 'en' ? `${h > 12 ? h - 12 : h} ${h > 12 ? 'pm' : 'am'}` : `${h} h`)

export type Hue = 'o' | 'g' | 'b'
export const HUES: Record<Hue, { rgb: [number, number, number]; name: Text; it: Text }> = {
  o: { rgb: [255, 132, 28], name: x('Orange dye', 'Tinta laranja'), it: x('orange', 'laranja') },
  g: { rgb: [150, 255, 60], name: x('Green dye', 'Tinta verde'), it: x('green', 'verde') },
  b: { rgb: [60, 208, 255], name: x('Blue dye', 'Tinta azul'), it: x('blue', 'azul') },
}

export const T = {
  h: x('Absence of Shark', 'Ausência de Tubarão'),
  fed: x('Fed today', 'Alimentado hoje'),
  tick: x('Tick the {h} meal', 'Marcar a refeição das {h}'),
  out: x('Dye: none for 10 days. <b>Came today!</b>', 'Tinta: em falta há 10 dias. <b>Chegou hoje!</b>'),
  left: x('Dye: {c}, {n}. Next one in {m}.', 'Tinta: {c}, {n}. A próxima é em {m}.'),
  again: x('Dye: {c}, {n}. <b>Dye today.</b>', 'Tinta: {c}, {n}. <b>Hoje tem tinta.</b>'),
  washed: x('Dye: {c}, {n}. All gone. <b>Dye today.</b>', 'Tinta: {c}, {n}. Já saiu toda. <b>Hoje tem tinta.</b>'),
  sign: x('No one enters the tank 30 min before or after a meal', 'Ninguém entra no tanque 30 min antes nem depois da comida'),
  lamp: x('Lamp on a cable. Drag it, or use the arrow keys', 'Luminária no cabo. Arraste, ou use as setas'),
  food: x('Bucket: take the {t} and let it go in the water. Enter picks it up and lets it go, the arrow keys move it', 'Balde: pegue {t} e solte na água. Enter pega e solta, as setas movem'),
  beef: x('beef', 'a carne'),
  fish: x('fish', 'o peixe'),
  pole: x('Measuring pole. Drag it into the tank, or press Enter and use the arrow keys', 'Vara de medir. Arraste para dentro do tanque, ou aperte Enter e use as setas'),
  broke: x('Measuring pole, broken in half', 'Vara de medir, partida ao meio'),
  light: x('White light', 'Luz branca'),
  on: x('on', 'acesa'),
  no: x('off', 'apagada'),
  paper: x('Tracing paper on the glass. Draw with a finger or the mouse. Press D for a drawing that is already done', 'Papel vegetal no vidro. Desenhe com o dedo ou o mouse. Aperte D para usar um desenho pronto'),
  boy: x('Let the trainee draw', 'Deixar o estagiário desenhar'),
  wipe: x('New sheet', 'Outra folha'),
  peel: x('Take the paper off the glass', 'Tirar o papel do vidro'),
  bare: x('The paper is still blank.', 'O papel ainda está em branco.'),
  log: x('Tank log', 'Diário do tanque'),
  saw: x('What did you see?', 'O que você viu?'),
  ate: x('{h}. Ate 5 kg.', '{h}. Comeu 5 kg.'),
  who: [x('Trainee', 'Estagiário'), x('Night shift', 'Turno da noite'), x('Accounting', 'Contabilidade')],
  you: x('You', 'Você'),
  again2: x('Time to feed him', 'Hora da comida dele'),
  // what a screen reader is told when only the eyes would know
  srPass: x('Far away in the water the weeds bend over, one after another, from one side to the other. Nothing is there.', 'Lá dentro, as algas se deitam uma depois da outra, de um lado ao outro do tanque. Não há nada ali.'),
  srPatch: x('A bright shape crosses the floor under the lamp and turns away from it.', 'Uma forma clara cruza o fundo, embaixo da luminária, e desvia dela.'),
  srBite: [x('Nothing takes a bite out of it.', 'O nada tira um pedaço.'), x('Another bite.', 'Mais um pedaço.'), x('It is gone.', 'Sumiu.')],
  srGlow: x('A thread of {c} goes down a throat, turns, and stops. Then it opens into thin branches as far as a tail.', 'Um fio {c} desce por uma garganta, faz uma curva e para. Depois se abre em ramos finos, até uma cauda.'),
  srHit: x('The pole passes through and touches nothing. Then the water hits it, hard.', 'A vara atravessa e não encosta em nada. Depois a água bate nela com força.'),
  srBroke: x('The pole comes out in half.', 'A vara sai pela metade.'),
} satisfies Record<string, Text | Text[]>

export const days = (n: number, L: 'en' | 'pt-BR') => (L === 'en' ? `${n} day${n === 1 ? '' : 's'}` : `${n} dia${n === 1 ? '' : 's'}`)
export const ago = (n: number, L: 'en' | 'pt-BR') => (n < 1 ? (L === 'en' ? 'today' : 'hoje') : L === 'en' ? `${days(n, L)} ago` : `há ${days(n, L)}`)

export const HERE: Text[] = [
  x('Feed a tank that looks empty. The food goes, and a dye in it shows you where it went.', 'Dê comida a um tanque que parece vazio. A comida some, e a tinta dentro dela mostra para onde foi.'),
  x('Drag the lamp to look for the bright patch on the floor. Take the food from the bucket and let it go in the water. Dye the fish, then switch the white light off.', 'Arraste a luminária para procurar o claro no fundo. Pegue a comida do balde e solte na água. Ponha tinta no peixe e depois apague a luz branca.'),
  x('Keyboard: Tab goes from one thing to the next, Enter picks up and lets go, the arrow keys move. On the tracing paper, D gives you a finished drawing.', 'Teclado: Tab passa de uma coisa para outra, Enter pega e solta, as setas movem. No papel vegetal, D põe um desenho pronto.'),
]
