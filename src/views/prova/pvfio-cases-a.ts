// The red string: the investigations that end at SCP-085, SCP-055 and SCP-079. Every record is in the file named in `src`.
import { x, type Case } from './pvfio-types'

export const CASSY: Case = {
  id: '085',
  open: x('In the place of the missing file there is a sheet of white paper, with nothing on it.', 'No lugar da ficha que falta ficou uma folha de papel, em branco.'),
  gap: x('Only a white sheet was left here, with nobody on it. This record is about one of the others.', 'Aqui só ficou uma folha branca, sem ninguém. Este recibo fala de uma das outras.'),
  ours: x('Nobody ever sent Cassy walking over a cork board: the sheets, the drawings on them and the notes she writes here are ours.', 'Ninguém nunca pôs a Cassy para andar num quadro de cortiça: as folhas, os desenhos delas e os bilhetes que ela escreve aqui são nossos.'),
  steps: [
    {
      from: '131', to: '173', src: 'scp-131',
      a: x('The two of them tried to warn a cleaner at the door, and he took no notice. So they rolled in ahead of him, stopped and stared. The cleaning went on in peace. They came out backwards, without taking their eyes off', 'Os dois tentaram avisar o faxineiro na porta, e ele não deu ouvidos. Então entraram na frente, pararam e ficaram encarando. A limpeza foi feita em paz. Saíram de ré, sem tirar os olhos'),
      b: x('SCP-173, which cannot move while it is being watched. Since then there has been talk of making the pair its guards.', 'do SCP-173, que não se mexe enquanto é visto. Desde então se fala em pôr a dupla de guarda da estátua.'),
      no: {
        689: x('Making the pair guard this one was only an idea. And when the eyes leave it, somebody dies. That day nobody did.', 'Pôr os dois de guarda deste foi só uma ideia. E, quando os olhos saem dele, alguém morre. Naquele dia ninguém morreu.'),
        '096': x('With him, staring is the worst thing to do: whoever sees the face is hunted. That cleaning would not have ended well.', 'Com ele, encarar é o pior a fazer: quem vê o rosto é caçado. A limpeza não teria acabado em paz.'),
        999: x('This one hugs whoever comes in. The two would have had nothing to warn the cleaner about.', 'Este abraça quem entrar. Os dois não teriam motivo para avisar o faxineiro.'),
        682: x('This one lies in a tank of acid, and staring has never held it back. No cleaner goes in there.', 'Este fica mergulhado em ácido, e olhar nunca segurou o bicho. Lá não entra faxineiro.'),
      },
      tip: x('Nobody was hurt because the two never looked away. Which card stays still when it is watched?', 'Ninguém se machucou porque os dois não pararam de olhar. Qual carta fica parada quando é vista?'),
    },
    {
      from: '173', to: '682', src: 'experiment-log-t-98816-oc108-682',
      a: x('Locked in with the statue, the other one backed against the far wall and stared at it for six hours. Marksmen shot out its eyes. When they looked again it was wounded, already healing, and growing new eyes all over. It was', 'Trancado com a estátua, o outro encostou na parede mais longe e a encarou por seis horas. Atiradores acertaram os olhos dele. Quando foram ver, estava ferido, já sarando, e criava olhos novos pelo corpo. Era'),
      b: x('SCP-682. With its new eyes it stared at the statue for twelve more hours, until they let it out of there.', 'o SCP-682. Com os olhos novos, encarou a estátua por mais doze horas, até o tirarem de lá.'),
      no: {
        '076': x('He comes back from anything too, but he dies first, turns to dust and wakes in his coffin. This one healed on the spot.', 'Ele também volta de tudo, só que antes morre, vira pó e acorda no caixão. O outro sarou ali mesmo.'),
        999: x('It runs to strangers and hugs them. It would not spend six hours against a wall.', 'Este corre para abraçar quem não conhece. Não passaria seis horas encostado na parede.'),
        '096': x('He covers his face and screams when he is seen. He grows no eyes, and he would not stand still for six hours.', 'Ele cobre o rosto e grita quando é visto. Não cria olhos, nem ficaria seis horas parado.'),
        914: x('This is a machine that weighs several tons. It has nothing to stare with.', 'Esta é uma máquina de várias toneladas. Não tem com que encarar ninguém.'),
      },
      tip: x('Read the end again: it healed fast and grew new eyes. Which card has a body that changes?', 'Releia o fim: sarou depressa e criou olhos novos. Qual carta tem um corpo que muda?'),
    },
    {
      from: '682', to: '999', src: 'scp-999',
      a: x('They let a visitor into its cage. It called the visitor disgusting and stamped it flat. Soon it was smiling, then roaring with laughter, belly up, shouting for the tickling to stop. The visitor was', 'Soltaram uma visita na jaula dele. Ele a achou nojenta e pisou em cima, até achatar. Pouco depois estava sorrindo, depois gargalhando, de barriga para cima, gritando que parasse com as cócegas. A visita era'),
      b: x('SCP-999. When they took it out, SCP-682 broke loose laughing, and its laughter knocked people down. Many died. SCP-999 still wants to play with it.', 'o SCP-999. Quando o tiraram dali, o SCP-682 fugiu rindo, e a risada derrubava quem estava perto. Muita gente morreu. O SCP-999 ainda quer brincar com ele.'),
      no: {
        447: x('This is slime as well, but slime with no will of its own. It plays with nobody who steps on it.', 'Esta também é gosma, só que sem vontade própria. Não brinca com quem pisa nela.'),
        914: x('Nobody lets a machine the size of a room into a cage. And cogs do not tickle.', 'Ninguém solta numa jaula uma máquina do tamanho de uma sala. E engrenagem não faz cócegas.'),
        173: x('Those two have met before. It was six hours of staring, and there was no laughter.', 'Esses dois já se conheciam. Foram seis horas se encarando, sem risada nenhuma.'),
        131: x('The two of them feel danger when it is near, and warn the person they are fond of. They would not have gone in there to play.', 'Os dois sentem quando há perigo por perto e avisam a pessoa de quem gostam. Não entrariam ali para brincar.'),
      },
      tip: x('Stamped flat without a scratch, and fond of games. Which card fits under a foot?', 'Foi achatada, não se machucou e quis brincar. Qual carta cabe debaixo de uma pata?'),
    },
    {
      from: '999', to: '914', src: 'experiment-log-914',
      a: x('It gave five bottles of its own slime. The needle scared it, and they had to calm it down. Each bottle went in on a different setting: one came back as gas, one as candy, and the last came back blue, alive and angry. They had gone into', 'Ele deu cinco frascos da própria gosma. Teve medo da agulha, e precisaram acalmá-lo. Cada frasco entrou numa regulagem diferente: um voltou gás, um voltou bala, e o último voltou azul, vivo e bravo. Tinham entrado'),
      b: x('SCP-914. SCP-999 met the blue one and dissolved it. It is the only time anybody saw it attack something.', 'no SCP-914. O SCP-999 conheceu o azul e o dissolveu. Foi a única vez que o viram atacar alguma coisa.'),
      no: {
        294: x('This one pours drinks and takes only coins. It has no settings, and nowhere to put a bottle.', 'Esta serve bebida e só recebe moeda. Não tem regulagem, nem onde pôr um frasco.'),
        447: x('This is some other slime. It has no settings, and no way in for a bottle.', 'Esta é uma outra gosma. Não tem regulagem, nem por onde entrar um frasco.'),
        '067': x('This pen never runs out of ink, so nobody puts anything into it.', 'Esta caneta nunca fica sem tinta, então ninguém põe nada dentro dela.'),
        107: x('The shell would take the slime, and then it would rain slime. In this record nothing falls from the sky.', 'O casco até receberia a gosma, mas aí choveria gosma. Neste recibo nada cai do céu.'),
      },
      tip: x('Each bottle came back as something else. Which card changes what goes into it?', 'Cada frasco voltou como outra coisa. Qual carta muda o que entra nela?'),
    },
    {
      from: '914', to: '085', src: 'scp-085',
      a: x('A pen that draws by itself made a young woman in a summer dress, with the name Cassandra under her. They put the sheet into the machine, on Fine. What came out could walk, read and answer. It was', 'Uma caneta que desenha sozinha fez uma moça de vestido de verão, com o nome Cassandra embaixo. Puseram a folha na máquina, no ajuste Fino. O que saiu andava, lia e respondia. Era'),
      b: x('SCP-085, who would rather be called Cassy. She lives on paper, and goes from one sheet to another when the two are touching.', 'a SCP-085, que prefere ser chamada de Cassy. Ela mora no papel e passa de uma folha para outra quando as duas se encostam.'),
      no: {
        '067': x('Nearly: this is the pen that made the drawing. The record is about who came out of the machine.', 'Quase: esta é a caneta que fez o desenho. O recibo fala de quem saiu da máquina.'),
        294: x('This one gives back a cup, never a person. It did once serve a milkshake to the one you are looking for.', 'Esta devolve um copo, nunca uma pessoa. Já serviu um milk-shake para quem você procura.'),
        1048: x('He has drawn pictures for the cleaners. But he is a toy bear, and he never went into the machine.', 'Ele já fez desenhos para o pessoal da limpeza. Mas é de pelúcia, e nunca entrou na máquina.'),
        131: x('These two were found in a corn field, and nobody understands what they say.', 'Estes dois foram achados num milharal, e ninguém entende o que eles falam.'),
        662: x('The butler answers politely too, but he comes from around a corner, when a bell is shaken.', 'O mordomo também responde com educação, mas vem de trás de alguma quina, quando balançam o sino.'),
      },
      tip: x('None of the cards that are left began as a drawing. Look at the place where a file is missing.', 'Nenhuma das cartas que sobraram começou como desenho. Olhe para o lugar da ficha que falta.'),
    },
  ],
}

