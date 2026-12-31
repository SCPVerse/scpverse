// SCP-1440, "Best of three": everything that is said, and everything that is written down. A bar | is where he breathes.
// The recordings are listed from here (tools/check/jobs/r31-1440-falas.cjs writes pesquisa/falas/1440.json).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** For whoever chooses the voice. */
export const CAST = 'O velho: homem, parece ter oitenta e poucos anos. Voz seca e baixa, educada, com um fio de graça por baixo. Fala devagar e perto, do outro lado de um balcão, sem plateia. Conta mal piada e ri antes do fim. Pede desculpa com sinceridade. Nunca ameaça, nunca faz mistério, nunca se faz de coitado.'
export interface Say { how: string; t: Text }
const s = (how: string, en: string, pt: string): Say => ({ how, t: x(en, pt) })

export const SAY = {
  // ---- sugar
  a1: s('chegando, sem pressa, sacudindo a chuva', 'Good evening. Has the last one gone? | I wasn’t taking it anyway.', 'Boa noite. O último já saiu? | Eu nem ia nele.'),
  a2: s('aceitando, com um pouco de cansaço e um pouco de gosto', 'When I’m asked to play, I can’t say no. | But I start with sugar.', 'Se me chamam para jogar, eu não posso dizer não. | Mas começo com açúcar.'),
  a3: s('ensinando enquanto dá as cartas, bem claro', 'Three each. I turn one, you answer it. | The higher one takes it. Take two and the hand is yours.', 'Três para cada um. Eu viro, você responde. | A maior leva. Quem leva duas, leva a mão.'),
  a4: s('reparando, contente', 'Well, look at that.', 'Olha só.'),
  a5: s('puxando a carta, de brincadeira', 'That one’s mine.', 'Essa é minha.'),
  a6: s('leve, como quem comenta o tempo', 'This deck likes new people.', 'O baralho gosta de gente nova.'),
  a7: s('consolando, com graça', 'Beaten by an old man. It happens.', 'Perder para um velho. Acontece.'),
  a8: s('observando a caneca da pessoa', 'You take it without sugar, I see. | That’s why there’s so much left over.', 'Você toma sem açúcar, estou vendo. | Por isso sobra tanto.'),
  a9: s('pego no flagra porque quis; ensina como quem conta um segredo', 'If you suspect something, hold the sleeve.', 'Desconfiou, segure a manga.'),
  a10: s('oferecendo o braço', 'Go on, hold it. The arm is old, but it’s real.', 'Pode segurar. O braço é velho, mas é de verdade.'),
  a11: s('rindo pelo nariz, já virando as cartas', 'Caught. | Whoever is caught plays the rest with open cards. So we both do.', 'Pego. | Quem é pego joga o resto com as cartas abertas. Então abrimos os dois.'),
  a12: s('dando conselho, divertido', 'Now you can see it all. | Don’t waste a twelve on a two.', 'Agora dá para ver tudo. | Não gaste um doze com um dois.'),
  a13: s('conta a piada mal: ri antes do fim, erra e corrige', 'A man lost everything at cards. The house, the hat… | Then one night he lost… no. He missed. He missed the bus.', 'Um homem perdia tudo no baralho. A casa, o chapéu… | Aí uma noite ele perdeu… (ri) perdeu o ônibus.'),
  // ---- the things of the station
  b1: s('sem jeito, com a colher torta na mão', 'I’m sorry about the spoon. | They lose heart around me.', 'Desculpe a colher. | Elas desanimam perto de mim.'),
  b2: s('o banco estalou; ele se ajeita', 'And the stool.', 'E o banco.'),
  b3: s('esfregando as mãos, só constatando', 'It gets cold when the doors stay open.', 'Esfria, com as portas abertas.'),
  b4: s('sério pela primeira vez, gentil', 'Don’t lend me anything you’re fond of.', 'Não empreste nada de que goste.'),
  b5: s('sem se queixar, olhando em volta', 'Fifty years without sitting on the same stool two nights running. | I was starting to like this one.', 'Faz cinquenta anos que não sento no mesmo banco duas noites. | Deste aqui eu já estava gostando.'),
  b6: s('devolvendo com cuidado o que sobrou da manta', 'Here. I folded what was left.', 'Tome. Dobrei o que sobrou.'),
  b7: s('propondo, com os olhos nas luvas', 'All the sugar I have. | Against your gloves.', 'Todo o açúcar que eu tenho. | Contra as suas luvas.'),
  b8: s('calçando a luva, um dedo por vez, com cerimônia', 'What good gloves.', 'Que luvas boas.'),
  b9: s('esclarecendo uma coisa pequena que importa muito', 'These I won. | That’s different.', 'Estas eu ganhei. | É diferente.'),
  // ---- the glass
  c1: s('tira o copo do saco; não está bravo', 'This is what the note asks for, isn’t it? | I know those notes by the way they fold them.', 'É isto que o bilhete pede, não é? | Esses bilhetes eu conheço pela dobra.'),
  c2: s('oferecendo a saída, de verdade', 'If you want to stop, push the deck back to me. | I won’t be offended.', 'Se quiser parar, empurre o baralho de volta. | Eu não fico ofendido.'),
  c3: s('olhando as cartas da pessoa chegarem', 'What fine cards you get.', 'Que cartas bonitas você recebe.'),
  c4: s('pede desculpa a sério', 'By one point. | I’m sorry.', 'Por um ponto. | Me desculpe.'),
  c5: s('puxando assunto enquanto junta as cartas', 'Did the home side win tonight? | I heard the fireworks.', 'O time daqui ganhou hoje? | Eu ouvi os fogos.'),
  c6: s('outra vez, mais baixo', 'By one point again. | I really am sorry.', 'Por um ponto, de novo. | Me desculpe mesmo.'),
  c7: s('cansado de roubar; quase pedindo para ser pego', 'I’m sorry. | Aren’t you going to hold my sleeve?', 'Me desculpe. | Você não vai segurar a minha manga?'),
  c8: s('tranquilo', 'That’s only an arm.', 'Aí só tem braço.'),
  c9: s('com graça', 'Still the arm.', 'Continua sendo o braço.'),
  c10: s('curioso, no meio do jogo; a segunda frase é piada', 'Have you worked at this counter long? | I’d have brought it down by now.', 'Faz tempo que você trabalha neste balcão? | Eu já teria derrubado.'),
  // ---- the turn
  d1: s('baixo, sem puxar o braço', 'You were going to win. | I couldn’t let you.', 'Você ia ganhar. | Eu não podia deixar.'),
  d2: s('contando de uma vez, sem drama', 'I won once. Best of three. | Look what came of it.', 'Eu ganhei uma vez. Melhor de três. | Olhe no que deu.'),
  d3: s('explicando com cuidado', 'Whoever wins keeps what I carry. | You don’t do that to somebody who lent you a blanket.', 'Quem ganha fica com o que eu carrego. | Não se faz isso com quem me emprestou uma manta.'),
  d4: s('honrando a regra que ele mesmo ensinou', 'I was caught, so the cards stay open. | From here on there’s no sleeve looking after you.', 'Fui pego, então as cartas ficam abertas. | Daqui em diante não tem manga cuidando de você.'),
  d5: s('firme: é a única regra que importa para ele', 'Don’t tell me which one you’ll play. | If we agree on it, it isn’t a game, and then I haven’t won anything.', 'Não me diga qual vai jogar. | Se a gente combinar, não é jogo, e aí eu não ganhei nada.'),
  d6: s('pondo as luvas na mesa', 'I’ll put up the gloves. | You put up whatever you like.', 'Eu ponho as luvas. | Você põe o que quiser.'),
  d7: s('vendo as cartas altas chegarem para a pessoa', 'Look at the hand the deck gave you.', 'Olhe a mão que o baralho deu para você.'),
  // ---- losing properly
  e1: s('demora a entender; depois, comovido e contido', 'You lost on purpose. | It’s a long time since anybody was that kind to me.', 'Você perdeu de propósito. | Faz tempo que não me fazem uma gentileza dessas.'),
  e2: s('olhando a manta no chão, depois as luvas', 'The blanket you lent me. | The gloves you didn’t.', 'A manta você me emprestou. | As luvas, não.'),
  e3: s('já com o que ganhou no braço, prático', 'Again?', 'Outra?'),
  e8: s('elogiando a sério, com humor', 'It’s years since I met anyone so good at playing badly.', 'Faz anos que não encontro quem jogue mal tão bem.'),
  coat: s('experimentando os bolsos do casaco', 'It fits. | I haven’t had pockets in years.', 'Serviu. | Faz anos que eu não tenho bolso.'),
  flask: s('segurando a garrafa com as duas mãos', 'It’s still warm.', 'Ainda está quente.'),
  brolly: s('abre um dedo, fecha, quase com medo', 'An umbrella. | Do you know how many have turned inside out on me?', 'Um guarda-chuva. | Sabe quantos já viraram do avesso na minha mão?'),
  sugar: s('guardando no bolso, satisfeito', 'Won sugar doesn’t go lumpy.', 'Açúcar ganho não empedra.'),
  e4: s('desolado, devolvendo', 'You won. | They’re yours again. Look at them.', 'Você ganhou. | Voltou a ser seu. Olhe só.'),
  e5: s('pedindo, com humor', 'Worse than that. Play worse, please.', 'Pior que isso. Jogue pior, por favor.'),
  e6: s('ouvindo o teto', 'That’s the roof talking. | There’s still time.', 'É o teto falando. | Ainda dá tempo.'),
  e7: s('calculando pelo ouvido', 'This place can take one more. Maybe two.', 'Este lugar aguenta mais uma. Talvez duas.'),
  // ---- before it gets light
  f1: s('o teto rangeu; ele sabe a hora', 'Hear that? That’s the time. | One last hand, for the glass.', 'Ouviu? Isso é a hora. | A última, e vale o copo.'),
  f2: s('com um sorriso pequeno', 'On your side, sugar will do. | Like at the beginning.', 'Do seu lado, serve açúcar. | Como no começo.'),
  // ---- how it ends
  g1: s('a frase mais agradecida da noite, dita com simplicidade', 'You played very badly. | Thank you.', 'Jogou muito mal. | Obrigado.'),
  g2: s('de pé, na porta, com carinho', 'I’d say see you soon, | but I’m fond of you.', 'Eu diria até logo, | mas gosto de você.'),
  g3: s('sem raiva; entendendo', 'You knew. | And you won anyway.', 'Você sabia. | E ganhou assim mesmo.'),
  g4: s('quase dormindo, a voz indo embora', 'What a good stool…', 'Que banco bom…'),
  g5: s('surpreso e grato', 'Hardly anyone sends me away politely.', 'Quase ninguém me manda embora com educação.'),
  g6: s('levantando, rápido e calmo; pega na manga da pessoa', 'Up. Now. | Give me your sleeve.', 'Levante. Agora. | Me dê a sua manga.'),
} satisfies Record<string, Say>
export type Key = keyof typeof SAY
export const plain = (t: string) => t.replace(/ \| /g, ' ').replace(/ ?\(ri\) ?/g, ' ')

