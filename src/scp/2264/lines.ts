// SCP-2264: every word of the page. The guard speaks in the tower; in the city the masks do.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const WHO = {
  guard: x('Nilce, on the door', 'Nilce, na porta'),
  mask: x('A guest', 'Alguém do baile'),
  wand: x('The Wandsman of Kul-Manas', 'O Wandsman de Kul-Manas'),
  none: x('', ''),
}
export const SAY = {
  again: { who: 'guard', t: x('You again? That is why they change us every month.', 'Você de novo? É por isso que trocam a gente todo mês.') },
  wrong: { who: 'guard', t: x('It went cloudy and came back. Go by the diary.', 'Turvou e voltou. Vai pelo diário.') },
  red: { who: 'guard', t: x('Here the diary asks for something else. Alchemy sent this vial instead, and they did not say what is in it.', 'Aqui o diário pede outra coisa. A Alquimia mandou este frasco no lugar, e não disse o que tem dentro.') },
  open: { who: 'guard', t: x('Look all you want, then come back. Any door in there leads here.', 'Olhe à vontade e volte. Lá dentro, qualquer porta dá aqui.') },
  bare: { who: 'none', t: x('Your watch, your badge and your clothes stayed on the other side.', 'O relógio, o crachá e a sua roupa ficaram do outro lado.') },
  self: { who: 'none', t: x('The mask will not come off in here.', 'Aqui dentro a máscara não sai.') },
  d0: { who: 'mask', t: x('You hear me in your language. I am speaking mine.', 'Você me ouve na sua língua. Eu estou falando a minha.') },
  d1: { who: 'mask', t: x('Upside down? You were, a moment ago.', 'De cabeça para baixo? Era você, agora há pouco.') },
  d2: { who: 'mask', t: x('Stay for the next one. There is always a next one.', 'Fique para a próxima. Sempre tem a próxima.') },
  d3: { who: 'mask', t: x('We keep our voices down on this side. The Black Lord is away.', 'Deste lado a gente fala baixo. O Lorde Negro está fora.') },
  w1: { who: 'wand', t: x('Somebody who came to look, and nothing else. Craw! That is rare here.', 'Alguém que veio olhar, e só. Cró! Isso é raro aqui.') },
  w2: { who: 'wand', t: x('The Ambassador is coming home. I am leaving, and you should too.', 'O Embaixador está voltando. Eu vou embora, e você devia ir também.') },
  w3: { who: 'wand', t: x('This door leads to my home now. Take another: for you, they all go to yours.', 'Esta porta agora dá na minha terra. Pegue outra: para você, todas dão na sua.') },
  stuck: { who: 'none', t: x('The door does not move.', 'A porta nem se mexe.') },
  ask: { who: 'guard', t: x('Before you look at the time: how long do you think you were in there?', 'Antes de olhar as horas: quanto tempo você acha que ficou lá?') },
  less: { who: 'guard', t: x('You were gone longer than you thought. The city does that, and it is why nobody keeps this post for more than a month.', 'Foi mais do que você achava. A cidade faz isso, e é por isso que este posto só dura um mês.') },
  more: { who: 'guard', t: x('It was less than you thought. Time in there is hard to hold on to.', 'Foi menos do que você achava. Lá dentro o tempo é difícil de segurar.') },
  near: { who: 'guard', t: x('Close. People who know when they are dreaming do well in there. Those are the ones they send.', 'Quase certo. Quem sabe quando está sonhando se sai bem lá. É essa gente que mandam entrar.') },
} as const
export type SayId = keyof typeof SAY

/** The four steps, in our words. The last line of the diary is blacked out. */
export const STEP = [
  { name: x('Black', 'Preto'), do: x('put the fire to it until it goes dark', 'ponha no fogo até escurecer') },
  { name: x('White', 'Branco'), do: x('wash it with rainwater', 'lave com água de chuva') },
  { name: x('Yellow', 'Amarelo'), do: x('bring the lamp close until the moon gives way', 'chegue a lamparina até a lua ceder') },
  { name: x('Red', 'Vermelho'), do: x('use the sealed vial', 'use o frasco lacrado') },
]
export const ITEM = [x('Fire', 'Fogo'), x('Rain', 'Chuva'), x('Lamp', 'Lamparina'), x('Vial', 'Frasco')]

