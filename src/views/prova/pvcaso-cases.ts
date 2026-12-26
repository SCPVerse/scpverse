// The case desk, second version: ten nights in which something got out, five pieces each. The incidents, the forms and the people are SCPVerse's.
// Every piece rests on a fact of the article on the SCP Wiki, told in our own words, and `why` says which one.
// Order: the first piece fits three or four files people know; the one that copies the procedure, or is the signature of the file, comes at the end.
// The answers to a wrong guess (`not`, `also`, `odd`) lean only on `call` and on the first piece, because the guess may come with nothing else on the desk.
// Nothing printed before the end (place, call, clues, not, also, odd) may hold the number, the name or a word of the title. `why` and `ends` may.
// Sounds: only names in TAKES (samples-list.ts), because the ones in LOOPS stay silent here.
import { x, type Case } from './pvcaso-types'

export const CASES: Case[] = [
  // empty-cell-floor (photo): bare concrete cell seen from its open door; thick dark reddish-brown crust all over the floor; two clean parallel grooves from the centre to the threshold; a flake of paint by the door frame. Nobody in it.
  // eyedrops-empty: small clear plastic dropper bottle, empty, white cap off, squeezed flat in the middle.
  // padlock-open: heavy steel padlock, shackle up, small key still in it, no scratch on it.
  {
    id: '173',
    place: x('Lower level, corridor with two lamps', 'Subsolo, corredor das duas lâmpadas'),
    call: x('The cell at the end of that corridor is open, and nobody forced the door. The lamps down there keep failing, and the cleaners will not go back until I find out what has left.', 'A cela do fim do corredor está aberta, e a porta não foi forçada. As lâmpadas de lá não param de falhar, e o pessoal da limpeza só volta quando eu souber o que saiu.'),
    clues: [
      {
        kind: 'photo', at: '01:10', tag: x('The open cell, seen from the door', 'A cela aberta, vista da porta'), art: 'empty-cell-floor',
        alt: x('A bare, empty cement cell. A dark reddish-brown crust covers the floor. Two clean grooves run from the centre to the open door, and there is a coloured flake on the threshold.', 'Uma cela de cimento, vazia. Uma crosta escura, marrom-avermelhada, cobre o piso. Dois sulcos limpos vão do centro até a porta aberta, e há uma lasca colorida na soleira.'),
        note: x('The grooves are from tonight.', 'Os sulcos são desta noite.'),
        why: x('The file says that the reddish-brown dirt is a mixture of blood and excrement, and that nobody knows where it comes from. The body is concrete and steel rods, with traces of spray paint: hence the flake. The grooves are ours.', 'A ficha diz que a sujeira marrom-avermelhada é uma mistura de sangue e fezes, e que não se sabe de onde vem. O corpo é de concreto e vergalhão, com restos de tinta spray: daí a lasca. Os sulcos são nossos.'),
      },
      {
        kind: 'bag', at: '01:45', tag: x('Found by the cell, on the corridor side', 'Achado junto da cela, do lado do corredor'),
        items: [
          { art: 'eyedrops-empty', say: x('Eye drops. It was opened today, and there is not a drop left.', 'Colírio. Foi aberto hoje e não sobrou uma gota.') },
          { art: 'padlock-open', say: x('The padlock. The key is still in it.', 'O cadeado. A chave ainda está nele.') },
        ],
        why: x('It cannot move while somebody has it in sight, so the staff warn each other before they blink. That is how a whole bottle goes in one day. The eye drops were our idea.', 'Ela não consegue se mover enquanto está à vista de alguém, e por isso a equipe avisa antes de piscar. Foi assim que o frasco acabou num dia só. O colírio é ideia nossa.'),
      },
      {
        kind: 'tape', at: '02:20', tag: x('Recorder forgotten on the corridor floor', 'Gravador esquecido no chão do corredor'),
        sound: [['botao', 0.2, 0.6], ['cadeira', 1.3, 0.7], ['porta-pesada', 1.5, 0.22], ['botao', 3.8, 0.6], ['botao', 6, 0.6], ['cadeira', 6.5, 0.95], ['porta-pesada', 6.7, 0.35], ['botao', 9, 0.6]],
        lines: [
          [0.2, x('[The lamp fails.]', '[A lâmpada falha.]')],
          [1.2, x('[Something very heavy is dragged along, stone against stone.]', '[Uma coisa muito pesada é arrastada, pedra contra pedra.]')],
          [3.8, x('[The light comes back. Silence.]', '[A luz volta. Silêncio.]')],
          [6, x('[The lamp fails. The dragging again, much nearer.]', '[A lâmpada falha. O arrastar de novo, bem mais perto.]')],
          [9, x('[Light. Silence.]', '[Luz. Silêncio.]')],
        ],
        why: x('The sound of scraping stone comes from its cell when there is nobody inside. The file calls that normal: what has to be reported is any change in it.', 'Um som de pedra raspando vem da cela quando não há gente lá dentro. A ficha chama isso de normal: o que precisa ser avisado é qualquer mudança no som.'),
      },
      {
        kind: 'say', at: '02:55', tag: x('Corridor guard, who refused to turn round', 'Guarda do corredor, que não quis se virar'),
        who: x('Corridor guard', 'Guarda do corredor'),
        text: x('There are two of us, and we are taking turns. I say it out loud, I blink, and he keeps looking. Then he says it. There is something in front of the second door, about my height. When the lamp failed it was at the far end, by the trolley. That was one second. The light came back and it was here, stopped. Neither of us saw it take a step. Send somebody, and send a better lamp.', 'Somos dois, e a gente está se revezando. Eu aviso, pisco, e o meu colega continua olhando. Depois é a vez dele. Tem uma coisa na frente da segunda porta, mais ou menos do meu tamanho. Quando a lâmpada falhou, ela estava no fundo, perto do carrinho. Foi um segundo. A luz voltou, e ela já estava aqui, parada. Nenhum de nós viu dar um passo. Mandem alguém, e com uma lâmpada melhor.'),
        why: x('One second of darkness is enough: it only moves out of sight. The height is a guess of ours, because the file gives neither height nor weight.', 'Um segundo de escuro já basta: ela só anda fora da vista das pessoas. A altura é palpite nosso, porque a ficha não dá altura nem peso.'),
      },
      {
        kind: 'paper', at: '03:30', tag: x('Cleaning request, clipped to a mop bucket', 'Pedido de limpeza, preso no balde do esfregão'),
        head: x('Cell cleaning, routine', 'Limpeza de cela, rotina'),
        rows: [
          [x('How often', 'Frequência'), x('every two weeks', 'a cada duas semanas')],
          [x('People going in', 'Entram'), x('three', 'três pessoas')],
          [x('With the mop', 'No esfregão'), x('one', 'uma')],
          [x('The other two', 'As outras duas'), x('facing straight ahead', 'de frente, olhando')],
          [x('Door', 'Porta'), x('lock it, with the three inside', 'trancar, com as três lá dentro')],
        ],
        hand: x('Two of you sign now. Once in there you will not be able to look at the paper.', 'Duas assinam agora. Lá dentro não vai dar para olhar para o papel.'),
        why: x('Three people go in, the door is locked behind them, and two watch while the third one cleans. The file says “bi-weekly”, which in English can also mean twice a week. We went with two weeks.', 'Entram três pessoas, a porta é trancada, e duas vigiam enquanto a terceira limpa. A ficha diz “bi-weekly”, que em inglês também pode ser duas vezes por semana. Ficamos com duas semanas.'),
      },
    ],
    odd: x('Nothing in it explains two grooves in the floor, as if something very heavy had been dragged as far as the door.', 'Nada nela explica dois sulcos no piso, como se uma coisa muito pesada tivesse sido arrastada até a porta.'),
    not: {
      '650': x('SCP-650 changes place without a sound and turns up right behind somebody. It would not leave a trail as far as the door, and by now half the gatehouse would have had a fright.', 'O SCP-650 troca de lugar sem barulho e aparece logo atrás de alguém. Não deixaria um rastro até a porta, e a esta hora metade da portaria já teria levado um susto.'),
      '689': x('SCP-689 is thirty centimetres tall and vanishes all at once, without scratching any floor. Each time it does, somebody who has seen it dies, and tonight they have all answered the phone.', 'O SCP-689 tem trinta centímetros e desaparece de uma vez, sem riscar piso nenhum. Cada vez que isso acontece morre uma das pessoas que já o viram, e hoje todas atenderam o telefone.'),
      '372': x('SCP-372 weighs 45 kilos and runs on sixteen legs as thin as twigs. Those two grooves were made by something a good deal heavier.', 'O SCP-372 pesa 45 quilos e corre com dezesseis pernas finas como graveto. Aqueles dois sulcos são de coisa bem mais pesada.'),
      '096': x('SCP-096 walks on two bare feet, and is far too thin to plough a floor. In that crust there would be footprints, and there is not one.', 'O SCP-096 anda descalço, com dois pés, e é magro demais para abrir sulco. Naquela crosta haveria pegadas, e não há nenhuma.'),
      '106': x('Where SCP-106 walks, the floor rots and is left covered in black slime. He has no use for an open door either.', 'Onde o SCP-106 pisa, o chão apodrece e fica coberto de gosma preta. Ele também não precisa de porta aberta.'),
    },
    also: {
      '682': x('SCP-682 is kept under acid, in a chamber lined with thick steel. This cell is bare cement, and its door is in one piece.', 'O SCP-682 fica mergulhado em ácido, numa câmara forrada de aço grosso. Esta cela é de cimento, e a porta está inteira.'),
      '939': x('The pack of SCP-939 lives in concrete cells too, but on clawed feet. In that crust there is not one claw mark.', 'O bando do SCP-939 também mora em cela de concreto, mas anda com garras. Naquela crosta não há uma marca de garra.'),
      '049': x('SCP-049 likes a clean room, and would have complained about that floor long ago. He would have left footprints, too.', 'O SCP-049 repara em lugar limpo e já teria reclamado daquele piso há muito tempo. Também teria deixado pegadas.'),
      '076': x('SCP-076 once tore through a steel door in four minutes, and attacks whoever he meets. That door was not forced.', 'O SCP-076 já rasgou uma porta de aço em quatro minutos, e ataca quem encontra. Aquela porta não foi forçada.'),
      '023': x('When SCP-023 leaves, it goes through the wall and burns it on the way. The door would still be shut.', 'Quando o SCP-023 sai, é pela parede, queimando tudo no caminho. A porta ainda estaria fechada.'),
    },
    ends: {
      early: x('It was still at the far end of the corridor, by the trolley. Two people kept their eyes on it all the way back, saying aloud when they were going to blink, while the third one pushed. The lamps were all changed before breakfast.', 'Ela ainda estava no fundo do corredor, perto do carrinho. Duas pessoas voltaram olhando para ela o caminho todo, avisando em voz alta antes de piscar, enquanto a terceira empurrava. As lâmpadas foram trocadas antes do café.'),
      late: x('It had got as far as the stairs, one lamp failure at a time. The guard on the stairs was on his own, and nobody can keep looking for ever. He did not survive. The team brought it back under floodlights, and in that wing people now stand watch in pairs.', 'Ela já tinha chegado à escada, uma falha de lâmpada de cada vez. O guarda da escada estava sozinho, e ninguém consegue olhar para sempre. Ele não sobreviveu. A equipe a trouxe de volta com holofotes, e naquela ala agora só se vigia em dupla.'),
      missed: x('In the morning three posts did not answer the phone, all of them on the same route. It was in the changing room, among the lockers, turned to the door. The first person in kept looking and shouted for a second one. SCP-173 attacks, and it only moves when nobody is watching.', 'De manhã três postos não atenderam o telefone, todos no mesmo caminho. Ela estava no vestiário, entre os armários, virada para a porta. A primeira pessoa a entrar continuou olhando e gritou por outra. O SCP-173 ataca, e só se move quando ninguém está vigiando.'),
    },
  },

  // rotten-frame: hand-long piece of wooden door frame, fresh cream paint on one side, brown and crumbling on the other, four finger dents side by side.
  // boot-no-sole: black work boot on its side, laces open, leather cracked like dry mud, black slime dripping where the sole was.
  // wall-two-sides (photo): two photographs taped side by side, the same concrete wall from each room; on both, a tall stooped man-shaped black stain with a rusty edge, the second one mirrored.
  {
    id: '106',
    place: x('Records wing, second basement', 'Ala do arquivo, segundo subsolo'),
    call: x('Somebody is walking about in the records wing, and the doors are locked. Maintenance says it is the pipes, but pipes do not take steps.', 'Tem alguém andando na ala do arquivo, com as portas trancadas. A manutenção diz que é o encanamento, mas encanamento não dá passo.'),
    clues: [
      {
        kind: 'tape', at: '01:20', tag: x('Microphone at the end of the corridor', 'Microfone no fim do corredor'),
        sound: [['passo-concreto', 0.4, 0.6], ['passo-concreto', 1.6, 0.65], ['passo-concreto', 2.8, 0.7], ['tecido', 4.2, 0.5], ['passo-concreto', 7, 0.22], ['passo-concreto', 8.2, 0.18], ['passo-concreto', 9.4, 0.14]],
        lines: [
          [0.3, x('[Bare feet, slow.]', '[Pés descalços, devagar.]')],
          [3.8, x('[They reach the end wall. There is no door in it.]', '[Chegam à parede do fundo. Ali não tem porta.]')],
          [6.8, x('[The same feet, on the other side.]', '[Os mesmos pés, do outro lado.]')],
        ],
        why: x('He goes into something solid and comes out at another point of it. Lead slows him down a little, and it makes no difference how thick the lead is: that is why the box has so many layers.', 'Ele entra numa coisa sólida e sai por outro ponto dela. O chumbo atrasa um pouco, e tanto faz a grossura do chumbo: por isso a caixa dele tem tantas camadas.'),
      },
      {
        kind: 'bag', at: '01:55', tag: x('Piece of a door frame, painted this week', 'Pedaço de batente, pintado nesta semana'),
        items: [{ art: 'rotten-frame', say: x('The paint still smells new. Underneath, the wood comes apart like wet cake. There are four dents side by side, at the height of a hand.', 'A tinta ainda cheira a nova. Por baixo, a madeira esfarela como bolo molhado. Tem quatro marcas fundas, lado a lado, na altura de uma mão.') }],
        why: x('Seconds after he touches something solid, it starts to rust, rot and crack. The file suspects that this is how he begins to digest.', 'Segundos depois do toque dele, qualquer coisa sólida começa a enferrujar, apodrecer e rachar. A ficha suspeita que seja o começo da digestão.'),
      },
      {
        kind: 'paper', at: '02:30', tag: x('Night inspection report', 'Relatório da inspeção da noite, segundo subsolo'),
        head: x('Night inspection', 'Inspeção da noite'),
        rows: [
          [x('Found', 'Encontrado'), x('footprints, black and wet', 'pegadas, pretas e molhadas')],
          [x('Whose', 'De quem'), x('one person, barefoot', 'uma pessoa, descalça')],
          [x('Stride', 'Passada'), x('short, unhurried', 'curta, sem correria')],
          [x('They begin', 'Começam'), x('in the middle of the corridor', 'no meio do corredor')],
          [x('They go on', 'Seguem'), x('floor, then wall, then ceiling', 'pelo piso, pela parede, pelo teto')],
        ],
        hand: x('The ones on the ceiling are still dripping.', 'As do teto ainda estão pingando.'),
        why: x('He climbs any wall and can hang upside down for as long as he likes. The black slime is like the one that covers his body.', 'Ele sobe em qualquer parede e fica de cabeça para baixo pelo tempo que quiser. A gosma preta é parecida com a que cobre o corpo dele.'),
      },
      {
        kind: 'bag', at: '03:00', tag: x('Boot of the guard who trod on one', 'Bota do guarda que pisou numa delas'),
        items: [{ art: 'boot-no-sole', say: x('He trod on a print and got out of the boot just in time. The leather sole has become black slime. The rest is cracked as if thirty years had gone by, and it is getting worse.', 'Ele pisou numa pegada e tirou o pé a tempo. A sola de couro virou gosma preta. O resto rachou como se tivessem passado trinta anos, e continua piorando.') }],
        why: x('The damage goes on for six hours after contact and then burns out. In living tissue it is worse, so the guard was quick, and lucky.', 'O estrago continua por seis horas depois do contato e então se apaga. Em tecido vivo é pior: o guarda foi rápido e teve sorte.'),
      },
      {
        kind: 'photo', at: '03:35', tag: x('One wall, photographed from both sides', 'Uma parede, fotografada dos dois lados'), art: 'wall-two-sides',
        alt: x('Two photos taped together, both of a concrete wall. On each there is a tall black stain in the shape of a stooped person, rusty at the edges. The second stain is the first one, mirrored.', 'Duas fotos coladas com fita, as duas de uma parede de concreto. Em cada uma há uma mancha preta e alta, com a forma de uma pessoa curvada e a borda enferrujada. A segunda mancha é a primeira, espelhada.'),
        note: x('It is 40 cm of concrete. When we lit the floodlights, he went back in.', 'São 40 cm de concreto. Com os holofotes, voltou para dentro.'),
        why: x('Where he passes through, he leaves a big patch of slime. Sudden light does him no harm, but it makes him withdraw at once.', 'Onde ele atravessa fica uma mancha grande de gosma. A luz repentina não machuca, mas faz ele se recolher na mesma hora.'),
      },
    ],
    odd: x('Nothing in it explains bare feet that come to a wall with no door in it and go on, on the other side.', 'Nada nela explica pés descalços que chegam a uma parede sem porta e continuam do outro lado.'),
    not: {
      '811': x('SCP-811 goes barefoot too, but a wall stops her as it would stop you. And the soles of her feet are sticky: on this tape every step comes away clean.', 'A SCP-811 também anda descalça, mas parede segura ela como segura qualquer um. E a sola do pé dela gruda: nesta fita, cada passo sai limpo do chão.'),
      '073': x('SCP-073 has metal legs, and these are bare feet. He is also very polite: he would have asked for the key.', 'O SCP-073 tem pernas de metal, e estes são pés descalços. Ele também é muito educado: teria pedido a chave.'),
      '524': x('SCP-524 would have eaten its way through the wall, and you would have heard the chewing. This tape has two feet and no teeth.', 'O SCP-524 teria comido a parede para passar, e daria para ouvir a mastigação. Nesta fita há dois pés e nenhum dente.'),
      '343': x('SCP-343 does walk through walls, but he is back in seconds. These steps went on, slowly, and did not come back.', 'O SCP-343 atravessa parede mesmo, mas volta em segundos. Estes passos seguiram adiante, devagar, e não voltaram.'),
      '372': x('SCP-372 runs on sixteen thin legs, and picks its moment so as not to be noticed. These are two feet in no hurry.', 'O SCP-372 corre com dezesseis pernas finas e escolhe a hora para não ser notado. Aqui são dois pés, sem pressa.'),
    },
    also: {
      '023': x('SCP-023 goes through walls too, on four paws, and burns what it goes through. Here there are two feet, and nobody has smelt smoke.', 'O SCP-023 também atravessa parede, com quatro patas, e queima o que atravessa. Aqui são dois pés, e ninguém sentiu cheiro de fumaça.'),
      '303': x('SCP-303 turns up behind a closed door and stays there, wheezing. Devices stop working near it, and this microphone recorded to the end.', 'O SCP-303 aparece atrás de uma porta fechada e fica ali, com a respiração chiando. Os aparelhos param perto dele, e este microfone gravou até o fim.'),
      '1440': x('SCP-1440 never stops walking either, and disaster comes a few days behind him. But he goes round walls, like the rest of us.', 'O SCP-1440 também não para de andar, e a desgraça chega uns dias depois dele. Mas parede ele contorna, como a gente.'),
      '049': x('SCP-049 would have needed the door, and he would have knocked.', 'O SCP-049 precisaria da porta, e teria batido antes de entrar.'),
      '096': x('Nothing stops SCP-096 when it runs, but it leaves a hole behind. This wall is still standing, and the steps are calm.', 'Nada segura o SCP-096 quando ele corre, mas fica um buraco no caminho. Esta parede continua de pé, e os passos são calmos.'),
      '087': x('SCP-087 is a staircase, and it stays where it is. What comes up from it is a voice asking for help, and tonight there was no voice.', 'A SCP-087 é uma escada e não sai do lugar. O que sobe de lá é uma voz pedindo ajuda, e nesta fita não há voz nenhuma.'),
    },
    ends: {
      early: x('The team lit the whole corridor at once, and he sank into the wall. There is only one protocol to bring him home: somebody hurt, in a restored cell, and that sound on every loudspeaker in the building. After eleven minutes he set off. The report does not say who was waiting in there.', 'A equipe acendeu o corredor inteiro de uma vez, e ele afundou na parede. Para trazê-lo de volta só existe um protocolo: uma pessoa ferida na cela já refeita, e o som dela em todos os alto-falantes do prédio. Depois de onze minutos, ele foi. O relatório não diz quem esperava lá dentro.'),
      late: x('He had been through three floors, and two people from the records wing did not answer the roll call. The file forbids going in after them. The recall took until dawn: somebody hurt, in the restored cell, on every loudspeaker. The wing has no doors left.', 'Ele já tinha passado por três andares, e duas pessoas do arquivo não responderam à chamada. A ficha proíbe ir buscá-las. O protocolo de retorno levou até o amanhecer: alguém ferido na cela refeita, em todos os alto-falantes. O arquivo ficou sem nenhuma porta.'),
      missed: x('When the canteen opened, a very old man was sunk in the wall up to his shoulders, watching the queue. The queue walked out backwards, without a word. At roll call four names were missing. According to the file, SCP-106 does not hunt because he is hungry. He hunts because he feels like it.', 'Quando a cantina abriu, um homem muito velho estava afundado na parede até os ombros, olhando a fila do café. A fila saiu de costas, sem uma palavra. Na chamada faltaram quatro nomes. Pela ficha, o SCP-106 nem precisa de fome para caçar. Basta ter vontade.'),
    },
  },

  // photo-face-down: square snapshot stuck face down on grey card with four strips of tape, red handwriting across its back, four signatures below. Only the back is seen.
  // pale-back (photo): long steel corridor; far off and strictly from behind, a very tall, very thin, hairless pale figure close to the left wall, arms hanging below the knees, head almost at the lamp. No part of the face.
  {
    id: '096',
    place: x('Deep wing, lowest floor', 'Ala profunda, último andar para baixo'),
    call: x('The weekly check went wrong in the deep wing. Four people went into that cell, and four came out in one piece. So did what was already in there.', 'A conferência da semana deu errado na ala profunda. Quatro pessoas entraram naquela cela, e as quatro saíram inteiras. O que já estava lá dentro também saiu.'),
    clues: [
      {
        kind: 'tape', at: '01:05', tag: x('Microphone in a steel floor', 'Microfone num piso de aço'),
        sound: [['passo-metal', 0.5, 0.35], ['passo-metal', 1.3, 0.35], ['passo-metal', 2.1, 0.35], ['passo-metal', 2.9, 0.35], ['passo-metal', 5, 0.35], ['passo-metal', 5.8, 0.35], ['passo-metal', 6.6, 0.35], ['passo-metal', 7.4, 0.35]],
        lines: [
          [0.3, x('[Bare feet on steel, slow.]', '[Pés descalços no aço, devagar.]')],
          [3.7, x('[They turn.]', '[Viram.]')],
          [4.8, x('[The same steps back. It has been like this since Monday.]', '[Os mesmos passos de volta. Está assim desde segunda.]')],
          [8.4, x('[They stop. After this the floor feels no weight.]', '[Param. Daqui em diante, o piso não sente peso nenhum.]')],
        ],
        why: x('It spends most of the day pacing beside the east wall, and pressure sensors in the floor say that it is there. Once a week people check that steel cube for cracks. That is when our story lets it out.', 'Passa a maior parte do dia andando junto da parede leste, e são sensores de pressão que contam isso. Uma vez por semana procuram rachaduras naquele cubo de aço. Foi nessa hora que ele saiu, na nossa história.'),
      },
      {
        kind: 'paper', at: '01:40', tag: x('Order taped to the lift door', 'Ordem colada na porta do elevador'),
        head: x('To everyone on this floor', 'A todos neste andar'),
        rows: [
          [x('Phones', 'Celulares'), x('off, in the drawer', 'desligados, na gaveta')],
          [x('Cameras and screens', 'Câmeras e telas'), x('covered with tape', 'tapadas com fita')],
          [x('If you hear steps', 'Se ouvir passos'), x('stop where you are', 'pare onde estiver')],
          [x('Look at', 'Olhe para'), x('your own shoes', 'os seus sapatos')],
          [x('Until', 'Até'), x('the team says so', 'a equipe avisar')],
        ],
        hand: x('This includes the curious.', 'Vale para os curiosos também.'),
        why: x('Seeing its face is enough, in person, on film or in a photo. That is why the cell has no camera: only pressure sensors and laser detectors.', 'Basta ver o rosto, ao vivo, em filme ou em foto. Por isso a cela não tem câmera, só sensores de pressão e detectores a laser.'),
      },
      {
        kind: 'say', at: '02:15', tag: x('Night cleaner, who did as the paper said', 'Faxina da noite, que obedeceu ao papel'),
        who: x('Night cleaning', 'Limpeza da noite'),
        text: x('I heard bare feet and looked at my shoes. It went by slowly, close to the wall. I saw two feet, very white, and a hand. The hand was hanging lower than the knee. I have never seen a hand hang there. It did not stop, and it did not touch me. I looked at the floor until I could not hear it any more.', 'Ouvi pés descalços e olhei para o meu sapato. Passou devagar, junto da parede. Vi dois pés muito brancos e uma mão. A mão vinha pendurada mais embaixo que o joelho. Nunca vi mão chegar ali. Não parou e não encostou em mim. Fiquei olhando para o chão até não ouvir mais nada.'),
        why: x('Each arm is about a metre and a half long, on a body of 2.38 m: hence the hand below the knee. As long as its face is not seen, it is docile.', 'Cada braço tem mais ou menos um metro e meio, num corpo de 2,38 m: daí a mão abaixo do joelho. Enquanto ninguém vê o rosto, ele é dócil.'),
      },
      {
        kind: 'bag', at: '02:50', tag: x('From the file, inside three sealed envelopes', 'Do arquivo, dentro de três envelopes lacrados'),
        items: [{ art: 'photo-face-down', say: x('A snapshot stuck to a card, picture side down. On the back, in red: DO NOT TURN OVER. Four people have signed to say that they did not.', 'Uma foto colada num cartão, com a imagem para baixo. Atrás, em vermelho: NÃO VIRE. Quatro pessoas assinaram embaixo, jurando que não viraram.') }],
        why: x('Photos and film of it are forbidden without permission. Drawings do nothing: one was offered to the captain who caught it, and he preferred not to look.', 'Foto e filme dele são proibidos sem autorização. Desenho não provoca nada: ofereceram um ao capitão que o capturou, e ele preferiu não ver.'),
      },
      {
        kind: 'photo', at: '03:25', tag: x('Taken from behind, with two permissions', 'Tirada de costas, com duas autorizações'), art: 'pale-back',
        alt: x('A steel corridor. Far off, seen from behind, a very tall and very thin figure, pale and hairless, walks close to the wall. The hands hang below the knees and the head almost touches the lamp. The face cannot be seen.', 'Um corredor de aço. Ao longe, de costas, uma figura muito alta e muito magra, pálida e sem pelos, anda junto da parede. As mãos passam dos joelhos e a cabeça quase encosta na lâmpada. O rosto não aparece.'),
        note: x('The lamp hangs at 2.40 m. If one comes from the front, tear it up.', 'A lâmpada está a 2,40 m. Se vier uma de frente, rasgue.'),
        why: x('It is 2.38 m tall and nearly without colour. The captain who caught it is alive because he had turned away to answer a call. That its back is harmless is our reading.', 'Tem 2,38 m e quase não tem cor. O capitão que o capturou só está vivo porque tinha se virado para atender um chamado. Que as costas dele não façam mal é leitura nossa.'),
      },
    ],
    odd: x('Nothing in it explains bare feet walking up and down a steel cell for days on end.', 'Nada nela explica pés descalços andando de um lado para o outro, dias seguidos, numa cela de aço.'),
    not: {
      '023': x('SCP-023 has four paws, and on this tape there are two feet. And when it leaves a room, it burns its way through the wall.', 'O SCP-023 tem quatro patas, e nesta fita são dois pés. E, quando sai de uma sala, atravessa a parede queimando tudo.'),
      '689': x('Nobody has ever heard SCP-689 take a step. It vanishes, and somebody who has seen it dies. The four from the check are all well.', 'Nunca se ouviu o SCP-689 dar um passo. Ele desaparece, e morre uma pessoa que já o viu. As quatro da conferência passam bem.'),
      '173': x('What comes from the cell of SCP-173, when it is alone, is stone scraping. This is somebody barefoot.', 'O que vem da cela do SCP-173, quando ele está sozinho, é pedra raspando. Isto é gente descalça.'),
      '303': x('SCP-303 does not go up and down: it stands behind a closed door and wheezes. And a microphone near it would have stopped working.', 'O SCP-303 não fica indo e voltando: ele para atrás de uma porta fechada, com a respiração chiando. E um microfone perto dele teria pifado.'),
      '939': x('SCP-939 live in a pack, and from their cell you would hear several voices, all of them borrowed. Here there is one pair of feet, and not a word.', 'Os SCP-939 vivem em bando, e da cela deles viriam várias vozes, todas emprestadas. Aqui há um par de pés e nenhuma palavra.'),
    },
    also: {
      '106': x('What SCP-106 treads on rusts and cracks. After days of steps, that steel would be full of holes.', 'Onde o SCP-106 pisa, o metal enferruja e racha. Depois de dias de passos, aquele aço estaria todo furado.'),
      '049': x('SCP-049 spends days on end operating, writing and talking to whoever turns up. This tape has steps since Monday, and nobody talking.', 'O SCP-049 passa dias operando, anotando e conversando com quem aparece. Esta fita tem passos desde segunda-feira e nenhuma conversa.'),
      '895': x('SCP-895 stays where it is put. What it upsets are the pictures on nearby cameras, and it has no feet.', 'O SCP-895 fica onde o põem. O que ele perturba é a imagem das câmeras por perto, e pés ele não tem.'),
      '682': x('SCP-682 is kept under acid, and it would not be this calm. The four people from the check would not have come out.', 'O SCP-682 fica mergulhado em ácido e não teria essa calma. As quatro pessoas da conferência não teriam saído.'),
      '650': x('SCP-650 moves without a sound: that is the unpleasant thing about it. This one can be heard.', 'O SCP-650 muda de lugar sem som nenhum: é isso que incomoda nele. Este aqui dá para ouvir.'),
    },
    ends: {
      early: x('The team went down with their eyes on the floor, following the sound of the steps, and slipped a thick bag over its head from behind. It sat down, as it did the first time it was caught. An hour later the sensors in the cell felt the same steps again, beside the east wall.', 'A equipe desceu com os olhos no chão, seguindo o som dos passos, e pôs um saco grosso na cabeça dele por trás. Ele se sentou, como na primeira captura. Uma hora depois, os sensores da cela sentiram os mesmos passos de novo, junto da parede leste.'),
      late: x('By then it had reached the loading bay, and a driver had taken a photo without looking at the screen. An agent in a blindfold smashed the phone with a hammer, and only then did the team go near. Eleven people signed to say that they had seen nothing. There were twelve on the rota.', 'A essa altura ele tinha chegado à doca, e um motorista tinha tirado uma foto sem olhar para a tela. Um agente de olhos vendados destruiu o celular a marteladas, e só então a equipe chegou perto. Onze pessoas assinaram que não viram nada. Na escala havia doze.'),
      missed: x('In the morning the tape came off a covered camera, and somebody far away saw a face on a screen for less than a second. The screaming and the crying began at that moment. In under two minutes came the running, in a straight line. The gatehouse rang to warn, and nobody picked up. SCP-096 always knows where to find whoever saw its face.', 'De manhã soltou-se a fita que tapava uma câmera, e uma pessoa, longe dali, viu um rosto na tela por menos de um segundo. Os gritos e o choro começaram na mesma hora. Em menos de dois minutos veio a corrida, em linha reta. A portaria ligou para avisar, e o telefone tocou até cair. O SCP-096 sempre sabe onde está quem viu o rosto dele.'),
    },
  },

  // journal-page: loose yellowish sheet torn from a thick bound notebook, dense tidy handwriting in invented signs, a small ink drawing of a joint of the arm.
  // copper-pump: length of copper tube coiled once, with a small brass hand pump at one end, very clean.
  // curtain-beak (photo): hospital ward at night, white curtain with a lamp behind; on it, the sharp shadow of a very tall robed figure with a long curved beak, holding a bag; a stretcher in front, with something big under a sheet.
  {
    id: '049',
    place: x('Ground floor, east wing', 'Térreo, ala leste'),
    call: x('The kitchen has had an order from a room that has been empty since Friday. The cook is charmed. I am not.', 'A cozinha recebeu um pedido de uma sala que está vazia desde sexta. O cozinheiro ficou encantado. Eu, não.'),
    clues: [
      {
        kind: 'paper', at: '01:00', tag: x('Slip pushed under the kitchen door', 'Achado embaixo da porta da cozinha'),
        head: x('Kitchen, night order', 'Cozinha, pedido da noite'),
        rows: [
          [x('For', 'Para'), x('ward two', 'sala dois')],
          [x('To eat', 'De comer'), x('salted pork, old cheese, crackers', 'porco no sal, queijo velho, bolacha')],
          [x('Hungry?', 'Está com fome?'), x('no', 'não')],
          [x('Reason', 'Motivo'), x('"there is a long night of work ahead"', '"tenho uma longa noite de trabalho"')],
        ],
        hand: x('Signed "your humble servant".', 'Assinado: "seu humilde criado".'),
        why: x('He asked for this same supper in the middle of an operation on a cow that took more than a week. He has no need of food, but believes that he operates better after a meal.', 'Ele pediu essa mesma ceia no meio de uma operação numa vaca, que levou mais de uma semana. Não precisa comer, mas acha que opera melhor depois de uma refeição.'),
      },
      {
        kind: 'say', at: '01:30', tag: x('Night nurse, in very good spirits', 'Plantão da enfermaria, de ótimo humor'),
        who: x('Night nurse', 'Enfermagem da noite'),
        text: x('A gentleman came by. Beautiful manners, the kind you do not see any more. He called me colleague, said he had seldom seen such a clean ward, and asked how I had been feeling. Tired, I said. He looked at me for quite some time and told me we would come back to that. Then he washed the instruments, which were already clean.', 'Passou aqui um senhor. Uma educação que não se vê mais. Me chamou de colega, disse que raras vezes viu uma enfermaria tão limpa e perguntou como eu vinha me sentindo. Cansaço, eu disse. Ele me olhou um tempão e falou que a gente voltaria a esse assunto. Depois lavou os instrumentos, que já estavam limpos.'),
        why: x('He is courteous to the staff and thinks of them as colleagues, until he sees in one of them what he calls the Pestilence. The file tells of a doctor whom he asked, one day, whether he was feeling well. That doctor did not survive the visit.', 'Ele é cortês com a equipe e a trata como colega, até enxergar em alguém o que chama de Pestilência. A ficha conta de um médico a quem ele perguntou, um dia, se estava se sentindo bem. O médico não sobreviveu à visita.'),
      },
      {
        kind: 'tape', at: '02:05', tag: x('Ward recorder, somebody unpacking', 'Enfermaria, alguém abre a maleta'),
        sound: [['trinco', 0.3, 0.6], ['metal', 1.5, 0.4], ['metal', 2.4, 0.45], ['copo', 3.3, 0.5], ['metal', 4.1, 0.4], ['corrente', 5.4, 0.3], ['impacto', 8.1, 0.6]],
        lines: [
          [0.2, x('[The clasp of a small bag.]', '[O fecho de uma maleta pequena.]')],
          [1.4, x('[Instruments on a tray, one after another.]', '[Instrumentos numa bandeja, um depois do outro.]')],
          [4, x('[That makes fourteen.]', '[Com esse, são quatorze.]')],
          [5.3, x('[Something long, which has to be pulled out with two hands.]', '[Uma coisa comprida, que precisa ser puxada com as duas mãos.]')],
          [8, x('[It goes on the floor. It is longer than the bag.]', '[Vai para o chão. É mais comprida que a maleta.]')],
        ],
        why: x('The bag seems to be larger inside than outside, and he has pulled things out of it that would not fit. The pointed stick he used to carry was taken away, because he would not stop waving it about.', 'A maleta parece maior por dentro do que por fora, e ele já tirou dela coisas que não caberiam. A vareta pontuda que ele carregava foi confiscada, porque não parava de sacudi-la.'),
      },
      {
        kind: 'bag', at: '02:40', tag: x('Left on the steel table, ward two', 'Deixado na mesa de aço da sala dois'),
        items: [
          { art: 'journal-page', say: x('A page of notes, with a drawing of an elbow. The writing is tidy. The linguist on call says it is no language she has ever met.', 'Uma folha de anotações, com o desenho de um cotovelo. A letra é caprichada. A linguista do plantão diz que aquilo não é língua nenhuma que ela conheça.') },
          { art: 'copper-pump', say: x('Copper tubing with a small hand pump. It is very well kept, and nobody has made one like it for centuries.', 'Um tubo de cobre com uma bombinha manual. Está muito bem cuidado, e faz séculos que não se fabrica um igual.') },
        ],
        why: x('Neither linguists nor codebreakers have managed to read his diaries. With the pump he puts dark fluids into the bodies: to him, a matter of balancing the humours.', 'Nem linguista nem decifrador conseguiu ler os diários dele. Com a bomba, ele põe líquidos escuros nos corpos: para ele, é questão de equilibrar os humores.'),
      },
      {
        kind: 'photo', at: '03:10', tag: x('Ward two, with the curtain drawn', 'Sala dois, com a cortina fechada'), art: 'curtain-beak',
        alt: x('A hospital ward at night. There is a lamp behind the curtain, and on the cloth the shadow of somebody very tall in a long robe, with a long curved beak where the nose should be, and a bag in one hand. In front, something large lies on a stretcher under a sheet.', 'Uma enfermaria à noite. Há uma lâmpada atrás da cortina e, no pano, a sombra de uma pessoa muito alta, de manto comprido, com um bico longo e curvo no lugar do nariz e uma maleta na mão. Na frente, uma coisa grande está deitada numa maca, debaixo de um lençol.'),
        note: x('Under the sheet: the calf from the cold store. It arrived here dead on Tuesday.', 'Debaixo do lençol: o bezerro da câmara fria. Chegou aqui morto, na terça.'),
        why: x('He looks like a plague doctor, but the mask grew out of the bones of his face, and the robe out of his skin. Every two weeks he used to be given a dead animal to study, and some got up again.', 'Parece um médico da peste, mas a máscara e o manto fazem parte do corpo: ela nasce dos ossos do rosto, e ele, da pele. A cada duas semanas ele ganhava um animal morto para estudar, e alguns se levantaram.'),
      },
    ],
    odd: x('Nothing in it explains who would order supper without being hungry, because of the work ahead.', 'Nada nela explica quem pediria uma ceia sem ter fome, por causa do trabalho.'),
    not: {
      '890': x('SCP-890 takes no interest in people, and a cook is a person. He would have gone to the kitchen to ask how the oven was feeling.', 'O SCP-890 não se interessa por gente, e cozinheiro é gente. Teria ido à cozinha perguntar como o forno vinha se sentindo.'),
      '208': x('SCP-208 likes company too much to push notes under a door. He would have walked into the kitchen, told two jokes and stayed for supper.', 'O SCP-208 gosta demais de companhia para passar bilhete por baixo da porta. Teria entrado na cozinha, contado duas piadas e ficado para a ceia.'),
      '662': x('The butler of SCP-662 might sign like that. But he is the one who brings the supper, and he only comes when the bell is shaken.', 'O mordomo do SCP-662 até assinaria assim. Mas é ele quem traz a ceia, e só vem quando balançam o sino.'),
      '073': x('SCP-073 is just as polite, but he only eats meat. Crackers come from wheat and would fall apart in his fingers, and so would the slip of paper.', 'O SCP-073 é igualmente educado, mas só come carne. Bolacha vem do trigo e se desfaria nos dedos dele, e o papel do pedido também.'),
      '343': x('Once, when SCP-343 fancied something to eat, he walked through the wall and came back with a hamburger. He does not need to fill in forms.', 'Uma vez, quando o SCP-343 quis comer alguma coisa, atravessou a parede e voltou com um hambúrguer. Ele não precisa preencher pedido.'),
    },
    also: {
      '1867': x('The manners are those of SCP-1867, no doubt about it. But he is a sea slug of twelve centimetres, in a tank, and could not have pushed a paper under a door.', 'A educação é a do SCP-1867, sem dúvida. Mas ele é uma lesma-do-mar de doze centímetros, num aquário, e não teria como passar papel por baixo da porta.'),
      '076': x('SCP-076 attacks whoever he comes across. The cook is alive, and charmed.', 'O SCP-076 ataca quem encontra pela frente. O cozinheiro está vivo, e encantado.'),
      '451': x('SCP-451 takes whatever food he finds, because he believes that he is alone. He would not write to a cook who, to him, is not there.', 'O SCP-451 pega a comida que encontra, porque acredita que está sozinho. Não escreveria para um cozinheiro que, para ele, não existe.'),
      '507': x('SCP-507 does put in requests, but only after a trip, and they tend to be torches and medicine. And he would have signed with a nickname.', 'O SCP-507 faz pedidos mesmo, mas depois de uma viagem, e costuma ser lanterna ou remédio. E teria assinado com um apelido.'),
      '990': x('SCP-990 has only ever been met in dreams. This slip of paper is on your desk.', 'O SCP-990 só foi visto em sonho até hoje. Este papel está em cima da sua mesa.'),
    },
    ends: {
      early: x('Two guards went in with a bunch of lavender and no hurry. He took a deep breath, closed his bag and said that he quite understood. He was sedated, strapped into the harness and wheeled home, as the rules require. The night nurse, who had already had a pleasant chat with him, was told to go and get some sleep.', 'Dois guardas entraram com um maço de lavanda, sem correria. Ele respirou fundo, fechou a maleta e disse que compreendia perfeitamente. Foi sedado, preso no arnês e levado de volta na maca, como manda a regra. Quem estava de plantão na enfermaria, e já tinha conversado com ele, recebeu ordem de ir dormir.'),
      late: x('The operation was half done, and one of the calf’s legs was already moving. The nurse who had complained of tiredness was locked in the pharmacy. He had knocked on that door four times, always politely. After the lavender he let them sedate him, and asked for his notes to be kept in order.', 'A operação estava pela metade, e uma das patas do bezerro já se mexia. A pessoa do plantão que tinha falado em cansaço estava trancada na farmácia. Ele tinha batido quatro vezes naquela porta, sempre com educação. Depois da lavanda, deixou que o sedassem e pediu que não misturassem as anotações.'),
      missed: x('In the morning he was at the front desk, seeing patients. There were three people in the queue, and the first of the day was already behind the curtain. The touch of SCP-049 stops a body for good, and he calls what he does afterwards a cure.', 'De manhã, ele estava no balcão, atendendo. Havia três pessoas na fila, e a primeira do dia já estava atrás da cortina. O toque do SCP-049 para um corpo de vez, e o que ele faz depois ele chama de cura.'),
    },
  },

  // notebook-own-hand: small spiral guard's notebook, open; three tidy lines, then a fourth that runs downhill and stops half way.
  // red-tooth: one long thin curved tooth, translucent red, six centimetres, glowing very faintly at the root.
  // tunnel-red-pack (photo): concrete service tunnel, hard flash in front; far back, three big low bodies with wet, see-through red skin and spines along the back, turning away from the light; long heads, rows of thin teeth, smooth skin where eyes would be.
  {
    id: '939',
    place: x('Service tunnels, second basement', 'Túneis de serviço, segundo subsolo'),
    call: x('The lights in the service tunnels are going out, one stretch at a time. The electrician says there is nothing wrong with the wiring, and will not go in there to prove it.', 'As luzes dos túneis de serviço estão se apagando, um trecho de cada vez. O eletricista diz que a fiação está perfeita, mas não quer entrar lá para provar.'),
    clues: [
      {
        kind: 'say', at: '01:15', tag: x('Tunnel guard, from under a lamp', 'Guarda do túnel, debaixo de uma lâmpada'),
        who: x('Tunnel guard', 'Guarda do túnel'),
        text: x('There is something in there, and it only stays where there is no light. I switched on the first stretch, and the noise went to the second. I switched on the second, and it went to the third. In the third the bulbs are broken. Two of them went off just now, one after the other, with that sound of glass. I am staying here, under mine.', 'Tem alguma coisa lá dentro, e ela só fica onde não tem luz. Acendi o primeiro trecho, e o barulho foi para o segundo. Acendi o segundo, foi para o terceiro. No terceiro as lâmpadas estão quebradas. Duas estouraram agora há pouco, uma depois da outra, com aquele barulho de vidro. Eu fico aqui, debaixo da minha.'),
        why: x('They cannot stand bright light: the ordinary lamps of a corridor were once enough to keep one in its dark cell. The broken bulbs are our idea.', 'Eles não suportam luz forte: as lâmpadas comuns de um corredor já bastaram para segurar um deles na cela escura. As lâmpadas quebradas são ideia nossa.'),
      },
      {
        kind: 'tape', at: '01:45', tag: x('Tunnel intercom, with the whole shift accounted for', 'Interfone dos túneis, com o plantão inteiro presente'),
        sound: [['botao', 0.3, 0.5], ['vassoura', 3.4, 0.35], ['botao', 5.2, 0.5], ['vassoura', 8.3, 0.35], ['botao', 9.8, 0.5]],
        lines: [
          [0.3, x('[The intercom switches on by itself.]', '[O interfone liga sozinho.]')],
          [1, x('"Is anybody there? I have hurt my leg."', '"Tem alguém aí? Machuquei a perna."')],
          [3.3, x('[A foot being dragged. A cough.]', '[Um pé arrastando. Uma tosse.]')],
          [5.2, x('[The intercom switches on.]', '[O interfone liga.]')],
          [5.9, x('"Is anybody there? I have hurt my leg."', '"Tem alguém aí? Machuquei a perna."')],
          [8.2, x('[The same foot. The same cough.]', '[O mesmo pé. A mesma tosse.]')],
        ],
        why: x('They imitate human speech to draw their prey in, often the speech of somebody in trouble. Whether they understand what they are saying is still being studied.', 'Eles imitam fala humana para atrair a presa, muitas vezes a fala de alguém em apuros. Se entendem o que estão dizendo, ainda se estuda.'),
      },
      {
        kind: 'paper', at: '02:20', tag: x('Staff record of whoever is calling', 'Ficha funcional de quem está chamando'),
        head: x('Staff record', 'Ficha funcional'),
        rows: [
          [x('Name', 'Nome'), x('Valente, night maintenance', 'Valente, manutenção da noite')],
          [x('Recognised by', 'Quem reconheceu'), x('four colleagues, by ear', 'quatro colegas, de ouvido')],
          [x('Sound test', 'Exame do som'), x('identical, down to the breathing', 'idêntico, até na respiração')],
          [x('Last shift', 'Último turno'), x('March 2014', 'março de 2014')],
          [x('Left because', 'Motivo da saída'), x('died on duty', 'morte em serviço')],
        ],
        hand: x('I ran the test three times. The machine is sure.', 'Repeti o exame três vezes. A máquina tem certeza.'),
        why: x('What they copy is the speech of earlier victims, and no test can tell the copy from the person. The file has something worse: they have copied people whose voice they had never heard.', 'O que eles copiam é a fala de vítimas antigas, e nenhum exame separa a cópia da pessoa. A ficha conta coisa pior: eles já copiaram gente cuja voz nunca tinham ouvido.'),
      },
      {
        kind: 'bag', at: '02:55', tag: x('Brought back from the third stretch', 'Trazido do terceiro trecho do túnel'),
        items: [
          { art: 'notebook-own-hand', say: x('The notebook of the guard who went in. Last line: "02:31, I can see it, it has no". It is the guard’s own handwriting, and the guard does not remember writing it, or going in.', 'O caderninho do guarda que entrou. Última linha: "02h31, estou vendo, não tem". A letra é dele, e ele não se lembra de ter escrito, nem de ter entrado.') },
          { art: 'red-tooth', say: x('A tooth, six centimetres long, red and see-through. Cup your hand over it, and it gives off a little light.', 'Um dente de seis centímetros, vermelho e transparente. Faça sombra com a mão, e ele brilha um pouquinho.') },
        ],
        why: x('Their breath, with no colour or smell, stops memories from forming until about half an hour after you leave. Whoever goes in wears two pulse monitors. If both stop, the order is to ignore anything that voice says from then on.', 'O hálito deles, sem cor nem cheiro, impede a memória de se formar até uma meia hora depois que a pessoa sai. Quem entra usa dois monitores de pulso. Se os dois param, a ordem é ignorar tudo o que aquela voz disser dali em diante.'),
      },
      {
        kind: 'photo', at: '03:30', tag: x('Flash photo, third stretch of the tunnel', 'Foto com flash, terceiro trecho do túnel'), art: 'tunnel-red-pack',
        alt: x('A concrete tunnel lit by a flash. Far back, three big, low animals with wet red skin that lets the light through, and spines along their backs turn away from the light. They have long heads and rows of thin teeth, and above the teeth there is only smooth skin.', 'Um túnel de concreto iluminado por um flash. Lá no fundo, três bichos grandes e baixos, de pele vermelha e molhada, que deixa passar a luz, com espinhos nas costas, viram o corpo para fugir da luz. Têm a cabeça comprida e fileiras de dentes finos, e acima dos dentes há só pele lisa.'),
        note: x('It stopped with the flash, then started further off: "Is anybody there?"', 'O chamado parou com o flash. Recomeçou mais longe: "Tem alguém aí?"'),
        why: x('They hunt in packs, weigh some 250 kg each, and have no eyes, not even the sockets. They still felt the flash: a row of spots along the spine can tell light from dark.', 'Caçam em bando, pesam uns 250 kg cada e não têm olhos, nem órbitas. Mesmo assim sentiram o flash: uma fileira de manchas nas costas percebe o claro e o escuro.'),
      },
    ],
    odd: x('Nothing in it explains something that backs away from the light, and leaves the bulbs broken where it stays.', 'Nada nela explica uma coisa que recua da luz e deixa as lâmpadas quebradas onde fica.'),
    not: {
      '098': x('SCP-098 likes a place to hide as well, but with sand and shallow pools. And it stands 48 centimetres tall, a long way from a bulb on the ceiling.', 'O SCP-098 também gosta de se esconder, mas com areia e poça rasa. E tem 48 centímetros de altura, bem longe de uma lâmpada no teto.'),
      '066': x('SCP-066 weighs a kilo and hardly leaves its place. This thing has already changed stretch twice.', 'O SCP-066 pesa um quilo e quase não sai do lugar. Esta coisa já mudou de trecho duas vezes.'),
      '023': x('SCP-023 has eyes that burn, and wants to be where two corridors cross. To get there it would have scorched the walls, and the guard speaks only of glass.', 'O SCP-023 tem olhos em brasa e quer ficar onde dois corredores se cruzam. Para chegar lá teria queimado as paredes, e o guarda só fala de vidro.'),
      '303': x('SCP-303 stands behind a closed door and stays there, and between one stretch of tunnel and the next there is no door at all.', 'O SCP-303 fica parado atrás de uma porta fechada, e entre um trecho e outro do túnel não há porta nenhuma.'),
      '049': x('Light does not bother SCP-049. He would have come up to the guard, introduced himself and asked after his health.', 'A luz não incomoda o SCP-049. Ele teria vindo até o guarda, se apresentado e perguntado pela saúde dele.'),
    },
    also: {
      '575': x('Put on a light and SCP-575 comes apart. This thing only backed away to the next stretch.', 'Quando acendem uma luz, o SCP-575 se desfaz. Esta coisa só recuou para o trecho seguinte.'),
      '280': x('SCP-280 does back away from the light. But it is a shape made of something like smoke, and its file says nothing of noise, or of broken bulbs.', 'O SCP-280 recua mesmo da luz. Mas é um vulto que parece fumaça, e a ficha dele não fala de barulho nem de lâmpada quebrada.'),
      '106': x('Sudden light does send SCP-106 away, but into the nearest wall, and he leaves rust and slime behind. The guard speaks only of glass.', 'Luz de repente espanta mesmo o SCP-106, mas para dentro da parede mais próxima, e ele deixa ferrugem e gosma. O guarda só fala de vidro.'),
      '017': x('SCP-017 leaps on whoever casts a shadow over it. In a dark tunnel there are no shadows, and nothing would have made it move.', 'O SCP-017 salta em quem faz sombra nele. Num túnel escuro não há sombra, e nada teria feito ele se mexer.'),
      '173': x('SCP-173 does take advantage of the dark, but to come closer. This one is moving away, a stretch at a time.', 'O SCP-173 aproveita o escuro, sim, mas para chegar mais perto. Este está se afastando, um trecho de cada vez.'),
      '087': x('SCP-087 is dark whatever lamp you take there, but it is a staircase, and does not go from one tunnel to the next.', 'A SCP-087 continua escura com qualquer lâmpada, mas é uma escada, e não passa de um túnel para o outro.'),
      '372': x('SCP-372 hides in the spot your sight skips, with the lights on or off. It would have no use for breaking bulbs.', 'O SCP-372 se esconde no ponto que a vista pula, com luz ou sem luz. Não precisaria quebrar lâmpada nenhuma.'),
      '682': x('SCP-682 hates everything that lives, and a light bulb would not hold it back. The guard would not have had time to talk to us.', 'O SCP-682 odeia tudo o que é vivo, e não seria uma lâmpada a segurá-lo. O guarda nem teria tido tempo de falar com a gente.'),
    },
    ends: {
      early: x('The team lit the tunnel from end to end before anybody took a step. There were three of them, pressed against the last dark corner, and they were sedated from a distance. The broken bulbs were changed the same night.', 'A equipe iluminou o túnel de ponta a ponta antes de dar o primeiro passo. Eram três, espremidos no último canto escuro, e foram sedados de longe. As lâmpadas quebradas foram trocadas na mesma noite.'),
      late: x('It took three hours and every floodlight in the store. Two agents came out with loose masks and forty minutes missing, and introduced themselves to each other twice. The pulse monitors of a third one had stopped. For the rest of the night his voice went on calling from the dark, and the order was not to answer.', 'Levou três horas e todos os holofotes do depósito. Dois agentes saíram com a máscara solta e quarenta minutos a menos na memória, e se apresentaram um ao outro duas vezes. Os monitores de pulso de um terceiro tinham parado. Pelo resto da noite a voz dele continuou chamando do escuro, e a ordem era não responder.'),
      missed: x('The day shift found three guards sitting outside the boiler room, unhurt, asking what time it was. None of them remembered opening the door. The rota said that there had been four. Inside, in the dark, SCP-939 was asking for help with the voice of the fourth.', 'O turno da manhã achou três guardas sentados na frente da sala das caldeiras, sem ferimento, perguntando que horas eram. Nenhum deles se lembrava de ter aberto a porta. Pela escala, eram quatro. Lá dentro, no escuro, o SCP-939 pedia ajuda com a voz do quarto.'),
    },
  },

  // sweet-wrappers: neat little pile of empty coloured sweet wrappers, each one flat and whole.
  // hankie-smear: folded white cotton handkerchief, dry, with one glossy tangerine-coloured smear.
  // sofa-blob-hug (photo): staff rest room; a guard asleep on a sofa, smiling, cap crooked, covered up to the neck by a big glossy mass the colour of apricot jam, clear enough to show the cushions behind it, two soft arms of it round the shoulders, boots sticking out at the other end.
  {
    id: '999',
    place: x('Staff canteen and rest room', 'Cantina e sala de descanso'),
    call: x('Nobody is hurt and no lock was forced. But something has been at the canteen, and the guard on the door saw nothing go by. He was smiling when he told me so, and I did not like it.', 'Não há feridos, e nenhuma tranca foi forçada. Mas mexeram na cantina, e o guarda da porta não viu nada passar. Ele me disse isso sorrindo, e eu não gostei.'),
    clues: [
      {
        kind: 'paper', at: '01:25', tag: x('Canteen stock, added up twice', 'Estoque da cantina, recontado'),
        head: x('Stock tonight', 'Estoque desta noite'),
        rows: [
          [x('Boiled sweets', 'Balas'), x('212, now none', '212, agora zero')],
          [x('Chocolate', 'Chocolate'), x('3 kg, now none', '3 kg, agora nada')],
          [x('Till money', 'Dinheiro'), x('all there', 'está todo lá')],
          [x('Glass jar', 'Pote de vidro'), x('on the shelf, shut, spotless', 'na prateleira, fechado, brilhando')],
        ],
        hand: x('And who puts the lid back on, after all that?', 'E quem põe a tampa de volta, depois de tudo isso?'),
        why: x('It lives on sweets alone, and coated chocolates are among its favourites. Fizzy drinks with caffeine are forbidden: the one time it had a cola, it bounced off the walls for half an hour.', 'Ele só come doce, e confeito de chocolate é um dos preferidos. Refrigerante com cafeína é proibido: na única vez que tomou um, quicou pelas paredes durante meia hora.'),
      },
      {
        kind: 'say', at: '02:00', tag: x('Accounts clerk, in a very bad week', 'Contabilidade, numa semana muito ruim'),
        who: x('Accounts, night shift', 'Contabilidade, turno da noite'),
        text: x('I had gone to the rest room to cry with the light off. It has been that sort of week. Something hugged me in the dark, and I let it, because I thought it was somebody from Personnel. Ten minutes later I was laughing on my own about a spreadsheet. I am still laughing. Could I work tomorrow as well?', 'Eu tinha ido chorar na sala de descanso, com a luz apagada. Foi uma semana daquelas. Alguma coisa me abraçou no escuro, e eu deixei, porque achei que era gente do RH. Dez minutos depois eu estava rindo de uma planilha, sem companhia nenhuma. Ainda estou. Dá para eu vir amanhã também?'),
        why: x('It takes a special interest in whoever is unhappy or hurt. Touching it brings a joy that lasts long afterwards, and there is talk of making antidepressants from its slime.', 'Ele tem um interesse especial por quem está infeliz ou machucado. Encostar nele dá uma alegria que dura bastante, e já se fala em fazer antidepressivo com aquela gosma.'),
      },
      {
        kind: 'bag', at: '02:30', tag: x('Picked up behind the drinks machine', 'Recolhido atrás da máquina de bebidas'),
        items: [
          { art: 'sweet-wrappers', say: x('The wrappers of the sweets, in a pile. Not one of them is torn.', 'Os papéis das balas, empilhados. Nenhum está rasgado.') },
          { art: 'hankie-smear', say: x('A handkerchief with one shiny smear the colour of a tangerine. To me it smells of clean sheets. My colleague swears it is bacon. The guard went quiet, and then said roses.', 'Um lenço com uma mancha brilhante, cor de tangerina. Para mim, cheira a lençol limpo. Quem está comigo jura que é bacon. O guarda ficou quieto e depois disse: rosas.') },
        ],
        why: x('Its smell is pleasant and different for each person. Bacon, roses, clean laundry and even modelling clay are in the file.', 'O cheiro é bom e diferente para cada pessoa. Bacon, rosas, roupa limpa e até massinha de modelar estão na ficha.'),
      },
      {
        kind: 'tape', at: '03:00', tag: x('Call answered at extension twelve', 'Ligação atendida no ramal doze'),
        sound: [['telefone-tira', 0.2, 0.6], ['cadeira', 2.1, 0.7], ['tecido', 3.4, 0.5], ['tecido', 4.3, 0.55], ['copo', 5.1, 0.4], ['tecido', 6.8, 0.5], ['tecido', 7.7, 0.45], ['telefone-poe', 9.6, 0.5]],
        lines: [
          [0.2, x('"Rest room, good eve…"', '"Sala de descanso, boa noi…"')],
          [2, x('[A chair falls over.]', '[Uma cadeira cai.]')],
          [3.3, x('[Somebody laughing, out of breath.]', '[Risada, sem fôlego.]')],
          [5, x('"Stop! Not the feet! Stop!"', '"Para! O pé não! Para!"')],
          [6.8, x('[It does not stop straight away.]', '[Não para na mesma hora.]')],
          [9.5, x('[The receiver is put back, gently.]', '[O telefone é posto no gancho, com cuidado.]')],
        ],
        why: x('Its favourite game is to wrap itself round somebody and tickle until it is told to stop, and it does not always obey at once. If it hurts anybody by accident, it backs off and trembles.', 'A brincadeira preferida dele é envolver a pessoa e fazer cócegas até ela pedir para parar, e nem sempre obedece na hora. Se machuca alguém sem querer, recua e fica tremendo.'),
      },
      {
        kind: 'photo', at: '03:35', tag: x('The rest room sofa, from the doorway', 'O sofá da sala de descanso, da porta'), art: 'sofa-blob-hug',
        alt: x('A guard asleep on a sofa, smiling, covered up to the neck by a big, shiny mass the colour of apricot jam. You can see the cushions behind it. Two soft arms of the same stuff are wrapped round the guard’s shoulders. The boots stick out at the other end.', 'Um guarda dorme no sofá, sorrindo, coberto até o pescoço por uma massa grande e brilhante, cor de geleia de damasco. Dá para ver as almofadas atrás dela. Dois braços moles, feitos da mesma coisa, abraçam os ombros dele. As botas aparecem do outro lado.'),
        note: x('We tried to wake the guard, who asked for five more minutes.', 'Tentamos acordar o guarda. Ele pediu mais cinco minutos.'),
        why: x('It is 54 kg of orange slime, and hugs with soft arms that it makes on the spot. It once jumped in front of somebody to take a bullet in their place.', 'São 54 kg de gosma laranja, que abraça com uns braços moles feitos na hora. Uma vez ele pulou na frente de uma pessoa para levar um tiro no lugar dela.'),
      },
    ],
    odd: x('Nothing in it explains who would take only the sweet things and put the lid back on the jar.', 'Nada nela explica quem levaria só o que é doce e ainda poria a tampa no pote.'),
    not: {
      '1048': x('The file suspects that SCP-1048 gathers materials to build copies of itself. Three have been seen, and none of them was made of sweets.', 'A ficha desconfia que o SCP-1048 junta material para montar cópias dele mesmo. Três já foram vistas, e nenhuma era feita de bala.'),
      '208': x('SCP-208 is a man who enjoys a chat. He would have told the guard a joke on the way in and another on the way out, and this guard saw nobody.', 'O SCP-208 é um homem que gosta de conversa. Teria contado uma piada ao guarda na entrada e outra na saída, e este guarda não viu ninguém.'),
      '524': x('SCP-524 would have eaten the sweets, the jar, the lid and the shelf. That rabbit leaves nothing.', 'O SCP-524 teria comido as balas, o pote, a tampa e a prateleira. Aquele coelho não deixa nada.'),
      '066': x('SCP-066 once gave somebody a cupcake. That was before the scissors, and the file has never mentioned it taking food from anybody.', 'O SCP-066 já deu um bolinho a uma pessoa. Foi antes da tesoura, e a ficha nunca falou de ele tirar comida dos outros.'),
      '529': x('SCP-529 has a weakness for cheese. For a boiled sweet she would not leave the lower floors.', 'O fraco da SCP-529 é queijo. Por uma bala, ela não sairia dos andares de baixo.'),
    },
    also: {
      '330': x('SCP-330 is full of sweets as well, but it is a bowl, and it hands them out: two per person. Taking a third costs a great deal.', 'O SCP-330 também vive cheio de doces, mas é uma tigela, e ela oferece: dois por pessoa. Pegar o terceiro sai muito caro.'),
      '131': x('The two of SCP-131 do not eat at all, and they have no brakes: that jar would be on the floor, in pieces.', 'Os dois do SCP-131 não comem nada, nunca, e não têm freio: aquele pote estaria no chão, em cacos.'),
      '682': x('SCP-682 also eats anything. It would not have begun with the sweets, and the guard would not be smiling.', 'O SCP-682 também come de tudo. Mas não teria começado pelas balas, e o guarda não estaria sorrindo.'),
      '662': x('The butler of SCP-662 would leave the jar spotless like that. But he comes when the bell is shaken, and what he does is bring things.', 'O mordomo do SCP-662 deixaria o pote brilhando assim. Mas ele vem quando balançam o sino, e o que faz é trazer coisas.'),
      '871': x('SCP-871 would be the other way round: 237 cakes that come back every day. In that canteen there would be too much dessert.', 'Com o SCP-871 seria o contrário: são 237 bolos que voltam todo dia. Naquela cantina haveria sobremesa demais.'),
    },
    ends: {
      early: x('The team called it in a calm tone and showed it a bag of sweets. It came sliding along the corridor and hugged all four of them. It was back in its pen within the hour, and there have been no complaints.', 'A equipe chamou com calma e mostrou um saco de balas. Ele veio deslizando pelo corredor e abraçou os quatro. Em menos de uma hora estava de volta ao cercado, sem uma única queixa.'),
      late: x('It had already been through the dormitory, the laundry and the director’s office. The team had to carry it back, because it would not let go. The director had signed nineteen days off and stands by every one of them.', 'Ele já tinha passado pelo dormitório, pela lavanderia e pela sala da diretoria. A equipe teve que voltar com ele no colo, porque ele não soltava. A diretoria tinha assinado dezenove folgas e não se arrepende de nenhuma.'),
      missed: x('In the morning there were fourteen people asleep in a heap in the canteen, and the heap was gurgling. Under them, two centimetres thick so that everyone would fit, was SCP-999. It is not allowed out of its pen at night.', 'De manhã havia quatorze pessoas dormindo num monte na cantina, e o monte fazia um som de gorgolejo. Embaixo delas, com dois centímetros de altura para caber todo mundo, estava o SCP-999. À noite, ele não tem permissão de sair do cercado.'),
    },
  },

  // grey-hairs: a pinch of short hairs, grey with darker bands, on a scrap of dark leather.
  // paw-tape: strip of clear tape lifted from a dusty floor, a line of small round pawprints, left and right, only one pair of feet.
  // tabby-armchair (photo): big brown leather armchair behind a desk; a small grey tabby asleep, chin on a folded form, front paws out; right after the ribs the body ends in a flat, smooth, pure black surface, and then there is only chair.
  {
    id: '529',
    place: x('Administration, third floor', 'Administração, terceiro andar'),
    call: x('Nothing serious, I think: something small has come up in the lift. Two people have rung me about it, whispering, and neither would say why.', 'Nada grave, eu acho: alguma coisa pequena subiu de elevador. Duas pessoas já me ligaram, cochichando, e nenhuma quis dizer por quê.'),
    clues: [
      {
        kind: 'say', at: '01:30', tag: x('Payroll clerk, about a sandwich', 'Folha de pagamento, sobre um sanduíche'),
        who: x('Payroll, night shift', 'Folha de pagamento, turno da noite'),
        text: x('I put my sandwich on the desk and turned round to the printer. When I turned back, there was the bread, and there was the lettuce. The yellow slice in the middle had gone, and the bread had been licked. I made another one, with three slices, and left it in the same place. I do not know why I did that.', 'Deixei o sanduíche na mesa e me virei para a impressora. Quando voltei, o pão estava lá, a alface estava lá. A fatia amarela, não, e o pão estava lambido. Fiz outro, com três fatias, e deixei no mesmo lugar. Não sei por que fiz isso.'),
        why: x('Giving her cheese is forbidden, because she gets upset when there is not enough. How much would be enough, the file does not say.', 'É proibido dar queijo a ela, porque ela fica muito chateada quando não é o bastante. Quanto seria o bastante, a ficha não diz.'),
      },
      {
        kind: 'paper', at: '02:05', tag: x('Infirmary form, for a scratched hand', 'Formulário da enfermaria, mão arranhada'),
        head: x('Infirmary, minor injuries', 'Enfermaria, ferimentos leves'),
        rows: [
          [x('Injury', 'Ferimento'), x('four thin scratches', 'quatro arranhões fininhos')],
          [x('Doing what?', 'Fazendo o quê?'), x('stroking', 'carinho')],
          [x('Any strange effect?', 'Algum efeito estranho?'), x('none', 'nenhum')],
          [x('Wish to complain?', 'Quer dar queixa?'), x('no, wants to go back', 'não, quer voltar lá')],
        ],
        hand: x('"It was my fault. I went too far along."', '"A culpa foi minha. Passei do ponto."'),
        why: x('If you stroke the black end, she sometimes purrs, but more often she turns round with her claws out. The scratches were looked into, and are ordinary scratches.', 'Se alguém faz carinho na ponta preta, às vezes ela ronrona, mas quase sempre se vira com as unhas de fora. Os arranhões foram examinados: são arranhões comuns.'),
      },
      {
        kind: 'tape', at: '02:35', tag: x('The director’s answering machine', 'Secretária eletrônica da diretoria'),
        sound: [['moeda', 0.6, 0.4], ['copo', 3, 0.35], ['copo', 4.2, 0.4], ['vidro-quebra', 5.6, 0.45], ['vassoura', 8, 0.25], ['vassoura', 8.8, 0.25]],
        lines: [
          [0.5, x('[A pen is pushed off the desk.]', '[Uma caneta é empurrada da mesa.]')],
          [2.8, x('[A glass is moved. A pause. It is moved again.]', '[Um copo anda. Uma pausa. O copo anda de novo.]')],
          [5.5, x('[The glass reaches the floor.]', '[O copo chega ao chão.]')],
          [7.8, x('[Small nails on leather, trying out the armchair.]', '[Unhas pequenas no couro, experimentando a poltrona.]')],
        ],
        why: x('She has no health problem at all, and gets about like any other of her kind. The pen and the glass are ours, but nobody who lives with one will doubt them.', 'Ela não tem problema de saúde nenhum e anda por aí como qualquer outra. A caneta e o copo são criação nossa, mas quem convive com uma dessas não vai duvidar.'),
      },
      {
        kind: 'bag', at: '03:05', tag: x('Collected in the third floor corridor', 'Recolhido no corredor do terceiro andar'),
        items: [
          { art: 'grey-hairs', say: x('Short hairs, grey with darker bands. They were on the armchair, in a warm little hollow.', 'Pelos curtos, cinza com faixas quase pretas. Estavam na poltrona, num afundado pequeno, ainda quente.') },
          { art: 'paw-tape', say: x('Tape pressed on the dusty floor. Little front paws, left, right, left, right, along the whole corridor. There are no back ones.', 'Fita passada no pó do chão. Patinhas da frente, esquerda, direita, esquerda, direita, pelo corredor inteiro. De trás, não há.') },
        ],
        why: x('Her back legs are missing, and she walks as if they were there. Some time after eating she even goes through the motions of using a litter tray.', 'As patas de trás não existem, e ela anda como se existissem. Um tempo depois de comer, até faz os gestos de quem usa a caixa de areia.'),
      },
      {
        kind: 'photo', at: '03:40', tag: x('The director’s armchair, no longer free', 'A poltrona da diretoria, já ocupada'), art: 'tabby-armchair',
        alt: x('On a leather armchair, a small grey tabby sleeps with her chin on a folded form. You can see her front paws, her shoulders and some of her back. There the body ends in a flat surface, completely black. After that there is only chair.', 'Numa poltrona de couro, um bichano cinza e listrado dorme com o queixo num formulário dobrado. Dá para ver as patas da frente, os ombros e um pedaço das costas. Ali o corpo acaba numa superfície lisa, toda preta. Depois dela, só poltrona.'),
        note: x('We checked behind. There is nothing. She seems very comfortable.', 'Olhamos atrás. Não tem nada. Parece muito confortável.'),
        why: x('The body stops at the end of the ribs, and the cut is pure black and a little soft. That she is a she, a DNA test showed.', 'O corpo acaba no fim das costelas, e o corte é todo preto e um pouco macio. Que ela é fêmea, um exame de DNA mostrou.'),
      },
    ],
    odd: x('Nothing in it explains why only the slice in the middle went, and the bread was left there, licked.', 'Nada nela explica por que só a fatia do meio sumiu, e o pão ficou ali, lambido.'),
    not: {
      '247': x('Everybody sees SCP-247 as a kitten. But it weighs what a grown tigress weighs, and that desk would not have held.', 'Todos veem o SCP-247 como um filhote. Mas ele pesa o que pesa uma tigresa adulta, e aquela mesa não teria aguentado.'),
      '524': x('SCP-524 would have eaten the slice, the bread, the lettuce and then the printer.', 'O SCP-524 teria comido a fatia, o pão, a alface e depois a impressora.'),
      '066': x('SCP-066 hardly leaves its place. It would not have taken the lift for a sandwich.', 'O SCP-066 quase não sai do lugar. Não teria tomado um elevador por causa de um sanduíche.'),
      '1048': x('SCP-1048 would have gone for the shin, to hug it, and not for the sandwich. And it is made of plush, which does not lick bread.', 'O SCP-1048 teria ido abraçar a canela da pessoa, e não mexer no lanche. E ele é de pelúcia, que não lambe pão.'),
      '999': x('SCP-999 only wants sweets. It would have left the sandwich alone and hugged whoever was at the desk.', 'O SCP-999 só quer saber de doce. Teria deixado o sanduíche em paz e abraçado quem estava na mesa.'),
    },
    also: {
      '131': x('The two of SCP-131 cannot brake. The sandwich, the desk and the printer would all be on the floor.', 'Os dois do SCP-131 não conseguem frear. O sanduíche, a mesa e a impressora estariam no chão.'),
      '650': x('SCP-650 would have turned up behind the chair, in a pose. The sandwich would still be whole.', 'A SCP-650 teria aparecido atrás da cadeira, numa pose. O sanduíche estaria inteiro.'),
      '372': x('SCP-372 lives by not being noticed. Taking somebody’s supper off the desk is no way to go about that.', 'O SCP-372 vive de não ser notado. Pegar o lanche de alguém em cima da mesa não combina com isso.'),
      '098': x('SCP-098 has blades where its claws should be. That bread would be in strips.', 'O SCP-098 tem lâminas no lugar das pinças. Aquele pão estaria em tiras.'),
      '303': x('SCP-303 stands behind a closed door and frightens whoever comes near. Nobody would make it a second sandwich.', 'O SCP-303 fica parado atrás de uma porta fechada e apavora quem chega perto. Ninguém faria um segundo sanduíche para ele.'),
    },
    ends: {
      early: x('The team called her by her name, and she walked ahead of them all the way to the lift, as if the idea had been hers. The sandwich went into the accounts as hospitality.', 'A equipe chamou pelo nome, e ela foi andando na frente até o elevador, como se a ideia fosse dela. O sanduíche entrou na contabilidade como despesa com visitas.'),
      late: x('She had slept on four desks, broken a second glass and did not want to go down. Payroll was asked to eat jam sandwiches from now on. By then there was a petition with twenty-three signatures asking for the third floor to count as a lower level.', 'Ela já tinha dormido em quatro mesas, quebrado mais um copo e não queria descer. A folha de pagamento recebeu um pedido: daqui em diante, sanduíche de geleia. A essa altura circulava um abaixo-assinado, com vinte e três nomes, pedindo que o terceiro andar contasse como andar de baixo.'),
      missed: x('The director came in at eight and found a grey cat in the armchair, sitting very straight, with nothing after the ribs. The meeting was held standing up. SCP-529 is called Josie, is in perfect health and sits as if the rest of her were there.', 'A diretoria chegou às oito e achou uma gata cinza na poltrona, sentada bem direitinha, sem nada depois das costelas. A reunião foi feita de pé. A SCP-529 se chama Josie, tem ótima saúde e se senta como se o resto estivesse ali.'),
    },
  },

  // snowy-man-lunch (photo): canteen table under neon light; a fair-haired, slightly plump man, embarrassed smile, snow melting on his shoulders, a lit torch in one hand, a bowl of soup in front; on his shirt, name stickers stuck one over another (STEVE, GUY, GRABNOK). A fan is on behind him.
  {
    id: '507',
    place: x('Staff canteen, second table on the left', 'Refeitório, segunda mesa à esquerda'),
    call: x('I have a plate of rice going cold and a guard who swears nobody went past. The doors were shut.', 'Tenho um prato de arroz esfriando e um guarda jurando que ninguém passou. As portas estavam fechadas.'),
    clues: [
      {
        kind: 'say', at: '01:00', tag: x('Cook on duty, still holding the salt', 'Cozinha do plantão, com o sal na mão'),
        who: x('Cook on duty', 'Cozinha do plantão'),
        text: x('He sat down, tried the rice, pointed at the shelf and said "pass me". I took the salt, to be on the safe side, and turned round. The rice was steaming and the fork was still rocking on the plate. That was all. It was two seconds. I never heard the chair.', 'Ele sentou, provou o arroz, apontou para a prateleira e falou "me passa". Peguei o sal, na dúvida, e me virei. O arroz soltava fumaça e o garfo ainda balançava no prato. Mais nada. Foram dois segundos. A cadeira nem fez barulho.'),
        why: x('He goes without warning, in his sleep, in the toilet or in the middle of a sentence. He was found because he kept disappearing from an asylum, and everybody there took it for escapes.', 'Ele some sem aviso: dormindo, no banheiro, no meio de uma frase. Foi descoberto porque vivia desaparecendo de um hospício, e lá todos achavam que eram fugas.'),
      },
      {
        kind: 'tape', at: '01:35', tag: x('Old tape, recorded at this same table', 'Fita antiga, gravada nesta mesma mesa'),
        sound: [['copo', 0.3, 0.35], ['moeda', 3.4, 0.5], ['botao', 5.6, 0.6], ['cadeira', 6.8, 0.5], ['copo', 10, 0.4]],
        lines: [
          [0.5, x('"…so I told them, take that off your head, that is…"', '"…aí eu falei, tira isso da cabeça, isso é…"')],
          [3.3, x('[A spoon falls. It stays on the floor.]', '[Uma colher cai. Fica no chão.]')],
          [5.6, x('[Cut. Same table, some time later.]', '[Corte. A mesma mesa, mais tarde.]')],
          [6.7, x('[The chair creaks, as if somebody had just sat down.]', '[A cadeira range, como se tivessem acabado de sentar.]')],
          [8.2, x('"…my soup. Is it cold?"', '"…a minha sopa. Esfriou?"')],
        ],
        why: x('How long he will be away, nobody can say, and neither can he. If he walks over there, he comes back that much further along, so here he must have stayed near his chair.', 'Quanto tempo ele vai ficar fora, não dá para saber, nem ele sabe. Se anda do lado de lá, volta aqui no lugar correspondente. Desta vez, deve ter ficado perto da cadeira.'),
      },
      {
        kind: 'paper', at: '02:10', tag: x('Personal requests, all of them granted', 'Pedidos pessoais, todos aprovados'),
        head: x('Requests, in order', 'Pedidos, por ordem'),
        rows: [
          [x('First', 'Primeiro'), x('a torch, which he always carries', 'uma lanterna, que anda sempre com ele')],
          [x('Second', 'Segundo'), x('strong medicine against mould', 'remédio forte contra mofo')],
          [x('Third', 'Terceiro'), x('a gun, any kind (rubber bullets only)', 'uma arma, qualquer uma (só bala de borracha)')],
          [x('Fourth', 'Quarto'), x('nothing', 'nada')],
        ],
        hand: x('Give him all of it. He would not explain the third one, and we did not insist.', 'Podem dar tudo. O terceiro ele não quis explicar, e a gente não insistiu.'),
        why: x('After each trip he may ask for something. The torch came after a pitch-dark place where something was breathing. He ended up there again, switched it on, and a smiling man was a few centimetres from his face. That time he asked for nothing.', 'Depois de cada viagem ele pode pedir alguma coisa. A lanterna veio depois de um lugar escuro, com alguma coisa respirando perto. Ele foi parar lá outra vez, acendeu, e havia um homem sorrindo a poucos centímetros do rosto dele. Dessa vez não pediu nada.'),
      },
      {
        kind: 'say', at: '02:45', tag: x('The agent who goes everywhere with him', 'O agente que anda com ele por toda parte'),
        who: x('Escort agent', 'Agente de escolta'),
        text: x('My job is to walk beside him. For the first two weeks you may slap him on the back if you like. After that, hands in your pockets. Somebody once had a hand on his shoulder on the wrong day, and we never saw them again. Tonight he held out his hand to me, as a joke. I nearly shook it. It has been sixteen days.', 'O meu trabalho é andar do lado dele. Nas duas primeiras semanas, quem quiser até dá um tapinha nas costas. Depois disso, mão no bolso. Uma vez, uma pessoa estava com a mão no ombro dele no dia errado, e nunca mais foi vista. Hoje ele me estendeu a mão, de brincadeira. Quase apertei. Faz dezesseis dias.'),
        why: x('There have always been at least two weeks between trips. After that nobody may touch him, because whoever does goes along: an agent did, and was lost over there.', 'Entre uma viagem e outra sempre houve pelo menos duas semanas. Passado o prazo, é proibido encostar nele, porque quem encosta vai junto: um agente foi e se perdeu do lado de lá.'),
      },
      {
        kind: 'photo', at: '03:20', tag: x('His last return, at this same table', 'A última volta dele, nesta mesma mesa'), art: 'snowy-man-lunch',
        alt: x('A fair-haired, slightly plump man sits at a canteen table with an embarrassed smile. There is snow melting on his shoulders and a lit torch in his hand. On his shirt, name stickers are stuck one over another: Steve, Guy, Grabnok. Behind him a fan is on.', 'Um homem de cabelo claro, meio gordinho, está sentado a uma mesa do refeitório com um sorriso sem graça. Há neve derretendo nos ombros e uma lanterna acesa na mão. Na camisa, etiquetas de nome coladas umas por cima das outras: Steve, Guy, Grabnok. Atrás dele, um ventilador ligado.'),
        note: x('It was 31 °C outside. He asked whether anybody had kept his soup.', 'Fazia 31 °C lá fora. Ele perguntou se tinham guardado a sopa.'),
        why: x('He is thrown into other versions of the world: the ground is much the same, the weather and the people often are not. He has a name, but would rather everybody gave him a nickname, and answers to all of them.', 'Ele vai parar em outras versões do mundo: o terreno costuma ser igual, o clima e os moradores, nem sempre. Nome ele tem, mas prefere que cada um invente um apelido, e responde por todos.'),
      },
    ],
    odd: x('Nothing in it explains a man who leaves the table in two seconds, with his mouth full and the doors shut.', 'Nada nela explica um homem que some da mesa em dois segundos, de boca cheia e com as portas fechadas.'),
    not: {
      '343': x('SCP-343 comes and goes without a door as well, but he is back in seconds, and he would have brought the salt himself.', 'O SCP-343 também entra e sai sem porta, mas volta em segundos, e teria trazido o sal ele mesmo.'),
      '662': x('The butler of SCP-662 does leave without being seen. But he only comes when the bell is shaken, and he would have served that rice, never sat down to it.', 'O mordomo do SCP-662 vai embora mesmo sem ser visto. Mas só aparece quando balançam o sino, e teria servido aquele arroz, nunca se sentado para comer.'),
      '451': x('SCP-451 cannot see or hear other people. For him that kitchen was empty, and he would not have asked anybody for anything.', 'O SCP-451 não vê nem ouve as outras pessoas. Para ele, aquela cozinha estava vazia, e ele não teria pedido nada.'),
      '073': x('SCP-073 has his meals with the staff too, but only meat. Rice falls apart when he touches it.', 'O SCP-073 também come com os funcionários, mas só carne. Arroz se desfaz quando ele encosta.'),
      '106': x('Where SCP-106 takes somebody, the chair rots, the cutlery rusts and there is slime on the floor. That fork is as good as new.', 'Onde o SCP-106 leva uma pessoa, a cadeira apodrece, o talher enferruja e fica gosma no chão. Aquele garfo está novinho.'),
    },
    also: {
      '372': x('SCP-372 hides from your sight like that, but it stays in the room, and it eats meat and raw vegetables that come down a chute. It has never asked for the salt.', 'O SCP-372 some da vista assim, mas continua na sala, e come carne e verdura crua, por um tubo. Nunca pediu o sal.'),
      '990': x('SCP-990 has only been met in dreams, and the cook was wide awake, with the salt in one hand.', 'O SCP-990 só foi visto em sonho, e na cozinha estava todo mundo acordado, com o sal na mão.'),
      '208': x('SCP-208 enjoys company. He would have stayed until dessert, telling jokes.', 'O SCP-208 gosta de companhia. Teria ficado até a sobremesa, contando piada.'),
      '650': x('SCP-650 does change place in an instant, but it has a smooth head: no mouth to eat with, and none to ask.', 'O SCP-650 troca de lugar num instante, sim, mas tem a cabeça lisa: sem boca para comer, nem para pedir.'),
      '1440': x('SCP-1440 avoids being near people, for their own good, and when he leaves, he leaves on foot.', 'O SCP-1440 evita ficar perto das pessoas, para o bem delas, e quando vai embora, vai a pé.'),
    },
    ends: {
      early: x('There is only one thing to do: wait, a metre away from the chair. Forty minutes later he was back in it, asking for the pepper. It had never been the salt.', 'Só há uma coisa a fazer: esperar, a um metro da cadeira. Quarenta minutos depois ele estava sentado nela de novo, pedindo a pimenta. Nunca tinha sido o sal.'),
      late: x('He had walked a good way over there, so he came back a good way from here: in the car park, inside a locked van. It took an hour to find the key. He has asked for a warmer coat.', 'Ele tinha andado bastante do lado de lá, então voltou bem longe da cadeira: no estacionamento, dentro de uma van trancada. Levou uma hora para acharem a chave. Ele pediu um casaco mais quente.'),
      missed: x('He came back in the morning, in a launderette eleven streets away, in front of two ladies folding a sheet. Three agents in plain clothes went to fetch him. SCP-507 never chooses when he goes, and every step he takes in the other world counts in this one.', 'Ele voltou de manhã, numa lavanderia a onze ruas dali, na frente de duas senhoras que dobravam um lençol. Três agentes à paisana foram buscar. O SCP-507 nunca escolhe quando vai, e cada passo que dá no outro mundo conta neste.'),
    },
  },

  // radio-dented: small old transistor radio, its round speaker grille punched in by something the size of a fist, antenna bent.
  // tile-red-mark: broken white kitchen tile with a round red splash, still wet.
  // slices-in-wall (photo): white tiled kitchen wall with thin round red slices stuck in it edge on, like darts, cracks round each one; in front, a salad bowl with lettuce and cucumber and an empty space; on the floor, a crate stencilled KEEP IN SILENCE.
  {
    id: '504',
    place: x('Staff kitchen, first floor', 'Cozinha dos funcionários, primeiro andar'),
    call: x('There has been an accident in the staff kitchen. By the time I had written it down, there had been three.', 'Teve um acidente na cozinha dos funcionários. Quando acabei de anotar, já eram três.'),
    clues: [
      {
        kind: 'paper', at: '01:20', tag: x('The third form tonight', 'O terceiro formulário da noite'),
        head: x('Infirmary, accident', 'Enfermaria, acidente'),
        rows: [
          [x('Injury', 'Ferimento'), x('broken nose, no cuts', 'nariz quebrado, sem corte')],
          [x('Hit by', 'Atingido por'), x('"I didn’t see it"', '"não deu para ver"')],
          [x('On the camera', 'Na câmera'), x('a blur, for one frame', 'um borrão, num quadro só')],
          [x('Witnesses', 'Testemunhas'), x('twenty, all sitting down', 'vinte, todas sentadas')],
        ],
        hand: x('The other two say the same.', 'Os outros dois dizem o mesmo.'),
        why: x('It goes from standing still to 160 km/h at the very least, straight at whoever spoke. In the log of the tests, a broken nose is one of the mild results.', 'Ele sai do lugar a pelo menos 160 km/h, direto em quem falou. No registro dos testes, nariz quebrado está entre os resultados leves.'),
      },
      {
        kind: 'bag', at: '01:50', tag: x('Picked up from the kitchen counter', 'Recolhido no balcão da cozinha'),
        items: [
          { art: 'radio-dented', say: x('A radio. The only dent is round and right in the loudspeaker, where the sound comes out.', 'Um rádio. O único amassado é redondo e fica bem no alto-falante, de onde sai o som.') },
          { art: 'tile-red-mark', say: x('A wall tile from behind it, with a round red mark. It is still wet.', 'Um azulejo da parede de trás, com uma marca vermelha e redonda. Ainda está molhada.') },
        ],
        why: x('They fly at the place the sound comes from, and a loudspeaker will do. In the tests they did away with a CD player and a computer.', 'Eles voam para o lugar de onde vem o som, e alto-falante também serve. Nos testes, acabaram com um aparelho de CD e com um computador.'),
      },
      {
        kind: 'tape', at: '02:25', tag: x('The same radio, minutes earlier, on a recorder', 'O mesmo rádio, minutos antes, num gravador'),
        sound: [['botao', 0.2, 0.5], ['impacto', 6.2, 0.9], ['metal', 6.5, 0.5], ['vidro-quebra', 6.7, 0.35], ['moeda', 8.6, 0.35]],
        lines: [
          [0.2, x('[A comedy programme.]', '[Um programa de humor.]')],
          [1.2, x('"I left my job at the bakery. There was no dough in it."', '"Larguei o emprego na padaria. O salário era um sonho."')],
          [4.4, x('[Recorded laughter.]', '[Risada gravada.]')],
          [6, x('[Something crosses the kitchen.]', '[Alguma coisa atravessa a cozinha.]')],
          [8.4, x('[The radio is silent. A piece of tile falls.]', '[O rádio se cala. Cai um caco de azulejo.]')],
        ],
        why: x('Recordings work as well as people do, in any language. The pause before the flight is in the file too: with one of the jokes, it took two seconds.', 'Gravação funciona tão bem quanto gente, em qualquer língua. A pausa antes do voo também está na ficha: com uma das piadas, demorou dois segundos.'),
      },
      {
        kind: 'say', at: '02:55', tag: x('Assistant cook, from under the table', 'Ajudante de cozinha, debaixo da mesa'),
        who: x('Assistant cook', 'Ajudante de cozinha'),
        text: x('It is amateur night. I told the one about the two eggs, and something went past my ear and into the fridge. So I stopped moving. Then somebody told a good one, really good, I cried laughing, and nothing in the kitchen moved. Then I tried the one my uncle tells every Christmas. We need helmets. And do not say anything funny on the way here, unless you are sure.', 'É noite de talentos. Contei a dos dois ovos, e uma coisa passou do lado da minha orelha e entrou na geladeira. Parei de me mexer. Aí contaram uma boa, mas boa mesmo, eu chorei de rir, e nada se mexeu na cozinha. Aí eu tentei a que o meu tio conta todo Natal. Tragam capacete. E não façam gracinha no caminho, a não ser que tenham certeza.'),
        why: x('Only a poor attempt at humour sets it off. Puns and corny jokes seem to weigh more, but the tests do not make a tidy scale: the record, some 3,500 km/h, went to a joke for engineers.', 'Só tentativa ruim de humor provoca a reação. Trocadilho e piada batida parecem pesar mais, mas os testes não formam uma escala certinha: o recorde, uns 3.500 km/h, foi de uma piada de engenheiro.'),
      },
      {
        kind: 'photo', at: '03:30', tag: x('Kitchen wall, just behind the salad', 'Parede da cozinha, logo atrás da salada'), art: 'slices-in-wall',
        alt: x('A white tiled wall with thin round red slices stuck in it edge on, like darts. In front there is a bowl with lettuce, cucumber and an empty space. On the floor, a crate is marked KEEP IN SILENCE.', 'Uma parede de azulejo branco com rodelas finas e vermelhas cravadas de lado, como dardos. Na frente, uma travessa com alface, pepino e um espaço vazio. No chão, um caixote importado, com um aviso em inglês que pede silêncio: KEEP IN SILENCE.'),
        note: x('One slice, one tile. The crate came with that warning on it.', 'Uma rodela, um azulejo. O caixote pede silêncio, em inglês.'),
        why: x('Cut ones work too, and each piece flies only once. Slices of it once got into a cafeteria, and a researcher compared them to throwing stars. The first ones were found in Kentucky, and ours came from there.', 'Cortado também funciona, e cada pedaço só voa uma vez. Umas fatias já foram parar num refeitório, e um pesquisador comparou com estrelas ninja. Os primeiros foram achados no Kentucky, e o nosso caixote veio de lá.'),
      },
    ],
    odd: x('Nothing in it explains three noses broken in front of twenty people, by something nobody saw.', 'Nada nela explica três narizes quebrados na frente de vinte pessoas, por uma coisa que ninguém viu.'),
    not: {
      '018': x('SCP-018 hits that hard, but it does not stop: each bounce is stronger than the last. By now nobody in there would still be sitting down.', 'O SCP-018 bate com essa força, mas não para: cada quique sai mais forte que o anterior. A esta hora não haveria ninguém sentado.'),
      '066': x('The strands of SCP-066 are fast enough, but it hardly leaves its place, and it plays notes for a good six seconds before anything happens. Somebody would have heard them.', 'Os fios do SCP-066 têm velocidade para isso, mas ele quase não sai do lugar, e toca notas por uns seis segundos antes de acontecer alguma coisa. Alguém teria ouvido.'),
      '131': x('The two of SCP-131 do crash into people, for want of brakes. They are thirty centimetres tall, though: the form would say shin.', 'Os dois do SCP-131 trombam mesmo com as pessoas, por falta de freio. Só que têm trinta centímetros: no formulário estaria escrito canela.'),
      '208': x('Near SCP-208, a broken nose mends. He is the one we would like to have in that infirmary tonight.', 'Perto do SCP-208, nariz quebrado sara. É ele que a gente queria ter nessa enfermaria hoje.'),
      '098': x('SCP-098 has blades for claws, and what it leaves are cuts. The form says that there are none.', 'O SCP-098 tem lâminas no lugar das pinças, e o que ele deixa é corte. O formulário diz que não há nenhum.'),
    },
    also: {
      '173': x('With twenty people looking on, SCP-173 would not have moved at all.', 'Com vinte pessoas olhando, o SCP-173 não teria saído do lugar.'),
      '650': x('SCP-650 gives people a fright, from very close by, and so far that is all it has done to anybody.', 'O SCP-650 dá susto, bem de perto, e até hoje não fez mais do que isso com ninguém.'),
      '372': x('SCP-372 is quick enough not to be seen, but it is two metres long. It would not have stopped at a nose.', 'O SCP-372 é rápido o bastante para não ser visto, mas tem dois metros de comprimento. Não teria ficado só no nariz.'),
      '076': x('SCP-076 fights until he is stopped, and twenty people would not have stayed in their seats to watch.', 'O SCP-076 luta até ser derrubado, e vinte pessoas não teriam ficado sentadas assistindo.'),
      '871': x('SCP-871 belongs in a kitchen, yes, but as dessert. Left uneaten, its cakes multiply, and they do it standing still.', 'O SCP-871 combina com cozinha, sim, mas como sobremesa. Quando ninguém come, os bolos se multiplicam, mas ficam parados no lugar.'),
    },
    ends: {
      early: x('The team went in wearing masks that shut out sound, and spoke by radio, only about the weather. The whole crate went back to its soundproof room. The salad was served with cucumber.', 'A equipe entrou com as máscaras que isolam o ouvido e só conversou pelo rádio, sobre o tempo. O caixote inteiro voltou para a sala à prova de som. A salada foi servida com pepino.'),
      late: x('It was amateur night, and the second half had begun. The team crossed the audience with pan lids held up in front of them. The fourth contestant will be in hospital for a month, over a pun. The prize went to the only one in a helmet.', 'Era noite de talentos, e a segunda parte já tinha começado. A equipe atravessou a plateia com tampas de panela na frente do rosto. A quarta pessoa a se apresentar vai passar um mês no hospital, por causa de um trocadilho. O prêmio ficou com a única que estava de capacete.'),
      missed: x('At breakfast the director opened the day with a pun. In looks and in genes, SCP-504 is a tomato like any other, until it hears a bad joke. The director is fine, thanks to a metal tray.', 'No café da manhã, a diretoria abriu o dia com um trocadilho. Na aparência e nos genes, o SCP-504 é um tomate como qualquer outro, até ouvir uma piada ruim. Ninguém da diretoria se feriu, graças a uma bandeja de metal.'),
    },
  },

  // vent-grille: square metal ventilation grille, bent outwards, two screws missing, one thin clean line across the dust on it.
  // two-drops-door (photo): corridor ending at a red steel door; in front of it, side by side, two knee-high creatures shaped like drops of water, one burnt orange and one mustard yellow, each on a single little wheel, each with one huge blue iris in the middle of the body, wide open.
  {
    id: '131',
    place: x('Corridor G, from the stores to the laundry', 'Corredor G, do almoxarifado à lavanderia'),
    call: x('I cannot keep a bin standing in corridor G. I have had them picked up three times tonight, and nobody can tell me who knocks them over.', 'No corredor G não fica uma lixeira em pé. Já mandei levantar três vezes esta noite, e ninguém sabe me dizer quem derruba.'),
    clues: [
      {
        kind: 'bag', at: '01:15', tag: x('Picked up in the laundry, under the air vent', 'Recolhido na lavanderia, debaixo do duto de ar'),
        items: [{ art: 'vent-grille', say: x('The grille of the air vent, which is three metres up. It was pushed out from the inside. There is one thin clean line across the dust.', 'A grade do duto de ar, que fica a três metros do chão. Foi empurrada de dentro para fora. Tem um risco fino e limpo atravessando o pó.') }],
        why: x('They go up smooth walls, and more than once they have got lost in the air vents. How they were brought down again, the file does not say.', 'Eles sobem por parede lisa e, mais de uma vez, já se perderam nos dutos de ar. Como desceram de lá, a ficha não conta.'),
      },
      {
        kind: 'paper', at: '01:45', tag: x('Damage report, corridor G', 'Relatório de estragos do corredor G'),
        head: x('Damage report', 'Relatório de estragos'),
        rows: [
          [x('Knocked over', 'Derrubado'), x('four bins, a trolley, a fern', 'quatro lixeiras, um carrinho, uma samambaia')],
          [x('Height of the dents', 'Altura dos amassados'), x('below the knee, all of them', 'abaixo do joelho, todos')],
          [x('End to end', 'De ponta a ponta'), x('a few seconds, by the lamps that come on by themselves', 'poucos segundos, pelas luzes que acendem sozinhas')],
          [x('Taken', 'Levaram'), x('nothing', 'nada')],
        ],
        hand: x('Whatever it is, it does not slow down for the corner.', 'Seja o que for, não diminui na curva.'),
        why: x('They cover more than sixty metres in a few seconds, and have no way of braking. The file calls the accidents spectacular.', 'Eles percorrem mais de sessenta metros em poucos segundos e não têm como frear. A ficha chama os acidentes de espetaculares.'),
      },
      {
        kind: 'tape', at: '02:20', tag: x('Recorder left on in the laundry', 'Gravador ligado na lavanderia'),
        sound: [['engrenagem', 0.3, 0.2], ['engrenagem', 1, 0.35], ['engrenagem', 1.7, 0.55], ['engrenagem', 2.4, 0.4], ['metal', 4.2, 0.7], ['impacto', 4.5, 0.55], ['metal', 5.5, 0.6], ['moeda', 6.4, 0.3], ['engrenagem', 8.6, 0.4], ['engrenagem', 9.3, 0.25]],
        lines: [
          [0.2, x('[Something rolling, far away, coming fast.]', '[Alguma coisa rolando, longe, vindo depressa.]')],
          [2.3, x('[It goes past.]', '[Passa direto.]')],
          [4.1, x('[A bin.]', '[Uma lixeira.]')],
          [5.4, x('[The other bin.]', '[A outra lixeira.]')],
          [6.8, x('[Silence.]', '[Silêncio.]')],
          [8.5, x('[The rolling again, the other way.]', '[O rolar de novo, no sentido contrário.]')],
        ],
        why: x('Each one has a sort of wheel at the base, and rolls about on it. Because of that wheel, the file wonders whether they are part machine.', 'Cada um tem uma espécie de roda na base, e é nela que anda. Por causa dessa roda, a ficha desconfia que eles sejam meio máquina.'),
      },
      {
        kind: 'say', at: '02:50', tag: x('Night cleaner, with new company', 'Faxina da noite, com companhia nova'),
        who: x('Night cleaning', 'Limpeza da noite'),
        text: x('I said good evening to them. That was my mistake. The two of them have been behind me ever since, watching me mop as if it were the cinema. When I got to the red door, the one with all the warnings, they went mad. Round and round my feet, babbling, both at the same time, very high. I did not go in. I have never been so well looked after.', 'Eu dei boa noite. Esse foi o meu erro. Desde então os dois vêm atrás de mim, vendo eu passar pano como se fosse cinema. Quando cheguei na porta vermelha, a dos avisos, eles ficaram loucos. Davam volta no meu pé, tagarelando, os dois ao mesmo tempo, bem fininho. Não entrei. Nunca cuidaram tão bem de mim.'),
        why: x('They become attached to anybody who is kind to them, and when that person goes near danger they circle the feet, babbling. That is why the file advises against petting them.', 'Eles se apegam a quem é gentil e, quando a pessoa chega perto do perigo, correm em volta dos pés dela, tagarelando. Por isso a ficha recomenda não fazer carinho.'),
      },
      {
        kind: 'photo', at: '03:25', tag: x('The red door, half an hour later', 'A porta vermelha, meia hora depois'), art: 'two-drops-door',
        alt: x('A corridor that ends at a red steel door. In front of it are two small creatures shaped like drops of water, one the colour of pumpkin and one the colour of mustard, each balanced on a single little wheel. Each has one huge blue iris in the middle of its body, wide open.', 'Um corredor que termina numa porta vermelha de aço. Na frente dela estão duas criaturinhas em forma de gota, uma cor de abóbora e outra cor de mostarda, cada uma equilibrada numa rodinha só. Cada uma tem uma íris azul enorme no centro do corpo, bem aberta.'),
        note: x('They looked at the camera until the film ran out, and did not blink.', 'Olharam para a câmera até o filme acabar, sem piscar.'),
        why: x('They were filmed for more than eighteen hours without a single blink. They neither eat nor sleep: as far as anybody knows, all they need is something to look at.', 'Foram filmados por mais de dezoito horas sem piscar uma única vez. Não comem nem dormem: até onde se sabe, só precisam de alguma coisa para olhar.'),
      },
    ],
    odd: x('Nothing in it explains one thin line across the dust, three metres above the floor.', 'Nada nela explica um risco fino no pó, a três metros do chão.'),
    not: {
      '018': x('SCP-018 would have gone through that grille and left a round hole. Each bounce goes higher than the last, and by now it would be out through the roof.', 'O SCP-018 teria atravessado aquela grade e deixado um buraco redondo. Cada quique vai mais alto que o anterior, e a esta hora ele já teria saído pelo telhado.'),
      '524': x('SCP-524 would have eaten the grille, the screws and the vent. There is not one tooth mark on this.', 'O SCP-524 teria comido a grade, os parafusos e o duto. Aqui não há uma marca de dente.'),
      '1048': x('SCP-1048 is small enough for that vent, but it walks on two plush feet. In the dust there would be footprints instead of a line.', 'O SCP-1048 caberia naquele duto, mas anda com dois pés de pelúcia. No pó haveria pegadas em vez de um risco.'),
      '529': x('SCP-529 would fit in there too, and also strolls about as she likes. But in the dust she would have left the marks of two front paws.', 'A SCP-529 também caberia lá dentro, e também passeia por onde quer. Mas no pó teria deixado a marca de duas patas da frente.'),
      '372': x('SCP-372 climbs anything, on sixteen legs, and lives by not being noticed. It would not push a grille out, or knock over a bin.', 'O SCP-372 sobe em qualquer coisa, com dezesseis pernas, e vive de não ser notado. Não empurraria uma grade nem derrubaria lixeira.'),
    },
    also: {
      '999': x('SCP-999 spreads out until it is two centimetres thin. It would have come through the slots without moving a screw.', 'O SCP-999 se espalha até ficar com dois centímetros. Teria passado pelas frestas sem mexer num parafuso.'),
      '066': x('SCP-066 is a kilo of wool that hardly leaves its place. Three metres up is a long way for it.', 'O SCP-066 é um quilo de lã que quase não sai do lugar. Três metros de altura é longe demais para ele.'),
      '173': x('SCP-173 is made of concrete. If it had got into that vent, the vent would be on the floor.', 'O SCP-173 é feito de concreto. Se tivesse entrado naquele duto, o duto estaria no chão.'),
      '098': x('SCP-098 walks on a crab’s legs, and with a pack of them the dust would be scribbled all over. Here there is a single line.', 'O SCP-098 anda com pernas de caranguejo, e um bando deles teria deixado o pó todo rabiscado. Aqui há um risco só.'),
      '106': x('SCP-106 has no need of vents, and any grille he touched would be a heap of rust by now.', 'O SCP-106 não precisa de duto, e qualquer grade em que ele encostasse já teria virado ferrugem.'),
    },
    ends: {
      early: x('The team stretched a blanket across the end of the corridor, and the two arrived at full speed, one after the other. The order was not to pet them. One of the agents did not manage it, and has had company ever since.', 'A equipe esticou um cobertor no fim do corredor, e os dois chegaram a toda, um depois do outro. A ordem era não fazer carinho. Um dos agentes não conseguiu, e desde então tem companhia.'),
      late: x('Every hour somebody has to note down where they are, and one blank line in that list locks down the whole Site. That is what happened. They were in the air vent above the kitchen, watching somebody make coffee. They came down when they were shown a kaleidoscope.', 'De hora em hora alguém precisa anotar onde eles estão, e basta uma linha em branco nessa lista para fechar o Sítio inteiro. Foi o que aconteceu. Eles estavam no duto de ar em cima da cozinha, vendo passarem café. Desceram quando mostraram um caleidoscópio.'),
      missed: x('In the morning the red door was open. Three cleaners had gone in, and the two had rushed ahead and were sitting in front of what lives there, staring at it. SCP-131 never blinks, and nothing moved in that cell until the cleaning was done. They were the last to leave, rolling backwards.', 'De manhã, a porta vermelha estava aberta. Três pessoas da limpeza tinham entrado, e os dois passaram na frente e se sentaram diante do que mora lá, encarando. O SCP-131 nunca pisca, e nada se mexeu naquela cela até a limpeza acabar. Os dois saíram por último, de ré.'),
    },
  },
]