export const UI = {
  title: x('Best of three', 'Melhor de três'),
  scene: x('A snack counter in a bus station at night, and an old man on the other side', 'O balcão da lanchonete de uma rodoviária, à noite, e um velho do outro lado'),
  lead: x('The last bus has gone. An old man wants to play cards with you, and he cheats.', 'O último ônibus já saiu. Um velho quer jogar cartas com você, e ele rouba.'),
  long: x('About eight minutes. Your place is kept after every hand.', 'Uns oito minutos. O lugar fica guardado a cada mão.'),
  start: x('Sit at the counter', 'Sentar no balcão'),
  go: x('Go back to the counter', 'Voltar ao balcão'),
  over: x('Another rainy night', 'Outra noite de chuva'),
  last: x('Sit down for the last hand again', 'Sentar outra vez na última mão'),
  turn: x('Go back to when the card fell', 'Voltar para quando a carta caiu'),
  who: x('The old man', 'O velho'),
  note: x('Take the note from under the till', 'Pegar o bilhete embaixo da caixa'),
  put: x('Put the note away', 'Guardar o bilhete'),
  play: x('Play this one', 'Jogar esta'),
  sleeve: x('Hold his sleeve', 'Segurar a manga dele'),
  deck: x('Push the deck back to him', 'Empurrar o baralho de volta'),
  blanket: x('Lend him the blanket', 'Emprestar a manta'),
  gloves: x('Bet the gloves', 'Apostar as luvas'),
  glass: x('Pick up the glass', 'Pegar o copo'),
  bet: x('Bet: {x}', 'Apostar: {x}'),
  card: x('{n} of {s}', '{n} de {s}'),
}
export const SUIT = { o: x('coins', 'ouros'), c: x('cups', 'copas'), e: x('swords', 'espadas'), p: x('clubs', 'paus') }
export type Thing = 'coat' | 'flask' | 'brolly' | 'sugar'
export const THING: Record<Thing | 'gloves', Text> = {
  coat: x('the coat', 'o casaco'), flask: x('the thermos', 'a garrafa térmica'), brolly: x('the umbrella', 'o guarda-chuva'), sugar: x('a packet of sugar', 'um sachê de açúcar'), gloves: x('the gloves', 'as luvas'),
}