/** What is written on the four cloths. ~ is a word that never settles. */
export const CLOTH: Record<'en' | 'pt-BR', string[]>[] = [
  { en: ['Every guest', 'is given a face'], 'pt-BR': ['Quem entra', 'ganha um rosto'] },
  { en: ['The floor is', 'where you stand'], 'pt-BR': ['O chão é', 'onde você pisa'] },
  { en: ['Four lords', 'advise one king'], 'pt-BR': ['Quatro lordes', 'e um rei só'] },
  { en: ['A place is kept', 'for the ~~~~~~'], 'pt-BR': ['Um lugar espera', 'pelo ~~~~~~'] },
]
export const FLOOR = x('Pull the floor to walk', 'Puxe o chão para andar')
export const LOOK = x('Press the writing and keep looking', 'Aperte a escrita e continue olhando')
export const ROUND = x('The ball goes on up the wall', 'O baile continua parede acima')
export const LEAVE = x('Any other door will do', 'Qualquer outra porta serve')

export const T = {
  h: x('In the Court of Alagadda', 'Na Corte de Alagadda'),
  tower: x('A stone chamber under a tower. An iron door with two faces, back to back, and a glass vessel piped into it.', 'Uma câmara de pedra debaixo de uma torre. Uma porta de ferro com dois rostos, de costas um para o outro, e um vaso de vidro ligado a ela por um cano.'),
  city: x('A ball in a city of four colours: black, white, yellow and red. There is a floor on every wall, and people dancing on each.', 'Um baile numa cidade de quatro cores: preto, branco, amarelo e vermelho. Há um chão em cada parede, e gente dançando em todos.'),
  book: x('The earl’s diary, in plain words', 'O diário do conde, trocado em miúdos'),
  put: [
    x('Put the fire under the vessel', 'Pôr o fogo embaixo do vaso'),
    x('Pour the rainwater into the vessel', 'Despejar a água de chuva no vaso'),
    x('Bring the lamp to the vessel', 'Chegar a lamparina no vaso'),
    x('Empty the sealed vial into the vessel', 'Virar o frasco lacrado no vaso'),
  ],
  done: [
    x('The vessel turned black.', 'O vaso ficou preto.'),
    x('The vessel turned white.', 'O vaso ficou branco.'),
    x('The vessel turned yellow.', 'O vaso ficou amarelo.'),
    x('The vessel turned red. The two faces come apart and the door opens.', 'O vaso ficou vermelho. Os dois rostos se separam e a porta abre.'),
  ],
  go: x('Go through', 'Atravessar'),
  cloth: x('Keep looking at the writing', 'Continuar olhando a escrita'),
  door: x('Leave by this door', 'Sair por esta porta'),
  talk: x('Talk to this guest', 'Falar com alguém do baile'),
  self: x('Touch your mask', 'Mexer na máscara'),
  walk: x('Walk: left and right arrows', 'Andar: setas para a esquerda e para a direita'),
  side: [x('the white side', 'o lado branco'), x('the yellow side', 'o lado amarelo'), x('the red side', 'o lado vermelho'), x('the black side', 'o lado preto')],
  now: x('You are standing on {s}.', 'Você está de pé: {s}.'),
  reads: x('It says: {s}', 'Está escrito: {s}'),
  odd: x('(a word that stays a spiral)', '(uma palavra que continua espiral)'),
  watch: x('Your guess, in minutes', 'O seu palpite, em minutos'),
  min: x('about {n} min', 'uns {n} min'),
  sure: x('That is my guess', 'Acho que foi isso'),
  real: x('You were in there for {t}.', 'Você ficou lá por {t}.'),
  gone: x('You brought nothing back. The clothes and the mask were gone at the doorstep.', 'Não veio nada com você. A roupa e a máscara sumiram na soleira.'),
  anew: x('Mix the four colours again', 'Fazer as quatro cores de novo'),
}
export const HERE = [
  x('Open the door with four colours, see the ball on the other side, and come back.', 'Abra a porta com quatro cores, veja o baile do outro lado e volte.'),
  x('At the table, drag each thing to the glass vessel, or just tap it, in the order of the diary.', 'Na mesa, arraste cada coisa até o vaso de vidro, ou só toque nela, na ordem do diário.'),
  x('In the city, pull the floor with your finger or the mouse, tap where you want to go, or use the left and right arrows.', 'Na cidade, puxe o chão com o dedo ou com o mouse, toque onde quer ir ou use as setas para os lados.'),
  x('Press a cloth and hold until the writing turns into your language. With the keyboard, hold Enter.', 'Aperte um pano escrito e segure até as letras virarem a sua língua. No teclado, segure Enter.'),
]
