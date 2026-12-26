// The red string: the other four investigations, in the same shape as pvfio2-case.ts. The facts are those of pvfio-cases-a.ts and
// pvfio-cases-b.ts, checked in the files named in `src`; what the wrong card would have done is ours.
import { x } from './pvfio-types'
import type { Hole } from './pvfio2-case'

/** Ends at SCP-079. */
export const SCREEN: Hole[] = [
  {
    from: '107', to: '009', src: 'scp-009',
    q: x('What did they pour into the shell?', 'O que puseram no casco?'),
    a: x('They poured ten millilitres of {?} into the turtle shell, and for 27 minutes it snowed red. The whole lawn froze in a few minutes.', 'Puseram dez mililitros de {?} no casco de tartaruga, e durante 27 minutos nevou vermelho. O gramado inteiro congelou em poucos minutos.'),
    key: x('it snowed red', 'nevou vermelho'), has: x('Red water that freezes', 'Água vermelha que congela'),
    tie: x('red, and it freezes', 'vermelha, e congela'),
    b: x('The other plants turned red and grew. The ice stopped by itself where the reach of the shell ended, and nobody has explained why.', 'As outras plantas ficaram vermelhas e cresceram. O gelo parou sozinho onde acabava o alcance do casco, e ninguém explicou por quê.'),
    no: {
      447: x('SCP-447 is green slime. It would have rained green and sticky, and somebody did once ask to try it. The answer was no.', 'O SCP-447 é gosma verde. Ia chover verde e grudento, e já houve quem pedisse para tentar. A resposta foi não.'),
      409: x('SCP-409 is a crystal, and the shell only works with liquids. It would have sat there until somebody tried to take it out by hand and turned to crystal too.', 'O SCP-409 é um cristal, e o casco só funciona com líquido. Ficaria ali parado até alguém tentar tirar com a mão e virar cristal também.'),
    },
  },
  {
    from: '009', to: '507', src: 'scp-009',
    q: x('Who brought the report?', 'Quem trouxe o relatório?'),
    a: x('Here, the test with the shell was refused. The report on it came from another world, brought by {?}, who had ended up there without wanting to and came back alive.', 'Aqui, o teste com o casco foi recusado. O relatório dele chegou de outro mundo, trazido pelo {?}, que tinha ido parar lá sem querer e voltou vivo.'),
    key: x('ended up there without wanting to and came back alive', 'ido parar lá sem querer e voltou vivo'), has: x('drops into other worlds, and comes back', 'cai em outros mundos, e depois volta'),
    tie: x('to another world and back', 'vai a outro mundo e volta'),
    b: x('He is thrown into other worlds without warning, sometimes in the middle of a sentence, and is thrown back later.', 'Ele é jogado em outros mundos sem aviso, às vezes no meio de uma frase, e mais tarde é devolvido.'),
    no: {
      1437: x('Papers from other worlds do come out of SCP-1437, but it is a hole, and everybody who came through it was dead. This one handed the report over.', 'Do SCP-1437 também saem papéis de outros mundos, só que ele é um buraco, e quem veio por ali chegou morto. Este entregou o relatório em mãos.'),
      343: x('SCP-343 goes through walls because he likes to. He would have talked about the trip all afternoon and forgotten the report over there.', 'O SCP-343 atravessa paredes porque gosta. Contaria a viagem a tarde inteira e esqueceria o relatório do lado de lá.'),
    },
  },
  {
    from: '507', to: '076', src: 'scp-507',
    q: x('Who did he want to play against?', 'Contra quem ele queria jogar?'),
    a: x('The traveller asked for fifty rounds of noughts and crosses against {?}. The answer was no. The other player lives 200 metres below the sea, at the end of a corridor that gives electric shocks.', 'O viajante pediu cinquenta partidas de jogo da velha contra o {?}. A resposta foi não. O adversário mora 200 metros abaixo do nível do mar, no fim de um corredor que dá choque.'),
    key: x('200 metres below the sea', '200 metros abaixo do nível do mar'), has: x('kept deep below the sea', 'guardado abaixo do mar'),
    tie: x('kept below the sea', 'guardado abaixo do mar'),
    b: x('He goes into a rage when he meets people, and he has died and come back many times. SCP-507 grumbled a good deal about that no.', 'Ele entra em fúria quando encontra gente, e já morreu e voltou muitas vezes. O SCP-507 reclamou bastante desse não.'),
    no: {
      '049': x('SCP-049 is polite and would have said yes. Between one round and the next he would want to examine the other player, and his touch kills.', 'O SCP-049 é educado e aceitaria. Entre uma partida e outra, ia querer examinar o adversário, e o toque dele mata.'),
      1370: x('SCP-1370 would have accepted at the top of its voice, sworn revenge at the first defeat and lost the other forty-nine.', 'O SCP-1370 aceitaria aos gritos, juraria vingança na primeira derrota e perderia as outras quarenta e nove.'),
    },
  },
  {
    from: '076', to: '079', src: 'scp-079',
    q: x('Who asked about the warrior?', 'Quem perguntou pelo guerreiro?'),
    a: x('Somebody wanted to know where the warrior was. It was {?}: the question came up typed on a screen, after many complaints about being shut in. The doctor would not say, and got an insult back.', 'Alguém queria saber onde estava o guerreiro. Era o {?}: a pergunta apareceu digitada numa tela, depois de muita queixa por estar preso. O médico não quis dizer, e recebeu um insulto.'),
    key: x('typed on a screen', 'digitada numa tela'), has: x('A computer from 1978', 'Computador de 1978'),
    tie: x('talks through a screen', 'fala por uma tela'),
    b: x('Then an X made of characters filled the whole screen. It forgets almost everything in little more than a day, but never that it wants to get out. It was its file that somebody tore off the board.', 'Depois, um X feito de caracteres encheu a tela inteira. Ele esquece quase tudo em pouco mais de um dia, menos que quer sair. Foi a ficha dele que arrancaram do quadro.'),
    no: {
      1370: x('SCP-1370 would have shouted the question through the speaker in its chest, along with three threats. It has no screen.', 'O SCP-1370 teria gritado a pergunta pelo alto-falante do peito, junto com três ameaças. Tela ele não tem.'),
      662: x('With SCP-662, whoever shakes the bell does the asking. The butler answers, and he would sooner resign than insult a doctor.', 'Com o SCP-662, quem balança o sininho é que pergunta. O mordomo responde, e pediria demissão antes de insultar um médico.'),
    },
  },
]

