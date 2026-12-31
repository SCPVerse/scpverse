// The words of SCP-3199. Each line carries the numbers of the facts it tells (folhas/3199.md), for the test and for whoever checks it.
// <s> is a word the file itself struck out. `g` is a gesture in the interview, `d` is Duncan, `e` is Ewing.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Line = readonly [fact: string, text: Text]
export type Say = readonly [who: 'd' | 'e' | 'g', fact: string, text: Text]

/** The button of the page itself: with all the eggs, then with few. */
export const SWITCH = [x('See it with few eggs', 'Ver com poucos ovos'), x('Show all the eggs', 'Mostrar todos os ovos')]

export const LEAD: Line = ['19', x('Wherever there is an empty space, it lays an egg.', 'Onde houver um lugar vazio, ele põe um ovo.')]
export const WHAT: Line = ['10 11 16 18', x('It is a bald animal, almost three metres tall, with a body made of chicken, ape and human. The egg comes out through its mouth, and it screams.', 'É um bicho de quase três metros, sem pelo, com o corpo feito de galinha, macaco e gente. O ovo sai pela boca, e ele grita.')]

// the wood
export const HEARD: Line = ['28', x('In Ireland, people told of a ‘bald’ creature ‘crying like a banshee’ inside a wood. A banshee is an Irish spirit that wails.', 'Na Irlanda, contaram de uma criatura “careca” que “chorava como uma banshee” dentro de uma mata. A banshee é um espírito irlandês que grita.')]
export const WOOD: readonly Line[] = [
  ['9 10', x('It is a species of thinking animals, of unknown origin. Samples of its body had Silkie chicken, the kind whose feathers look like fur, and also chimpanzee, stoat, mussel, adder and human.', 'É uma espécie de bichos que pensam, de origem desconhecida. Nas amostras do corpo havia galinha sedosa, a de penas que parecem pelo, e também chimpanzé, arminho, mexilhão, víbora e gente.')],
  ['11 12', x('An adult stands 2.9 metres tall on average and weighs 780 kilos. A hatchling already weighs 360. The skin is usually hairless, under a thin film that looks like egg white.', 'O adulto tem em média 2,9 metros e 780 quilos. O filhote já nasce com 360. A pele quase sempre é sem pelo, coberta de uma camada fina que parece clara de ovo.')],
  ['13', x('In the neck, where there should be bone, there is cartilage. It twists around 340 degrees to either side, almost a full turn, and that helps it lay.', 'No pescoço, onde deveria haver osso, há cartilagem. Ele torce uns 340 graus para cada lado, quase uma volta inteira, e isso ajuda na hora de pôr.')],
]
export const LAYS: Line = ['16 18', x('The egg is large, off-white and rubbery. Laying it makes the animal suffer a great deal. The people who work there say the sound is not far from a scream.', 'O ovo é grande, esbranquiçado, com jeito de borracha. Para pôr, o bicho sofre muito. Quem trabalha lá diz que o som não fica longe de um grito.')]
export const RED: Line = ['17', x('After the egg comes a thick red liquid. At first it was taken for placenta. It corrodes what it touches.', 'Depois do ovo vem um líquido vermelho e grosso. No começo acharam que era placenta. Ele corrói o que toca.')]
export const HUNT: readonly Line[] = [
  ['14 15', x('It hunts people and animals <s>at a distance still unknown</s> up to 600 metres away from any hatchling still growing, at 25 kilometres an hour. Whoever it reaches does not come back. It takes them to the closest hatchling.', 'Ele caça gente e animais <s>a uma distância que ainda não se sabe</s> a até 600 metros de qualquer filhote que ainda está crescendo, a 25 quilômetros por hora. Quem ele alcança não volta. Ele leva para o filhote mais próximo.')],
  ['20', x('There is no known limit to the eggs it can lay. The theory is that, given enough time, a single one could bring on a disaster that changes the species of the whole planet.', 'Não se conhece limite para os ovos que ele põe. A teoria é que, com tempo, um só bastaria para um desastre que muda as espécies do planeta inteiro.')],
]