/** The same, short enough to stand under each thing on a small telephone. */
export const TAG: Record<Thing, Text> = { coat: x('coat', 'casaco'), flask: x('thermos', 'garrafa'), brolly: x('umbrella', 'guarda-chuva'), sugar: x('sugar', 'açúcar') }

/** What is heard and what is seen, for whoever does not hear or does not see. */
export const CAP = {
  rain: x('rain on the roof', 'chuva no telhado'),
  roof: x('the roof creaks', 'o teto range'),
  stool: x('the stool cracks', 'o banco estala'),
  spoon: x('the spoon bends in his hand', 'a colher entorta na mão dele'),
  fray: x('the blanket comes apart, thread by thread', 'a manta se desfaz, fio por fio'),
  frayed: x('what came back to you starts to come apart', 'o que voltou para você começa a se desfazer'),
  felt: x('There is a card under the cloth', 'Tem uma carta embaixo do pano'),
  fell: x('A card falls from the sleeve: the twelve of cups', 'Uma carta cai da manga: o doze de copas'),
  his: x('He turns the {c}', 'Ele vira o {c}'),
  yours: x('You play the {c}', 'Você joga o {c}'),
  took: x('You take it', 'Você leva'),
  lost: x('He takes it', 'Ele leva'),
  open: x('Open on his side: {c}', 'Abertas do lado dele: {c}'),
  stools: x('The two empty stools are closer to the counter', 'Os dois bancos vazios estão mais perto do balcão'),
  stop: x('the rain stops', 'a chuva para'),
  canopy: x('the canopy comes down outside', 'a marquise desce lá fora'),
  glass: x('The glass is in your pocket', 'O copo está no seu bolso'),
}