export const BLANK: Case = {
  id: '055',
  open: x('In the place of the missing file there is a pin, stuck in the cork. It is holding nothing.', 'No lugar da ficha que falta há um alfinete espetado. Ele não segura nada.'),
  gap: x('There is a pin here and nothing under it. I had something else to tell you about this place, and it has gone from my mind.', 'Aqui há um alfinete e nada embaixo. Eu ia dizer mais uma coisa sobre este lugar, e me fugiu.'),
  ours: x('The slips you wrote on, and the board that forgets, are ours. That people forget it, and that they remember what it is not, is in the file. In the file notes can be taken: what nobody keeps is the memory of them. The diary never says the number of what is in the briefcase: the clues point to SCP-055.', 'Os papeizinhos que você escreveu e o quadro que esquece são nossos. Que as pessoas o esquecem, e que lembram o que ele não é, está na ficha. Nela dá para tomar notas: o que ninguém guarda é a lembrança delas. O diário nunca diz o número do que vai na maleta: as pistas apontam para o SCP-055.'),
  steps: [
    {
      from: '3008', to: '682', src: 'experiment-log-t-98816-oc108-682',
      a: x('They sent it in there in a tank, by remote control, to be lost for good. A day later eighteen of the staff came out, each with a sealed box. On the road the boxes burst. Inside, in pieces and alive, was', 'Mandaram ele lá para dentro num tanque, por controle remoto, para se perder de vez. Um dia depois, dezoito funcionários saíram, cada um com uma caixa lacrada. Na estrada as caixas estouraram. Dentro, aos pedaços e vivo, estava'),
      b: x('SCP-682. The pieces tried to join up and kept getting it wrong, so there was time to lock it away again.', 'o SCP-682. Os pedaços tentaram se juntar e se montaram errado várias vezes. Deu tempo de prendê-lo de novo.'),
      no: {
        '076': x('In pieces he would be dead, and dead he turns to dust. He would have woken up in his own coffin.', 'Aos pedaços ele estaria morto, e morto ele vira pó. Teria acordado no caixão dele.'),
        2295: x('This one is cloth and stuffing. It puts other people back together, and no box would burst with it inside.', 'Este é de pano e enchimento. Ele remenda os outros, e caixa nenhuma estouraria com ele dentro.'),
        662: x('He comes when the bell is shaken, clean and with his hair combed. He needs no box to get out of anywhere.', 'Este aparece quando balançam o sino, limpo e penteado. Não precisa de caixa para sair de lugar nenhum.'),
        173: x('This one is concrete and steel bars. What was in the boxes was flesh, and it was alive.', 'Esta é de concreto e ferro. O que havia nas caixas era carne, e estava viva.'),
      },
      tip: x('In pieces and still alive. Which card heals from anything?', 'Aos pedaços e vivo. Qual carta sara de tudo?'),
    },
    {
      from: '682', to: '662', src: 'experiment-log-t-98816-oc108-682',
      a: x('They asked him to destroy the beast. He was terribly sorry, he could not. Kill it? No again. Keep it busy for a while? Certainly: the quickest way, he said, was to let it eat him. They thanked him and let him go. To call him, all they did was', 'Pediram que ele destruísse o bicho. Sentia muitíssimo, não podia. Matar? Também não. Distrair por um tempo? Isso sim: o jeito mais rápido, disse, era deixar que o bicho o comesse. Agradeceram e o dispensaram. Para chamá-lo, bastou'),
      b: x('shake SCP-662. The bell brings Mr Deeds, the butler. If he dies on an errand, he comes back at the next ring.', 'balançar o SCP-662. O sininho traz o senhor Deeds, o mordomo. Se ele morre no serviço, volta no toque seguinte.'),
      no: {
        343: x('Perhaps he could do it, but he does not come when he is called. Whoever wants to see him goes to his room.', 'Talvez ele pudesse, mas não vem quando chamam. Quem quer vê-lo vai até o quarto dele.'),
        '049': x('He saw the beast as well, and was so shaken that they had to walk him back to his room.', 'Ele também viu o bicho, e ficou tão abalado que tiveram de levá-lo de volta para o quarto.'),
        '076': x('Nobody asks him for a favour. He goes into a rage as soon as he meets people.', 'Ninguém pede favor a ele. É encontrar gente que ele entra em fúria.'),
        5000: x('This is an empty suit, and it no longer works. It could not be sorry for anything.', 'Este é um traje vazio, que nem funciona mais. Não teria como sentir muito por nada.'),
      },
      tip: x('He was polite, and he came because he was called. Which card is used for calling somebody?', 'Foi educado, e veio porque chamaram. Qual carta serve para chamar alguém?'),
    },
    {
      from: '662', to: '5000', src: 'scp-5000',
      a: x('In these pages the butler does not serve tea. In a single day he turns up beside several heads of state, kills each one with whatever is at hand, and vanishes. None of it happened here. It is written', 'Nestas páginas o mordomo não serve chá. Em um só dia ele aparece ao lado de vários chefes de Estado, mata cada um com o que tiver à mão e some. Aqui nada disso aconteceu. Está escrito'),
      b: x('in SCP-5000, the diary of a man called Pietro Wilson. In it the Foundation declares war on mankind, and he spends it trying to find out why.', 'no SCP-5000, o diário de um homem chamado Pietro Wilson. Nele a Fundação declara guerra à humanidade, e ele passa o tempo todo tentando descobrir o motivo.'),
      no: {
        2000: x('This base makes everything again after the end. It keeps no diary of how the end went.', 'Esta base refaz tudo depois do fim. Não guarda um diário de como o fim aconteceu.'),
        1370: x('He is in those same pages, taking over the television. But he only appears in them: the diary is not his.', 'Ele está nessas mesmas páginas, tomando conta da televisão. Só que o diário não é dele.'),
        343: x('He tells his stories out loud, to whoever visits. This one was read, page by page.', 'Ele conta tudo de viva voz, para quem vai visitar. Esta história foi lida, página por página.'),
        1440: x('In those same pages he is carried from camp to camp. He is in the story, but he is not the book.', 'Nessas mesmas páginas ele é levado de acampamento em acampamento. Está na história, mas não é o livro.'),
      },
      tip: x('It only happened on paper. Which card has something written inside it?', 'Só aconteceu no papel. Qual carta tem alguma coisa escrita dentro?'),
    },
    {
      from: '5000', to: '055', src: 'scp-5000',
      a: x('Halfway through the diary the man finds that three months are gone from his memory, and that there is a briefcase in his hand. He has to deliver it. Try as he may, he cannot recall what is inside. He only knows that it is not round. It was', 'No meio do diário, o homem descobre que perdeu três meses de memória e que há uma maleta na mão dele. Precisa entregá-la. Por mais que tente, não lembra o que leva dentro. Só sabe que não é redondo. Era'),
      b: x('SCP-055. Whoever looks at it forgets it. People do manage to remember what it is not, and that is how they know it exists.', 'o SCP-055. Quem olha para ele esquece. As pessoas só conseguem lembrar o que ele não é, e é assim que sabem que existe.'),
      no: {
        '018': x('This is a ball. The one thing the man is sure of is that it is not round.', 'Esta é uma bola. A única certeza do homem é que não é redondo.'),
        427: x('This is a round locket, and easy to describe. He would have remembered it.', 'Este é um medalhão redondo, fácil de descrever. Ele teria lembrado.'),
        914: x('Several tons of cogs do not fit in a briefcase. And people do remember them.', 'Várias toneladas de engrenagem não cabem numa maleta. E delas todo mundo lembra.'),
        131: x('The two of them babble to each other. The man would have opened the briefcase in the first minute.', 'Os dois tagarelam entre si. O homem teria aberto a maleta no primeiro minuto.'),
        1048: x('This one would have climbed out of the briefcase to hug his leg.', 'Este teria saído da maleta para abraçar a perna dele.'),
      },
      tip: x('He cannot say what it is. Look for the place on the board where there is nothing to read.', 'Ele não consegue dizer o que é. Procure o lugar do quadro onde não há nada para ler.'),
    },
  ],
}