// the shack
export const TEAM: Line = ['29', x('Twelve armed people went to get it. Two did not come back.', 'Doze pessoas armadas foram buscar o bicho. Duas não voltaram.')]
export const TALK: Line = ['51', x('28 October 2017. After a lot of therapy, Corporal Duncan talks to Dr Ela Ewing, director of Site-114. The Foundation does not blame him for the deaths of Privates MacLeod and Langley. He blames himself, because he did not follow the safety rules.', '28 de outubro de 2017. Depois de muita terapia, o cabo Duncan fala com a Dra. Ela Ewing, diretora do Sítio-114. A Fundação não o culpa pelas mortes dos soldados MacLeod e Langley. Ele se culpa, porque não seguiu as regras de segurança.')]
export const SAY: readonly Say[] = [
  ['d', '', x('I can sit down, right?', 'Posso me sentar, né?')],
  ['e', '', x('Please do.', 'Por favor.')],
  ['g', '', x('He clears his throat and sits, plainly nervous.', 'Ele pigarreia e se senta, bem nervoso.')],
  ['e', '', x('What was the mission, as they explained it to you?', 'Como explicaram a missão para vocês?')],
  ['d', '52', x('It was a pretty simple job. As far as the bosses at Site-114 knew, nothing we saw or heard would set it off. And the area looked well cleared to me.', 'Era um trabalho bem simples. Pelo que os chefes do Sítio-114 sabiam, nada que a gente visse ou ouvisse ia disparar a coisa. E a área me pareceu bem limpa.')],
  ['g', '', x('He gives a nervous laugh.', 'Ele ri, nervoso.')],
  ['d', '52', x('But it’s never that easy, is it, ma’am? We landed around nine at night. If we couldn’t catch the thing, a picture or two was the next best. They gave us the best night vision there is.', 'Só que nunca é tão fácil, né, senhora? Descemos lá pelas nove da noite. Se não desse para pegar a coisa, o melhor depois disso era uma foto ou duas. Deram para a gente a melhor visão noturna que existe.')],
  ['g', '', x('He shifts in his chair.', 'Ele se ajeita na cadeira.')],
  ['d', '53', x('… I know you have pictures, Ela. I know you have something.', '… Eu sei que você tem fotos, Ela. Sei que tem alguma coisa.')],
  ['g', '', x('A rustle of paper. Ewing looks grave.', 'Barulho de papel. Ewing está séria.')],
  ['e', '53', x('You are not obliged to look at the recording.', 'Você não é obrigado a ver a gravação.')],
  ['d', '53', x('No, no. I know that. It just shook me a little.', 'Não, não. Eu sei. Só mexeu um pouco comigo.')],
  ['e', '', x('Go on, please.', 'Continue, por favor.')],
  ['d', '54', x('In under an hour we found a kind of shack, all scrap metal and wood. It looked more like a giant chicken coop. I don’t know that your new monster built it. It just made the place its home.', 'Em menos de uma hora a gente achou um tipo de barraco, todo de sucata e madeira. Parecia mais um galinheiro gigante. Não sei se foi o seu monstro novo que construiu. Ele só fez dali a casa dele.')],
  ['g', '', x('He is shivering.', 'Ele está tremendo.')],
  ['e', '', x('And I suppose you…', 'E imagino que vocês…')],
  ['d', '55', x('… went straight in? Of course. It was a late shift, and I wanted it over fast. I’d like to say that’s why I did what I did. But I can’t make myself use excuses.', '… entramos logo? Claro. O turno era tarde, e eu queria acabar rápido. Eu queria poder dizer que foi por isso que fiz o que fiz. Mas não consigo dar desculpa.')],
  ['g', '', x('He puts his head in his hands and sighs.', 'Ele põe a cabeça entre as mãos e suspira.')],
  ['d', '55', x('I got it badly, badly wrong, ma’am.', 'Eu errei feio, senhora. Muito feio.')],
  ['e', '', x('I understand, all things considered. But I have to ask you to go on telling me how it went.', 'Eu entendo, diante de tudo isso. Mas preciso pedir que continue contando como foi.')],
  ['d', '56', x('Right, right. Well, I had two of my men at the back. MacLeod and Langley insisted on going first. They were just out of training. So young. I should be used to it by now, but…', 'Certo, certo. Bom, eu tinha deixado dois dos meus homens atrás. MacLeod e Langley fizeram questão de ir na frente. Tinham acabado de sair do treinamento. Novinhos. Eu já devia estar acostumado, mas…')],
  ['g', '', x('A dry laugh.', 'Uma risada seca.')],
  ['d', '57', x('I never saw a smile disappear so fast. It knew we were there, somehow. It jumped straight at MacLeod. I see it every time I blink, ma’am. That is what stays with you.', 'Nunca vi um sorriso sumir tão depressa. De algum jeito, aquilo sabia que a gente estava ali. Pulou direto em MacLeod. Eu vejo aquilo toda vez que pisco, senhora. É isso que fica com a gente.')],
  ['e', '58', x('The Foundation will do all it can to compensate the families of the men you lost. Can you tell me about the other death?', 'A Fundação vai fazer tudo o que puder para indenizar as famílias dos homens que você perdeu. Pode me falar da outra morte?')],
]
export const QUIET: Line = ['58', x('He does not answer.', 'Ele não responde.')]
export const SAY2: readonly Say[] = [
  ['g', '', x('He has leaned back in his chair.', 'Ele se recostou na cadeira.')],
  ['e', '', x('Duncan? Please, I have to insist. The more we know, the more we can do to stop it from happening again.', 'Duncan? Por favor, eu preciso insistir. Quanto mais a gente souber, mais pode fazer para isso não acontecer de novo.')],
  ['d', '59', x('We barely had time to react, and it was already going down the corridor to the right. I guess the adrenaline had just hit me, because I fired, and fired a lot, right when that ugly head was about to turn the corner. I saw…', 'Mal deu tempo de reagir, e ela já ia pelo corredor da direita. Acho que a adrenalina tinha acabado de bater, porque eu atirei, e atirei muito, bem quando aquela cabeça feia ia virar o corredor. Eu vi…')],
  ['g', '', x('Another pause. This plainly hurts him.', 'Outra pausa. Isso dói nele, e dá para ver.')],
  ['d', '59 60', x('I saw the moonlight on the other side. Dead centre. The thing let out the most awful scream. I have a beautiful baby boy at home, doctor. Did you know that?', 'Eu vi o luar do outro lado. Acertei em cheio. A coisa soltou um grito horrível. Tenho um menino pequeno em casa, doutora, lindo. Sabia?')],
  ['e', '62', x('Your life at home is not relevant here, Corporal. Could you please…', 'A sua vida em casa não interessa aqui, cabo. Você poderia, por favor…')],
  ['d', '61', x('I have a beautiful baby boy who loves to wail when he is too cranky to sleep. And you know what? Every time he does it, I think about that scream. I see it in my head.', 'Tenho um menino lindo que adora abrir o berreiro quando está enjoado demais para dormir. E sabe de uma coisa? Toda vez que ele chora, eu penso naquele grito. Eu vejo tudo na minha cabeça.')],
  ['g', '', x('He has raised his voice, and he is on his feet. Slowly he sits down again.', 'Ele levantou a voz, e está de pé. Aos poucos, volta a se sentar.')],
  ['d', '63', x('They were good men.', 'Eles eram bons homens.')],
]
export const INSIDE: readonly Line[] = [
  ['21', x('Killing one of these animals is easy. It is about as tough as a person.', 'Matar um bicho desses é fácil. Ele resiste mais ou menos o mesmo que uma pessoa.')],
  ['22', x('But every one of them, at any age, was born with an egg already inside. One dies, and one is left.', 'Só que cada um deles, de qualquer idade, já nasceu com um ovo dentro. Morre um, sobra outro.')],
]