export const NOTE = {
  head: x('SCP-1440 follow-up', 'Acompanhamento do SCP-1440'),
  p: [
    x('He has been in town for six days, and tonight he will stop at your counter. That is why the station was emptied.', 'Ele está na cidade há seis dias e hoje vai parar no seu balcão. Foi por isso que esvaziamos a rodoviária.'),
    x('Nothing he owns can be taken by force. It only comes away in a game. Win the small glass, for study.', 'O que é dele não sai à força. Só sai no jogo. Ganhe o copo pequeno de vidro, para estudo.'),
    x('Do not keep him there. Be out in the street before it gets light.', 'Não prenda o homem aí. Esteja na rua antes de clarear.'),
  ],
}

export type EndKey = 'lose' | 'win' | 'back' | 'roof'
/** Typed weeks later, by somebody who only saw it from far away. */
export const ENDS: Record<EndKey, { at: Text; p: Text[] }> = {
  lose: {
    at: x('Three months later', 'Três meses depois'),
    p: [
      x('Country road, heavy rain. Taken from four hundred metres. {what}', 'Estrada de terra, chuva forte. Foto tirada a quatrocentos metros. {what}'),
      x('Object not obtained: he still has the glass. The station is standing, with a crack in the counter that goes round the night guard’s place.', 'Objeto não obtido: o copo continua com ele. A rodoviária está de pé, com uma rachadura no balcão que dá a volta no lugar do vigia.'),
    ],
  },
  win: {
    at: x('The same morning', 'Na mesma manhã'),
    p: [
      x('The customer slept for eleven hours on the same stool. The spoon in his hand is straight. The night guard’s is not.', 'O cliente dormiu onze horas no mesmo banco. A colher na mão dele está reta. A do vigia entortou.'),
      x('Object obtained, and not handed in. The guard was seen at ten past five, on foot, on the road out of town, and had never lived anywhere in that direction.', 'Objeto obtido e não entregue. O vigia foi visto às cinco e dez, a pé, na estrada que sai da cidade. Ele nunca morou para aqueles lados.'),
    ],
  },
  back: {
    at: x('The same night', 'Na mesma noite'),
    p: [
      x('Object not obtained. The night guard gave him back the deck. He thanked the guard, paid for the coffee in sugar and left before anything fell.', 'Objeto não obtido. O vigia devolveu o baralho. O homem agradeceu, pagou o café em açúcar e saiu antes de alguma coisa cair.'),
    ],
  },
  roof: {
    at: x('Two minutes past five', 'Cinco e dois da manhã'),
    p: [
      x('The canopy over platform two came down with nobody under it. He had already stood up and taken the night guard by the sleeve, as far as the pavement.', 'A marquise da plataforma dois desceu e não havia ninguém embaixo. Ele já tinha levantado e levado o vigia pela manga até a calçada.'),
      x('Object not obtained. He said goodbye there and went on, in the rain.', 'Objeto não obtido. Ele se despediu ali mesmo e seguiu, na chuva.'),
    ],
  },
}
/** What the photograph shows, by what he won. */
export const SEEN = {
  brolly: x('The umbrella is open and in one piece. It has the name of a bus station on it.', 'O guarda-chuva está aberto e inteiro. Tem o nome de uma rodoviária.'),
  coat: x('He is wearing a night guard’s coat, buttoned, in one piece.', 'Ele usa um casaco de vigia, abotoado, inteiro.'),
  flask: x('He is drinking from a thermos. There is steam.', 'Ele bebe de uma garrafa térmica. Sai vapor.'),
  gloves: x('He is wearing yellow gloves, in one piece.', 'Ele usa luvas amarelas, inteiras.'),
  none: x('He is walking with his hands in his sleeves.', 'Ele anda com as mãos dentro das mangas.'),
}
export const EARLY = x('He had not been caught cheating. The guard says he was cheating, and says no more than that.', 'Ele não foi pego roubando. O vigia afirma que ele roubava e não explica mais nada.')
export const MARK = {
  card: x('A card with its corner folded was left on the counter: the twelve of cups.', 'Ficou no balcão uma carta com o canto dobrado: o doze de copas.'),
  glass: x('The shelf where the guard kept the glass that night is crooked.', 'A prateleira onde o vigia deixou o copo naquela noite entortou.'),
}
