// The red string: the investigations that end at SCP-2295 and SCP-1437. Every record is in the file named in `src`.
import { x, type Case } from './pvfio-types'

export const PATCH: Case = {
  id: '2295',
  open: x('In the place of the missing file there is a scrap of patterned cloth, held by a needle.', 'No lugar da ficha que falta há um retalho de pano estampado, preso com uma agulha.'),
  gap: x('Just a scrap of cloth and a needle. This record is about one of the others.', 'Só um retalho e uma agulha. Este recibo fala de uma das outras.'),
  ours: x('The visit to the board and the ear made of your string are ours. The researcher who woke up without an ear is in the file of SCP-1048, and the bear that sews organs out of cloth and yarn is in the file of SCP-2295.', 'A visita ao quadro e a orelha feita com o seu fio são nossas. O pesquisador que acordou sem uma orelha está na ficha do SCP-1048, e o urso que faz órgãos de pano e lã está na do SCP-2295.'),
  steps: [
    {
      from: '409', to: '500', src: 'scp-409',
      a: x('The man was already turning into crystal. It hurts badly, and cutting off the sick part does not help. They gave him one dose, just one. Nine days later he was whole again. What he swallowed was', 'O homem já estava virando cristal. Dói muito, e nem cortar a parte doente resolve. Deram a ele uma dose, uma só. Nove dias depois estava inteiro. O que ele engoliu foi'),
      b: x('one pill of SCP-500. For four more days he still felt pain where the crystal had been, and then that went too.', 'um comprimido do SCP-500. Por mais quatro dias ainda sentiu dor onde tinha sido cristal, e depois ela passou.'),
      no: {
        427: x('This heals as well, with light, and stays outside the body. The man swallowed something.', 'Este também cura, com luz, e fica fora do corpo. O homem engoliu alguma coisa.'),
        208: x('Being near him heals, and he tells good jokes. But nobody swallowed him.', 'Ficar perto dele cura, e ele conta boas piadas. Mas ninguém o engoliu.'),
        914: x('Testing people in this machine was forbidden. And it gives them back in minutes, never in nine days.', 'Testar gente nesta máquina foi proibido. E ela devolve o que entra em minutos, nunca em nove dias.'),
        447: x('A spongy ball that weighs more than a kilo. Nobody swallows that.', 'Uma bola esponjosa que pesa mais de um quilo. Ninguém engole isso.'),
      },
      tip: x('One dose, and he swallowed it. Which card comes in doses?', 'Uma dose, e ele engoliu. Qual carta vem em doses?'),
    },
    {
      from: '500', to: '427', src: 'scp-427',
      a: x('There are few pills left, and nobody can make more. Even so they spent one, to see what it would turn into. What came out also heals, and nobody has to swallow it. But an hour with it turns a person into a heap of flesh. It is', 'Restam poucos comprimidos, e ninguém consegue fabricar outro. Mesmo assim gastaram um, para ver no que virava. O que saiu também cura, sem ninguém engolir nada. Mas uma hora com aquilo transforma a pessoa num monte de carne. É'),
      b: x('SCP-427. Its light sends a cold away in minutes. Whoever uses it has to write down the time, because it adds up.', 'o SCP-427. A luz dele acaba com um resfriado em minutos. Quem usa precisa anotar o tempo, porque ele vai somando.'),
      no: {
        914: x('This is where the pill went in. The record asks what came out.', 'Foi aqui que o comprimido entrou. O recibo pergunta o que saiu.'),
        999: x('Touching this one makes people happy, and more so with time. It never ruined anybody.', 'Encostar neste deixa a pessoa feliz, e cada vez mais. Nunca deformou ninguém.'),
        1048: x('No pill ever turned into this bear. And nobody has been healed by one of his hugs.', 'Nenhum comprimido virou este urso. E os abraços dele nunca curaram ninguém.'),
        208: x('They did compare him with the pills: the pills heal better, and he says his jokes are better.', 'Já compararam os dois: os comprimidos curam melhor, e ele diz que as piadas dele são melhores.'),
      },
      tip: x('It heals from outside, and too much of it is a disaster. Which card says the same?', 'Cura por fora, e em excesso é um desastre. Qual carta diz a mesma coisa?'),
    },
    {
      from: '427', to: '914', src: 'scp-500',
      a: x('No jeweller made this locket. A red pill went in through one door, with the pointer on Fine. The key was wound, and everything turned. When the other door opened, there it was. It was made by', 'Nenhum joalheiro fez este medalhão. Um comprimido vermelho entrou por uma porta, com o ponteiro em Fino. Deram corda, e tudo girou. Quando a outra porta abriu, lá estava ele. Quem fez foi'),
      b: x('SCP-914. It has five settings, from Rough to Very Fine, and more than eight million parts.', 'o SCP-914. Ele tem cinco ajustes, de Grosso a Muito Fino, e mais de oito milhões de peças.'),
      no: {
        294: x('This gives things back too, but always liquid and always in a paper cup.', 'Esta também devolve coisas, mas sempre líquidas e sempre num copo de papel.'),
        1437: x('Things do come out of this hole, and nobody chooses which. It has no door, no pointer and no key.', 'Deste buraco também saem coisas, e ninguém escolhe quais. Não tem porta, ponteiro nem corda.'),
        '067': x('This pen could draw a locket, and it would still be a drawing.', 'Esta caneta poderia desenhar um medalhão, e ele continuaria sendo um desenho.'),
        1048: x('He puts his bears together out of sight, and nobody knows how. He has no doors to open.', 'Ele monta os ursos escondido, e ninguém sabe como. Não tem porta para abrir.'),
      },
      tip: x('Two doors, a pointer and a key to wind. Which card is made of clockwork?', 'Duas portas, um ponteiro e uma corda. Qual carta é feita de engrenagens?'),
    },
    {
      from: '914', to: '1048', src: 'experiment-log-914',
      a: x('A little ball full of rice went in, on Very Fine. Out came a thing the size of a palm, alive, that nuzzled people’s ankles. A doctor said what they all thought: it was too much like another one, and it needed a tracker. It was just like', 'Uma bolinha cheia de arroz entrou, no ajuste Muito Fino. Saiu uma coisa do tamanho da palma da mão, viva, que se esfregava no tornozelo das pessoas. Disseram o que todos pensavam: era parecida demais com outra. Pediram um rastreador nela. Era a cara'),
      b: x('SCP-1048, the teddy bear that hugs legs as well. People stopped trusting it when the bears it builds began to kill.', 'do SCP-1048, o ursinho que também abraça pernas. Deixaram de confiar nele quando os ursos que ele monta começaram a matar.'),
      no: {
        131: x('The pair follow the people they like, but on wheels. They have no arms to hug with.', 'Os dois vão atrás de quem gostam, mas sobre rodas. Não têm braço para abraçar.'),
        1370: x('He goes for people with threats, in a flat voice. Nobody has ever had a cuddle from him.', 'Ele parte para cima das pessoas com ameaças, sem mudar a voz. Carinho, até hoje, não fez em ninguém.'),
        999: x('This one hugs too, but it covers the whole person, and nobody has a reason to distrust it.', 'Este também abraça, só que a pessoa inteira, e nunca deu motivo para desconfiança.'),
        173: x('What this one does to people’s necks is not a cuddle.', 'O que ela faz com o pescoço das pessoas não tem nada de carinho.'),
      },
      tip: x('Small, soft, sweet, and still it made them nervous. Which card looks good and is not?', 'Pequena, fofa, carinhosa, e mesmo assim deu medo. Qual carta parece boa e não é?'),
    },
    {
      from: '1048', to: '2295', src: 'scp-1048',
      a: x('Near the end of this bear’s file there is a line about another bear. They look alike and do nearly the opposite. One takes pieces of people and makes bears. The other takes cloth and makes pieces of people. The other is', 'Quase no fim da ficha deste urso há uma linha sobre outro urso. São parecidos e fazem quase o contrário. Um pega pedaços de gente e monta ursos. O outro pega pano e faz pedaços de gente. O outro é'),
      b: x('SCP-2295. Near somebody badly hurt it wakes up and sews the organ that is needed, out of the cloth or yarn at hand. The person gets well.', 'o SCP-2295. Perto de alguém muito ferido ele acorda e costura o órgão que falta, com o pano ou a lã que houver por perto. A pessoa sara.'),
      no: {
        999: x('It is drawn to people who are hurt, and it does them good. But it is jelly: it does not sew.', 'Ele procura quem está machucado, e faz bem. Mas é gelatina: não costura.'),
        208: x('He heals people too, just by standing near. But he is a man, and he uses no needle.', 'Ele também cura, só de estar perto. Mas é um homem, e não usa agulha.'),
        427: x('This one mends flesh with light. It has no use for cloth.', 'Este conserta a carne com luz. Pano não faz falta nenhuma para ele.'),
        131: x('There are two of them, and they do look alike. But both do the same thing: watch.', 'São dois, e são parecidos. Mas os dois fazem a mesma coisa: olhar.'),
        500: x('These pills cure diseases. The record speaks of cloth.', 'Estes comprimidos curam doenças. O recibo fala de pano.'),
      },
      tip: x('Another bear, and there is no other bear on the board. Look at what was left in the empty place.', 'Um outro urso, e não há outro urso no quadro. Olhe o que ficou no lugar vazio.'),
    },
  ],
}