// the road
export const ROAD: readonly Line[] = [
  ['30', x('On the road, already a prisoner, it had two young.', 'Na viagem, já preso, ele teve dois filhotes.')],
  ['30', x('That cost six more lives.', 'Isso custou mais seis vidas.')],
]

// the house
export const HOUSE: Line = ['31', x('A team searched the place where it was found, to learn where it came from and what it was for. It is a small, remote house, empty for at least twenty years, according to local people.', 'Uma equipe vasculhou o lugar onde o acharam, para saber de onde ele veio e para quê. É uma casa pequena e afastada, vazia havia pelo menos vinte anos, segundo o povo dali.')]
export const THINGS: readonly Line[] = [
  ['32', x('Thread and needles, in many colours and sizes.', 'Linhas e agulhas, de várias cores e tamanhos.')],
  ['33', x('Some thirteen dead chickens, with careful cuts.', 'Umas treze galinhas mortas, com cortes feitos com cuidado.')],
  ['35', x('A notebook badly scratched by human nails.', 'Um caderno muito arranhado por unhas de gente.')],
]
export const COVER: Line = ['35', x('NEW BREED MANIFESTO', 'MANIFESTO DA NOVA RAÇA')]
export const BOOK: readonly Line[] = [
  ['37', x('That is what the cover says. Inside there are 24 pages. Nineteen have only patterns of cubes and crude drawings, like a child’s, of something like the animal.', 'É o que diz a capa. Dentro há 24 páginas. Dezenove só têm desenhos de cubos e rabiscos, como de criança, de algo parecido com o bicho.')],
  ['38', x('The other five are the diary of someone who is never named. Much of it cannot be read. One passage, from 1973, is clearer.', 'As outras cinco são o diário de uma pessoa sem nome. Boa parte não dá para ler. Um trecho, de 1973, está mais claro.')],
]
export const DIARY: readonly Line[] = [
  ['39', x('If you’re reading this, <s>luky</s> lucky you! Four hundred thousand hours from now, everything will be warm and wet and warm.', 'Se você está lendo isto, que <s>sote</s> sorte a sua! Daqui a quatrocentas mil horas, tudo vai ser quente e úmido e quente.')],
  ['40', x('Human DNA (INFERIOR) will give birth to a better era. Food and water will be things of the past, while we make, and make, and make more.', 'O DNA humano (INFERIOR) vai dar à luz uma era melhor. Comida e água vão ser coisa do passado, enquanto a gente faz, e faz, e faz mais.')],
  ['41', x('I have so little <s>TIM</s> TIME. That’s why I ENVY you so much. You will have all the time you need.', 'Eu tenho tão pouco <s>TEPO</s> TEMPO. É por isso que eu INVEJO tanto você. Você vai ter todo o tempo de que precisar.')],
  ['42', x('Death will be life. New life needs things to live.', 'A morte vai ser vida. Vida nova precisa de coisas para viver.')],
]
export const AFTER: readonly Line[] = [
  ['44', x('Who wrote it is still being investigated.', 'Ainda se investiga quem escreveu.')],
]

