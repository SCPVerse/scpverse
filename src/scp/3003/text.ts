// The words of SCP-3003. The number before each line is the fact of the sheet it carries (folhas/3003.md).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Line = [f: string, t: Text]

export const LEAD: Line = ['29', x('I tripped over a cable, and two strangers started walking me to the doctor.', 'Tropecei num cabo, e dois desconhecidos já foram me levando ao médico.')]
export const WHAT: Line = ['1 2 5 12', x('This is another planet, 208 light years from home and as big as Earth. Thirty billion people live here. Their bodies are like ours, but every one of them carries live beetles inside, and lives to care for the beetles and help them multiply.', 'Isto aqui é outro planeta, a 208 anos-luz de casa e do tamanho da Terra. Moram nele trinta bilhões de pessoas. O corpo delas é igual ao nosso, mas todas levam besouros vivos lá dentro, e vivem para cuidar deles e fazer com que se multipliquem.')]

export const CABLE: Line[] = [
  ['29', x('I was watching factory workers, and the two were nearby. They were puzzled when I would not go. In the end I convinced them that I was fine, and they told me why they had come.', 'Eu observava uns operários, e os dois estavam por perto. Não entenderam por que eu não queria ir. Demorou até eu convencer os dois de que estava tudo bem, e aí me explicaram o motivo.')],
  ['30', x('Here, being distracted, tired or tense is what happens to a person with too many beetles.', 'Aqui, distração, cansaço e tensão são sinal de besouro demais no corpo.')],
  ['31', x('And everything odd that we visitors do goes into a database, without a word to us. My stumble was enough. Until then I had no idea that anyone was watching.', 'E tudo o que nós, visitantes, fazemos de estranho vai para um banco de dados, sem que nos avisem. Meu tropeço bastou. Até ali, eu nem sabia que alguém me observava.')],
]
export const WHO: Text = x('Four researchers of the SCP Foundation signed these notes: Hernandez, Shah, Marino and Boone. In the drawings they wear a red bandana and go against the crowd.', 'Quem assina estas notas são quatro pesquisadores da Fundação SCP: Hernandez, Shah, Marino e Boone. Nos desenhos, usam bandana vermelha e andam contra a multidão.')

