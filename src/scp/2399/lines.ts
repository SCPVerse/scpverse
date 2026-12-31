// SCP-2399: every word on the page, in both languages. The night operator of the barrier only ever speaks by telephone.
// The orders on the paper tape are our own summary of the log in the file: only one word changes between 1996 and 2015.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Keep the satellite in front of the line of light, so that the order never reaches the red spot. The paper prints only what you catch.', 'Mantenha o satélite na frente da linha de luz, para a ordem não chegar à mancha vermelha. O papel só imprime o que você pega.'),
  x('Drag anywhere on the picture and the nearest satellite goes with your hand. On a keyboard, the left and right arrows move it, and 1 and 2 choose the satellite.', 'Arraste em qualquer lugar da imagem, e o satélite mais perto vai com a mão. No teclado, as setas para os lados movem, e 1 e 2 escolhem o satélite.'),
  x('When the hiss goes thin, that satellite is about to fail. Bring the other one over.', 'Quando o chiado afina, aquele satélite vai falhar. Traga o outro.'),
]

export const WHO = x('Night operator, by phone', 'Operador da noite, por telefone')
export const WHO2 = x('Morning operator', 'Operadora da manhã')
export const SAY = {
  front: x('Put the satellite in front of the line and stay there. That’s the job.', 'Põe o satélite na frente da linha e fica lá. O trabalho é esse.'),
  ugly: x('Hear that hiss? That’s the order, in pieces. If it ever sounds pretty, it got through.', 'Ouviu o chiado? É a ordem, em pedaços. Se um dia ficar bonito, é porque passou.'),
  old: x('That one it had already received, before the barrier. The next one, not a letter.', 'Essa ela já tinha recebido, antes da barreira. Da próxima, nem uma letra.'),
  quiet: x('It stopped. So now we wait.', 'Parou. Agora a gente espera.'),
  fire: x('That drone found a piece of antenna. They’ve told forty-five to fire.', 'Aquele drone achou um pedaço de antena. Mandaram o quarenta e cinco atirar.'),
  gone: x('Fifteen seconds later we lost forty-five. Our satellites haven’t been allowed to fire since.', 'Perdemos o quarenta e cinco quinze segundos depois. Desde então, os nossos satélites não atiram mais.'),
  back: x('It’s back, with another order. Forty-four goes as far as the gap. After that, it’s fifty-one.', 'Voltou, com outra ordem. O quarenta e quatro vai até o buraco. Dali em diante é o cinquenta e um.'),
  third: x('The third planet is us.', 'O terceiro planeta somos nós.'),
  word: x('New order. Read it as it comes.', 'Ordem nova. Vai lendo.'),
  stay: x('This one says drop the repairs and go. The last one that got there, as far as we know, says stay.', 'Esta manda largar o conserto e ir. A última que chegou lá, até onde a gente sabe, manda ficar.'),
  today: x('It’s been on repeat ever since. Tonight you can take either one as far as you like.', 'Ela se repete desde então. Hoje você pode levar qualquer um dos dois até onde quiser.'),
  again: x('You again. Good. The line’s already coming in.', 'Você de novo. Que bom. A linha já está entrando.'),
  thin: x('The hiss is going thin. That one’s about to fail. Bring the other one.', 'O chiado está afinando. Esse vai falhar. Traz o outro.'),
  pretty: x('That’s too pretty. Get in front of it.', 'Está bonito demais. Entra na frente.'),
  light: x('A light came on in there. We’ve never seen that before.', 'Acendeu uma luz lá dentro. A gente nunca tinha visto isso.'),
  right: x('A bit to the right.', 'Mais para a direita.'),
  left: x('A bit to the left.', 'Mais para a esquerda.'),
  mine: x('You can let go. I’ve got it.', 'Pode soltar. Está comigo.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

/** Two sentences each. The second is all that changes in 2015. */
export const ORDER: Record<'1985' | '1996' | '2015', [Text, Text]> = {
  1985: [x('STAY THERE.', 'FIQUE AÍ.'), x('SEE TO THE DAMAGE.', 'CUIDE DOS ESTRAGOS.')],
  1996: [x('GO TO THE THIRD PLANET.', 'VÁ ATÉ O TERCEIRO PLANETA.'), x('SEE TO THE DAMAGE.', 'CUIDE DOS ESTRAGOS.')],
  2015: [x('GO TO THE THIRD PLANET.', 'VÁ ATÉ O TERCEIRO PLANETA.'), x('LEAVE THE DAMAGE.', 'DEIXE OS ESTRAGOS.')],
}

export const T = {
  h: x('A Malfunctioning Destroyer', 'Um destróier com defeito'),
  stage: x('Jupiter seen from close by, with the Great Red Spot crossing it. A line of light comes down from the sky towards the spot. A satellite runs along an orbit in between.', 'Júpiter visto de perto, com a Grande Mancha Vermelha passando. Uma linha de luz desce do céu na direção da mancha. No meio do caminho, um satélite corre pela órbita.'),
  sat: x('Satellite {n}', 'Satélite {n}'),
  on: x('in front of the line', 'na frente da linha'),
  toR: x('the line is to the right', 'a linha está à direita'),
  toL: x('the line is to the left', 'a linha está à esquerda'),
  no: x('no line now', 'sem linha agora'),
  off: x('not working', 'fora do ar'),
  earth: x('Earth', 'Terra'),
  hiss: x('Hiss: the order in pieces', 'Chiado: a ordem em pedaços'),
  thinC: x('The hiss goes thin', 'O chiado afina'),
  clean: x('Clear, pretty notes: the order is getting through', 'Notas limpas e bonitas: a ordem está passando'),
  tape: x('The paper tape of {y} says: {t}', 'A fita de {y} diz: {t}'),
  dark: x('The spot has gone round to the other side of the planet.', 'A mancha foi para o outro lado do planeta.'),
  lost: x('Satellite 45 is gone. Its number stays on the orbit, crossed out.', 'O satélite 45 sumiu. O número dele fica na órbita, riscado.'),
  turned: x('The drones have stopped, all turned towards the Earth.', 'Os drones pararam, todos virados para a Terra.'),
  book: x('Watch log', 'Livro de turno'),
  six: x('06:00', '06h00'),
  res: [x('nothing got through', 'nada passou'), x('one syllable got through', 'passou uma sílaba'), x('a word got through', 'passou uma palavra'), x('half a sentence got through', 'passou meia frase')],
  lit: x('Light in the spot, still on.', 'Luz na mancha, ainda acesa.'),
  you: x('you', 'você'),
  they: x('night operator', 'operador da noite'),
  next: x('Take the next watch', 'Pegar o próximo plantão'),
  first: x('Go back to 1985', 'Voltar a 1985'),
} as const

export const FILE = {
  about: [
    x('An enormous machine of war that fell into Jupiter in 1665, on its way to Earth. It seems to have hit the moon Io, broken down and been caught by the planet’s gravity. What its weapons do down there is what we see as the Great Red Spot. It was only found by eye in 1963.', 'Uma máquina de guerra enorme que caiu em Júpiter em 1665, a caminho da Terra. Parece ter batido na lua Io, quebrado e ficado presa na gravidade do planeta. O que as armas dela fazem lá embaixo é o que vemos como a Grande Mancha Vermelha. Só foi localizada em 1963.'),
    x('It repairs itself. Small drones with eight arms look for the missing parts on the moons and in the gas. The file puts it at 59% complete, gaining 0.78% a year. The file does not date that figure. Counted from 2015, it would be near 68% at the end of 2026 and would reach 75% around 2035.', 'Ela se conserta. Drones pequenos, de oito braços, procuram as peças que faltam nas luas e no gás. A ficha calcula 59% pronta e um ritmo de 0,78% ao ano, sem dizer de quando é a conta. Contando de 2015, estaria perto de 68% no fim de 2026 e chegaria a 75% por volta de 2035.'),
    x('Orders have been reaching it by radio since 1971, from the Triangulum Galaxy, about three million light years away. The first ones told it to repair itself. After eleven years of silence, a new one arrived in 1996: go to the third planet of a system the file hides (everything points to ours), and repair. In 2015 it changed again: go, and stop the repairs.', 'Desde 1971, ordens chegam por rádio da Galáxia do Triângulo, a uns três milhões de anos-luz. As primeiras mandavam consertar os estragos. Depois de onze anos de silêncio, em 1996 veio outra: ir ao terceiro planeta de um sistema que a ficha esconde (tudo indica que é o nosso) e consertar. Em 2015 mudou de novo: ir, e parar o conserto.'),
    x('Unit 45 of the barrier was once ordered to fire on a drone that was closing in on part of an antenna. The shot never reached it, and contact with the unit was lost fifteen seconds later. A covered passage suggests that units 44, 51 and 55, from the barrier itself, brought it down.', 'Uma vez, a unidade 45 da barreira recebeu ordem de atirar num drone que ia pegar parte de uma antena. O tiro não chegou nele, e o contato com a unidade se perdeu quinze segundos depois. Um trecho coberto dá a entender que quem a derrubou foram as unidades 44, 51 e 55, da própria barreira.'),
  ],
  contain: [
    x('There is no way to contain it. A ring of satellites round Jupiter, in place since 1985, jams every message sent to it and writes down what was intercepted. So far, none of the orders sent since then has reached it.', 'Não existe como contê-la. Um anel de satélites em volta de Júpiter, montado em 1985, embaralha toda mensagem mandada para ela e registra o que foi interceptado. Até agora, nenhuma ordem enviada desde então chegou.'),
    x('The satellites may no longer fire at the machine or its drones. If the repairs reach 75%, they are to get in the way as much as they can. The Foundation once launched a whole arsenal of warheads at it, and the machine is still there.', 'Os satélites não podem mais atirar na máquina nem nos drones. Se o conserto chegar a 75%, devem atrapalhar como puderem. Uma vez a Fundação lançou contra ela um arsenal inteiro de ogivas, e a máquina continua lá.'),
    x('The director of the project admits that nobody knows what it wants, or what it would do if a message got through. They assume the worst, and say that the planet bought us years we cannot afford to waste.', 'O diretor do projeto admite que não se sabe o que ela quer, nem o que faria se uma mensagem passasse. Ele parte do pior caso e diz que o planeta nos deu anos que não se podem desperdiçar.'),
  ],
}
export const OURS = x('The watch held by one person, the satellites that follow your hand, the paper tape, the voices, the light in the spot, the drones that turn towards Earth and the log are SCPVerse creations. The orders are our summary. In the file nothing has got through since the barrier, and nobody knows what would happen if it did. The file does not date the loss of unit 45, and does not say outright that the order of 1985 was received: we read it so, because the barrier came after it.', 'O plantão de uma pessoa só, os satélites que seguem a mão, a fita de papel, as vozes, a luz na mancha, os drones que se viram para a Terra e o livro de turno são criação do SCPVerse. As ordens são resumo nosso. Na ficha, nada passou desde que a barreira existe, e não se sabe o que aconteceria se passasse. A ficha também não data a perda da unidade 45 nem afirma que a ordem de 1985 foi recebida: lemos assim porque a barreira veio depois dela.')