// the cell
export const HEAT: Line = ['66', x('An egg in a closed cell. Every minute, the cell gets seven degrees hotter.', 'Um ovo numa cela fechada. A cada minuto, a cela fica sete graus mais quente.')]
export const BURST: Line = ['66', x('At around nine minutes the egg bursts, and a hatchling comes out. The guards act fast. But the heat has hurried it along: 40 seconds, and it is an adolescent.', 'Por volta dos nove minutos, o ovo estoura e sai um filhote. Os guardas agem rápido. Só que o calor apressou tudo: 40 segundos, e ele já é adolescente.')]
export const THREE: Line = ['67', x('And it makes two more. The guards catch all three. The other tests with heat have been put off, with no new date.', 'E faz mais dois. Os guardas prendem os três. As outras experiências com calor foram adiadas, sem data.')]
export const RULES: readonly Line[] = [
  ['27', x('A member of the O5 Council, which commands the Foundation, sent a notice: every test on the eggs is forbidden. The whole Council voted for it. No one can reliably say when an egg will hatch.', 'Um membro do O5, o Conselho que manda na Fundação, mandou um aviso: toda experiência com os ovos está proibida. O Conselho inteiro votou a favor. Ninguém sabe prever direito quando um ovo choca.')],
]

// the press
export const STANDS = x('What the egg has stood up to', 'O que o ovo já aguentou')
export const TRIALS: readonly Line[] = [
  ['24', x('Blows', 'Pancadas')],
  ['24', x('Blades', 'Lâminas')],
  ['24', x('Acid', 'Ácido')],
  ['24', x('Enormous pressure', 'Uma pressão enorme')],
]
export const COLD: readonly Line[] = [
  ['23', x('To wipe them all out was <s>impossible</s> difficult.', 'Acabar com todos era <s>impossível</s> difícil.')],
  ['68', x('One egg spent two hours in liquid nitrogen, down to 190 degrees below zero, and went from there to a hydraulic press. After about half an hour of pressing, it cracked and flew to pieces.', 'Um ovo passou duas horas em nitrogênio líquido, chegou a 190 graus abaixo de zero e foi dali para uma prensa hidráulica. Com cerca de meia hora de prensa, rachou e se despedaçou.')],
]
export const HOLLOW: readonly Line[] = [
  ['69', x('Inside there was no white and no yolk.', 'Dentro não havia clara nem gema.')],
  ['70', x('The pieces were burned to nothing. Only then was that egg finished for good.', 'Queimaram os cacos até o fim. Só assim aquele ovo acabou de vez.')],
]