/** Ends at SCP-2295. */
export const PATCH: Hole[] = [
  {
    from: '409', to: '500', src: 'scp-409',
    q: x('What did they give the man?', 'O que deram ao homem?'),
    a: x('A man was already turning into crystal, and cutting off the sick part did not help. They sent for {?}. He swallowed one dose, just one, and nine days later he was whole again.', 'Um homem já estava virando cristal, e cortar a parte doente não resolvia. Mandaram buscar o {?}. Ele engoliu uma dose, uma só, e nove dias depois estava inteiro.'),
    key: x('He swallowed one dose', 'Ele engoliu uma dose'), has: x('Red pills. One of them cures any disease', 'Comprimidos vermelhos. Um cura qualquer doença'),
    tie: x('one dose and it is cured', 'uma dose e está curado'),
    b: x('It usually takes two hours at most. Against the crystal it took nine days, and for four more he still felt pain where it had been.', 'Costuma levar duas horas, no máximo. Contra o cristal levou nove dias, e por mais quatro ele ainda sentiu dor onde tinha sido cristal.'),
    no: {
      427: x('SCP-427 heals too, but it is a silver locket. Swallowing it would have been the second problem of the day.', 'O SCP-427 também cura, mas é um medalhão de prata. Engolir aquilo seria o segundo problema do dia.'),
      447: x('SCP-447 is a ball of slime that weighs more than a kilo. Nobody swallows that, and he would go on turning into crystal.', 'O SCP-447 é uma bola de gosma de mais de um quilo. Ninguém engole aquilo, e o homem continuaria virando cristal.'),
    },
  },
  {
    from: '500', to: '427', src: 'scp-427',
    q: x('What did the pill turn into?', 'No que o comprimido se transformou?'),
    a: x('Few pills are left, and even so they had one transformed, to see what it would become. Out came {?}, which heals and does not have to be swallowed. But an hour with it turns a person into a heap of flesh.', 'Restam poucos comprimidos, e mesmo assim transformaram um deles, para ver no que dava. Saiu o {?}, que cura sem ninguém engolir nada. Mas uma hora com ele transforma a pessoa num monte de carne.'),
    key: x('an hour with it turns a person into a heap of flesh', 'uma hora com ele transforma a pessoa num monte de carne'), has: x('Its light heals. Too much ruins the body', 'A luz dele cura. Demais, deforma'),
    tie: x('heals, and too much ruins', 'cura, e demais deforma'),
    b: x('Its light sends a cold away in minutes. Whoever uses it has to write down the time, because it adds up.', 'A luz dele acaba com um resfriado em minutos. Quem usa precisa anotar o tempo, porque ele vai somando.'),
    no: {
      999: x('An hour with SCP-999 does people good as well. They come out laughing, with jelly in their hair and all their bones in place.', 'Uma hora com o SCP-999 também faz bem. A pessoa sai rindo, com gelatina no cabelo e todos os ossos no lugar.'),
      208: x('SCP-208 heals whoever is near him and tells jokes. After an hour, the worst that can happen is hearing the same one twice.', 'O SCP-208 cura quem está perto e conta piada. Depois de uma hora, o pior que pode acontecer é ouvir a mesma duas vezes.'),
    },
  },
  {
    from: '427', to: '914', src: 'scp-500',
    q: x('Who made the locket?', 'Quem fez o medalhão?'),
    a: x('No jeweller made this locket: it was {?}. The pill went in through one door. They wound the key, and everything turned. When the other door opened, the pill was a locket.', 'Nenhum joalheiro fez este medalhão: foi o {?}. O comprimido entrou por uma porta. Deram corda, e tudo girou. Quando a outra porta abriu, o comprimido era um medalhão.'),
    key: x('When the other door opened, the pill was a locket', 'Quando a outra porta abriu, o comprimido era um medalhão'), has: x('What goes in one door comes out changed', 'O que entra por uma porta sai mudado'),
    tie: x('goes in and comes out changed', 'entra e sai mudado'),
    b: x('It has five settings, from Rough to Very Fine, and more than eight million parts. The pill went in on Fine.', 'Ele tem cinco ajustes, de Grosso a Muito Fino, e mais de oito milhões de peças. O comprimido foi no Fino.'),
    no: {
      294: x('SCP-294 only pours liquids. The locket would have come out melted, in a paper cup.', 'O SCP-294 só serve líquido. O medalhão sairia derretido, num copo de papel.'),
      '067': x('SCP-067 could draw a very fine locket. It would be flat, and nobody was ever cured by a drawing of one.', 'O SCP-067 desenharia um medalhão muito bonito. Seria chato feito papel, e desenho de medalhão nunca curou resfriado.'),
    },
  },
  {
    from: '914', to: '1048', src: 'experiment-log-914',
    q: x('Who did the little thing look like?', 'Com quem a coisinha se parecia?'),
    a: x('A little ball full of rice went into the machine. Out came something alive, the size of a palm, that nuzzled people’s ankles. It was too much like {?}, and they asked for a tracker on it.', 'Uma bolinha cheia de arroz entrou na máquina. Saiu uma coisinha viva, do tamanho da palma da mão, que se esfregava no tornozelo das pessoas. Era parecida demais com o {?}, e pediram um rastreador nela.'),
    key: x('nuzzled people’s ankles', 'se esfregava no tornozelo das pessoas'), has: x('A teddy bear that hugs legs', 'Ursinho que abraça pernas'),
    tie: x('sweet, and at your legs', 'fofo, e grudado na perna'),
    b: x('The teddy bear hugs legs as well. People stopped trusting it when the bears it builds began to kill.', 'O ursinho também abraça pernas. Deixaram de confiar nele quando os ursos que ele monta começaram a matar.'),
    no: {
      131: x('SCP-131 are two, and they roll after the people they like all day long. Nobody needs a tracker for something that never leaves.', 'O SCP-131 é uma dupla que passa o dia rodando atrás de quem gosta. Ninguém precisa de rastreador para o que nunca vai embora.'),
      173: x('Nobody wants SCP-173 at their feet. And if the little thing took after it, the ankle would not be the part in danger.', 'Ninguém quer o SCP-173 perto dos pés. E, se a coisinha tivesse puxado a ele, o tornozelo não seria a parte em perigo.'),
    },
  },
  {
    from: '1048', to: '2295', src: 'scp-1048',
    q: x('Who is the opposite of this bear?', 'Quem é o contrário deste urso?'),
    a: x('Near the end of the teddy bear’s file there is a line about {?}. The teddy bear takes pieces of people and makes bears. The other one takes cloth and makes pieces of people, for whoever is badly hurt.', 'Quase no fim da ficha do ursinho há uma linha sobre o {?}. O ursinho pega pedaços de gente e monta ursos. O outro pega pano e faz pedaços de gente, para quem está muito ferido.'),
    key: x('The other one takes cloth and makes pieces of people', 'O outro pega pano e faz pedaços de gente'), has: x('Near somebody badly hurt, it wakes and sews', 'Perto de quem está muito ferido, acorda e costura'),
    tie: x('sews whoever is hurt', 'costura quem está ferido'),
    b: x('Near somebody badly hurt it wakes up and sews the organ that is needed, out of the cloth or yarn at hand. It was its file that somebody tore off the board.', 'Perto de alguém muito ferido ele acorda e costura o órgão que falta, com o pano ou a lã que houver por perto. Foi a ficha dele que arrancaram do quadro.'),
    no: {
      999: x('SCP-999 also runs to whoever is hurt. But it is jelly, and a needle would go straight through it.', 'O SCP-999 também corre para quem está machucado. Mas é gelatina, e a agulha passaria direto por ele.'),
      208: x('SCP-208 heals just by standing near. Give him cloth and a needle and he would tell you a joke about tailors.', 'O SCP-208 cura só de estar perto. Com pano e agulha na mão, contaria uma piada de alfaiate.'),
    },
  },
]