export const BEETLE: Line[] = [
  ['6', x('The people there call the beetle Marce. It is two to three centimetres long.', 'O povo de lá chama o besouro de Marce. Ele tem de dois a três centímetros.')],
  ['8 9 10', x('A microbe infects beetles and people, and changes the way both behave. After dark, an infected beetle looks for a person, settles under the skin and lives there for about three years.', 'Um micróbio infecta o besouro e a gente, e muda o comportamento dos dois. Depois que anoitece, o besouro infectado procura uma pessoa, se instala sob a pele e vive ali uns três anos.')],
]
export const CITY: Line[] = [
  ['26', x('Of every hundred people, ninety-five live in cities that are mostly closed in, with some thirty million people each.', 'De cada cem pessoas, noventa e cinco moram em cidades fechadas em grande parte, com uns trinta milhões de moradores cada.')],
  ['27 13', x('The walls are lined with a material that copies the look and the feel of a beetle’s shell. That is public entertainment: seeing, hearing, smelling or touching anything like the beetle gives them pleasure.', 'As paredes são forradas de um material que copia a cara e o toque da casca do besouro. É a diversão do povo: dá prazer ver, ouvir, cheirar ou tocar qualquer coisa que lembre o bicho.')],
]
export const STREETS: Line[] = [
  ['28', x('An office corridor on Earth is wider than a street here, and has far fewer people in it. Several colleagues of mine could not bear it. Within days of arriving, they had to be moved out to the country.', 'Um corredor de escritório, na Terra, é mais largo que uma rua daqui, e tem muito menos gente. Vários colegas meus não aguentaram. Poucos dias depois de chegar, tiveram de ser levados para o campo.')],
  ['28', x('There are few signs: you are supposed to know where you are, always.', 'Quase não há placas: todo mundo deveria saber onde está, sempre.')],
]
export const LUMPS: Line[] = [
  ['32', x('I wear false lumps, like the ones that beetles leave under the skin. They greatly reduce the hostility and the rudeness kept for people who carry no beetle.', 'Uso caroços falsos, como os que os besouros deixam sob a pele. Com eles, diminuiu muito a hostilidade e o pouco caso com quem não leva besouro nenhum.')],
  ['32', x('What stops them from taking me away on the spot to remove my organs is something else: the red bandana and an order from the Ruling Committee, which leads this planet.', 'O que impede que me levem na hora para retirar meus órgãos é outra coisa: a bandana vermelha e uma ordem do Comitê, o grupo que dirige este planeta.')],
  ['33', x('The bad side: several times a day, someone with nothing better to do rubs their lumps on mine. I need a little sign that says “come back another time”.', 'O lado ruim: várias vezes por dia, alguém sem nada melhor para fazer esfrega os caroços nos meus. Preciso de uma plaquinha de “tente mais tarde”.')],
]
export const LIFE: Line[] = [
  ['35', x('The first beetle is put in early in life. At seventeen, the sum is complete: one beetle for every three kilos of body.', 'O primeiro besouro é posto cedo na vida. Aos dezessete anos, a conta fecha: um besouro para cada três quilos de corpo.')],
  ['37', x('Tests, repeated since childhood, decide each person’s job, studies and home.', 'Provas, repetidas desde a infância, decidem o trabalho, o estudo e a casa de cada pessoa.')],
  ['39', x('Most things are decided by computer programs. The Committee reads reports and tells the people what it has found, and they obey without being forced.', 'A maior parte das coisas quem decide são programas de computador. O Comitê lê relatórios, avisa o povo do que descobriu, e o povo obedece por conta própria.')],
  ['11 14', x('In the brain, the microbe turns into something close to nerve cells, and they work. People reason much better than normal, except on one point: they refuse even to consider that they might not help the beetle.', 'No cérebro, o micróbio vira algo parecido com neurônios, e eles funcionam. As pessoas raciocinam muito melhor que o normal, menos num ponto: nem aceitam pensar na ideia de não ajudar o besouro.')],
  ['12', x('Morals, and the wish to stay alive, last only while they are of use to it.', 'A moral e a vontade de continuar vivo só duram enquanto servem a ele.')],
]
export const RANT: Line[] = [
  ['42', x('They are awful to talk to. After two sentences they want to be back at work. Once I went on too long with small talk, and they had me examined for a stroke.', 'Conversar com eles é péssimo. Depois de duas frases, já querem voltar ao trabalho. Uma vez insisti demais em jogar conversa fora, e me levaram para ver se era um derrame.')],
  ['43', x('I still have no good way to explain friendship to them.', 'Até hoje não achei um jeito de explicar a eles o que é amizade.')],
  ['44', x('Robots they are not. But all that sets each one apart is a way of loving the beetle.', 'Robôs eles não são. Mas o que cada um tem de só seu é um jeito de amar o besouro.')],
]
export const LOVES: Line[] = [
  ['45', x('The one in the bed beside mine draws a beetle on the bedpost each time one of their own beetles dies.', 'Quem dorme na cama ao lado da minha desenha um besouro na madeira toda vez que um dos seus besouros morre.')],
  ['45', x('An architect I met makes up stories about beetles that live free.', 'Um arquiteto que conheci inventa histórias de besouros que vivem soltos.')],
  ['45', x('Two farmers had a contest: which of them knew the longer piece of the beetle’s genetic code by heart.', 'Dois fazendeiros disputavam quem sabia de cor o maior trecho do código genético do besouro.')],
]
export const MORNING: Line = ['47', x('Next day, rested: what I wrote up there is more frustration and culture shock than careful observation. The general idea still holds. A shift here should last two weeks at most.', 'Dia seguinte, depois de dormir: o que escrevi aí em cima é mais frustração e choque de cultura do que observação cuidadosa. No geral, mantenho. Cada turno aqui deveria durar no máximo duas semanas.')]
export const PEACE: Line[] = [
  ['48', x('Violence is almost unknown there, except for what is done to people who stray from the pattern or can never work again.', 'Quase não existe violência ali, fora o que se faz com quem foge do padrão ou nunca mais vai poder trabalhar.')],
  ['48', x('Few stray. In most known cases, the cause is a brain that works in another way, or a microbe that did not take hold completely. Those who do their share have all they need, for as long as they can do it.', 'Pouca gente foge. Na maioria dos casos conhecidos, a causa é um cérebro que funciona de outro jeito ou um micróbio que não pegou por completo. Quem faz a sua parte tem tudo de que precisa, enquanto consegue fazer.')],
]
export const PRICE: Line[] = [
  ['49', x('Whoever falls ill, grows old or strays from the pattern, and can no longer work, is killed, and the body is used for transplants. They all know that their own turn will come.', 'Quem adoece, envelhece ou foge do padrão, e não pode mais trabalhar, é morto, e o corpo é aproveitado em transplantes. Todos sabem que um dia será a sua vez.')],
  ['50', x('They can make organs in a laboratory. They choose this because it yields more: it takes 27.8% of the load off the places that grow tissue.', 'Eles sabem fazer órgãos em laboratório. Preferem assim porque rende mais: alivia em 27,8% a carga dos lugares que cultivam tecido.')],
]