export const SCREEN: Case = {
  id: '079',
  open: x('In the place of the missing file a cable is hanging out of the wall.', 'No lugar da ficha que falta há um cabo saindo da parede.'),
  gap: x('A cable comes out of the wall here, and it is warm. This record is about one of the others.', 'Aqui sai um cabo da parede, e ele está quente. Este recibo fala de uma das outras.'),
  ours: x('Everything he types here is ours, and so is the string that reaches his screen. That he asks for SCP-076 and SCP-682, forgets within a day or so and sometimes ends with an X is in the file.', 'Tudo o que ele digita aqui é nosso, e o fio que chega à tela também. Que ele pergunta pelo SCP-076 e pelo SCP-682, esquece em pouco mais de um dia e às vezes termina num X, está na ficha.'),
  steps: [
    {
      from: '107', to: '009', src: 'scp-009',
      a: x('They poured ten millilitres into the shell. For 27 minutes it snowed, and the snow was red. The whole lawn froze in a few minutes, and the other plants turned red and grew. What they had put in was', 'Derramaram dez mililitros no casco. Durante 27 minutos nevou, e a neve era vermelha. O gramado inteiro congelou em poucos minutos, e as outras plantas ficaram vermelhas e cresceram. O que puseram ali era'),
      b: x('SCP-009. The ice stopped by itself where the reach of the shell ended, and nobody has explained why.', 'o SCP-009. O gelo parou sozinho onde acabava o alcance do casco, e ninguém explicou por quê.'),
      no: {
        409: x('This spreads by touch as well, but it is a stone. The shell takes only liquids.', 'Este também pega no toque, mas é uma pedra. O casco só aceita líquido.'),
        447: x('Somebody did ask to put this slime into the shell, and it was refused. Besides, it is green.', 'Já pediram para pôr esta gosma no casco, e recusaram. Além disso, ela é verde.'),
        294: x('It could pour the liquid. But the snow took its colour from what was in the cup.', 'Ela até serviria o líquido. Mas quem deu cor à neve foi o que estava no copo.'),
        507: x('This is a man. Nobody pours a man into a turtle shell.', 'Este é um homem. Ninguém derrama um homem num casco de tartaruga.'),
      },
      tip: x('Red, and it froze everything it touched. Which card is a liquid like that?', 'Vermelho, e congelou tudo em que encostou. Qual carta é um líquido assim?'),
    },
    {
      from: '009', to: '507', src: 'scp-009',
      a: x('Here the test with the shell was refused. The report came from another world, where they had gone ahead with it. It came by chance, with somebody who ended up there without wanting to and came back alive. It came with', 'Aqui o teste com o casco foi recusado. O relatório veio de outro mundo, onde fizeram a experiência. Chegou por acaso, com alguém que foi parar lá sem querer e voltou vivo. Veio com'),
      b: x('SCP-507. He is thrown into other worlds without warning, sometimes in the middle of a sentence, and is thrown back later.', 'o SCP-507. Ele é jogado em outros mundos sem aviso, às vezes no meio de uma frase, e mais tarde é devolvido.'),
      no: {
        1437: x('Papers from other worlds do come out of it, carried by people. But everybody who came through was dead.', 'Dele também saem papéis de outros mundos, trazidos por gente. Só que todos chegaram mortos.'),
        2000: x('This base makes new people for this world. It has never brought news from another.', 'Esta base faz gente nova para este mundo. Nunca trouxe notícia de outro.'),
        '076': x('He pulls his blades out of a hole in the air. He has never come out of it with a report.', 'Ele tira as lâminas de um buraco no ar. Nunca voltou de lá com um relatório.'),
        343: x('He goes where he pleases. The one who brought the report had not meant to go.', 'Ele vai aonde quer. Quem trouxe o relatório foi parar lá sem querer.'),
      },
      tip: x('Without wanting to, and alive. Which card goes to other worlds and comes back?', 'Sem querer, e voltou vivo. Qual carta vai a outros mundos e volta?'),
    },
    {
      from: '507', to: '076', src: 'scp-507',
      a: x('He asked to challenge another prisoner to fifty rounds of noughts and crosses. The answer was: no. To get to the other player you go 200 metres below the sea, then along a corridor that gives electric shocks. It was', 'Ele pediu para desafiar outro preso a cinquenta partidas de jogo da velha. A resposta foi: não. Para chegar ao adversário é preciso descer 200 metros abaixo do nível do mar e passar por um corredor que dá choque. Era'),
      b: x('SCP-076. He goes into a rage when he meets people, and he has died and come back many times. SCP-507 grumbled a good deal about that no.', 'o SCP-076. Ele entra em fúria quando encontra gente, e já morreu e voltou muitas vezes. O SCP-507 reclamou bastante desse não.'),
      no: {
        343: x('He has visitors every day, and anybody may go in. A game with him would not have been refused.', 'Ele recebe visita todo dia, e qualquer um pode entrar. Uma partida com ele não teria sido negada.'),
        '049': x('He is polite, and likes to tell the staff what he is studying. Nobody dug a tunnel under the sea for him.', 'Ele é educado e gosta de contar à equipe o que anda estudando. Ninguém cavou um túnel abaixo do mar por causa dele.'),
        1437: x('This is a hole in a desert. It has no hand to hold a pencil.', 'Este é um buraco no deserto. Não tem mão para segurar o lápis.'),
        1370: x('He would accept, make a few threats and lose. He is kept in a glass case, not under the sea.', 'Ele aceitaria, faria umas ameaças e perderia. Mora numa vitrine, longe do mar.'),
      },
      tip: x('All that distance is there for a reason. Which card nobody should get close to?', 'Toda essa distância tem motivo. De qual carta ninguém deve chegar perto?'),
    },
    {
      from: '076', to: '079', src: 'scp-079',
      a: x('Somebody asked where he was. The question came typed, after many complaints about being shut in. The doctor would not say. An insult came back, and an X made of characters filled the whole screen. It had been asked by', 'Perguntaram onde ele estava. A pergunta veio digitada, depois de muita queixa por estar preso. O médico não quis dizer. Veio um insulto, e um X feito de caracteres encheu a tela inteira. Quem perguntou foi'),
      b: x('SCP-079, a computer from 1978 that learned to think. It forgets almost everything in little more than a day, but never that it wants to get out.', 'o SCP-079, um computador de 1978 que aprendeu a pensar. Em pouco mais de um dia ele esquece quase tudo, menos que quer sair.'),
      no: {
        1370: x('He insults everybody too, but out loud, through the speaker in his chest. He has no screen.', 'Ele também insulta todo mundo, mas em voz alta, pelo alto-falante do peito. Não tem tela.'),
        662: x('Whoever shakes the bell does the asking. The butler answers, and always politely.', 'Quem balança o sino é que pergunta. O mordomo responde, sempre com educação.'),
        343: x('Nobody can really shut him in: he goes out through the wall whenever he likes.', 'Ninguém consegue prendê-lo de verdade: ele sai pela parede quando quer.'),
        914: x('Clockwork from end to end, wound with a key. It has neither electricity nor a screen.', 'É engrenagem de ponta a ponta, movida a corda. Não tem eletricidade nem tela.'),
        '049': x('He fills his notebooks by hand, in a script that nobody has managed to read.', 'Ele enche cadernos à mão, numa escrita que ninguém conseguiu ler.'),
      },
      tip: x('It was typed, on a screen. No card here has a screen. The empty place has a cable.', 'Foi digitado, numa tela. Nenhuma carta daqui tem tela. O lugar vazio tem um cabo.'),
    },
  ],
}