// the tank
export const TANK: Line = ['26', x('The animal used to be kept in a tank of water with a sedative. There was an escape, and on 6 October 2017 the file received the class Keter. The tank was taken apart.', 'Antes, o bicho ficava num tanque de água com calmante. Houve uma fuga, e em 6 de outubro de 2017 a ficha recebeu a classe Keter. O tanque foi desmontado.')]
export const FLOOD: readonly Line[] = [
  ['45', x('If there is an escape at Site-114, everyone leaves for Site-113, and the whole of Site-114 is flooded with water and sedative.', 'Se houver uma fuga no Sítio-114, todos saem para o Sítio-113, e o Sítio-114 inteiro é inundado de água com calmante.')],
  ['46', x('A team kills any live one it finds and gathers all the eggs. They go into a bath of water, in another place.', 'Uma equipe mata os vivos que encontrar e recolhe todos os ovos. Eles vão para um banho de água, em outro lugar.')],
  ['48', x('Several people doubted that all this was needed. Dr Lewis answered them: in liquid, thick or thin, clear or cloudy, it seems to go still.', 'Várias pessoas duvidaram que precisasse de tudo isso. O Dr. Lewis respondeu: no líquido, grosso ou ralo, claro ou turvo, ele parece ficar inerte.')],
]
export const FULL: Line = ['49', x('They think that, to it, the water all around is a space already taken.', 'Acham que, para ele, a água em volta é um lugar já ocupado.')]

// the block: one paragraph, from edge to edge
export const BLOCK: Line = ['1 2 3 4', x(
  'All the living ones are at Site-114, in a cell lined with steel that acid does not eat. Inside it, each one hangs in a solid block of clear acrylic resin, at least three metres above the floor. The resin touches it on every side. An armed guard always stands outside, and cameras watch the inside. The block is checked often, and any movement is reported to the director. Around the animal, no empty space is left.',
  'Todos os vivos ficam no Sítio-114, numa cela forrada de aço que o ácido não come. Lá dentro, cada um fica suspenso num bloco maciço e transparente de resina acrílica, a pelo menos três metros do chão. A resina encosta nele por todos os lados. Um guarda armado fica sempre do lado de fora, e câmeras vigiam o lado de dentro. O bloco é examinado com frequência, e qualquer movimento é avisado à direção. Em volta do bicho, não sobra nenhum lugar vazio.')]

// the end
export const LAST: Line = ['64', x('This was the last thing Duncan said to Ewing in the interview:', 'Esta foi a última coisa que Duncan disse a Ewing na entrevista:')]
export const PLEA: Line = ['64', x('Please, Ela. Kill that monster. If not for anyone else, for me.', 'Por favor, Ela. Mate esse monstro. Se não for por mais ninguém, por mim.')]
export const NOTE: Line = ['65', x('Ewing sent her condolences to the families, and asked for Duncan to be given a drug that erases memory, as soon as possible and with no excuses. The file does not say if it was done.', 'Ewing mandou os pêsames às famílias e pediu que dessem a Duncan um remédio que apaga memória, o quanto antes e sem desculpas. A ficha não diz se isso foi feito.')]
export const COUNT: Line = ['8', x('The file counts the living ones twice, and does not explain the difference.', 'A ficha conta os vivos duas vezes, e não explica a diferença.')]
export const FOUR: Line = ['7', x('<s>6 December 2017: four.</s>', '<s>6 de dezembro de 2017: quatro.</s>')]
export const SIX: Line = ['8', x('18 February 2019: six.', '18 de fevereiro de 2019: seis.')]