export const HOLE: Case = {
  id: '1437',
  open: x('In the place of the missing file there is a hole. It goes deeper than the wall.', 'No lugar da ficha que falta há um buraco. Ele é mais fundo que a parede.'),
  gap: x('It is a hole. I dropped a pin in it and never heard it land. This record is about one of the others.', 'É um buraco. Deixei cair um alfinete nele e não ouvi bater no fundo. Este recibo fala de uma das outras.'),
  ours: x('The hole in the board, what it throws back and whoever is on the other side are ours. That things and papers from other worlds come out of it is in the file, and so are the discs of gold with a request written on paper.', 'O buraco no quadro, o que ele devolve e quem está do outro lado são nossos. Que dele saem coisas e papéis de outros mundos está na ficha, e os discos de ouro com um pedido escrito também.'),
  steps: [
    {
      from: '4999', to: '458', src: 'scp-458',
      a: x('They put it in his hands to see what he would get. It came out huge, half one flavour, half another. He shared it with a woman who was very ill: it was the one she used to share with her partner, now dead. It came', 'Puseram nas mãos dele para ver o que sairia. Veio enorme, metade de um sabor, metade de outro. Ele dividiu com uma mulher muito doente: era o que ela dividia com o companheiro, que já morreu. Saiu'),
      b: x('out of SCP-458, the box that gives each person a favourite pizza. It was the first one ever seen that was larger than the box.', 'do SCP-458, a caixa que dá a cada pessoa a pizza preferida. Foi a primeira vez que viram sair uma maior que a caixa.'),
      no: {
        294: x('This only pours liquids, into a paper cup. There would be no way to split one down the middle with somebody.', 'Esta só serve líquido, num copo de papel. Não daria para dividir ao meio com alguém.'),
        662: x('The butler goes and fetches what people ask for. Here nobody asked for anything.', 'O mordomo vai buscar o que a pessoa pede. Aqui ninguém pediu nada.'),
        '049': x('He would have wanted to cure the woman, and his touch kills.', 'Ele ia querer curar a mulher, e o toque dele mata.'),
        343: x('He did once walk through a wall and come back with a hamburger. That is another story.', 'Ele já atravessou uma parede e voltou com um hambúrguer. Mas essa é outra história.'),
      },
      tip: x('Two flavours, and big enough to share. Which card has food inside?', 'Dois sabores, e grande o bastante para dividir. Qual carta tem comida dentro?'),
    },
    {
      from: '458', to: '049', src: 'scp-458',
      a: x('The box asks no questions: it feels what each one likes. For this one it made a small pizza with a thin crust, the way bread is made in France, with finely sliced onion and extra olives. It was being held by', 'A caixa não pergunta nada, ela sente do que cada um gosta. Para este fez uma pequena, de massa fina, à moda do pão da França, com cebola em fatias finas e azeitona a mais. Quem segurava a caixa era'),
      b: x('SCP-049. He speaks several languages, and medieval French is one of the two he likes best.', 'o SCP-049. Ele fala várias línguas, e o francês medieval é uma das duas de que mais gosta.'),
      no: {
        343: x('His came out large, with more than a hundred things on top.', 'A dele saiu grande, com mais de cem coisas em cima.'),
        '076': x('His came out large, with a thick crust, meatballs, sausage, bacon and more meat.', 'A dele saiu grande, de massa grossa, com almôndega, linguiça, bacon e mais carne.'),
        999: x('Its pizza came out covered in chocolate and sweets.', 'A dele saiu coberta de chocolate e de balas coloridas.'),
        682: x('Its pizza had pieces of every kind of animal on top, and they were moving.', 'A dele tinha pedaços de todo tipo de bicho em cima, e eles se mexiam.'),
      },
      tip: x('The box made it the French way. Which card has something to do with France?', 'A caixa fez à moda da França. Qual carta tem alguma coisa de francês?'),
    },
    {
      from: '049', to: '682', src: 'experiment-log-t-98816-oc108-682',
      a: x('They let him look at a patient who could not move, in one more attempt to put an end to it. He was silent for a long time. Then he cried out that he had never seen the Pestilence so strong, and they led him away. The patient was', 'Deixaram que ele visse um paciente preso, sem poder se mexer. Era mais uma tentativa de dar fim nesse paciente. Ele ficou muito tempo calado. Depois exclamou que nunca tinha visto a Peste tão forte, e o levaram embora. O paciente era'),
      b: x('SCP-682. They have used weapons on it, and dozens of other SCPs, and it is still alive.', 'o SCP-682. Já usaram armas e dezenas de outros SCPs contra ele, e ele continua vivo.'),
      no: {
        610: x('This one is a real disease, caught by touch. Nobody would sit a doctor beside it, not even him.', 'Esta é uma doença de verdade, e pega no toque. Não poriam médico nenhum ao lado dela, nem ele.'),
        '076': x('He can be put an end to, and it is no use: he comes back in his coffin. They did not need a doctor to find out.', 'Nele dá para dar fim, e não adianta: ele volta no caixão. Não precisavam de um médico para descobrir.'),
        173: x('This one is concrete and steel bars. A doctor has nothing to look at.', 'Esta é de concreto e ferro. Um médico não tem o que examinar.'),
        999: x('Nobody wants to put an end to this one. The staff may even play with it on their break.', 'Ninguém quer dar fim neste. O pessoal pode até brincar com ele na hora do descanso.'),
      },
      tip: x('One more attempt: there had been many. Which card has no end, whatever they do?', 'Mais uma tentativa: já tinham feito muitas. Qual carta aguenta tudo o que fazem com ela?'),
    },
    {
      from: '682', to: '1437', src: 'experiment-log-t-98816-oc108-682',
      a: x('They threw it in and waited. An hour later it flew back out, made of glass. In again: it came back as a hive of insects, then as a machine that swore, then almost itself, with swords stuck in its body. They were throwing it', 'Jogaram ele lá dentro e esperaram. Uma hora depois voltou voando, feito de vidro. Empurraram de novo: voltou colmeia de insetos, depois máquina que xingava, depois quase ele mesmo, com espadas cravadas no corpo. Estavam jogando o bicho'),
      b: x('into SCP-1437, a hole in the desert that opens on other worlds. Each time, what came out was SCP-682, changed.', 'no SCP-1437, um buraco no deserto que dá em outros mundos. A cada vez saía de lá o SCP-682, mudado.'),
      no: {
        3008: x('That was another day: the staff of the store gave it back in eighteen boxes. Nothing came flying.', 'Isso foi outro dia: os funcionários da loja devolveram o bicho em dezoito caixas. Nada voltou voando.'),
        914: x('This one changes what goes in, and then waits for you to open the door. It throws nothing back.', 'Esta muda o que entra e espera alguém abrir a porta. Não joga nada de volta.'),
        507: x('He goes to other worlds, and takes along whoever is touching him. Nobody threw a giant reptile into a man.', 'Ele vai a outros mundos e leva quem estiver encostado nele. Mas ninguém jogou um réptil dentro de um homem.'),
        2000: x('What comes out of this base is new people. No swords, no insects.', 'Desta base sai gente nova. Nem espada, nem inseto.'),
        294: x('From this one it would have come back liquid, in a paper cup.', 'Desta ele teria voltado líquido, num copo de papel.'),
      },
      tip: x('Thrown in, and thrown back. No card here is a place to throw things into.', 'Jogado lá dentro, e jogado de volta. Nenhuma carta daqui serve para jogar coisas dentro.'),
    },
  ],
}