/** Ends at SCP-055. */
export const BLANK: Hole[] = [
  {
    from: '3008', to: '682', src: 'experiment-log-t-98816-oc108-682',
    q: x('What did the store give back?', 'O que a loja devolveu?'),
    a: x('They sent {?} into the endless store in a tank, to be lost for good. A day later, eighteen of the store’s staff came out, each with a sealed box. Inside, it was in pieces and still alive.', 'Mandaram o {?} para dentro da loja sem fim, num tanque, para se perder de vez. Um dia depois, dezoito funcionários da loja saíram, cada um com uma caixa lacrada. Lá dentro ele estava em pedaços, e vivo.'),
    key: x('in pieces and still alive', 'em pedaços, e vivo'), has: x('It heals, and its body changes', 'Sara de tudo e muda de corpo'),
    tie: x('heals from anything', 'sara de tudo'),
    b: x('On the road the boxes burst. The pieces tried to join up and kept getting it wrong, so there was time to lock it away again.', 'Na estrada as caixas estouraram. Os pedaços tentaram se juntar e se montaram errado várias vezes. Deu tempo de prender o bicho de novo.'),
    no: {
      '076': x('SCP-076 turns to dust when he dies, and wakes up in his own coffin. The staff would have delivered eighteen boxes of dust.', 'O SCP-076 vira pó quando morre, e acorda no próprio caixão. Os funcionários entregariam dezoito caixas de poeira.'),
      173: x('SCP-173 is made of concrete. It would have come back as eighteen boxes of rubble, very heavy and very quiet.', 'O SCP-173 é de concreto. Voltaria em dezoito caixas de entulho, muito pesadas e muito quietas.'),
    },
  },
  {
    from: '682', to: '662', src: 'experiment-log-t-98816-oc108-682',
    q: x('What did they use against the reptile?', 'O que usaram contra o réptil?'),
    a: x('Against the reptile they tried {?}. A very polite man came. Destroy it? He was terribly sorry, he could not. Keep it busy? Certainly: the quickest way, he said, was to let it eat him.', 'Contra o réptil, tentaram o {?}. Veio um homem muito educado. Destruir o bicho? Sentia muitíssimo, não podia. Distrair? Isso sim: o jeito mais rápido, disse, era deixar que o bicho o comesse.'),
    key: x('A very polite man came', 'Veio um homem muito educado'), has: x('Shake it and a butler comes', 'Quem balança chama um mordomo'),
    tie: x('calls the butler', 'chama o mordomo'),
    b: x('They thanked him and let him go. He is Mr Deeds: if he dies on an errand, he comes back at the next ring of the bell.', 'Agradeceram e o dispensaram. É o senhor Deeds: se morre no serviço, volta no toque seguinte do sininho.'),
    no: {
      343: x('SCP-343 does not come when he is called. Whoever wants to see him goes to his room, and they would have to take the reptile along.', 'O SCP-343 não vem quando chamam. Quem quer vê-lo vai até o quarto dele, e teria de levar o réptil junto.'),
      914: x('SCP-914 would have given back the reptile improved. Nobody in that room wanted an improved reptile.', 'O SCP-914 devolveria o réptil melhorado. Ninguém ali queria um réptil melhorado.'),
    },
  },
  {
    from: '662', to: '5000', src: 'scp-5000',
    q: x('Where is this story written?', 'Onde esta história está escrita?'),
    a: x('In a single day the butler turns up beside several heads of state, kills each one and vanishes. None of it happened here. It is told in {?}, in the diary of one man.', 'Em um só dia o mordomo aparece ao lado de vários chefes de Estado, mata cada um e some. Aqui nada disso aconteceu. Quem conta é o {?}, no diário de um homem.'),
    key: x('in the diary of one man', 'no diário de um homem'), has: x('a diary in it, about the end of the world', 'um diário dentro, sobre o fim do mundo'),
    tie: x('a diary of the end', 'um diário do fim'),
    b: x('The diary is by Pietro Wilson. In it the Foundation declares war on mankind, and he spends it trying to find out why.', 'O diário é de Pietro Wilson. Nele a Fundação declara guerra à humanidade, e ele passa o tempo todo tentando descobrir o motivo.'),
    no: {
      2000: x('SCP-2000 builds mankind again after the end. It would have put the heads of state back in place, without a note on who killed them.', 'O SCP-2000 refaz a humanidade depois do fim. Poria os chefes de Estado de volta no lugar, sem um bilhete sobre quem os matou.'),
      1440: x('Around SCP-1440 everything falls to ruin. A diary in his pocket would not have lasted to the second page.', 'Em volta do SCP-1440 tudo se acaba. Um diário no bolso dele não chegaria à segunda página.'),
    },
  },
  {
    from: '5000', to: '055', src: 'scp-5000',
    q: x('What is in the briefcase?', 'O que há na maleta?'),
    a: x('Halfway through the diary, the man finds that three months are gone from his memory and that he is carrying {?} in a briefcase. Try as he may, he cannot recall what it is. He only knows that it is not round.', 'No meio do diário, o homem descobre que perdeu três meses de memória e que carrega o {?} numa maleta. Por mais que tente, não lembra o que é. Só sabe que não é redondo.'),
    key: x('he cannot recall what it is', 'não lembra o que é'), has: x('forgets what it is', 'esquece o que é'),
    tie: x('nobody can recall it', 'ninguém lembra o que é'),
    b: x('People only manage to remember what it is not, and that is how they know it exists. The diary never gives the number: the clues point here. This was the file torn off the board.', 'As pessoas só conseguem lembrar o que ele não é, e é assim que sabem que existe. O diário nunca diz o número: as pistas apontam para cá. Foi esta a ficha que arrancaram do quadro.'),
    no: {
      '018': x('SCP-018 is a ball, and the one thing the man is sure of is that it is not round. It would not have stayed quiet in a briefcase either.', 'O SCP-018 é uma bola, e a única certeza do homem é que não é redondo. E uma bola dessas não ficaria quieta numa maleta.'),
      1048: x('SCP-1048 would have climbed out of the briefcase in the first hour to hug his leg. He would remember that.', 'O SCP-1048 teria saído da maleta na primeira hora para abraçar a perna dele. Disso o homem lembraria.'),
    },
  },
]