export const PAST: Line[] = [
  ['18', x('Some five hundred years ago, this was an ordinary people of traders.', 'Há uns quinhentos anos, esse era um povo comum, de comerciantes.')],
  ['19', x('Around it were some seven thousand other cultures.', 'Em volta dele havia umas sete mil outras culturas.')],
]
export const JOINED: Line[] = [
  ['19', x('Then came the beetle with its microbe. That one people destroyed most of the others, or absorbed them.', 'Então veio o besouro, com o micróbio. Aquele povo destruiu a maior parte dos outros, ou engoliu.')],
  ['20', x('The rest came to an end in 1712, when nature collapsed. One of the causes: that same people had killed off the animals that ate the beetle.', 'O resto acabou em 1712, quando a natureza desabou. Uma das causas: aquele mesmo povo tinha matado os bichos que comiam o besouro.')],
  ['21', x('One dominant culture is left, and one language. Apart from some words, it is the same Dutch spoken on Earth. The file does not say why.', 'Sobrou uma cultura dominante e uma língua só. Tirando algumas palavras, é o mesmo holandês que se fala na Terra. A ficha não diz por quê.')],
]

export const RULE: Line = ['55', x('Never teach them what a lie is.', 'Nunca ensine a eles o que é mentir.')]
export const SECRET: Line[] = [
  ['51', x('They can open portals between their planet and Earth. By agreement, they use only the places that the Foundation chooses.', 'Eles conseguem abrir portais entre o planeta deles e a Terra. Pelo acordo, só usam os lugares que a Fundação escolhe.')],
  ['52', x('In exchange, the Foundation promised to get Earth ready for the beetle. It is not doing so.', 'Em troca, a Fundação prometeu preparar a Terra para receber o besouro. Não está fazendo nada disso.')],
  ['53', x('The Foundation’s lie: something unknown on Earth makes the beetle sterile and stops people born here from carrying it.', 'Para eles, diz que uma coisa desconhecida, na Terra, deixa o besouro estéril e impede quem nasceu aqui de carregá-lo. É mentira.')],
  ['54', x('They believe it because lying is of no use among them: they do not know what it is, and seldom check what they hear.', 'Funciona porque, entre eles, mentir não serve para nada, e por isso não sabem o que é. Raramente conferem o que ouvem.')],
  ['55', x('Tests showed: once the idea is explained, they understand it very well. So explaining it is forbidden.', 'Testes mostraram que, quando alguém explica a ideia, eles entendem muito bem. Por isso é proibido explicar.')],
]
export const AHEAD: Line[] = [
  ['25', x('The Committee has begun to change the genes of the whole planet. It will take thirty years. One aim is for each person to carry ten times more beetles.', 'O Comitê começou a mudar os genes do planeta inteiro. O trabalho vai levar trinta anos. Uma das metas é que cada pessoa carregue dez vezes mais besouros.')],
  ['16', x('There is a cure. With no beetle in the body and no new doses, the microbe dies, and within two years of that the person has recovered completely.', 'Existe cura. Sem besouro no corpo e sem novas doses, o micróbio morre, e em até dois anos depois disso a pessoa se recupera por completo.')],
  ['60', x('In a war against all the countries of Earth together, they would win.', 'Numa guerra contra todos os países da Terra juntos, eles ganhariam.')],
  ['61', x('By ten votes to three, the council that runs the Foundation approved putting an end to the threat. It has no workable way yet. Meanwhile it keeps up diplomacy and puts off the war.', 'Por dez votos a três, o Conselho que manda na Fundação aprovou acabar com a ameaça. Ainda não tem um jeito viável. Enquanto isso, mantém a diplomacia e adia a guerra.')],
  ['62', x('The Committee also expects to reach planets of other stars, and make them fit to live on, within thirty years. After that, ending the threat will no longer be practicable.', 'O Comitê também calcula que, em até trinta anos, vai chegar a planetas de outras estrelas e deixá-los prontos para morar. Depois disso, acabar com a ameaça será impraticável.')],
]

