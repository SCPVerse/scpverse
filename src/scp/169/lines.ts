// SCP-169, the words. Nair draws the maps, and later we learn what else she does with them.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const SAY = {
  start: x('There’s a crack beside your foot. Run the chalk along it and tell me where it ends.', 'Tem uma fenda do lado do seu pé. Passe o giz por cima dela e me diga onde acaba.'),
  pack: x('Past your rucksack already? Keep going. A crack in a rock never gets far.', 'Já passou da mochila? Vai indo. Fenda de pedra não vai longe.'),
  beach: x('It goes into the water? Hold on. I’ll put the satellite photo under your hand. Stay on the line.', 'Ela entra na água? Espera. Vou pôr a foto do satélite embaixo da sua mão. Continue na linha.'),
  next: x('It comes out the other side and runs through the next island. Two islands, one crack.', 'Ela sai do outro lado e atravessa a ilha vizinha. São duas ilhas e uma fenda só.'),
  group: x('I drew these islands one by one. Look under the water. It’s all the same rock.', 'Eu desenhei essas ilhas uma por uma. Olhe embaixo da água. É tudo a mesma pedra.'),
  joint: x('The rock ends there, and another one just like it starts right against it. That line is where two plates of a shell meet.', 'A pedra acaba ali, e encostada nela começa outra igual. Essa linha é a emenda entre duas placas de uma casca.'),
  cape: x('You’re level with the tip of the continent, and it’s still going. Our people say two thousand kilometres. Or eight.', 'Você já está na altura da ponta do continente, e ela continua. O nosso pessoal calcula dois mil quilômetros. Ou oito.'),
  cut: x('The photo stops there because I cut it. The islands drift, and I take out every picture that shows it.', 'A foto para aí porque eu cortei. As ilhas andam, e eu tiro toda imagem que mostra isso.'),
  back: x('You’re still kneeling on it. Keep your hand on the stone. It’s due today.', 'Você continua de joelhos em cima dela. Deixe a mão na pedra. É hoje.'),
  breath: x('There. We think that’s breathing. Once every three months, so we also think it’s asleep.', 'Foi isso. A gente acha que é a respiração. É uma a cada três meses, então achamos também que ela dorme.'),
  depth: x('If it ever settles a little deeper, I take the whole archipelago off the map.', 'Se um dia ela descer um pouco, eu tiro o arquipélago inteiro do mapa.'),
  stuck: x('Put the chalk on the crack and push it away from you.', 'Ponha o giz na fenda e empurre para longe de você.'),
  again: x('Back? The crack is where you left it. The island isn’t.', 'Voltou? A fenda está onde você deixou. A ilha já saiu do lugar.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const T = {
  h: x('The Leviathan', 'O Leviatã'),
  who: x('Nair, map room, by radio', 'Nair, da cartografia, no rádio'),
  world: x('The crack in the rock, seen from above.', 'A fenda na pedra, vista de cima.'),
  chalk: x('Chalk. Drag it along the crack, or press an arrow key to go on', 'Giz. Arraste pela fenda, ou aperte uma seta para seguir'),
  down: x('Look down at your feet', 'Olhar para os seus pés'),
  leave: x('Write on the stone and go', 'Escrever na pedra e ir embora'),
  anew: x('Follow the crack again', 'Seguir a fenda de novo'),
  bug: x('A small sea creature in the pool, with moss on its back. Touch it', 'Um bichinho do mar na poça, com musgo nas costas. Encostar nele'),
  sank: x('It felt your finger and went down a little. The moss on its back went under with it.', 'O bichinho sentiu o dedo e desceu um pouco. O musgo das costas sumiu embaixo da água.'),
  rose: x('It comes back up.', 'Ele volta a subir.'),
  breathes: x('This stone breathes.', 'Esta pedra respira.'),
  capBreath: x('[the ground rises, very low]', '[o chão sobe, muito grave]'),
}
/** What the crack has just passed, for whoever listens instead of looking. */
export const PASS: Text[] = [
  x('The crack goes past your boots.', 'A fenda passa das suas botas.'),
  x('It goes past the rucksack and the rope.', 'Passa da mochila e da corda.'),
  x('It goes past the hut.', 'Passa da cabana.'),
  x('It reaches the beach and goes into the water.', 'Chega à praia e entra na água.'),
  x('It leaves the island behind.', 'Deixa a ilha para trás.'),
  x('It crosses the next island.', 'Atravessa a ilha vizinha.'),
  x('It passes the last of the islands.', 'Passa da última ilha.'),
  x('Under the water, the rock ends in a straight joint, and another plate starts.', 'Debaixo da água, a pedra acaba numa emenda, e começa outra placa.'),
  x('It turns west, along the side of plate after plate.', 'Vira para oeste, pela beirada de placa atrás de placa.'),
  x('It passes south of the tip of South America.', 'Passa ao sul da ponta da América do Sul.'),
  x('It runs into a piece cut out of the photo.', 'Chega a um pedaço cortado da foto.'),
]
export const HERE: Text[] = [
  x('Follow the crack in the rock with the chalk, one stroke at a time. Each time you let go, you see the ground from further up.', 'Siga a fenda da pedra com o giz, um risco de cada vez. Toda vez que você solta, vê o chão de mais longe.'),
  x('Drag the chalk along the crack. On the keyboard, any arrow key, Enter or Space makes the next stroke. You can leave and carry on later.', 'Arraste o giz por cima da fenda. No teclado, qualquer seta, Enter ou Espaço faz o próximo risco. Dá para sair e continuar depois.'),
  x('Nobody can wake it here, and there is no wrong stroke.', 'Aqui não dá para acordar o bicho, e não existe risco errado.'),
]
/** Written in chalk. The next breath is about three months away. */
export const month = (at: number, L: keyof Text) => new Date(at).toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { month: 'long' })
export const wrote = (at: number, L: keyof Text) => {
  const next = new Date(at)
  next.setDate(1)
  next.setMonth(next.getMonth() + 3)
  return L === 'en' ? `Last time in ${month(at, L)}. The next should be in ${month(+next, L)}.` : `A última foi em ${month(at, L)}. A próxima deve ser em ${month(+next, L)}.`
}
/** Less than a kilometre a week. */
export const since = (at: number, now: number, L: keyof Text) => {
  const days = Math.floor((now - at) / 864e5)
  if (days < 1) return ''
  const km = Math.max(1, Math.ceil(days / 7))
  return L === 'en'
    ? `You were here ${days === 1 ? 'yesterday' : `${days} days ago`}. The island has moved since then, less than ${km === 1 ? 'a kilometre' : `${km} kilometres`}.`
    : `Você esteve aqui ${days === 1 ? 'ontem' : `há ${days} dias`}. Desde então a ilha andou menos de ${km === 1 ? 'um quilômetro' : `${km} quilômetros`}.`
}
export const ABOUT: Text[] = [
  x('A sea animal, probably an arthropod, so big that a group of islands is only the part of its plates that stands out of the water. The plates look like rock. Its length was worked out at between 2,000 and 8,000 kilometres.', 'Um animal marinho, provavelmente um artrópode, tão grande que um grupo de ilhas é só a parte das placas dele que fica fora da água. As placas parecem rocha. O comprimento foi calculado entre 2.000 e 8.000 quilômetros.'),
  x('Sailors had spoken of it for generations. The Foundation found it while looking into strange events around those islands, when a researcher noticed that the islands were at least three kilometres from where they used to be.', 'Marinheiros falavam dele havia gerações. A Fundação o encontrou investigando casos estranhos em volta dessas ilhas, quando uma pessoa da equipe notou que as ilhas estavam a pelo menos três quilômetros de onde ficavam antes.'),
  x('It drifts less than a kilometre a week. About every three months the ground there trembles a little, which may be its breathing, and so it is thought to be dormant. If it changed depth, the islands could disappear.', 'Ele deriva menos de um quilômetro por semana. Mais ou menos a cada três meses o chão treme um pouco ali, o que pode ser a respiração, e por isso se acredita que esteja dormente. Se mudar de profundidade, as ilhas podem sumir.'),
]
export const CONTAIN: Text[] = [
  x('It is not contained, because nothing that could be built on Earth would hold it. Even its exact position is uncertain: somewhere in the South Atlantic, perhaps reaching round the tip of South America.', 'Ele não está contido, porque nada que se construa na Terra conseguiria segurá-lo. Até a posição exata é incerta: em algum lugar do Atlântico Sul, talvez dando a volta na ponta da América do Sul.'),
  x('What is contained is the news. Satellite footage that shows the islands moving is taken out and destroyed, and landing there is forbidden, officially because of the endangered birds.', 'O que se contém é a notícia. As imagens de satélite que mostram as ilhas andando são retiradas e destruídas, e é proibido desembarcar ali, oficialmente por causa das aves ameaçadas.'),
]
export const OURS = x('The crack you can follow, the chalk, Nair, the hut, the creature in the pool, the shapes of the islands, the look of the plates and the ground rising as the animal breathes are SCPVerse creations. The article never describes the whole animal.', 'A fenda que dá para seguir, o giz, a Nair, a cabana, o bichinho da poça, a forma das ilhas, o desenho das placas e o chão que sobe quando o animal respira são criação do SCPVerse. A ficha nunca descreve o animal inteiro.')