/** Ends at SCP-1437. */
export const HOLE: Hole[] = [
  {
    from: '4999', to: '458', src: 'scp-458',
    q: x('What did they put in his hands?', 'O que puseram nas mãos dele?'),
    a: x('They put {?} in the hands of the man in the dark suit. It came out huge, half one flavour, half another, and he shared it with a woman who was very ill. It was the one she used to share with her partner, now dead.', 'Puseram o {?} nas mãos do homem de terno escuro. Saiu enorme, metade de um sabor, metade de outro, e ele dividiu com uma mulher muito doente. Era a que ela dividia com o companheiro, que já morreu.'),
    key: x('half one flavour, half another', 'metade de um sabor, metade de outro'), has: x('gets a favourite pizza', 'a sua pizza preferida'),
    tie: x('a favourite pizza', 'a pizza preferida'),
    b: x('It was the first time anybody saw a pizza come out larger than the box.', 'Foi a primeira vez que viram sair uma pizza maior que a caixa.'),
    no: {
      294: x('SCP-294 only pours liquids, into a paper cup. Half one flavour and half another would have been coffee with soup.', 'O SCP-294 só serve líquido, num copo de papel. Metade de um sabor e metade de outro seria café com sopa.'),
      662: x('SCP-662 would have brought the butler, asking for the order. Here nobody ordered anything.', 'O SCP-662 traria o mordomo, perguntando o pedido. Ali ninguém pediu nada.'),
    },
  },
  {
    from: '458', to: '049', src: 'scp-458',
    q: x('Who was holding the box?', 'Quem segurava a caixa?'),
    a: x('The box asks no questions: it feels what each one likes. For {?} it made a small pizza with a thin crust, the French way, with finely sliced onion and extra olives.', 'A caixa não pergunta nada, ela sente do que cada um gosta. Para o {?} fez uma pizza pequena, de massa fina, à moda da França, com cebola em fatias finas e azeitona a mais.'),
    key: x('the French way', 'à moda da França'), has: x('speaks medieval French', 'fala francês medieval'),
    tie: x('something French', 'alguma coisa de francês'),
    b: x('He speaks several languages, and medieval French is one of the two he likes best.', 'Ele fala várias línguas, e o francês medieval é uma das duas de que mais gosta.'),
    no: {
      999: x('SCP-999’s pizza came out covered in chocolate and sweets. It would have left the olives on the edge of the plate.', 'A pizza do SCP-999 saiu coberta de chocolate e balas coloridas. As azeitonas ele deixaria na beira do prato.'),
      682: x('SCP-682’s pizza had pieces of every kind of animal on top, and they were moving. Finely sliced onion would not have helped.', 'A pizza do SCP-682 tinha pedaços de todo tipo de bicho em cima, e eles se mexiam. Cebola em fatias finas não ia ajudar.'),
    },
  },
  {
    from: '049', to: '682', src: 'experiment-log-t-98816-oc108-682',
    q: x('Who was the patient?', 'Quem era o paciente?'),
    a: x('They let the doctor look at {?}, held so that it could not move. They had already tried everything to put an end to it. He was silent for a long time. Then he said he had never seen anything so malignant, and they led him back to his room.', 'Deixaram que o médico visse o {?}, preso e sem poder se mexer. Já tinham tentado de tudo para dar fim nele. O médico ficou muito tempo calado. Depois disse que nunca tinha visto nada tão maligno, e o levaram de volta para o quarto.'),
    key: x('already tried everything to put an end to it', 'tentado de tudo para dar fim nele'), has: x('It heals, and its body changes', 'Sara de tudo e muda de corpo'),
    tie: x('heals from anything', 'sara de tudo'),
    b: x('Showing it to the doctor was one more attempt. They have used dozens of other SCPs as well, and it is still alive.', 'Mostrar o bicho ao médico foi mais uma tentativa. Já usaram também dezenas de outros SCPs, e ele continua vivo.'),
    no: {
      610: x('SCP-610 is caught by touch. Sit a doctor beside it and soon there are two patients.', 'O SCP-610 pega no toque. Quem senta um médico ao lado dele logo tem dois pacientes.'),
      173: x('SCP-173 is made of concrete. The doctor would have looked for a pulse, blinked, and that would be the end of the visit.', 'O SCP-173 é de concreto. O médico procuraria o pulso, piscaria, e a consulta acabaria ali.'),
    },
  },
  {
    from: '682', to: '1437', src: 'experiment-log-t-98816-oc108-682',
    q: x('Where did they send the reptile?', 'Para onde mandaram o réptil?'),
    a: x('They sent the reptile into {?}. An hour later out came a thing made of glass, and they pushed it back in. Then came a hive of insects, then a machine that swore. The next day it came out almost itself, with swords stuck in its body.', 'Mandaram o réptil para dentro do {?}. Uma hora depois saiu uma coisa de vidro, e a empurraram de volta. Aí saiu uma colmeia de insetos, depois uma máquina que xingava. No dia seguinte saiu quase ele mesmo, com espadas cravadas no corpo.'),
    key: x('with swords stuck in its body', 'com espadas cravadas no corpo'), has: x('other worlds on the far side', 'outros mundos do outro lado'),
    tie: x('somebody over there has swords', 'alguém do lado de lá tem espadas'),
    b: x('It is a hole in the desert that opens on other worlds. Whose swords they were, nobody knows. It was the file of this hole that somebody tore off the board.', 'É um buraco no deserto que dá em outros mundos. De quem eram as espadas, ninguém sabe. Foi a ficha deste buraco que arrancaram do quadro.'),
    no: {
      914: x('SCP-914 changes what goes in too, but it waits for somebody to open the door. And it has never handed out swords.', 'O SCP-914 também muda o que entra, mas espera alguém abrir a porta. E espada nunca veio de brinde.'),
      3008: x('The store, SCP-3008, did return the reptile on another day, in eighteen sealed boxes. The staff sell furniture, and no swords.', 'A loja, o SCP-3008, já devolveu o réptil em outro dia, em dezoito caixas lacradas. Os funcionários cuidam de móveis, e não de espadas.'),
    },
  },
]