export const HALF: Text = x('Shah, who wrote about the streets, reported this half an hour after an elevator stopped.', 'Shah, das ruas estreitas, relatou isto meia hora depois de um elevador parar.')
export const STOP: Line[] = [
  ['63', x('A person from there and I had an elevator to ourselves. The door had just closed when that person tore a panel from the wall and pulled at the wires. We stopped.', 'Eu estava a sós num elevador com um morador de lá. A porta mal tinha fechado quando ele arrancou um painel da parede e puxou uns fios. O elevador parou.')],
  ['63', x('Then we talked, and by chance I recorded it.', 'Então conversamos, e por acaso eu gravei.')],
]
/** s: Shah, i: the one who stopped the elevator. A leading ~ is a pause before the line. */
export type Say = [who: 's' | 'i' | 'S', f: string, t: Text]
export const SAY: Say[] = [
  ['s', '', x('What do you think you’re doing?', 'O que você está fazendo?')],
  ['i', '64', x('I wanted us to be alone for a bit, and nobody to notice.', 'Queria ficar a sós com você um pouco, sem chamar atenção.')],
  ['S', '65', x('What exactly are you?', 'O que é você?')],
  ['i', '66', x('That was quick. I adapt easily to whatever is new. In you people I saw ways to think and talk that did not exist on my planet, and I took them. Five hundred years ago I saw an animal on two legs that could become anything, and I took it too.', 'Você pega rápido. Eu me adapto fácil ao que é novo. Em vocês, vi jeitos de pensar e de falar que não existiam no meu planeta, e peguei para mim. Há quinhentos anos, vi um bicho de duas pernas que podia virar qualquer coisa, e peguei também.')],
  ['S', '', x('Ah. Now I see, I believe.', 'Ah. Acho que entendi.')],
  ['i', '67', x('You people found a microbe that builds working nerve cells. And it never crossed your minds that it could be thinking?', 'Vocês acharam um micróbio que forma neurônios que funcionam. E não passou pela cabeça de ninguém que ele podia estar pensando?')],
  ['s', '67', x('You could have given us a hint. We keep some of you on Earth. One of those could talk to our scientists, they would be far better at…', 'Você podia ter dado algum sinal. A gente guarda uns de você lá na Terra. Um deles podia falar com os nossos cientistas, que são bem mais…')],
  ['i', '68', x('It won’t take that long. All I have is a proposal.', 'Não preciso de tanto tempo seu. Só tenho uma proposta.')],
  ['s', '68', x('So you stopped an elevator to give me an elevator pitch. Fine, go on.', 'Conversa de vendedor, e logo no elevador? Está bem, pode falar.')],
  ['i', '68', x('Give in.', 'Desistam.')],
  ['s', '', x('Sorry, what?', 'Como é?')],
  ['i', '69', x('Stop resisting. People here say openly that they want your planet, and I can see that you don’t like the idea. And spare me the story that you can’t accept me. An Earth immune to me by magic, where beetles can’t live? I don’t believe a word of it.', 'Parem de resistir. O povo daqui não esconde que quer o planeta de vocês, e dá para ver que vocês não gostam da ideia. E não me venha dizer que não podem me aceitar. Uma Terra imune a mim por mágica, onde besouro não vive? Não acredito nem um pouco.')],
  ['s', '', x('Say you are right. Why should we accept?', 'Digamos que você tenha razão. Por que a gente deveria aceitar?')],
  ['i', '70', x('I have plenty of what you people care about. Tired of wars? I give everyone the same purpose, and nobody will feel like leaving it. You value life, and treating people well? Nobody here is violent, nobody hates, nobody deceives, because with me everyone is worth something. Comfort? They are overjoyed to serve me and to feel me. And they are short of nothing.', 'Tenho muito do que vocês valorizam. Cansaram de guerra? Dou a todos um propósito só, e ninguém vai ter vontade de sair dele. Vocês se importam com a vida, com tratar bem as pessoas? Aqui não tem violência, nem ódio, nem mentira, porque comigo todo mundo tem valor. Querem luxo? Eles são felicíssimos de me servir e de me sentir. E não falta nada a ninguém.')],
  ['s', '71', x('I have watched what they do here to the old, the sick and the different. I know what this planet’s other peoples suffered at their hands. And I know how they learned to do all that.', 'Vi o que fazem aqui com os diferentes, os velhos e os doentes. Sei o que fizeram com os outros povos deste planeta. E sei como eles aprenderam a fazer isso.')],
  ['i', '72', x('If that is what bothers you, it can be different. Changing is what I do best.', 'Se é isso que incomoda, eu posso mudar. Mudar é o que eu faço de melhor.')],
  ['s', '73', x('But not the main thing, I suspect: people as tools for making more beetles.', 'No principal, duvido: transformar a gente em ferramenta para fazer mais besouros.')],
  ['i', '73 74', x('Allow me one thing that I won’t give up. I am offering to end every problem your world has. What makes you need to stop me? Can you tell me that?', 'Eu também tenho direito a um ponto em que não cedo. Estou oferecendo acabar com todos os problemas do mundo de vocês. Por que você precisa me impedir? Você sabe, pelo menos?')],
]
export const HUSH: Line = ['74', x('Shah gives no answer.', 'Shah não responde.')]
export const SAY2: Say[] = [
  ['i', '75', x('Today you can choose whether I come in. Thirty years from now, there will be nothing to choose. If it is today, they can go gently with you.', 'Hoje vocês podem escolher se eu entro ou não. Daqui a trinta anos, não vai ter escolha. Se for agora, eles podem pegar leve com vocês.')],
  ['S', '76', x('You never get to stop. However far you go, whatever you achieve, however many beetles you have, you carry on. If something is in your way you go around it, and if you must, you kill. We can’t… let that happen. There has to be an end to everything.', 'Você nunca termina. Não importa até onde chegue, o que consiga, quantos besouros tenha, você continua. Se alguma coisa atrapalha, você dá a volta, e mata, se precisar. Isso… não pode acontecer. Tudo precisa ter um fim.')],
  ['i', '77', x('An end? Getting away from it is the whole idea. Deep down that is all any of us are, ways of putting the end off, each one different. Shall I tell you where you and I really part?', 'Quer falar de fim? A graça toda é escapar dele. No fundo, é isso que nós todos somos: jeitos diferentes de adiar o fim. Quer saber qual é a diferença de verdade entre nós dois?')],
  ['s', '', x('Go ahead.', 'Qual?')],
  ['i', '77 78', x('You people shield yourselves from the end, make peace with it, look for something to forget it. And it comes all the same. I see to it that nothing follows me, and that nothing is left that could stop me.', 'Vocês se protegem do fim, fazem as pazes com ele, procuram uma distração. E ele vem do mesmo jeito. Eu garanto que nada venha depois de mim, e que não sobre nada capaz de me parar.')],
]
export const END: Line = ['78', x('The end of it all is me.', 'Eu sou o fim.')]
export const DOORS: Line = ['79', x('At that moment a technician got the doors open, and it walked out.', 'Nessa hora, um técnico conseguiu abrir as portas, e ele saiu.')]
export const GONE: Line = ['79', x('I went looking for it. I never found it again.', 'Procurei por ele. Não achei mais.')]

export const SIGN = {
  cable: x('Hernandez, field notes', 'Hernandez, notas de campo'),
  streets: x('Shah, first report', 'Shah, primeiro relatório'),
  lumps: x('Marino, field notes', 'Marino, notas de campo'),
  rant: x('Hernandez, personal notes', 'Hernandez, notas pessoais'),
  price: x('Boone, field notes', 'Boone, notas de campo'),
  end: x('Shah', 'Shah'),
}
