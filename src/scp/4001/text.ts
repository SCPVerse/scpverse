// What is written on the page of SCP-4001. The scroll is Theopoles; from the walk on it is Dr. Abrams, in printed notes and one letter.
// The scroll takes no wish, no tomorrow and no "if". Dr. Travers's remarks are told as plain facts, never as what Abrams thinks.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const T = {
  day: x('One more day', 'Mais um dia'),
  tag: [
    x('A book for every person who has ever lived. Do not write in any of them.', 'Um livro para cada pessoa que já viveu. Não escreva em nenhum.'),
    x('What is written in one happens to its owner.', 'O que se escreve num deles acontece com o dono.'),
    x('Library SCP-4001, under Alexandria, Egypt.', 'Biblioteca SCP-4001, sob Alexandria, no Egito.'),
    x('This is the scroll of Theopoles.', 'Este é o rolo de Theopoles.'),
  ],
  wait: x('Wait', 'Espera'),
  who: [
    x('My name was Theopoles.', 'Meu nome era Theopoles.'),
    x('I learned in the great library of Alexandria, from the Watcher before me. There is another underneath, and nothing in the world matters more: Alexandria Eternal, a present from every god. Not even the pharaohs knew of the secret door.', 'Aprendi na grande biblioteca de Alexandria, com o Vigia anterior. Embaixo há outra, a coisa mais importante do mundo: Alexandria Eterna, presente de todos os deuses. Nem os faraós sabiam da porta secreta.'),
    x('She is older than the city. She was already watched over when King Alexander came, and the great library was put on top. Her true name I never found.', 'Ela é mais velha que a cidade. Já a guardavam quando o rei Alexandre chegou, e a grande biblioteca foi feita por cima. O nome verdadeiro dela nunca achei.'),
  ],
  fire: [
    x('The Romans came in ships, burning, and the fire reached the library above.', 'Os romanos vieram em navios, queimando, e o fogo chegou à biblioteca de cima.'),
    x('I came down here for shelter. It all caved in, and I was trapped.', 'Desci para me abrigar. Tudo desabou, e fiquei preso.'),
  ],
  blood: [
    x('Before a moon had passed, the water was gone and I was starving.', 'Em menos de uma lua, a água acabou, e eu morria de fome.'),
    x('I found my scroll and wrote in it, in blood, that I was well.', 'Achei meu rolo e escrevi nele, com sangue, que estava bem.'),
    x('After that, each time I felt death come near, I wrote another line. I was never immortal. I bought one day at a time.', 'Sempre que senti a morte perto, escrevi mais uma linha. Nunca fui imortal. Comprei um dia de cada vez.'),
  ],
  years: [
    x('I held on because she needed someone to walk her aisles and let her know that she is loved.', 'Aguentei porque ela precisava de alguém que a percorresse e a fizesse saber que é amada.'),
    x('In the dark she spoke to me in a low voice, and she left messages in this scroll. She told me to wait. I waited.', 'No escuro ela me falava baixinho e deixava recados neste rolo. Mandou esperar. Esperei.'),
    x('Many times I walked her from end to end, reading lives that were simple, glorious, beautiful and ugly.', 'Andei por ela de ponta a ponta muitas vezes, lendo vidas simples, gloriosas, belas e feias.'),
    x('The torches turned into candles, then oil lamps. The benches turned into leather. The scrolls all turned into books, except mine.', 'As tochas viraram velas, depois lâmpadas a óleo. Os bancos viraram couro. Os rolos viraram livros, menos o meu.'),
  ],
  found: [
    x('Then I was found, and a philosopher, Koudopolis, spoke my language.', 'Então me encontraram, e um filósofo, Koudopolis, falou a minha língua.'),
    x('I asked whether he was a scholar or had come to rob a tomb, and warned him of the curse. The last queen I remembered was Cleopatra. Nineteen hundred years, he worked out. For some minutes I could not speak.', 'Perguntei se era sábio ou ladrão de túmulo, e avisei da maldição. A última rainha de que me lembrava era Cleópatra. Mil e novecentos anos, ele calculou. Fiquei minutos calado.'),
    x('But he had read the books, and she had not punished him. I told him my name.', 'Mas ele tinha lido os livros, e ela não o castigou. Eu disse o meu nome.'),
    x('In the middle of the talk I pricked my finger with a sliver of metal and wrote the line of the day. He asked what that was. One more day, I answered.', 'No meio da conversa furei o dedo com uma lasca de metal e escrevi a linha do dia. Ele perguntou o que era aquilo. Mais um dia, respondi.'),
  ],
  sky: [
    x('I had waited so long for someone to say that it was not for nothing.', 'Esperei tanto por alguém que me dissesse que não foi em vão.'),
    x('There was no pharaoh any more, and no Rome. There were other empires: great ones, he said, but not good ones. I asked that none should ever find this place.', 'Já não havia faraó nem Roma. Havia outros impérios: grandes, ele disse, mas não bons. Pedi que nenhum achasse este lugar.'),
    x('Then I asked to see the sky again. He agreed to ask his superiors, and I called him Watcher.', 'Pedi para ver o céu de novo. Ele aceitou perguntar aos chefes, e eu o chamei de Vigia.'),
    x('They said yes.', 'Eles deixaram.'),
  ],

  lh: x('A note by Dr. Abrams, head of the archive, from long after', 'Nota do Dr. Abrams, chefe do arquivo, de bem depois'),
  out: [
    x('Theopoles went up with Dr. Koudopolis on a clear night, talked a little, and died shortly after sunrise. He is in a small grave outside the city. The doctor swears that nothing he heard matters, and nobody has got him to tell it.', 'Theopoles subiu com o Dr. Koudopolis numa noite limpa, conversou um pouco e morreu logo depois do nascer do sol. Está num túmulo pequeno, fora da cidade. O doutor jura que nada do que ouviu importa, e ninguém o fez contar.'),
    x('The books stand in order of birth. From here on, every step goes further into the past.', 'Os livros seguem a ordem de nascimento. Daqui em diante, cada passo vai mais longe no passado.'),
  ],

  base: [x('Base Camp', 'Acampamento-base'), x('Whoever was born just now', 'Quem nasceu agora')],
  room: [
    x('The noise never stops: new books and shelves appearing, several books a second. There are some 120 billion by now.', 'O barulho não para: são estantes e livros novos, vários livros por segundo. Já são uns 120 bilhões.'),
    x('Each one writes itself, with its owner’s name on the spine, in a language that does not exist. Whoever can read understands it. Out of here, the book vanishes and goes back to its shelf.', 'Cada um se escreve sozinho, com o nome do dono na lombada, numa língua que não existe e que todo leitor entende. Fora daqui, some e volta à estante.'),
    x('The stairs come down a tower into this room, well over a thousand kilometres long. Walk straight ahead and you end up where you began. In good light, you can see yourself far off.', 'A escada desce por uma torre até esta sala, com bem mais de mil quilômetros. Quem anda sempre em frente volta ao começo e, com boa luz, se vê ao longe.'),
  ],
  inn: [
    x('Archaeologists found the place in the 19th century, and the Foundation wiped their memory and went on digging, pretending to find potsherds and bones. On the 17th day in here, the first team came upon Theopoles.', 'Arqueólogos acharam o lugar no século 19, e a Fundação apagou a memória deles e seguiu cavando, fingindo achar cacos e ossos. No 17º dia aqui dentro, a primeira equipe encontrou Theopoles.'),
    x('The entrance is now a fake warehouse, on a block that is ours. Fire, guns and blades are forbidden. A pen needs the vote of most of the council, the heads of the Foundation.', 'Hoje a entrada é um galpão falso, num quarteirão nosso. Fogo, arma e lâmina são proibidos. Caneta, só com o voto da maioria do conselho, os chefes da Fundação.'),
  ],
  mm: x('Marvin and Molly', 'Marvin e Molly'),
  bots: [
    x('Two robots read the name on every book, in twelve years. Molly writes down who is born. Marvin fetches books, and was given wings: he flies over the shelves at 250 km an hour.', 'Dois robôs leram o nome de cada livro, em doze anos. Molly anota quem nasce. Marvin busca livros e ganhou asas: voa sobre as estantes a 250 km por hora.'),
    x('One day a book appeared called “Marvin and Molly”. We took the two away, and it vanished. When the two came back, so did the book, and it called their being taken away cruel. They are the only ones with a book who are not human.', 'Um dia apareceu o livro “Marvin e Molly”. Levamos os dois embora, e ele sumiu. Os dois voltaram, o livro também, chamando a retirada de crueldade. São os únicos não humanos com livro.'),
  ],

  k20: [x('20 km', '20 km'), x('Whoever was born in 2000', 'Quem nasceu em 2000')],
  rule: [
    x('Whatever is written or crossed out in a book comes true, even in the past: memories, places, bodies, whether somebody existed.', 'O que se escreve ou se risca num livro vira verdade, até no passado: lembranças, lugares, corpos, a existência de alguém.'),
    x('Dr. Waylon Henricks ran the tests:', 'O Dr. Waylon Henricks fez os testes:'),
  ],
  slips: [
    ['w', x('Written', 'Escrito'), x('“Lost all his hair.” In 75 seconds the man was bald.', '“Perdeu todo o cabelo.” Em 75 segundos, o homem estava careca.')],
    ['s', x('Crossed out', 'Riscado'), x('The line where a woman breaks her back. In two and a half minutes she got out of bed, with no memory of being hurt.', 'A linha em que uma mulher quebra a coluna. Em dois minutos e meio ela levantou da cama, sem se lembrar do machucado.')],
    ['w', x('Written', 'Escrito'), x('Somebody’s death. It was in the next day’s newspaper. I forbade killing this way, and Henricks was punished.', 'A morte de uma pessoa. Saiu no jornal do dia seguinte. Proibi matar assim, e Henricks foi punido.')],
    ['s', x('Changed', 'Trocado'), x('One word on a first page. The owner of the book flickered, there and not there, and 26 of our staff had nosebleeds.', 'Uma palavra na primeira página. O dono do livro piscou, sumindo e voltando, e o nariz de 26 funcionários sangrou.')],
    ['s', x('Crossed out', 'Riscado'), x('A crime, from the book of the man who did it. We found out that he had died three years before. The victim died all the same, in an accident, three days after the date of the crime. Does the past try to go back? Henricks wondered.', 'Um crime, do livro de quem o cometeu. Descobrimos que ele morreu três anos antes. A vítima morreu assim mesmo, num acidente, três dias depois da data do crime. O passado tenta voltar? Henricks se perguntou.')],
    ['w', x('Made up', 'Inventado'), x('A man, Henry Adams, in a book put on the shelf. He appeared. The book went on writing itself, said that his death was just, and he died within minutes. A day later the book was gone.', 'Um homem, Henry Adams, num livro posto na estante. Ele apareceu. O livro continuou se escrevendo, disse que a morte dele era justa, e ele morreu em minutos. Um dia depois, o livro sumiu.')],
    ['w', x('To bring back the dead', 'Para trazer mortos de volta'), x('Four times. Only the first more or less worked. Another person came back, begging to be let go. The last one damaged one of our buildings and cost Henricks his post. One of the council forbade it: a book lengthens a life, and does not give back the dead.', 'Quatro vezes. Só a primeira deu mais ou menos certo. Outra pessoa voltou pedindo para ir embora. A última causou estragos num prédio nosso e custou o cargo de Henricks. Um dos chefes do conselho proibiu: um livro prolonga uma vida, e não devolve os mortos.')],
  ] as [string, Text, Text][],
  claire: [
    x('Dr. Claire Williams, a researcher, had cancer.', 'A pesquisadora Claire Williams tinha câncer.'),
    x('The test team wrote that she was cured. Seven months later the cancer was back.', 'A equipe dos testes escreveu que ela estava curada. Sete meses depois, a doença voltou.'),
    x('The second time, the team wrote that it was for good. It lasted two years. She is going to have to do it again.', 'Na segunda vez, escreveu “para sempre”. Durou dois anos. Ela vai ter de repetir.'),
  ],

  torn: x('The book with its first page missing', 'O livro sem a primeira página'),
  pet: [
    x('Somebody whose name is covered up, with leave to come in, asked Marvin for a book.', 'Alguém de nome coberto, com licença para entrar, pediu um livro a Marvin.'),
    x('Seven hours later, 43 of our staff had nosebleeds. We found the visitor alone, confused, the book on the floor and its first page torn out.', 'Sete horas depois, 43 funcionários sangraram pelo nariz. Achamos a visita sozinha, confusa, com o livro no chão e a primeira página arrancada.'),
    x('It was the life of Dr. Junifer Peters: missions, promotions, a love affair, the quarrel, and a rivalry full of spite. The rival’s name is covered up too.', 'Era a vida da Dra. Junifer Peters: missões, promoções, um namoro, a briga e uma rivalidade cheia de rancor. O nome do rival também está coberto.'),
    x('We sewed the page in with needle and thread. A woman appeared at Foundation headquarters, flickering, in a panic. Hours later she vanished, and she has not come back.', 'Costuramos a página com linha e agulha. Uma mulher apareceu na sede da Fundação, piscando, em pânico. Horas depois sumiu, e não voltou.'),
    x('There is not one paper with her name on it, and none of the staff remembers her. Since then, only archive staff may be alone in here. All it takes is one person tearing out one early page, and the whole of human history breaks.', 'Não há um papel com o nome dela, e nenhum colega se lembra dela. Desde então, só quem é do arquivo fica sozinho aqui. Basta arrancar uma página antiga, e toda a história humana se quebra.'),
  ],

  camps: [
    [x('130 km', '130 km'), x('Albert Einstein', 'Albert Einstein')],
    [x('250 km', '250 km'), x('Leonardo da Vinci', 'Leonardo da Vinci')],
    [x('430 km', '430 km'), x('The emperor Charlemagne', 'O imperador Carlos Magno')],
    [x('600 km', '600 km'), x('Marcus Aurelius, emperor of Rome', 'Marco Aurélio, imperador de Roma')],
    [x('970 km', '970 km'), x('The founders of Ur, one of the first cities', 'Os fundadores de Ur, uma das primeiras cidades')],
  ],
  bones: x('Another 38 km on, in the dark, the robots found three skeletons: two people and a horse. They came in some 2,400 years ago.', 'Mais 38 km adiante, no escuro, os robôs acharam três esqueletos: duas pessoas e um cavalo. Entraram uns 2.400 anos atrás.'),
  far: x('Between one camp and the next, days or weeks on foot.', 'De um acampamento ao outro, dias ou semanas a pé.'),

  firsth: x('The first books', 'Os primeiros livros'),
  spines: [x('Firebringer', 'Quem Trouxe o Fogo'), x('Hunter', 'Caçador'), x('Chief', 'Chefe'), x('Mother', 'Mãe'), x('Friend-Killer', 'Mata-Amigo')],
  first: [
    x('They are some 75,000 years old. Instead of a name, some carry what the person was.', 'Têm uns 75 mil anos. Em vez de nome, alguns trazem o que a pessoa era.'),
    x('Hardly any is tied to another book. It fits a theory: around then, a volcano left the world with some 5,000 people able to have children.', 'Quase nenhum tem ligação com outro livro. Combina com uma teoria: por essa época, um vulcão deixou o mundo com umas 5 mil pessoas capazes de ter filhos.'),
  ],

  again: [x('Base Camp', 'Acampamento-base'), x('You have come round', 'Você deu a volta')],
  ash: [
    x('The council voted, and near here we cut out one square metre of the carpet. Underneath there was concrete covered in ash, from wood and paper, 70 to 80 thousand years old. It seems to lie under almost the whole floor.', 'O conselho votou, e cortamos um metro quadrado do tapete, aqui perto. Embaixo havia cimento coberto de cinza de madeira e papel, com 70 a 80 mil anos. Parece estar sob quase todo o piso.'),
    x('I advised them to stop and put the carpet back. No record and no book tells of that fire.', 'Aconselhei parar e pôr o tapete de volta. Nenhum registro e nenhum livro conta esse fogo.'),
  ],
  letter: [
    x('Waylon,', 'Waylon,'),
    x('I have spent more than half my life down here, like a dozen or so managers before me. There may be no better tool than this place, and no worse weapon.', 'Passei mais da metade da vida aqui, como uma dúzia de chefes antes de mim. Este lugar pode ser a melhor ferramenta, e a pior arma.'),
    x('This library has a personality. She lets us bend some of her rules, and punishes whoever goes too far. I read your book, and saw her contempt for the man who played God.', 'Esta biblioteca tem personalidade. Deixa mexer em algumas regras e castiga quem passa do limite. Li o seu livro e vi o desprezo dela por quem quis brincar de Deus.'),
    x('I read mine too, and those of nearly all of us. I found them fair, on the whole. She judges what we did, and also what we meant by it.', 'Li também o meu e o de quase todos daqui. No geral, achei justo. Ela julga o ato e também a intenção.'),
    x('We are here because she allows it. Respect her, or Alexandria could be the end of us all.', 'Estamos aqui porque ela deixa. Respeite, ou Alexandria pode acabar com todos.'),
  ],
  sign: [x('Dr. Lincoln Abrams', 'Dr. Lincoln Abrams'), x('Archive Manager, Watcher of Alexandria Eternal', 'Chefe do arquivo, Vigia de Alexandria Eterna')],
}
